import { AlertTriangle } from 'lucide-react'

export default function DemoModeBanner({ compact = false }) {
  return (
    <div
      role="status"
      className={`rounded-2xl border border-amber-300 bg-amber-50/90 text-amber-950 ${
        compact ? 'px-4 py-3 text-xs' : 'p-4 text-sm'
      } flex items-start gap-3`}
    >
      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-amber-900">
          Demo Mode Active — Simulated Classification (Not Live Gemini AI)
        </p>
        <p className="text-amber-800 mt-0.5 leading-relaxed">
          No backend <code className="font-mono bg-amber-100 px-1 rounded">GEMINI_API_KEY</code> is
          currently configured. Identifications in Demo Mode use local demonstration fallbacks
          without an AI confidence score. Configure a Gemini API key in{' '}
          <code className="font-mono bg-amber-100 px-1 rounded">backend/.env</code> for live
          multimodal vision predictions.
        </p>
      </div>
    </div>
  )
}
