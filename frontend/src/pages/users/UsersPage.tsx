import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Plus, Search, Edit, Trash2, ShieldX, ShieldCheck } from 'lucide-react'
import { getUsers, createUser, updateUser, deleteUser, toggleUserActive, getCareers } from '@/services/users.service'
import { useDebounce } from '@/hooks/useDebounce'
import { Card, Badge, PageLoader } from '@/components/ui/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Modal } from '@/components/ui/modal'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EmptyState } from '@/components/ui/empty-state'
import type { User, Career } from '@/types'
import toast from 'react-hot-toast'

const roleLabels: Record<string, string> = {
  admin: 'Administrador',
  teacher: 'Docente',
  peer_tutor: 'Asesor Par',
  student: 'Estudiante',
}

const userSchema = z.object({
  username: z.string().min(1, 'El usuario es requerido'),
  email: z.string().email('Correo inválido'),
  first_name: z.string().min(1, 'El nombre es requerido'),
  last_name: z.string().min(1, 'El apellido es requerido'),
  role: z.string().min(1, 'El rol es requerido'),
  career: z.string().optional(),
  password: z.string().min(6, 'Mínimo 6 caracteres').optional().or(z.literal('')),
})

type UserFormData = z.infer<typeof userSchema>

export default function UsersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editUser, setEditUser] = useState<User | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [toggleId, setToggleId] = useState<number | null>(null)
  const debouncedSearch = useDebounce(search, 400)

  const { data: careersData } = useQuery({
    queryKey: ['careers-list'],
    queryFn: () => getCareers({}),
  })
  const careers = careersData || []

  const { data, isLoading } = useQuery({
    queryKey: ['users', debouncedSearch, roleFilter, page],
    queryFn: () =>
      getUsers({
        search: debouncedSearch || undefined,
        role: roleFilter || undefined,
        page,
      }),
  })

  const users = data?.results ?? []
  const totalPages = Math.ceil((data?.count ?? 0) / 20)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormData>({ resolver: zodResolver(userSchema) })

  const createUpdateMutation = useMutation({
    mutationFn: (formData: UserFormData) => {
      const payload: Record<string, unknown> = { ...formData }
      if (!payload.career) delete payload.career
      if (editUser) {
        if (!payload.password) delete payload.password
        return updateUser(editUser.id, payload)
      }
      return createUser({ ...payload, password_confirm: payload.password } as any)
    },
    onSuccess: () => {
      toast.success(editUser ? 'Usuario actualizado' : 'Usuario creado')
      setShowModal(false)
      setEditUser(null)
      reset()
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (err: any) => {
      const detail = err?.response?.data
      const msg = typeof detail === 'object' ? Object.values(detail).flat().join(', ') : (detail || 'Error al guardar usuario')
      toast.error(msg)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteUser(id),
    onSuccess: () => {
      toast.success('Usuario eliminado')
      setDeleteId(null)
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: () => toast.error('Error al eliminar usuario'),
  })

  const toggleMutation = useMutation({
    mutationFn: (id: number) => toggleUserActive(id),
    onSuccess: () => {
      toast.success('Estado actualizado')
      setToggleId(null)
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: () => toast.error('Error al cambiar estado'),
  })

  const openCreate = () => {
    setEditUser(null)
    reset({ username: '', email: '', first_name: '', last_name: '', role: 'student', career: '', password: '' })
    setShowModal(true)
  }

  const openEdit = (user: User) => {
    setEditUser(user)
    reset({
      username: user.username,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
      career: user.career ? String(user.career) : '',
      password: '',
    })
    setShowModal(true)
  }

  if (isLoading) return <PageLoader />

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#F5F7FA]">Usuarios</h2>
          <p className="text-sm text-[#94A3B8]">Gestión de usuarios del sistema</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Nuevo Usuario
        </Button>
      </div>

      <Card className="!p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              placeholder="Buscar usuarios..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="h-10 w-full rounded-lg border border-[rgba(70,130,180,.18)] pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
          <Select
            options={[
              { value: '', label: 'Todos los roles' },
              { value: 'admin', label: 'Administrador' },
              { value: 'teacher', label: 'Docente' },
              { value: 'peer_tutor', label: 'Asesor Par' },
              { value: 'student', label: 'Estudiante' },
            ]}
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }}
            className="w-full sm:w-48"
          />
        </div>
      </Card>

      {users.length === 0 ? (
        <EmptyState
          title="No se encontraron usuarios"
          description={debouncedSearch ? 'Intenta con otros términos de búsqueda' : 'No hay usuarios registrados'}
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-[rgba(70,130,180,.18)] bg-[#111C2E]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0B1526] text-[#94A3B8]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Usuario</th>
                    <th className="px-4 py-3 font-medium">Correo</th>
                    <th className="px-4 py-3 font-medium">Rol</th>
                    <th className="px-4 py-3 font-medium">Carrera</th>
                    <th className="px-4 py-3 font-medium">Estado</th>
                    <th className="px-4 py-3 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(70,130,180,.1)]">
                  {users.map((user: User) => (
                    <tr key={user.id} className="hover:bg-[#0B1526]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(45,156,255,.15)] text-xs font-medium text-[#2D9CFF]">
                            {user.first_name?.charAt(0) || ''}{user.last_name?.charAt(0) || ''}
                          </div>
                          <span className="font-medium text-[#F5F7FA]">{user.full_name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#94A3B8]">{user.email}</td>
                      <td className="px-4 py-3">
                        <Badge className="bg-[rgba(45,156,255,.08)] text-[#F5F7FA]">{roleLabels[user.role] || user.role}</Badge>
                      </td>
                      <td className="px-4 py-3 text-[#94A3B8]">{user.career_name || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {user.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(user)} title="Editar">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setToggleId(user.id)} title={user.is_active ? 'Desactivar' : 'Activar'}>
                            {user.is_active ? <ShieldX className="h-4 w-4 text-red-500" /> : <ShieldCheck className="h-4 w-4 text-green-500" />}
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(user.id)} title="Eliminar">
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Anterior
              </Button>
              <span className="text-sm text-[#94A3B8]">Página {page} de {totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Siguiente
              </Button>
            </div>
          )}
        </>
      )}

      <Modal
        dark
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditUser(null); reset() }}
        title={editUser ? 'Editar Usuario' : 'Nuevo Usuario'}
        size="md"
      >
        <form onSubmit={handleSubmit((data) => createUpdateMutation.mutate(data))} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input dark label="Nombre" error={errors.first_name?.message} {...register('first_name')} />
            <Input dark label="Apellido" error={errors.last_name?.message} {...register('last_name')} />
          </div>
          <Input dark label="Usuario" error={errors.username?.message} {...register('username')} />
          <Input dark label="Correo electrónico" type="email" error={errors.email?.message} {...register('email')} />
          <Select
            dark
            label="Rol"
            options={[
              { value: 'student', label: 'Estudiante' },
              { value: 'peer_tutor', label: 'Asesor Par' },
              { value: 'teacher', label: 'Docente' },
              { value: 'admin', label: 'Administrador' },
            ]}
            error={errors.role?.message}
            {...register('role')}
          />
          <Select
            dark
            label="Carrera (opcional)"
            placeholder="Selecciona carrera"
            options={careers.map((c: Career) => ({ value: String(c.id), label: c.name }))}
            {...register('career')}
          />
          {!editUser && (
            <Input dark label="Contraseña" type="password" error={errors.password?.message} {...register('password')} />
          )}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" type="button" onClick={() => { setShowModal(false); setEditUser(null); reset() }}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={createUpdateMutation.isPending}>
              {editUser ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Eliminar usuario"
        message="¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer."
        isLoading={deleteMutation.isPending}
      />

      <ConfirmDialog
        isOpen={!!toggleId}
        onClose={() => setToggleId(null)}
        onConfirm={() => toggleId && toggleMutation.mutate(toggleId)}
        title="Cambiar estado de usuario"
        message="¿Cambiar el estado activo/inactivo de este usuario?"
        confirmLabel="Cambiar estado"
        variant="destructive"
        isLoading={toggleMutation.isPending}
      />
    </motion.div>
  )
}
