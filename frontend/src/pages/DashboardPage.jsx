import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Camera,
  Cpu,
  FileText,
  Layers,
  Leaf,
  Loader2,
  Recycle,
  Wine,
} from 'lucide-react'
import CategoryBadge from '../components/CategoryBadge'
import CategoryDistributionChart from '../components/CategoryDistributionChart'
import DemoModeBanner from '../components/DemoModeBanner'
import { dashboardAPI, getErrorMessage } from '../services/api'

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    dashboardAPI
      .stats()
      .then((data) => {
        if (active) setStats(data)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load dashboard statistics.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#10B981]" />
        <p className="text-sm font-medium">Loading your EcoVision dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700 text-sm">
        {error}
      </div>
    )
  }

  const statCards = [
    {
      label: 'Total Identified',
      value: stats.total_identified,
      icon: Layers,
      accent: 'bg-[#14532D] text-white',
    },
    {
      label: 'Plastic',
      value: stats.plastic_count,
      icon: Recycle,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Paper',
      value: stats.paper_count,
      icon: FileText,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Metal',
      value: stats.metal_count,
      icon: Cpu,
      accent: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Glass',
      value: stats.glass_count,
      icon: Wine,
      accent: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Organic',
      value: stats.organic_count,
      icon: Leaf,
      accent: 'bg-emerald-50 text-emerald-700',
    },
  ]

  const total = stats.total_identified || 0
  const bioPct = total > 0 ? Math.round((stats.biodegradable_count / total) * 100) : 0
  const nonBioPct = total > 0 ? 100 - bioPct : 0

  return (
    <div className="space-y-6">
      {/* Header & Quick Identification CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D]">Overview Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time summary of your identified waste items and sorting activity.
          </p>
        </div>

        <Link
          to="/identify"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold shadow-xs transition"
        >
          <Camera className="w-4 h-4" />
          <span>Quick Identify Waste</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {stats.ai_mode === 'demo' && <DemoModeBanner compact />}

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs hover:shadow-sm transition"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${accent}`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937]">{value}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts & Recycling Activity Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-[#14532D]">Waste Category Distribution</h2>
              <p className="text-xs text-slate-500">Breakdown across the 5 supported streams</p>
            </div>
          </div>

          <CategoryDistributionChart
            distribution={stats.category_distribution}
            total={stats.total_identified}
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#14532D]">Recycling Activity Stats</h2>
            <p className="text-xs text-slate-500">
              Biodegradable vs. recyclable dry/non-biodegradable streams
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-[#F8FAF8] border border-slate-200/70 p-4">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="text-emerald-800">Biodegradable (Organic)</span>
                <span className="text-[#14532D]">
                  {stats.biodegradable_count} items ({bioPct}%)
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-200 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-[#10B981] rounded-full transition-all duration-500"
                  style={{ width: `${bioPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAF8] border border-slate-200/70 p-4">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="text-slate-700">Non-Biodegradable (Dry Stream)</span>
                <span className="text-[#1F2937]">
                  {stats.non_biodegradable_count} items ({nonBioPct}%)
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-200 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-[#14532D] rounded-full transition-all duration-500"
                  style={{ width: `${nonBioPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5 text-xs text-[#14532D] flex items-center justify-between">
            <span>Need sorting tips for specific materials?</span>
            <Link to="/guide" className="font-bold underline hover:text-[#10B981]">
              View Guide
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Identification History */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#14532D]">Recent Identification History</h2>
            <p className="text-xs text-slate-500">Your latest waste scans stored in SQLite</p>
          </div>
          <Link
            to="/history"
            className="text-xs font-semibold text-[#14532D] hover:text-[#10B981] inline-flex items-center gap-1"
          >
            View all history
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats.recent_records.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAF8] p-8 text-center">
            <p className="text-sm font-medium text-slate-600">
              You haven&apos;t identified any waste items yet.
            </p>
            <Link
              to="/identify"
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition"
            >
              <Camera className="w-3.5 h-3.5 text-[#10B981]" />
              Identify Your First Item
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {stats.recent_records.map((rec) => (
              <Link
                key={rec.id}
                to={`/results/${rec.id}`}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F8FAF8] px-2 -mx-2 rounded-xl transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-[#1F2937] truncate">
                      {rec.waste_name}
                    </p>
                    {rec.is_demo && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">
                        Demo Mode
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {rec.material_type} &bull; {new Date(rec.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <CategoryBadge category={rec.category} size="sm" />
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
