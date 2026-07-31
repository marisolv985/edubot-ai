from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import KnowledgeDocumentViewSet, KnowledgeCategoryViewSet, KnowledgeTagViewSet

router = DefaultRouter()
router.register(r'documents', KnowledgeDocumentViewSet, basename='knowledge-document')
router.register(r'categories', KnowledgeCategoryViewSet, basename='knowledge-category')
router.register(r'tags', KnowledgeTagViewSet, basename='knowledge-tag')

urlpatterns = [
    path('', include(router.urls)),
]
