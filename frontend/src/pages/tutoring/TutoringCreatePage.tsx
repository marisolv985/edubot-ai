import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useController } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { createSession } from '@/services/tutoring.service'
import { getStudents, getTeachers, getPeerTutors, getSubjects, getCareers } from '@/services/users.service'
import { useNotifications } from '@/contexts/NotificationContext'
import { Card, PageLoader } from '@/components/ui/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { TutoringSession, CreateSessionData } from '@/types'
import toast from 'react-hot-toast'

const sessionSchema = z.object({
  student: z.string().min(1, 'Selecciona un estudiante'),
  career: z.string().optional(),
  subject: z.string().min(1, 'Selecciona una materia'),
  tutor: z.string().min(1, 'Selecciona docente o asesor par'),
  date: z.string().min(1, 'Selecciona fecha').refine((d) => {
    const day = new Date(d + 'T00:00:00').getDay()
    return day !== 0 && day !== 6
  }, 'No se pueden agendar asesorías en sábado o domingo'),
  start_time: z.string().min(1, 'Hora de inicio'),
  end_time: z.string().min(1, 'Hora de fin'),
  modality: z.string().min(1, 'Selecciona modalidad'),
  room: z.string().optional(),
  meet_link: z.string().optional(),
  topic: z.string().min(1, 'El tema es requerido'),
})

type SessionFormData = z.infer<typeof sessionSchema>

