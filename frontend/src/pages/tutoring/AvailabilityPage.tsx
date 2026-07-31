import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Plus, Trash2, Clock, Calendar } from 'lucide-react'
import { getAvailabilities, createAvailability, deleteAvailability } from '@/services/tutoring.service'
import { useAuth } from '@/hooks/useAuth'
import { Card, PageLoader } from '@/components/ui/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import toast from 'react-hot-toast'

const DAYS = [
  { value: '0', label: 'Lunes' },
  { value: '1', label: 'Martes' },
  { value: '2', label: 'Miércoles' },
  { value: '3', label: 'Jueves' },
  { value: '4', label: 'Viernes' },
]

const availSchema = z.object({
  day_of_week: z.string().min(1, 'Selecciona un día'),
  start_time: z.string().min(1, 'Hora de inicio requerida'),
  end_time: z.string().min(1, 'Hora de fin requerida'),
}).refine((data) => data.start_time < data.end_time, {
  message: 'La hora de fin debe ser posterior a la de inicio',
  path: ['end_time'],
})

type AvailForm = z.infer<typeof availSchema>

export default function AvailabilityPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['availabilities'],
    queryFn: () => getAvailabilities({ teacher: user?.id }),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AvailForm>({
    resolver: zodResolver(availSchema),
  })

  const createMutation = useMutation({
    mutationFn: (formData: AvailForm) => createAvailability({
      day_of_week: Number(formData.day_of_week),
      start_time: formData.start_time,
      end_time: formData.end_time,
    }),
    onSuccess: () => {
      toast.success('Disponibilidad agregada')
      reset()
      queryClient.invalidateQueries({ queryKey: ['availabilities'] })
    },
    onError: (err: any) => {
      const msg = err.response?.data?.start_time || err.response?.data?.detail || 'Error al agregar disponibilidad'
      toast.error(typeof msg === 'string' ? msg : 'Error de validación')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteAvailability(id),
    onSuccess: () => {
      toast.success('Disponibilidad eliminada')
      setDeleteId(null)
      queryClient.invalidateQueries({ queryKey: ['availabilities'] })
    },
    onError: () => toast.error('Error al eliminar'),
  })

  const availabilities = data?.results ?? []

  if (isLoading) return <PageLoader />

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#F5F7FA]">Mi Disponibilidad</h2>
        <p className="text-sm text-[#94A3B8]">Configura tus horarios disponibles para asesorías</p>
      </div>

      <Card dark>
        <h3 className="mb-4 text-lg font-semibold text-[#F5F7FA]">Agregar horario</h3>
        <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Select dark label="Día" placeholder="Selecciona día" options={DAYS} error={errors.day_of_week?.message} {...register('day_of_week')} />
            <Input dark label="Hora inicio" type="time" error={errors.start_time?.message} {...register('start_time')} />
            <Input dark label="Hora fin" type="time" error={errors.end_time?.message} {...register('end_time')} />
          </div>
          <div className="flex justify-end">
            <Button type="submit" isLoading={createMutation.isPending} className="bg-[#2D9CFF] hover:bg-[#5BB4FF]">
              <Plus className="h-4 w-4" /> Agregar
            </Button>
          </div>
        </form>
      </Card>

      <Card dark>
        <h3 className="mb-4 text-lg font-semibold text-[#F5F7FA]">Horarios configurados</h3>
        {availabilities.length === 0 ? (
          <div className="flex flex-col items-center py-8 text-[#64748B]">
            <Calendar className="h-12 w-12 mb-2" />
            <p className="text-sm">Sin horarios configurados</p>
          </div>
        ) : (
          <div className="space-y-2">
            {availabilities.map((av) => (
              <div key={av.id} className="flex items-center justify-between rounded-xl border border-[rgba(70,130,180,.12)] p-3 hover:bg-[#0B1526] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[rgba(45,156,255,.1)] p-2.5">
                    <Clock className="h-4 w-4 text-[#2D9CFF]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#F5F7FA]">{DAYS.find(d => d.value === String(av.day_of_week))?.label}</p>
                    <p className="text-xs text-[#94A3B8]">{av.start_time} - {av.end_time}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setDeleteId(av.id)}>
                  <Trash2 className="h-4 w-4 text-red-400" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Eliminar horario"
        message="¿Eliminar este horario de disponibilidad?"
        isLoading={deleteMutation.isPending}
      />
    </motion.div>
  )
}
