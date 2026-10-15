import { useState, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  UserPlus, Phone, MapPin, Hash, Building2, Calendar,
  CreditCard, Fingerprint, PenLine, X,
  CheckCircle2, Loader2, RotateCcw,
  ChevronRight, Home, Layers, Check, ChevronLeft,
  Map, Landmark, Navigation, MapPinned, Mail, Users,
  FileText, IdCard, Building, Factory, Briefcase, BookOpen,
  SquareStack, Maximize2
} from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'

interface FormData {
  // --- Location / jurisdiction ---
  district: string
  subDivision: string
  ulb: string
  zone: string
  wardNo: string
  area: string
  pincode: string

  // --- Consumer / connection ---
  consumerName: string
  consumerFatherHusbandName: string
  mobileNo: string
  email: string
  address: string
  houseNo: string
  holdingNo: string
  connectionType: string
  dateOfConnection: string
  applicationNo: string

  // --- Ration card ---
  rationCardNo: string
  cardCategory: string

  // --- Property / plot ---
  propertyId: string
  halPlotNum: string
  sabekPlotNumber: string
  plotNo: string
  plotOwnerName: string
  plotOwnerGuardianName: string
  revenueCircle: string
  tehsil: string
  mouja: string

  // --- Aadhaar ---
  aadhaarNo: string

  // --- Industrial connection ---
  companyName: string
  registrationNo: string
  companyIdNo: string
  tradeLicenceNo: string
  // Office details
  officeName: string
  officeDistrict: string
  officeSubDivision: string
  officeUlb: string
  officeZone: string
  officeWardNo: string
  officeHoldingNo: string
  officeHouseNo: string
  officeHalPlotNo: string
  officeSabekPlotNo: string
  officeArea: string
  officePincode: string
  buildUpArea: string
  propertyType: string
  // Plot details
  plotDistrict: string
  plotSubDivision: string
  plotRevenueCircle: string
  plotTehsil: string
  plotMouja: string
  plotNo2: string
  plotOwnerName2: string
  plotOwnerGuardianName2: string
}

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSubmit?: (data: FormData) => void
}

const emptyForm: FormData = {
  district: '', subDivision: '', ulb: '', zone: '', wardNo: '', area: '', pincode: '',
  consumerName: '', consumerFatherHusbandName: '', mobileNo: '', email: '', address: '',
  houseNo: '', holdingNo: '', connectionType: '', dateOfConnection: '', applicationNo: '',
  rationCardNo: '', cardCategory: '',
  propertyId: '', halPlotNum: '', sabekPlotNumber: '', plotNo: '', plotOwnerName: '',
  plotOwnerGuardianName: '', revenueCircle: '', tehsil: '', mouja: '',
  aadhaarNo: '',
  // Industrial
  companyName: '', registrationNo: '', companyIdNo: '', tradeLicenceNo: '',
  officeName: '', officeDistrict: '', officeSubDivision: '', officeUlb: '', officeZone: '',
  officeWardNo: '', officeHoldingNo: '', officeHouseNo: '', officeHalPlotNo: '',
  officeSabekPlotNo: '', officeArea: '', officePincode: '', buildUpArea: '', propertyType: '',
  plotDistrict: '', plotSubDivision: '', plotRevenueCircle: '', plotTehsil: '', plotMouja: '',
  plotNo2: '', plotOwnerName2: '', plotOwnerGuardianName2: '',
}

/**
 * Jurisdiction hierarchy: District -> Sub Division -> ULB -> Zone -> {Ward No, Area}.
 */
