import api from './api'
import type {
  TutoringSession, TutoringFollowUp, SupportMaterial,
  TeacherAvailability, CreateSessionData, CreateFollowUpData,
  PaginatedResponse,
} from '@/types'

export async function getSessions(params?: Record<string, unknown>) {
  const { data } = await api.get<PaginatedResponse<TutoringSession>>('/tutoring/sessions/', { params })
  return data
}

export async function getSession(id: number) {
  const { data } = await api.get<TutoringSession>(`/tutoring/sessions/${id}/`)
  return data
}

export async function createSession(sessionData: CreateSessionData) {
  const { data } = await api.post<TutoringSession>('/tutoring/sessions/', sessionData)
  return data
}

export async function updateSession(id: number, sessionData: Partial<CreateSessionData>) {
  const { data } = await api.put<TutoringSession>(`/tutoring/sessions/${id}/`, sessionData)
  return data
}

export async function cancelSession(id: number) {
  const { data } = await api.post(`/tutoring/sessions/${id}/cancel/`)
  return data
}

export async function completeSession(id: number) {
  const { data } = await api.post(`/tutoring/sessions/${id}/complete/`)
  return data
}

export async function confirmSession(id: number) {
  const { data } = await api.post(`/tutoring/sessions/${id}/confirm/`)
  return data
}

export async function getCalendar(month: number, year: number) {
  const { data } = await api.get<TutoringSession[]>(`/tutoring/sessions/calendar/?month=${month}&year=${year}`)
  return data
}

export async function getTodaySessions() {
  const { data } = await api.get<TutoringSession[]>('/tutoring/sessions/today/')
  return data
}

export async function getFollowUps(sessionId: number) {
  const { data } = await api.get<TutoringFollowUp[]>(`/tutoring/followups/?session=${sessionId}`)
  return data
}

export async function createFollowUp(followUpData: CreateFollowUpData) {
  const { data } = await api.post<TutoringFollowUp>('/tutoring/followups/', followUpData)
  return data
}

export async function createFollowUpWithFile(followUpData: CreateFollowUpData & { evidence?: File }) {
  const formData = new FormData()
  formData.append('session', String(followUpData.session))
  formData.append('observations', followUpData.observations)
  if (followUpData.agreements) formData.append('agreements', followUpData.agreements)
  if (followUpData.progress) formData.append('progress', followUpData.progress)
  formData.append('attendance', String(followUpData.attendance ?? true))
  if (followUpData.evidence) formData.append('evidence', followUpData.evidence)
  const { data } = await api.post<TutoringFollowUp>('/tutoring/followups/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function getMaterials(params?: Record<string, unknown>) {
  const { data } = await api.get<PaginatedResponse<SupportMaterial>>('/tutoring/materials/', { params })
  return data
}

export async function createMaterial(formData: FormData) {
  const { data } = await api.post<SupportMaterial>('/tutoring/materials/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function deleteMaterial(id: number) {
  await api.delete(`/tutoring/materials/${id}/`)
}

export async function getAvailabilities(params?: Record<string, unknown>) {
  const { data } = await api.get<PaginatedResponse<TeacherAvailability>>('/tutoring/availabilities/', { params })
  return data
}

export async function createAvailability(avData: {
  day_of_week: number
  start_time: string
  end_time: string
}) {
  const { data } = await api.post<TeacherAvailability>('/tutoring/availabilities/', avData)
  return data
}

export async function deleteAvailability(id: number) {
  await api.delete(`/tutoring/availabilities/${id}/`)
}
