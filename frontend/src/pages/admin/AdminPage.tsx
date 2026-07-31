import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Building2, BookOpen, Megaphone } from 'lucide-react'
import {
  getCareers, createCareer, updateCareer, deleteCareer,
  getSubjects, createSubject, updateSubject,
  getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement,
} from '@/services/users.service'
import { Card } from '@/components/ui/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Badge, PageLoader } from '@/components/ui/common'
import { Modal } from '@/components/ui/modal'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EmptyState } from '@/components/ui/empty-state'
import type { Career, Subject, Announcement } from '@/types'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

type Tab = 'careers' | 'subjects' | 'announcements'

const careerSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  code: z.string().min(1, 'El código es requerido'),
  description: z.string().optional().nullable(),
})

type CareerFormData = z.infer<typeof careerSchema>

const subjectSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  code: z.string().min(1, 'El código es requerido'),
  description: z.string().optional().nullable(),
  career: z.string().min(1, 'La carrera es requerida'),
})

type SubjectFormData = z.infer<typeof subjectSchema>

const announcementSchema = z.object({
  title: z.string().min(1, 'El título es requerido'),
  content: z.string().min(1, 'El contenido es requerido'),
  is_published: z.boolean(),
})

type AnnouncementFormData = z.infer<typeof announcementSchema>

