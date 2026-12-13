import { useRef, useState } from 'react'
import { AlertCircle, ImagePlus, RefreshCw, Trash2, UploadCloud } from 'lucide-react'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ALLOWED_EXT_REGEX = /\.(jpe?g|png|webp)$/i
const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export default function ImageDropzone({ file, previewUrl, onFileSelect, onClear, disabled }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [validationError, setValidationError] = useState('')

  const validateAndSelect = (selected) => {
    if (!selected) return
    setValidationError('')

    const validMime = ALLOWED_TYPES.includes(selected.type)
    const validExt = ALLOWED_EXT_REGEX.test(selected.name || '')

    if (!validMime && !validExt) {
      setValidationError('Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.')
      return
    }

    if (selected.size > MAX_SIZE_BYTES) {
      setValidationError('File is too large. Maximum allowed image size is 5 MB.')
      return
    }

    if (selected.size === 0) {
      setValidationError('Selected file appears empty. Please choose a valid image.')
      return
    }

    onFileSelect(selected)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (disabled) return
    const dropped = e.dataTransfer?.files?.[0]
    validateAndSelect(dropped)
  }

  const handleInputChange = (e) => {
    const picked = e.target.files?.[0]
    validateAndSelect(picked)
    e.target.value = ''
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleInputChange}
        disabled={disabled}
      />

      {!previewUrl ? (
        <div
          onDragEnter={(e) => {
            e.preventDefault()
            if (!disabled) setIsDragging(true)
          }}
          onDragOver={(e) => {
            e.preventDefault()
            if (!disabled) setIsDragging(true)
          }}
          onDragLeave={(e) => {
            e.preventDefault()
            setIsDragging(false)
          }}
          onDrop={handleDrop}
          onClick={() => !disabled && inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          className={`group cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-200 ${
            isDragging
              ? 'border-[#10B981] bg-emerald-50/70 scale-[1.01]'
              : 'border-emerald-900/20 bg-white hover:border-[#10B981] hover:bg-emerald-50/30'
          } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#14532D] group-hover:scale-105 transition-transform">
            <UploadCloud className="w-7 h-7 text-[#10B981]" />
          </div>
          <h3 className="text-base font-semibold text-[#1F2937]">
            Drag and drop your waste image here
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            or <span className="text-[#14532D] font-semibold underline">browse from device</span>
          </p>
          <p className="text-xs text-slate-400 mt-3">
            Supports JPG, JPEG, PNG, WEBP up to 5 MB
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="relative bg-slate-950/5 flex items-center justify-center max-h-96 overflow-hidden">
            <img
              src={previewUrl}
              alt="Waste upload preview"
              className="max-h-96 w-auto object-contain"
            />
          </div>
          <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-[#F8FAF8]">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#1F2937] truncate">{file?.name}</p>
              <p className="text-xs text-slate-500">
                {file ? `${(file.size / 1024).toFixed(1)} KB` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Replace
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  setValidationError('')
                  onClear()
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 transition disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {validationError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {!previewUrl && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <ImagePlus className="w-3.5 h-3.5 text-[#10B981]" />
          <span>Tip: Use clear lighting and center a single waste item for best accuracy.</span>
        </div>
      )}
    </div>
  )
}
