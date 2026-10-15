import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User, Phone, Mail, MapPin, Home, Hash,
  Save, Loader2, CheckCircle2, AlertCircle,
  Lock, CreditCard, Calendar, Building2, Map, ShieldCheck,
  Droplets, Wifi
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ConsumerProfileData {
  name: string
  email: string
  address: string
  alt_mobile: string
  mobile_no: string
  consumer_id: string
  connection_type: string
  status: string
  zone: string
  ward_no: string
  area: string
  district: string
  sub_division: string
  ulb: string
  holding_no: string
  application_no: string
  date_of_connection: string
}

// ─── Mock ─────────────────────────────────────────────────────────────────────

const MOCK_PROFILE: ConsumerProfileData = {
  name: 'Rajesh Kumar Das',
  email: 'rajesh.das@example.com',
  address: '12, Indira Nagar, Agartala',
  alt_mobile: '',
  mobile_no: '1234567890',
  consumer_id: 'TJB-00423',
  connection_type: 'Domestic',
  status: 'Active',
  zone: 'DWS Sub Division - I (College Tilla - Central Zone)',
  ward_no: '18',
  area: 'College Tilla',
  district: 'West Tripura',
  sub_division: 'Sadar',
  ulb: 'Agartala Municipal Corporation',
  holding_no: 'HLD-7821',
  application_no: 'APP-2024-04512',
  date_of_connection: '2024-06-15',
}

// ─── Configs ──────────────────────────────────────────────────────────────────

