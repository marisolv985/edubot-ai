import api from './api'
import type { AuthResponse, User } from '@/types'

export async function login(username: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/token/', { username, password })
  localStorage.setItem('access_token', data.access)
  localStorage.setItem('refresh_token', data.refresh)
  return data
}

export function logout() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('user')
  window.location.href = '/login'
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await api.get<User>('/users/users/me/')
  localStorage.setItem('user', JSON.stringify(data))
  return data
}

export async function refreshToken(): Promise<AuthResponse> {
  const refresh = localStorage.getItem('refresh_token')
  const { data } = await api.post<AuthResponse>('/token/refresh/', { refresh })
  localStorage.setItem('access_token', data.access)
  if (data.refresh) localStorage.setItem('refresh_token', data.refresh)
  return data
}

export async function updateProfile(userData: Partial<User>): Promise<User> {
  const { data } = await api.put<User>('/users/users/me/', userData)
  localStorage.setItem('user', JSON.stringify(data))
  return data
}

export async function changePassword(pwdData: {
  old_password: string
  new_password: string
  new_password_confirm: string
}): Promise<void> {
  await api.post('/users/users/change_password/', pwdData)
}

export async function uploadPhoto(file: File): Promise<User> {
  const formData = new FormData()
  formData.append('photo', file)
  const { data } = await api.put<User>('/users/users/me/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  localStorage.setItem('user', JSON.stringify(data))
  return data
}

export async function requestPasswordReset(email: string): Promise<void> {
  await api.post('/users/password-reset/', { email })
}
