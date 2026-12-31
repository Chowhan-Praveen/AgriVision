import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Globe, Leaf } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'
import { Button, Input } from '../components/ui'
import AuthBrandPanel from '../components/AuthBrandPanel'
import { INDIA_STATES } from '../data/indiaLocations'

export default function RegisterPage() {
  const { register } = useAuth()
  const { lang, setLang, t } = useLanguage()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    state: 'Telangana',
    district: 'Warangal',
    mandal: 'Warangal',
    village: 'Warangal',
    preferredLanguage: 'en',
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const selectedState = INDIA_STATES.find((s) => s.name === form.state) || INDIA_STATES[0]
  const selectedDistrict =
    selectedState.districts.find((d) => d.name === form.district) || selectedState.districts[0]
  const selectedMandal =
    selectedDistrict.mandals.find((m) => m.name === form.mandal) || selectedDistrict.mandals[0]

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }))

  const onStateChange = (stateName: string) => {
    const st = INDIA_STATES.find((s) => s.name === stateName) || INDIA_STATES[0]
    const dist = st.districts[0]
    const mand = dist.mandals[0]
    setForm((f) => ({
      ...f,
      state: st.name,
      district: dist.name,
      mandal: mand.name,
      village: mand.villages[0] || '',
    }))
  }

  const onDistrictChange = (distName: string) => {
    const dist = selectedState.districts.find((d) => d.name === distName) || selectedState.districts[0]
    const mand = dist.mandals[0]
    setForm((f) => ({
      ...f,
      district: dist.name,
      mandal: mand.name,
      village: mand.villages[0] || '',
    }))
  }

  const onMandalChange = (mandalName: string) => {
    const mand = selectedDistrict.mandals.find((m) => m.name === mandalName) || selectedDistrict.mandals[0]
    setForm((f) => ({
      ...f,
      mandal: mand.name,
      village: mand.villages[0] || '',
    }))
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.fullName.trim()) e.fullName = 'Full name is required'
    if (!form.email.includes('@')) e.email = 'Valid email required'
    if (form.phone.length < 8) e.phone = 'Valid phone required'
    if (form.password.length < 6) e.password = 'Min 6 characters'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    if (!form.state.trim()) e.state = 'State is required'
    if (!form.district.trim()) e.district = 'District is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    const composedLocation = [form.village, form.mandal, form.district, form.state]
      .filter((s) => s && s.trim())
      .join(', ')
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        location: composedLocation,
        state: form.state,
        district: form.district,
        mandal: form.mandal,
        village: form.village,
        preferredLanguage: form.preferredLanguage,
      })
      toast('Account created successfully!', 'success')
      navigate('/farmer-hub')
    } catch {
      toast('Registration failed. Email may already be in use, or backend is offline.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-[#eef5ef]">
      <AuthBrandPanel />

      <div className="flex w-full flex-col justify-center px-4 py-8 sm:px-8 lg:w-[44%] lg:px-10">
        <div className="mx-auto w-full max-w-[480px] rounded-[28px] bg-white p-6 shadow-[0_20px_60px_rgba(20,83,45,0.08)] sm:p-9">
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-base font-medium text-brand-700 hover:text-brand-800"
            >
              <ArrowLeft className="h-4 w-4" />
              {t('Back to home', 'హోమ్‌పేజీకి')}
            </Link>
            <div className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 p-0.5 text-xs font-semibold">
              <Globe className="ml-1.5 h-3.5 w-3.5 text-brand-700" />
              <button type="button" onClick={() => setLang('en')} className={`rounded-md px-2 py-1 ${lang === 'en' ? 'bg-brand-700 text-white' : 'text-brand-800'}`}>EN</button>
              <button type="button" onClick={() => setLang('te')} className={`rounded-md px-2 py-1 ${lang === 'te' ? 'bg-brand-700 text-white' : 'text-brand-800'}`}>తెలుగు</button>
            </div>
          </div>
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700">
              <Leaf className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-semibold tracking-tight">AgriVision AI</span>
          </div>

          <div className="mb-7">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900">{t('Create account', 'ఖాతా సృష్టించండి')}</h1>
            <p className="mt-2 text-base text-gray-500">{t('Fill in your details to get started', 'ప్రారంభించడానికి మీ వివరాలను నమోదు చేయండి')}</p>
          </div>

          <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label={t('Full Name', 'పూర్తి పేరు')}
                value={form.fullName}
                onChange={(e) => set('fullName', e.target.value)}
                error={errors.fullName}
                placeholder={t('Your full name', 'మీ పూర్తి పేరు')}
              />
            </div>
            <Input
              label={t('Email', 'ఇమెయిల్')}
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              error={errors.email}
              placeholder="you@farm.com"
            />
            <Input
              label={t('Phone', 'ఫోన్ నంబర్')}
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              error={errors.phone}
              placeholder="+91 98765 43210"
            />
            <Input
              label={t('Password', 'పాస్‌వర్డ్')}
              type="password"
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              error={errors.password}
            />
            <Input
              label={t('Confirm Password', 'పాస్‌వర్డ్ నిర్ధారించండి')}
              type="password"
              value={form.confirmPassword}
              onChange={(e) => set('confirmPassword', e.target.value)}
              error={errors.confirmPassword}
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">{t('State', 'రాష్ట్రం')}</label>
              <select
                value={form.state}
                onChange={(e) => onStateChange(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {INDIA_STATES.map((s) => (
                  <option key={s.name} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">{t('District', 'జిల్లా')}</label>
              <select
                value={form.district}
                onChange={(e) => onDistrictChange(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {selectedState.districts.map((d) => (
                  <option key={d.name} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">{t('Mandal / Subdistrict', 'మండలం / ఉప జిల్లా')}</label>
              <select
                value={form.mandal}
                onChange={(e) => onMandalChange(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {selectedDistrict.mandals.map((m) => (
                  <option key={m.name} value={m.name}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">{t('Village', 'గ్రామం')}</label>
              <select
                value={form.village}
                onChange={(e) => set('village', e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {selectedMandal.villages.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                {t('Preferred Language', 'ఇష్టమైన భాష')}
              </label>
              <select
                value={form.preferredLanguage}
                onChange={(e) => {
                  set('preferredLanguage', e.target.value)
                  setLang(e.target.value === 'te' ? 'te' : 'en')
                }}
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" loading={loading} className="w-full rounded-xl bg-brand-800 hover:bg-brand-900" size="lg">
                {t('Create account', 'ఖాతా సృష్టించండి')}
              </Button>
            </div>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            {t('Already have an account?', 'ఇప్పటికే ఖాతా ఉందా?')}{' '}
            <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">
              {t('Sign in', 'సైన్ ఇన్')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
