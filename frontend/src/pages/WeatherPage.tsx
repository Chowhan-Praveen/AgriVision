import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Cloud,
  CloudRain,
  CloudSun,
  Droplets,
  Leaf,
  Sun,
  Wind,
} from 'lucide-react'
import { Badge, Card, PageHeader, Skeleton } from '../components/ui'
import { DataSourceBadge } from '../components/DataSourceBadge'
import { useLanguage } from '../context/LanguageContext'
import { api } from '../services/api'
import { weatherService } from '../services'
import type { WeatherResponse } from '../types'

const demoWeather: WeatherResponse = {
  location: 'Warangal, Telangana, India',
  current: {
    date: '2026-09-03',
    dayLabel: 'Today',
    temperature: 31,
    temperatureHigh: 33,
    temperatureLow: 26,
    humidity: 72,
    windSpeed: 14,
    rainfall: 1.2,
    condition: 'Partly Cloudy',
    rainProbability: 35,
  },
  forecast: [
    { date: '2026-09-03', dayLabel: 'Wed', temperature: 31, temperatureHigh: 33, temperatureLow: 26, humidity: 72, windSpeed: 14, rainfall: 1.2, condition: 'Partly Cloudy', rainProbability: 35 },
    { date: '2026-09-04', dayLabel: 'Thu', temperature: 30, temperatureHigh: 32, temperatureLow: 25, humidity: 78, windSpeed: 16, rainfall: 8.5, condition: 'Light Rain', rainProbability: 70 },
    { date: '2026-09-05', dayLabel: 'Fri', temperature: 29, temperatureHigh: 31, temperatureLow: 25, humidity: 80, windSpeed: 18, rainfall: 12, condition: 'Rain', rainProbability: 85 },
    { date: '2026-09-06', dayLabel: 'Sat', temperature: 30, temperatureHigh: 32, temperatureLow: 26, humidity: 74, windSpeed: 12, rainfall: 2, condition: 'Cloudy', rainProbability: 40 },
    { date: '2026-09-07', dayLabel: 'Sun', temperature: 32, temperatureHigh: 34, temperatureLow: 27, humidity: 65, windSpeed: 10, rainfall: 0, condition: 'Sunny', rainProbability: 10 },
    { date: '2026-09-08', dayLabel: 'Mon', temperature: 33, temperatureHigh: 35, temperatureLow: 27, humidity: 62, windSpeed: 11, rainfall: 0, condition: 'Sunny', rainProbability: 5 },
    { date: '2026-09-09', dayLabel: 'Tue', temperature: 31, temperatureHigh: 33, temperatureLow: 26, humidity: 70, windSpeed: 13, rainfall: 3.5, condition: 'Partly Cloudy', rainProbability: 45 },
  ],
  recommendations: [
    'Irrigate early morning before Thursday’s rain window to conserve water.',
    'Delay foliar sprays until Friday evening when rain probability drops.',
    'Harvest ripe tomatoes before weekend heat peaks above 34°C.',
    'Check drainage on low-lying paddy blocks ahead of Friday rainfall.',
  ],
  alerts: [
    'Moderate rainfall expected Thu–Fri — monitor chili fields for fungal risk.',
    'High UV index over the weekend — protect seedling nurseries.',
  ],
}

function WeatherIcon({ condition, className = 'h-6 w-6' }: { condition: string; className?: string }) {
  const c = condition.toLowerCase()
  if (c.includes('rain')) return <CloudRain className={className} />
  if (c.includes('cloud') && c.includes('part')) return <CloudSun className={className} />
  if (c.includes('cloud')) return <Cloud className={className} />
  return <Sun className={className} />
}

