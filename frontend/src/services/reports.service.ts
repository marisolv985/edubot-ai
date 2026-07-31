import api from './api'
import type { DashboardData } from '@/types'

export async function getDashboard(): Promise<DashboardData> {
  const { data } = await api.get<DashboardData>('/reports/dashboard/')
  return data
}

export async function exportExcel(): Promise<Blob> {
  const response = await api.get('/reports/export/excel/', { responseType: 'blob' })
  return response.data
}

export async function exportPdf(): Promise<Blob> {
  const response = await api.get('/reports/export/pdf/', { responseType: 'blob' })
  return response.data
}
