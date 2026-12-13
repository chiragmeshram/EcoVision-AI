import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, LogOut, Mail, ShieldCheck, Sparkles, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { dashboardAPI } from '../services/api'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    dashboardAPI
      .stats()
      .then((res) => setStats(res))
      .catch(() => {})
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D]">User Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          Account details and EcoVision AI session status.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#14532D] text-white flex items-center justify-center text-2xl font-bold">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1F2937]">{user?.name}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#F8FAF8] border border-slate-200/70 p-4 flex items-start gap-3">
            <User className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500">Account Name</p>
              <p className="text-sm font-semibold text-[#1F2937] mt-0.5">{user?.name}</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F8FAF8] border border-slate-200/70 p-4 flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500">Registered Email</p>
              <p className="text-sm font-semibold text-[#1F2937] mt-0.5">{user?.email}</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F8FAF8] border border-slate-200/70 p-4 flex items-start gap-3">
            <Calendar className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500">Member Since</p>
              <p className="text-sm font-semibold text-[#1F2937] mt-0.5">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F8FAF8] border border-slate-200/70 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500">Account ID & Authentication</p>
              <p className="text-sm font-semibold text-[#1F2937] mt-0.5">
                User #{user?.id} (JWT Bearer)
              </p>
            </div>
          </div>
        </div>

        {stats && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-[#14532D]" />
              <div>
                <p className="text-sm font-semibold text-[#14532D]">
                  Total Waste Identifications: {stats.total_identified}
                </p>
                <p className="text-xs text-emerald-800">
                  Engine Mode:{' '}
                  {stats.ai_mode === 'gemini'
                    ? 'Google Gemini Vision AI'
                    : 'Demo Mode (GEMINI_API_KEY not set)'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
