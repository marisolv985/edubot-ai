import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getCalendar } from '@/services/tutoring.service'
import { Card, PageLoader } from '@/components/ui/common'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { TutoringSession } from '@/types'

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

const statusDot: Record<string, string> = {
  scheduled: 'bg-yellow-400',
  confirmed: 'bg-emerald-400',
  in_progress: 'bg-blue-400',
  completed: 'bg-gray-500',
  cancelled: 'bg-red-400',
}
const statusLabel: Record<string, string> = {
  scheduled: 'Pendiente',
  confirmed: 'Confirmada',
  in_progress: 'En curso',
  completed: 'Completada',
  cancelled: 'Cancelada',
}
const statusBadge: Record<string, string> = {
  scheduled: 'bg-yellow-400/20 text-yellow-300',
  confirmed: 'bg-emerald-400/20 text-emerald-300',
  in_progress: 'bg-blue-400/20 text-blue-300',
  completed: 'bg-gray-500/20 text-gray-400',
  cancelled: 'bg-red-400/20 text-red-300',
}

export default function CalendarPage() {
  const navigate = useNavigate()
  const today = new Date()
  const [currentMonth, setCurrentMonth] = useState(today.getMonth())
  const [currentYear, setCurrentYear] = useState(today.getFullYear())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const { data: sessions, isLoading } = useQuery({
    queryKey: ['calendar', currentMonth + 1, currentYear],
    queryFn: () => getCalendar(currentMonth + 1, currentYear),
  })

  const sessionsByDate = (sessions || []).reduce<Record<string, TutoringSession[]>>((acc, s) => {
    if (!acc[s.date]) acc[s.date] = []
    acc[s.date].push(s)
    return acc
  }, {})

  const firstDay = new Date(currentYear, currentMonth, 1).getDay()
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1) }
    else setCurrentMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1) }
    else setCurrentMonth(m => m + 1)
  }

  const selectedSessions = selectedDate ? sessionsByDate[selectedDate] || [] : []
  const isToday = (d: number) => d === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear()

  if (isLoading) return <PageLoader />

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#F5F7FA]">Calendario de Asesorías</h2>
          <p className="text-sm text-[#94A3B8]">{MONTHS[currentMonth]} {currentYear}</p>
        </div>
        <Button onClick={() => navigate('/tutoring/new')} className="bg-[#2D9CFF] hover:bg-[#5BB4FF]">Nueva Asesoría</Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card dark className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={prevMonth}><ChevronLeft className="h-5 w-5" /></Button>
            <h3 className="text-lg font-semibold text-[#F5F7FA]">{MONTHS[currentMonth]} {currentYear}</h3>
            <Button variant="ghost" size="icon" onClick={nextMonth}><ChevronRight className="h-5 w-5" /></Button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {DAYS.map(d => (
              <div key={d} className="p-2 text-center text-xs font-medium text-[#64748B]">{d}</div>
            ))}
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              const daySessions = sessionsByDate[dateStr] || []
              const uniqueStatuses = [...new Set(daySessions.map(s => s.status))]

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDate(dateStr)}
                  className={cn(
                    'relative flex flex-col items-center justify-center rounded-xl py-1 transition-all',
                    isToday(day) ? 'bg-[#2D9CFF] text-white font-bold shadow-lg shadow-[#2D9CFF]/20' : 'text-[#F5F7FA] hover:bg-[rgba(45,156,255,.08)]',
                    selectedDate === dateStr && !isToday(day) && 'ring-2 ring-[#2D9CFF]/50 bg-[rgba(45,156,255,.12)]'
                  )}
                >
                  <span className="text-sm">{day}</span>
                  {uniqueStatuses.length > 0 && (
                    <div className="mt-0.5 flex gap-0.5">
                      {uniqueStatuses.map(st => (
                        <span key={st} className={cn('h-1.5 w-1.5 rounded-full', statusDot[st] || 'bg-gray-500')} />
                      ))}
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex gap-4 text-xs text-[#94A3B8]">
            {Object.entries(statusDot).filter(([k]) => k !== 'cancelled').map(([k, v]) => (
              <div key={k} className="flex items-center gap-1.5">
                <span className={cn('h-2.5 w-2.5 rounded-full', v)} /> {statusLabel[k]}
              </div>
            ))}
          </div>
        </Card>

        <Card dark>
          <h3 className="mb-3 text-lg font-semibold text-[#F5F7FA]">
            {selectedDate ? `Asesorías - ${selectedDate}` : 'Selecciona un día'}
          </h3>
          {selectedSessions.length === 0 ? (
            <p className="text-sm text-[#94A3B8]">{selectedDate ? 'Sin asesorías' : 'Selecciona una fecha'}</p>
          ) : (
            <div className="space-y-2">
              {selectedSessions.map(session => (
                <div
                  key={session.id}
                  onClick={() => navigate(`/tutoring/${session.id}`)}
                  className="cursor-pointer rounded-xl border border-[rgba(70,130,180,.12)] p-3 transition-colors hover:bg-[#0B1526]"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-sm font-medium text-[#F5F7FA] line-clamp-2">{session.topic}</p>
                    <span className={cn('inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium', statusBadge[session.status] || 'bg-gray-500/20 text-gray-400')}>
                      {statusLabel[session.status]}
                    </span>
                  </div>
                  <p className="text-xs text-[#94A3B8]">{session.start_time} - {session.end_time}</p>
                  <p className="text-xs text-[#64748B]">{session.student_name} · {session.subject_name}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </motion.div>
  )
}
