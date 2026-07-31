from rest_framework import serializers
from .models import KnowledgeDocument, KnowledgeCategory, KnowledgeTag


class KnowledgeTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = KnowledgeTag
        fields = '__all__'


class KnowledgeCategorySerializer(serializers.ModelSerializer):
    documents_count = serializers.SerializerMethodField()

    class Meta:
        model = KnowledgeCategory
        fields = ['id', 'name', 'description', 'is_active', 'documents_count', 'created_at']

    def get_documents_count(self, obj):
        return obj.documents.filter(is_active=True).count()


class KnowledgeDocumentSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    uploaded_by_name = serializers.CharField(source='uploaded_by.get_full_name', read_only=True)
    tags_list = serializers.SerializerMethodField()
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = KnowledgeDocument
        fields = [
            'id', 'title', 'description', 'doc_type', 'file', 'file_url',
            'url', 'content_text', 'category', 'category_name',
            'subject', 'subject_name', 'tags', 'tags_list',
            'uploaded_by', 'uploaded_by_name', 'is_active', 'created_at', 'updated_at',
        ]
        read_only_fields = ['uploaded_by', 'created_at', 'updated_at']

    def get_tags_list(self, obj):
        return [tag.name for tag in obj.tags.all()]

    def get_file_url(self, obj):
        if obj.file:
            return obj.file.url
        return None


class KnowledgeDocumentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = KnowledgeDocument
        fields = [
            'title', 'description', 'doc_type', 'file', 'url',
            'content_text', 'category', 'subject', 'tags',
        ]
