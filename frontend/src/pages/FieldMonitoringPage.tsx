import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLanguage } from '../context/LanguageContext'
import { useSearchParams } from 'react-router-dom'
import {
  Activity,
  CloudRain,
  Droplets,
  Gauge,
  Sun,
  Thermometer,
  Waves,
} from 'lucide-react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Badge,
  Card,
  PageHeader,
  Select,
  Skeleton,
  statusTone,
} from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { fieldService, sensorService } from '../services'
import type { Field, SensorReading } from '../types'

const demoFields: Field[] = [
  { id: 1, name: 'North Paddy Block', cropType: 'Paddy', status: 'HEALTHY', areaAcres: 45, farmId: 1 },
  { id: 2, name: 'Maize Ridge', cropType: 'Maize', status: 'MODERATE', areaAcres: 38, farmId: 1 },
  { id: 3, name: 'Chili Terrace', cropType: 'Chili', status: 'ATTENTION', areaAcres: 22, farmId: 2 },
]

const demoMetrics = {
  temperature: 29.4,
  humidity: 68,
  soilMoisture: 42,
  soilTemperature: 26.1,
  ph: 6.5,
  ec: 1.2,
  rainfall: 2.4,
  light: 780,
}

function buildDemoHistory() {
  const now = Date.now()
  return Array.from({ length: 12 }).map((_, i) => {
    const t = new Date(now - (11 - i) * 5 * 60_000)
    return {
      time: t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      moisture: 38 + Math.round(Math.sin(i / 2) * 6 + Math.random() * 3),
      temperature: 27 + Math.round(Math.cos(i / 3) * 2 + Math.random()),
    }
  })
}

type Metrics = typeof demoMetrics

function readingsToMetrics(readings: SensorReading[]): Partial<Metrics> {
  const latest: Record<string, number> = {}
  ;[...readings]
    .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
    .forEach((r) => {
      const key = r.sensorType.toLowerCase().replace(/[_\s]/g, '')
      if (!(key in latest)) latest[key] = r.value
    })

  return {
    temperature: latest.temperature ?? latest.airtemperature,
    humidity: latest.humidity,
    soilMoisture: latest.soilmoisture ?? latest.moisture,
    soilTemperature: latest.soiltemperature ?? latest.soiltemp,
    ph: latest.ph ?? latest.soilph,
    ec: latest.ec ?? latest.electricalconductivity,
    rainfall: latest.rainfall ?? latest.rain,
    light: latest.light ?? latest.lux ?? latest.lightintensity,
  }
}