const LOCATION_DATA: Record<string, {
  subDivisions: Record<string, {
    ulbs: Record<string, {
      zones: Record<string, { wards: string[] }>
    }>
  }>
}> = {
  'West Tripura': {
    subDivisions: {
      'Sadar': {
        ulbs: {
          'Agartala Municipal Corporation': {
            zones: {
              'DWS Sub Division - I (College Tilla - Central Zone)': {
                wards: ['14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '31', '32', '34', '35', '36'],
              },
              'DWS Sub Division - II (Milan Sangha - South Zone)': {
                wards: ['50', '33', '37', '38', '39', '40', '41', '44', '45', '46', '47', '48', '49'],
              },
              'DWS Sub Division - III (Kunjaban - North Zone)': {
                wards: ['1', '10', '11', '12', '13', '2', '3', '4', '5', '6', '7', '8'],
              },
              'DWS Sub Division - IV (Jogendranagar - East Zone)': {
                wards: ['51', '26', '27', '28', '29', '30', '42', '43', '9'],
              },
            },
          },
        },
      },
    },
  },
}


function SignatureCanvas({ onSave }: { onSave: (dataUrl: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const [hasStroke, setHasStroke] = useState(false)

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect()
    const src = 'touches' in e ? e.touches[0] : e
    return { x: src.clientX - rect.left, y: src.clientY - rect.top }
  }

  const start = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); drawing.current = true
    const canvas = canvasRef.current!; const ctx = canvas.getContext('2d')!
    const { x, y } = getPos(e, canvas); ctx.beginPath(); ctx.moveTo(x, y)
  }

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); if (!drawing.current) return
    const canvas = canvasRef.current!; const ctx = canvas.getContext('2d')!
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    const { x, y } = getPos(e, canvas); ctx.lineTo(x, y); ctx.stroke(); setHasStroke(true)
  }

  const stop = () => { drawing.current = false }
  const clear = () => { canvasRef.current!.getContext('2d')!.clearRect(0, 0, 600, 160); setHasStroke(false) }
  const save = () => { if (canvasRef.current) onSave(canvasRef.current.toDataURL()) }

  return (
    <div className="space-y-3">
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 relative">
        <div className="absolute top-3 left-4 text-xs font-medium text-slate-400 select-none">Draw signature here</div>
        <canvas ref={canvasRef} width={600} height={160}
          className="w-full h-[160px] touch-none cursor-crosshair"
          onMouseDown={start} onMouseMove={draw} onMouseUp={stop} onMouseLeave={stop}
          onTouchStart={start} onTouchMove={draw} onTouchEnd={stop} />
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={clear} className="gap-2">
          <RotateCcw className="w-4 h-4" /> Clear
        </Button>
        <Button type="button" size="sm" onClick={save} disabled={!hasStroke} className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
          <CheckCircle2 className="w-4 h-4" /> Save Signature
        </Button>
      </div>
    </div>
  )
}

const STEPS = [
  { title: 'Location', desc: 'Jurisdiction & area details' },
  { title: 'Consumer Details', desc: 'Personal & connection info' },
  { title: 'Property & Ration Card', desc: 'Plot and ration card details' },
  { title: 'Aadhaar eKYC', desc: 'Identity verification' },
  { title: 'Authentication', desc: 'Signature or biometrics' },
]

