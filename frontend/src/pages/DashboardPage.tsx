import { useEffect, useState } from 'react'
import { MapPinned, Layers, Sprout, Droplets, ListTodo } from 'lucide-react'
import { KpiCard } from '../components/KpiCard'
import FarmOverviewMap from '../components/FarmOverviewMap'
import WeatherWidget from '../components/WeatherWidget'
import AlertsPanel from '../components/AlertsPanel'
import { SoilTrendChart, YieldTrendChart, MarketTrendChart } from '../components/Charts'
import {
  DiseaseDetectionWidget,
  IrrigationWidget,
  FarmPerformanceWidget,
  AssistantWidget,
} from '../components/DashboardWidgets'
import { Skeleton } from '../components/ui'
import { useLanguage } from '../context/LanguageContext'
import {
  dashboardService,
  fieldService,
  weatherService,
  alertService,
} from '../services'
import type { DashboardStats, Field, WeatherResponse, Alert } from '../types'

const demoStats: DashboardStats = {
  totalFarms: 3,
  farmsChangePercent: 20,
  totalFields: 7,
  fieldsChangePercent: 16,
  totalCrops: 7,
  cropsChangePercent: 12,
  soilMoisture: 43.2,
  moistureChangePercent: -5,
  pendingTasks: 4,
  totalArea: 312.5,
  activeSensors: 21,
}

const demoFields: Field[] = [
  { id: 1, name: 'Field 1', cropType: 'Paddy', status: 'HEALTHY', areaAcres: 45, farmId: 1, latitude: 11.03, longitude: 76.96 },
  { id: 2, name: 'Field 2', cropType: 'Maize', status: 'MODERATE', areaAcres: 38, farmId: 1, latitude: 11.01, longitude: 76.98 },
  { id: 3, name: 'Field 3', cropType: 'Chili', status: 'ATTENTION', areaAcres: 22, farmId: 2, latitude: 10.66, longitude: 77.01 },
  { id: 4, name: 'Field 4', cropType: 'Tomato', status: 'HEALTHY', areaAcres: 18, farmId: 2, latitude: 10.67, longitude: 77.03 },
]

export default function DashboardPage() {
  const { lang, setLang, t } = useLanguage()
  const [stats, setStats] = useState<DashboardStats>(demoStats)
  const [fields, setFields] = useState<Field[]>(demoFields)
  const [weather, setWeather] = useState<WeatherResponse>()
  const [alerts, setAlerts] = useState<Alert[]>()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [s, f, w, a] = await Promise.allSettled([
          dashboardService.getStats(),
          fieldService.getAll(),
          weatherService.get(),
          alertService.getAll(),
        ])
        if (cancelled) return
        if (s.status === 'fulfilled') setStats(s.value)
        if (f.status === 'fulfilled' && f.value.length) setFields(f.value)
        if (w.status === 'fulfilled') setWeather(w.value)
        if (a.status === 'fulfilled') setAlerts(a.value)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="space-y-5">
      {/* Post-login Language Selection Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50/80 px-4 py-3">
        <p className="text-sm font-medium text-brand-900">
          {t('Choose your language / మీ భాషను ఎంచుకోండి:', 'మీ భాషను ఎంచుకోండి / Choose your language:')}
        </p>
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
              lang === 'en'
                ? 'bg-brand-700 text-white shadow-sm'
                : 'border border-brand-300 bg-white text-brand-800 hover:bg-brand-100'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang('te')}
            className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
              lang === 'te'
                ? 'bg-brand-700 text-white shadow-sm'
                : 'border border-brand-300 bg-white text-brand-800 hover:bg-brand-100'
            }`}
          >
            తెలుగు (Telugu)
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <KpiCard
              title={t('Total Farms', 'మొత్తం పొలాలు')}
              value={stats.totalFarms}
              subtitle={t('Active farms', 'క్రియాశీల పొలాలు')}
              change={stats.farmsChangePercent}
              changeLabel={t('vs last month', 'గత నెలతో పోలిస్తే')}
              icon={<MapPinned className="h-5 w-5" />}
            />
            <KpiCard
              title={t('Total Fields', 'మొత్తం క్షేత్రాలు')}
              value={stats.totalFields}
              subtitle={t('Active fields', 'క్రియాశీల క్షేత్రాలు')}
              change={stats.fieldsChangePercent}
              changeLabel={t('vs last month', 'గత నెలతో పోలిస్తే')}
              icon={<Layers className="h-5 w-5" />}
              iconBg="bg-emerald-50 text-emerald-700"
            />
            <KpiCard
              title={t('Total Crops', 'మొత్తం పంటలు')}
              value={stats.totalCrops}
              subtitle={t('Crop varieties', 'పంట రకాలు')}
              change={stats.cropsChangePercent}
              changeLabel={t('vs last month', 'గత నెలతో పోలిస్తే')}
              icon={<Sprout className="h-5 w-5" />}
              iconBg="bg-lime-50 text-lime-700"
            />
            <KpiCard
              title={t('Soil Moisture', 'నేల తేమ')}
              value={`${stats.soilMoisture}%`}
              subtitle={t('Average moisture', 'సగటు తేమ')}
              change={stats.moistureChangePercent}
              changeLabel={t('vs yesterday', 'నిన్నటితో పోలిస్తే')}
              icon={<Droplets className="h-5 w-5" />}
              iconBg="bg-sky-50 text-sky-700"
            />
            <KpiCard
              title={t('Pending Tasks', 'పెండింగ్ పనులు')}
              value={stats.pendingTasks}
              subtitle={t('Requires attention', 'శ్రద్ధ అవసరం')}
              icon={<ListTodo className="h-5 w-5" />}
              iconBg="bg-amber-50 text-amber-700"
              footerLink={{ label: t('View all tasks →', 'అన్ని పనులు చూడండి →'), to: '/alerts' }}
            />
          </>
        )}
      </div>

      {/* Map + Weather + Alerts */}
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <FarmOverviewMap
            fields={fields}
            totalFields={stats.totalFields}
            totalArea={stats.totalArea}
            activeSensors={stats.activeSensors}
          />
        </div>
        <div className="flex flex-col gap-5">
          <WeatherWidget data={weather} loading={loading && !weather} />
          <AlertsPanel alerts={alerts} loading={loading && !alerts} />
        </div>
      </div>

      {/* Disease + Soil + Irrigation */}
      <div className="grid gap-5 lg:grid-cols-3">
        <DiseaseDetectionWidget />
        <SoilTrendChart />
        <IrrigationWidget />
      </div>

      {/* Analytics row */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <YieldTrendChart />
        <MarketTrendChart />
        <FarmPerformanceWidget />
        <AssistantWidget />
      </div>
    </div>
  )
}
