from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TutoringSessionViewSet, TutoringFollowUpViewSet, SupportMaterialViewSet, TeacherAvailabilityViewSet

router = DefaultRouter()
router.register(r'sessions', TutoringSessionViewSet, basename='tutoring-session')
router.register(r'followups', TutoringFollowUpViewSet, basename='tutoring-followup')
router.register(r'materials', SupportMaterialViewSet, basename='support-material')
router.register(r'availabilities', TeacherAvailabilityViewSet, basename='teacher-availability')

urlpatterns = [
    path('', include(router.urls)),
]