const statusConfig: Record<string, { label: string; dot: string; badge: string }> = {
  Active: { label: 'Active', dot: 'bg-emerald-500', badge: 'bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:text-emerald-400 dark:border-emerald-800' },
  Inactive: { label: 'Inactive', dot: 'bg-slate-400', badge: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400' },
  Disconnected: { label: 'Disconnected', dot: 'bg-rose-500', badge: 'bg-rose-500/10 text-rose-600 border-rose-200 dark:text-rose-400' },
  '1': { label: 'Active', dot: 'bg-emerald-500', badge: 'bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:text-emerald-400' },
  '0': { label: 'Inactive', dot: 'bg-slate-400', badge: 'bg-slate-100 text-slate-500 border-slate-200' },
}

const typeConfig: Record<string, string> = {
  Domestic: 'bg-blue-500/10 text-blue-600 border-blue-200 dark:text-blue-400',
  Commercial: 'bg-purple-500/10 text-purple-600 border-purple-200 dark:text-purple-400',
  Industrial: 'bg-amber-500/10 text-amber-600 border-amber-200 dark:text-amber-400',
}

function formatDate(d: string) {
  if (!d) return '—'
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) }
  catch { return d }
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function InfoGrid({ items }: { items: { label: string; value: string; icon: React.ElementType }[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {items.map(({ label, value, icon: Icon }) => (
        <div key={label} className="group relative flex gap-3 p-3 rounded-lg border border-transparent bg-muted/30 hover:bg-muted/60 transition-colors">
          <div className="flex-shrink-0 w-8 h-8 rounded-md bg-background border flex items-center justify-center shadow-sm">
            <Icon className="w-3.5 h-3.5 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">{label}</p>
            <p className="text-sm font-medium text-foreground mt-0.5 break-words leading-snug">{value || '—'}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

function FormField({
  label, icon: Icon, value, onChange, type = 'text', placeholder, hint, locked = false,
}: {
  label: string
  icon: React.ElementType
  value: string
  onChange?: (v: string) => void
  type?: string
  placeholder?: string
  hint?: string
  locked?: boolean
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
        <Icon className="w-3 h-3" />
        {label}
        {locked && <Lock className="w-2.5 h-2.5 ml-auto text-muted-foreground/50" />}
      </Label>
      {locked ? (
        <div className="flex items-center justify-between px-3 py-2.5 rounded-lg border bg-muted/40 text-sm text-muted-foreground">
          <span>{value}</span>
          <Badge variant="outline" className="text-[10px] py-0 px-1.5 font-normal">Read-only</Badge>
        </div>
      ) : (
        <>
          <Input
            type={type}
            value={value}
            onChange={e => onChange?.(e.target.value)}
            placeholder={placeholder}
            className="h-10 bg-background/80 focus-visible:bg-background transition-colors"
          />
          {hint && <p className="text-[11px] text-muted-foreground pl-0.5">{hint}</p>}
        </>
      )}
    </div>
  )
}

type TabId = 'personal' | 'connection'

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ConsumerProfile() {
  const [profile, setProfile] = useState<ConsumerProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<TabId>('personal')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [altMobile, setAltMobile] = useState('')

  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)

  // ── Load ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        // TODO: Replace with real API call once endpoint is configured
        // const token = sessionStorage.getItem('consumer_token')
        // const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}consumer/profile`, {
        //   headers: { Authorization: `Bearer ${token}` }
        // })
        // const data = await res.json()
        await new Promise(r => setTimeout(r, 600))
        const p = MOCK_PROFILE
        setProfile(p)
        setName(p.name)
        setEmail(p.email)
        setAddress(p.address)
        setAltMobile(p.alt_mobile)
      } catch {
        toast.error('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Dirty tracking ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!profile) return
    setIsDirty(
      name !== profile.name ||
      email !== profile.email ||
      address !== profile.address ||
      altMobile !== profile.alt_mobile
    )
    if (isDirty) { setSaveSuccess(false); setSaveError(null) }
  }, [name, email, address, altMobile, profile])

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isDirty) return
    if (!name.trim()) { toast.error('Name cannot be empty'); return }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error('Enter a valid email address'); return }
    if (altMobile && !/^\d{10}$/.test(altMobile)) { toast.error('Alternate mobile must be 10 digits'); return }

    setSaving(true)
    setSaveError(null)
    try {
      // TODO: Replace with real API call
      // const token = sessionStorage.getItem('consumer_token')
      // const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}consumer/profile`, {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      //   body: JSON.stringify({ name, email, address, alt_mobile: altMobile }),
      // })
      // if (!res.ok) throw new Error('Failed to update profile')
      await new Promise(r => setTimeout(r, 900))
      setProfile(p => p ? { ...p, name, email, address, alt_mobile: altMobile } : p)
      setSaveSuccess(true)
      setIsDirty(false)
      toast.success('Profile updated successfully')
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (err: any) {
      const msg = err.message || 'Failed to save profile'
      setSaveError(msg)
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  const handleDiscard = () => {
    if (!profile) return
    setName(profile.name)
    setEmail(profile.email)
    setAddress(profile.address)
    setAltMobile(profile.alt_mobile)
    setSaveError(null)
    setSaveSuccess(false)
  }

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
          <Droplets className="w-5 h-5 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <p className="text-sm text-muted-foreground">Loading your profile…</p>
      </div>
    )
  }

  if (!profile) return null

  const statusCfg = statusConfig[profile.status] ?? statusConfig['Inactive']
  const typeCfg = typeConfig[profile.connection_type]

  const connectionItems = [
    { label: 'Application No.', value: profile.application_no, icon: Hash },
    { label: 'Holding No.', value: profile.holding_no, icon: Home },
    { label: 'Date of Connection', value: formatDate(profile.date_of_connection), icon: Calendar },
    { label: 'Ward No.', value: profile.ward_no, icon: Hash },
    { label: 'Area', value: profile.area, icon: MapPin },
    { label: 'ULB', value: profile.ulb, icon: Building2 },
    { label: 'Sub Division', value: profile.sub_division, icon: Map },
    { label: 'District', value: profile.district, icon: CreditCard },
  ]

  const tabs: { id: TabId; label: string }[] = [
    { id: 'personal', label: 'Personal Details' },
    { id: 'connection', label: 'Connection Info' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="space-y-6 max-w-4xl"
    >
      {/* ── Hero Banner ──────────────────────────────────────────────────── */}
      <Card className="overflow-hidden border-0 shadow-md">
        {/* Gradient header strip */}
        <div className="h-28 bg-gradient-to-br from-[#0f5c75] via-[#0a3d50] to-[#062838] relative">
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 20%, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}
          />
          <div className="absolute top-3 right-4 flex items-center gap-1.5 text-white/60 text-[11px]">
            <ShieldCheck className="w-3 h-3" />
            Tripura Jal Board — Consumer Portal
          </div>
        </div>

        <CardContent className="px-6 pb-5 pt-0 relative">
          {/* Avatar */}
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl border-4 border-card bg-gradient-to-br from-[#0f5c75] to-[#0a3d50] flex items-center justify-center shadow-lg">
                <span className="text-2xl font-bold text-white tracking-wide">{getInitials(profile.name)}</span>
              </div>
              <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-card ${statusCfg.dot}`} />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className={`text-xs ${statusCfg.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot} mr-1.5 inline-block`} />
                {statusCfg.label}
              </Badge>
              {typeCfg && (
                <Badge variant="outline" className={`text-xs ${typeCfg}`}>
                  <Wifi className="w-2.5 h-2.5 mr-1" />
                  {profile.connection_type}
                </Badge>
              )}
            </div>
          </div>

          {/* Name & ID */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-foreground tracking-tight">{profile.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Phone className="w-3 h-3 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">+91 {profile.mobile_no}</span>
                {profile.email && (
                  <>
                    <span className="text-muted-foreground/30">·</span>
                    <Mail className="w-3 h-3 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{profile.email}</span>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/60 border">
              <Droplets className="w-3.5 h-3.5 text-[#0f5c75] dark:text-[#5bb8d4]" />
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Consumer ID</span>
              <span className="text-sm font-bold font-mono text-foreground">{profile.consumer_id}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Tabbed Content ────────────────────────────────────────────────── */}
      <Card className="overflow-hidden">
        {/* Tab bar */}
        <div className="flex border-b bg-muted/20">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-5 py-3.5 text-sm font-medium transition-colors focus-visible:outline-none ${activeTab === tab.id
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
                }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                  transition={{ duration: 0.2 }}
                />
              )}
              {tab.id === 'personal' && isDirty && (
                <span className="ml-1.5 inline-flex w-1.5 h-1.5 rounded-full bg-amber-500 align-middle" />
              )}
            </button>
          ))}
        </div>

        <CardContent className="p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'personal' && (
              <motion.form
                key="personal"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.18 }}
                onSubmit={handleSave}
                className="space-y-5"
              >
                {/* Section: editable */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="flex-1 h-px bg-border" />
                    Editable Details
                    <span className="flex-1 h-px bg-border" />
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormField label="Full Name" icon={User} value={name} onChange={setName} placeholder="Your full name" />
                    <FormField label="Email Address" icon={Mail} value={email} onChange={setEmail} type="email" placeholder="you@example.com" hint="For bill receipts & notifications" />
                    <FormField label="Address" icon={MapPin} value={address} onChange={setAddress} placeholder="House / street / locality" />
                    <FormField label="Alternate Mobile" icon={Phone} value={altMobile} onChange={setAltMobile} type="tel" placeholder="10-digit number" hint="Optional secondary contact" />
                  </div>
                </div>

                {/* Section: locked */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="flex-1 h-px bg-border" />
                    Department Managed
                    <span className="flex-1 h-px bg-border" />
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormField label="Registered Mobile" icon={Phone} value={`+91 ${profile.mobile_no}`} locked />
                    <FormField label="Consumer ID" icon={Hash} value={profile.consumer_id} locked />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-3 pl-0.5">
                    To change your registered mobile or Consumer ID, contact your zone office.
                  </p>
                </div>

                {/* Alerts */}
                <AnimatePresence>
                  {saveError && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="flex items-start gap-2.5 p-3.5 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      {saveError}
                    </motion.div>
                  )}
                  {saveSuccess && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="flex items-center gap-2.5 p-3.5 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-sm border border-emerald-200 dark:border-emerald-800">
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      Profile updated successfully
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-1 border-t">
                  <Button type="submit" disabled={!isDirty || saving} className="min-w-[130px]">
                    {saving ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving…</>
                    ) : saveSuccess ? (
                      <><CheckCircle2 className="w-4 h-4 mr-2" />Saved</>
                    ) : (
                      <><Save className="w-4 h-4 mr-2" />Save Changes</>
                    )}
                  </Button>
                  <AnimatePresence>
                    {isDirty && (
                      <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }}>
                        <Button type="button" variant="ghost" onClick={handleDiscard} className="text-muted-foreground">
                          Discard changes
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {!isDirty && !saving && (
                    <p className="text-[11px] text-muted-foreground ml-auto">All changes saved</p>
                  )}
                </div>
              </motion.form>
            )}

            {activeTab === 'connection' && (
              <motion.div
                key="connection"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-5"
              >
                {/* Zone banner */}
                <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
                  <div className="w-9 h-9 rounded-lg bg-[#0f5c75]/10 dark:bg-[#5bb8d4]/10 flex items-center justify-center flex-shrink-0">
                    <Map className="w-4 h-4 text-[#0f5c75] dark:text-[#5bb8d4]" />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Service Zone</p>
                    <p className="text-sm font-semibold text-foreground mt-0.5">{profile.zone}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{profile.ulb} · Ward {profile.ward_no}</p>
                  </div>
                </div>

                <InfoGrid items={connectionItems} />

                <div className="flex items-center gap-2 pt-1 p-3 rounded-lg border bg-muted/20 text-[11px] text-muted-foreground">
                  <Lock className="w-3 h-3 flex-shrink-0" />
                  Connection details are managed by Tripura Jal Board and cannot be edited here.
                  Contact your zone office for any discrepancies.
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  )
}