export default function FieldMonitoringPage() {
  const { t } = useLanguage()
  const { token } = useAuth()
  const [searchParams] = useSearchParams()
  const [fields, setFields] = useState<Field[]>([])
  const [fieldId, setFieldId] = useState<number>(Number(searchParams.get('fieldId')) || 0)
  const [metrics, setMetrics] = useState<Metrics>(demoMetrics)
  const [chartData, setChartData] = useState(buildDemoHistory())
  const [status, setStatus] = useState('HEALTHY')
  const [loading, setLoading] = useState(true)
  const [live, setLive] = useState(false)

  useEffect(() => {
    fieldService
      .getAll()
      .then((data) => {
        setFields(data)
        const fromUrl = Number(searchParams.get('fieldId'))
        if (fromUrl && data.some((f) => f.id === fromUrl)) {
          setFieldId(fromUrl)
          setStatus(data.find((f) => f.id === fromUrl)?.status || 'HEALTHY')
        } else if (data.length) {
          setFieldId(data[0].id)
          setStatus(data[0].status)
        }
      })
      .catch(() => {
        setFields(demoFields)
        setFieldId(demoFields[0].id)
      })
  }, [searchParams])

  const selected = useMemo(() => fields.find((f) => f.id === fieldId), [fields, fieldId])

  const applyReadings = useCallback((readings: SensorReading[]) => {
    if (!readings.length) return
    const next = readingsToMetrics(readings)
    setMetrics((prev) => ({ ...prev, ...next } as Metrics))

    const byTime = new Map<string, { moisture?: number; temperature?: number }>()
    readings.forEach((r) => {
      const time = new Date(r.recordedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
      const entry = byTime.get(time) || {}
      const type = r.sensorType.toLowerCase()
      if (type.includes('moisture')) entry.moisture = r.value
      if (type.includes('temp') && !type.includes('soil')) entry.temperature = r.value
      byTime.set(time, entry)
    })
    const points = [...byTime.entries()].slice(-12).map(([time, v]) => ({
      time,
      moisture: v.moisture ?? 40,
      temperature: v.temperature ?? 28,
    }))
    if (points.length) setChartData(points)
  }, [])

  const poll = useCallback(async () => {
    try {
      const readings = await sensorService.getReadings(fieldId)
      applyReadings(readings)
      setLive(true)
    } catch {
      try {
        const latest = await sensorService.getLatest(fieldId)
        setMetrics((prev) => ({
          ...prev,
          temperature: latest.temperature ?? latest.TEMPERATURE ?? prev.temperature,
          humidity: latest.humidity ?? latest.HUMIDITY ?? prev.humidity,
          soilMoisture: latest.soilMoisture ?? latest.SOIL_MOISTURE ?? prev.soilMoisture,
          soilTemperature: latest.soilTemperature ?? latest.SOIL_TEMPERATURE ?? prev.soilTemperature,
          ph: latest.ph ?? latest.PH ?? prev.ph,
          ec: latest.ec ?? latest.EC ?? prev.ec,
          rainfall: latest.rainfall ?? latest.RAINFALL ?? prev.rainfall,
          light: latest.light ?? latest.LIGHT ?? prev.light,
        }))
        setLive(true)
      } catch {
        setMetrics(demoMetrics)
        setChartData(buildDemoHistory())
        setLive(false)
      }
    } finally {
      setLoading(false)
    }
  }, [fieldId, applyReadings])

  useEffect(() => {
    if (!fieldId) return
    setLoading(true)
    setStatus(selected?.status || 'HEALTHY')

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
    let es: EventSource | null = null
    let pollTimer: ReturnType<typeof setInterval> | null = null

    const handlePayload = (raw: string) => {
      try {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          applyReadings(parsed as SensorReading[])
        } else if (parsed?.readings && Array.isArray(parsed.readings)) {
          applyReadings(parsed.readings as SensorReading[])
        }
        setLive(true)
        setLoading(false)
      } catch {
        /* ignore malformed SSE */
      }
    }

    try {
      const url = `${API_URL}/sensors/stream/${fieldId}${token ? `?token=${encodeURIComponent(token)}` : ''}`
      es = new EventSource(url)
      es.addEventListener('sensor-update', (event) => {
        handlePayload((event as MessageEvent).data)
      })
      es.onmessage = (event) => handlePayload(event.data)
      es.onerror = () => {
        // Keep polling if SSE fails; don't leave the UI stuck
      }
    } catch {
      /* EventSource unsupported */
    }

    poll()
    pollTimer = setInterval(poll, 5000)

    return () => {
      es?.close()
      if (pollTimer) clearInterval(pollTimer)
    }
  }, [fieldId, token, selected?.status, poll, applyReadings])

  const cards = [
    { key: 'temperature', label: 'Air Temperature', value: `${metrics.temperature.toFixed(1)}°C`, icon: Thermometer, color: 'text-orange-600 bg-orange-50' },
    { key: 'humidity', label: 'Humidity', value: `${metrics.humidity.toFixed(0)}%`, icon: Droplets, color: 'text-sky-600 bg-sky-50' },
    { key: 'soilMoisture', label: 'Soil Moisture', value: `${metrics.soilMoisture.toFixed(0)}%`, icon: Waves, color: 'text-brand-700 bg-brand-50' },
    { key: 'soilTemperature', label: 'Soil Temp', value: `${metrics.soilTemperature.toFixed(1)}°C`, icon: Thermometer, color: 'text-amber-700 bg-amber-50' },
    { key: 'ph', label: 'Soil pH', value: metrics.ph.toFixed(1), icon: Gauge, color: 'text-violet-600 bg-violet-50' },
    { key: 'ec', label: 'EC', value: `${metrics.ec.toFixed(1)} dS/m`, icon: Activity, color: 'text-indigo-600 bg-indigo-50' },
    { key: 'rainfall', label: 'Rainfall', value: `${metrics.rainfall.toFixed(1)} mm`, icon: CloudRain, color: 'text-blue-600 bg-blue-50' },
    { key: 'light', label: 'Light', value: `${metrics.light.toFixed(0)} lux`, icon: Sun, color: 'text-yellow-600 bg-yellow-50' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('Field Monitoring', 'క్షేత్ర పర్యవేక్షణ')}
        subtitle={t('Live sensor telemetry across your plots', 'మీ పొలాల్లో సెన్సార్ రీడింగ్‌ల ప్రత్యక్ష పర్యవేక్షణ')}
        actions={
          <div className="flex items-center gap-3">
            <Badge tone={live ? 'success' : 'neutral'}>{live ? 'Live' : 'Demo'}</Badge>
            <Select
              value={String(fieldId)}
              onChange={(e) => setFieldId(Number(e.target.value))}
              className="min-w-[200px]"
            >
              {fields.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </Select>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-gray-900">{selected?.name || 'Field'}</h2>
        <Badge tone={statusTone(status)}>{status}</Badge>
        <span className="text-sm text-gray-500">{selected?.cropType}</span>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((c) => {
            const Icon = c.icon
            return (
              <Card key={c.key}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500">{c.label}</p>
                    <p className="mt-2 text-2xl font-semibold text-gray-900">{c.value}</p>
                  </div>
                  <div className={`rounded-xl p-2.5 ${c.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Card title="Recent Sensor Trends">
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" tick={{ fontSize: 12 }} stroke="#9ca3af" />
              <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e5e7eb' }} />
              <Legend />
              <Line
                type="monotone"
                dataKey="moisture"
                name="Soil Moisture %"
                stroke="#16a34a"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="temperature"
                name="Temperature °C"
                stroke="#0ea5e9"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
