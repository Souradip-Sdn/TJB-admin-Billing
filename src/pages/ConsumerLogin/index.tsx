import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Phone, ArrowLeft, RefreshCw, ShieldCheck, Loader2, Droplets, BarChart2, Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const OTP_LENGTH = 6
const RESEND_COUNTDOWN = 30

export default function ConsumerLogin() {
  const navigate = useNavigate()

  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [sendingOtp, setSendingOtp] = useState(false)
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''))
  const [verifying, setVerifying] = useState(false)
  const [countdown, setCountdown] = useState(RESEND_COUNTDOWN)
  const [resending, setResending] = useState(false)
  const otpRefs = useRef<(HTMLInputElement | null)[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  function startCountdown() {
    setCountdown(RESEND_COUNTDOWN)
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(timerRef.current!); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current) }, [])

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault()
    if (phone.length !== 10) { toast.error('Please enter a valid 10-digit mobile number.'); return }
    
    // Development Bypass
    if (import.meta.env.DEV && phone === '9999999999') {
      toast.success('OTP sent (Dev Bypass: Use 123456)')
      setStep('otp')
      startCountdown()
      setTimeout(() => otpRefs.current[0]?.focus(), 100)
      return
    }

    setSendingOtp(true)
    try {
      const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
      const endpoint = (import.meta.env.VITE_API_ENDPOINT_FOR_CONSUMER_OTP_SEND ?? '').replace(/^\/+/, '')
      if (!baseUrl || !endpoint) throw new Error('OTP send API not configured. Check VITE_API_BASE_URL and VITE_API_ENDPOINT_FOR_CONSUMER_OTP_SEND in .env')
      const res = await fetch(`${baseUrl}/${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile_no: phone }),
      })
      let body: any = {}
      try { body = await res.json() } catch { }
      if (!res.ok) throw new Error(body?.message || body?.error || `Request failed (HTTP ${res.status})`)
      toast.success(body?.message || `OTP sent to +91 ${phone}`)
      setStep('otp')
      startCountdown()
      setTimeout(() => otpRefs.current[0]?.focus(), 100)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSendingOtp(false)
    }
  }

  async function handleResend() {
    if (countdown > 0) return
    setResending(true)
    try {
      const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
      const endpoint = (import.meta.env.VITE_API_ENDPOINT_FOR_CONSUMER_OTP_SEND ?? '').replace(/^\/+/, '')
      const res = await fetch(`${baseUrl}/${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile_no: phone }),
      })
      let body: any = {}
      try { body = await res.json() } catch { }
      if (!res.ok) throw new Error(body?.message || `Failed (HTTP ${res.status})`)
      toast.success(body?.message || `OTP resent to +91 ${phone}`)
      startCountdown()
      setOtp(Array(OTP_LENGTH).fill(''))
      setTimeout(() => otpRefs.current[0]?.focus(), 100)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setResending(false)
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    const otpString = otp.join('')
    if (otpString.length !== OTP_LENGTH) { toast.error('Please enter the complete OTP.'); return }
    
    // Development Bypass
    if (import.meta.env.DEV && phone === '9999999999' && otpString === '123456') {
      sessionStorage.setItem('consumer_token', 'dev-bypass-token')
      toast.success('Login successful (Dev Bypass)! Welcome.')
      navigate('/consumer/dashboard')
      return
    }

    setVerifying(true)
    try {
      const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
      const endpoint = (import.meta.env.VITE_API_ENDPOINT_FOR_CONSUMER_OTP_VERIFY ?? '').replace(/^\/+/, '')
      if (!baseUrl || !endpoint) throw new Error('OTP verify API not configured. Check VITE_API_ENDPOINT_FOR_CONSUMER_OTP_VERIFY in .env')
      const res = await fetch(`${baseUrl}/${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile_no: phone, otp: otpString }),
      })
      let body: any = {}
      try { body = await res.json() } catch { }
      if (!res.ok) throw new Error(body?.message || body?.error || `Verification failed (HTTP ${res.status})`)
      const token: string = body?.session?.access_token || body?.access_token || body?.token || body?.jwt || ''
      if (token) sessionStorage.setItem('consumer_token', token)
      toast.success(body?.message || 'Login successful! Welcome.')
      navigate('/consumer/dashboard')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setVerifying(false)
    }
  }

  function handleOtpChange(idx: number, val: string) {
    if (!/^\d*$/.test(val)) return
    const next = [...otp]
    next[idx] = val.slice(-1)
    setOtp(next)
    if (val && idx < OTP_LENGTH - 1) otpRefs.current[idx + 1]?.focus()
  }

  function handleOtpKeyDown(idx: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) otpRefs.current[idx - 1]?.focus()
    if (e.key === 'ArrowLeft' && idx > 0) otpRefs.current[idx - 1]?.focus()
    if (e.key === 'ArrowRight' && idx < OTP_LENGTH - 1) otpRefs.current[idx + 1]?.focus()
  }

  function handleOtpPaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH)
    if (!pasted) return
    const next = Array(OTP_LENGTH).fill('')
    pasted.split('').forEach((c, i) => { next[i] = c })
    setOtp(next)
    otpRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus()
  }

  const isOtpComplete = otp.every(d => d !== '')

  return (
    <div className="flex min-h-screen">
      {/* Left Side */}
      <div
        className="hidden lg:flex w-1/2 items-center justify-center p-12 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f5c75 0%, #0a3d50 60%, #072d3b 100%)' }}
      >
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0,50 C30,80 70,20 100,50 L100,100 L0,100 Z" fill="white" />
          </svg>
        </div>
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #7dd3e8, transparent)' }} />
        <div className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #a5d8e8, transparent)' }} />

        <div className="max-w-lg space-y-8 relative z-10 text-center">
          <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-full shadow-xl"
            style={{ background: 'rgba(255,255,255,0.95)' }}>
            <img src="/jal-board-logo.png" alt="Tripura Jal Board" className="h-full w-full rounded-full object-cover" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">Tripura Jal Board</h1>
            <h2 className="text-lg font-semibold opacity-90">Government of Tripura</h2>
          </div>
          <p className="text-lg opacity-80 leading-relaxed">
            Access your water bill, track usage, and manage your consumer account securely.
          </p>
          <div className="flex justify-center gap-8 text-sm opacity-70 pt-2">
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center">
                <Droplets className="w-5 h-5" />
              </div>
              <span>Bill Payment</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center">
                <BarChart2 className="w-5 h-5" />
              </div>
              <span>Usage History</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <span>Alerts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex w-full lg:w-1/2 flex-col justify-center items-center p-8 bg-background">
        <div className="w-full max-w-md space-y-6">

          <div className="lg:hidden flex justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-muted p-2 shadow-md">
              <img src="/jal-board-logo.png" alt="Tripura Jal Board" className="h-full w-auto" />
            </div>
          </div>

          <Link to="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group w-fit">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Back to Home
          </Link>

          {/* Phone Step */}
          {step === 'phone' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-3xl font-semibold tracking-tight">Consumer Login</h2>
                <p className="text-sm text-muted-foreground">Enter your registered mobile number to receive a one-time password.</p>
              </div>

              <form onSubmit={handleSendOtp} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="consumer-phone" className="text-sm font-medium">Mobile Number</Label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2 text-muted-foreground pointer-events-none select-none">
                      <Phone className="w-4 h-4" />
                      <span className="text-sm font-semibold border-r border-border pr-2.5 mr-0.5">+91</span>
                    </div>
                    <Input
                      id="consumer-phone"
                      type="tel"
                      inputMode="numeric"
                      placeholder="10-digit mobile number"
                      className="pl-[5.5rem] h-12 text-base tracking-wide"
                      maxLength={10}
                      value={phone}
                      onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                      autoFocus
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">We will send a 6-digit OTP to this number.</p>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold text-white"
                  style={{ background: phone.length === 10 ? '#0f5c75' : undefined }}
                  disabled={sendingOtp || phone.length !== 10}
                >
                  {sendingOtp
                    ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending OTP...</>
                    : 'Send OTP'
                  }
                </Button>
              </form>

              <p className="text-center text-xs text-muted-foreground border-t border-border pt-5">
                Department staff?{' '}
                <Link to="/login" className="font-semibold hover:underline" style={{ color: '#0f5c75' }}>
                  Department Login
                </Link>
              </p>
            </div>
          )}

          {/* OTP Step */}
          {step === 'otp' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-xl" style={{ background: '#e6f3f7' }}>
                    <ShieldCheck className="w-5 h-5" style={{ color: '#0f5c75' }} />
                  </div>
                  <h2 className="text-3xl font-semibold tracking-tight">Verify OTP</h2>
                </div>
                <p className="text-sm text-muted-foreground">
                  A 6-digit OTP has been sent to <span className="font-semibold text-foreground">+91 {phone}</span>.
                </p>
              </div>

              <form onSubmit={handleVerify} className="space-y-6">
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Enter OTP</Label>
                  <div className="flex gap-2.5 justify-between" onPaste={handleOtpPaste}>
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={el => { otpRefs.current[idx] = el }}
                        id={`otp-digit-${idx}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={e => handleOtpChange(idx, e.target.value)}
                        onKeyDown={e => handleOtpKeyDown(idx, e)}
                        style={{
                          width: '3.2rem', height: '3.5rem',
                          textAlign: 'center', fontSize: '1.4rem', fontWeight: 700,
                          borderRadius: '0.75rem', outline: 'none',
                          border: `2px solid ${digit ? '#0f5c75' : '#e5e7eb'}`,
                          background: digit ? '#e6f3f7' : 'white',
                          color: digit ? '#0f5c75' : '#171717',
                          transition: 'all 0.15s ease',
                          boxShadow: 'none',
                        }}
                        onFocus={e => { e.target.style.borderColor = '#0f5c75'; e.target.style.boxShadow = '0 0 0 3px rgba(15,92,117,0.15)' }}
                        onBlur={e => { e.target.style.boxShadow = 'none'; if (!digit) e.target.style.borderColor = '#e5e7eb' }}
                        aria-label={`OTP digit ${idx + 1}`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">Tip: You can paste the OTP directly into the boxes.</p>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold text-white"
                  style={{ background: isOtpComplete ? '#0f5c75' : undefined }}
                  disabled={verifying || !isOtpComplete}
                >
                  {verifying
                    ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...</>
                    : 'Verify and Login'
                  }
                </Button>
              </form>

              <div className="flex items-center justify-between text-sm border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone')
                    setOtp(Array(OTP_LENGTH).fill(''))
                    if (timerRef.current) clearInterval(timerRef.current)
                  }}
                  className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Change number
                </button>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={countdown > 0 || resending}
                  className="flex items-center gap-1.5 font-medium transition-colors"
                  style={{ color: countdown > 0 ? '#9ca3af' : '#0f5c75', cursor: countdown > 0 ? 'not-allowed' : 'pointer' }}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-xs text-muted-foreground pt-2">
            Copyright {new Date().getFullYear()} Tripura Jal Board. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}
