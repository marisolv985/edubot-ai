import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, GraduationCap, Mail } from 'lucide-react'
import api from '@/services/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import toast from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    try {
      await api.post('/users/password-reset/', { email })
      setSent(true)
    } catch {
      setSent(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 p-4">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#111C2E]/20 backdrop-blur-sm mb-4">
            <GraduationCap size={36} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Edubot AI</h1>
          <p className="text-[#7BC7FF] mt-2">Recuperar contraseña</p>
        </div>

        <div className="bg-[#111C2E] rounded-2xl shadow-2xl p-8">
          {sent ? (
            <div className="text-center py-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 mb-4">
                <Mail className="h-6 w-6 text-green-600" />
              </div>
              <h2 className="text-lg font-semibold text-[#F5F7FA] mb-2">Revisa tu correo</h2>
              <p className="text-sm text-[#94A3B8] mb-4">Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.</p>
              <Button variant="outline" onClick={() => navigate('/login')}>Volver al login</Button>
            </div>
          ) : (
            <>
              <button onClick={() => navigate('/login')} className="flex items-center gap-1 text-sm text-[#94A3B8] hover:text-[#F5F7FA] mb-6">
                <ArrowLeft size={16} /> Volver al login
              </button>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Correo electrónico"
                  type="email"
                  placeholder="tu@uttt.edu.mx"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Button type="submit" className="w-full" isLoading={loading}>
                  Enviar enlace de recuperación
                </Button>
              </form>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
