import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'edubot.settings')
django.setup()

from users.models import User, Career, Subject

careers_data = [
    {
        'name': 'Ingeniería en Tecnologías de la Información y Comunicaciones',
        'code': 'ITIC',
        'description': 'Formación en desarrollo de software, redes y sistemas de información.',
    },
    {
        'name': 'Ingeniería en Mecatrónica',
        'code': 'IMEC',
        'description': 'Integración de mecánica, electrónica y sistemas computacionales.',
    },
    {
        'name': 'Ingeniería Industrial',
        'code': 'IIND',
        'description': 'Optimización de procesos productivos y sistemas industriales.',
    },
    {
        'name': 'Licenciatura en Administración',
        'code': 'LADM',
        'description': 'Gestión estratégica de organizaciones y recursos empresariales.',
    },
    {
        'name': 'Ingeniería en Energías Renovables',
        'code': 'IER',
        'description': 'Desarrollo de tecnologías de energía sustentable.',
    },
]

subjects_data = {
    'ITIC': [
        ('Programación I', 'PG1', 1),
        ('Bases de Datos', 'BD1', 2),
        ('Desarrollo Web', 'DW1', 3),
        ('Redes de Computadoras', 'RC1', 4),
        ('Ingeniería de Software', 'IS1', 5),
        ('Programación II', 'PG2', 2),
        ('Estructura de Datos', 'ED1', 2),
        ('Sistemas Operativos', 'SO1', 3),
        ('Seguridad Informática', 'SI1', 5),
        ('Inteligencia Artificial', 'IA1', 6),
    ],
    'IMEC': [
        ('Cálculo Diferencial', 'CD1', 1),
        ('Álgebra Lineal', 'AL1', 1),
        ('Electrónica Analógica', 'EA1', 3),
        ('Sistemas Hidráulicos', 'SH1', 4),
        ('Robótica', 'RB1', 5),
        ('Mecánica de Materiales', 'MM1', 2),
        ('Circuitos Eléctricos', 'CE1', 2),
        ('Control Automático', 'CA1', 4),
        ('Diseño Mecatrónico', 'DM1', 6),
    ],
    'IIND': [
        ('Estadística', 'EST1', 1),
        ('Gestión de Calidad', 'GC1', 3),
        ('Logística', 'LOG1', 4),
        ('Manufactura Esbelta', 'ME1', 5),
        ('Investigación de Operaciones', 'IO1', 3),
        ('Seguridad Industrial', 'SEGI', 2),
        ('Ergonomía', 'ERG1', 4),
        ('Administración de Proyectos', 'AP1', 6),
    ],
    'LADM': [
        ('Contabilidad Financiera', 'CF1', 1),
        ('Mercadotecnia', 'MKT1', 2),
        ('Recursos Humanos', 'RH1', 3),
        ('Finanzas Corporativas', 'FC1', 4),
        ('Comercio Internacional', 'CI1', 5),
        ('Derecho Laboral', 'DL1', 2),
        ('Emprendimiento', 'EMP1', 4),
        ('Ética Profesional', 'EP1', 6),
    ],
    'IER': [
        ('Energía Solar', 'ES1', 1),
        ('Energía Eólica', 'EE1', 2),
        ('Bioenergía', 'BE1', 3),
        ('Termodinámica', 'TD1', 2),
        ('Evaluación de Proyectos', 'EVP1', 4),
        ('Celdas Fotovoltaicas', 'CFV1', 3),
        ('Impacto Ambiental', 'IAM1', 5),
    ],
}

print("Creando carreras...")
careers = {}
for data in careers_data:
    career, created = Career.objects.get_or_create(code=data['code'], defaults=data)
    careers[data['code']] = career
    status = "Creada" if created else "Existente"
    print(f"  {status}: {career.name}")

print("\nCreando materias...")
for code, subjects in subjects_data.items():
    career = careers.get(code)
    if not career:
        continue
    for name, subj_code, cuatri in subjects:
        subject, created = Subject.objects.get_or_create(
            code=subj_code,
            defaults={
                'name': name,
                'career': career,
                'cuatrimestre': cuatri,
            }
        )
        status = "Creada" if created else "Existente"
        print(f"  {status}: {subject.name} - {career.name}")

print("\nCreando usuarios...")
admin_user, created = User.objects.get_or_create(
    username='admin',
    defaults={
        'email': 'admin@uttt.edu.mx',
        'first_name': 'Administrador',
        'last_name': 'UTTT',
        'role': 'admin',
        'institutional_email': 'admin@uttt.edu.mx',
        'is_active': True,
        'is_staff': True,
        'is_superuser': True,
    }
)
if created:
    admin_user.set_password('Admin123!')
    admin_user.save()
    print(f"  Creado: admin@uttt.edu.mx / Admin123!")
else:
    print(f"  Usuario admin ya existe")

teacher, created = User.objects.get_or_create(
    username='docente1',
    defaults={
        'email': 'juan.perez@uttt.edu.mx',
        'first_name': 'Juan',
        'last_name': 'Pérez',
        'role': 'teacher',
        'institutional_email': 'juan.perez@uttt.edu.mx',
        'career': careers.get('ITIC'),
        'is_active': True,
    }
)
if created:
    teacher.set_password('Teacher123!')
    teacher.save()
    print(f"  Creado docente: docente1 / Teacher123!")

tutor, created = User.objects.get_or_create(
    username='asesor1',
    defaults={
        'email': 'maria.garcia@uttt.edu.mx',
        'first_name': 'María',
        'last_name': 'García',
        'role': 'peer_tutor',
        'institutional_email': 'maria.garcia@uttt.edu.mx',
        'career': careers.get('ITIC'),
        'cuatrimestre': 5,
        'is_active': True,
    }
)
if created:
    tutor.set_password('Tutor123!')
    tutor.save()
    print(f"  Creado asesor par: asesor1 / Tutor123!")

student, created = User.objects.get_or_create(
    username='estudiante1',
    defaults={
        'email': 'pedro.lopez@uttt.edu.mx',
        'first_name': 'Pedro',
        'last_name': 'López',
        'role': 'student',
        'institutional_email': 'pedro.lopez@uttt.edu.mx',
        'career': careers.get('ITIC'),
        'cuatrimestre': 2,
        'is_active': True,
    }
)
if created:
    student.set_password('Student123!')
    student.save()
    print(f"  Creado estudiante: estudiante1 / Student123!")

print("\n¡Datos semilla creados exitosamente!")