export default function AdminPage() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<Tab>('careers')
  const [showCareerModal, setShowCareerModal] = useState(false)
  const [showSubjectModal, setShowSubjectModal] = useState(false)
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false)
  const [editCareer, setEditCareer] = useState<Career | null>(null)
  const [editSubject, setEditSubject] = useState<Subject | null>(null)
  const [editAnnouncement, setEditAnnouncement] = useState<Announcement | null>(null)
  const [deleteCareerId, setDeleteCareerId] = useState<number | null>(null)
  const [deleteAnnouncementId, setDeleteAnnouncementId] = useState<number | null>(null)

  const { data: careersData, isLoading: careersLoading } = useQuery({
    queryKey: ['admin-careers'],
    queryFn: () => getCareers({}),
    enabled: activeTab === 'careers',
  })
  const careers = careersData || []

  const { data: subjectsData, isLoading: subjectsLoading } = useQuery({
    queryKey: ['admin-subjects'],
    queryFn: () => getSubjects({}),
    enabled: activeTab === 'subjects',
  })
  const subjects = subjectsData || []

  const { data: announcementsData, isLoading: announcementsLoading } = useQuery({
    queryKey: ['admin-announcements'],
    queryFn: () => getAnnouncements({}),
    enabled: activeTab === 'announcements',
  })
  const announcements = announcementsData?.results || []

  const careerForm = useForm<CareerFormData>({ resolver: zodResolver(careerSchema) })
  const careerMutation = useMutation({
    mutationFn: (data: CareerFormData) => {
      if (editCareer) return updateCareer(editCareer.id, data as Partial<Career>)
      return createCareer(data as Partial<Career>)
    },
    onSuccess: () => {
      toast.success(editCareer ? 'Carrera actualizada' : 'Carrera creada')
      setShowCareerModal(false)
      setEditCareer(null)
      careerForm.reset()
      queryClient.invalidateQueries({ queryKey: ['admin-careers'] })
    },
    onError: () => toast.error('Error al guardar carrera'),
  })

  const deleteCareerMutation = useMutation({
    mutationFn: (id: number) => updateCareer(id, { is_active: false } as Partial<Career>),
    onSuccess: () => {
      toast.success('Carrera desactivada')
      setDeleteCareerId(null)
      queryClient.invalidateQueries({ queryKey: ['admin-careers'] })
    },
    onError: () => toast.error('Error al desactivar carrera'),
  })

  const subjectForm = useForm<SubjectFormData>({ resolver: zodResolver(subjectSchema) })
  const subjectMutation = useMutation({
    mutationFn: (data: SubjectFormData) => {
      const payload = { ...data, career: Number(data.career) }
      if (editSubject) return updateSubject(editSubject.id, payload as Partial<Subject>)
      return createSubject(payload as Partial<Subject>)
    },
    onSuccess: () => {
      toast.success(editSubject ? 'Materia actualizada' : 'Materia creada')
      setShowSubjectModal(false)
      setEditSubject(null)
      subjectForm.reset()
      queryClient.invalidateQueries({ queryKey: ['admin-subjects'] })
    },
    onError: () => toast.error('Error al guardar materia'),
  })

  const announcementForm = useForm<AnnouncementFormData>({ resolver: zodResolver(announcementSchema) })
  const announcementMutation = useMutation({
    mutationFn: (data: AnnouncementFormData) => {
      if (editAnnouncement) return updateAnnouncement(editAnnouncement.id, data as Partial<Announcement>)
      return createAnnouncement(data as Partial<Announcement>)
    },
    onSuccess: () => {
      toast.success(editAnnouncement ? 'Anuncio actualizado' : 'Anuncio creado')
      setShowAnnouncementModal(false)
      setEditAnnouncement(null)
      announcementForm.reset()
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] })
    },
    onError: () => toast.error('Error al guardar anuncio'),
  })

  const deleteAnnouncementMutation = useMutation({
    mutationFn: (id: number) => deleteAnnouncement(id),
    onSuccess: () => {
      toast.success('Anuncio eliminado')
      setDeleteAnnouncementId(null)
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] })
    },
    onError: () => toast.error('Error al eliminar anuncio'),
  })

  const tabs: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'careers', label: 'Carreras', icon: Building2 },
    { key: 'subjects', label: 'Materias', icon: BookOpen },
    { key: 'announcements', label: 'Anuncios', icon: Megaphone },
  ]

  const isLoading =
    (activeTab === 'careers' && careersLoading) ||
    (activeTab === 'subjects' && subjectsLoading) ||
    (activeTab === 'announcements' && announcementsLoading)

  const openCareerModal = (career?: Career) => {
    setEditCareer(career || null)
    careerForm.reset(career ? { name: career.name, code: career.code, description: career.description } : { name: '', code: '', description: '' })
    setShowCareerModal(true)
  }

  const openSubjectModal = (subject?: Subject) => {
    setEditSubject(subject || null)
    subjectForm.reset(
      subject
        ? { name: subject.name, code: subject.code, description: subject.description, career: String(subject.career) }
        : { name: '', code: '', description: '', career: '' }
    )
    setShowSubjectModal(true)
  }

  const openAnnouncementModal = (announcement?: Announcement) => {
    setEditAnnouncement(announcement || null)
    announcementForm.reset(
      announcement
        ? { title: announcement.title, content: announcement.content, is_published: announcement.is_published }
        : { title: '', content: '', is_published: true }
    )
    setShowAnnouncementModal(true)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#F5F7FA]">Administración</h2>
        <p className="text-sm text-[#94A3B8]">Configuración del sistema</p>
      </div>

      <div className="flex gap-1 rounded-xl bg-[rgba(45,156,255,.08)] p-1">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                activeTab === tab.key ? 'bg-[#111C2E] text-[#2D9CFF] shadow-sm' : 'text-[#94A3B8] hover:text-[#F5F7FA]'
              }`}
            >
              <Icon className="h-4 w-4" /> {tab.label}
            </button>
          )
        })}
      </div>

      {isLoading ? (
        <PageLoader />
      ) : (
        <>
          {activeTab === 'careers' && (
            <div className="space-y-4">
              <Button onClick={() => openCareerModal()} className="gap-2">
                <Plus className="h-4 w-4" /> Nueva Carrera
              </Button>
              {careers.length === 0 ? (
                <EmptyState title="No hay carreras" description="Crea la primera carrera" />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {careers.map((career: Career) => (
                    <Card key={career.id}>
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-[#F5F7FA]">{career.name}</h3>
                          <p className="text-xs text-[#94A3B8]">{career.code}</p>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openCareerModal(career)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteCareerId(career.id)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-[#94A3B8]">{career.description}</p>
                      <Badge className={`mt-2 ${career.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {career.is_active ? 'Activa' : 'Inactiva'}
                      </Badge>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'subjects' && (
            <div className="space-y-4">
              <Button onClick={() => openSubjectModal()} className="gap-2">
                <Plus className="h-4 w-4" /> Nueva Materia
              </Button>
              {subjects.length === 0 ? (
                <EmptyState title="No hay materias" description="Crea la primera materia" />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {subjects.map((subject: Subject) => (
                    <Card key={subject.id}>
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-[#F5F7FA]">{subject.name}</h3>
                          <p className="text-xs text-[#94A3B8]">{subject.code} - {subject.career_name}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => openSubjectModal(subject)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="mt-2 text-sm text-[#94A3B8]">{subject.description}</p>
                      <Badge className={`mt-2 ${subject.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {subject.is_active ? 'Activa' : 'Inactiva'}
                      </Badge>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'announcements' && (
            <div className="space-y-4">
              <Button onClick={() => openAnnouncementModal()} className="gap-2">
                <Plus className="h-4 w-4" /> Nuevo Anuncio
              </Button>
              {announcements.length === 0 ? (
                <EmptyState title="No hay anuncios" description="Crea el primer anuncio" />
              ) : (
                <div className="space-y-3">
                  {announcements.map((ann: Announcement) => (
                    <Card key={ann.id}>
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-[#F5F7FA]">{ann.title}</h3>
                            {ann.is_published && <Badge className="bg-green-100 text-green-800">Publicado</Badge>}
                          </div>
                          <p className="mt-1 text-sm text-[#94A3B8]">{ann.content}</p>
                          <div className="mt-2 flex items-center gap-3 text-xs text-[#64748B]">
                            <span>{ann.author_name}</span>
                            <span>{format(new Date(ann.created_at), 'dd/MM/yyyy HH:mm')}</span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openAnnouncementModal(ann)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteAnnouncementId(ann.id)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      <Modal
        dark
        isOpen={showCareerModal}
        onClose={() => { setShowCareerModal(false); setEditCareer(null); careerForm.reset() }}
        title={editCareer ? 'Editar Carrera' : 'Nueva Carrera'}
      >
        <form onSubmit={careerForm.handleSubmit((data) => careerMutation.mutate(data))} className="space-y-4">
          <Input dark label="Nombre" error={careerForm.formState.errors.name?.message} {...careerForm.register('name')} />
          <Input dark label="Código" error={careerForm.formState.errors.code?.message} {...careerForm.register('code')} />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#F5F7FA]">Descripción</label>
            <textarea
              className="flex min-h-[80px] w-full rounded-xl border border-[rgba(70,130,180,.18)] bg-[#0B1526] px-4 py-3 text-sm text-[#F5F7FA] placeholder:text-[#64748B] focus:border-[#2D9CFF]/50 focus:outline-none focus:ring-1 focus:ring-[#2D9CFF]/30"
              {...careerForm.register('description')}
            />
            {careerForm.formState.errors.description?.message && (
              <p className="mt-1 text-xs text-red-400">{careerForm.formState.errors.description.message}</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => { setShowCareerModal(false); setEditCareer(null); careerForm.reset() }}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={careerMutation.isPending}>
              {editCareer ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        dark
        isOpen={showSubjectModal}
        onClose={() => { setShowSubjectModal(false); setEditSubject(null); subjectForm.reset() }}
        title={editSubject ? 'Editar Materia' : 'Nueva Materia'}
      >
        <form onSubmit={subjectForm.handleSubmit((data) => subjectMutation.mutate(data))} className="space-y-4">
          <Input dark label="Nombre" error={subjectForm.formState.errors.name?.message} {...subjectForm.register('name')} />
          <Input dark label="Código" error={subjectForm.formState.errors.code?.message} {...subjectForm.register('code')} />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#F5F7FA]">Descripción</label>
            <textarea
              className="flex min-h-[80px] w-full rounded-xl border border-[rgba(70,130,180,.18)] bg-[#0B1526] px-4 py-3 text-sm text-[#F5F7FA] placeholder:text-[#64748B] focus:border-[#2D9CFF]/50 focus:outline-none focus:ring-1 focus:ring-[#2D9CFF]/30"
              {...subjectForm.register('description')}
            />
          </div>
          <Select
            dark
            label="Carrera"
            placeholder="Selecciona carrera"
            options={careers.map((c: Career) => ({ value: String(c.id), label: c.name }))}
            error={subjectForm.formState.errors.career?.message}
            {...subjectForm.register('career')}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => { setShowSubjectModal(false); setEditSubject(null); subjectForm.reset() }}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={subjectMutation.isPending}>
              {editSubject ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        dark
        isOpen={showAnnouncementModal}
        onClose={() => { setShowAnnouncementModal(false); setEditAnnouncement(null); announcementForm.reset() }}
        title={editAnnouncement ? 'Editar Anuncio' : 'Nuevo Anuncio'}
        size="lg"
      >
        <form onSubmit={announcementForm.handleSubmit((data) => announcementMutation.mutate(data))} className="space-y-4">
          <Input dark label="Título" error={announcementForm.formState.errors.title?.message} {...announcementForm.register('title')} />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#F5F7FA]">Contenido</label>
            <textarea
              className="flex min-h-[120px] w-full rounded-xl border border-[rgba(70,130,180,.18)] bg-[#0B1526] px-4 py-3 text-sm text-[#F5F7FA] placeholder:text-[#64748B] focus:border-[#2D9CFF]/50 focus:outline-none focus:ring-1 focus:ring-[#2D9CFF]/30"
              {...announcementForm.register('content')}
            />
            {announcementForm.formState.errors.content?.message && (
              <p className="mt-1 text-xs text-red-400">{announcementForm.formState.errors.content.message}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="is_published" className="h-4 w-4 rounded border-[rgba(70,130,180,.18)] text-[#2D9CFF]" {...announcementForm.register('is_published')} />
            <label htmlFor="is_published" className="text-sm text-[#F5F7FA]">Publicar anuncio</label>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => { setShowAnnouncementModal(false); setEditAnnouncement(null); announcementForm.reset() }}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={announcementMutation.isPending}>
              {editAnnouncement ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteCareerId}
        onClose={() => setDeleteCareerId(null)}
        onConfirm={() => deleteCareerId && deleteCareerMutation.mutate(deleteCareerId)}
        title="Desactivar carrera"
        message="¿Desactivar esta carrera?"
        confirmLabel="Desactivar"
        variant="destructive"
        isLoading={deleteCareerMutation.isPending}
      />
      <ConfirmDialog
        isOpen={!!deleteAnnouncementId}
        onClose={() => setDeleteAnnouncementId(null)}
        onConfirm={() => deleteAnnouncementId && deleteAnnouncementMutation.mutate(deleteAnnouncementId)}
        title="Eliminar anuncio"
        message="¿Eliminar este anuncio permanentemente?"
        isLoading={deleteAnnouncementMutation.isPending}
      />
    </motion.div>
  )
}
