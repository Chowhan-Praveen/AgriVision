import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react'
import { Button, Card, Input, PageHeader } from '../components/ui'
import { DataSourceBadge } from '../components/DataSourceBadge'
import { api } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'

interface RecommendedCrop {
  cropName: string
  localNameTe: string
  suitabilityScore: number
  soilSuitability: string
  waterRequirements: string
  expectedDuration: string
  weatherSuitability: string
  estimatedYieldPerAcreQtl: number
  estimatedTotalYieldQtl: number
  estimatedProductionCostInr: number
  expectedRevenueInr: number
  estimatedNetProfitInr: number
  indicativePricePerQtlInr: number
  explanation: string[]
  riskFactors: string[]
}

interface RecommendationResult {
  location: string
  season: string
  areaAcres: number
  modelVersion: string
  dataSource: string
  disclaimer: string
  inputProvenance: Record<string, string>
  recommendations: RecommendedCrop[]
  eliminatedCrops: { crop: string; reason: string }[]
}

export default function CropRecommendationPage() {
  const { t, cropName: trCrop, soilName: trSoil, seasonName: trSeason } = useLanguage()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<RecommendationResult | null>(null)
  const [form, setForm] = useState({
    location: 'Warangal, Telangana, India',
    areaAcres: '5',
    soilType: 'Black Cotton',
    soilPh: '6.8',
    nitrogen: '95',
    phosphorus: '50',
    potassium: '45',
    waterAvailability: 'MEDIUM',
    irrigationType: 'Drip',
    season: 'Kharif',
    previousCrop: 'Red Gram',
  })

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        location: form.location,
        areaAcres: Number(form.areaAcres) || 1,
        soilType: form.soilType,
        soilPh: form.soilPh ? Number(form.soilPh) : null,
        nitrogen: form.nitrogen ? Number(form.nitrogen) : null,
        phosphorus: form.phosphorus ? Number(form.phosphorus) : null,
        potassium: form.potassium ? Number(form.potassium) : null,
        waterAvailability: form.waterAvailability,
        irrigationType: form.irrigationType,
        season: form.season,
        previousCrop: form.previousCrop,
      }
      const res = await api.post('/recommendations/crops', payload)
      setResult(res.data as RecommendationResult)
      toast('Generated top 3 crop recommendations', 'success')
    } catch {
      toast('Could not reach the AgriVision AI recommendation service.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          title={t('AI Crop Recommendation Engine', 'AI పంట సూచన ఇంజిన్')}
          subtitle={t(
            'Multi-stage agronomic filtering, suitability scoring, and profit estimation for Telangana farms',
            'తెలంగాణ పొలాల కోసం నేల, నీరు, సీజన్ ఆధారంగా ఉత్తమ పంటల సూచన & లాభాల అంచనా'
          )}
        />
        <DataSourceBadge source="ESTIMATED" label={t('AGRONOMIC ENGINE + ESTIMATED ECONOMICS', 'వ్యవసాయ ఇంజిన్ + అంచనా ఆదాయం')} />
      </div>

      <Card title={t('Enter Farm & Soil Details', 'మీ పొలం & నేల వివరాలను నమోదు చేయండి')}>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input label={t('Location', 'ప్రాంతం')} value={form.location} onChange={(e) => set('location', e.target.value)} />
          <Input label={t('Land Area (acres)', 'భూమి విస్తీర్ణం (ఎకరాలు)')} type="number" step="0.1" value={form.areaAcres} onChange={(e) => set('areaAcres', e.target.value)} />
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Soil Type', 'నేల రకం')}</label>
            <select value={form.soilType} onChange={(e) => set('soilType', e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900">
              {['Black Cotton', 'Red Loam', 'Loamy', 'Clay', 'Alluvial', 'Sandy Loam'].map((s) => (
                <option key={s} value={s}>{trSoil(s)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Season', 'సీజన్')}</label>
            <select value={form.season} onChange={(e) => set('season', e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900">
              {['Kharif', 'Rabi', 'Zaid'].map((s) => (
                <option key={s} value={s}>{trSeason(s)}</option>
              ))}
            </select>
          </div>
          <Input label={t('Soil pH (optional)', 'నేల pH (ఐచ్ఛికం)')} type="number" step="0.1" value={form.soilPh} onChange={(e) => set('soilPh', e.target.value)} placeholder="6.6" />
          <Input label={t('Nitrogen (kg/ha)', 'నత్రజని N (kg/ha)')} type="number" value={form.nitrogen} onChange={(e) => set('nitrogen', e.target.value)} placeholder="90" />
          <Input label={t('Phosphorus (kg/ha)', 'భాస్వరం P (kg/ha)')} type="number" value={form.phosphorus} onChange={(e) => set('phosphorus', e.target.value)} placeholder="48" />
          <Input label={t('Potassium (kg/ha)', 'పొటాష్ K (kg/ha)')} type="number" value={form.potassium} onChange={(e) => set('potassium', e.target.value)} placeholder="42" />
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Water Availability', 'నీటి లభ్యత')}</label>
            <select value={form.waterAvailability} onChange={(e) => set('waterAvailability', e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900">
              <option value="LOW">{t('Low (Rainfed)', 'తక్కువ (వర్షాధారం)')}</option>
              <option value="MEDIUM">{t('Medium (Borewell / Supplemental)', 'మధ్యస్థం (బోరు)')}</option>
              <option value="HIGH">{t('High (Canal / Abundant)', 'ఎక్కువ (కాలువ / చెరువు)')}</option>
            </select>
          </div>
          <Input label={t('Irrigation Method', 'నీటిపారుదల పద్ధతి')} value={form.irrigationType} onChange={(e) => set('irrigationType', e.target.value)} />
          <Input label={t('Previous Crop', 'గత పంట')} value={form.previousCrop} onChange={(e) => set('previousCrop', e.target.value)} />
          <div className="flex items-end">
            <Button type="submit" loading={loading} className="w-full">
              <Sparkles className="mr-1.5 h-4 w-4" />
              {t('Recommend Top 3 Crops', 'ఉత్తమ 3 పంటలు సూచించండి')}
            </Button>
          </div>
        </form>
      </Card>

      {result && (
        <div className="space-y-5">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <strong>Disclaimer:</strong> {result.disclaimer}
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {result.recommendations.map((rec, idx) => (
              <Card
                key={rec.cropName}
                title={`#${idx + 1} ${trCrop(rec.cropName)}`}
                action={<span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">{rec.suitabilityScore}% {t('match', 'సరిపోతుంది')}</span>}
              >
                <div className="space-y-3 text-sm">
                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-50 p-3 text-xs dark:bg-gray-800/60">
                    <div><span className="text-gray-500">{t('Duration', 'కాలపరిమితి')}</span><p className="font-semibold">{rec.expectedDuration}</p></div>
                    <div><span className="text-gray-500">{t('Water Need', 'నీటి అవసరం')}</span><p className="font-semibold">{rec.waterRequirements}</p></div>
                    <div><span className="text-gray-500">{t('Est. Yield', 'దిగుబడి')}</span><p className="font-semibold">{rec.estimatedTotalYieldQtl} {t('qtl', 'క్విం')}</p></div>
                    <div><span className="text-gray-500">{t('Est. Cost', 'ఖర్చు')}</span><p className="font-semibold">₹{rec.estimatedProductionCostInr.toLocaleString('en-IN')}</p></div>
                    <div><span className="text-gray-500">{t('Est. Revenue', 'ఆదాయం')}</span><p className="font-semibold">₹{rec.expectedRevenueInr.toLocaleString('en-IN')}</p></div>
                    <div><span className="text-gray-500">{t('Est. Net Profit', 'నికర లాభం')}</span><p className="font-bold text-emerald-700 dark:text-emerald-400">₹{rec.estimatedNetProfitInr.toLocaleString('en-IN')}</p></div>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase text-gray-500">{t('Why recommended', 'ఎందుకు సూచించాము')}</p>
                    <ul className="space-y-1 text-xs">
                      {rec.explanation.map((ex) => (
                        <li key={ex} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{ex}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase text-gray-500">Risk factors</p>
                    <ul className="space-y-1 text-xs">
                      {rec.riskFactors.map((rf) => (
                        <li key={rf} className="flex items-start gap-1.5">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                          <span>{rf}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card title="Input Provenance & Filtered Crops">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="text-xs">
                <p className="mb-2 font-semibold uppercase text-gray-500">Input Data Status</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(result.inputProvenance).map(([k, v]) => (
                    <span
                      key={k}
                      className={`rounded-full border px-2.5 py-0.5 font-medium ${
                        v === 'MEASURED'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-amber-200 bg-amber-50 text-amber-700'
                      }`}
                    >
                      {k}: {v}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-xs">
                <p className="mb-2 font-semibold uppercase text-gray-500">Eliminated in Stage 1</p>
                {result.eliminatedCrops.length === 0 ? (
                  <p className="text-gray-500">All catalog crops passed hard agronomic constraints.</p>
                ) : (
                  <ul className="space-y-1">
                    {result.eliminatedCrops.map((el) => (
                      <li key={el.crop}><strong>{el.crop}:</strong> {el.reason}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
