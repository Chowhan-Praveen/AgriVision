import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronDown, Languages, Layers, MapPinned, Menu, Plus, Search, Sprout } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { Button } from '../components/ui'
import { useAlertCount } from '../hooks/useAlertCount'

interface HeaderProps {
  onMenuClick: () => void
  title?: string
  subtitle?: string
}

function getGreeting(isTelugu: boolean) {
  const hour = new Date().getHours()
  if (hour < 12) return isTelugu ? 'శుభోదయం' : 'Good morning'
  if (hour < 17) return isTelugu ? 'శుభ మధ్యాహ్నం' : 'Good afternoon'
  return isTelugu ? 'శుభ సాయంత్రం' : 'Good evening'
}

const addNewOptions = [
  { label: 'New Farm', labelTe: 'కొత్త పొలం', icon: MapPinned, to: '/farms', state: { openCreate: true } },
  { label: 'New Field', labelTe: 'కొత్త క్షేత్రం', icon: Layers, to: '/fields', state: { openCreate: true } },
  { label: 'New Crop', labelTe: 'కొత్త పంట', icon: Sprout, to: '/crop-management', state: { openCreate: true } },
] as const

export default function Header({ onMenuClick, title, subtitle }: HeaderProps) {
  const { user } = useAuth()
  const { lang, setLang, isTelugu, t } = useLanguage()
  const navigate = useNavigate()
  const alertCount = useAlertCount()
  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const addMenuRef = useRef<HTMLDivElement>(null)
  const firstName = user?.fullName?.split(' ')[0] || 'Farmer'

  useEffect(() => {
    if (!addMenuOpen) return
    const handleClick = (e: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setAddMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [addMenuOpen])

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200/80 bg-white/90 backdrop-blur-lg">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight text-gray-900 sm:text-xl">
              {title || (
                <>
                  {getGreeting(isTelugu)}, {firstName}!{' '}
                  <span className="hidden font-normal text-gray-500 sm:inline">
                    {subtitle || t("Here's what's happening on your farms today.", 'ఈ రోజు మీ పొలాల తాజా వివరాలు ఇక్కడ ఉన్నాయి.')}
                  </span>
                </>
              )}
            </h1>
            {!title && (
              <p className="mt-0.5 truncate text-sm text-gray-500 sm:hidden">
                {subtitle || t("Here's what's happening on your farms today.", 'ఈ రోజు మీ పొలాల తాజా వివరాలు.')}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Global Language Toggle: English / తెలుగు */}
          <div
            className="inline-flex items-center overflow-hidden rounded-lg border border-brand-200 bg-brand-50/70 p-0.5"
            role="group"
            aria-label="Language selector"
          >
            <Languages className="ml-1.5 mr-1 hidden h-3.5 w-3.5 text-brand-700 sm:inline" />
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                lang === 'en' ? 'bg-brand-700 text-white shadow-sm' : 'text-brand-800 hover:bg-white/70'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('te')}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                lang === 'te' ? 'bg-brand-700 text-white shadow-sm' : 'text-brand-800 hover:bg-white/70'
              }`}
            >
              తెలుగు
            </button>
          </div>

          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder={t('Search farms, fields, crops...', 'పొలాలు, పంటలు వెతకండి...')}
              className="input-pro w-56 rounded-lg py-2 pl-9 pr-3 text-sm lg:w-64"
            />
          </div>
          <button
            type="button"
            onClick={() => navigate('/alerts')}
            className="relative rounded-lg border border-gray-200 bg-white p-2 text-gray-500 transition hover:border-gray-300 hover:bg-gray-50"
            aria-label="Alerts"
          >
            <Bell className="h-4 w-4" />
            {alertCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-0.5 text-[10px] font-bold text-white ring-2 ring-white">
                {alertCount > 9 ? '9+' : alertCount}
              </span>
            )}
          </button>
          <div className="relative hidden sm:block" ref={addMenuRef}>
            <Button onClick={() => setAddMenuOpen((o) => !o)}>
              <Plus className="h-4 w-4" />
              {t('Add New', 'కొత్తది')}
              <ChevronDown className={`h-3.5 w-3.5 opacity-70 transition ${addMenuOpen ? 'rotate-180' : ''}`} />
            </Button>
            {addMenuOpen && (
              <div className="absolute right-0 top-full z-50 mt-1.5 w-48 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                {addNewOptions.map(({ label, labelTe, icon: Icon, to, state }) => (
                  <button
                    key={label}
                    type="button"
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-50"
                    onClick={() => {
                      setAddMenuOpen(false)
                      navigate(to, { state })
                    }}
                  >
                    <Icon className="h-4 w-4 text-gray-400" />
                    {isTelugu ? labelTe : label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
