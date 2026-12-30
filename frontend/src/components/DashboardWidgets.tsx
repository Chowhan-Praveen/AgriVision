import { Link } from 'react-router-dom'
import { Bot, Droplets, ScanSearch } from 'lucide-react'
import { Button, Card } from './ui'

export function DiseaseDetectionWidget() {
  return (
    <Card title="AI Disease Detection">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-lime-100 to-emerald-200 sm:w-40">
          <div className="absolute inset-0 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-28 w-28 opacity-90" aria-hidden>
              <ellipse cx="60" cy="70" rx="35" ry="45" fill="#4ade80" />
              <ellipse cx="45" cy="55" rx="8" ry="10" fill="#ca8a04" opacity="0.7" />
              <ellipse cx="70" cy="60" rx="7" ry="9" fill="#ca8a04" opacity="0.6" />
              <ellipse cx="55" cy="75" rx="6" ry="8" fill="#ca8a04" opacity="0.5" />
            </svg>
          </div>
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Early Detection</p>
          <h4 className="mt-1 text-lg font-semibold text-gray-900">Early blight (Tomato)</h4>
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-xs text-gray-500">
              <span>Confidence Score</span>
              <span className="font-semibold text-gray-900">92%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div className="h-full w-[92%] rounded-full bg-brand-600" />
            </div>
          </div>
          <Link to="/ai-disease-detection" className="mt-4 inline-block">
            <Button size="sm">
              <ScanSearch className="h-4 w-4" />
              Analyze New Image
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  )
}

export function IrrigationWidget() {
  return (
    <Card title="Irrigation Recommendation">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-sky-50 text-sky-600 ring-1 ring-sky-100">
          <Droplets className="h-9 w-9" />
        </div>
        <p className="text-sm font-medium text-gray-900">Water required within 8 hours</p>
        <p className="mt-1 text-2xl font-semibold text-sky-700">45 minutes</p>
        <p className="mt-1 text-xs text-gray-500">Recommended irrigation duration</p>
        <Link to="/irrigation" className="mt-4 w-full">
          <Button className="w-full bg-sky-600 hover:bg-sky-700">Start Irrigation</Button>
        </Link>
      </div>
    </Card>
  )
}

const performanceData = [
  { name: 'Crop Health', value: 88, color: '#16a34a' },
  { name: 'Irrigation', value: 82, color: '#0ea5e9' },
  { name: 'Productivity', value: 85, color: '#8b5cf6' },
  { name: 'Sustainability', value: 80, color: '#f59e0b' },
]

export function FarmPerformanceWidget() {
  const score = 85
  return (
    <Card title="Farm Performance">
      <div className="flex flex-col items-center">
        <div className="relative flex h-32 w-32 items-center justify-center">
          <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
            <circle
              cx="18"
              cy="18"
              r="15.9"
              fill="none"
              stroke="#16a34a"
              strokeWidth="3"
              strokeDasharray={`${score} ${100 - score}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute text-center">
            <p className="text-2xl font-bold text-gray-900">{score}%</p>
            <p className="text-[10px] text-gray-500">Overall Score</p>
          </div>
        </div>
        <div className="mt-4 grid w-full grid-cols-2 gap-2">
          {performanceData.map((item) => (
            <div key={item.name} className="flex items-center gap-2 text-xs">
              <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
              <span className="text-gray-600">{item.name}</span>
              <span className="ml-auto font-medium text-gray-900">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

export function AssistantWidget() {
  return (
    <Card title="AgriSense Assistant">
      <div className="flex flex-col items-center py-2 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sidebar text-white">
          <Bot className="h-7 w-7" />
        </div>
        <p className="text-sm leading-relaxed text-gray-600">
          Get AI-powered farming insights, crop advice, and personalized recommendations.
        </p>
        <Link to="/messages" className="mt-4 w-full">
          <Button variant="secondary" className="w-full bg-sidebar text-white hover:bg-sidebar-hover">
            Ask AgriSense
          </Button>
        </Link>
      </div>
    </Card>
  )
}
