import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Plus, FileText, File, Video, Link as LinkIcon, Presentation,
  Upload, Download, Eye, Trash2, RefreshCw, BookOpen, FolderOpen,
  TrendingUp, X, Filter, Clock, User, FileBarChart, Edit,
} from 'lucide-react'
import {
  getDocuments, createDocument, updateDocument, deleteDocument, getCategories,
} from '@/services/knowledge.service'
import { getSubjects } from '@/services/users.service'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Modal } from '@/components/ui/modal'
import { Spinner } from '@/components/ui/common'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import type { KnowledgeDocument } from '@/types'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import toast from 'react-hot-toast'

const PAGE_SIZE = 12

const docTypeLabels: Record<string, string> = {
  pdf: 'PDF', word: 'Word', video: 'Video', link: 'Enlace', presentation: 'Presentación',
}

const docTypeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  pdf: FileText, word: File, video: Video, link: LinkIcon, presentation: Presentation,
}

const docTypeAccent: Record<string, string> = {
  pdf: 'rgba(239,68,68,.2)', word: 'rgba(14,165,233,.2)', video: 'rgba(139,92,246,.2)',
  link: 'rgba(16,185,129,.2)', presentation: 'rgba(245,158,11,.2)',
}
const docTypeText: Record<string, string> = {
  pdf: '#F87171', word: '#38BDF8', video: '#A78BFA', link: '#34D399', presentation: '#FBBF24',
}

const cardItem = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: .25 } },
}

const uploadSchema = z.object({
  title: z.string().min(1, 'El título es requerido'),
  doc_type: z.string().min(1, 'El tipo es requerido'),
  category: z.string().min(1, 'La categoría es requerida'),
  description: z.string().min(1, 'La descripción es requerida').max(500, 'Máximo 500 caracteres'),
})
type UploadFormData = z.infer<typeof uploadSchema>

