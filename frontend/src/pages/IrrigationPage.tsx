import { useEffect, useState } from 'react'
import { Droplets, Play } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  PageHeader,
  Select,
  Skeleton,
  statusTone,
} from '../components/ui'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import { fieldService, irrigationService } from '../services'
import { getApiErrorMessage } from '../services/api'
import type { Field, IrrigationRecommendation } from '../types'

const demoFields: Field[] = [
  { id: 1, name: 'North Paddy Block', cropType: 'Paddy', status: 'HEALTHY', areaAcres: 45, farmId: 1 },
  { id: 2, name: 'Maize Ridge', cropType: 'Maize', status: 'MODERATE', areaAcres: 38, farmId: 1 },
  { id: 3, name: 'Chili Terrace', cropType: 'Chili', status: 'ATTENTION', areaAcres: 22, farmId: 2 },
]

const demoRecommendation = (fieldId: number, fieldName: string): IrrigationRecommendation => ({
  fieldId,
  fieldName,
  soilMoisture: 34,
  soilTemperature: 27.2,
  humidity: 62,
  rainfall: 0.5,
  ph: 6.4,
  waterRequirement: '18–22 mm',
  status: 'PENDING',
  recommendation:
    'Soil moisture is below the optimal range for the current growth stage. Schedule a short irrigation cycle in the early morning to reduce evaporation loss.',
  recommendedMinutes: 45,
})

export default function IrrigationPage() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [fields, setFields] = useState<Field[]>(demoFields)
  const [fieldId, setFieldId] = useState(1)
  const [data, setData] = useState<IrrigationRecommendation | null>(null)
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)

  useEffect(() => {
    fieldService
      .getAll()
      .then((list) => {
        if (list.length) {
          setFields(list)
          setFieldId(list[0].id)
        }
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const field = fields.find((f) => f.id === fieldId)
      try {
        const rec = await irrigationService.getRecommendation(fieldId)
        if (!cancelled) setData(rec)
      } catch {
        if (!cancelled) {
          setData(demoRecommendation(fieldId, field?.name || 'Selected Field'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [fieldId, fields])

  const startIrrigation = async () => {
    if (!data) return
    if (!data.recommendedMinutes || data.recommendedMinutes <= 0) {
      toast('Irrigation is not recommended right now', 'warning')
      return
    }
    setStarting(true)
    try {
      await irrigationService.start(fieldId, data.recommendedMinutes)
      setData((prev) => (prev ? { ...prev, status: 'RUNNING' } : prev))
      toast(`Irrigation started for ${data.fieldName}`, 'success')
    } catch (error) {
      toast(getApiErrorMessage(error, 'Failed to start irrigation'), 'error')
    } finally {
      setStarting(false)
    }
  }

  const metrics = data
    ? [
        { label: 'Soil Moisture', value: `${data.soilMoisture}%` },
        { label: 'Soil Temp', value: `${data.soilTemperature}°C` },
        { label: 'Humidity', value: `${data.humidity}%` },
        { label: 'Rainfall', value: `${data.rainfall} mm` },
        { label: 'pH', value: String(data.ph) },
        { label: 'Water Need', value: data.waterRequirement },
      ]
    : []

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('Irrigation Management', 'నీటిపారుదల నిర్వహణ')}
        subtitle={t('Smart watering recommendations based on soil and weather', 'నేల తేమ మరియు వాతావరణం ఆధారంగా నీటిపారుదల సూచనలు')}
        actions={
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
        }
      />

      {loading || !data ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2" title={data.fieldName}>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge tone={statusTone(data.status)}>{data.status}</Badge>
              <span className="text-sm text-gray-500">
                Suggested duration: {data.recommendedMinutes} min
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {metrics.map((m) => (
                <div key={m.label} className="rounded-xl bg-gray-50 p-3">
                  <p className="text-xs text-gray-500">{m.label}</p>
                  <p className="mt-1 text-lg font-semibold text-gray-900">{m.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-xl border border-sky-100 bg-sky-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">
                Recommendation
              </p>
              <p className="mt-2 text-sm leading-relaxed text-sky-950">{data.recommendation}</p>
            </div>
          </Card>

          <Card>
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Droplets className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{t('Start Irrigation', 'నీటిపారుదల ప్రారంభించండి')}</h3>
              <p className="mt-2 text-sm text-gray-500">
                Trigger a {data.recommendedMinutes}-minute cycle for {data.fieldName}.
              </p>
              <Button
                className="mt-6 w-full"
                size="lg"
                loading={starting}
                disabled={
                  data.status === 'RUNNING' ||
                  !data.recommendedMinutes ||
                  data.recommendedMinutes <= 0
                }
                onClick={startIrrigation}
              >
                <Play className="h-4 w-4" />
                {data.status === 'RUNNING'
                  ? 'Irrigation Running'
                  : !data.recommendedMinutes
                    ? 'No Irrigation Needed'
                    : 'Start Irrigation'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
