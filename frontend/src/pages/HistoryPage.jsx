import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, Eye, Loader2, Search, Trash2 } from 'lucide-react'
import AuthenticatedImage from '../components/AuthenticatedImage'
import CategoryBadge from '../components/CategoryBadge'
import { getErrorMessage, wasteAPI } from '../services/api'

const CATEGORIES = ['All', 'Plastic', 'Paper', 'Metal', 'Glass', 'Organic']

export default function HistoryPage() {
  const [records, setRecords] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const fetchHistory = useCallback(async (category) => {
    setLoading(true)
    setError('')
    try {
      const params = category !== 'All' ? { category } : {}
      const res = await wasteAPI.history(params)
      setRecords(res.items || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load identification history.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchHistory(selectedCategory)
  }, [selectedCategory, fetchHistory])

  const handleDelete = async (recordId) => {
    setDeletingId(recordId)
    try {
      await wasteAPI.deleteById(recordId)
      setRecords((prev) => prev.filter((item) => item.id !== recordId))
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete waste record.'))
    } finally {
      setDeletingId(null)
    }
  }

  const filteredRecords = records.filter((rec) => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return true
    return (
      rec.waste_name.toLowerCase().includes(q) ||
      rec.material_type.toLowerCase().includes(q) ||
      rec.category.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D]">Identification History</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review, inspect, or remove your previously classified waste records.
          </p>
        </div>

        <Link
          to="/identify"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold transition"
        >
          <Camera className="w-4 h-4 text-[#10B981]" />
          <span>Identify New Waste</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                selectedCategory === cat
                  ? 'bg-[#14532D] text-white border-[#14532D]'
                  : 'bg-[#F8FAF8] text-slate-600 border-slate-200 hover:border-[#10B981]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search material or name..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 focus:border-[#10B981]"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-7 h-7 animate-spin text-[#10B981]" />
          <p className="text-sm font-medium">Loading history...</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="rounded-2xl bg-white border border-dashed border-slate-200 p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[#1F2937]">No waste records found</p>
          <p className="text-sm text-slate-500">
            {selectedCategory !== 'All' || searchQuery
              ? 'Try clearing your filter or search query.'
              : 'Upload a waste image to create your first identification record.'}
          </p>
          <Link
            to="/identify"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-semibold"
          >
            <Camera className="w-3.5 h-3.5 text-[#10B981]" />
            Identify Waste
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredRecords.map((rec) => (
            <div
              key={rec.id}
              className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-sm transition flex flex-col"
            >
              <div className="h-44 bg-slate-950/5 relative">
                <AuthenticatedImage
                  recordId={rec.id}
                  alt={rec.waste_name}
                  className="w-full h-full object-cover"
                />
                {rec.is_demo && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-amber-100/95 text-amber-900 text-[10px] font-bold border border-amber-300">
                    Demo Mode
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#1F2937] line-clamp-1">
                      {rec.waste_name}
                    </h3>
                    <CategoryBadge category={rec.category} size="sm" />
                  </div>
                  <p className="text-xs text-slate-500">{rec.material_type}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(rec.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <Link
                    to={`/results/${rec.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F8FAF8] hover:bg-emerald-50 text-[#14532D] text-xs font-semibold border border-slate-200 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Details
                  </Link>
                  <button
                    type="button"
                    disabled={deletingId === rec.id}
                    onClick={() => handleDelete(rec.id)}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition disabled:opacity-50"
                    aria-label={`Delete ${rec.waste_name}`}
                  >
                    {deletingId === rec.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
