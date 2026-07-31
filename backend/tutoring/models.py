from django.db import models
from django.conf import settings


class TutoringSession(models.Model):
    class Modality(models.TextChoices):
        PRESENCIAL = 'presencial', 'Presencial'
        VIRTUAL = 'virtual', 'Virtual'

    class Status(models.TextChoices):
        SCHEDULED = 'scheduled', 'Programada'
        CONFIRMED = 'confirmed', 'Confirmada'
        IN_PROGRESS = 'in_progress', 'En Progreso'
        COMPLETED = 'completed', 'Completada'
        CANCELLED = 'cancelled', 'Cancelada'

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='tutoring_as_student'
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='tutoring_as_teacher'
    )
    peer_tutor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='tutoring_as_peer_tutor'
    )
    subject = models.ForeignKey('users.Subject', on_delete=models.CASCADE, related_name='tutoring_sessions')
    modality = models.CharField(max_length=20, choices=Modality.choices, default=Modality.PRESENCIAL)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SCHEDULED)
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    location = models.CharField(max_length=200, blank=True, null=True)
    topic = models.CharField(max_length=300)
    notes = models.TextField(blank=True, null=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_tutorings'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', 'start_time']

    def __str__(self):
        return f"Asesoría: {self.subject.name} - {self.date}"


class TutoringFollowUp(models.Model):
    session = models.ForeignKey(TutoringSession, on_delete=models.CASCADE, related_name='follow_ups')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    observations = models.TextField()
    agreements = models.TextField(blank=True, null=True)
    progress = models.TextField(blank=True, null=True)
    attendance = models.BooleanField(default=True)
    evidence = models.FileField(upload_to='evidences/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Seguimiento: {self.session} - {self.created_at.date()}"


class SupportMaterial(models.Model):
    class MaterialType(models.TextChoices):
        PDF = 'pdf', 'PDF'
        VIDEO = 'video', 'Video'
        LINK = 'link', 'Enlace'
        PRESENTATION = 'presentation', 'Presentación'

    title = models.CharField(max_length=300)
    description = models.TextField(blank=True, null=True)
    material_type = models.CharField(max_length=20, choices=MaterialType.choices)
    file = models.FileField(upload_to='support_materials/', null=True, blank=True)
    url = models.URLField(null=True, blank=True)
    subject = models.ForeignKey('users.Subject', on_delete=models.CASCADE, related_name='support_materials')
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='support_materials')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class TeacherAvailability(models.Model):
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='availabilities'
    )
    day_of_week = models.PositiveSmallIntegerField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = 'Teacher availabilities'
        ordering = ['teacher', 'day_of_week']

    def __str__(self):
        days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
        day_name = days[self.day_of_week] if self.day_of_week < 7 else str(self.day_of_week)
        return f"{self.teacher.get_full_name()} - {day_name} {self.start_time}-{self.end_time}"
