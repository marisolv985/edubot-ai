from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, CareerViewSet, SubjectViewSet, AnnouncementViewSet,
    PasswordResetRequestView, PasswordResetConfirmView,
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'careers', CareerViewSet, basename='career')
router.register(r'subjects', SubjectViewSet, basename='subject')
router.register(r'announcements', AnnouncementViewSet, basename='announcement')

urlpatterns = [
    path('', include(router.urls)),
    path('password-reset/', PasswordResetRequestView.as_view(), name='password-reset'),
    path('password-reset-confirm/<uidb64>/<token>/', PasswordResetConfirmView.as_view(), name='password-reset-confirm'),
]
