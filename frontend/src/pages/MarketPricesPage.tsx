import { useEffect, useMemo, useState } from 'react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { MarketTrendChart } from '../components/Charts'
import MarketIntelligencePanel from '../components/MarketIntelligencePanel'
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  Select,
  Skeleton,
} from '../components/ui'
import { marketService } from '../services'
import { useLanguage } from '../context/LanguageContext'
import type { MarketPrice } from '../types'

const demoPrices: MarketPrice[] = [
  {
    id: 1,
    cropName: 'Paddy',
    pricePerKg: 120,
    currency: 'INR',
    changePercent: 2.4,
    market: 'Coimbatore Wholesale',
    recordedAt: '2026-09-03T08:00:00Z',
  },
  {
    id: 2,
    cropName: 'Maize',
    pricePerKg: 110,
    currency: 'INR',
    changePercent: -1.1,
    market: 'Coimbatore Wholesale',
    recordedAt: '2026-09-03T08:00:00Z',
  },
  {
    id: 3,
    cropName: 'Tomato',
    pricePerKg: 180,
    currency: 'INR',
    changePercent: 5.6,
    market: 'Madurai Market',
    recordedAt: '2026-09-03T08:00:00Z',
  },
  {
    id: 4,
    cropName: 'Chili',
    pricePerKg: 950,
    currency: 'INR',
    changePercent: 8.2,
    market: 'Madurai Market',
    recordedAt: '2026-09-03T08:00:00Z',
  },
  {
    id: 5,
    cropName: 'Onion',
    pricePerKg: 220,
    currency: 'INR',
    changePercent: -0.8,
    market: 'Coimbatore Wholesale',
    recordedAt: '2026-09-03T08:00:00Z',
  },
]

export default function MarketPricesPage() {
  const { t, cropName: trCrop } = useLanguage()
  const [prices, setPrices] = useState<MarketPrice[]>([])
  const [loading, setLoading] = useState(true)
  const [cropFilter, setCropFilter] = useState('ALL')

  useEffect(() => {
    let cancelled = false
    marketService
      .getPrices()
      .then((data) => {
        if (!cancelled) setPrices(data.length ? data : demoPrices)
      })
      .catch(() => {
        if (!cancelled) setPrices(demoPrices)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const crops = useMemo(
    () => ['ALL', ...Array.from(new Set(prices.map((p) => p.cropName)))],
    [prices]
  )

  const filtered = useMemo(
    () => (cropFilter === 'ALL' ? prices : prices.filter((p) => p.cropName === cropFilter)),
    [prices, cropFilter]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('Market Prices', 'మార్కెట్ ధరలు')}
        subtitle={t('Latest wholesale rates across regional markets', 'ప్రాంతీయ మార్కెట్లలో తాజా హోల్‌సేల్ ధరలు')}
        actions={
          <Select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="min-w-[160px]"
          >
            {crops.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? t('All crops', 'అన్ని పంటలు') : trCrop(c)}
              </option>
            ))}
          </Select>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : !filtered.length ? (
        <Card>
          <EmptyState title="No prices" description="Market data will appear here." />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {filtered.map((p) => {
            const up = p.changePercent >= 0
            return (
              <Card key={p.id}>
                <div className="flex items-start justify-between">
                  <p className="font-semibold text-gray-900">{p.cropName}</p>
                  <Badge tone={up ? 'success' : 'danger'}>
                    {up ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                    {up ? '+' : ''}
                    {p.changePercent}%
                  </Badge>
                </div>
                <p className="mt-3 text-2xl font-semibold text-gray-900">
                  {p.pricePerKg}{' '}
                  <span className="text-sm font-medium text-gray-500">{p.currency}/kg</span>
                </p>
                <p className="mt-1 text-xs text-gray-500">{p.market}</p>
              </Card>
            )
          })}
        </div>
      )}

      <MarketIntelligencePanel />

      <MarketTrendChart />

      <Card title={t('Price Table', 'ధరల పట్టిక')}>
        {loading ? (
          <Skeleton className="h-40" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="pb-3 font-medium">{t('Crop', 'పంట')}</th>
                  <th className="pb-3 font-medium">{t('Price', 'ధర')}</th>
                  <th className="pb-3 font-medium">{t('Change', 'మార్పు')}</th>
                  <th className="pb-3 font-medium">{t('Market', 'మార్కెట్')}</th>
                  <th className="pb-3 font-medium">{t('Updated', 'తాజా సమయం')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 font-medium text-gray-900">{p.cropName}</td>
                    <td className="py-3">
                      {p.pricePerKg} {p.currency}/kg
                    </td>
                    <td className={`py-3 ${p.changePercent >= 0 ? 'text-brand-700' : 'text-red-600'}`}>
                      {p.changePercent >= 0 ? '+' : ''}
                      {p.changePercent}%
                    </td>
                    <td className="py-3 text-gray-600">{p.market}</td>
                    <td className="py-3 text-gray-500">
                      {new Date(p.recordedAt).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
