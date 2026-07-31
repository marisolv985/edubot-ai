import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  GraduationCap, CheckCircle, Clock, XCircle, Users, MessageSquare,
  TrendingUp, Download, FileSpreadsheet, FileText,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'
import { getDashboard, exportExcel, exportPdf } from '@/services/reports.service'
import { Card, PageLoader } from '@/components/ui/common'
import { Button } from '@/components/ui/button'
import type { DashboardData } from '@/types'
import toast from 'react-hot-toast'

const COLORS = ['#2D9CFF', '#22C55E', '#FACC15', '#EF4444', '#A78BFA']

const CHART_GRID = 'rgba(255,255,255,.06)'
const CHART_TICK = '#94A3B8'

function TooltipContent({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-[rgba(70,130,180,.18)] bg-[#111C2E] px-3 py-2 text-xs shadow-lg">
      {label && <p className="mb-1 text-[#94A3B8]">{label}</p>}
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-[#F5F7FA] font-medium">{entry.name}: {entry.value}</p>
      ))}
    </div>
  )
}

function renderPieLabel({ cx, cy, midAngle, outerRadius, name, value }: any) {
  const RADIAN = Math.PI / 180
  const radius = outerRadius + 25
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="#94A3B8" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11}>
      {name}: {value}
    </text>
  )
}

