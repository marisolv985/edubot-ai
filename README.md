# Edubot AI - UTTT

Plataforma web inteligente para la gestión de asesorías académicas de la Universidad Tecnológica de Tula-Tepeji.

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS + Shadcn UI |
| Backend | Django 5 + Django REST Framework |
| Auth | JWT (SimpleJWT) |
| Base de datos | PostgreSQL |
| IA | OpenAI API (GPT-3.5 Turbo) |
| Docs API | Swagger / OpenAPI |

## Estructura del Proyecto

```
EduBot/
├── backend/                  # Django REST API
│   ├── edubot/              # Configuración del proyecto
│   ├── users/               # Usuarios, carreras, materias, anuncios
│   ├── chatbot/             # Chatbot con OpenAI
│   ├── knowledge/           # Base de conocimiento
│   ├── tutoring/            # Asesorías, seguimiento, materiales
│   ├── reports/             # Dashboard y reportes
│   ├── seed.py              # Datos semilla
│   ├── manage.py
│   └── requirements.txt
├── frontend/                 # React SPA
│   ├── src/
│   │   ├── components/      # UI components reutilizables
│   │   ├── pages/           # Páginas (auth, dashboard, chatbot, etc.)
│   │   ├── services/        # Clientes API (axios)
│   │   ├── contexts/        # AuthContext
│   │   ├── hooks/           # Custom hooks
│   │   ├── types/           # TypeScript interfaces
│   │   └── lib/             # Utilidades
│   └── package.json
└── README.md
```

## Instalación

### Requisitos

- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

### Backend

```bash
cd backend

# Crear entorno virtual (opcional)
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno (.env)
# Editar el archivo .env con tus credenciales

# Crear base de datos PostgreSQL
psql -U postgres -c "CREATE DATABASE edubot_db;"

# Ejecutar migraciones
python manage.py migrate

# Cargar datos semilla
python seed.py

# Iniciar servidor
python manage.py runserver
```

### Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

## Variables de Entorno (.env)

```env
SECRET_KEY=django-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173

DB_NAME=edubot_db
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432

OPENAI_API_KEY=sk-your-api-key-here
```

## Usuarios de Prueba

| Rol | Usuario | Contraseña |
|-----|---------|-----------|
| Administrador | admin | Admin123! |
| Docente | docente1 | Teacher123! |
| Asesor Par | asesor1 | Tutor123! |
| Estudiante | estudiante1 | Student123! |

## API Endpoints

Documentación interactiva disponible en:

- Swagger: `http://localhost:8000/swagger/`
- Redoc: `http://localhost:8000/redoc/`

### Principales Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/token/` | Login (JWT) |
| POST | `/api/token/refresh/` | Refrescar token |
| GET | `/api/users/users/me/` | Perfil del usuario |
| GET | `/api/users/users/` | Listar usuarios |
| POST | `/api/users/users/` | Crear usuario |
| GET | `/api/users/careers/` | Listar carreras |
| GET | `/api/users/subjects/` | Listar materias |
| POST | `/api/chatbot/send/` | Enviar mensaje al chatbot |
| GET | `/api/chatbot/conversations/` | Conversaciones |
| GET | `/api/knowledge/documents/` | Documentos de conocimiento |
| GET | `/api/tutoring/sessions/` | Sesiones de asesoría |
| POST | `/api/tutoring/sessions/` | Crear asesoría |
| GET | `/api/tutoring/sessions/calendar/` | Calendario |
| GET | `/api/tutoring/materials/` | Material de apoyo |
| GET | `/api/reports/dashboard/` | Dashboard de reportes |
| GET | `/api/reports/export/excel/` | Exportar Excel |
| GET | `/api/reports/export/pdf/` | Exportar PDF |

## Módulos

1. **Usuarios** - CRUD con roles (admin, docente, asesor par, estudiante)
2. **Chatbot Inteligente** - OpenAI GPT-3.5 + base de conocimiento
3. **Base de Conocimiento** - PDF, Word, videos, enlaces
4. **Gestión de Asesorías** - Registro, cancelación, seguimiento
5. **Agenda** - Calendario de disponibilidad
6. **Seguimiento** - Observaciones, acuerdos, progreso, evidencias
7. **Material de Apoyo** - Archivos organizados por materia
8. **Reportes** - Dashboard con gráficas, exportar PDF/Excel
9. **Administración** - Carreras, materias, anuncios
