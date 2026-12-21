import { cn } from "@/lib/utils"

export interface SparklineProps {
  values: readonly number[]
  color?: string
  width?: number
  height?: number
  className?: string
  /** Filled area beneath the line (used on stat cards). */
  showArea?: boolean
}

/**
 * Lightweight SVG sparkline for stat cards. Rendered with a fixed viewBox and
 * `preserveAspectRatio="none"` with non-scaling strokes so it stays crisp at
 * any card width.
 */
export function Sparkline({
  values,
  color = "#193d32",
  width = 104,
  height = 36,
  className,
  showArea = true,
}: SparklineProps) {
  const series = values.length > 0 ? values : [0, 0]
  const padded = series.length === 1 ? [series[0] ?? 0, series[0] ?? 0] : [...series]

  const max = Math.max(...padded, 0)
  const min = Math.min(...padded, 0)
  const range = max - min || 1
  const padY = 4
  const usableHeight = height - padY * 2
  const stepX = width / Math.max(padded.length - 1, 1)

  const points = padded.map((value, index) => {
    const x = index * stepX
    const y = padY + usableHeight - ((value - min) / range) * usableHeight
    return { x, y }
  })

  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(2)},${point.y.toFixed(2)}`)
    .join(" ")

  const first = points[0]
  const last = points[points.length - 1]
  const areaPath =
    first && last
      ? `${linePath} L${last.x.toFixed(2)},${height} L${first.x.toFixed(2)},${height} Z`
      : ""

  const flat = max === min

  return (
    <svg
      role="img"
      aria-label="Recent monthly trend"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      preserveAspectRatio="none"
      className={cn("overflow-visible", className)}
    >
      {showArea && !flat && areaPath ? (
        <path d={areaPath} fill={color} fillOpacity={0.1} stroke="none" />
      ) : null}
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        opacity={flat ? 0.35 : 1}
      />
      {last && !flat ? (
        <circle cx={last.x} cy={last.y} r={2.6} fill={color} stroke="#ffffff" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
      ) : null}
    </svg>
  )
}
