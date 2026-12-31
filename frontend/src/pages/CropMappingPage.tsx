import { useEffect, useState } from 'react'
import { Circle, GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, PageHeader, Skeleton } from '../components/ui'
import { DataSourceBadge } from '../components/DataSourceBadge'
import { useLanguage } from '../context/LanguageContext'
import { api } from '../services/api'

interface DistrictInfo {
  name: string
  mandals: string[]
  lat: number
  lon: number
}

interface NearbyParcel {
  crop: string
  district: string
  areaHectares: number
  confidence: number
  distanceKm: number
}

interface NearbyResponse {
  radiusKm: number
  totalAreaHectares: number
  distribution: { crop: string; areaHectares: number; percentage: number }[]
  parcels: NearbyParcel[]
}

const CROP_COLORS: Record<string, string> = {
  Paddy: '#16a34a',
  Cotton: '#2563eb',
  Maize: '#eab308',
  Chili: '#dc2626',
  'Red Gram': '#9333ea',
  Tomato: '#f97316',
}

function Recenter({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, 11)
  }, [center, map])
  return null
}

export default function CropMappingPage() {
  const { t, cropName: trCrop, seasonName: trSeason } = useLanguage()
  const [districts, setDistricts] = useState<DistrictInfo[]>([
    { name: 'Warangal', mandals: ['Hanamkonda'], lat: 17.9689, lon: 79.5941 },
    { name: 'Nalgonda', mandals: ['Miryalaguda'], lat: 17.0575, lon: 79.2684 },
    { name: 'Karimnagar', mandals: ['Huzurabad'], lat: 18.4386, lon: 79.1288 },
    { name: 'Khammam', mandals: ['Sathupalli'], lat: 17.2473, lon: 80.1514 },
  ])
  const [district, setDistrict] = useState('Warangal')
  const [season, setSeason] = useState('Kharif')
  const [year, setYear] = useState(2025)
  const [radiusKm, setRadiusKm] = useState(10)
  const [showNearbyRing, setShowNearbyRing] = useState(true)
  const [geoJson, setGeoJson] = useState<GeoJSON.FeatureCollection | null>(null)
  const [compareData, setCompareData] = useState<Record<string, unknown>[]>([])
  const [nearby, setNearby] = useState<NearbyResponse | null>(null)
  const [loading, setLoading] = useState(true)

  const currentDist = districts.find((d) => d.name === district) || districts[0]

  useEffect(() => {
    api
      .get('/crop-mapping/regions')
      .then((res: { data?: unknown }) => {
        const d = (res.data as { districts?: DistrictInfo[] })?.districts
        if (d?.length) setDistricts(d)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([
      api.get(`/crop-mapping/current?district=${encodeURIComponent(district)}&year=2025&season=${season}`),
      api.get(`/crop-mapping/historical/compare?district=${encodeURIComponent(district)}&season=${season}`),
      api.get(`/crop-mapping/nearby?lat=${currentDist.lat}&lon=${currentDist.lon}&radiusKm=${radiusKm}&season=${season}`),
    ])
      .then(([fcRes, cmpRes, nbRes]) => {
        if (cancelled) return
        setGeoJson(fcRes.data as GeoJSON.FeatureCollection)
        setCompareData((cmpRes.data as Record<string, unknown>[]) || [])
        setNearby(nbRes.data as NearbyResponse)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [district, season, year, radiusKm, currentDist.lat, currentDist.lon])

  const cropKeys = Array.from(
    new Set(compareData.flatMap((row) => Object.keys(row).filter((k) => k !== 'year')))
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          title={t('Crop Mapping & Historical Analysis', 'పంట మ్యాపింగ్ & చరిత్ర విశ్లేషణ')}
          subtitle={t(
            'Telangana pilot regions — satellite crop polygons, nearby radius filter, and 5-year historical comparison',
            'తెలంగాణ జిల్లాలు — శాటిలైట్ పంట మ్యాపింగ్, సమీప పంటలు మరియు 5 ఏళ్ల చరిత్ర పోలిక'
          )}
        />
        <DataSourceBadge
          source="DEMO"
          label={t('DEMO / PLACEHOLDER DATA', 'డెమో / ప్లేస్‌హోల్డర్ డేటా')}
          title="Replace with live Sentinel-2 L2A & DES Telangana Agriculture data after ground-truth training"
        />
      </div>

      <Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('District (Telangana)', 'జిల్లా (తెలంగాణ)')}</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {districts.map((d) => (
                <option key={d.name} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Season', 'సీజన్')}</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              <option value="Kharif">{trSeason('Kharif')}</option>
              <option value="Rabi">{trSeason('Rabi')}</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Reference Year', 'సంవత్సరం')}</label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {[2021, 2022, 2023, 2024, 2025].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Nearby Radius', 'సమీప పరిధి')}</label>
            <select
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {[2, 5, 10, 20].map((r) => (
                <option key={r} value={r}>{r} {t('km', 'కి.మీ')}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700">
              <input
                type="checkbox"
                checked={showNearbyRing}
                onChange={(e) => setShowNearbyRing(e.target.checked)}
              />
              {t('Show radius ring', 'పరిధి వలయం చూపు')}
            </label>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title={t(`Classified Crop Map — ${district} (${season} 2025)`, `పంట మ్యాప్ — ${district} (${trSeason(season)} 2025)`)} className="lg:col-span-2">
          {loading ? (
            <Skeleton className="h-[380px] w-full" />
          ) : (
            <div className="overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800">
              <MapContainer
                center={[currentDist.lat, currentDist.lon]}
                zoom={11}
                scrollWheelZoom={false}
                className="h-[380px] w-full z-0"
              >
                <Recenter center={[currentDist.lat, currentDist.lon]} />
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {showNearbyRing && (
                  <Circle
                    center={[currentDist.lat, currentDist.lon]}
                    radius={radiusKm * 1000}
                    pathOptions={{ color: '#0f766e', weight: 1.5, dashArray: '6 4', fillOpacity: 0.05 }}
                  />
                )}
                {geoJson && (
                  <GeoJSON
                    key={`${district}-${season}-${year}`}
                    data={geoJson}
                    style={(feature) => {
                      const crop = String(feature?.properties?.predictedCrop || 'Paddy')
                      const color = CROP_COLORS[crop] || '#16a34a'
                      return { color, fillColor: color, fillOpacity: 0.45, weight: 2 }
                    }}
                    onEachFeature={(feature, layer) => {
                      const p = feature.properties || {}
                      layer.bindPopup(
                        `<div style="font-size:12px;line-height:1.5">
                          <strong>${p.predictedCrop || 'Unknown'}</strong><br/>
                          Area: ${p.areaHectares} ha<br/>
                          Confidence: ${Math.round(Number(p.confidence || 0) * 100)}%<br/>
                          Observed: ${p.observedDate || 'N/A'}<br/>
                          Season: ${p.season} ${p.year}<br/>
                          <em>Source: ${p.dataSource}</em>
                        </div>`
                      )
                    }}
                  />
                )}
              </MapContainer>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            {Object.entries(CROP_COLORS).map(([crop, color]) => (
              <span key={crop} className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: color }} />
                {trCrop(crop)}
              </span>
            ))}
          </div>
        </Card>

        <Card title={t(`Nearby Crops (within ${radiusKm} km)`, `సమీప పంటలు (${radiusKm} కి.మీ లోపల)`)}>
          {!nearby || nearby.distribution.length === 0 ? (
            <p className="text-sm text-gray-500">
              {t(
                `No classified parcels within ${radiusKm} km of the district center. Try increasing the radius to 10 km or 20 km.`,
                `${radiusKm} కి.మీ పరిధిలో పంటలు లేవు. పరిధిని 10 కి.మీ లేదా 20 కి.మీ కు పెంచండి.`
              )}
            </p>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-gray-500">
                {t('Total mapped area:', 'మొత్తం మ్యాప్ చేసిన విస్తీర్ణం:')} <strong>{nearby.totalAreaHectares.toLocaleString('en-IN')} ha</strong>
              </p>
              {nearby.distribution.map((item) => (
                <div key={item.crop}>
                  <div className="mb-1 flex justify-between text-xs font-medium">
                    <span>{trCrop(item.crop)}</span>
                    <span>{item.percentage}% ({item.areaHectares.toLocaleString('en-IN')} ha)</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(item.percentage, 100)}%`,
                        backgroundColor: CROP_COLORS[item.crop] || '#16a34a',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title={t(`5-Year Historical Crop Area Comparison — ${district} (${season}, hectares)`, `5 ఏళ్ల పంట విస్తీర్ణ పోలిక — ${district} (${trSeason(season)}, హెక్టార్లు)`)}>
        {loading ? (
          <Skeleton className="h-72 w-full" />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compareData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {cropKeys.map((crop) => (
                  <Bar key={crop} dataKey={crop} fill={CROP_COLORS[crop] || '#16a34a'} radius={[4, 4, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  )
}