export default function TutoringCreatePage() {
  const navigate = useNavigate()
  const { addNotification } = useNotifications()

  const { data: studentsData, isLoading: loadingStudents } = useQuery({
    queryKey: ['students-list'],
    queryFn: () => getStudents(),
  })

  const { data: subjectsData } = useQuery({
    queryKey: ['subjects-list'],
    queryFn: () => getSubjects({ page_size: 200 }),
  })

  const { data: teachersData } = useQuery({
    queryKey: ['teachers-list'],
    queryFn: () => getTeachers(),
  })

  const { data: tutorsData } = useQuery({
    queryKey: ['peer-tutors-list'],
    queryFn: () => getPeerTutors(),
  })

  const { data: careersData } = useQuery({
    queryKey: ['careers-list-tutoring'],
    queryFn: () => getCareers({}),
  })

  const { register, handleSubmit, watch, control, setValue, formState: { errors, isSubmitting } } = useForm<SessionFormData>({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      modality: 'presencial',
      student: '',
      career: '',
      subject: '',
      tutor: '',
      date: '',
      start_time: '',
      end_time: '',
      room: '',
      meet_link: '',
      topic: '',
    },
  })

  const selectedModality = watch('modality', 'presencial')
  const selectedCareer = watch('career', '')
  const today = new Date().toISOString().split('T')[0]

  const students = studentsData || []
  const allSubjects = subjectsData || []
  const teachers = teachersData || []
  const tutors = tutorsData || []
  const careers = careersData || []

  const filteredSubjects = selectedCareer
    ? allSubjects.filter((s: any) => String(s.career) === selectedCareer)
    : allSubjects

  const tutorOptions = [
    ...teachers.map((t: any) => ({ value: String(t.id), label: `${t.full_name} (Docente)` })),
    ...tutors.map((t: any) => ({ value: String(t.id), label: `${t.full_name} (Asesor Par)` })),
  ]

  const dateField = useController({ name: 'date', control, rules: { required: true } })
  const handleDateChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (val) {
      const day = new Date(val + 'T00:00:00').getDay()
      if (day === 0 || day === 6) {
        toast.error('No se permiten sábados ni domingos')
        return
      }
    }
    dateField.field.onChange(val)
  }, [dateField.field])

  const createMutation = useMutation({
    mutationFn: (data: SessionFormData) => {
      const tutorId = Number(data.tutor)
      const isTeacher = teachers.some(t => t.id === tutorId)

      const location = data.modality === 'presencial' && data.room
        ? `Aula ${data.room}`
        : data.modality === 'virtual' && data.meet_link
          ? data.meet_link
          : undefined

      return createSession({
        student: Number(data.student),
        subject: Number(data.subject),
        teacher: isTeacher ? tutorId : undefined,
        peer_tutor: !isTeacher ? tutorId : undefined,
        modality: data.modality,
        date: data.date,
        start_time: data.start_time,
        end_time: data.end_time,
        topic: data.topic,
        location,
      } as CreateSessionData)
    },
    onSuccess: (data: TutoringSession) => {
      toast.success('Asesoría creada')
      addNotification({
        title: 'Nueva asesoría creada',
        message: `${data.subject_name} - ${data.date}`,
        type: 'success',
        link: `/tutoring/${data.id}`,
      })
      navigate(`/tutoring/${data.id}`)
    },
    onError: (err: any) => {
      const detail = err?.response?.data
      const msg = typeof detail === 'object' ? Object.values(detail).flat().join(', ') : (detail || 'Error al crear la asesoría')
      toast.error(msg)
    },
  })

  if (loadingStudents) return <PageLoader />

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-[#F5F7FA]">Nueva Asesoría</h2>
          <p className="text-sm text-[#94A3B8]">Programa una sesión de tutoría</p>
        </div>
      </div>

      <Card dark>
        <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              dark
              label="Estudiante"
              placeholder="Seleccionar estudiante"
              options={students.map((s: any) => ({ value: String(s.id), label: `${s.full_name} - ${s.career_name || ''}` }))}
              error={errors.student?.message}
              {...register('student')}
            />
            <Select
              dark
              label="Tutor"
              placeholder="Seleccionar tutor"
              options={tutorOptions}
              error={errors.tutor?.message}
              {...register('tutor')}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              dark
              label="Carrera"
              placeholder="Filtrar por carrera"
              options={careers.map((c: any) => ({ value: String(c.id), label: c.name }))}
              {...register('career', {
                onChange: () => setValue?.('subject', ''),
              })}
            />
            <Select
              dark
              label="Materia"
              placeholder={selectedCareer ? 'Seleccionar materia' : 'Elige una carrera primero'}
              options={filteredSubjects.map((s: any) => ({ value: String(s.id), label: `${s.name} (${s.cuatrimestre}°)` }))}
              error={errors.subject?.message}
              {...register('subject')}
            />
          </div>

          <Select
            dark
            label="Docente / Asesor Par"
            placeholder="Seleccionar docente o asesor"
            options={tutorOptions}
            error={errors.tutor?.message}
            {...register('tutor')}
          />

          <div className="grid gap-5 sm:grid-cols-3">
            <Input
              dark
              label="Fecha (lunes a viernes)"
              type="date"
              min={today}
              value={dateField.field.value || ''}
              onChange={handleDateChange}
              onBlur={dateField.field.onBlur}
              ref={dateField.field.ref}
              name={dateField.field.name}
              error={errors.date?.message}
            />
            <Input dark label="Hora inicio" type="time" error={errors.start_time?.message} {...register('start_time')} />
            <Input dark label="Hora fin" type="time" error={errors.end_time?.message} {...register('end_time')} />
          </div>

          <Select
            dark
            label="Modalidad"
            options={[
              { value: 'presencial', label: 'Presencial' },
              { value: 'virtual', label: 'Virtual' },
            ]}
            error={errors.modality?.message}
            {...register('modality')}
          />

          {selectedModality === 'presencial' ? (
            <Select
              dark
              label="Aula"
              placeholder="Seleccionar aula"
              options={[
                { value: '1', label: 'Aula 1' },
                { value: '2', label: 'Aula 2' },
                { value: '3', label: 'Aula 3' },
                { value: '4', label: 'Aula 4' },
                { value: '5', label: 'Aula 5' },
              ]}
              error={errors.room?.message}
              {...register('room')}
            />
          ) : (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#F5F7FA]">Enlace de la reunión</label>
              <Input
                dark
                placeholder="Pega el enlace de Meet, Zoom o Teams"
                error={errors.meet_link?.message}
                {...register('meet_link')}
              />
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                <span className="text-[#2D9CFF] cursor-pointer hover:underline" onClick={() => window.open('https://meet.google.com/new', '_blank')}>
                  Crea una reunión en Google Meet
                </span>
                {' '}y copia el enlace de la barra de direcciones.
              </p>
            </div>
          )}

          <Input dark label="Tema de la asesoría" placeholder="¿Qué tema se va a tratar?" error={errors.topic?.message} {...register('topic')} />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => navigate(-1)}>Cancelar</Button>
            <Button type="submit" isLoading={createMutation.isPending} className="bg-[#2D9CFF] hover:bg-[#5BB4FF]">
              Programar Asesoría
            </Button>
          </div>
        </form>
      </Card>
    </motion.div>
  )
}
