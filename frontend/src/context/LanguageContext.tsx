import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type AppLanguage = 'en' | 'te'

interface LanguageContextValue {
  lang: AppLanguage
  setLang: (lang: AppLanguage) => void
  toggleLang: () => void
  isTelugu: boolean
  t: (en: string, te: string) => string
  cropName: (name: string) => string
  soilName: (name: string) => string
  seasonName: (name: string) => string
}

const CROP_TE: Record<string, string> = {
  paddy: 'వరి (Paddy)',
  rice: 'వరి (Rice)',
  cotton: 'పత్తి (Cotton)',
  maize: 'మొక్కజొన్న (Maize)',
  chili: 'మిరప (Chili)',
  chilli: 'మిరప (Chili)',
  'red gram': 'కంది (Red Gram)',
  groundnut: 'వేరుశనగ (Groundnut)',
  soybean: 'సోయాబీన్ (Soybean)',
  turmeric: 'పసుపు (Turmeric)',
  tomato: 'టమాటా (Tomato)',
  vegetables: 'కూరగాయలు (Vegetables)',
  flowers: 'పూలు (Flowers)',
  onion: 'ఉల్లిపాయ (Onion)',
  orange: 'నారింజ (Orange)',
}

const SOIL_TE: Record<string, string> = {
  'black cotton': 'నల్ల రేగడి నేల (Black Cotton)',
  'red loam': 'ఎర్ర నేల (Red Loam)',
  loamy: 'లోమీ నేల (Loamy)',
  clay: 'బంకమట్టి నేల (Clay)',
  alluvial: 'ఒండ్రు నేల (Alluvial)',
  'sandy loam': 'ఇసుక లోమీ నేల (Sandy Loam)',
}

const SEASON_TE: Record<string, string> = {
  kharif: 'ఖరీఫ్ (జూన్–నవంబర్)',
  rabi: 'రబీ (నవంబర్–ఏప్రిల్)',
  zaid: 'జాయద్ (మార్చి–జూన్)',
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem('agrivision_lang')
    if (saved === 'te' || saved === 'en') return saved
    try {
      const userRaw = localStorage.getItem('agrisense_user')
      if (userRaw) {
        const u = JSON.parse(userRaw) as { preferredLanguage?: string }
        if (u?.preferredLanguage === 'te') return 'te'
      }
    } catch {
      // ignore parse failure
    }
    return 'en'
  })

  useEffect(() => {
    document.documentElement.lang = lang === 'te' ? 'te' : 'en'
  }, [lang])

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next)
    localStorage.setItem('agrivision_lang', next)
  }, [])

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'en' ? 'te' : 'en'
      localStorage.setItem('agrivision_lang', next)
      return next
    })
  }, [])

  const t = useCallback((en: string, te: string) => (lang === 'te' ? te : en), [lang])

  const cropName = useCallback(
    (name: string) => {
      if (lang !== 'te') return name
      const clean = name.split('(')[0].trim().toLowerCase()
      return CROP_TE[clean] || name
    },
    [lang]
  )

  const soilName = useCallback(
    (name: string) => {
      if (lang !== 'te') return name
      return SOIL_TE[name.trim().toLowerCase()] || name
    },
    [lang]
  )

  const seasonName = useCallback(
    (name: string) => {
      if (lang !== 'te') return name
      return SEASON_TE[name.trim().toLowerCase()] || name
    },
    [lang]
  )

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang,
      isTelugu: lang === 'te',
      t,
      cropName,
      soilName,
      seasonName,
    }),
    [lang, setLang, toggleLang, t, cropName, soilName, seasonName]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
