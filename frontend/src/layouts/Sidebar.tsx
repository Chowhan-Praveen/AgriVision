import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Compass,
  Bot,
  MapPinned,
  Map,
  Layers,
  Sprout,
  Sparkles,
  Activity,
  ScanSearch,
  Droplets,
  CloudSun,
  LineChart,
  TrendingUp,
  Bell,
  FileBarChart,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  X,
  Leaf,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useAlertCount } from '../hooks/useAlertCount'

const dashboardLink = { to: '/dashboard', label: 'Dashboard', labelTe: 'డాష్‌బోర్డ్', icon: LayoutDashboard }

const navGroups = [
  {
    label: 'Farm Operations',
    labelTe: 'వ్యవసాయ పనులు',
    items: [
      { to: '/farmer-hub', label: 'Farmer Guide & Plan', labelTe: 'రైతు గైడ్ & పంట ప్రణాళిక', icon: Compass },
      { to: '/farms', label: 'My Farms', labelTe: 'నా పొలాలు', icon: MapPinned },
      { to: '/fields', label: 'Fields', labelTe: 'క్షేత్రాలు', icon: Layers },
      { to: '/crop-management', label: 'Crop Management', labelTe: 'పంట నిర్వహణ', icon: Sprout },
      { to: '/field-monitoring', label: 'Field Monitoring', labelTe: 'క్షేత్ర పర్యవేక్షణ', icon: Activity },
      { to: '/irrigation', label: 'Irrigation Management', labelTe: 'నీటిపారుదల', icon: Droplets },
    ],
  },
  {
    label: 'Intelligence',
    labelTe: 'తెలివైన విశ్లేషణ',
    items: [
      { to: '/crop-mapping', label: 'Crop Mapping (GIS)', labelTe: 'పంట మ్యాపింగ్ (GIS)', icon: Map },
      { to: '/crop-recommendations', label: 'Crop Recommendation', labelTe: 'పంట సూచన', icon: Sparkles },
      { to: '/assistant', label: 'AI Assistant (EN/TE)', labelTe: 'AI సహాయకుడు (తెలుగు)', icon: Bot },
      { to: '/ai-disease-detection', label: 'AI Disease Detection', labelTe: 'తెగులు గుర్తింపు', icon: ScanSearch },
      { to: '/crop-predictions', label: 'Yield Predictions', labelTe: 'దిగుబడి అంచనా', icon: LineChart },
      { to: '/weather', label: 'Weather & Forecast', labelTe: 'వాతావరణం', icon: CloudSun },
      { to: '/market-prices', label: 'Market Prices', labelTe: 'మార్కెట్ ధరలు', icon: TrendingUp },
    ],
  },
  {
    label: 'Workspace',
    labelTe: 'ఇతర వివరాలు',
    items: [
      { to: '/alerts', label: 'Alerts & Notifications', labelTe: 'హెచ్చరికలు', icon: Bell, badge: true },
      { to: '/reports', label: 'Reports', labelTe: 'నివేదికలు', icon: FileBarChart },
      { to: '/messages', label: 'Messages', labelTe: 'సందేశాలు', icon: MessageSquare },
      { to: '/community', label: 'Community', labelTe: 'రైతు సంఘం', icon: Users },
    ],
  },
  {
    label: 'System',
    labelTe: 'సెట్టింగ్‌లు',
    items: [{ to: '/settings', label: 'Settings', labelTe: 'సెట్టింగ్‌లు', icon: Settings }],
  },
]

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuth()
  const { lang, setLang, isTelugu, t } = useLanguage()
  const navigate = useNavigate()
  const alertCount = useAlertCount()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const displayName = (() => {
    const parts = user?.fullName?.trim().split(/\s+/) || []
    if (parts.length >= 2) return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`
    return parts[0] || 'Farmer'
  })()

  const DashboardIcon = dashboardLink.icon

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-gray-900/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/5 bg-sidebar text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 shadow-sm">
              <Leaf className="h-[18px] w-[18px] text-white" />
            </div>
            <div>
              <p className="text-[15px] font-semibold tracking-tight">AgriVision AI</p>
              <p className="text-[11px] font-medium text-white/45">Crop &amp; Market Intelligence</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 lg:hidden"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-3 pb-4">
          <div>
            <NavLink
              to={dashboardLink.to}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-sidebar-active text-white shadow-sm'
                    : 'text-white/65 hover:bg-sidebar-hover hover:text-white'
                }`
              }
            >
              <DashboardIcon className="h-[17px] w-[17px] shrink-0 opacity-90" strokeWidth={1.75} />
              <span className="flex-1">{isTelugu ? dashboardLink.labelTe : dashboardLink.label}</span>
            </NavLink>
          </div>
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="section-label mb-2 px-3">{isTelugu ? group.labelTe : group.label}</p>
              <div className="space-y-0.5">
                {group.items.map(({ to, label, labelTe, icon: Icon, badge }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-sidebar-active text-white shadow-sm'
                          : 'text-white/65 hover:bg-sidebar-hover hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-[17px] w-[17px] shrink-0 opacity-90" strokeWidth={1.75} />
                    <span className="flex-1">{isTelugu ? labelTe : label}</span>
                    {badge && alertCount > 0 && (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold">
                        {alertCount > 9 ? '9+' : alertCount}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/8 p-4">
          <div className="mb-3 rounded-lg bg-white/5 p-1 ring-1 ring-white/10">
            <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wide text-white/45">
              {t('Language / భాష', 'భాష / Language')}
            </p>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md py-1.5 text-xs font-semibold transition ${
                  lang === 'en' ? 'bg-brand-600 text-white shadow-sm' : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('te')}
                className={`rounded-md py-1.5 text-xs font-semibold transition ${
                  lang === 'te' ? 'bg-brand-600 text-white shadow-sm' : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`}
              >
                తెలుగు
              </button>
            </div>
          </div>
          <div className="mb-3 flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5 ring-1 ring-white/5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
              {(user?.fullName || 'F').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{displayName}</p>
              <p className="truncate text-[11px] text-white/45">{t('Farmer', 'రైతు')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white/70 transition hover:bg-red-500/15 hover:text-red-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t('Log Out', 'లాగ్ అవుట్')}
          </button>
        </div>
      </aside>
    </>
  )
}
