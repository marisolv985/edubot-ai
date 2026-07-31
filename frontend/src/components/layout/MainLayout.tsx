import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, MessageSquare, BookOpen, GraduationCap,
  Calendar, FileText, BarChart3, Users, Settings, LogOut,
  Menu, X, User, ChevronLeft, Bell, Clock, Sparkles,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useNotifications } from '@/contexts/NotificationContext'
import GlobalSearch from '@/components/GlobalSearch'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/chatbot', icon: MessageSquare, label: 'Chatbot' },
  { to: '/knowledge', icon: BookOpen, label: 'Base de Conocimiento' },
  { to: '/tutoring', icon: GraduationCap, label: 'Asesorías' },
  { to: '/tutoring/calendar', icon: Calendar, label: 'Agenda' },
  { to: '/materials', icon: FileText, label: 'Material de Apoyo' },
  { to: '/availability', icon: Clock, label: 'Disponibilidad', roles: ['teacher', 'peer_tutor'] },
  { to: '/reports', icon: BarChart3, label: 'Reportes', roles: ['admin', 'teacher'] },
  { to: '/users', icon: Users, label: 'Usuarios', roles: ['admin'] },
  { to: '/admin', icon: Settings, label: 'Administración', roles: ['admin'] },
]

const darkBg = '#07111D'
const sidebarBg = '#0B1526'
const cardBg = '#111C2E'
const borderColor = 'rgba(70,130,180,.18)'
const accentBlue = '#2D9CFF'
const accentHover = '#5BB4FF'
const textPrimary = '#F5F7FA'
const textSecondary = '#94A3B8'

export function MainLayout() {
  const { user, logout } = useAuth()
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)

  const filteredNav = navItems.filter((item) => {
    if (!item.roles) return true
    return user && item.roles.includes(user.role)
  })

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: darkBg }}>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 80 : 280 }}
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 flex flex-col shadow-xl',
          'transform transition-transform lg:transform-none',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        style={{ backgroundColor: sidebarBg }}
      >
        <div className="flex items-center justify-between h-16 px-4" style={{ borderBottom: `1px solid ${borderColor}` }}>
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(45,156,255,.15)' }}>
                <Sparkles size={20} style={{ color: accentBlue }} />
              </div>
              <span className="font-bold text-lg tracking-tight" style={{ color: textPrimary }}>Edubot AI</span>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors hidden lg:block">
            <ChevronLeft size={18} style={{ color: textSecondary }} className={cn('transition-transform', collapsed && 'rotate-180')} />
          </button>
          <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-white/5 lg:hidden">
            <X size={18} style={{ color: textSecondary }} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin">
          {filteredNav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'text-white'
                    : 'hover:text-white'
                )
              }
              style={({ isActive }) => ({
                backgroundColor: isActive ? 'rgba(45,156,255,.15)' : 'transparent',
                color: isActive ? accentBlue : textSecondary,
              })}
            >
              <Icon size={20} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {!collapsed && user && (
          <div className="p-4" style={{ borderTop: `1px solid ${borderColor}` }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center overflow-hidden" style={{ backgroundColor: 'rgba(45,156,255,.15)' }}>
                {user.photo ? (
                  <img src={user.photo} alt="" className="w-9 h-9 object-cover" />
                ) : (
                  <User size={18} style={{ color: accentBlue }} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: textPrimary }}>{user.full_name}</p>
                <p className="text-xs truncate" style={{ color: textSecondary }}>{user.role_display}</p>
              </div>
              <button onClick={logout} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors" title="Cerrar sesión">
                <LogOut size={16} style={{ color: textSecondary }} />
              </button>
            </div>
          </div>
        )}
      </motion.aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 flex items-center justify-between px-4 lg:px-6 shrink-0" style={{ borderBottom: `1px solid ${borderColor}`, backgroundColor: sidebarBg }}>
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-white/5 lg:hidden shrink-0">
              <Menu size={20} style={{ color: textSecondary }} />
            </button>
            <div className="relative hidden sm:flex items-center flex-1 max-w-md">
              <GlobalSearch />
            </div>
            <h1 className="text-lg font-semibold truncate sm:hidden" style={{ color: textPrimary }}>Edubot AI</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button onClick={() => setBellOpen(!bellOpen)} className="p-2 rounded-lg hover:bg-white/5 transition-colors relative">
                <Bell size={18} style={{ color: textSecondary }} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {bellOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl shadow-2xl z-50 max-h-96 overflow-hidden"
                    style={{ backgroundColor: cardBg, border: `1px solid ${borderColor}` }}
                  >
                    <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${borderColor}` }}>
                      <span className="text-sm font-semibold" style={{ color: textPrimary }}>Notificaciones</span>
                      <div className="flex gap-1">
                        {unreadCount > 0 && <button onClick={markAllAsRead} className="text-xs hover:underline" style={{ color: accentBlue }}>Marcar todas</button>}
                        {notifications.length > 0 && <button onClick={clearAll} className="text-xs hover:underline ml-2" style={{ color: textSecondary }}>Limpiar</button>}
                      </div>
                    </div>
                    <div className="overflow-y-auto max-h-72">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-sm" style={{ color: textSecondary }}>No hay notificaciones</div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            onClick={() => { markAsRead(n.id); if (n.link) navigate(n.link); setBellOpen(false) }}
                            className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors"
                            style={{ borderBottom: `1px solid ${borderColor}`, backgroundColor: n.read ? 'transparent' : 'rgba(45,156,255,.05)' }}
                          >
                            <div className="flex items-start gap-2">
                              <div className="mt-0.5 h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: n.read ? 'transparent' : accentBlue }} />
                              <div className="min-w-0">
                                <p className="text-sm font-medium truncate" style={{ color: textPrimary }}>{n.title}</p>
                                <p className="text-xs truncate mt-0.5" style={{ color: textSecondary }}>{n.message}</p>
                                <p className="text-[10px] mt-1" style={{ color: '#64748B' }}>
                                  {new Date(n.createdAt).toLocaleString('es-MX', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button onClick={() => navigate('/profile')} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/5 transition-colors">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center overflow-hidden" style={{ backgroundColor: 'rgba(45,156,255,.15)' }}>
                {user?.photo ? (
                  <img src={user.photo} alt="" className="w-8 h-8 object-cover" />
                ) : (
                  <User size={16} style={{ color: accentBlue }} />
                )}
              </div>
              <span className="text-sm font-medium hidden sm:block" style={{ color: textPrimary }}>{user?.first_name}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6 scrollbar-thin">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}
