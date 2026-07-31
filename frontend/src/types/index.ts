export type UserRole = 'admin' | 'teacher' | 'peer_tutor' | 'student'
export type SessionStatus = 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
export type Modality = 'presencial' | 'virtual'
export type DocType = 'pdf' | 'word' | 'presentation' | 'video' | 'link'
export type MaterialType = 'pdf' | 'video' | 'link' | 'presentation'

export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  full_name: string
  role: UserRole
  role_display: string
  career: number | null
  career_name: string
  cuatrimestre: number | null
  photo: string | null
  institutional_email: string | null
  phone: string | null
  is_active: boolean
  last_login: string | null
  created_at: string
  updated_at: string
}

export interface Career {
  id: number
  name: string
  code: string
  description: string | null
  is_active: boolean
  created_at: string
}

export interface Subject {
  id: number
  name: string
  code: string
  career: number
  career_name: string
  cuatrimestre: number
  description: string | null
  is_active: boolean
  created_at: string
}

export interface TutoringSession {
  id: number
  student: number
  student_name: string
  teacher: number | null
  teacher_name: string
  peer_tutor: number | null
  peer_tutor_name: string
  subject: number
  subject_name: string
  modality: Modality
  modality_display: string
  status: SessionStatus
  status_display: string
  date: string
  start_time: string
  end_time: string
  location: string | null
  topic: string
  notes: string | null
  created_by: number
  follow_ups: TutoringFollowUp[]
  created_at: string
  updated_at: string
}

export interface TutoringFollowUp {
  id: number
  session: number
  author: number
  author_name: string
  observations: string
  agreements: string | null
  progress: string | null
  attendance: boolean
  evidence: string | null
  created_at: string
}

export interface Conversation {
  id: number
  user: number
  user_name: string
  title: string
  messages_count: number
  last_message: string | null
  created_at: string
  updated_at: string
}

export interface ConversationDetail extends Conversation {
  messages: Message[]
}

export interface Message {
  id: number
  role: 'user' | 'assistant'
  content: string
  references: string | null
  created_at: string
}

export interface KnowledgeDocument {
  id: number
  title: string
  description: string | null
  doc_type: DocType
  file: string | null
  file_url: string | null
  url: string | null
  content_text: string | null
  category: number | null
  category_name: string
  subject: number | null
  subject_name: string
  tags: number[]
  tags_list: string[]
  uploaded_by: number
  uploaded_by_name: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface KnowledgeCategory {
  id: number
  name: string
  description: string | null
  is_active: boolean
  documents_count: number
  created_at: string
}

export interface SupportMaterial {
  id: number
  title: string
  description: string | null
  material_type: MaterialType
  file: string | null
  file_url: string | null
  url: string | null
  subject: number
  subject_name: string
  uploaded_by: number
  uploaded_by_name: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Announcement {
  id: number
  title: string
  content: string
  author: number
  author_name: string
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface TeacherAvailability {
  id: number
  teacher: number
  teacher_name: string
  day_of_week: number
  start_time: string
  end_time: string
  is_active: boolean
}

export interface DashboardData {
  summary: {
    total_sessions: number
    active_sessions: number
    completed_sessions: number
    cancelled_sessions: number
    sessions_this_month: number
    sessions_last_30: number
    total_students: number
    total_teachers: number
    total_peer_tutors: number
    chatbot_conversations: number
    chatbot_messages: number
    chatbot_active_users: number
  }
  top_subjects: { subject__name: string; count: number }[]
  sessions_by_month: { month: string; count: number }[]
  sessions_by_status: { status: string; count: number }[]
  sessions_by_modality: { modality: string; count: number }[]
  top_teachers: { name: string; count: number }[]
  top_peer_tutors: { name: string; count: number }[]
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface AuthResponse {
  access: string
  refresh: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface ChangePasswordData {
  old_password: string
  new_password: string
  new_password_confirm: string
}

export interface UserCreateData {
  username: string
  email: string
  password: string
  password_confirm: string
  first_name: string
  last_name: string
  role: UserRole
  career?: number
  cuatrimestre?: number
  institutional_email?: string
  phone?: string
}

export interface CreateSessionData {
  student: number
  teacher?: number
  peer_tutor?: number
  subject: number
  modality: Modality
  date: string
  start_time: string
  end_time: string
  location?: string
  topic: string
  notes?: string
}

export interface CreateFollowUpData {
  session: number
  observations: string
  agreements?: string
  progress?: string
  attendance?: boolean
  evidence?: File
}