export default function ReportsPage() {
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboard,
  })

  const handleExportExcel = async () => {
    try {
      const blob = await exportExcel()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'reporte_edubot.xlsx'
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success('Reporte Excel exportado')
    } catch {
      toast.error('Error al exportar reporte')
    }
  }

  const handleExportPdf = async () => {
    try {
      const blob = await exportPdf()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'reporte_edubot.pdf'
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success('Reporte PDF exportado')
    } catch {
      toast.error('Error al exportar PDF')
    }
  }

  if (isLoading) return <PageLoader />

  const summary = data?.summary

  const stats = [
    { label: 'Total Sesiones', value: summary?.total_sessions ?? 0, icon: GraduationCap, color: 'text-[#2D9CFF]', bg: 'bg-[#2D9CFF]/10' },
    { label: 'Activas', value: summary?.active_sessions ?? 0, icon: Clock, color: 'text-[#FACC15]', bg: 'bg-[#FACC15]/10' },
    { label: 'Completadas', value: summary?.completed_sessions ?? 0, icon: CheckCircle, color: 'text-[#22C55E]', bg: 'bg-[#22C55E]/10' },
    { label: 'Canceladas', value: summary?.cancelled_sessions ?? 0, icon: XCircle, color: 'text-[#EF4444]', bg: 'bg-[#EF4444]/10' },
  ]

  const statusData = (data?.sessions_by_status || []).map((s) => ({ name: s.status, value: s.count }))
  const monthData = (data?.sessions_by_month || []).map((m) => ({ name: m.month, count: m.count }))
  const subjectData = (data?.top_subjects || []).map((s) => ({ name: s.subject__name || 'N/A', count: s.count }))

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#F5F7FA]">Reportes</h2>
          <p className="text-sm text-[#94A3B8]">Estadísticas y análisis de asesorías</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportExcel} className="gap-2 border-[rgba(70,130,180,.3)] text-[#94A3B8] hover:bg-[#111C2E] hover:text-[#F5F7FA]">
            <FileSpreadsheet className="h-4 w-4" /> Excel
          </Button>
          <Button variant="outline" onClick={handleExportPdf} className="gap-2 border-[rgba(70,130,180,.3)] text-[#94A3B8] hover:bg-[#111C2E] hover:text-[#F5F7FA]">
            <Download className="h-4 w-4" /> PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} dark>
              <div className="flex items-start gap-4">
                <div className={`rounded-lg ${stat.bg} p-3`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#F5F7FA]">{stat.value}</p>
                  <p className="text-sm text-[#94A3B8]">{stat.label}</p>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card dark>
          <h3 className="text-base font-semibold text-[#F5F7FA] mb-4">Sesiones por Mes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthData}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
              <XAxis dataKey="name" tick={{ fill: CHART_TICK, fontSize: 12 }} axisLine={{ stroke: CHART_GRID }} tickLine={{ stroke: CHART_GRID }} />
              <YAxis tick={{ fill: CHART_TICK, fontSize: 12 }} axisLine={{ stroke: CHART_GRID }} tickLine={{ stroke: CHART_GRID }} />
              <Tooltip content={<TooltipContent />} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
              <Bar dataKey="count" fill="#2D9CFF" radius={[4, 4, 0, 0]} name="Sesiones" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card dark>
          <h3 className="text-base font-semibold text-[#F5F7FA] mb-4">Sesiones por Estado</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%" cy="50%" outerRadius={100}
                dataKey="value" nameKey="name"
                label={renderPieLabel}
                labelLine={{ stroke: 'rgba(255,255,255,.2)' }}
              >
                {statusData.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<TooltipContent />} />
              <Legend
                formatter={(value) => <span style={{ color: '#94A3B8', fontSize: 12 }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card dark>
          <h3 className="text-base font-semibold text-[#F5F7FA] mb-4">Materias más solicitadas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subjectData} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
              <XAxis type="number" tick={{ fill: CHART_TICK, fontSize: 12 }} axisLine={{ stroke: CHART_GRID }} tickLine={{ stroke: CHART_GRID }} />
              <YAxis dataKey="name" type="category" tick={{ fill: CHART_TICK, fontSize: 11 }} width={130} axisLine={{ stroke: CHART_GRID }} tickLine={false} />
              <Tooltip content={<TooltipContent />} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
              <Bar dataKey="count" fill="#2D9CFF" radius={[0, 4, 4, 0]} name="Sesiones" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <div className="space-y-6">
          <Card dark>
            <h3 className="text-base font-semibold text-[#F5F7FA] mb-4">Uso del Chatbot</h3>
            <div className="flex gap-8">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-[#2D9CFF]/10 p-3">
                  <MessageSquare className="h-6 w-6 text-[#2D9CFF]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#F5F7FA]">{summary?.chatbot_conversations ?? 0}</p>
                  <p className="text-sm text-[#94A3B8]">Conversaciones</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-[#2D9CFF]/10 p-3">
                  <TrendingUp className="h-6 w-6 text-[#2D9CFF]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#F5F7FA]">{summary?.chatbot_messages ?? 0}</p>
                  <p className="text-sm text-[#94A3B8]">Mensajes</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-[#2D9CFF]/10 p-3">
                  <Users className="h-6 w-6 text-[#2D9CFF]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#F5F7FA]">{summary?.chatbot_active_users ?? 0}</p>
                  <p className="text-sm text-[#94A3B8]">Usuarios</p>
                </div>
              </div>
            </div>
          </Card>

          <Card dark>
            <h3 className="text-base font-semibold text-[#F5F7FA] mb-4">Top Docentes</h3>
            {(data?.top_teachers || []).length === 0 ? (
              <p className="text-sm text-[#94A3B8]">No hay datos disponibles</p>
            ) : (
              <div className="space-y-2">
                {(data?.top_teachers || []).slice(0, 5).map((t: { name: string; count: number }, i: number) => (
                  <div key={t.name} className="flex items-center justify-between rounded-lg bg-[#0B1526] p-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2D9CFF] text-xs text-white">{i + 1}</span>
                      <span className="text-sm font-medium text-[#F5F7FA]">{t.name}</span>
                    </div>
                    <span className="text-sm text-[#94A3B8]">{t.count} asesorías</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card dark>
            <h3 className="text-base font-semibold text-[#F5F7FA] mb-4">Top Asesores Pares</h3>
            {(data?.top_peer_tutors || []).length === 0 ? (
              <p className="text-sm text-[#94A3B8]">No hay datos disponibles</p>
            ) : (
              <div className="space-y-2">
                {(data?.top_peer_tutors || []).slice(0, 5).map((t: { name: string; count: number }, i: number) => (
                  <div key={t.name} className="flex items-center justify-between rounded-lg bg-[#0B1526] p-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#A78BFA] text-xs text-white">{i + 1}</span>
                      <span className="text-sm font-medium text-[#F5F7FA]">{t.name}</span>
                    </div>
                    <span className="text-sm text-[#94A3B8]">{t.count} asesorías</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
