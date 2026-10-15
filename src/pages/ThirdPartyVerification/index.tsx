import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown, Search, Loader2,
  CheckCircle2, Clock, XCircle, AlertCircle, ArrowUp,
  FileText, User, MapPin, Phone, Calendar, Hash, ShieldCheck, Building2
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
interface VerificationResult {
  application_no: string
  applicant_name: string
  address: string
  phone?: string
  ward?: string
  zone?: string
  connection_type?: string
  verification_type?: string
  applied_date?: string
  verified_date?: string
  verified_by?: string
  department?: string
  status: string          // e.g. "Verified", "Pending", "Rejected", "Under Review"
  remarks?: string
  certificate_no?: string
  last_updated?: string
}

// ─── Status Config ────────────────────────────────────────────────────────────
type StatusKey = 'verified' | 'pending' | 'rejected' | 'under review' | 'default'

const STATUS_CONFIG: Record<StatusKey, { icon: React.ReactNode; bg: string; text: string; border: string; badge: string }> = {
  verified: {
    icon: <ShieldCheck size={20} />,
    bg: 'bg-green-50 dark:bg-green-950/30',
    text: 'text-green-700 dark:text-green-400',
    border: 'border-green-200 dark:border-green-800',
    badge: 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300',
  },
  pending: {
    icon: <Clock size={20} />,
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-800',
    badge: 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300',
  },
  rejected: {
    icon: <XCircle size={20} />,
    bg: 'bg-red-50 dark:bg-red-950/30',
    text: 'text-red-700 dark:text-red-400',
    border: 'border-red-200 dark:border-red-800',
    badge: 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300',
  },
  'under review': {
    icon: <AlertCircle size={20} />,
    bg: 'bg-blue-50 dark:bg-blue-950/30',
    text: 'text-blue-700 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-800',
    badge: 'bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300',
  },
  default: {
    icon: <FileText size={20} />,
    bg: 'bg-slate-50 dark:bg-slate-800/50',
    text: 'text-slate-700 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-700',
    badge: 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300',
  },
}

function getStatusConfig(status: string) {
  const key = status.toLowerCase() as StatusKey
  return STATUS_CONFIG[key] ?? STATUS_CONFIG.default
}

// ─── Detail Row ───────────────────────────────────────────────────────────────
function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
      <span className="text-primary flex-shrink-0 mt-0.5">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold mb-0.5">{label}</p>
        <p className="text-sm text-slate-800 dark:text-slate-100 font-medium">{value}</p>
      </div>
    </div>
  )
}

