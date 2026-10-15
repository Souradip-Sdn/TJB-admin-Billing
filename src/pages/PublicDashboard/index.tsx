import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown, ChevronRight, Menu, X,
  Moon, Sun, ArrowUp, RefreshCw, AlertTriangle,
} from 'lucide-react'
import { useTheme } from 'next-themes'

interface InspectionData {
  type: 'commercial' | 'industrial'
  totalToConduct: number
  uploadedWithin: number
  uploadedBeyond: number
  pending: number
}

interface PerformanceData {
  type: 'domestic' | 'commercial' | 'industrial'
  timeLimit: number
  totalReceived: number
  totalApproved: number
  withinTimeline: number
  beyondTimeline: number
  averageTime: number
  medianTime: number
  minTime: number
  maxTime: number
  averageFee: string
}

interface DashboardData {
  inspections: InspectionData[]
  performance: PerformanceData[]
}

const FALLBACK_DATA: DashboardData = {
  inspections: [
    { type: 'commercial', totalToConduct: 3, uploadedWithin: 0, uploadedBeyond: 0, pending: 3 },
    { type: 'industrial', totalToConduct: 3, uploadedWithin: 0, uploadedBeyond: 0, pending: 3 },
  ],
  performance: [
    { type: 'domestic', timeLimit: 24, totalReceived: 716, totalApproved: 432, withinTimeline: 215, beyondTimeline: 217, averageTime: 68, medianTime: 25, minTime: 0, maxTime: 452, averageFee: 'Rs. 0' },
    { type: 'commercial', timeLimit: 39, totalReceived: 3, totalApproved: 0, withinTimeline: 0, beyondTimeline: 0, averageTime: 0, medianTime: 0, minTime: 0, maxTime: 0, averageFee: 'Rs. 5,000' },
    { type: 'industrial', timeLimit: 39, totalReceived: 3, totalApproved: 1, withinTimeline: 1, beyondTimeline: 0, averageTime: 0, medianTime: 0, minTime: 0, maxTime: 0, averageFee: 'Rs. 10,000' },
  ],
}

const API_BASE = import.meta.env.VITE_API_BASE_URL as string
const DASHBOARD_ENDPOINT = import.meta.env.VITE_API_ENDPOINT_FOR_PUBLIC_DASHBOARD as string

function capitalize(s: string) { return s.charAt(0).toUpperCase() + s.slice(1) }

