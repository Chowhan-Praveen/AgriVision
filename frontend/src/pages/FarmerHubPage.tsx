import { useEffect, useState } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  MapPin,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  Sprout,
  TrendingUp,
} from 'lucide-react'
import { Button, Card, Input, PageHeader } from '../components/ui'
import { DataSourceBadge } from '../components/DataSourceBadge'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'
import { api } from '../services/api'
import {
  CROP_COLOR_MAP,
  DISTRICT_PRICE_BASE_QTL,
  INDIA_STATES,
  SOIL_TYPES,
  TELANGANA_DISTRICTS,
  getDiseaseSolutions,
  type DistrictData,
} from '../data/indiaLocations'

interface RecommendedCrop {
  cropName: string
  localNameTe: string
  suitabilityScore: number
  waterRequirements: string
  expectedDuration: string
  estimatedTotalYieldQtl: number
  estimatedProductionCostInr: number
  expectedRevenueInr: number
  estimatedNetProfitInr: number
  explanation: string[]
  riskFactors: string[]
}

interface MarketRow {
  marketId: string
  marketName: string
  district: string
  roadDistanceKm: number
  distanceSource: string
  modalPricePerQtl: number
  grossRevenueInr: number
  totalExpenseInr: number
  netReturnInr: number
}

interface DiseaseRiskItem {
  disease: string
  riskLevel: string
  riskScore: number
  triggers: string[]
  preventiveActions: string[]
}

function FlyTo({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, 8)
  }, [center, map])
  return null
}

