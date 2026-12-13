import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Camera,
  History,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/identify', label: 'Identify Waste', icon: Camera },
  { to: '/guide', label: 'Recycling Guide', icon: BookOpen },
  { to: '/history', label: 'History', icon: History },
  { to: '/profile', label: 'Profile', icon: User },
]

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#14532D] text-white">
      <div className="px-6 py-6 flex items-center justify-between border-b border-white/10">
        <NavLink
          to="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-[#10B981] flex items-center justify-center shadow-sm">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight block leading-none">
              EcoVision AI
            </span>
            <span className="text-[11px] text-emerald-200/80 font-medium">
              Smart Waste Intelligence
            </span>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-emerald-100 hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1.5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-[#10B981] text-white shadow-sm'
                  : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-emerald-100/85 hover:bg-rose-500/20 hover:text-white transition-all duration-150 mt-2"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="rounded-xl bg-white/10 px-4 py-3">
          <p className="text-xs font-semibold text-white truncate">{user?.name || 'User'}</p>
          <p className="text-[11px] text-emerald-200/80 truncate">{user?.email}</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F8FAF8] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <Leaf className="w-5 h-5 text-[#10B981]" />
              <span className="font-bold text-[#14532D]">EcoVision AI</span>
            </div>
            <span className="hidden lg:inline text-sm text-slate-500">
              Welcome back, <strong className="text-[#1F2937]">{user?.name}</strong>
            </span>
          </div>

          <NavLink
            to="/identify"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-medium shadow-xs transition"
          >
            <Camera className="w-4 h-4 text-[#10B981]" />
            <span>Identify Waste</span>
          </NavLink>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto animate-fade-in-up">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
