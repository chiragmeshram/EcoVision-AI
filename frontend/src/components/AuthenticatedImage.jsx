import { useEffect, useState } from 'react'
import { ImageOff } from 'lucide-react'
import { wasteAPI } from '../services/api'

export default function AuthenticatedImage({ recordId, alt, className = '' }) {
  const [src, setSrc] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    let objectUrl = null

    setSrc(null)
    setFailed(false)

    wasteAPI
      .fetchImageBlobUrl(recordId)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url)
          return
        }
        objectUrl = url
        setSrc(url)
      })
      .catch(() => {
        if (active) setFailed(true)
      })

    return () => {
      active = false
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [recordId])

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 ${className}`}
      >
        <ImageOff className="w-6 h-6 mb-1" />
        <span className="text-xs">Image unavailable</span>
      </div>
    )
  }

  if (!src) {
    return <div className={`animate-pulse bg-emerald-950/10 ${className}`} />
  }

  return <img src={src} alt={alt} className={className} />
}
