export type DataSourceType =
  | 'LIVE'
  | 'MODEL_INFERENCE'
  | 'HISTORICAL_DATASET'
  | 'ESTIMATED'
  | 'DEMO'

const STYLE_MAP: Record<DataSourceType, { label: string; className: string }> = {
  LIVE: {
    label: 'LIVE DATA',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
  },
  MODEL_INFERENCE: {
    label: 'AI MODEL',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800',
  },
  HISTORICAL_DATASET: {
    label: 'HISTORICAL DATA',
    className: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
  },
  ESTIMATED: {
    label: 'ESTIMATED',
    className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  },
  DEMO: {
    label: 'DEMO DATA',
    className: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800',
  },
}

interface DataSourceBadgeProps {
  source: DataSourceType
  label?: string
  title?: string
}

export function DataSourceBadge({ source, label, title }: DataSourceBadgeProps) {
  const cfg = STYLE_MAP[source]
  return (
    <span
      title={title}
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${cfg.className}`}
    >
      {label || cfg.label}
    </span>
  )
}
