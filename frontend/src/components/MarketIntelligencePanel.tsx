import { useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { Award, Calculator, Truck } from 'lucide-react'
import { Button, Card, Input } from './ui'
import { DataSourceBadge } from './DataSourceBadge'
import { api } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'

interface MarketComparisonRow {
  marketId: string
  marketName: string
  district: string
  marketType: string
  lat: number
  lon: number
  straightLineKm: number
  roadDistanceKm: number
  distanceSource: string
  modalPricePerQtl: number
  minPricePerQtl: number
  maxPricePerQtl: number
  grossRevenueInr: number
  transportCostInr: number
  loadingOtherCostInr: number
  totalExpenseInr: number
  netReturnInr: number
}

interface CompareResponse {
  crop: string
  quantityQtl: number
  formula: string
  disclaimer: string
  recommendedMarket: MarketComparisonRow | null
  comparisons: MarketComparisonRow[]
  excludedMarkets: { market: string; district: string; roadDistanceKm: number; reason: string }[]
}

const ORIGINS = [
  { label: 'Warangal', lat: 17.9689, lon: 79.5941 },
  { label: 'Nalgonda', lat: 17.0575, lon: 79.2684 },
  { label: 'Karimnagar', lat: 18.4386, lon: 79.1288 },
  { label: 'Khammam', lat: 17.2473, lon: 80.1514 },
  { label: 'Suryapet', lat: 17.1415, lon: 79.6236 },
]

const VEHICLE_RATES: Record<string, number> = {
  'Auto / Pickup': 18,
  'Mini Truck': 28,
  'Tractor Trailer': 22,
  Lorry: 42,
}

export default function MarketIntelligencePanel() {
  const { t, cropName: trCrop } = useLanguage()
  const { toast } = useToast()
  const [originIdx, setOriginIdx] = useState(0)
  const [crop, setCrop] = useState('Paddy')
  const [quantityQtl, setQuantityQtl] = useState('60')
  const [vehicleType, setVehicleType] = useState('Mini Truck')
  const [costPerKm, setCostPerKm] = useState('28')
  const [loadingOtherCost, setLoadingOtherCost] = useState('1500')
  const [maxDistanceKm, setMaxDistanceKm] = useState('200')
  const [roundTrip, setRoundTrip] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CompareResponse | null>(null)

  const origin = ORIGINS[originIdx]

  const onVehicleChange = (v: string) => {
    setVehicleType(v)
    if (VEHICLE_RATES[v]) setCostPerKm(String(VEHICLE_RATES[v]))
  }

  const onCompare = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/markets/compare', {
        crop,
        quantityQtl: Number(quantityQtl) || 50,
        originLat: origin.lat,
        originLon: origin.lon,
        vehicleType,
        costPerKm: Number(costPerKm) || 28,
        loadingOtherCost: Number(loadingOtherCost) || 0,
        maxDistanceKm: Number(maxDistanceKm) || 200,
        roundTrip,
      })
      setResult(res.data as CompareResponse)
      toast('Calculated transport-aware net return ranking', 'success')
    } catch {
      toast('Could not calculate market comparison. Ensure backend is running.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <Card
        title={t('Transportation-Aware Market Comparison (Telangana Mandis)', 'రవాణా ఖర్చుతో మార్కెట్ పోలిక (తెలంగాణ మండిలు)')}
        action={<DataSourceBadge source="DEMO" label={t('DEMO MANDI PRICES', 'డెమో మండి ధరలు')} title="Set DATA_GOV_IN_API_KEY for live Agmarknet data" />}
      >
        <form onSubmit={onCompare} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Farm Location', 'పొలం ప్రాంతం')}</label>
            <select value={originIdx} onChange={(e) => setOriginIdx(Number(e.target.value))} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900">
              {ORIGINS.map((o, i) => (
                <option key={o.label} value={i}>{o.label}, Telangana</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Crop', 'పంట')}</label>
            <select value={crop} onChange={(e) => setCrop(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900">
              {['Paddy', 'Cotton', 'Maize', 'Chili', 'Tomato', 'Red Gram'].map((c) => (
                <option key={c} value={c}>{trCrop(c)}</option>
              ))}
            </select>
          </div>
          <Input label={t('Quantity (quintals)', 'పరిమాణం (క్వింటాళ్లు)')} type="number" step="0.5" value={quantityQtl} onChange={(e) => setQuantityQtl(e.target.value)} />
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Vehicle Type', 'వాహనం రకం')}</label>
            <select value={vehicleType} onChange={(e) => onVehicleChange(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900">
              {Object.keys(VEHICLE_RATES).map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
          <Input label={t('Transport Cost (₹/km)', 'రవాణా ఖర్చు (₹/కి.మీ)')} type="number" value={costPerKm} onChange={(e) => setCostPerKm(e.target.value)} />
          <Input label={t('Loading / Other Costs (₹)', 'లోడింగ్ / ఇతర ఖర్చులు (₹)')} type="number" value={loadingOtherCost} onChange={(e) => setLoadingOtherCost(e.target.value)} />
          <Input label={t('Max Travel Distance (km)', 'గరిష్ట ప్రయాణ దూరం (కి.మీ)')} type="number" value={maxDistanceKm} onChange={(e) => setMaxDistanceKm(e.target.value)} />
          <div className="flex flex-col justify-end gap-2">
            <label className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
              <input type="checkbox" checked={roundTrip} onChange={(e) => setRoundTrip(e.target.checked)} />
              {t('Include return trip cost', 'తిరిగి వచ్చే ఖర్చు కలుపు')}
            </label>
            <Button type="submit" loading={loading} className="w-full">
              <Calculator className="mr-1.5 h-4 w-4" />
              {t('Find Best Mandi', 'ఉత్తమ మండి వెతకండి')}
            </Button>
          </div>
        </form>
      </Card>

      {result && (
        <div className="space-y-4">
          {result.recommendedMarket && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-800 dark:bg-emerald-950/40">
              <div className="flex items-start gap-3">
                <Award className="mt-1 h-7 w-7 text-emerald-700 dark:text-emerald-400" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                    {t('Recommended Best Practical Destination', 'అత్యధిక నికర లాభం ఇచ్చే ఉత్తమ మార్కెట్')}
                  </p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {result.recommendedMarket.marketName} ({result.recommendedMarket.district})
                  </p>
                  <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-300">
                    <Truck className="mr-1 inline h-3.5 w-3.5" />
                    {result.recommendedMarket.roadDistanceKm} km road ({result.recommendedMarket.distanceSource}) · Modal ₹{result.recommendedMarket.modalPricePerQtl.toLocaleString('en-IN')}/qtl
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">{t('Estimated Net Return', 'అంచనా నికర ఆదాయం')}</p>
                <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                  ₹{result.recommendedMarket.netReturnInr.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-3">
            <Card title="Net Return Ranking" className="lg:col-span-2">
              <div className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <strong>Formula:</strong> {result.formula}. {result.disclaimer}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-gray-200 text-gray-500">
                    <tr>
                      <th className="py-2 pr-3">Rank</th>
                      <th className="py-2 pr-3">Market</th>
                      <th className="py-2 pr-3">Road km</th>
                      <th className="py-2 pr-3">Modal ₹/qtl</th>
                      <th className="py-2 pr-3">Gross ₹</th>
                      <th className="py-2 pr-3">Expenses ₹</th>
                      <th className="py-2 font-semibold">Net Return ₹</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {result.comparisons.map((row, idx) => (
                      <tr key={row.marketId} className={idx === 0 ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''}>
                        <td className="py-2.5 pr-3 font-bold">#{idx + 1}</td>
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold">{row.marketName}</div>
                          <div className="text-[11px] text-gray-500">{row.district} · {row.marketType}</div>
                        </td>
                        <td className="py-2.5 pr-3">
                          <div>{row.roadDistanceKm} km</div>
                          <div className="text-[10px] text-gray-400">{row.distanceSource === 'OSRM_ROAD_ROUTE' ? 'OSRM route' : 'Est. road'}</div>
                        </td>
                        <td className="py-2.5 pr-3">₹{row.modalPricePerQtl.toLocaleString('en-IN')}</td>
                        <td className="py-2.5 pr-3">₹{row.grossRevenueInr.toLocaleString('en-IN')}</td>
                        <td className="py-2.5 pr-3 text-red-600">-₹{row.totalExpenseInr.toLocaleString('en-IN')}</td>
                        <td className="py-2.5 font-bold text-emerald-700 dark:text-emerald-400">
                          ₹{row.netReturnInr.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {result.excludedMarkets.length > 0 && (
                <p className="mt-3 text-xs text-gray-500">
                  Excluded ({result.excludedMarkets.length}): {result.excludedMarkets.map((e) => `${e.market} (${e.roadDistanceKm} km)`).join(', ')}
                </p>
              )}
            </Card>

            <Card title="Mandi Locations Map">
              <div className="overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800">
                <MapContainer center={[origin.lat, origin.lon]} zoom={7} scrollWheelZoom={false} className="h-72 w-full z-0">
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {result.comparisons.map((m) => (
                    <Marker key={m.marketId} position={[m.lat, m.lon]}>
                      <Popup>
                        <div className="text-xs">
                          <strong>{m.marketName}</strong><br />
                          Road: {m.roadDistanceKm} km<br />
                          Net: ₹{m.netReturnInr.toLocaleString('en-IN')}
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
