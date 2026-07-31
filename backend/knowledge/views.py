from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import KnowledgeDocument, KnowledgeCategory, KnowledgeTag
from .serializers import (
    KnowledgeDocumentSerializer, KnowledgeDocumentCreateSerializer,
    KnowledgeCategorySerializer, KnowledgeTagSerializer,
)
from users.permissions import IsAdminOrTeacher, IsAdminOrReadOnly


class KnowledgeCategoryViewSet(viewsets.ModelViewSet):
    queryset = KnowledgeCategory.objects.all()
    serializer_class = KnowledgeCategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name']


class KnowledgeTagViewSet(viewsets.ModelViewSet):
    queryset = KnowledgeTag.objects.all()
    serializer_class = KnowledgeTagSerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name']


class KnowledgeDocumentViewSet(viewsets.ModelViewSet):
    queryset = KnowledgeDocument.objects.filter(is_active=True)
    serializer_class = KnowledgeDocumentSerializer
    filterset_fields = ['doc_type', 'category', 'subject', 'is_active']
    search_fields = ['title', 'description', 'content_text']
    ordering_fields = ['title', 'created_at']

    def get_queryset(self):
        queryset = KnowledgeDocument.objects.all()
        if self.request.user.role not in ('admin', 'teacher'):
            queryset = queryset.filter(is_active=True)
        tag = self.request.query_params.get('tag')
        if tag:
            queryset = queryset.filter(tags__name__icontains=tag)
        query = self.request.query_params.get('q')
        if query:
            queryset = queryset.filter(
                Q(title__icontains=query) |
                Q(description__icontains=query) |
                Q(content_text__icontains=query)
            )
        return queryset

    def get_serializer_class(self):
        if self.action == 'create':
            return KnowledgeDocumentCreateSerializer
        return KnowledgeDocumentSerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            self.permission_classes = [IsAdminOrTeacher]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrTeacher])
    def toggle_active(self, request, pk=None):
        doc = self.get_object()
        doc.is_active = not doc.is_active
        doc.save()
        return Response({'status': 'success', 'is_active': doc.is_active})

    @action(detail=False, methods=['get'])
    def search(self, request):
        query = request.query_params.get('q', '')
        if not query:
            return Response([])
        results = KnowledgeDocument.objects.filter(
            Q(title__icontains=query) |
            Q(description__icontains=query) |
            Q(content_text__icontains=query),
            is_active=True
        )[:20]
        serializer = self.get_serializer(results, many=True)
        return Response(serializer.data)
