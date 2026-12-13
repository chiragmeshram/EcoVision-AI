import { Cpu, FileText, Leaf, Recycle, Wine } from 'lucide-react'

export const CATEGORY_STYLES = {
  Plastic: {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
    dot: '#0284C7',
    Icon: Recycle,
  },
  Paper: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: '#D97706',
    Icon: FileText,
  },
  Metal: {
    bg: 'bg-slate-100',
    text: 'text-slate-800',
    border: 'border-slate-300',
    dot: '#475569',
    Icon: Cpu,
  },
  Glass: {
    bg: 'bg-teal-50',
    text: 'text-teal-800',
    border: 'border-teal-200',
    dot: '#0D9488',
    Icon: Wine,
  },
  Organic: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    dot: '#10B981',
    Icon: Leaf,
  },
}

export default function CategoryBadge({ category, size = 'md' }) {
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.Organic
  const Icon = style.Icon
  const sizeClass =
    size === 'sm' ? 'px-2.5 py-0.5 text-xs gap-1' : 'px-3 py-1 text-xs font-semibold gap-1.5'

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${style.bg} ${style.text} ${style.border} ${sizeClass}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{category}</span>
    </span>
  )
}
