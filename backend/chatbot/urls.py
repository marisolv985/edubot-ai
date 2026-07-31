from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ConversationViewSet, ChatViewSet

router = DefaultRouter()
router.register(r'conversations', ConversationViewSet, basename='conversation')

urlpatterns = [
    path('', include(router.urls)),
    path('send/', ChatViewSet.as_view({'post': 'send'}), name='chat-send'),
    path('history/', ChatViewSet.as_view({'get': 'history'}), name='chat-history'),
]
