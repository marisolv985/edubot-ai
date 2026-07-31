from rest_framework import serializers
from django.db.models import Q
from .models import TutoringSession, TutoringFollowUp, SupportMaterial, TeacherAvailability


class TutoringFollowUpSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.get_full_name', read_only=True)

    class Meta:
        model = TutoringFollowUp
        fields = '__all__'
        read_only_fields = ['author', 'created_at']


class TutoringSessionSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.get_full_name', read_only=True)
    teacher_name = serializers.CharField(source='teacher.get_full_name', read_only=True)
    peer_tutor_name = serializers.CharField(source='peer_tutor.get_full_name', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    modality_display = serializers.CharField(source='get_modality_display', read_only=True)
    follow_ups = TutoringFollowUpSerializer(many=True, read_only=True)

    class Meta:
        model = TutoringSession
        fields = [
            'id', 'student', 'student_name', 'teacher', 'teacher_name',
            'peer_tutor', 'peer_tutor_name', 'subject', 'subject_name',
            'modality', 'modality_display', 'status', 'status_display',
            'date', 'start_time', 'end_time', 'location', 'topic', 'notes',
            'created_by', 'follow_ups', 'created_at', 'updated_at',
        ]
        read_only_fields = ['created_by', 'created_at', 'updated_at']


class TutoringSessionCreateSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(read_only=True)

    class Meta:
        model = TutoringSession
        fields = [
            'id', 'student', 'teacher', 'peer_tutor', 'subject', 'modality',
            'date', 'start_time', 'end_time', 'location', 'topic', 'notes',
        ]
        read_only_fields = ['id']

    def validate(self, data):
        if data.get('end_time') <= data.get('start_time'):
            raise serializers.ValidationError({'end_time': 'La hora de fin debe ser posterior a la hora de inicio'})

        date = data.get('date')
        start = data.get('start_time')
        end = data.get('end_time')

        if date and start and end:
            for role_name, field in [('Docente', 'teacher'), ('Asesor par', 'peer_tutor')]:
                person = data.get(field)
                if person and person.role in ('teacher', 'peer_tutor'):
                    conflict = TutoringSession.objects.filter(
                        Q(teacher=person) | Q(peer_tutor=person),
                        date=date,
                        start_time__lt=end,
                        end_time__gt=start,
                    ).exclude(status='cancelled')
                    if conflict.exists():
                        raise serializers.ValidationError({
                            field: f'El {role_name.lower()} ya tiene una asesoría en ese horario'
                        })

        return data


class SupportMaterialSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    uploaded_by_name = serializers.CharField(source='uploaded_by.get_full_name', read_only=True)
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = SupportMaterial
        fields = [
            'id', 'title', 'description', 'material_type', 'file', 'file_url',
            'url', 'subject', 'subject_name', 'uploaded_by', 'uploaded_by_name',
            'is_active', 'created_at', 'updated_at',
        ]
        read_only_fields = ['uploaded_by', 'created_at', 'updated_at']

    def get_file_url(self, obj):
        if obj.file:
            return obj.file.url
        return None


from django.core.exceptions import ValidationError
from datetime import time


class TeacherAvailabilitySerializer(serializers.ModelSerializer):
    teacher_name = serializers.CharField(source='teacher.get_full_name', read_only=True)

    class Meta:
        model = TeacherAvailability
        fields = '__all__'
        read_only_fields = ['teacher']

    def validate(self, data):
        teacher = data.get('teacher') or (self.instance.teacher if self.instance else None)
        day = data.get('day_of_week')
        start = data.get('start_time')
        end = data.get('end_time')

        if start and end and end <= start:
            raise serializers.ValidationError({'end_time': 'La hora de fin debe ser posterior a la hora de inicio'})

        if teacher and day and start and end:
            qs = TeacherAvailability.objects.filter(
                teacher=teacher,
                day_of_week=day,
                is_active=True,
            )
            if self.instance:
                qs = qs.exclude(pk=self.instance.pk)
            for slot in qs:
                if start < slot.end_time and end > slot.start_time:
                    raise serializers.ValidationError({
                        'start_time': f'El horario se solapa con otro: {slot.start_time} - {slot.end_time}'
                    })
        return data