export default function KnowledgeBasePage() {
  const { isTeacher } = useAuth()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [sortBy, setSortBy] = useState('-created_at')
  const [page, setPage] = useState(1)
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeDocument | null>(null)
  const [showUpload, setShowUpload] = useState(false)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [editDoc, setEditDoc] = useState<KnowledgeDocument | null>(null)
  const debouncedSearch = useDebounce(search, 400)

  const { data, isLoading, isError, refetch: refetchDocs } = useQuery({
    queryKey: ['knowledge-documents', debouncedSearch, typeFilter, categoryFilter, sortBy, page],
    queryFn: () =>
      getDocuments({ search: debouncedSearch || undefined, doc_type: typeFilter || undefined, category: categoryFilter || undefined, ordering: sortBy, page, page_size: PAGE_SIZE }),
  })

  const { data: categories } = useQuery({ queryKey: ['knowledge-categories'], queryFn: () => getCategories() })
  const { data: subjectsData } = useQuery({ queryKey: ['knowledge-subjects'], queryFn: () => getSubjects({ page_size: 200 }) })

  const documents = data?.results ?? []
  const totalDocs = data?.count ?? 0
  const totalPages = Math.ceil(totalDocs / PAGE_SIZE)
  const subjects = subjectsData ?? []
  const catList = categories ?? []

  const videoCount = documents.filter(d => d.doc_type === 'video').length
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const thisMonthCount = documents.filter(d => {
    const d2 = new Date(d.created_at)
    return d2.getMonth() === currentMonth && d2.getFullYear() === currentYear
  }).length

  const { register, handleSubmit, reset, formState: { errors } } = useForm<UploadFormData>({ resolver: zodResolver(uploadSchema) })

  const uploadMutation = useMutation({
    mutationFn: (formData: FormData) => editDoc ? updateDocument(editDoc.id, formData) : createDocument(formData),
    onSuccess: () => {
      toast.success(editDoc ? 'Documento actualizado' : 'Documento creado')
      setShowUpload(false); setEditDoc(null); reset()
      if (fileInputRef.current) fileInputRef.current.value = ''
      queryClient.invalidateQueries({ queryKey: ['knowledge-documents'] })
    },
    onError: () => toast.error('Error al guardar documento'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteDocument(id),
    onSuccess: () => { toast.success('Documento eliminado'); setDeleteId(null); setSelectedDoc(null); queryClient.invalidateQueries({ queryKey: ['knowledge-documents'] }) },
    onError: () => toast.error('Error al eliminar documento'),
  })

  const onSubmit = (formData: UploadFormData) => {
    const fd = new FormData()
    fd.append('title', formData.title)
    fd.append('doc_type', formData.doc_type)
    fd.append('category', formData.category)
    fd.append('description', formData.description)
    const file = fileInputRef.current?.files?.[0]
    if (file) fd.append('file', file)
    uploadMutation.mutate(fd)
  }

  const openEdit = (doc: KnowledgeDocument) => {
    setEditDoc(doc)
    reset({ title: doc.title, doc_type: doc.doc_type, category: doc.category ? String(doc.category) : '', description: doc.description || '' })
    setShowUpload(true)
  }
  const handleNewUpload = () => { setEditDoc(null); reset({ title: '', doc_type: '', category: '', description: '' }); if (fileInputRef.current) fileInputRef.current.value = ''; setShowUpload(true) }
  const handleCloseUpload = () => { setShowUpload(false); setEditDoc(null); reset(); if (fileInputRef.current) fileInputRef.current.value = '' }

  if (isLoading) return <div className="flex h-96 items-center justify-center"><Spinner /></div>

  const f = (setter: (v: string) => void) => (value: string) => { setter(value); setPage(1) }
  const hasFilters = debouncedSearch || typeFilter || categoryFilter

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#F5F7FA]">Base de Conocimiento</h1>
          <p className="mt-1 text-[15px] text-[#94A3B8]">Gestiona documentos, materiales de aprendizaje, enlaces y recursos para el chatbot.</p>
        </div>
        {isTeacher && (
          <Button onClick={handleNewUpload} className="gap-2.5 h-11 px-5 rounded-xl bg-[#2D9CFF] hover:bg-[#5BB4FF] text-white shadow-lg shadow-[#2D9CFF]/20 transition-all duration-200 hover:shadow-xl hover:shadow-[#2D9CFF]/30 hover:-translate-y-0.5">
            <Upload className="h-4 w-4" /> Subir Documento
          </Button>
        )}
      </div>

      {/* Stats Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<FileText className="h-6 w-6" />} label="Documentos" value={totalDocs} accent="rgba(45,156,255,.15)" iconColor="#2D9CFF" />
        <StatCard icon={<FolderOpen className="h-6 w-6" />} label="Categorías" value={catList.length} accent="rgba(16,185,129,.15)" iconColor="#34D399" />
        <StatCard icon={<Video className="h-6 w-6" />} label="Videos" value={videoCount} accent="rgba(139,92,246,.15)" iconColor="#A78BFA" />
        <StatCard icon={<TrendingUp className="h-6 w-6" />} label="Este Mes" value={thisMonthCount} accent="rgba(245,158,11,.15)" iconColor="#FBBF24" />
      </div>

      {/* Filters Card */}
      <div className="rounded-2xl border border-[rgba(70,130,180,.18)] bg-[#111C2E] p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Buscar documentos por título o descripción..."
              value={search}
              onChange={(e) => f(setSearch)(e.target.value)}
              className="h-11 w-full rounded-xl border border-[rgba(70,130,180,.18)] bg-[#0B1526] pl-11 pr-4 text-sm text-[#F5F7FA] placeholder:text-[#64748B] focus:border-[#2D9CFF]/50 focus:outline-none focus:ring-1 focus:ring-[#2D9CFF]/30 transition-all"
            />
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Select dark
              options={[{ value: '', label: 'Todas las categorías' }, ...catList.map(c => ({ value: String(c.id), label: c.name }))]}
              value={categoryFilter}
              onChange={(e) => f(setCategoryFilter)(e.target.value)}
              className="w-full sm:w-44"
            />
            <Select dark
              options={[
                { value: '', label: 'Todos los tipos' },
                ...Object.entries(docTypeLabels).map(([k, v]) => ({ value: k, label: v })),
              ]}
              value={typeFilter}
              onChange={(e) => f(setTypeFilter)(e.target.value)}
              className="w-full sm:w-40"
            />
            <Select dark
              options={[
                { value: '-created_at', label: 'Más recientes' },
                { value: 'created_at', label: 'Más antiguos' },
                { value: 'title', label: 'A-Z' },
              ]}
              value={sortBy}
              onChange={(e) => f(setSortBy)(e.target.value)}
              className="w-full sm:w-40"
            />
            {hasFilters && (
              <button
                onClick={() => { setSearch(''); setTypeFilter(''); setCategoryFilter(''); setPage(1) }}
                className="flex items-center gap-1.5 rounded-xl border border-[rgba(70,130,180,.18)] bg-transparent px-4 py-2 text-sm text-[#94A3B8] hover:border-[#2D9CFF]/40 hover:text-[#F5F7FA] transition-all"
              >
                <X className="h-3.5 w-3.5" /> Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Documents Grid or Empty State */}
      {isError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[rgba(70,130,180,.18)] bg-[#111C2E] py-20">
          <div className="rounded-2xl bg-[rgba(239,68,68,.1)] p-5 mb-6">
            <RefreshCw className="h-12 w-12 text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-[#F5F7FA]">Error al cargar documentos</h3>
          <p className="mt-2 text-sm text-[#94A3B8]">Ocurrió un error al obtener los documentos.</p>
          <Button variant="outline" onClick={() => refetchDocs()} className="mt-6 gap-2 rounded-xl">Reintentar</Button>
        </div>
      ) : documents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[rgba(70,130,180,.18)] bg-[#111C2E] py-24">
          <div className="rounded-2xl bg-[rgba(45,156,255,.1)] p-6 mb-8">
            {hasFilters ? <Search className="h-14 w-14 text-[#2D9CFF]/60" /> : <BookOpen className="h-14 w-14 text-[#2D9CFF]/60" />}
          </div>
          <h3 className="text-xl font-bold text-[#F5F7FA]">{hasFilters ? 'Sin resultados' : 'Aún no hay documentos'}</h3>
          <p className="mt-3 max-w-md text-center text-[15px] text-[#94A3B8] leading-relaxed">
            {hasFilters ? 'Prueba con otros filtros o términos de búsqueda.' : 'Sube tu primer documento para comenzar a construir la base de conocimiento.'}
          </p>
          {isTeacher && !hasFilters && (
            <Button onClick={handleNewUpload} className="mt-8 gap-2.5 h-11 px-6 rounded-xl bg-[#2D9CFF] hover:bg-[#5BB4FF] text-white shadow-lg shadow-[#2D9CFF]/20 transition-all duration-200 hover:shadow-xl hover:shadow-[#2D9CFF]/30 hover:-translate-y-0.5">
              <Plus className="h-4 w-4" /> Subir primer documento
            </Button>
          )}
        </div>
      ) : (
        <>
          <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {documents.map((doc) => {
                const Icon = docTypeIcons[doc.doc_type] || FileText
                return (
                  <motion.div
                    key={doc.id} variants={cardItem} layout
                    initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .96 }}
                    whileHover={{ y: -3 }}
                    className="group cursor-pointer rounded-2xl border border-[rgba(70,130,180,.18)] bg-[#111C2E] p-5 transition-all duration-200 hover:border-[#2D9CFF]/30 hover:shadow-lg hover:shadow-[#2D9CFF]/10"
                    onClick={() => setSelectedDoc(doc)}
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div className="rounded-xl p-2.5" style={{ backgroundColor: docTypeAccent[doc.doc_type] || 'rgba(100,116,139,.15)', color: docTypeText[doc.doc_type] || '#94A3B8' }}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="inline-flex items-center rounded-lg border border-[rgba(70,130,180,.18)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: docTypeText[doc.doc_type] || '#94A3B8' }}>
                        {docTypeLabels[doc.doc_type] || doc.doc_type}
                      </span>
                    </div>
                    <h3 className="mb-1.5 line-clamp-2 text-[15px] font-semibold text-[#F5F7FA] leading-snug group-hover:text-[#2D9CFF] transition-colors">
                      {doc.title}
                    </h3>
                    <p className="mb-3 line-clamp-2 text-[13px] text-[#94A3B8] leading-relaxed">
                      {doc.description || 'Sin descripción'}
                    </p>
                    {doc.category_name && (
                      <span className="mb-3 inline-flex items-center rounded-lg bg-[rgba(45,156,255,.1)] px-2.5 py-1 text-[11px] font-medium text-[#7BC7FF]">
                        {doc.category_name}
                      </span>
                    )}
                    <div className="mt-auto flex items-center justify-between border-t border-[rgba(70,130,180,.1)] pt-3 text-[11px] text-[#64748B]">
                      <div className="flex items-center gap-1.5 truncate"><User className="h-3 w-3" /><span className="truncate">{doc.uploaded_by_name || 'Admin'}</span></div>
                      <div className="flex items-center gap-1.5 shrink-0"><Clock className="h-3 w-3" /><span>{format(new Date(doc.created_at), 'dd/MM/yy')}</span></div>
                    </div>
                    <div className="mt-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      {doc.file_url && (
                        <a href={doc.file_url} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} className="flex items-center gap-1 rounded-lg bg-[rgba(45,156,255,.1)] px-2.5 py-1.5 text-[11px] font-medium text-[#7BC7FF] hover:bg-[rgba(45,156,255,.2)] transition-colors">
                          <Download className="h-3 w-3" />
                        </a>
                      )}
                      {isTeacher && (
                        <>
                          <button onClick={e => { e.stopPropagation(); openEdit(doc) }} className="flex items-center gap-1 rounded-lg bg-[rgba(45,156,255,.1)] px-2.5 py-1.5 text-[11px] font-medium text-[#7BC7FF] hover:bg-[rgba(45,156,255,.2)] transition-colors">
                            <Edit className="h-3 w-3" />
                          </button>
                          <button onClick={e => { e.stopPropagation(); setDeleteId(doc.id) }} className="ml-auto flex items-center gap-1 rounded-lg bg-[rgba(239,68,68,.1)] px-2.5 py-1.5 text-[11px] font-medium text-red-400 hover:bg-[rgba(239,68,68,.2)] transition-colors">
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </>
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </motion.div>

          {uploadMutation.isPending && <div className="flex justify-center py-4"><Spinner /></div>}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="rounded-xl border border-[rgba(70,130,180,.18)] px-4 py-2 text-sm text-[#94A3B8] hover:border-[#2D9CFF]/40 hover:text-[#F5F7FA] disabled:opacity-40 transition-all">Anterior</button>
              <span className="text-sm text-[#64748B]">Página {page} de {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="rounded-xl border border-[rgba(70,130,180,.18)] px-4 py-2 text-sm text-[#94A3B8] hover:border-[#2D9CFF]/40 hover:text-[#F5F7FA] disabled:opacity-40 transition-all">Siguiente</button>
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      <Modal dark isOpen={!!selectedDoc} onClose={() => setSelectedDoc(null)} title={selectedDoc?.title} size="lg">
        {selectedDoc && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider" style={{ backgroundColor: docTypeAccent[selectedDoc.doc_type] || 'rgba(100,116,139,.15)', color: docTypeText[selectedDoc.doc_type] || '#94A3B8' }}>
                {docTypeLabels[selectedDoc.doc_type]}
              </span>
              {selectedDoc.category_name && <span className="inline-flex items-center rounded-lg bg-[rgba(45,156,255,.1)] px-2.5 py-0.5 text-xs font-medium text-[#7BC7FF]">{selectedDoc.category_name}</span>}
              {selectedDoc.subject_name && <span className="inline-flex items-center rounded-lg bg-[rgba(139,92,246,.1)] px-2.5 py-0.5 text-xs font-medium text-[#A78BFA]">{selectedDoc.subject_name}</span>}
            </div>
            <p className="text-sm text-[#94A3B8] leading-relaxed">{selectedDoc.description || 'Sin descripción'}</p>
            {selectedDoc.tags_list && selectedDoc.tags_list.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedDoc.tags_list.map((tag, i) => <span key={i} className="rounded-lg bg-[#0B1526] px-3 py-1 text-[11px] font-medium text-[#64748B]">{tag}</span>)}
              </div>
            )}
            <div className="flex items-center gap-5 text-sm text-[#94A3B8]">
              <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {selectedDoc.uploaded_by_name || 'Desconocido'}</span>
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {format(new Date(selectedDoc.created_at), "dd 'de' MMMM yyyy", { locale: es })}</span>
            </div>
            <div className="flex gap-2">
              {selectedDoc.file_url && (
                <a href={selectedDoc.file_url} target="_blank" rel="noreferrer">
                  <Button variant="outline" size="sm" className="gap-2 rounded-xl"><Download className="h-4 w-4" /> Descargar</Button>
                </a>
              )}
              {selectedDoc.url && (
                <a href={selectedDoc.url} target="_blank" rel="noreferrer">
                  <Button variant="outline" size="sm" className="gap-2 rounded-xl"><LinkIcon className="h-4 w-4" /> Abrir</Button>
                </a>
              )}
            </div>
            {isTeacher && (
              <div className="flex gap-2 border-t border-[rgba(70,130,180,.18)] pt-4">
                <Button size="sm" variant="outline" onClick={() => { setSelectedDoc(null); openEdit(selectedDoc) }} className="rounded-xl"><Edit className="mr-1 h-3.5 w-3.5" /> Editar</Button>
                <Button size="sm" variant="destructive" onClick={() => setDeleteId(selectedDoc.id)} className="rounded-xl"><Trash2 className="mr-1 h-3.5 w-3.5" /> Eliminar</Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Upload Modal */}
      <Modal dark isOpen={showUpload} onClose={handleCloseUpload} title={editDoc ? 'Editar Documento' : 'Subir Documento'} size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input dark label="Título" placeholder="Ej: Manual de Programación I" error={errors.title?.message} {...register('title')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select dark label="Tipo" placeholder="Seleccionar tipo" options={Object.entries(docTypeLabels).map(([k, v]) => ({ value: k, label: v }))} error={errors.doc_type?.message} {...register('doc_type')} />
            <Select dark label="Categoría" placeholder="Seleccionar categoría" options={catList.map(c => ({ value: String(c.id), label: c.name }))} error={errors.category?.message} {...register('category')} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#F5F7FA]">Descripción</label>
            <textarea className="flex min-h-[80px] w-full rounded-xl border border-[rgba(70,130,180,.18)] bg-[#0B1526] px-4 py-3 text-sm text-[#F5F7FA] placeholder:text-[#64748B] focus:border-[#2D9CFF]/50 focus:outline-none focus:ring-1 focus:ring-[#2D9CFF]/30" placeholder="Breve descripción del contenido del documento..." {...register('description')} />
            {errors.description?.message && <p className="mt-1 text-xs text-red-400">{errors.description?.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#F5F7FA]">Archivo {editDoc ? '(dejar vacío para mantener el actual)' : '(PDF, Word, PPT, etc.)'}</label>
            <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.mp4,.webm" className="w-full text-sm text-[#94A3B8] file:mr-4 file:rounded-xl file:border-0 file:bg-[rgba(45,156,255,.1)] file:px-5 file:py-2.5 file:text-sm file:font-medium file:text-[#2D9CFF] hover:file:bg-[rgba(45,156,255,.2)] transition-colors cursor-pointer" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={handleCloseUpload} className="rounded-xl">Cancelar</Button>
            <Button type="submit" disabled={uploadMutation.isPending} className="rounded-xl bg-[#2D9CFF] hover:bg-[#5BB4FF] text-white">{uploadMutation.isPending ? 'Guardando...' : editDoc ? 'Actualizar' : 'Subir Documento'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteId && deleteMutation.mutate(deleteId)} title="Eliminar documento" message="¿Estás seguro de eliminar este documento?" isLoading={deleteMutation.isPending} />
    </motion.div>
  )
}

function StatCard({ icon, label, value, accent, iconColor }: { icon: React.ReactNode; label: string; value: number | string; accent: string; iconColor: string }) {
  return (
    <motion.div variants={cardItem} whileHover={{ y: -2 }} className="flex items-center gap-4 rounded-2xl border border-[rgba(70,130,180,.18)] bg-[#111C2E] p-5 transition-all duration-200 hover:border-[rgba(70,130,180,.35)] hover:shadow-lg hover:shadow-black/20">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: accent, color: iconColor }}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-[#F5F7FA] tracking-tight">{value}</p>
        <p className="text-[13px] text-[#94A3B8]">{label}</p>
      </div>
    </motion.div>
  )
}
