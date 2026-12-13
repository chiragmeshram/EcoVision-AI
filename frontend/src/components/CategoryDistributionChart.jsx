import { CATEGORY_STYLES } from './CategoryBadge'

export default function CategoryDistributionChart({ distribution = [], total = 0 }) {
  const radius = 56
  const circumference = 2 * Math.PI * radius
  let cumulativePercent = 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      <div className="flex items-center justify-center">
        <div className="relative w-44 h-44">
          <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90">
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="transparent"
              stroke="#E5E7EB"
              strokeWidth="16"
            />
            {total > 0 &&
              distribution.map((item) => {
                if (item.count === 0) return null
                const fraction = item.count / total
                const dash = fraction * circumference
                const offset = -cumulativePercent * circumference
                cumulativePercent += fraction
                const strokeColor = CATEGORY_STYLES[item.category]?.dot || '#10B981'

                return (
                  <circle
                    key={item.category}
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="transparent"
                    stroke={strokeColor}
                    strokeWidth="16"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeDashoffset={offset}
                    strokeLinecap="butt"
                    className="transition-all duration-500"
                  />
                )
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold text-[#14532D]">{total}</span>
            <span className="text-xs font-medium text-slate-500">Total Items</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {distribution.map((item) => {
          const color = CATEGORY_STYLES[item.category]?.dot || '#10B981'
          return (
            <div key={item.category} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-[#1F2937]">{item.category}</span>
                </div>
                <span className="text-slate-600">
                  {item.count} ({item.percentage}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
