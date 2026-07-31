import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  GraduationCap,
  MessageSquare,
  BookOpen,
  CalendarPlus,
  Clock,
  Users,
  Megaphone,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { Card, PageLoader, CardHeader, CardTitle, CardContent } from '@/components/ui/common'
 '@/components/ui/common'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { getTodaySessions, getSessions } from '@/services/tutoring.service'
import { getAnnouncements } from '@/services/users.service'
import { cn, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { TutoringSession } from '@/types'

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: todaySessions, isLoading: todayLoading, isError: todayError } = useQuery({
    queryKey: ['tutoring', 'today'],
    queryFn: getTodaySessions,
  })

  const { data: activeRes, isLoading: activeLoading } = useQuery({
    queryKey: ['tutoring', 'sessions', 'active'],
    queryFn: () => getSessions({ status: 'confirmed,in_progress' }),
  })

  const { data: upcomingRes, isLoading: upcomingLoading } = useQuery({
    queryKey: ['tutoring', 'sessions', 'upcoming'],
    queryFn: () => getSessions({ status: 'scheduled' }),
  })

  const { data: announcementsData, isLoading: announcementsLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => getAnnouncements(),
  })

  const allSessionsLoading = todayLoading || activeLoading || upcomingLoading

  const recentSessions: TutoringSession[] = useMemo(() => {
    const sessions = [
      ...(todaySessions || []),
      ...(activeRes?.results || []),
      ...(upcomingRes?.results || []),
    ]
    const seen = new Set<number>()
    const deduped = sessions.filter((s) => {
      if (seen.has(s.id)) return false
      seen.add(s.id)
      return true
    })
    return deduped
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      .slice(0, 5)
  }, [todaySessions, activeRes, upcomingRes])

  const stats = [
    {
      label: 'Asesorías hoy',
      value: todaySessions?.length ?? 0,
      icon: Clock,
      color: 'text-[#2D9CFF]',
      bg: 'bg-[#2D9CFF]/10',
      loading: todayLoading,
      error: todayError,
    },
    {
      label: 'Sesiones activas',
      value: activeRes?.results?.length ?? 0,
      icon: GraduationCap,
      color: 'text-[#22C55E]',
      bg: 'bg-[#22C55E]/10',
      loading: activeLoading,
    },
    {
      label: 'Próximas sesiones',
      value: upcomingRes?.results?.length ?? 0,
      icon: CalendarPlus,
      color: 'text-[#A78BFA]',
      bg: 'bg-[#A78BFA]/10',
      loading: upcomingLoading,
    },
    {
      label: 'Total sesiones',
      value: (todaySessions?.length ?? 0) + (activeRes?.count ?? 0) + (upcomingRes?.count ?? 0),
      icon: Users,
      color: 'text-[#2D9CFF]',
      bg: 'bg-[#2D9CFF]/10',
      loading: allSessionsLoading,
    },
  ]

  const quickActions = [
    { label: 'Nueva Asesoría', icon: CalendarPlus, href: '/tutoring/new' },
    { label: 'Abrir Chatbot', icon: MessageSquare, href: '/chatbot' },
    { label: 'Base de Conocimiento', icon: BookOpen, href: '/knowledge' },
  ]

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <Card dark>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#F5F7FA]">
                Bienvenido, {user?.first_name || 'Usuario'}
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                {user?.role_display || user?.role?.replace('_', ' ') || ''}
                {user?.career_name && (
                  <span className="ml-2 text-[#64748B]">- {user.career_name}</span>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {quickActions.map((action) => {
                const Icon = action.icon
                return (
                  <Button
                    key={action.href}
                    onClick={() => navigate(action.href)}
                    size="sm"
                    className="gap-2 bg-[#2D9CFF] hover:bg-[#5BB4FF] text-white"
                  >
                    <Icon className="h-4 w-4" /> {action.label}
                  </Button>
                )
              })}
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card dark key={stat.label}>
                <div className="flex items-start gap-4">
                  <div className={cn('rounded-lg p-3', stat.bg)}>
                    <Icon className={cn('h-6 w-6', stat.color)} />
                  </div>
                  <div>
                    {stat.loading ? (
                      <Spinner size="sm" className="mb-1" />
                    ) : stat.error ? (
                      <p className="text-lg font-bold text-[#64748B]">—</p>
                    ) : (
                      <p className="text-2xl font-bold text-[#F5F7FA]">{stat.value}</p>
                    )}
                    <p className="text-sm text-[#94A3B8]">{stat.label}</p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      </motion.div>

      <motion.div variants={item} className="grid gap-6 lg:grid-cols-2">
        <Card dark>
          <CardHeader>
            <CardTitle className="text-[#F5F7FA]">Asesorías Recientes</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/tutoring')} className="text-[#94A3B8] hover:text-[#F5F7FA]">
              Ver todas <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {todayError ? (
              <EmptyState
                icon={<AlertCircle size={48} className="text-red-300" />}
                title="Error al cargar sesiones"
                description="No se pudieron obtener las asesorías. Intenta recargar la página."
                action={
                  <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                    Recargar
                  </Button>
                }
              />
            ) : todayLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner size="md" />
              </div>
            ) : recentSessions.length > 0 ? (
              <div className="space-y-3">
                {recentSessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => navigate(`/tutoring/${session.id}`)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-[rgba(70,130,180,.1)] p-3 text-left transition-colors hover:bg-[#0B1526]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#F5F7FA]">{session.topic}</p>
                      <p className="text-xs text-[#94A3B8]">
                        {session.subject_name} -{' '}
                        {format(new Date(session.date), "d 'de' MMM yyyy", { locale: es })}
                      </p>
                    </div>
                    <Badge
                      variant={
                        session.status === 'completed'
                          ? 'success'
                          : session.status === 'confirmed'
                            ? 'success'
                            : session.status === 'scheduled'
                              ? 'info'
                              : session.status === 'in_progress'
                                ? 'warning'
                                : session.status === 'cancelled'
                                  ? 'danger'
                                  : 'default'
                      }
                    >
                      {STATUS_LABELS[session.status] || session.status}
                    </Badge>
                  </button>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Clock size={48} className="text-[#64748B]" />}
                title="Sin asesorías recientes"
                description="No tienes asesorías registradas aún. Crea una nueva para comenzar."
                action={
                  <Button size="sm" onClick={() => navigate('/tutoring/new')} className="bg-[#2D9CFF] hover:bg-[#5BB4FF]">
                    Nueva Asesoría
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>

        <Card dark>
          <CardHeader>
            <CardTitle className="text-[#F5F7FA]">Avisos</CardTitle>
          </CardHeader>
          <CardContent>
            {announcementsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner size="md" />
              </div>
            ) : announcementsData?.results && announcementsData.results.length > 0 ? (
              <div className="space-y-3">
                {announcementsData.results.slice(0, 5).map((announcement) => (
                  <div
                    key={announcement.id}
                    className="rounded-lg border border-[rgba(70,130,180,.1)] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-full bg-[#2D9CFF]/10 p-1.5">
                        <Megaphone className="h-4 w-4 text-[#2D9CFF]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-medium text-[#F5F7FA]">{announcement.title}</h4>
                        <p className="mt-1 text-xs text-[#94A3B8] line-clamp-2">
                          {announcement.content}
                        </p>
                        <p className="mt-2 text-xs text-[#64748B]">
                          {format(new Date(announcement.created_at), "d 'de' MMM yyyy", { locale: es })}
                          {announcement.author_name && ` - ${announcement.author_name}`}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Megaphone size={48} className="text-[#64748B]" />}
                title="No hay avisos"
                description="No hay anuncios publicados por el momento."
              />
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
