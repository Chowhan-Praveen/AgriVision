import { useCallback, useRef, useState, type DragEvent } from 'react'
import { ImagePlus, Loader2, ShieldCheck, Sparkles, Upload } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
} from '../components/ui'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import { diseaseService } from '../services'
import { getApiErrorMessage } from '../services/api'
import type { DiseaseDetectionResult } from '../types'

const demoResult: DiseaseDetectionResult = {
  crop: 'Tomato',
  disease: 'Early Blight (Alternaria solani)',
  confidence: 87.4,
  description:
    'Early blight presents as dark concentric lesions on older leaves, often surrounded by a yellow halo. Progressive defoliation can reduce yield if untreated.',
  treatment: [
    'Remove and destroy heavily infected leaves',
    'Apply copper-based or chlorothalonil fungicide as labeled',
    'Improve airflow by pruning lower foliage',
    'Avoid overhead irrigation during humid evenings',
  ],
  prevention: [
    'Rotate crops away from Solanaceae for 2–3 seasons',
    'Use certified disease-free seedlings',
    'Mulch soil to reduce splash dispersal',
    'Monitor weekly during warm, wet weather',
  ],
  recommendations: [
    'Scout adjacent fields for similar symptoms',
    'Record spray dates and weather conditions',
  ],
}

export default function DiseaseDetectionPage() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<DiseaseDetectionResult | null>(null)

  const acceptFile = useCallback((f: File | null) => {
    if (!f) return
    if (!f.type.startsWith('image/')) {
      toast('Please upload an image file', 'warning')
      return
    }
    setFile(f)
    setResult(null)
    const url = URL.createObjectURL(f)
    setPreview(url)
  }, [toast])

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    acceptFile(e.dataTransfer.files?.[0] ?? null)
  }

  const analyze = async () => {
    if (!file) {
      toast('Upload a leaf image first', 'warning')
      return
    }
    setAnalyzing(true)
    setResult(null)
    try {
      const data = await diseaseService.detect(file)
      setResult(data)
      toast('Analysis complete', 'success')
    } catch (error) {
      // Keep a usable demo only when the backend/AI service is unreachable
      const message = getApiErrorMessage(error, 'Disease analysis failed')
      if (message.includes('Cannot reach') || message.toLowerCase().includes('unavailable')) {
        setResult(demoResult)
        toast('API unavailable — showing demo detection result', 'warning')
      } else {
        toast(message, 'error')
      }
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('AI Disease Detection', 'AI తెగులు గుర్తింపు')}
        subtitle={t('Upload a crop leaf image for instant disease diagnosis', 'తెగులు గుర్తించడానికి ఆకు ఫోటోను అప్‌లోడ్ చేయండి')}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={t('Upload Image', 'ఫోటో అప్‌లోడ్ చేయండి')}>
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
              dragging
                ? 'border-brand-500 bg-brand-50'
                : 'border-gray-200 bg-gray-50 hover:border-brand-300 hover:bg-brand-50/40'
            }`}
            onClick={() => inputRef.current?.click()}
          >
            {preview ? (
              <img
                src={preview}
                alt="Upload preview"
                className="max-h-56 rounded-xl object-contain shadow-sm"
              />
            ) : (
              <>
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
                  <Upload className="h-6 w-6" />
                </div>
                <p className="font-medium text-gray-900">{t('Drag & drop leaf image here', 'ఆకు ఫోటోను ఇక్కడ డ్రాగ్ & డ్రాప్ చేయండి')}</p>
                <p className="mt-1 text-sm text-gray-500">{t('or click to browse (JPG, PNG, WEBP)', 'లేదా క్లిక్ చేసి ఎంచుకోండి (JPG, PNG, WEBP)')}</p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => acceptFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {file && (
              <p className="flex-1 truncate text-sm text-gray-600">
                <ImagePlus className="mr-1 inline h-4 w-4" />
                {file.name}
              </p>
            )}
            <Button variant="outline" onClick={() => inputRef.current?.click()}>
              {t('Choose File', 'ఫోటో ఎంచుకోండి')}
            </Button>
            <Button loading={analyzing} onClick={analyze} disabled={!file}>
              <Sparkles className="h-4 w-4" />
              {t('Analyze', 'విశ్లేషించండి')}
            </Button>
          </div>
        </Card>

        <Card title={t('Detection Result', 'విశ్లేషణ ఫలితం')}>
          {analyzing ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 text-brand-700">
              <Loader2 className="h-10 w-10 animate-spin" />
              <p className="text-sm font-medium">Analyzing leaf patterns…</p>
            </div>
          ) : !result ? (
            <EmptyState
              title="No analysis yet"
              description="Upload a clear photo of an affected leaf and tap Analyze."
            />
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-gradient-to-br from-brand-50 to-emerald-50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="info">{result.crop}</Badge>
                  <Badge tone="warning">{result.confidence.toFixed(1)}% confidence</Badge>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-gray-900">{result.disease}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{result.description}</p>
              </div>

              <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  Treatment
                </h4>
                <ul className="space-y-1.5 text-sm text-gray-700">
                  {result.treatment.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="mb-2 text-sm font-semibold text-gray-900">Prevention</h4>
                <ul className="space-y-1.5 text-sm text-gray-700">
                  {result.prevention.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {result.recommendations?.length > 0 && (
                <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                    Recommendations
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-amber-900">
                    {result.recommendations.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