function VerticalStepBar({ current }: { current: number }) {
  return (
    <div className="space-y-4">
      {STEPS.map((s, i) => {
        const isActive = i === current
        const isPast = i < current
        return (
          <div key={s.title} className="flex items-start gap-4">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors ${isActive ? 'bg-blue-600 border-blue-600 text-white shadow-md' :
                isPast ? 'bg-emerald-500 border-emerald-500 text-white' :
                  'bg-slate-800 border-slate-700 text-slate-400'
                }`}>
                {isPast ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-0.5 h-8 mt-2 rounded-full ${isPast ? 'bg-emerald-500/50' : 'bg-slate-800'}`} />
              )}
            </div>
            <div className="pt-1">
              <h4 className={`text-sm font-semibold ${isActive ? 'text-white' : isPast ? 'text-slate-200' : 'text-slate-500'}`}>
                {s.title}
              </h4>
              <p className={`text-xs mt-0.5 ${isActive ? 'text-blue-200' : 'text-slate-500'}`}>
                {s.desc}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Field({ label, icon: Icon, children, required }: { label: string; icon: React.ElementType; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="space-y-1.5 w-full">
      <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
        <Icon className="w-4 h-4 text-slate-400" />
        {label}{required && <span className="text-red-500">*</span>}
      </Label>
      {children}
    </div>
  )
}

export default function AddConsumerDialog({ open, onOpenChange, onSubmit }: Props) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>(emptyForm)
  const [signatureMode, setSignatureMode] = useState<'none' | 'sign' | 'bio'>('none')
  const [signatureSaved, setSignatureSaved] = useState(false)
  const [bioScanning, setBioScanning] = useState(false)
  const [bioCaptured, setBioCaptured] = useState(false)
  const [sigDataUrl, setSigDataUrl] = useState('')

  const set = (k: keyof FormData) => (v: string) => setForm(f => ({ ...f, [k]: v }))

  // --- Cascading location dropdowns -------------------------------------
  const districtOptions = useMemo(() => Object.keys(LOCATION_DATA), [])

  const subDivisionOptions = useMemo(
    () => (form.district ? Object.keys(LOCATION_DATA[form.district]?.subDivisions ?? {}) : []),
    [form.district]
  )
  const ulbOptions = useMemo(
    () => (form.district && form.subDivision
      ? Object.keys(LOCATION_DATA[form.district]?.subDivisions[form.subDivision]?.ulbs ?? {})
      : []),
    [form.district, form.subDivision]
  )
  const zoneOptions = useMemo(
    () => (form.district && form.subDivision && form.ulb
      ? Object.keys(LOCATION_DATA[form.district]?.subDivisions[form.subDivision]?.ulbs[form.ulb]?.zones ?? {})
      : []),
    [form.district, form.subDivision, form.ulb]
  )
  const activeZoneData = useMemo(
    () => (form.district && form.subDivision && form.ulb && form.zone
      ? LOCATION_DATA[form.district]?.subDivisions[form.subDivision]?.ulbs[form.ulb]?.zones[form.zone]
      : undefined),
    [form.district, form.subDivision, form.ulb, form.zone]
  )
  const wardOptions = activeZoneData?.wards ?? []

  const selectDistrict = (v: string) =>
    setForm(f => ({ ...f, district: v, subDivision: '', ulb: '', zone: '', wardNo: '', area: '' }))
  const selectSubDivision = (v: string) =>
    setForm(f => ({ ...f, subDivision: v, ulb: '', zone: '', wardNo: '', area: '' }))
  const selectUlb = (v: string) =>
    setForm(f => ({ ...f, ulb: v, zone: '', wardNo: '', area: '' }))
  const selectZone = (v: string) =>
    setForm(f => ({ ...f, zone: v, wardNo: '', area: '' }))

  const resetDialog = useCallback(() => {
    setStep(0)
    setForm(emptyForm)
    setSignatureMode('none'); setSignatureSaved(false); setBioCaptured(false); setSigDataUrl('')
  }, [])

  const handleOpenChange = (v: boolean) => { if (!v) resetDialog(); onOpenChange(v) }

  const startBio = async () => {
    setBioScanning(true)
    await new Promise(r => setTimeout(r, 2500))
    setBioScanning(false); setBioCaptured(true)
  }

  const handleSubmit = () => { onSubmit?.(form); handleOpenChange(false) }

  const step0Valid = !!(form.district && form.subDivision && form.ulb && form.zone && form.wardNo && form.area.trim())
  const step1Valid = !!(form.consumerName && form.mobileNo.length === 10 && form.address && form.connectionType && form.dateOfConnection)
  const step2Valid = true // property & ration card details are optional
  const step3Valid = true // aadhaar number is optional
  const step4Valid = signatureSaved || bioCaptured

  const proceedDisabled =
    step === 0 ? !step0Valid :
      step === 1 ? !step1Valid :
        step === 2 ? !step2Valid :
          step === 3 ? !step3Valid : false

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* INCREASED max-w-5xl to max-w-6xl for wider dialog */}
      <DialogContent className="w-[95vw] sm:max-w-6xl p-0 overflow-hidden border-0 shadow-2xl bg-white" showCloseButton={false}>
        <div className="flex flex-col md:flex-row h-full max-h-[90vh] min-h-[650px]">

          {/* LEFT SIDEBAR - Navigation & Progress */}
          <div className="w-full md:w-[320px] bg-slate-950 p-6 flex flex-col shrink-0 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-900/20 to-transparent pointer-events-none" />

            <button onClick={() => handleOpenChange(false)}
              className="absolute top-4 right-4 md:hidden text-white/70 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10 z-10">
              <X className="w-5 h-5" />
            </button>

            <div className="relative z-10 mb-5">
              <DialogTitle className="text-white text-2xl font-bold flex items-center gap-3">
                <div className="bg-blue-600/20 p-2 rounded-lg border border-blue-500/30">
                  <UserPlus className="w-6 h-6 text-blue-400" />
                </div>
                Registration
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-sm mt-3 leading-relaxed">
                Complete the steps below to securely onboard a new water connection consumer.
              </DialogDescription>
            </div>

            <div className="relative z-10 flex-1">
              <VerticalStepBar current={step} />
            </div>
          </div>

          {/* RIGHT PANE - Form Content */}
          <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50/50">

            {/* Close Button Desktop */}
            <button onClick={() => handleOpenChange(false)}
              className="hidden md:flex absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors p-1.5 rounded-full hover:bg-slate-200 z-10">
              <X className="w-5 h-5" />
            </button>

            {/* Scrollable Form Area */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-8 md:p-10">
              <AnimatePresence mode="wait">

                {/* STEP 0: LOCATION / JURISDICTION */}
                {step === 0 && (
                  // INCREASED max-w-3xl to max-w-5xl to utilize the wider dialog
                  <motion.div key="step0" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-6 max-w-5xl">

                    <div className="mb-6 border-b pb-4">
                      <h2 className="text-xl font-bold text-slate-800">Jurisdiction & Location</h2>
                      <p className="text-sm text-slate-500 mt-1">Select the administrative area the connection falls under.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <Field label="District" icon={Map} required>
                        <Select value={form.district} onValueChange={selectDistrict}>
                          <SelectTrigger id="consumer-district" className="bg-white border-slate-200 text-slate-900">
                            <span className="flex-1 min-w-0 truncate text-left">
                              <SelectValue placeholder="Select District ..." />
                            </span>
                          </SelectTrigger>
                          <SelectContent>
                            {districtOptions.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </Field>

                      <Field label="Sub Division" icon={Layers} required>
                        <Select value={form.subDivision} onValueChange={selectSubDivision} disabled={!form.district}>
                          <SelectTrigger id="consumer-subdivision" className="bg-white border-slate-200 text-slate-900">
                            <span className="flex-1 min-w-0 truncate text-left">
                              <SelectValue placeholder="Select Sub Division ..." />
                            </span>
                          </SelectTrigger>
                          <SelectContent>
                            {subDivisionOptions.map(sd => <SelectItem key={sd} value={sd}>{sd}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <Field label="ULB" icon={Landmark} required>
                        <Select value={form.ulb} onValueChange={selectUlb} disabled={!form.subDivision}>
                          <SelectTrigger id="consumer-ulb" className="bg-white border-slate-200 text-slate-900">
                            <span className="flex-1 min-w-0 truncate text-left">
                              <SelectValue placeholder="Select ULB ..." />
                            </span>
                          </SelectTrigger>
                          <SelectContent>
                            {ulbOptions.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </Field>

                      <Field label="Zone" icon={Navigation} required>
                        <Select value={form.zone} onValueChange={selectZone} disabled={!form.ulb}>
                          <SelectTrigger id="consumer-zone" className="bg-white border-slate-200 text-slate-900">
                            <span className="flex-1 min-w-0 truncate text-left">
                              <SelectValue placeholder="Select Zone ..." />
                            </span>
                          </SelectTrigger>
                          <SelectContent>
                            {zoneOptions.map(z => <SelectItem key={z} value={z}>{z}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <Field label="Ward No." icon={Hash} required>
                        <Select value={form.wardNo} onValueChange={set('wardNo')} disabled={!form.zone}>
                          <SelectTrigger id="consumer-ward" className="bg-white border-slate-200 text-slate-900">
                            <span className="flex-1 min-w-0 truncate text-left">
                              <SelectValue placeholder="Select Ward ..." />
                            </span>
                          </SelectTrigger>
                          <SelectContent className="max-h-48">
                            {wardOptions.map(w => <SelectItem key={w} value={w}>Ward No. {w}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </Field>

                      <Field label="Area" icon={MapPinned} required>
                        <Input id="consumer-area" placeholder="Enter Area" value={form.area}
                          onChange={e => set('area')(e.target.value)}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                      </Field>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <Field label="Pincode" icon={Hash}>
                        <Input id="consumer-pincode" inputMode="numeric" placeholder="6-digit PIN code" value={form.pincode} maxLength={6}
                          onChange={e => set('pincode')(e.target.value.replace(/\D/g, ''))}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                      </Field>
                    </div>
                  </motion.div>
                )}

                {/* STEP 1: CONSUMER & CONNECTION DETAILS */}
                {step === 1 && (
                  <motion.div key="step1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-6 max-w-5xl">

                    <div className="mb-6 border-b pb-4">
                      <h2 className="text-xl font-bold text-slate-800">Consumer Details</h2>
                      <p className="text-sm text-slate-500 mt-1">Please provide accurate contact, identity and connection information.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <Field label="Consumer Name" icon={UserPlus} required>
                        <Input id="consumer-name" placeholder="Enter Consumer Name" value={form.consumerName}
                          onChange={e => set('consumerName')(e.target.value)}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                      </Field>
                      <Field label="Father / Husband Name" icon={Users}>
                        <Input id="consumer-father-husband-name" placeholder="Enter Father / Husband Name" value={form.consumerFatherHusbandName}
                          onChange={e => set('consumerFatherHusbandName')(e.target.value)}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                      </Field>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <Field label="Mobile No" icon={Phone} required>
                        <Input id="consumer-mobile" type="tel" placeholder="10-digit number" value={form.mobileNo} maxLength={10}
                          onChange={e => set('mobileNo')(e.target.value.replace(/\D/g, ''))}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                      </Field>
                      <Field label="Email" icon={Mail}>
                        <Input id="consumer-email" type="email" placeholder="name@example.com" value={form.email}
                          onChange={e => set('email')(e.target.value)}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                      </Field>
                    </div>

                    <Field label="Full Address" icon={MapPin} required>
                      <Input id="consumer-address" placeholder="Enter complete residential address" value={form.address}
                        onChange={e => set('address')(e.target.value)}
                        className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                    </Field>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <Field label="House No" icon={Home}>
                        <Input id="consumer-house-no" placeholder="House #" value={form.houseNo}
                          onChange={e => set('houseNo')(e.target.value)}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                      </Field>
                      <Field label="Holding No" icon={Layers}>
                        <Input id="consumer-holding-no" placeholder="Holding #" value={form.holdingNo}
                          onChange={e => set('holdingNo')(e.target.value)}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                      </Field>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <Field label="Connection Type" icon={Building2} required>
                        <Select value={form.connectionType} onValueChange={set('connectionType')}>
                          <SelectTrigger id="consumer-connection-type" className="bg-white border-slate-200 text-slate-900">
                            <span className="flex-1 min-w-0 truncate text-left">
                              <SelectValue placeholder="Select Type" />
                            </span>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Domestic">Domestic</SelectItem>
                            <SelectItem value="Commercial">Commercial</SelectItem>
                            <SelectItem value="Industrial">Industrial</SelectItem>
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field label="Date of Connection" icon={Calendar} required>
                        <Input id="consumer-date" type="date" value={form.dateOfConnection}
                          onChange={e => set('dateOfConnection')(e.target.value)}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                      </Field>
                    </div>

                    <Field label="Application No" icon={FileText}>
                      <Input id="consumer-application-no" placeholder="Enter Application No (if any)" value={form.applicationNo}
                        onChange={e => set('applicationNo')(e.target.value)}
                        className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                    </Field>

                    {/* ── INDUSTRIAL-ONLY: Company Details ── */}
                    {form.connectionType === 'Industrial' && (
                      <div className="space-y-6 mt-2">
                        <div className="flex items-center gap-3 border-b pb-3">
                          <div className="bg-amber-100 p-1.5 rounded-lg">
                            <Factory className="w-4 h-4 text-amber-600" />
                          </div>
                          <div>
                            <h3 className="text-base font-semibold text-slate-800">Company / Proprietorship Details</h3>
                            <p className="text-xs text-slate-500">Required for Industrial connections only.</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                          <Field label="Name of Company / Proprietorship" icon={Factory} required>
                            <Input id="ind-company-name" placeholder="Enter Company / Proprietorship Name" value={form.companyName}
                              onChange={e => set('companyName')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                          </Field>
                          <Field label="Registration No." icon={BookOpen} required>
                            <Input id="ind-registration-no" placeholder="Enter Registration No." value={form.registrationNo}
                              onChange={e => set('registrationNo')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                          </Field>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                          <Field label="Company ID No." icon={IdCard} required>
                            <Input id="ind-company-id" placeholder="Enter Company ID No." value={form.companyIdNo}
                              onChange={e => set('companyIdNo')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                          </Field>
                          <Field label="Trade Licence No." icon={FileText} required>
                            <Input id="ind-trade-licence" placeholder="Enter Trade Licence No." value={form.tradeLicenceNo}
                              onChange={e => set('tradeLicenceNo')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                          </Field>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* STEP 2: PROPERTY & RATION CARD DETAILS */}
                {step === 2 && (
                  <motion.div key="step2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-6 max-w-5xl">

                    <div className="mb-6 border-b pb-4">
                      <h2 className="text-xl font-bold text-slate-800">Property & Ration Card Details</h2>
                      <p className="text-sm text-slate-500 mt-1">Optional revenue and plot records linked to this connection.</p>
                    </div>

                    {/* Ration card — hidden for Industrial connections */}
                    {form.connectionType !== 'Industrial' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 p-6 bg-slate-100/50 rounded-xl border border-slate-200 border-dashed">
                        <Field label="Ration Card No (Optional)" icon={CreditCard}>
                          <Input id="consumer-ration-card" placeholder="Enter Ration Card No" value={form.rationCardNo}
                            onChange={e => set('rationCardNo')(e.target.value)}
                            className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                        </Field>
                        <Field label="Card Category" icon={CreditCard}>
                          <Select value={form.cardCategory} onValueChange={set('cardCategory')}>
                            <SelectTrigger id="consumer-card-category" className="bg-white border-slate-200 text-slate-900">
                              <span className="flex-1 min-w-0 truncate text-left">
                                <SelectValue placeholder="Select Category" />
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
                    )}

                    {form.connectionType !== 'Industrial' && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                          <Field label="Property ID" icon={IdCard}>
                            <Input id="consumer-property-id" placeholder="Enter Property ID" value={form.propertyId}
                              onChange={e => set('propertyId')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                          </Field>
                          <Field label="Plot No" icon={Hash}>
                            <Input id="consumer-plot-no" placeholder="Enter Plot No" value={form.plotNo}
                              onChange={e => set('plotNo')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                          </Field>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                          <Field label="HAL Plot No" icon={FileText}>
                            <Input id="consumer-hal-plot-no" placeholder="Enter HAL Plot No" value={form.halPlotNum}
                              onChange={e => set('halPlotNum')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                          </Field>
                          <Field label="Sabek Plot No" icon={FileText}>
                            <Input id="consumer-sabek-plot-no" placeholder="Enter Sabek Plot No" value={form.sabekPlotNumber}
                              onChange={e => set('sabekPlotNumber')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                          </Field>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                          <Field label="Plot Owner Name" icon={Users}>
                            <Input id="consumer-plot-owner-name" placeholder="Enter Plot Owner Name" value={form.plotOwnerName}
                              onChange={e => set('plotOwnerName')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                          </Field>
                          <Field label="Plot Owner Guardian Name" icon={Users}>
                            <Input id="consumer-plot-owner-guardian-name" placeholder="Enter Plot Owner Guardian Name" value={form.plotOwnerGuardianName}
                              onChange={e => set('plotOwnerGuardianName')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                          </Field>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                          <Field label="Revenue Circle" icon={Building}>
                            <Input id="consumer-revenue-circle" placeholder="Enter Revenue Circle" value={form.revenueCircle}
                              onChange={e => set('revenueCircle')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                          </Field>
                          <Field label="Tehsil" icon={Map}>
                            <Input id="consumer-tehsil" placeholder="Enter Tehsil" value={form.tehsil}
                              onChange={e => set('tehsil')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                          </Field>
                          <Field label="Mouja" icon={MapPinned}>
                            <Input id="consumer-mouja" placeholder="Enter Mouja" value={form.mouja}
                              onChange={e => set('mouja')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900" />
                          </Field>
                        </div>
                      </>
                    )}

                    {/* ── INDUSTRIAL-ONLY: Office Details + Plot Details ── */}
                    {form.connectionType === 'Industrial' && (
                      <div className="space-y-8">

                        {/* Office Details */}
                        <div className="space-y-6">
                          <div className="flex items-center gap-3 border-b pb-3">
                            <div className="bg-amber-100 p-1.5 rounded-lg">
                              <Briefcase className="w-4 h-4 text-amber-600" />
                            </div>
                            <div>
                              <h3 className="text-base font-semibold text-slate-800">Office Details</h3>
                              <p className="text-xs text-slate-500">Administrative office address of the industrial unit.</p>
                            </div>
                          </div>

                          <Field label="Office Name" icon={Building2} required>
                            <Input id="ind-office-name" placeholder="Enter Office Name" value={form.officeName}
                              onChange={e => set('officeName')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                          </Field>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <Field label="District" icon={Map} required>
                              <Input id="ind-office-district" placeholder="Enter District" value={form.officeDistrict}
                                onChange={e => set('officeDistrict')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                            <Field label="Sub Division" icon={Layers} required>
                              <Input id="ind-office-subdivision" placeholder="Enter Sub Division" value={form.officeSubDivision}
                                onChange={e => set('officeSubDivision')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <Field label="ULB" icon={Landmark} required>
                              <Input id="ind-office-ulb" placeholder="Enter ULB" value={form.officeUlb}
                                onChange={e => set('officeUlb')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                            <Field label="Zone" icon={Navigation} required>
                              <Input id="ind-office-zone" placeholder="Enter Zone" value={form.officeZone}
                                onChange={e => set('officeZone')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <Field label="Ward No." icon={Hash} required>
                              <Input id="ind-office-ward" placeholder="Enter Ward No." value={form.officeWardNo}
                                onChange={e => set('officeWardNo')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                            <Field label="Holding No. / Property ID" icon={IdCard} required>
                              <Input id="ind-office-holding" placeholder="Enter Holding No. / Property ID" value={form.officeHoldingNo}
                                onChange={e => set('officeHoldingNo')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <Field label="House No." icon={Home}>
                              <Input id="ind-office-house" placeholder="Enter House No." value={form.officeHouseNo}
                                onChange={e => set('officeHouseNo')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                            <Field label="HAL Plot No." icon={FileText}>
                              <Input id="ind-office-hal-plot" placeholder="Enter HAL Plot No." value={form.officeHalPlotNo}
                                onChange={e => set('officeHalPlotNo')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <Field label="Sabek Plot No." icon={FileText}>
                              <Input id="ind-office-sabek-plot" placeholder="Enter Sabek Plot No." value={form.officeSabekPlotNo}
                                onChange={e => set('officeSabekPlotNo')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                            <Field label="Area" icon={MapPinned} required>
                              <Input id="ind-office-area" placeholder="Enter Area" value={form.officeArea}
                                onChange={e => set('officeArea')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <Field label="Pincode" icon={Hash} required>
                              <Input id="ind-office-pincode" inputMode="numeric" placeholder="6-digit PIN code" maxLength={6} value={form.officePincode}
                                onChange={e => set('officePincode')(e.target.value.replace(/\D/g, ''))}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                            <Field label="Build-Up Area" icon={Maximize2} required>
                              <Input id="ind-build-up-area" placeholder="Enter Build-Up Area (sq. ft.)" value={form.buildUpArea}
                                onChange={e => set('buildUpArea')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                          </div>

                          <Field label="Property Type" icon={SquareStack} required>
                            <Select value={form.propertyType} onValueChange={set('propertyType')}>
                              <SelectTrigger id="ind-property-type" className="bg-white border-slate-200 text-slate-900">
                                <span className="flex-1 min-w-0 truncate text-left">
                                  <SelectValue placeholder="Select Property Type" />
                                </span>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Owned">Owned</SelectItem>
                                <SelectItem value="Rented">Rented</SelectItem>
                                <SelectItem value="Leased">Leased</SelectItem>
                                <SelectItem value="Government">Government</SelectItem>
                              </SelectContent>
                            </Select>
                          </Field>
                        </div>

                        {/* Plot Details */}
                        <div className="space-y-6">
                          <div className="flex items-center gap-3 border-b pb-3">
                            <div className="bg-amber-100 p-1.5 rounded-lg">
                              <MapPinned className="w-4 h-4 text-amber-600" />
                            </div>
                            <div>
                              <h3 className="text-base font-semibold text-slate-800">Plot Details</h3>
                              <p className="text-xs text-slate-500">Revenue plot information for the industrial site.</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <Field label="District" icon={Map} required>
                              <Input id="ind-plot-district" placeholder="Enter District" value={form.plotDistrict}
                                onChange={e => set('plotDistrict')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                            <Field label="Sub Division" icon={Layers} required>
                              <Input id="ind-plot-subdivision" placeholder="Enter Sub Division" value={form.plotSubDivision}
                                onChange={e => set('plotSubDivision')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                            <Field label="Revenue Circle" icon={Building} required>
                              <Input id="ind-plot-revenue-circle" placeholder="Enter Revenue Circle" value={form.plotRevenueCircle}
                                onChange={e => set('plotRevenueCircle')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                            <Field label="Tehsil" icon={Map} required>
                              <Input id="ind-plot-tehsil" placeholder="Enter Tehsil" value={form.plotTehsil}
                                onChange={e => set('plotTehsil')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                            <Field label="Mouja" icon={MapPinned} required>
                              <Input id="ind-plot-mouja" placeholder="Enter Mouja" value={form.plotMouja}
                                onChange={e => set('plotMouja')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <Field label="Plot No." icon={Hash} required>
                              <Input id="ind-plot-no" placeholder="Enter Plot No." value={form.plotNo2}
                                onChange={e => set('plotNo2')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                            <Field label="Plot Owner Name" icon={Users} required>
                              <Input id="ind-plot-owner-name" placeholder="Enter Plot Owner Name" value={form.plotOwnerName2}
                                onChange={e => set('plotOwnerName2')(e.target.value)}
                                className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                            </Field>
                          </div>

                          <Field label="Plot Owner Guardian Name" icon={Users} required>
                            <Input id="ind-plot-owner-guardian" placeholder="Enter Plot Owner Guardian Name" value={form.plotOwnerGuardianName2}
                              onChange={e => set('plotOwnerGuardianName2')(e.target.value)}
                              className="bg-white border-slate-200 focus:ring-2 focus:ring-amber-500 text-slate-900" />
                          </Field>
                        </div>

                      </div>
                    )}

                  </motion.div>
                )}

                {/* STEP 3: AADHAAR */}
                {step === 3 && (
                  <motion.div key="step3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-6 max-w-3xl">

                    <div className="mb-6 border-b pb-4">
                      <h2 className="text-xl font-bold text-slate-800">Aadhaar Details</h2>
                      <p className="text-sm text-slate-500 mt-1">Enter the consumer's Aadhaar number for record-keeping.</p>
                    </div>

                    <Field label="Aadhaar Number" icon={CreditCard}>
                      <Input
                        id="aadhaar-number"
                        placeholder="XXXX XXXX XXXX"
                        maxLength={14}
                        value={form.aadhaarNo}
                        onChange={e => {
                          const raw = e.target.value.replace(/\D/g, '').slice(0, 12)
                          const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ')
                          set('aadhaarNo')(formatted)
                        }}
                        className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900 font-mono text-lg tracking-wider py-6" />
                    </Field>
                  </motion.div>
                )}

                {/* STEP 4: SIGNATURE / BIOMETRIC */}
                {step === 4 && (
                  <motion.div key="step4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-6 max-w-2xl">

                    <div className="mb-6 border-b pb-4">
                      <h2 className="text-xl font-bold text-slate-800">Final Authentication</h2>
                      <p className="text-sm text-slate-500 mt-1">Provide a signature or scan biometrics to complete registration.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <button type="button" onClick={() => { setSignatureMode('sign'); setSignatureSaved(false); setBioCaptured(false) }}
                        className={`rounded-xl border-2 p-5 flex flex-col items-center gap-3 transition-all duration-200 text-left ${signatureMode === 'sign' ? 'border-blue-600 bg-blue-50 shadow-sm ring-1 ring-blue-600/20' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50 bg-white'}`}>
                        <div className={`p-3.5 rounded-full ${signatureMode === 'sign' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          <PenLine className="w-6 h-6" />
                        </div>
                        <div className="text-center">
                          <span className="block text-sm font-bold text-slate-900">Digital Signature</span>
                          <span className="block text-xs text-slate-500 mt-1">Draw using mouse or touch</span>
                        </div>
                      </button>

                      <button type="button" onClick={() => { setSignatureMode('bio'); setSignatureSaved(false); setBioCaptured(false) }}
                        className={`rounded-xl border-2 p-5 flex flex-col items-center gap-3 transition-all duration-200 text-left ${signatureMode === 'bio' ? 'border-emerald-600 bg-emerald-50 shadow-sm ring-1 ring-emerald-600/20' : 'border-slate-200 hover:border-emerald-300 hover:bg-slate-50 bg-white'}`}>
                        <div className={`p-3.5 rounded-full ${signatureMode === 'bio' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          <Fingerprint className="w-6 h-6" />
                        </div>
                        <div className="text-center">
                          <span className="block text-sm font-bold text-slate-900">Biometric Scan</span>
                          <span className="block text-xs text-slate-500 mt-1">Connect fingerprint device</span>
                        </div>
                      </button>
                    </div>

                    <AnimatePresence mode="wait">
                      {signatureMode === 'sign' && (
                        <motion.div key="sign-panel" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm mt-2">
                            {!signatureSaved ? (
                              <SignatureCanvas onSave={url => { setSigDataUrl(url); setSignatureSaved(true) }} />
                            ) : (
                              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                                <div className="border-2 border-emerald-200 bg-emerald-50/30 rounded-xl overflow-hidden p-2">
                                  <img src={sigDataUrl} alt="Signature" className="w-full h-[140px] object-contain bg-white rounded-lg border border-slate-100" />
                                </div>
                                <div className="flex items-center justify-between px-2">
                                  <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                                    <CheckCircle2 className="w-5 h-5" /> Signature securely captured
                                  </div>
                                  <Button type="button" variant="outline" size="sm" onClick={() => { setSignatureSaved(false); setSigDataUrl('') }} className="text-sm gap-2">
                                    <RotateCcw className="w-4 h-4" /> Redo
                                  </Button>
                                </div>
                              </motion.div>
                            )}
                          </div>
                        </motion.div>
                      )}

                      {signatureMode === 'bio' && (
                        <motion.div key="bio-panel" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm flex flex-col items-center gap-5 mt-2">
                            {!bioCaptured ? (
                              <>
                                <motion.div animate={bioScanning ? { scale: [1, 1.1, 1], opacity: [1, 0.7, 1] } : {}} transition={{ repeat: Infinity, duration: 1.5 }}
                                  className={`p-6 rounded-full transition-colors ${bioScanning ? 'bg-emerald-50 border-4 border-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-slate-50 border-4 border-slate-100'}`}>
                                  <Fingerprint className={`w-16 h-16 ${bioScanning ? 'text-emerald-500' : 'text-slate-400'}`} />
                                </motion.div>
                                <p className="text-slate-500 text-center font-medium">
                                  {bioScanning ? 'Scanning fingerprint... Please hold finger steady.' : 'Place finger on the biometric scanner and click start.'}
                                </p>
                                <Button type="button" onClick={startBio} disabled={bioScanning} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 h-11 mt-2">
                                  {bioScanning ? <><Loader2 className="w-5 h-5 animate-spin" /> Scanning...</> : <><Fingerprint className="w-5 h-5" /> Start Device Scan</>}
                                </Button>
                              </>
                            ) : (
                              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-4 py-4">
                                <div className="bg-emerald-100 border-4 border-emerald-200 p-6 rounded-full">
                                  <Fingerprint className="w-16 h-16 text-emerald-600" />
                                </div>
                                <div className="flex items-center gap-2 text-emerald-700 font-bold text-lg mt-2">
                                  <CheckCircle2 className="w-6 h-6" /> Biometric Captured
                                </div>
                                <Button type="button" variant="outline" onClick={() => setBioCaptured(false)} className="gap-2 mt-2">
                                  <RotateCcw className="w-4 h-4" /> Rescan Fingerprint
                                </Button>
                              </motion.div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* STICKY FOOTER - Navigation Actions */}
            <div className="p-6 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
              <Button variant="ghost" onClick={() => setStep(s => Math.max(0, s - 1))}
                className={`gap-2 text-slate-500 hover:text-slate-900 ${step === 0 ? 'invisible' : 'visible'}`}>
                <ChevronLeft className="w-4 h-4" /> Back
              </Button>

              {step < STEPS.length - 1 ? (
                <Button onClick={() => setStep(s => s + 1)} disabled={proceedDisabled}
                  className="gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 h-11 shadow-sm">
                  Proceed <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={!step4Valid}
                  className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 h-11 shadow-sm">
                  <UserPlus className="w-5 h-5" /> Register Consumer
                </Button>
              )}
            </div>

          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
