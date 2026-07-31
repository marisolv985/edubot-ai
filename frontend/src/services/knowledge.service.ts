import api from './api'
import type { KnowledgeDocument, KnowledgeCategory, PaginatedResponse } from '@/types'

export async function getDocuments(params?: Record<string, unknown>) {
  const { data } = await api.get<PaginatedResponse<KnowledgeDocument>>('/knowledge/documents/', { params })
  return data
}

export async function getDocument(id: number) {
  const { data } = await api.get<KnowledgeDocument>(`/knowledge/documents/${id}/`)
  return data
}

export async function createDocument(formData: FormData) {
  const { data } = await api.post<KnowledgeDocument>('/knowledge/documents/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function updateDocument(id: number, formData: FormData) {
  const { data } = await api.put<KnowledgeDocument>(`/knowledge/documents/${id}/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function deleteDocument(id: number) {
  await api.delete(`/knowledge/documents/${id}/`)
}

export async function searchDocuments(query: string) {
  const { data } = await api.get<KnowledgeDocument[]>(`/knowledge/documents/search/?q=${encodeURIComponent(query)}`)
  return data
}

export async function getCategories() {
  const { data } = await api.get<{ results: KnowledgeCategory[] }>('/knowledge/categories/')
  return data.results ?? data
}

export async function createCategory(catData: { name: string; description?: string }) {
  const { data } = await api.post<KnowledgeCategory>('/knowledge/categories/', catData)
  return data
}

export async function getTags() {
  const { data } = await api.get<{ id: number; name: string }[]>('/knowledge/tags/')
  return data
}