export default function FarmerHubPage() {
  const { user } = useAuth()
  const { t, cropName: trCrop, soilName: trSoil } = useLanguage()
  const { toast } = useToast()

  const initialState = INDIA_STATES.find((s) => s.name === user?.state) || INDIA_STATES[0]
  const initialDist =
    initialState.districts.find((d) => d.name.toLowerCase() === (user?.district || '').toLowerCase()) ||
    initialState.districts.find((d) => d.name === 'Warangal') ||
    initialState.districts[0]
  const initialMandal =
    initialDist.mandals.find((m) => m.name.toLowerCase() === (user?.mandal || '').toLowerCase()) ||
    initialDist.mandals[0]

  const [stateName, setStateName] = useState(initialState.name)
  const [districtName, setDistrictName] = useState(initialDist.name)
  const [mandalName, setMandalName] = useState(initialMandal.name)
  const [villageName, setVillageName] = useState(user?.village || initialMandal.villages[0] || '')
  const [soilType, setSoilType] = useState(initialDist.soilTypes[0] || 'Black Cotton')
  const [acres, setAcres] = useState('4')
  const [season, setSeason] = useState('Kharif')
  const [waterAvailability, setWaterAvailability] = useState('MEDIUM')

  const [inspectDistrict, setInspectDistrict] = useState<DistrictData>(initialDist)
  const [loading, setLoading] = useState(false)
  const [recommendations, setRecommendations] = useState<RecommendedCrop[]>([])
  const [selectedCrop, setSelectedCrop] = useState<string>(initialDist.dominantCrops[0] || 'Paddy')
  const [marketRows, setMarketRows] = useState<MarketRow[]>([])
  const [diseaseRisks, setDiseaseRisks] = useState<DiseaseRiskItem[]>([])
  const [planReady, setPlanReady] = useState(false)
  const [dataMode, setDataMode] = useState<'API' | 'LOCAL'>('API')

  const selectedState = INDIA_STATES.find((s) => s.name === stateName) || INDIA_STATES[0]
  const selectedDistrict =
    selectedState.districts.find((d) => d.name === districtName) || selectedState.districts[0]
  const selectedMandal =
    selectedDistrict.mandals.find((m) => m.name === mandalName) || selectedDistrict.mandals[0]

  const handleStateChange = (name: string) => {
    const st = INDIA_STATES.find((s) => s.name === name) || INDIA_STATES[0]
    const dist = st.districts[0]
    const mand = dist.mandals[0]
    setStateName(st.name)
    setDistrictName(dist.name)
    setMandalName(mand.name)
    setVillageName(mand.villages[0] || '')
    setSoilType(dist.soilTypes[0] || 'Black Cotton')
    setInspectDistrict(dist)
  }

  const handleDistrictChange = (name: string) => {
    const dist = selectedState.districts.find((d) => d.name === name) || selectedState.districts[0]
    const mand = dist.mandals[0]
    setDistrictName(dist.name)
    setMandalName(mand.name)
    setVillageName(mand.villages[0] || '')
    setSoilType(dist.soilTypes[0] || 'Black Cotton')
    setInspectDistrict(dist)
  }

  const handleMandalChange = (name: string) => {
    const mand = selectedDistrict.mandals.find((m) => m.name === name) || selectedDistrict.mandals[0]
    setMandalName(mand.name)
    setVillageName(mand.villages[0] || '')
  }

  const loadMarketAndDiseaseForCrop = async (cropName: string, qtyQtl: number, dist: DistrictData) => {
    const cleanCrop = cropName.split('(')[0].trim()
    try {
      const [mktRes, riskRes] = await Promise.all([
        api.post('/markets/compare', {
          crop: cleanCrop,
          quantityQtl: Math.max(5, qtyQtl),
          originLat: dist.lat,
          originLon: dist.lon,
          costPerKm: 28,
          loadingOtherCost: 1500,
          maxDistanceKm: 300,
        }),
        api.post('/disease-risk', {
          crop: cleanCrop,
          growthStage: 'Vegetative',
          temperatureC: 28,
          humidityPct: 78,
          rainfallMm: 6,
        }),
      ])
      const mData = mktRes.data as { comparisons?: MarketRow[] }
      const rData = riskRes.data as { risks?: DiseaseRiskItem[] }
      setMarketRows(mData?.comparisons || [])
      setDiseaseRisks(rData?.risks || [])
    } catch {
      // Clear notice: backend offline fallback for mandi comparison
      const basePrice = DISTRICT_PRICE_BASE_QTL[cleanCrop] || 2320
      setMarketRows(
        TELANGANA_DISTRICTS.slice(0, 8).map((d, i) => {
          const modal = Math.round(basePrice * (0.96 + (i % 5) * 0.025))
          const estKm = Math.round(25 + i * 28)
          const gross = Math.round(modal * Math.max(5, qtyQtl))
          const exp = Math.round(estKm * 28 + 1500)
          return {
            marketId: d.name.toLowerCase(),
            marketName: `${d.name} APMC Yard`,
            district: d.name,
            roadDistanceKm: estKm,
            distanceSource: 'ESTIMATED_LOCAL_PREVIEW',
            modalPricePerQtl: modal,
            grossRevenueInr: gross,
            totalExpenseInr: exp,
            netReturnInr: gross - exp,
          }
        }).sort((a, b) => b.netReturnInr - a.netReturnInr)
      )
      setDiseaseRisks([])
    }
  }

  const generatePlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setLoading(true)
    const areaNum = Math.max(0.5, Number(acres) || 1)
    const locLabel = [villageName, mandalName, districtName, stateName].filter(Boolean).join(', ')

    try {
      const recRes = await api.post('/recommendations/crops', {
        location: locLabel,
        areaAcres: areaNum,
        soilType,
        waterAvailability,
        season,
      })
      const rPayload = recRes.data as { recommendations?: RecommendedCrop[] }
      const top = rPayload?.recommendations || []
      setRecommendations(top)
      setDataMode('API')
      const topCrop = top[0]?.cropName || selectedDistrict.dominantCrops[0] || 'Paddy'
      setSelectedCrop(topCrop)
      const qty = top[0]?.estimatedTotalYieldQtl || areaNum * 15
      await loadMarketAndDiseaseForCrop(topCrop, qty, selectedDistrict)
      setPlanReady(true)
      toast(`Generated crop plan for ${villageName || districtName}`, 'success')
    } catch {
      // Local fallback so the farmer UI stays usable even before backend starts
      setDataMode('LOCAL')
      const fallbackCrops: RecommendedCrop[] = selectedDistrict.dominantCrops.slice(0, 3).map((c, idx) => {
        const ypa = c === 'Paddy' ? 22 : c === 'Cotton' ? 8.5 : c === 'Chili' ? 18 : 20
        const totalQtl = Math.round(ypa * areaNum * 10) / 10
        const price = DISTRICT_PRICE_BASE_QTL[c] || 2300
        const cost = Math.round(areaNum * (c === 'Chili' ? 50000 : c === 'Cotton' ? 27000 : 22000))
        const rev = Math.round(totalQtl * price)
        return {
          cropName: c,
          localNameTe: '',
          suitabilityScore: 92 - idx * 6,
          waterRequirements: c === 'Paddy' ? '1100–1400 mm' : '500–800 mm',
          expectedDuration: '110–160 days',
          estimatedTotalYieldQtl: totalQtl,
          estimatedProductionCostInr: cost,
          expectedRevenueInr: rev,
          estimatedNetProfitInr: rev - cost,
          explanation: [
            `Commonly grown in ${districtName} (${mandalName} mandal)`,
            `Compatible with ${soilType} soil`,
          ],
          riskFactors: ['Start the backend API on port 8080 for full live soil/weather scoring'],
        }
      })
      setRecommendations(fallbackCrops)
      setSelectedCrop(fallbackCrops[0].cropName)
      await loadMarketAndDiseaseForCrop(fallbackCrops[0].cropName, fallbackCrops[0].estimatedTotalYieldQtl, selectedDistrict)
      setPlanReady(true)
      toast('Showing local district preview (start backend for live AI & OSRM)', 'info')
    } finally {
      setLoading(false)
    }
  }

  const solutions = getDiseaseSolutions(selectedCrop)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          title={t('Farmer Guide & Complete Crop Plan', 'రైతు గైడ్ & పూర్తి పంట ప్రణాళిక')}
          subtitle={t(
            'Select your State, District, Mandal, Village, Soil Type & Acres → get crop recommendations, crop mapping, market prices across districts, and disease solutions',
            'మీ రాష్ట్రం, జిల్లా, మండలం, గ్రామం, నేల రకం & ఎకరాలు ఎంచుకోండి → పంట సూచనలు, పంట మ్యాపింగ్, మార్కెట్ ధరలు మరియు తెగులు నివారణ వివరాలు పొందండి'
          )}
        />
        <DataSourceBadge
          source={dataMode === 'API' ? 'MODEL_INFERENCE' : 'DEMO'}
          label={dataMode === 'API' ? t('CONNECTED TO LIVE STACK', 'లైవ్ డేటా కనెక్ట్ అయింది') : t('LOCAL PREVIEW', 'లోకల్ ప్రివ్యూ')}
        />
      </div>

      {/* Step 1: Farmer Location & Land Details */}
      <Card title={t('Step 1 — Enter Your Farm Location, Soil & Land Area', 'దశ 1 — మీ పొలం ప్రాంతం, నేల రకం & ఎకరాలు ఎంచుకోండి')}>
        <form onSubmit={generatePlan} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('State', 'రాష్ట్రం')}</label>
            <select
              value={stateName}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {INDIA_STATES.map((s) => (
                <option key={s.name} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">
              {t(`District (${selectedState.districts.length} available)`, `జిల్లా (${selectedState.districts.length} జిల్లాలు)`)}
            </label>
            <select
              value={districtName}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {selectedState.districts.map((d) => (
                <option key={d.name} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">
              {t('Mandal / Subdistrict', 'మండలం / ఉప జిల్లా')}
            </label>
            <select
              value={mandalName}
              onChange={(e) => handleMandalChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {selectedDistrict.mandals.map((m) => (
                <option key={m.name} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Village', 'గ్రామం')}</label>
            <select
              value={villageName}
              onChange={(e) => setVillageName(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {selectedMandal.villages.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Soil Type', 'నేల రకం')}</label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {SOIL_TYPES.map((st) => (
                <option key={st} value={st}>{trSoil(st)}</option>
              ))}
            </select>
          </div>
          <Input
            label={t('Land Area (Acres)', 'భూమి విస్తీర్ణం (ఎకరాలు)')}
            type="number"
            min="0.1"
            step="0.1"
            value={acres}
            onChange={(e) => setAcres(e.target.value)}
          />
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Season', 'సీజన్')}</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              <option value="Kharif">{t('Kharif (Jun–Nov)', 'ఖరీఫ్ (జూన్–నవంబర్)')}</option>
              <option value="Rabi">{t('Rabi (Nov–Apr)', 'రబీ (నవంబర్–ఏప్రిల్)')}</option>
              <option value="Zaid">{t('Zaid (Mar–Jun)', 'జాయద్ (మార్చి–జూన్)')}</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{t('Water Availability', 'నీటి లభ్యత')}</label>
            <select
              value={waterAvailability}
              onChange={(e) => setWaterAvailability(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              <option value="LOW">{t('Low (Rainfed)', 'తక్కువ (వర్షాధారం)')}</option>
              <option value="MEDIUM">{t('Medium (Borewell)', 'మధ్యస్థం (బోరు)')}</option>
              <option value="HIGH">{t('High (Canal / Tank)', 'ఎక్కువ (కాలువ / చెరువు)')}</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-gray-500">
              <MapPin className="mr-1 inline h-3.5 w-3.5 text-brand-600" />
              {t('Selected:', 'ఎంచుకున్నది:')} <strong>{villageName}, {mandalName}, {districtName}, {stateName}</strong> · {acres} {t('acres', 'ఎకరాలు')} · {trSoil(soilType)}
            </p>
            <Button type="submit" loading={loading} size="lg">
              <Sparkles className="mr-1.5 h-4 w-4" />
              {t('Get Crop Plan, Map & Market Prices', 'పంట ప్రణాళిక, మ్యాప్ & మార్కెట్ ధరలు చూడండి')}
            </Button>
          </div>
        </form>
      </Card>

      {/* Step 2: Recommended Crops */}
      {planReady && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
              <Sprout className="h-5 w-5 text-emerald-600" />
              {t('Step 2 — Recommended Crops for Your Farm', 'దశ 2 — మీ పొలానికి సూచించిన పంటలు')}
            </h2>
            <span className="text-xs text-gray-500">
              {t('Click any crop to inspect prices & disease solutions', 'ధరలు & తెగులు నివారణ చూడడానికి పంటపై క్లిక్ చేయండి')}
            </span>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {recommendations.map((rec, idx) => {
              const active = selectedCrop === rec.cropName
              return (
                <button
                  key={rec.cropName}
                  type="button"
                  onClick={() => {
                    setSelectedCrop(rec.cropName)
                    loadMarketAndDiseaseForCrop(rec.cropName, rec.estimatedTotalYieldQtl, selectedDistrict)
                  }}
                  className={`rounded-2xl border p-5 text-left transition ${
                    active
                      ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/30 dark:bg-emerald-950/30'
                      : 'border-gray-200 bg-white hover:border-emerald-300 dark:border-gray-800 dark:bg-gray-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-emerald-700">
                      #{idx + 1} {t('Recommended', 'సూచన')}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      {rec.suitabilityScore}% {t('match', 'సరిపోతుంది')}
                    </span>
                  </div>
                  <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                    {trCrop(rec.cropName)}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-gray-500">{t('Est. Yield:', 'దిగుబడి:')}</span> <strong>{rec.estimatedTotalYieldQtl} {t('qtl', 'క్విం')}</strong></div>
                    <div><span className="text-gray-500">{t('Water:', 'నీరు:')}</span> <strong>{rec.waterRequirements}</strong></div>
                    <div><span className="text-gray-500">{t('Est. Cost:', 'ఖర్చు:')}</span> <strong>₹{rec.estimatedProductionCostInr.toLocaleString('en-IN')}</strong></div>
                    <div><span className="text-gray-500">{t('Est. Profit:', 'లాభం:')}</span> <strong className="text-emerald-700">₹{rec.estimatedNetProfitInr.toLocaleString('en-IN')}</strong></div>
                  </div>
                  <ul className="mt-3 space-y-1 text-[11px] text-gray-600 dark:text-gray-300">
                    {rec.explanation.slice(0, 2).map((ex) => (
                      <li key={ex} className="flex items-start gap-1">
                        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                        <span>{ex}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Step 3: Crop Mapping Across Farmer's District & All 33 Telangana Districts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          title={t('Crop Mapping — All 33 Telangana Districts (Click any district)', 'పంట మ్యాపింగ్ — తెలంగాణ 33 జిల్లాలు (జిల్లాపై క్లిక్ చేయండి)')}
          action={<DataSourceBadge source="DEMO" label={t('REGIONAL MAP', 'ప్రాంతీయ మ్యాప్')} />}
          className="lg:col-span-2"
        >
          <div className="overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800">
            <MapContainer
              center={[inspectDistrict.lat, inspectDistrict.lon]}
              zoom={7}
              scrollWheelZoom={false}
              className="h-[380px] w-full z-0"
            >
              <FlyTo center={[inspectDistrict.lat, inspectDistrict.lon]} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {TELANGANA_DISTRICTS.map((d) => {
                const topCrop = d.dominantCrops[0]
                const color = CROP_COLOR_MAP[topCrop] || '#16a34a'
                const isSelected = d.name === selectedDistrict.name
                return (
                  <CircleMarker
                    key={d.name}
                    center={[d.lat, d.lon]}
                    radius={isSelected ? 13 : 8}
                    pathOptions={{
                      color: isSelected ? '#111827' : color,
                      weight: isSelected ? 3 : 1.5,
                      fillColor: color,
                      fillOpacity: 0.78,
                    }}
                    eventHandlers={{
                      click: () => setInspectDistrict(d),
                    }}
                  >
                    <Popup>
                      <div className="text-xs leading-relaxed">
                        <strong>{d.name} District</strong><br />
                        Main crops: {d.dominantCrops.join(', ')}<br />
                        Soils: {d.soilTypes.join(', ')}<br />
                        Mandals listed: {d.mandals.map((m) => m.name).join(', ')}
                      </div>
                    </Popup>
                  </CircleMarker>
                )
              })}
            </MapContainer>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-[11px]">
            {Object.entries(CROP_COLOR_MAP).slice(0, 8).map(([crop, color]) => (
              <span key={crop} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                {crop}
              </span>
            ))}
          </div>
        </Card>

        <Card title={t(`District Details — ${inspectDistrict.name}`, `జిల్లా వివరాలు — ${inspectDistrict.name}`)}>
          <div className="space-y-3 text-xs">
            <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950/40">
              <p className="font-semibold text-emerald-800 dark:text-emerald-300">{t('Dominant Crops Grown', 'ప్రధానంగా పండించే పంటలు')}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {inspectDistrict.dominantCrops.map((c) => (
                  <span key={c} className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-gray-800 shadow-sm">
                    {trCrop(c)}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1 font-semibold text-gray-600 dark:text-gray-300">{t('Common Soil Types', 'సాధారణ నేల రకాలు')}</p>
              <p>{inspectDistrict.soilTypes.map(trSoil).join(', ')}</p>
            </div>
            <div>
              <p className="mb-1.5 font-semibold text-gray-600 dark:text-gray-300">
                {t(`Mandals / Subdistricts & Villages (${inspectDistrict.mandals.length})`, `మండలాలు & గ్రామాలు (${inspectDistrict.mandals.length})`)}
              </p>
              <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                {inspectDistrict.mandals.map((m) => (
                  <div key={m.name} className="rounded-lg border border-gray-100 p-2 dark:border-gray-800">
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-[11px] text-gray-500">{t('Villages:', 'గ్రామాలు:')} {m.villages.join(', ')}</p>
                  </div>
                ))}
              </div>
            </div>
            <Link to="/crop-mapping" className="block">
              <Button variant="outline" className="w-full" size="sm">
                {t('Open 5-Year Historical Crop Mapping', '5 ఏళ్ల పంట చరిత్ర మ్యాపింగ్ చూడండి')}
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* Step 4: Market Prices Across Districts */}
      {planReady && marketRows.length > 0 && (
        <Card
          title={t(`Step 3 — Market Prices Across Districts for ${selectedCrop}`, `దశ 3 — ${trCrop(selectedCrop)} కు జిల్లాల వారీగా మార్కెట్ ధరలు`)}
          action={<DataSourceBadge source="DEMO" label={t('TRANSPORT-AWARE NET RETURN', 'రవాణా ఖర్చు పోగా నికర లాభం')} />}
        >
          {marketRows[0] && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2.5">
                <Award className="h-6 w-6 text-emerald-700" />
                <div>
                  <p className="text-[11px] font-bold uppercase text-emerald-700">
                    {t('Best Practical Mandi (Highest Net Profit)', 'ఉత్తమ మార్కెట్ (అత్యధిక నికర లాభం)')}
                  </p>
                  <p className="font-bold text-gray-900 dark:text-white">
                    {marketRows[0].marketName} ({marketRows[0].district}) — {marketRows[0].roadDistanceKm} km
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">{t('Net Return after Transport', 'రవాణా ఖర్చు పోగా నికర ఆదాయం')}</p>
                <p className="text-xl font-extrabold text-emerald-700">₹{marketRows[0].netReturnInr.toLocaleString('en-IN')}</p>
              </div>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gray-200 text-gray-500">
                <tr>
                  <th className="py-2 pr-3">{t('Rank', 'ర్యాంక్')}</th>
                  <th className="py-2 pr-3">{t('District / Mandi', 'జిల్లా / మార్కెట్')}</th>
                  <th className="py-2 pr-3">{t('Distance', 'దూరం')}</th>
                  <th className="py-2 pr-3">{t('Modal Price (₹/qtl)', 'ధర (₹/క్వింటాల్)')}</th>
                  <th className="py-2 pr-3">{t('Gross Revenue', 'మొత్తం ఆదాయం')}</th>
                  <th className="py-2 pr-3">{t('Transport & Fees', 'రవాణా ఖర్చు')}</th>
                  <th className="py-2 font-semibold">{t('Net Return', 'నికర లాభం')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {marketRows.map((row, idx) => (
                  <tr key={row.marketId} className={idx === 0 ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''}>
                    <td className="py-2 pr-3 font-bold">#{idx + 1}</td>
                    <td className="py-2 pr-3">
                      <strong>{row.marketName}</strong>
                      <div className="text-[10px] text-gray-500">{row.district}</div>
                    </td>
                    <td className="py-2 pr-3">{row.roadDistanceKm} km</td>
                    <td className="py-2 pr-3">₹{row.modalPricePerQtl.toLocaleString('en-IN')}</td>
                    <td className="py-2 pr-3">₹{row.grossRevenueInr.toLocaleString('en-IN')}</td>
                    <td className="py-2 pr-3 text-red-600">-₹{row.totalExpenseInr.toLocaleString('en-IN')}</td>
                    <td className="py-2 font-bold text-emerald-700">₹{row.netReturnInr.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex justify-end">
            <Link to="/market-prices">
              <Button variant="outline" size="sm">
                <TrendingUp className="mr-1.5 h-3.5 w-3.5" />
                Open Full Transport Calculator
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Step 5: Disease Prediction & Solutions */}
      <Card
        title={t(`Step 4 — Disease Prediction & Solutions for ${selectedCrop}`, `దశ 4 — ${trCrop(selectedCrop)} తెగులు అంచనా & నివారణ`)}
        action={
          <Link to="/ai-disease-detection">
            <Button variant="outline" size="sm">
              <ScanSearch className="mr-1.5 h-3.5 w-3.5" />
              {t('Scan Leaf Photo', 'ఆకు ఫోటో స్కాన్')}
            </Button>
          </Link>
        }
      >
        <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mr-1.5 inline h-3.5 w-3.5" />
          <strong>{t('Advisory:', 'సూచన:')}</strong>{' '}
          {t(
            'Weather-based risks are estimates, not confirmed diagnoses. Confirm symptoms with your Mandal Agricultural Officer before applying chemicals.',
            'వాతావరణ ఆధారిత తెగులు అంచనాలు మాత్రమే. మందులు పిచికారీ చేసే ముందు మీ మండల వ్యవసాయ అధికారిని సంప్రదించండి.'
          )}
        </div>

        {diseaseRisks.length > 0 && (
          <div className="mb-4 grid gap-3 md:grid-cols-2">
            {diseaseRisks.map((dr) => (
              <div key={dr.disease} className="rounded-xl border border-red-100 bg-red-50/50 p-3 text-xs dark:border-red-900/50 dark:bg-red-950/20">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-red-900 dark:text-red-300">
                    <ShieldAlert className="mr-1 inline h-3.5 w-3.5" />
                    {dr.disease}
                  </span>
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                    {dr.riskLevel} ({dr.riskScore}%)
                  </span>
                </div>
                <p className="mt-1 text-gray-600 dark:text-gray-300">Triggers: {dr.triggers.join(' · ')}</p>
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {solutions.map((sol) => (
            <div key={sol.name} className="rounded-xl border border-gray-100 p-4 text-xs dark:border-gray-800">
              <p className="text-sm font-bold text-gray-900 dark:text-white">{sol.name}</p>
              <p className="mt-2"><strong className="text-gray-700 dark:text-gray-300">Symptoms:</strong> {sol.symptoms}</p>
              <p className="mt-1.5"><strong className="text-emerald-700 dark:text-emerald-400">Solution:</strong> {sol.solution}</p>
              <p className="mt-1.5"><strong className="text-sky-700 dark:text-sky-400">Prevention:</strong> {sol.prevention}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