export default function WeatherPage() {
  const { t } = useLanguage()
  const [weather, setWeather] = useState<WeatherResponse>(demoWeather)
  const [dataSource, setDataSource] = useState<'LIVE' | 'DEMO'>('DEMO')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    api
      .get('/weather/live?lat=17.9689&lon=79.5941&location=Warangal%2C%20Telangana%2C%20India')
      .then((res) => {
        if (cancelled) return
        const payload = res.data as {
          location?: string
          current?: { temperature_2m?: number; relative_humidity_2m?: number; precipitation?: number; wind_speed_10m?: number }
          daily?: { time?: string[]; temperature_2m_max?: number[]; temperature_2m_min?: number[]; precipitation_sum?: number[]; precipitation_probability_max?: number[]; wind_speed_10m_max?: number[] }
        }
        if (payload?.current && payload?.daily?.time?.length) {
          const forecast = payload.daily.time.map((dateStr, idx) => {
            const rain = Number(payload.daily!.precipitation_sum?.[idx] ?? 0)
            const prob = Number(payload.daily!.precipitation_probability_max?.[idx] ?? 0)
            const hi = Number(payload.daily!.temperature_2m_max?.[idx] ?? 30)
            const lo = Number(payload.daily!.temperature_2m_min?.[idx] ?? 22)
            return {
              date: dateStr,
              dayLabel: idx === 0 ? 'Today' : new Date(dateStr).toLocaleDateString('en-IN', { weekday: 'short' }),
              temperature: Math.round((hi + lo) / 2),
              temperatureHigh: hi,
              temperatureLow: lo,
              humidity: Number(payload.current!.relative_humidity_2m ?? 65),
              windSpeed: Number(payload.daily!.wind_speed_10m_max?.[idx] ?? 10),
              rainfall: rain,
              condition: rain >= 5 ? 'Rain' : prob >= 40 ? 'Partly Cloudy' : 'Sunny',
              rainProbability: prob,
            }
          })
          setWeather({
            location: payload.location || 'Warangal, Telangana, India',
            current: {
              date: forecast[0].date,
              dayLabel: 'Today',
              temperature: Number(payload.current.temperature_2m ?? forecast[0].temperature),
              temperatureHigh: forecast[0].temperatureHigh,
              temperatureLow: forecast[0].temperatureLow,
              humidity: Number(payload.current.relative_humidity_2m ?? 65),
              windSpeed: Number(payload.current.wind_speed_10m ?? 10),
              rainfall: Number(payload.current.precipitation ?? 0),
              condition: forecast[0].condition,
              rainProbability: forecast[0].rainProbability,
            },
            forecast,
            recommendations: [
              'Adjust irrigation schedules based on Open-Meteo rainfall probabilities above.',
              'Schedule foliar sprays on low-wind (<15 km/h), dry forecast windows.',
            ],
            alerts:
              forecast.some((d) => d.rainProbability && d.rainProbability >= 70)
                ? ['High rain probability in the next 7 days — delay spraying and inspect field drainage.']
                : [],
          })
          setDataSource('LIVE')
          return
        }
        throw new Error('Malformed Open-Meteo response')
      })
      .catch(() =>
        weatherService
          .get('Warangal, Telangana, India')
          .then((data) => {
            if (!cancelled) {
              setWeather(data)
              setDataSource('DEMO')
            }
          })
          .catch(() => {
            if (!cancelled) {
              setWeather(demoWeather)
              setDataSource('DEMO')
            }
          })
      )
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('Weather & Forecast', 'వాతావరణం & సూచన')} subtitle={t('Localized conditions for farm planning', 'పొలం ప్రణాళిక కోసం స్థానిక వాతావరణం')} />
        <Skeleton className="h-48" />
        <Skeleton className="h-40" />
      </div>
    )
  }

  const { current, forecast, location, recommendations = [], alerts = [] } = weather

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          title={t('Weather & Forecast', 'వాతావరణం & సూచన')}
          subtitle={t(`Localized conditions for ${location}`, `${location} కోసం స్థానిక వాతావరణ వివరాలు`)}
        />
        <DataSourceBadge
          source={dataSource}
          label={
            dataSource === 'LIVE'
              ? t('LIVE DATA (OPEN-METEO)', 'లైవ్ డేటా (OPEN-METEO)')
              : t('DEMO DATA (OFFLINE FALLBACK)', 'డెమో డేటా (ఆఫ్‌లైన్)')
          }
        />
      </div>

      <Card className="overflow-hidden !p-0">
        <div className="bg-gradient-to-br from-sky-500 via-sky-600 to-brand-700 px-6 py-8 text-white">
          <p className="text-sm font-medium text-sky-100">{location}</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-5xl font-semibold tracking-tight">
                {Math.round(current.temperature)}°C
              </p>
              <p className="mt-2 text-lg text-sky-50">{current.condition}</p>
              <p className="mt-1 text-sm text-sky-100/80">
                H {Math.round(current.temperatureHigh ?? current.temperature)}° · L{' '}
                {Math.round(current.temperatureLow ?? current.temperature - 5)}°
              </p>
            </div>
            <WeatherIcon condition={current.condition} className="h-16 w-16 text-white/90" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-white/10 px-3 py-2 backdrop-blur">
              <p className="flex items-center gap-1.5 text-xs text-sky-100">
                <Droplets className="h-3.5 w-3.5" /> {t('Humidity', 'తేమ')}
              </p>
              <p className="mt-1 font-semibold">{current.humidity}%</p>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2 backdrop-blur">
              <p className="flex items-center gap-1.5 text-xs text-sky-100">
                <Wind className="h-3.5 w-3.5" /> {t('Wind', 'గాలి వేగం')}
              </p>
              <p className="mt-1 font-semibold">{current.windSpeed} km/h</p>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2 backdrop-blur">
              <p className="flex items-center gap-1.5 text-xs text-sky-100">
                <CloudRain className="h-3.5 w-3.5" /> {t('Rainfall', 'వర్షపాతం')}
              </p>
              <p className="mt-1 font-semibold">{current.rainfall} mm</p>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2 backdrop-blur">
              <p className="text-xs text-sky-100">{t('Rain chance', 'వర్షం అవకాశం')}</p>
              <p className="mt-1 font-semibold">{current.rainProbability ?? 0}%</p>
            </div>
          </div>
        </div>
      </Card>

      <Card title={t('7-Day Forecast', '7 రోజుల వాతావరణ అంచనా')}>
        <div className="grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {forecast.slice(0, 7).map((day) => (
            <div
              key={day.date}
              className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-4 text-center"
            >
              <p className="text-xs font-semibold text-gray-500">{day.dayLabel}</p>
              <div className="my-3 flex justify-center text-sky-500">
                <WeatherIcon condition={day.condition} />
              </div>
              <p className="text-lg font-semibold text-gray-900">{Math.round(day.temperature)}°</p>
              <p className="mt-1 text-[11px] text-gray-500">{day.condition}</p>
              <p className="mt-2 text-xs text-sky-700">{day.rainProbability ?? 0}% {t('rain', 'వర్షం')}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t('Farming Recommendations', 'వ్యవసాయ సూచనలు')}>
          <ul className="space-y-3">
            {recommendations.map((rec) => (
              <li key={rec} className="flex gap-3 rounded-xl bg-brand-50/70 p-3 text-sm text-gray-800">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                {rec}
              </li>
            ))}
          </ul>
        </Card>

        <Card title={t('Weather Alerts', 'వాతావరణ హెచ్చరికలు')}>
          {alerts.length === 0 ? (
            <p className="text-sm text-gray-500">{t('No active weather alerts.', 'ప్రస్తుతం వాతావరణ హెచ్చరికలు లేవు.')}</p>
          ) : (
            <ul className="space-y-3">
              {alerts.map((alert) => (
                <li
                  key={alert}
                  className="flex gap-3 rounded-xl border border-amber-100 bg-amber-50 p-3 text-sm text-amber-950"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <Badge tone="warning">Alert</Badge>
                    <p className="mt-1.5">{alert}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
