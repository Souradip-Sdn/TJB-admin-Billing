import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  UserPlus, Phone, MapPin, Hash, Building2, Calendar,
  CreditCard, ShieldCheck, Fingerprint, PenLine, X,
  CheckCircle2, Loader2, AlertCircle, RotateCcw, Send,
  ChevronRight, Home, Layers, Check, ChevronLeft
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
  consumerName: string
  mobileNo: string
  address: string
  houseNo: string
  holdingNo: string
  wardNo: string
  connectionType: string
  rationCardNo: string
  cardCategory: string
  dateOfConnection: string
  aadhaarNo: string
  aadhaarOtp: string
}

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSubmit?: (data: FormData) => void
}

function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const digits = value.padEnd(6, '').split('').slice(0, 6)

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus()
  }

  const handleChange = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[i] = d
    onChange(next.join(''))
    if (d && i < 5) inputs.current[i + 1]?.focus()
  }

  return (
    <div className="flex gap-3 justify-center">
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={el => { inputs.current[i] = el }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digits[i] || ''}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKey(i, e)}
          className="w-12 h-14 text-center text-xl font-semibold border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all border-slate-200 shadow-sm"
        />
      ))}
    </div>
  )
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
  { title: 'Basic Info', desc: 'Personal & location details' },
  { title: 'Aadhaar eKYC', desc: 'Identity verification' },
  { title: 'Authentication', desc: 'Signature or biometrics' }
]

