import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  ArrowLeft, CheckCircle, XCircle, User, CalendarDays, Clock,
  MapPin, BookOpen, Send, Paperclip, FileCheck, MessageSquare,
} from 'lucide-react'
import { getSession, cancelSession, completeSession, confirmSession, createFollowUpWithFile } from '@/services/tutoring.service'
import { useAuth } from '@/hooks/useAuth'
import { Card, Badge } from '@/components/ui/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PageLoader } from '@/components/ui/common'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
import type { TutoringFollowUp } from '@/types'
import toast from 'react-hot-toast'

export default function TutoringDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user, isTeacher } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [cancelOpen, setCancelOpen] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [observation, setObservation] = useState('')
  const [agreements, setAgreements] = useState('')
  const [progress, setProgress] = useState('')
  const [attendance, setAttendance] = useState(true)
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null)

  const { data: session, isLoading } = useQuery({
    queryKey: ['tutoring-session', id],
    queryFn: () => getSession(Number(id)),
    enabled: !!id,
  })

  const cancelMutation = useMutation({
    mutationFn: () => cancelSession(Number(id)),
    onSuccess: () => {
      toast.success('Asesoría cancelada')
      setCancelOpen(false)
      queryClient.invalidateQueries({ queryKey: ['tutoring-session', id] })
    },
    onError: () => toast.error('Error al cancelar'),
  })

  const completeMutation = useMutation({
    mutationFn: () => completeSession(Number(id)),
    onSuccess: () => {
      toast.success('Asesoría completada')
      setCompleteOpen(false)
      queryClient.invalidateQueries({ queryKey: ['tutoring-session', id] })
    },
    onError: () => toast.error('Error al completar'),
  })

  const confirmMutation = useMutation({
    mutationFn: () => confirmSession(Number(id)),
    onSuccess: () => {
      toast.success('Asesoría confirmada')
      queryClient.invalidateQueries({ queryKey: ['tutoring-session', id] })
    },
    onError: () => toast.error('Error al confirmar'),
  })

  const followUpMutation = useMutation({
    mutationFn: () =>
      createFollowUpWithFile({
        session: Number(id),
        observations: observation,
        agreements: agreements || undefined,
        progress: progress || undefined,
        attendance,
        evidence: evidenceFile || undefined,
      }),
    onSuccess: () => {
      toast.success('Seguimiento registrado')
      setObservation('')
      setAgreements('')
      setProgress('')
      setAttendance(true)
      setEvidenceFile(null)
      queryClient.invalidateQueries({ queryKey: ['tutoring-session', id] })
    },
    onError: () => toast.error('Error al guardar seguimiento'),
  })

  if (isLoading) return <PageLoader />
  if (!session) return <div className="text-center py-12 text-[#94A3B8]">Asesoría no encontrada</div>

  const followUps: TutoringFollowUp[] = session.follow_ups || []

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/tutoring')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-[#F5F7FA]">{session.topic}</h2>
          <div className="mt-1 flex items-center gap-2">
            <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', STATUS_COLORS[session.status])}>
              {STATUS_LABELS[session.status]}
            </span>
            <span className="text-sm text-[#94A3B8]">{session.subject_name}</span>
          </div>
        </div>
      </div>

      {(session.status === 'scheduled' || session.status === 'in_progress') && (
        <div className="flex gap-2">
          {session.status === 'scheduled' && (
            <Button onClick={() => confirmMutation.mutate()} className="gap-2" variant="default" isLoading={confirmMutation.isPending}>
              <CheckCircle className="h-4 w-4" /> Confirmar
            </Button>
          )}
          <Button onClick={() => setCompleteOpen(true)} className="gap-2" variant="default" isLoading={completeMutation.isPending}>
            <FileCheck className="h-4 w-4" /> Completar
          </Button>
          <Button onClick={() => setCancelOpen(true)} variant="destructive" className="gap-2" isLoading={cancelMutation.isPending}>
            <XCircle className="h-4 w-4" /> Cancelar
          </Button>
        </div>
      )}

      <Card>
        <h3 className="mb-4 text-lg font-semibold text-[#F5F7FA]">Información de la sesión</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <InfoItem icon={User} label="Estudiante" value={session.student_name} />
          <InfoItem icon={User} label="Docente" value={session.teacher_name || '-'} />
          <InfoItem icon={User} label="Asesor Par" value={session.peer_tutor_name || '-'} />
          <InfoItem icon={BookOpen} label="Materia" value={session.subject_name} />
          <InfoItem icon={CalendarDays} label="Fecha" value={format(new Date(session.date + 'T00:00:00'), 'EEEE, dd MMMM yyyy', { locale: es })} />
          <InfoItem icon={Clock} label="Horario" value={`${session.start_time} - ${session.end_time}`} />
          <InfoItem icon={MapPin} label="Modalidad" value={session.modality_display || session.modality} />
          {session.location && <InfoItem icon={MapPin} label="Lugar" value={session.location} />}
        </div>
        {session.notes && (
          <div className="mt-4 border-t pt-4">
            <p className="text-xs text-[#94A3B8] mb-1">Notas</p>
            <p className="text-sm text-[#F5F7FA]">{session.notes}</p>
          </div>
        )}
      </Card>

      <Card>
        <h3 className="mb-4 text-lg font-semibold text-[#F5F7FA]">Seguimiento</h3>

        {followUps.length > 0 ? (
          <div className="mb-6 space-y-3">
            {followUps.map((fu: TutoringFollowUp) => (
              <div key={fu.id} className="rounded-lg border border-[rgba(70,130,180,.1)] p-4">
                <div className="mb-2 flex items-center gap-2">
                  <User className="h-4 w-4 text-[#64748B]" />
                  <span className="text-sm font-medium text-[#F5F7FA]">{fu.author_name}</span>
                  <span className="text-xs text-[#64748B]">
                    {format(new Date(fu.created_at), 'dd/MM/yyyy HH:mm')}
                  </span>
                  <span className={cn('ml-auto inline-flex rounded-full px-2 py-0.5 text-xs', fu.attendance ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                    {fu.attendance ? 'Asistió' : 'No asistió'}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-[#94A3B8]"><MessageSquare className="inline h-3.5 w-3.5 mr-1" />{fu.observations}</p>
                  {fu.agreements && <p className="text-sm text-[#94A3B8]"><strong>Acuerdos:</strong> {fu.agreements}</p>}
                  {fu.progress && <p className="text-sm text-[#94A3B8]"><strong>Progreso:</strong> {fu.progress}</p>}
                  {fu.evidence && (
                    <a href={fu.evidence} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-[#2D9CFF] hover:underline">
                      <Paperclip className="h-3 w-3" /> Ver evidencia
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mb-6 text-sm text-[#94A3B8]">No hay seguimientos registrados</p>
        )}

        {session.status !== 'cancelled' && (
          <div className="space-y-3 border-t pt-4">
            <h4 className="text-sm font-semibold text-[#F5F7FA]">Nuevo seguimiento</h4>
            <Input
              placeholder="Observaciones *"
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
            />
            <Input
              placeholder="Acuerdos"
              value={agreements}
              onChange={(e) => setAgreements(e.target.value)}
            />
            <Input
              placeholder="Progreso"
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
            />
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={attendance}
                  onChange={(e) => setAttendance(e.target.checked)}
                  className="h-4 w-4 rounded border-[rgba(70,130,180,.18)] text-[#2D9CFF]"
                />
                <span className="text-sm text-[#F5F7FA]">Asistió</span>
              </label>
              <label className="flex items-center gap-1 text-sm text-[#2D9CFF] cursor-pointer hover:text-[#2D9CFF]">
                <Paperclip className="h-4 w-4" />
                {evidenceFile ? evidenceFile.name : 'Adjuntar evidencia'}
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.jpg,.png"
                  onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <div className="flex justify-end">
              <Button
                onClick={() => observation.trim() && followUpMutation.mutate()}
                disabled={!observation.trim() || followUpMutation.isPending}
                isLoading={followUpMutation.isPending}
              >
                <Send className="h-4 w-4" /> Guardar Seguimiento
              </Button>
            </div>
          </div>
        )}
      </Card>

      <ConfirmDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => cancelMutation.mutate()}
        title="Cancelar asesoría"
        message="¿Estás seguro de cancelar esta asesoría?"
        isLoading={cancelMutation.isPending}
      />
      <ConfirmDialog
        isOpen={completeOpen}
        onClose={() => setCompleteOpen(false)}
        onConfirm={() => completeMutation.mutate()}
        title="Completar asesoría"
        message="¿Marcar esta asesoría como completada?"
        confirmLabel="Completar"
        variant="destructive"
        isLoading={completeMutation.isPending}
      />
    </motion.div>
  )
}

function InfoItem({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-lg bg-[rgba(45,156,255,.1)] p-2">
        <Icon className="h-5 w-5 text-[#2D9CFF]" />
      </div>
      <div>
        <p className="text-xs text-[#94A3B8]">{label}</p>
        <p className="font-medium text-[#F5F7FA]">{value}</p>
      </div>
    </div>
  )
}