// ─── Third Party Verification Page ───────────────────────────────────────────
export default function ThirdPartyVerification() {
  const [applicationNo, setApplicationNo] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<VerificationResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [searched, setSearched] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  const handleSearch = async () => {
    const trimmed = applicationNo.trim()
    if (!trimmed) {
      inputRef.current?.focus()
      return
    }

    setLoading(true)
    setResult(null)
    setError(null)
    setSearched(false)

    try {
      // Replace with the real API endpoint; the app_no is passed as a query param
      const response = await fetch(
        `/api/third-party-verification?app_no=${encodeURIComponent(trimmed)}`,
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        }
      )

      if (!response.ok) {
        if (response.status === 404) {
          setError('No certificate found with this application number. Please check and try again.')
        } else {
          setError(`Server error (${response.status}). Please try again later.`)
        }
        return
      }

      const data: VerificationResult = await response.json()
      setResult(data)

      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch {
      setError('Unable to connect to the server. Please check your internet connection and try again.')
    } finally {
      setLoading(false)
      setSearched(true)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch()
  }

  const statusConfig = result ? getStatusConfig(result.status) : null

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">

      {/* Tricolor strip */}
      <div className="flex w-full" style={{ height: '4px' }}>
        <div className="flex-1" style={{ background: '#FF9933' }} />
      </div>

      {/* Header */}
      <header className="bg-white dark:bg-slate-900 py-4 px-4 md:px-6 xl:px-12 flex justify-between items-center border-b border-slate-100 dark:border-slate-800 transition-colors duration-300">
        <Link to="/" className="flex items-center gap-3 md:gap-5 group">
          <img
            src="/jal-board-logo.png"
            alt="Tripura Jal Board Logo"
            className="w-12 h-12 md:w-16 md:h-16 object-contain rounded-full border border-blue-900/10 dark:border-white/10 p-0.5 bg-white"
          />
          <div>
            <h1 className="text-xl md:text-3xl font-bold text-[#1a2f4c] dark:text-slate-100 tracking-tight leading-tight group-hover:text-primary transition-colors">
              TRIPURA JAL BOARD
            </h1>
            <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 font-bold tracking-widest uppercase mt-0.5">
              Government of Tripura
            </p>
          </div>
        </Link>

        <div className="hidden lg:flex items-center gap-3 p-1.5 dark:bg-white dark:rounded-lg dark:shadow-sm transition-colors duration-300">
          <img src="/right-logo-1.png" alt="Azadi ka Amrit Mahotsav" className="h-10 object-contain" />
          <img src="/right-logo-2.png" alt="Make in India" className="h-10 object-contain" />
          <img src="/right-logo-3.png" alt="Digital India" className="h-10 object-contain" />
          <img src="/ashok%20stambha.png" alt="Ashoka Stambha" className="h-10 object-contain" />
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 text-[#1a2f4c] dark:text-slate-200 font-semibold text-[13px] relative z-20 transition-colors duration-300">
        <div className="flex flex-col lg:flex-row lg:items-center justify-center max-w-[1600px] mx-auto px-4 lg:px-0">
          <Link to="/" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Home</Link>

          <div className="relative group">
            <button className="w-full lg:w-auto px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center justify-between lg:justify-center gap-1.5 text-left border-b lg:border-b-0 border-slate-100 dark:border-slate-800">
              Water Quality Dashboard <ChevronDown size={14} className="text-slate-400" />
            </button>
            <div className="lg:absolute top-full left-0 bg-slate-50 lg:bg-white dark:bg-slate-800 text-[#1a2f4c] dark:text-slate-200 lg:shadow-xl lg:border border-slate-200 dark:border-slate-700 min-w-[260px] hidden group-hover:block transition-all z-50 rounded-b-md overflow-hidden">
              <Link to="/water-quality/wtps" className="block px-8 lg:px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 border-b border-slate-100 dark:border-slate-700 text-[13px]">Test Report of WTPs</Link>
              <Link to="/water-quality/consumer-connections" className="block px-8 lg:px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 text-[13px]">Test Report of Consumer Connections</Link>
            </div>
          </div>

          <Link to="/track-application" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Track Application Status</Link>
          <Link to="/third-party-verification" className="px-4 py-3.5 text-primary border-b-2 border-primary bg-primary/5 dark:bg-primary/10 transition-colors text-left lg:text-center">
            Third Party Verification
          </Link>
          <Link to="/public-dashboard" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Public Dashboard</Link>
          <Link to="/consumer-login" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Consumer Login</Link>
          <a href="#" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Pay Bill</a>

          <div className="lg:ml-auto flex flex-col lg:flex-row">
            <Link to="/login" className="px-6 py-3.5 bg-orange-50 dark:bg-orange-950/20 lg:bg-transparent text-orange-600 dark:text-orange-400 hover:text-orange-700 hover:bg-orange-100 lg:hover:bg-slate-50 lg:dark:hover:bg-slate-800 transition-colors font-bold text-left lg:text-center lg:border-l border-slate-200 dark:border-slate-800">
              Department Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main className="flex-1 max-w-[900px] mx-auto w-full px-4 py-10">

        {/* Page Title */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 dark:bg-primary/20 text-primary px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
            <ShieldCheck size={12} />
            Public Service
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#1a2f4c] dark:text-slate-100 tracking-tight">
            Third Party Verification
          </h2>
          <p className="mt-2 text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">
            Enter your application number to verify the authenticity of a certificate or third-party connection approval issued by Tripura Jal Board.
          </p>
        </div>

        {/* Search Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden mb-8">
          {/* Card Header */}
          <div className="bg-primary py-3.5 px-6">
            <h3 className="text-white font-bold text-base flex items-center gap-2">
              <Search size={16} />
              Search Certificate
            </h3>
          </div>

          {/* Card Body */}
          <div className="p-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Hash size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  ref={inputRef}
                  id="verification-number-input"
                  type="text"
                  value={applicationNo}
                  onChange={e => setApplicationNo(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter Application No. ..."
                  autoComplete="off"
                  spellCheck={false}
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  aria-label="Application number for verification"
                />
              </div>
              <button
                id="verify-search-btn"
                onClick={handleSearch}
                disabled={loading || !applicationNo.trim()}
                className="flex items-center justify-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white font-semibold text-sm rounded-lg transition-all duration-200 active:scale-95 disabled:cursor-not-allowed whitespace-nowrap shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Searching&hellip;
                  </>
                ) : (
                  <>
                    <Search size={15} />
                    Search
                  </>
                )}
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
              Example: <span className="font-mono text-slate-600 dark:text-slate-400">TJB/2024/001234</span>
            </p>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 animate-pulse space-y-4">
            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
          </div>
        )}

        {/* Error State */}
        {!loading && searched && error && (
          <div ref={resultRef} className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl p-6 flex items-start gap-4">
            <XCircle size={22} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-700 dark:text-red-400 text-sm mb-1">Certificate Not Found</p>
              <p className="text-red-600 dark:text-red-300 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Result Card */}
        {!loading && result && statusConfig && (
          <div ref={resultRef} className={`rounded-xl border ${statusConfig.border} ${statusConfig.bg} shadow-sm overflow-hidden transition-all duration-300`}>

            {/* Result Header */}
            <div className="px-6 py-4 border-b border-inherit flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className={`${statusConfig.text}`}>{statusConfig.icon}</span>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Verification Status</p>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{result.application_no}</p>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold ${statusConfig.badge}`}>
                {statusConfig.icon}
                {result.status}
              </span>
            </div>

            {/* Certificate No banner (if present) */}
            {result.certificate_no && (
              <div className="mx-6 mt-4 px-4 py-3 bg-primary/5 dark:bg-primary/10 border border-primary/20 dark:border-primary/30 rounded-lg flex items-center gap-3">
                <ShieldCheck size={18} className="text-primary flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Certificate No.</p>
                  <p className="text-sm font-bold text-primary font-mono">{result.certificate_no}</p>
                </div>
              </div>
            )}

            {/* Result Details */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 bg-white dark:bg-slate-900">
              <div>
                <DetailRow
                  icon={<User size={15} />}
                  label="Applicant Name"
                  value={result.applicant_name}
                />
                <DetailRow
                  icon={<MapPin size={15} />}
                  label="Address"
                  value={result.address}
                />
                <DetailRow
                  icon={<Phone size={15} />}
                  label="Phone"
                  value={result.phone}
                />
                <DetailRow
                  icon={<Hash size={15} />}
                  label="Ward / Zone"
                  value={[result.ward, result.zone].filter(Boolean).join(' / ')}
                />
              </div>
              <div>
                <DetailRow
                  icon={<FileText size={15} />}
                  label="Connection Type"
                  value={result.connection_type}
                />
                <DetailRow
                  icon={<ShieldCheck size={15} />}
                  label="Verification Type"
                  value={result.verification_type}
                />
                <DetailRow
                  icon={<Calendar size={15} />}
                  label="Date Applied"
                  value={result.applied_date}
                />
                <DetailRow
                  icon={<CheckCircle2 size={15} />}
                  label="Verified On"
                  value={result.verified_date}
                />
                <DetailRow
                  icon={<User size={15} />}
                  label="Verified By"
                  value={result.verified_by}
                />
                <DetailRow
                  icon={<Building2 size={15} />}
                  label="Department"
                  value={result.department}
                />
                <DetailRow
                  icon={<Clock size={15} />}
                  label="Last Updated"
                  value={result.last_updated}
                />
                {result.remarks && (
                  <div className="flex items-start gap-3 py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
                    <span className="text-primary flex-shrink-0 mt-0.5"><AlertCircle size={15} /></span>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold mb-0.5">Remarks</p>
                      <p className="text-sm text-slate-800 dark:text-slate-100 font-medium">{result.remarks}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Verification Progress Timeline */}
            <div className="px-6 pb-6 bg-white dark:bg-slate-900">
              <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold mb-4">Verification Progress</p>
              <div className="flex items-center gap-0">
                {(['Submitted', 'Under Review', 'Verified', 'Completed'] as const).map((step, idx) => {
                  const statusLower = result.status.toLowerCase()
                  const stepIndex = ['submitted', 'under review', 'verified', 'completed'].indexOf(step.toLowerCase())
                  const currentIndex = ['submitted', 'under review', 'verified', 'completed'].indexOf(statusLower)
                  const isActive = stepIndex <= currentIndex
                  const isCurrent = stepIndex === currentIndex

                  return (
                    <div key={step} className="flex items-center flex-1 last:flex-none">
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                          isCurrent
                            ? 'border-primary bg-primary text-white shadow-md shadow-primary/30'
                            : isActive
                            ? 'border-primary/60 bg-primary/10 text-primary'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-400'
                        }`}>
                          {isActive ? <CheckCircle2 size={14} /> : idx + 1}
                        </div>
                        <span className={`mt-1.5 text-[10px] font-semibold text-center leading-tight ${
                          isCurrent ? 'text-primary' : isActive ? 'text-slate-600 dark:text-slate-300' : 'text-slate-400'
                        }`}>{step}</span>
                      </div>
                      {idx < 3 && (
                        <div className={`flex-1 h-0.5 mx-1 mb-5 transition-all ${isActive && stepIndex < currentIndex ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-700'}`} />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Empty / Initial State */}
        {!loading && !searched && (
          <div className="text-center py-16 text-slate-400 dark:text-slate-500">
            <ShieldCheck size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-sm font-medium">Enter your application number above to verify a certificate</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#185e6d] dark:bg-[#0b2930] text-white py-6 mt-auto transition-colors duration-300">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 relative">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#8abdc8] dark:text-[#5f8c96]">
            <p>Copyright &copy; 2026 - All Rights Reserved - Tripura Jal Board | Government of Tripura</p>
            <div className="flex items-center gap-5 p-1 dark:bg-white dark:rounded transition-colors duration-300">
              <img src="/right-logo-1.png" alt="Emblem 1" className="h-6 object-contain" />
              <img src="/right-logo-2.png" alt="Emblem 2" className="h-6 object-contain" />
              <img src="/right-logo-3.png" alt="Emblem 3" className="h-6 object-contain" />
            </div>
          </div>

          <button
            className="absolute right-6 -top-5 w-10 h-10 bg-[#185e6d] dark:bg-[#0b2930] rounded-full flex items-center justify-center text-white border border-[#2d8799] dark:border-[#1e616f] hover:bg-[#227282] dark:hover:bg-[#154e59] hover:scale-105 transition-all shadow-lg"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll to top"
          >
            <ArrowUp size={20} />
          </button>
        </div>
      </footer>
    </div>
  )
}