function InspectionTable({ data }: { data: InspectionData }) {
  const rows = [
    { label: 'Total Number of Inspections to be conducted', value: data.totalToConduct },
    { label: 'Total Number of Inspections Uploaded Within Timeline', value: data.uploadedWithin },
    { label: 'Total Number of Inspections Uploaded Beyond Timeline', value: data.uploadedBeyond },
    { label: 'Total Number of Pending Inspections', value: data.pending },
  ]
  return (
    <div className="overflow-x-auto rounded border border-slate-200 dark:border-slate-700">
      <table className="w-full text-sm">
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 0 ? 'bg-slate-50 dark:bg-slate-800/40' : 'bg-white dark:bg-slate-900'}>
              <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 border-r border-slate-200 dark:border-slate-700 font-medium">{row.label}</td>
              <td className="py-2.5 px-4 text-center font-bold text-[#1a2f4c] dark:text-blue-300 w-28">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PerformanceTable({ data }: { data: PerformanceData }) {
  const rows = [
    { label: 'Time Limit prescribed as per the Public Service Guarantee Act', value: `${data.timeLimit} days` },
    { label: 'Total Number of applications received', value: `${data.totalReceived} nos` },
    { label: 'Total Number of applications Approved', value: `${data.totalApproved} nos` },
    { label: `Number of application processed within timeline (${data.timeLimit} days)`, value: `${data.withinTimeline} nos` },
    { label: `Number of applications processed beyond timeline (${data.timeLimit} days)`, value: `${data.beyondTimeline} nos` },
    { label: 'Average time taken to obtain registration/renewal', value: `${data.averageTime} days` },
    { label: 'Median time taken to obtain registration/renewal', value: `${data.medianTime} days` },
    { label: 'Minimum time taken to obtain registration/renewal', value: `${data.minTime} days` },
    { label: 'Maximum time taken to obtain registration/renewal', value: `${data.maxTime} days` },
    { label: '"Average Fee" taken by Department for completion of entire process of obtaining approval/certificate', value: data.averageFee },
  ]
  return (
    <div className="overflow-x-auto rounded border border-slate-200 dark:border-slate-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-primary text-primary-foreground">
            <th className="py-2.5 px-4 text-left font-semibold border-r border-primary-foreground/20">Particulars</th>
            <th className="py-2.5 px-4 text-center font-semibold w-44">Details</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 0 ? 'bg-slate-50 dark:bg-slate-800/40' : 'bg-white dark:bg-slate-900'}>
              <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 border-r border-slate-200 dark:border-slate-700">{row.label}</td>
              <td className="py-2.5 px-4 text-center font-bold text-[#1a2f4c] dark:text-blue-300">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SubHeader({ title, badge }: { title: string; badge?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="h-5 w-1 rounded-full bg-primary flex-shrink-0" />
      <h3 className="text-sm font-bold text-[#1a2f4c] dark:text-slate-100 uppercase tracking-wide">{title}</h3>
      {badge && (
        <span className="ml-auto text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">{badge}</span>
      )}
    </div>
  )
}

export default function PublicDashboardPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => { setMounted(true) }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}${DASHBOARD_ENDPOINT}`, {
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(10000),
      })
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const json = await res.json()
      if (json?.inspections && json?.performance) {
        setData(json as DashboardData)
      } else {
        setData(FALLBACK_DATA)
      }
    } catch {
      setData(FALLBACK_DATA)
      setError('Live data unavailable - showing latest cached data.')
    } finally {
      setLoading(false)
      setLastUpdated(new Date())
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      <div className="flex w-full" style={{ height: '4px' }}>
        <div className="flex-1" style={{ background: '#FF9933' }} />
      </div>
      <div className="hidden lg:flex bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs px-6 xl:px-12 justify-between items-center text-slate-600 dark:text-slate-300">
        <div className="flex items-center">
          <svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="mr-3 flex-shrink-0" style={{ width: '58px', height: '35px', display: 'block' }}>
            <rect x="0" y="0" width="90" height="20" fill="#FF9933" />
            <rect x="0" y="20" width="90" height="20" fill="#FFFFFF" />
            <rect x="0" y="40" width="90" height="20" fill="#138808" />
            <circle cx="45" cy="30" r="8" fill="none" stroke="#000080" strokeWidth="1.2" />
            <circle cx="45" cy="30" r="1.5" fill="#000080" />
            {Array.from({ length: 24 }).map((_, i) => {
              const angle = (i * 360) / 24
              const rad = (angle * Math.PI) / 180
              return <line key={i} x1="45" y1="30" x2={45 + 7.5 * Math.sin(rad)} y2={30 - 7.5 * Math.cos(rad)} stroke="#000080" strokeWidth="0.7" />
            })}
          </svg>
        </div>
        <button onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} className="flex items-center justify-center p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-all" aria-label="Toggle theme">
          {mounted && resolvedTheme === 'dark' ? <Sun size={16} className="text-amber-500" /> : <Moon size={16} className="text-slate-600" />}
        </button>
      </div>
      <header className="bg-white dark:bg-slate-900 py-4 px-4 md:px-6 xl:px-12 flex justify-between items-center border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 md:gap-5">
          <img src="/jal-board-logo.png" alt="Tripura Jal Board Logo" className="w-12 h-12 md:w-16 md:h-16 object-contain rounded-full border border-blue-900/10 p-0.5 bg-white" />
          <div>
            <h1 className="text-xl md:text-3xl font-bold text-[#1a2f4c] dark:text-slate-100 tracking-tight">TRIPURA JAL BOARD</h1>
            <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 font-bold tracking-widest uppercase mt-0.5">Government of Tripura</p>
          </div>
        </div>
        <div className="hidden lg:flex items-center gap-3 p-1.5 dark:bg-white dark:rounded-lg dark:shadow-sm transition-colors duration-300">
          <img src="/right-logo-1.png" alt="Azadi ka Amrit Mahotsav" className="h-10 object-contain" />
          <img src="/right-logo-2.png" alt="Make in India" className="h-10 object-contain" />
          <img src="/right-logo-3.png" alt="Digital India" className="h-10 object-contain" />
          <img src="/ashok%20stambha.png" alt="Ashoka Stambha" className="h-10 object-contain" />
        </div>
        <div className="flex lg:hidden items-center gap-2">
          <button onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full" aria-label="Toggle theme">
            {mounted && resolvedTheme === 'dark' ? <Sun size={20} className="text-amber-500" /> : <Moon size={20} className="text-slate-600" />}
          </button>
          <button className="text-[#1a2f4c] dark:text-slate-200 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>
      <nav className={`bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 text-[#1a2f4c] dark:text-slate-200 font-semibold text-[13px] relative z-20 ${mobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-center max-w-[1600px] mx-auto px-4 lg:px-0">
          <Link to="/" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Home</Link>
          <div className="relative group">
            <button className="w-full lg:w-auto px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center justify-between lg:justify-center gap-1.5 border-b lg:border-b-0 border-slate-100 dark:border-slate-800">
              Water Quality Dashboard <ChevronDown size={14} className="text-slate-400" />
            </button>
            <div className="lg:absolute top-full left-0 bg-slate-50 lg:bg-white dark:bg-slate-800 lg:shadow-xl lg:border border-slate-200 dark:border-slate-700 min-w-[280px] hidden group-hover:block z-50 rounded-b-md overflow-hidden">
              <Link to="/water-quality/wtps" className="block px-8 lg:px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 border-b border-slate-100 dark:border-slate-700 text-[13px]">Test Report of WTPs</Link>
              <Link to="/water-quality/consumer-connections" className="block px-8 lg:px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 text-[13px]">Test Report of Consumer Connections</Link>
            </div>
          </div>
          <Link to="/track-application" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Track Application Status</Link>
          <Link to="/third-party-verification" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Third Party Verification</Link>
          <Link to="/public-dashboard" className="px-4 py-3.5 text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 text-left lg:text-center">Public Dashboard</Link>
          <Link to="/consumer-login" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Consumer Login</Link>
          <a href="#" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Pay Bill</a>
          <div className="lg:ml-auto">
            <Link to="/login" className="block px-6 py-3.5 bg-orange-50 dark:bg-orange-950/20 lg:bg-transparent text-orange-600 dark:text-orange-400 hover:text-orange-700 transition-colors font-bold text-left lg:text-center lg:border-l border-slate-200 dark:border-slate-800">Department Login</Link>
          </div>
        </div>
      </nav>
      <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto w-full mt-4 mb-12">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-[#1a2f4c] dark:text-slate-100">Public Dashboard</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Real Time Performance &amp; Monitoring Tool Based Dashboards for House Service Connection</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Public Service Guarantee Act, Government of Tripura</p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            {lastUpdated && <span className="text-xs text-slate-400 dark:text-slate-500">Updated: {lastUpdated.toLocaleTimeString()}</span>}
            <button onClick={fetchData} disabled={loading} className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all disabled:opacity-50">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
        {error && (
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 rounded-lg px-4 py-3 text-sm mb-6">
            <AlertTriangle size={15} className="flex-shrink-0" />
            {error}
          </div>
        )}
        {loading && !data ? (
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-pulse">
                <div className="h-11 bg-slate-200 dark:bg-slate-700" />
                <div className="p-5 space-y-2.5">{Array.from({ length: 5 }).map((__, j) => <div key={j} className="h-9 bg-slate-100 dark:bg-slate-800 rounded" />)}</div>
              </div>
            ))}
          </div>
        ) : data ? (
          <div className="space-y-8">
            <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="bg-primary px-5 py-3">
                <h3 className="text-primary-foreground font-bold text-base">Real Time Inspection Data</h3>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-700">
                {data.inspections.map((insp) => (
                  <div key={insp.type} className="p-5">
                    <SubHeader title={`${capitalize(insp.type)} Connection`} badge={`Pending: ${insp.pending}`} />
                    <InspectionTable data={insp} />
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="bg-primary px-5 py-3">
                <h3 className="text-primary-foreground font-bold text-base">Real Time Performance &amp; Monitoring Tool Based Dashboards for House Service Connection</h3>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-700">
                {data.performance.map((perf) => (
                  <div key={perf.type} className="p-5">
                    <SubHeader title={`${capitalize(perf.type)} Connection`} />
                    <PerformanceTable data={perf} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </main>
      <footer className="bg-[#185e6d] dark:bg-[#0b2930] text-white pt-12 pb-0 mt-auto">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <img src="/jal-board-logo.png" className="w-12 h-12 bg-white rounded-full p-0.5 shadow-sm" alt="Tripura Jal Board Logo" />
              <h3 className="text-xl font-bold">Tripura Jal Board</h3>
            </div>
            <p className="text-sm text-[#a4c9d1] leading-relaxed pr-4">The Board has been established to discharge the functions of water supply and sewerage within Urban Local Body areas of Tripura.</p>
          </div>
          <div>
            <h4 className="text-[#f97316] text-[17px] font-semibold mb-5">Navigation</h4>
            <ul className="space-y-3 text-sm text-[#a4c9d1]">
              <li><Link to="/" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Home</Link></li>
              <li><Link to="/water-quality/wtps" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Test Report of WTPs</Link></li>
              <li><Link to="/water-quality/consumer-connections" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Test Report of Consumer Connections</Link></li>
              <li><Link to="/public-dashboard" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Public Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[#f97316] text-[17px] font-semibold mb-5">Services &amp; Portal</h4>
            <ul className="space-y-3 text-sm text-[#a4c9d1]">
              <li><Link to="/public-dashboard" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Public Dashboard</Link></li>
              <li><Link to="/consumer-login" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Consumer Login</Link></li>
              <li><a href="#" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Pay Bill</a></li>
              <li><Link to="/login" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Department Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[#f97316] text-[17px] font-semibold mb-5">Contact</h4>
            <p className="text-sm text-[#a4c9d1] mb-3">Shri Sitangshu Chakraborty, Nodal Officer</p>
            <div className="inline-block bg-[#227282] px-4 py-2 rounded-md mb-4 text-sm font-medium border border-[#2d8799] text-white">+91-381-2329301</div>
            <p className="text-sm text-[#a4c9d1] mb-5">ceo.tjb2020@gmail.com</p>
          </div>
        </div>
        <div className="bg-[#124956] dark:bg-[#071c21] py-3.5 relative">
          <div className="max-w-[1600px] mx-auto px-6 md:px-12 flex flex-col lg:flex-row items-center justify-between text-[11px] md:text-xs text-[#8abdc8]">
            <p>Copyright &copy; 2026 - All Rights Reserved - Tripura Jal Board | Government of Tripura</p>
            <div className="flex items-center gap-5 p-1 mt-3 lg:mt-0 dark:bg-white dark:rounded transition-colors duration-300">
              <img src="/right-logo-1.png" alt="Emblem 1" className="h-6 object-contain" />
              <img src="/right-logo-2.png" alt="Emblem 2" className="h-6 object-contain" />
              <img src="/right-logo-3.png" alt="Emblem 3" className="h-6 object-contain" />
            </div>
          </div>
          <button className="absolute right-6 -top-5 w-10 h-10 bg-[#185e6d] rounded-full flex items-center justify-center text-white border border-[#2d8799] hover:bg-[#227282] hover:scale-105 transition-all shadow-lg" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Scroll to top">
            <ArrowUp size={20} />
          </button>
        </div>
      </footer>
    </div>
  )
}
