import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Info,
  Leaf,
  Loader2,
  Recycle,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import AuthenticatedImage from '../components/AuthenticatedImage'
import CategoryBadge from '../components/CategoryBadge'
import DemoModeBanner from '../components/DemoModeBanner'
import { getErrorMessage, wasteAPI } from '../services/api'

export default function ResultsPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const [data, setData] = useState(() => {
    const stateResult = location.state?.analysisResult
    if (stateResult && String(stateResult.record?.id) === String(id)) {
      return stateResult
    }
    return null
  })
  const [loading, setLoading] = useState(!data)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (data && String(data.record?.id) === String(id)) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    wasteAPI
      .getById(id)
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load waste classification result.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, data])

  const handleDelete = async () => {
    if (!data?.record?.id) return
    setDeleting(true)
    try {
      await wasteAPI.deleteById(data.record.id)
      navigate('/history', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete record.'))
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#10B981]" />
        <p className="text-sm font-medium">Loading classification results...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center space-y-4">
        <p className="text-sm font-medium text-rose-700">{error || 'Record not found.'}</p>
        <Link
          to="/history"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to History
        </Link>
      </div>
    )
  }

  const { record, recommendation } = data
  const confidencePct =
    record.confidence !== null && record.confidence !== undefined
      ? `${Math.round(record.confidence * 100)}%`
      : null

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/history"
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition"
            aria-label="Back to history"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#14532D]">Classification Result</h1>
            <p className="text-xs text-slate-500">
              Analyzed on {new Date(record.created_at).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/identify"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition"
          >
            <Camera className="w-3.5 h-3.5 text-[#10B981]" />
            Identify Another
          </Link>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 transition disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      {record.is_demo && <DemoModeBanner />}

      {/* Main Classification Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="bg-slate-950/5 flex items-center justify-center h-72 sm:h-80">
            <AuthenticatedImage
              recordId={record.id}
              alt={record.waste_name}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Record #{record.id}</span>
            <span>{record.is_demo ? 'Simulated Demo Sample' : 'Gemini Vision AI'}</span>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                Identified Waste Material
              </p>
              <h2 className="text-2xl font-bold text-[#1F2937] mt-1">{record.waste_name}</h2>
            </div>
            <CategoryBadge category={record.category} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-xl bg-[#F8FAF8] border border-slate-200/70 p-3.5">
              <p className="text-xs text-slate-500">Material Type</p>
              <p className="text-sm font-semibold text-[#1F2937] mt-0.5">{record.material_type}</p>
            </div>

            <div className="rounded-xl bg-[#F8FAF8] border border-slate-200/70 p-3.5">
              <p className="text-xs text-slate-500">Biodegradability</p>
              <p
                className={`text-sm font-semibold mt-0.5 ${
                  record.biodegradable ? 'text-emerald-700' : 'text-slate-700'
                }`}
              >
                {record.biodegradable ? 'Biodegradable' : 'Non-Biodegradable'}
              </p>
            </div>

            <div className="rounded-xl bg-[#F8FAF8] border border-slate-200/70 p-3.5">
              <p className="text-xs text-slate-500">AI Confidence Score</p>
              {confidencePct ? (
                <p className="text-sm font-semibold text-[#14532D] mt-0.5">{confidencePct}</p>
              ) : (
                <p className="text-sm font-medium text-amber-700 mt-0.5">
                  Unavailable ({record.is_demo ? 'Demo Mode' : 'Not reported'})
                </p>
              )}
            </div>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-3.5">
              <p className="text-xs text-[#14532D]/80">Suggested Waste Bin</p>
              <p className="text-sm font-semibold text-[#14532D] mt-0.5">{record.suggested_bin}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              <Info className="w-3.5 h-3.5 text-[#10B981]" />
              <span>Explanation</span>
            </div>
            <p className="text-sm text-[#1F2937] leading-relaxed">{record.ai_explanation}</p>
          </div>
        </div>
      </div>

      {/* Category-Specific Recycling Recommendation */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2 text-[#14532D]">
            <Recycle className="w-5 h-5 text-[#10B981]" />
            <h2 className="text-xl font-bold">
              {recommendation.category} Recycling & Disposal Recommendations
            </h2>
          </div>
          <p className="text-sm text-slate-600 mt-1">{recommendation.summary}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#14532D] mb-2">Key Category Guidelines</h3>
              <ul className="space-y-2">
                {recommendation.key_guidelines.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#14532D] mb-2">Preparation Steps</h3>
              <ol className="space-y-2 list-decimal list-inside text-sm text-slate-700">
                {recommendation.preparation_steps.map((step, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-[#F8FAF8] border border-slate-200/80 p-4">
              <h3 className="text-sm font-bold text-[#14532D] mb-1.5">Disposal Method</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {recommendation.disposal_method}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#14532D] mb-2">Recycling Instructions</h3>
              <ul className="space-y-2">
                {recommendation.recycling_instructions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0 mt-2" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#14532D] mb-2 flex items-center gap-1.5">
                <Leaf className="w-4 h-4 text-[#10B981]" />
                Environmental Benefits
              </h3>
              <ul className="space-y-1.5">
                {recommendation.environmental_benefits.map((benefit, idx) => (
                  <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                    <span className="text-[#10B981] font-bold">•</span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Local Recycling Facility Note:</strong> {recommendation.local_facility_note}
          </p>
        </div>
      </div>
    </div>
  )
}
