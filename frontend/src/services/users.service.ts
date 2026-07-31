import api from './api'
import type { User, UserCreateData, PaginatedResponse, Career, Subject, Announcement } from '@/types'

export async function getUsers(params?: Record<string, unknown>) {
  const { data } = await api.get<PaginatedResponse<User>>('/users/users/', { params })
  return data
}

export async function getUser(id: number) {
  const { data } = await api.get<User>(`/users/users/${id}/`)
  return data
}

export async function createUser(userData: UserCreateData) {
  const { data } = await api.post<User>('/users/users/', userData)
  return data
}

export async function updateUser(id: number, userData: Partial<User>) {
  const { data } = await api.put<User>(`/users/users/${id}/`, userData)
  return data
}

export async function deleteUser(id: number) {
  await api.delete(`/users/users/${id}/`)
}

export async function toggleUserActive(id: number) {
  const { data } = await api.post(`/users/users/${id}/toggle_active/`)
  return data
}

export async function getTeachers() {
  const { data } = await api.get<User[]>('/users/users/teachers/')
  return data
}

export async function getPeerTutors() {
  const { data } = await api.get<User[]>('/users/users/peer_tutors/')
  return data
}

export async function getStudents() {
  const { data } = await api.get<User[]>('/users/users/students/')
  return data
}

export async function getCareers(params?: Record<string, unknown>) {
  const { data } = await api.get<Career[]>('/users/careers/', { params })
  return data
}

export async function createCareer(careerData: Partial<Career>) {
  const { data } = await api.post<Career>('/users/careers/', careerData)
  return data
}

export async function updateCareer(id: number, data2: Partial<Career>) {
  const { data } = await api.put<Career>(`/users/careers/${id}/`, data2)
  return data
}

export async function deleteCareer(id: number) {
  await api.delete(`/users/careers/${id}/`)
}

export async function getSubjects(params?: Record<string, unknown>) {
  const { data } = await api.get<Subject[]>('/users/subjects/', { params })
  return data
}

export async function createSubject(subjectData: Partial<Subject>) {
  const { data } = await api.post<Subject>('/users/subjects/', subjectData)
  return data
}

export async function updateSubject(id: number, data2: Partial<Subject>) {
  const { data } = await api.put<Subject>(`/users/subjects/${id}/`, data2)
  return data
}

export async function deleteSubject(id: number) {
  await api.delete(`/users/subjects/${id}/`)
}

export async function getAnnouncements(params?: Record<string, unknown>) {
  const { data } = await api.get<PaginatedResponse<Announcement>>('/users/announcements/', { params })
  return data
}

export async function createAnnouncement(announcementData: Partial<Announcement>) {
  const { data } = await api.post<Announcement>('/users/announcements/', announcementData)
  return data
}

export async function updateAnnouncement(id: number, data2: Partial<Announcement>) {
  const { data } = await api.put<Announcement>(`/users/announcements/${id}/`, data2)
  return data
}

export async function deleteAnnouncement(id: number) {
  await api.delete(`/users/announcements/${id}/`)
}
