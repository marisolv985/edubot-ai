from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q, Count
from datetime import datetime, date
from .models import TutoringSession, TutoringFollowUp, SupportMaterial, TeacherAvailability
from .serializers import (
    TutoringSessionSerializer, TutoringSessionCreateSerializer,
    TutoringFollowUpSerializer, SupportMaterialSerializer,
    TeacherAvailabilitySerializer,
)
from users.permissions import IsAdminOrTeacher, IsOwnerOrAdmin, IsTeacher


class TutoringSessionViewSet(viewsets.ModelViewSet):
    queryset = TutoringSession.objects.all()
    serializer_class = TutoringSessionSerializer
    filterset_fields = ['status', 'modality', 'subject', 'teacher', 'peer_tutor', 'student', 'date']
    search_fields = ['topic', 'notes', 'location']
    ordering_fields = ['date', 'start_time', 'created_at']

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return TutoringSession.objects.all()
        if user.role == 'teacher':
            return TutoringSession.objects.filter(
                Q(teacher=user) | Q(created_by=user)
            )
        if user.role == 'peer_tutor':
            return TutoringSession.objects.filter(
                Q(peer_tutor=user) | Q(student=user)
            )
        return TutoringSession.objects.filter(student=user)

    def get_serializer_class(self):
        if self.action == 'create':
            return TutoringSessionCreateSerializer
        return TutoringSessionSerializer

    def get_permissions(self):
        if self.action == 'destroy':
            self.permission_classes = [IsAdminOrTeacher]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        session = self.get_object()
        if session.status == 'cancelled':
            return Response({'detail': 'La sesión ya está cancelada.'}, status=status.HTTP_400_BAD_REQUEST)
        session.status = 'cancelled'
        session.save()
        return Response({'status': 'cancelled'})

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        session = self.get_object()
        session.status = 'completed'
        session.save()
        return Response({'status': 'completed'})

    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        session = self.get_object()
        session.status = 'confirmed'
        session.save()
        return Response({'status': 'confirmed'})

    @action(detail=False, methods=['get'])
    def calendar(self, request):
        month = request.query_params.get('month', datetime.now().month)
        year = request.query_params.get('year', datetime.now().year)
        try:
            month = int(month)
            year = int(year)
        except (TypeError, ValueError):
            month = datetime.now().month
            year = datetime.now().year
        sessions = self.get_queryset().filter(
            date__year=year, date__month=month
        ).exclude(status='cancelled')
        serializer = self.get_serializer(sessions, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def today(self, request):
        sessions = self.get_queryset().filter(
            date=date.today()
        ).exclude(status='cancelled')
        serializer = self.get_serializer(sessions, many=True)
        return Response(serializer.data)


class TutoringFollowUpViewSet(viewsets.ModelViewSet):
    queryset = TutoringFollowUp.objects.all()
    serializer_class = TutoringFollowUpSerializer
    filterset_fields = ['session', 'attendance']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            self.permission_classes = [IsAdminOrTeacher]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class SupportMaterialViewSet(viewsets.ModelViewSet):
    queryset = SupportMaterial.objects.filter(is_active=True)
    serializer_class = SupportMaterialSerializer
    filterset_fields = ['material_type', 'subject']
    search_fields = ['title', 'description']
    ordering_fields = ['title', 'created_at']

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
        material = self.get_object()
        material.is_active = not material.is_active
        material.save()
        return Response({'status': 'success', 'is_active': material.is_active})


class TeacherAvailabilityViewSet(viewsets.ModelViewSet):
    queryset = TeacherAvailability.objects.filter(is_active=True)
    serializer_class = TeacherAvailabilitySerializer
    filterset_fields = ['teacher', 'day_of_week']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            self.permission_classes = [IsTeacher]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(teacher=self.request.user)