function VerticalStepBar({ current }: { current: number }) {
  return (
    <div className="space-y-6">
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
                <div className={`w-0.5 h-12 mt-2 rounded-full ${isPast ? 'bg-emerald-500/50' : 'bg-slate-800'}`} />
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
    <div className="space-y-1.5">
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
  const [form, setForm] = useState<FormData>({
    consumerName: '', mobileNo: '', address: '', houseNo: '', holdingNo: '',
    wardNo: '', connectionType: '', rationCardNo: '', cardCategory: '',
    dateOfConnection: '', aadhaarNo: '', aadhaarOtp: '',
  })
  const [otpSent, setOtpSent] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [otpLoading, setOtpLoading] = useState(false)
  const [verifyLoading, setVerifyLoading] = useState(false)
  const [otpError, setOtpError] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [signatureMode, setSignatureMode] = useState<'none' | 'sign' | 'bio'>('none')
  const [signatureSaved, setSignatureSaved] = useState(false)
  const [bioScanning, setBioScanning] = useState(false)
  const [bioCaptured, setBioCaptured] = useState(false)
  const [sigDataUrl, setSigDataUrl] = useState('')

  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  const set = (k: keyof FormData) => (v: string) => setForm(f => ({ ...f, [k]: v }))

  const resetDialog = useCallback(() => {
    setStep(0)
    setForm({
      consumerName: '', mobileNo: '', address: '', houseNo: '', holdingNo: '',
      wardNo: '', connectionType: '', rationCardNo: '', cardCategory: '',
      dateOfConnection: '', aadhaarNo: '', aadhaarOtp: ''
    })
    setOtpSent(false); setOtpVerified(false); setOtpError(''); setCountdown(0)
    setSignatureMode('none'); setSignatureSaved(false); setBioCaptured(false); setSigDataUrl('')
  }, [])

  const handleOpenChange = (v: boolean) => { if (!v) resetDialog(); onOpenChange(v) }

  const sendOtp = async () => {
    if (form.aadhaarNo.replace(/\s/g, '').length !== 12) { setOtpError('Please enter a valid 12-digit Aadhaar number.'); return }
    setOtpError(''); setOtpLoading(true)
    await new Promise(r => setTimeout(r, 1400))
    setOtpLoading(false); setOtpSent(true); setCountdown(30)
  }

  const verifyOtp = async () => {
    if (form.aadhaarOtp.length !== 6) { setOtpError('Enter the 6-digit OTP.'); return }
    setOtpError(''); setVerifyLoading(true)
    await new Promise(r => setTimeout(r, 1200))
    setVerifyLoading(false); setOtpVerified(true)
  }

  const startBio = async () => {
    setBioScanning(true)
    await new Promise(r => setTimeout(r, 2500))
    setBioScanning(false); setBioCaptured(true)
  }

  const handleSubmit = () => { onSubmit?.(form); handleOpenChange(false) }

  const step0Valid = !!(form.consumerName && form.mobileNo && form.address && form.wardNo && form.connectionType && form.dateOfConnection)
  const step1Valid = otpVerified
  const step2Valid = signatureSaved || bioCaptured
  const wards = Array.from({ length: 35 }, (_, i) => String(i + 1))

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[95vw] sm:max-w-5xl p-0 overflow-hidden border-0 shadow-2xl bg-white" showCloseButton={false}>
        <div className="flex flex-col md:flex-row h-full max-h-[90vh] min-h-[650px]">

          {/* LEFT SIDEBAR - Navigation & Progress */}
          <div className="w-full md:w-[320px] bg-slate-950 p-8 flex flex-col shrink-0 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-900/20 to-transparent pointer-events-none" />

            <button onClick={() => handleOpenChange(false)}
              className="absolute top-4 right-4 md:hidden text-white/70 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10 z-10">
              <X className="w-5 h-5" />
            </button>

            <div className="relative z-10 mb-12">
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
            <div className="flex-1 overflow-y-auto p-8 md:p-10">
              <AnimatePresence mode="wait">

                {/* STEP 0: BASIC INFO */}
                {step === 0 && (
                  <motion.div key="step0" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-6 max-w-3xl">

                    <div className="mb-6 border-b pb-4">
                      <h2 className="text-xl font-bold text-slate-800">Consumer Details</h2>
                      <p className="text-sm text-slate-500 mt-1">Please provide accurate contact and location information.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <Field label="Consumer Name" icon={UserPlus} required>
                        <Input id="consumer-name" placeholder="Enter Consumer Name" value={form.consumerName}
                          onChange={e => set('consumerName')(e.target.value)}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500" />
                      </Field>
                      <Field label="Mobile No" icon={Phone} required>
                        <Input id="consumer-mobile" type="tel" placeholder="10-digit number" value={form.mobileNo} maxLength={10}
                          onChange={e => set('mobileNo')(e.target.value.replace(/\D/g, ''))}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500" />
                      </Field>
                    </div>

                    <Field label="Full Address" icon={MapPin} required>
                      <Input id="consumer-address" placeholder="Enter complete residential address" value={form.address}
                        onChange={e => set('address')(e.target.value)}
                        className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500" />
                    </Field>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="lg:col-span-1">
                        <Field label="House No" icon={Home}>
                          <Input id="consumer-house-no" placeholder="House #" value={form.houseNo}
                            onChange={e => set('houseNo')(e.target.value)}
                            className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500" />
                        </Field>
                      </div>
                      <div className="lg:col-span-1">
                        <Field label="Holding No" icon={Layers}>
                          <Input id="consumer-holding-no" placeholder="Holding #" value={form.holdingNo}
                            onChange={e => set('holdingNo')(e.target.value)}
                            className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500" />
                        </Field>
                      </div>
                      <div className="lg:col-span-2">
                        <Field label="Ward No" icon={Hash} required>
                          <Select value={form.wardNo} onValueChange={set('wardNo')}>
                            <SelectTrigger id="consumer-ward" className="bg-white border-slate-200">
                              <SelectValue placeholder="Select Ward" />
                            </SelectTrigger>
                            <SelectContent className="max-h-48">
                              {wards.map(w => <SelectItem key={w} value={w}>Ward {w}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </Field>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <Field label="Connection Type" icon={Building2} required>
                        <Select value={form.connectionType} onValueChange={set('connectionType')}>
                          <SelectTrigger id="consumer-connection-type" className="bg-white border-slate-200">
                            <SelectValue placeholder="Select Type" />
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
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500" />
                      </Field>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-5 bg-slate-100/50 rounded-xl border border-slate-200 border-dashed mt-4">
                      <Field label="Ration Card No (Optional)" icon={CreditCard}>
                        <Input id="consumer-ration-card" placeholder="Enter Ration Card No" value={form.rationCardNo}
                          onChange={e => set('rationCardNo')(e.target.value)}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500" />
                      </Field>
                      <Field label="Card Category" icon={CreditCard}>
                        <Select value={form.cardCategory} onValueChange={set('cardCategory')}>
                          <SelectTrigger id="consumer-card-category" className="bg-white border-slate-200">
                            <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="APL">APL – Above Poverty Line</SelectItem>
                            <SelectItem value="BPL">BPL – Below Poverty Line</SelectItem>
                            <SelectItem value="AAY">AAY – Antyodaya Anna Yojana</SelectItem>
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>
                  </motion.div>
                )}

                {/* STEP 1: AADHAAR KYC */}
                {step === 1 && (
                  <motion.div key="step1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-6 max-w-2xl">

                    <div className="mb-6 border-b pb-4">
                      <h2 className="text-xl font-bold text-slate-800">Aadhaar Verification</h2>
                      <p className="text-sm text-slate-500 mt-1">Authenticate identity using Aadhaar-linked mobile OTP.</p>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 flex items-start gap-4">
                      <div className="bg-blue-100 p-2.5 rounded-lg shrink-0 mt-0.5"><ShieldCheck className="w-6 h-6 text-blue-600" /></div>
                      <div>
                        <p className="font-semibold text-blue-900">Aadhaar-based eKYC</p>
                        <p className="text-sm text-blue-700/80 mt-1">An OTP will be sent directly to the mobile number registered with the UIDAI Aadhaar database.</p>
                      </div>
                    </div>

                    <Field label="Aadhaar Number" icon={CreditCard} required>
                      <div className="flex gap-3">
                        <Input id="aadhaar-number" placeholder="XXXX XXXX XXXX" maxLength={14} value={form.aadhaarNo}
                          disabled={otpSent && !otpVerified}
                          onChange={e => {
                            const raw = e.target.value.replace(/\D/g, '').slice(0, 12)
                            const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ')
                            set('aadhaarNo')(formatted); setOtpError('')
                          }}
                          className="bg-white border-slate-200 focus:ring-2 focus:ring-blue-500 font-mono text-lg tracking-wider flex-1 py-6" />

                        {!otpVerified && (
                          <Button type="button" onClick={sendOtp} disabled={otpLoading || (otpSent && countdown > 0)}
                            className="h-auto px-6 gap-2 bg-slate-900 hover:bg-slate-800 text-white shadow-sm shrink-0">
                            {otpLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                              <><Send className="w-4 h-4" /> {otpSent ? (countdown > 0 ? `Resend (${countdown}s)` : 'Resend OTP') : 'Send OTP'}</>
                            )}
                          </Button>
                        )}
                      </div>
                    </Field>

                    <AnimatePresence>
                      {otpSent && !otpVerified && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-5 mt-2">
                            <p className="text-sm text-center text-slate-600 font-medium">Enter the 6-digit OTP sent to your mobile</p>
                            <OtpInput value={form.aadhaarOtp} onChange={set('aadhaarOtp')} />
                            {otpError && (
                              <div className="flex items-center gap-1.5 text-red-600 text-sm justify-center font-medium">
                                <AlertCircle className="w-4 h-4" /> {otpError}
                              </div>
                            )}
                            <div className="flex justify-center pt-2">
                              <Button type="button" onClick={verifyOtp} disabled={verifyLoading || form.aadhaarOtp.length !== 6}
                                className="gap-2 bg-blue-600 hover:bg-blue-700 text-white px-10 h-11">
                                {verifyLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                                Verify Aadhaar OTP
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <AnimatePresence>
                      {otpVerified && (
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                          className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-center gap-4 mt-2">
                          <div className="bg-emerald-100 p-2 rounded-full">
                            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                          </div>
                          <div>
                            <p className="font-semibold text-emerald-900">Verified Successfully</p>
                            <p className="text-sm text-emerald-700 mt-0.5">eKYC completed and identity securely confirmed.</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {otpError && !otpSent && (
                      <div className="flex items-center gap-1.5 text-red-600 text-sm font-medium">
                        <AlertCircle className="w-4 h-4" /> {otpError}
                      </div>
                    )}
                  </motion.div>
                )}

                {/* STEP 2: SIGNATURE / BIOMETRIC */}
                {step === 2 && (
                  <motion.div key="step2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-6 max-w-2xl">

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

              {step < 2 ? (
                <Button onClick={() => setStep(s => s + 1)} disabled={step === 0 ? !step0Valid : !step1Valid}
                  className="gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 h-11 shadow-sm">
                  Proceed <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={!step2Valid}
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