from django.db import models
from django.conf import settings


class KnowledgeCategory(models.Model):
    name = models.CharField(max_length=150, unique=True)
    description = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'Knowledge Categories'
        ordering = ['name']

    def __str__(self):
        return self.name


class KnowledgeTag(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class KnowledgeDocument(models.Model):
    class DocType(models.TextChoices):
        PDF = 'pdf', 'PDF'
        WORD = 'word', 'Word'
        PRESENTATION = 'presentation', 'Presentación'
        VIDEO = 'video', 'Video'
        LINK = 'link', 'Enlace'

    title = models.CharField(max_length=300)
    description = models.TextField(blank=True, null=True)
    doc_type = models.CharField(max_length=20, choices=DocType.choices)
    file = models.FileField(upload_to='knowledge_docs/', null=True, blank=True)
    url = models.URLField(null=True, blank=True)
    content_text = models.TextField(blank=True, null=True)
    category = models.ForeignKey(KnowledgeCategory, on_delete=models.SET_NULL, null=True, related_name='documents')
    subject = models.ForeignKey('users.Subject', on_delete=models.SET_NULL, null=True, blank=True, related_name='knowledge_docs')
    tags = models.ManyToManyField(KnowledgeTag, blank=True, related_name='documents')
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='uploaded_docs')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title
