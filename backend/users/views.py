from rest_framework import viewsets, status, generics, permissions, serializers as drf_serializers
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.conf import settings
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from .models import Career, Subject, Announcement
from .serializers import (
    UserSerializer, UserCreateSerializer, UserUpdateSerializer,
    ChangePasswordSerializer, CareerSerializer, SubjectSerializer,
    AnnouncementSerializer,
)
from .permissions import IsAdmin, IsTeacher, IsAdminOrTeacher, IsOwnerOrAdmin, IsAdminOrReadOnly

User = get_user_model()


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    filterset_fields = ['role', 'career', 'cuatrimestre', 'is_active']
    search_fields = ['username', 'email', 'first_name', 'last_name', 'institutional_email']
    ordering_fields = ['first_name', 'last_name', 'created_at']

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        if self.action in ('update', 'partial_update'):
            return UserUpdateSerializer
        return UserSerializer

    def get_permissions(self):
        if self.action in ('create', 'destroy'):
            self.permission_classes = [IsAdmin]
        elif self.action in ('update', 'partial_update'):
            self.permission_classes = [IsAdmin | IsOwnerOrAdmin]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def toggle_active(self, request, pk=None):
        user = self.get_object()
        user.is_active = not user.is_active
        user.save()
        return Response({'status': 'success', 'is_active': user.is_active})

    @action(detail=False, methods=['get', 'put'], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        if request.method == 'GET':
            serializer = UserSerializer(request.user)
            return Response(serializer.data)
        serializer = UserUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def change_password(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data['old_password']):
            return Response(
                {'old_password': 'Contraseña actual incorrecta'},
                status=status.HTTP_400_BAD_REQUEST
            )
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        return Response({'status': 'Contraseña actualizada correctamente'})

    @action(detail=False, methods=['get'])
    def teachers(self, request):
        teachers = User.objects.filter(role='teacher', is_active=True)
        serializer = self.get_serializer(teachers, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def peer_tutors(self, request):
        tutors = User.objects.filter(role='peer_tutor', is_active=True)
        serializer = self.get_serializer(tutors, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def students(self, request):
        students = User.objects.filter(role='student', is_active=True)
        serializer = self.get_serializer(students, many=True)
        return Response(serializer.data)


class CareerViewSet(viewsets.ModelViewSet):
    queryset = Career.objects.all()
    serializer_class = CareerSerializer
    search_fields = ['name', 'code']
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = None

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def toggle_active(self, request, pk=None):
        career = self.get_object()
        career.is_active = not career.is_active
        career.save()
        return Response({'status': 'success', 'is_active': career.is_active})


class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    filterset_fields = ['career', 'cuatrimestre', 'is_active']
    search_fields = ['name', 'code']
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = None

    def perform_create(self, serializer):
        name = serializer.validated_data.get('name', '')
        words = name.split()[:3]
        code = ''.join(w[0].upper() for w in words if w)
        career = serializer.validated_data.get('career')
        prefix = career.code if career else 'GEN'
        base_code = f'{prefix}-{code}'
        count = Subject.objects.filter(code__startswith=base_code).count()
        if count > 0:
            code = f'{base_code}{count + 1}'
        else:
            code = base_code
        serializer.save(code=code)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def toggle_active(self, request, pk=None):
        subject = self.get_object()
        subject.is_active = not subject.is_active
        subject.save()
        return Response({'status': 'success', 'is_active': subject.is_active})


class AnnouncementViewSet(viewsets.ModelViewSet):
    queryset = Announcement.objects.filter(is_published=True)
    serializer_class = AnnouncementSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Announcement.objects.all()
        return Announcement.objects.filter(is_published=True)

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            self.permission_classes = [IsAdminOrTeacher]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


User = get_user_model()


class PasswordResetRequestView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = drf_serializers.Serializer

    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({'error': 'Email requerido'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({'message': 'Si el correo existe, recibirás un enlace'})

        token = default_token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        reset_link = f"{settings.CORS_ALLOWED_ORIGINS.split(',')[0]}/reset-password/{uid}/{token}/"

        send_mail(
            'EduBot - Restablecer contraseña',
            f'Hola {user.first_name},\n\nUsa el siguiente enlace para restablecer tu contraseña:\n{reset_link}\n\nSi no solicitaste esto, ignora este correo.',
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
            fail_silently=True,
        )
        return Response({'message': 'Si el correo existe, recibirás un enlace'})


class PasswordResetConfirmView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, uidb64, token):
        try:
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response({'error': 'Enlace inválido'}, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, token):
            return Response({'error': 'Token inválido o expirado'}, status=status.HTTP_400_BAD_REQUEST)

        password = request.data.get('password')
        if not password or len(password) < 6:
            return Response({'error': 'Contraseña debe tener al menos 6 caracteres'}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(password)
        user.save()
        return Response({'message': 'Contraseña restablecida correctamente'})
