import { Cloud, CloudRain, CloudSun, Droplets, Sun, Wind } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card, Skeleton } from './ui'
import type { WeatherResponse } from '../types'

function WeatherIcon({ condition, className = 'h-5 w-5' }: { condition: string; className?: string }) {
  const c = condition.toLowerCase()
  if (c.includes('rain')) return <CloudRain className={className} />
  if (c.includes('cloud') && c.includes('part')) return <CloudSun className={className} />
  if (c.includes('cloud')) return <Cloud className={className} />
  return <Sun className={className} />
}

export default function WeatherWidget({ data, loading }: { data?: WeatherResponse; loading?: boolean }) {
  if (loading || !data) {
    return (
      <Card title="Weather & Forecast">
        <Skeleton className="mb-4 h-24 w-full" />
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </Card>
    )
  }

  const { current, forecast, location } = data

  return (
    <Card
      title="Weather & Forecast"
      action={
        <Link to="/weather">
          <Button variant="ghost" size="sm">
            View Details
          </Button>
        </Link>
      }
    >
      <div className="rounded-xl bg-gradient-to-br from-sky-50 to-blue-50 p-4">
        <p className="text-xs font-medium text-sky-700">{location}</p>
        <div className="mt-2 flex items-center justify-between">
          <div>
            <p className="font-display text-4xl font-semibold text-gray-900">{Math.round(current.temperature)}°C</p>
            <p className="mt-1 text-sm text-gray-600">{current.condition}</p>
          </div>
          <WeatherIcon condition={current.condition} className="h-12 w-12 text-sky-500" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-gray-600">
            <Droplets className="h-3.5 w-3.5 text-sky-500" />
            {current.humidity}%
          </div>
          <div className="flex items-center gap-1.5 text-gray-600">
            <Wind className="h-3.5 w-3.5 text-sky-500" />
            {current.windSpeed} km/h
          </div>
          <div className="flex items-center gap-1.5 text-gray-600">
            <CloudRain className="h-3.5 w-3.5 text-sky-500" />
            {current.rainfall} mm
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-2">
        {forecast.slice(0, 5).map((day) => (
          <div key={day.date} className="rounded-xl bg-gray-50 px-1 py-3 text-center">
            <p className="text-[11px] font-medium text-gray-500">{day.dayLabel}</p>
            <div className="my-2 flex justify-center text-sky-500">
              <WeatherIcon condition={day.condition} />
            </div>
            <p className="text-sm font-semibold text-gray-900">{Math.round(day.temperature)}°</p>
          </div>
        ))}
      </div>
    </Card>
  )
}
