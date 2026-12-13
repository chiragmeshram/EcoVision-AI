import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react'
import DemoModeBanner from '../components/DemoModeBanner'
import ImageDropzone from '../components/ImageDropzone'
import { dashboardAPI, getErrorMessage, wasteAPI } from '../services/api'

export default function IdentifyPage() {
  const navigate = useNavigate()

  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [aiMode, setAiMode] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    dashboardAPI
      .health()
      .then((res) => setAiMode(res.ai_mode))
      .catch(() => {})
  }, [])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const handleFileSelect = (selected) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(selected)
    setPreviewUrl(URL.createObjectURL(selected))
    setError('')
  }

  const handleClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(null)
    setPreviewUrl('')
    setError('')
  }

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please upload a waste image before starting analysis.')
      return
    }
    setError('')
    setAnalyzing(true)
    try {
      const result = await wasteAPI.analyze(file)
      navigate(`/results/${result.record.id}`, {
        state: { analysisResult: result },
      })
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Could not analyze the uploaded image. Please ensure it clearly depicts a waste item.'
        )
      )
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D]">Identify Waste</h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload a photo of a waste item to classify its material and get disposal steps.
          </p>
        </div>

        {aiMode && (
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border self-start ${
              aiMode === 'gemini'
                ? 'bg-emerald-50 text-[#14532D] border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{aiMode === 'gemini' ? 'Gemini Vision AI Ready' : 'Demo Mode Active'}</span>
          </div>
        )}
      </div>

      {aiMode === 'demo' && <DemoModeBanner />}

      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-6">
        <ImageDropzone
          file={file}
          previewUrl={previewUrl}
          onFileSelect={handleFileSelect}
          onClear={handleClear}
          disabled={analyzing}
        />

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Unable to Classify Image</p>
              <p className="mt-0.5">{error}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
              5 Categories: Plastic, Paper, Metal, Glass, Organic
            </span>
          </div>

          <button
            type="button"
            disabled={!file || analyzing}
            onClick={handleAnalyze}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold shadow-xs transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Waste Material...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#10B981]" />
                <span>Analyze Waste Image</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
