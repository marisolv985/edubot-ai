import { useState, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { User, Lock, Camera, Mail, Phone, Building, Upload } from 'lucide-react'
import { updateProfile, changePassword, uploadPhoto } from '@/services/auth.service'
import { useAuth } from '@/hooks/useAuth'
import { Card, PageLoader } from '@/components/ui/common'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import toast from 'react-hot-toast'

const profileSchema = z.object({
  first_name: z.string().min(1, 'El nombre es requerido'),
  last_name: z.string().min(1, 'El apellido es requerido'),
  email: z.string().email('Correo inválido'),
  phone: z.string().optional(),
  institutional_email: z.string().optional(),
})

const passwordSchema = z
  .object({
    old_password: z.string().min(1, 'Contraseña actual requerida'),
    new_password: z.string().min(6, 'Mínimo 6 caracteres'),
    new_password_confirm: z.string().min(1, 'Confirma la contraseña'),
  })
  .refine((data) => data.new_password === data.new_password_confirm, {
    message: 'Las contraseñas no coinciden',
    path: ['new_password_confirm'],
  })

type ProfileFormData = z.infer<typeof profileSchema>
type PasswordFormData = z.infer<typeof passwordSchema>

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: profileLoading },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      institutional_email: user?.institutional_email || '',
    },
  })

  const {
    register: regPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: passwordLoading },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  })

  const profileMutation = useMutation({
    mutationFn: (data: ProfileFormData) => updateProfile(data),
    onSuccess: () => {
      refreshUser()
      toast.success('Perfil actualizado correctamente')
    },
    onError: () => toast.error('Error al actualizar el perfil'),
  })

  const passwordMutation = useMutation({
    mutationFn: (data: PasswordFormData) => changePassword(data),
    onSuccess: () => {
      toast.success('Contraseña actualizada correctamente')
      resetPassword()
    },
    onError: () => toast.error('Error al cambiar la contraseña'),
  })

  const photoMutation = useMutation({
    mutationFn: (file: File) => uploadPhoto(file),
    onSuccess: () => {
      refreshUser()
      toast.success('Foto actualizada')
    },
    onError: () => toast.error('Error al subir la foto'),
  })

  const handlePhotoClick = () => {
    fileInputRef.current?.click()
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('La imagen no debe superar 5MB')
        return
      }
      photoMutation.mutate(file)
    }
  }

  if (!user) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-[#F5F7FA]">Mi Perfil</h2>
        <p className="text-sm text-[#94A3B8]">Gestiona tu información personal y seguridad</p>
      </div>

      {/* User info card */}
      <Card dark>
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative">
            <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[rgba(45,156,255,.15)] text-2xl font-bold text-[#2D9CFF]">
              {photoMutation.isPending ? (
                <Spinner size="lg" />
              ) : user.photo ? (
                <img
                  src={user.photo}
                  alt={`${user.first_name} ${user.last_name}`}
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                `${user.first_name?.charAt(0) || ''}${user.last_name?.charAt(0) || ''}`
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handlePhotoChange}
            />
            <button
              type="button"
              onClick={handlePhotoClick}
              disabled={photoMutation.isPending}
              className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-[#2D9CFF] text-white shadow hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {photoMutation.isPending ? (
                <Upload className="h-3.5 w-3.5 animate-pulse" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#F5F7FA]">
              {user.first_name} {user.last_name}
            </h3>
            <p className="text-sm capitalize text-[#94A3B8]">{user.role_display || user.role?.replace('_', ' ')}</p>
            <p className="text-sm text-[#64748B]">@{user.username}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit profile */}
        <Card dark>
          <div className="mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-[#94A3B8]" />
            <h3 className="text-lg font-semibold text-[#F5F7FA]">Información Personal</h3>
          </div>

          <form onSubmit={handleProfileSubmit((data) => profileMutation.mutate(data))} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="first_name"
                label="Nombre"
                error={profileErrors.first_name?.message}
                {...regProfile('first_name')}
              />
              <Input
                id="last_name"
                label="Apellido"
                error={profileErrors.last_name?.message}
                {...regProfile('last_name')}
              />
            </div>

            <Input
              id="email"
              label="Correo Electrónico"
              type="email"
              error={profileErrors.email?.message}
              {...regProfile('email')}
            />

            <Input
              id="institutional_email"
              label="Correo Institucional"
              type="email"
              placeholder="tu@uttt.edu.mx"
              error={profileErrors.institutional_email?.message}
              {...regProfile('institutional_email')}
            />

            <Input
              id="phone"
              label="Teléfono"
              placeholder="(opcional)"
              error={profileErrors.phone?.message}
              {...regProfile('phone')}
            />

            {user.career_name && (
              <div className="flex items-center gap-2 rounded-lg border border-[rgba(70,130,180,.18)] bg-[#0B1526] p-3">
                <Building className="h-4 w-4 text-[#64748B]" />
                <p className="text-sm text-[#94A3B8]">{user.career_name}</p>
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" disabled={profileLoading}>
                {profileLoading ? (
                  <Spinner size="sm" className="text-white" />
                ) : (
                  'Guardar Cambios'
                )}
              </Button>
            </div>
          </form>
        </Card>

        {/* Change password */}
        <Card dark>
          <div className="mb-4 flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#94A3B8]" />
            <h3 className="text-lg font-semibold text-[#F5F7FA]">Cambiar Contraseña</h3>
          </div>

          <form
            onSubmit={handlePasswordSubmit((data) => passwordMutation.mutate(data))}
            className="space-y-4"
          >
            <Input
              id="old_password"
              label="Contraseña Actual"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.old_password?.message}
              {...regPassword('old_password')}
            />

            <Input
              id="new_password"
              label="Nueva Contraseña"
              type="password"
              placeholder="Mínimo 6 caracteres"
              error={passwordErrors.new_password?.message}
              {...regPassword('new_password')}
            />

            <Input
              id="new_password_confirm"
              label="Confirmar Nueva Contraseña"
              type="password"
              placeholder="Repite la nueva contraseña"
              error={passwordErrors.new_password_confirm?.message}
              {...regPassword('new_password_confirm')}
            />

            <div className="flex justify-end">
              <Button type="submit" disabled={passwordLoading}>
                {passwordLoading ? (
                  <Spinner size="sm" className="text-white" />
                ) : (
                  'Cambiar Contraseña'
                )}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </motion.div>
  )
}
