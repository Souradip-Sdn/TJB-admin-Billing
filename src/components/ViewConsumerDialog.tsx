import { motion } from 'framer-motion'
import {
  User, Phone, MapPin, Hash, Building2, Calendar,
  X, Mail, Wifi, ShieldCheck, Clock,
  Home, FileText, Activity
} from 'lucide-react'
import {
  Dialog, DialogContent, DialogTitle, DialogDescription
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { statusConfig, typeConfig } from '@/components/ConsumerTable'

interface ViewConsumerDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  consumer: any | null
}

function InfoRow({ icon: Icon, label, value, mono }: {
  icon: React.ElementType
  label: string
  value?: string | number | null
  mono?: boolean
}) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-100 last:border-0">
      <div className="mt-0.5 p-1.5 bg-slate-100 rounded-md shrink-0">
        <Icon className="w-3.5 h-3.5 text-slate-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</p>
        <p className={`text-sm font-semibold text-slate-800 mt-0.5 break-words ${mono ? 'font-mono' : ''}`}>
          {value != null && value !== '' ? String(value) : <span className="text-slate-300 font-normal italic">Not provided</span>}
        </p>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">{title}</h3>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 divide-y divide-slate-100">
        {children}
      </div>
    </div>
  )
}

export default function ViewConsumerDialog({ open, onOpenChange, consumer }: ViewConsumerDialogProps) {
  if (!consumer) return null

  const statusKey = String(consumer.status)
  const statusInfo = statusConfig[statusKey]
  const typeKey = consumer.connection_type || consumer.type || ''
  const typeClass = typeConfig[typeKey] || 'bg-muted'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[95vw] sm:max-w-3xl p-0 overflow-hidden border-0 shadow-2xl bg-white"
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
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <DialogTitle className="text-white text-2xl font-bold leading-tight">
                {consumer.name || 'Consumer Profile'}
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-sm mt-1 flex flex-wrap items-center gap-3">
                <span className="font-mono bg-white/10 px-2 py-0.5 rounded text-xs text-slate-300">
                  ID: {consumer.consumer_id || consumer.id || 'N/A'}
                </span>
                {statusInfo && (
                  <Badge variant="outline" className={`text-xs font-semibold border ${statusInfo.className}`}>
                    <Activity className="w-3 h-3 mr-1" />
                    {statusInfo.label}
                  </Badge>
                )}
                {typeKey && (
                  <Badge variant="outline" className={`text-xs font-semibold border ${typeClass}`}>
                    {typeKey}
                  </Badge>
                )}
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* Body */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-y-auto max-h-[60vh] p-6 space-y-0 bg-white"
        >
          <Section title="Contact Information">
            <InfoRow icon={Phone} label="Mobile Number" value={consumer.mobile_no} mono />
            <InfoRow icon={Mail} label="Email Address" value={consumer.email} />
          </Section>

          <Section title="Location Details">
            <InfoRow icon={MapPin} label="Full Address" value={consumer.address} />
            <InfoRow icon={Hash} label="Zone" value={consumer.zone ? `${consumer.zone} Zone` : null} />
            <InfoRow icon={Hash} label="Ward No." value={consumer.ward_no} />
            <InfoRow icon={Home} label="House No." value={consumer.house_no || consumer.houseNo} />
            <InfoRow icon={MapPin} label="Area" value={consumer.area} />
            <InfoRow icon={Hash} label="Pincode" value={consumer.pincode} />
          </Section>

          <Section title="Connection Details">
            <InfoRow icon={Building2} label="Connection Type" value={consumer.connection_type || consumer.type} />
            <InfoRow icon={Calendar} label="Date of Connection" value={consumer.date_of_connection || consumer.dateOfConnection} />
            <InfoRow icon={FileText} label="Application No." value={consumer.application_no || consumer.applicationNo} />
            <InfoRow icon={Hash} label="Holding No." value={consumer.holding_no || consumer.holdingNo} />
          </Section>

          <Section title="Jurisdiction">
            <InfoRow icon={MapPin} label="District" value={consumer.district} />
            <InfoRow icon={MapPin} label="Sub Division" value={consumer.sub_division || consumer.subDivision} />
            <InfoRow icon={Building2} label="ULB" value={consumer.ulb} />
          </Section>

          <Section title="Property Details">
            <InfoRow icon={FileText} label="Property ID" value={consumer.property_id || consumer.propertyId} />
            <InfoRow icon={Hash} label="Plot No." value={consumer.plot_no || consumer.plotNo} />
            <InfoRow icon={User} label="Plot Owner Name" value={consumer.plot_owner_name || consumer.plotOwnerName} />
            <InfoRow icon={FileText} label="Ration Card No." value={consumer.ration_card_no || consumer.rationCardNo} />
            <InfoRow icon={FileText} label="Card Category" value={consumer.card_category || consumer.cardCategory} />
          </Section>

          <Section title="System Information">
            <InfoRow icon={Wifi} label="Status" value={statusInfo?.label || String(consumer.status)} />
            <InfoRow icon={ShieldCheck} label="eKYC Verified" value={consumer.kyc_verified ? 'Yes' : 'Pending'} />
            <InfoRow icon={Clock} label="Registered On" value={consumer.created_at || consumer.createdAt} />
          </Section>
        </motion.div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-100 flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="gap-2">
            <X className="w-4 h-4" /> Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
