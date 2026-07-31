from django.urls import path
from .views import ReportsViewSet

reports_list = ReportsViewSet.as_view({
    'get': 'dashboard',
})

export_excel = ReportsViewSet.as_view({
    'get': 'export_excel',
})

export_pdf = ReportsViewSet.as_view({
    'get': 'export_pdf',
})

urlpatterns = [
    path('dashboard/', reports_list, name='reports-dashboard'),
    path('export/excel/', export_excel, name='reports-export-excel'),
    path('export/pdf/', export_pdf, name='reports-export-pdf'),
]
