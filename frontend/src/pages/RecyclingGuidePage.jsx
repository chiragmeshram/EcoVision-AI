import { useEffect, useState } from 'react'
import { CheckCircle2, Leaf, Loader2, Recycle, ShieldAlert } from 'lucide-react'
import CategoryBadge, { CATEGORY_STYLES } from '../components/CategoryBadge'
import { getErrorMessage, recommendationsAPI } from '../services/api'

export default function RecyclingGuidePage() {
  const [guides, setGuides] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('Plastic')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    recommendationsAPI
      .list()
      .then((data) => {
        if (active) {
          setGuides(data)
          if (data.length > 0) setSelectedCategory(data[0].category)
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load recycling guide.'))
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
        <p className="text-sm font-medium">Loading recycling guidelines...</p>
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

  const activeGuide = guides.find((g) => g.category === selectedCategory) || guides[0]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D]">Recycling Guide</h1>
        <p className="text-sm text-slate-500 mt-1">
          Practical, contamination-aware preparation and disposal instructions for all five
          supported waste categories.
        </p>
      </div>

      {/* Category Selector Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {guides.map((guide) => {
          const isSelected = guide.category === selectedCategory
          const Icon = CATEGORY_STYLES[guide.category]?.Icon || Recycle
          return (
            <button
              key={guide.category}
              type="button"
              onClick={() => setSelectedCategory(guide.category)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition ${
                isSelected
                  ? 'bg-[#14532D] text-white border-[#14532D] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#10B981]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isSelected ? 'text-[#10B981]' : 'text-slate-500'}`} />
              <span>{guide.category}</span>
            </button>
          )
        })}
      </div>

      {activeGuide && (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-3">
                <CategoryBadge category={activeGuide.category} />
                <span className="text-xs font-medium text-slate-500">
                  Bin: <strong className="text-[#14532D]">{activeGuide.suggested_bin}</strong>
                </span>
              </div>
              <h2 className="text-2xl font-bold text-[#1F2937]">
                {activeGuide.category} Waste Handling
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{activeGuide.summary}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-[#14532D] uppercase tracking-wider mb-3">
                  Key Guidelines
                </h3>
                <ul className="space-y-2.5">
                  {activeGuide.key_guidelines.map((tip, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 bg-[#F8FAF8] rounded-xl p-3 border border-slate-100"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#14532D] uppercase tracking-wider mb-3">
                  Preparation Steps
                </h3>
                <ol className="space-y-2 list-decimal list-inside text-sm text-slate-700">
                  {activeGuide.preparation_steps.map((step, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                <h3 className="text-sm font-bold text-[#14532D] mb-1.5">Disposal Method</h3>
                <p className="text-sm text-[#14532D]/90 leading-relaxed">
                  {activeGuide.disposal_method}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#14532D] uppercase tracking-wider mb-3">
                  Recycling Instructions
                </h3>
                <ul className="space-y-2">
                  {activeGuide.recycling_instructions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0 mt-2" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#14532D] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Leaf className="w-4 h-4 text-[#10B981]" />
                  Environmental Benefits
                </h3>
                <ul className="space-y-2">
                  {activeGuide.environmental_benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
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
              <strong>Local Facility Acceptance:</strong> {activeGuide.local_facility_note}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
