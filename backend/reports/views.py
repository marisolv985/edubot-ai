from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncMonth, TruncWeek
from django.utils import timezone
from datetime import timedelta, datetime
from io import BytesIO
import openpyxl
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from tutoring.models import TutoringSession, SupportMaterial
from chatbot.models import Conversation, Message
from users.models import User, Subject, Career
from users.permissions import IsAdminOrTeacher


class ReportsViewSet(viewsets.ViewSet):
    permission_classes = [IsAdminOrTeacher]

    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        now = timezone.now()
        start_of_month = now.replace(day=1)
        thirty_days_ago = now - timedelta(days=30)

        total_sessions = TutoringSession.objects.count()
        active_sessions = TutoringSession.objects.filter(
            status__in=['scheduled', 'confirmed', 'in_progress']
        ).count()
        completed_sessions = TutoringSession.objects.filter(status='completed').count()
        cancelled_sessions = TutoringSession.objects.filter(status='cancelled').count()

        sessions_this_month = TutoringSession.objects.filter(created_at__gte=start_of_month).count()
        sessions_last_30 = TutoringSession.objects.filter(created_at__gte=thirty_days_ago).count()

        total_students = User.objects.filter(role='student', is_active=True).count()
        total_teachers = User.objects.filter(role='teacher', is_active=True).count()
        total_tutors = User.objects.filter(role='peer_tutor', is_active=True).count()

        top_subjects = (
            TutoringSession.objects.values('subject__name')
            .annotate(count=Count('id'))
            .order_by('-count')[:10]
        )

        sessions_by_month = (
            TutoringSession.objects.filter(created_at__gte=thirty_days_ago)
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('month')
        )

        sessions_by_status = TutoringSession.objects.values('status').annotate(count=Count('id'))
        sessions_by_modality = TutoringSession.objects.values('modality').annotate(count=Count('id'))

        top_teachers = (
            TutoringSession.objects.filter(
                status='completed', teacher__isnull=False
            )
            .values('teacher__first_name', 'teacher__last_name')
            .annotate(count=Count('id'))
            .order_by('-count')[:10]
        )

        top_peer_tutors = (
            TutoringSession.objects.filter(
                status='completed', peer_tutor__isnull=False
            )
            .values('peer_tutor__first_name', 'peer_tutor__last_name')
            .annotate(count=Count('id'))
            .order_by('-count')[:10]
        )

        chatbot_count = Conversation.objects.count()
        chatbot_messages = Message.objects.count()
        chatbot_active_users = Conversation.objects.values('user').distinct().count()

        return Response({
            'summary': {
                'total_sessions': total_sessions,
                'active_sessions': active_sessions,
                'completed_sessions': completed_sessions,
                'cancelled_sessions': cancelled_sessions,
                'sessions_this_month': sessions_this_month,
                'sessions_last_30': sessions_last_30,
                'total_students': total_students,
                'total_teachers': total_teachers,
                'total_peer_tutors': total_tutors,
                'chatbot_conversations': chatbot_count,
                'chatbot_messages': chatbot_messages,
                'chatbot_active_users': chatbot_active_users,
            },
            'top_subjects': list(top_subjects),
            'sessions_by_month': [
                {'month': item['month'].strftime('%Y-%m'), 'count': item['count']}
                for item in sessions_by_month
            ],
            'sessions_by_status': list(sessions_by_status),
            'sessions_by_modality': list(sessions_by_modality),
            'top_teachers': [
                {
                    'name': f"{item['teacher__first_name']} {item['teacher__last_name']}",
                    'count': item['count']
                }
                for item in top_teachers
            ],
            'top_peer_tutors': [
                {
                    'name': f"{item['peer_tutor__first_name']} {item['peer_tutor__last_name']}",
                    'count': item['count']
                }
                for item in top_peer_tutors
            ],
        })

    @action(detail=False, methods=['get'])
    def export_excel(self, request):
        wb = openpyxl.Workbook()

        ws_sessions = wb.active
        ws_sessions.title = "Asesorías"
        ws_sessions.append([
            'ID', 'Estudiante', 'Docente', 'Asesor Par', 'Materia',
            'Modalidad', 'Estado', 'Fecha', 'Hora Inicio', 'Hora Fin',
            'Lugar', 'Tema', 'Notas', 'Creado'
        ])
        for session in TutoringSession.objects.select_related(
            'student', 'teacher', 'peer_tutor', 'subject'
        ).all():
            ws_sessions.append([
                session.id,
                session.student.get_full_name(),
                session.teacher.get_full_name() if session.teacher else '',
                session.peer_tutor.get_full_name() if session.peer_tutor else '',
                session.subject.name if session.subject else '',
                session.get_modality_display(),
                session.get_status_display(),
                str(session.date),
                str(session.start_time),
                str(session.end_time),
                session.location or '',
                session.topic,
                session.notes or '',
                str(session.created_at),
            ])

        ws_users = wb.create_sheet("Usuarios")
        ws_users.append(['ID', 'Nombre', 'Email', 'Rol', 'Carrera', 'Activo'])
        for user in User.objects.all():
            ws_users.append([
                user.id, user.get_full_name(), user.email,
                user.get_role_display(),
                user.career.name if user.career else '',
                'Sí' if user.is_active else 'No',
            ])

        output = BytesIO()
        wb.save(output)
        output.seek(0)

        response = Response(output.getvalue(), content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        response['Content-Disposition'] = 'attachment; filename=reporte_edubot.xlsx'
        return response

    @action(detail=False, methods=['get'])
    def export_pdf(self, request):
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, title="Reporte Edubot AI")
        styles = getSampleStyleSheet()
        elements = []

        elements.append(Paragraph("Reporte Edubot AI - UTTT", styles['Title']))
        elements.append(Spacer(1, 0.25 * inch))
        elements.append(Paragraph(
            f"Generado: {datetime.now().strftime('%d/%m/%Y %H:%M')}", styles['Normal']
        ))
        elements.append(Spacer(1, 0.25 * inch))

        elements.append(Paragraph("Resumen de Asesorías", styles['Heading2']))
        sessions = TutoringSession.objects.all()
        data = [['Estado', 'Cantidad']]
        statuses = sessions.values('status').annotate(count=Count('id'))
        for s in statuses:
            data.append([s['status'], s['count']])
        data.append(['Total', sessions.count()])

        table = Table(data, colWidths=[2.5 * inch, 2.5 * inch])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e40af')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
        ]))
        elements.append(table)

        elements.append(Spacer(1, 0.5 * inch))
        elements.append(Paragraph("Top 10 Materias más solicitadas", styles['Heading2']))
        top = (
            sessions.values('subject__name').annotate(count=Count('id'))
            .order_by('-count')[:10]
        )
        data2 = [['Materia', 'Asesorías']]
        for item in top:
            data2.append([item['subject__name'] or 'N/A', item['count']])
        table2 = Table(data2, colWidths=[2.5 * inch, 2.5 * inch])
        table2.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e40af')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
        ]))
        elements.append(table2)

        doc.build(elements)
        buffer.seek(0)

        response = Response(buffer.getvalue(), content_type='application/pdf')
        response['Content-Disposition'] = 'attachment; filename=reporte_edubot.pdf'
        return response
