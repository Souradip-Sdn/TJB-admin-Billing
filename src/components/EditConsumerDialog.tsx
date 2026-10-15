import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Edit, Phone, MapPin, Hash, Building2, Calendar,
  X, Mail, Save, Loader2, CheckCircle2, AlertCircle,
  Home, FileText, User, Users, CreditCard
} from 'lucide-react'
import {
  Dialog, DialogContent, DialogTitle, DialogDescription
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'

interface EditConsumerDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  consumer: any | null
  onSaved?: (updated: any) => void
}

function Field({
  label, icon: Icon, children, required,
}: {
  label: string
  icon: React.ElementType
  children: React.ReactNode
  required?: boolean
}) {
  return (
    <div className="space-y-1.5 w-full">
      <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
        <Icon className="w-4 h-4 text-slate-400" />
        {label}
        {required && <span className="text-red-500">*</span>}
      </Label>
      {children}
    </div>
  )
}

export default function EditConsumerDialog({
  open, onOpenChange, consumer, onSaved,
}: EditConsumerDialogProps) {
  const [form, setForm] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Populate form from consumer data whenever dialog opens / consumer changes
  useEffect(() => {
    if (consumer) {
      setForm({
        name: consumer.name || '',
        mobile_no: consumer.mobile_no || '',
        email: consumer.email || '',
        address: consumer.address || '',
        zone: consumer.zone || '',
        ward_no: String(consumer.ward_no || ''),
        area: consumer.area || '',
        pincode: String(consumer.pincode || ''),
        house_no: consumer.house_no || '',
        holding_no: consumer.holding_no || '',
        connection_type: consumer.connection_type || consumer.type || '',
        date_of_connection: consumer.date_of_connection || consumer.dateOfConnection || '',
        application_no: consumer.application_no || '',
        district: consumer.district || '',
        sub_division: consumer.sub_division || '',
        ulb: consumer.ulb || '',
        property_id: consumer.property_id || '',
        plot_no: consumer.plot_no || '',
        plot_owner_name: consumer.plot_owner_name || '',
        ration_card_no: consumer.ration_card_no || '',
        card_category: consumer.card_category || '',
        status: String(consumer.status ?? ''),
      })
      setSaveError(null)
      setSaveSuccess(false)
    }
  }, [consumer, open])

  const set = (k: string) => (v: string) => setForm(f => ({ ...f, [k]: v }))
  const onChange = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => set(k)(e.target.value)

  const handleSave = async () => {
    setSaving(true)
    setSaveError(null)
    try {
      const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
      const endpoint = (import.meta.env.VITE_API_ENDPOINT_FOR_EDITING_CONSUMER ?? '').replace(/^\/+/, '')
      const consumerId = consumer?.consumer_id || consumer?.id

      if (!baseUrl || !endpoint) {
        throw new Error('Edit API endpoint not configured in .env')
      }

      const url = `${baseUrl}/${endpoint}/${consumerId}`
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!response.ok) {
        const errText = await response.text()
        throw new Error(errText || `Server error: ${response.status}`)
      }

      const updated = await response.json().catch(() => ({ ...consumer, ...form }))
      setSaveSuccess(true)
      onSaved?.(updated)
      setTimeout(() => {
        onOpenChange(false)
        setSaveSuccess(false)
      }, 1200)
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  if (!consumer) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[95vw] sm:max-w-4xl p-0 overflow-hidden border-0 shadow-2xl bg-white"
        showCloseButton={false}
      >
        {/* Header */}
        <div className="bg-gradient-to-br from-[#0f5c75] via-[#0d4f65] to-[#0a3d50] px-8 py-7 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-teal-900/20 to-cyan-900/10 pointer-events-none" />
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/10 z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative z-10 flex items-center gap-5">
            <div className="bg-gradient-to-br from-teal-400 to-[#0f5c75] rounded-2xl p-4 shadow-xl border border-teal-400/20">
              <Edit className="w-8 h-8 text-white" />
            </div>
            <div>
              <DialogTitle className="text-white text-2xl font-bold leading-tight">
                Edit Consumer Details
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-sm mt-1">
                <span className="font-mono bg-white/10 px-2 py-0.5 rounded text-xs text-slate-300">
                  ID: {consumer.consumer_id || consumer.id || 'N/A'}
                </span>
                <span className="ml-3">{consumer.name}</span>
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-y-auto max-h-[65vh] p-8 bg-white"
        >
          <div className="space-y-8">

            {/* Section: Personal Info */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Field label="Consumer Name" icon={User} required>
                  <Input
                    id="edit-consumer-name"
                    placeholder="Full name"
                    value={form.name || ''}
                    onChange={onChange('name')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Mobile Number" icon={Phone} required>
                  <Input
                    id="edit-consumer-mobile"
                    type="tel"
                    placeholder="10-digit number"
                    value={form.mobile_no || ''}
                    maxLength={10}
                    onChange={e => set('mobile_no')(e.target.value.replace(/\D/g, ''))}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Email Address" icon={Mail}>
                  <Input
                    id="edit-consumer-email"
                    type="email"
                    placeholder="name@example.com"
                    value={form.email || ''}
                    onChange={onChange('email')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Status" icon={Users}>
                  <Select value={form.status || ''} onValueChange={set('status')}>
                    <SelectTrigger id="edit-consumer-status" className="bg-white border-slate-200">
                      <span className="flex-1 min-w-0 truncate text-left">
                        <SelectValue placeholder="Select status" />
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Active</SelectItem>
                      <SelectItem value="0">Inactive</SelectItem>
                      <SelectItem value="Disconnected">Disconnected</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </div>

            {/* Section: Location */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Location Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Field label="Full Address" icon={MapPin} required>
                  <Input
                    id="edit-consumer-address"
                    placeholder="Full address"
                    value={form.address || ''}
                    onChange={onChange('address')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Area" icon={MapPin}>
                  <Input
                    id="edit-consumer-area"
                    placeholder="Area"
                    value={form.area || ''}
                    onChange={onChange('area')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Zone" icon={Hash}>
                  <Input
                    id="edit-consumer-zone"
                    placeholder="e.g. Central"
                    value={form.zone || ''}
                    onChange={onChange('zone')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Ward No." icon={Hash}>
                  <Input
                    id="edit-consumer-ward"
                    placeholder="Ward number"
                    value={form.ward_no || ''}
                    onChange={onChange('ward_no')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="House No." icon={Home}>
                  <Input
                    id="edit-consumer-house"
                    placeholder="House #"
                    value={form.house_no || ''}
                    onChange={onChange('house_no')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Pincode" icon={Hash}>
                  <Input
                    id="edit-consumer-pincode"
                    placeholder="6-digit PIN"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.pincode || ''}
                    onChange={e => set('pincode')(e.target.value.replace(/\D/g, ''))}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
              </div>
            </div>

            {/* Section: Connection */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Connection Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Field label="Connection Type" icon={Building2} required>
                  <Select value={form.connection_type || ''} onValueChange={set('connection_type')}>
                    <SelectTrigger id="edit-consumer-conn-type" className="bg-white border-slate-200">
                      <span className="flex-1 min-w-0 truncate text-left">
                        <SelectValue placeholder="Select type" />
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Domestic">Domestic</SelectItem>
                      <SelectItem value="Commercial">Commercial</SelectItem>
                      <SelectItem value="Industrial">Industrial</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Date of Connection" icon={Calendar}>
                  <Input
                    id="edit-consumer-date"
                    type="date"
                    value={form.date_of_connection || ''}
                    onChange={onChange('date_of_connection')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Application No." icon={FileText}>
                  <Input
                    id="edit-consumer-appno"
                    placeholder="Application number"
                    value={form.application_no || ''}
                    onChange={onChange('application_no')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Holding No." icon={Hash}>
                  <Input
                    id="edit-consumer-holding"
                    placeholder="Holding number"
                    value={form.holding_no || ''}
                    onChange={onChange('holding_no')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
              </div>
            </div>

            {/* Section: Property & Ration Card */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Property & Ration Card</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Field label="Property ID" icon={FileText}>
                  <Input
                    id="edit-consumer-property-id"
                    placeholder="Property ID"
                    value={form.property_id || ''}
                    onChange={onChange('property_id')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Plot No." icon={Hash}>
                  <Input
                    id="edit-consumer-plot-no"
                    placeholder="Plot number"
                    value={form.plot_no || ''}
                    onChange={onChange('plot_no')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Plot Owner Name" icon={User}>
                  <Input
                    id="edit-consumer-plot-owner"
                    placeholder="Plot owner name"
                    value={form.plot_owner_name || ''}
                    onChange={onChange('plot_owner_name')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Ration Card No." icon={CreditCard}>
                  <Input
                    id="edit-consumer-ration-card"
                    placeholder="Ration card number"
                    value={form.ration_card_no || ''}
                    onChange={onChange('ration_card_no')}
                    className="bg-white border-slate-200 focus:ring-2 focus:ring-[#0f5c75]"
                  />
                </Field>
                <Field label="Card Category" icon={CreditCard}>
                  <Select value={form.card_category || ''} onValueChange={set('card_category')}>
                    <SelectTrigger id="edit-consumer-card-cat" className="bg-white border-slate-200">
                      <span className="flex-1 min-w-0 truncate text-left">
                        <SelectValue placeholder="Select category" />
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="APL">APL – Above Poverty Line</SelectItem>
                      <SelectItem value="BPL">BPL – Below Poverty Line</SelectItem>
                      <SelectItem value="AAY">AAY – Antyodaya Anna Yojana</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </div>

          </div>
        </motion.div>

        {/* Footer */}
        <div className="px-8 py-5 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex-1">
            <AnimatePresence mode="wait">
              {saveError && (
                <motion.div
                  key="err"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  className="flex items-center gap-2 text-red-600 text-sm font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" /> {saveError}
                </motion.div>
              )}
              {saveSuccess && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  className="flex items-center gap-2 text-emerald-600 text-sm font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" /> Saved successfully!
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || saveSuccess}
              className="gap-2 bg-[#0f5c75] hover:bg-[#0d4f65] text-white shadow-sm px-6 h-10"
            >
              {saving ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
              ) : saveSuccess ? (
                <><CheckCircle2 className="w-4 h-4" /> Saved!</>
              ) : (
                <><Save className="w-4 h-4" /> Save Changes</>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
