import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown, ChevronRight, Menu, X,
  Moon, Sun, ArrowUp, RefreshCw, AlertTriangle,
  FlaskConical, Search,
} from 'lucide-react'
import { useTheme } from 'next-themes'

// ─── Types ────────────────────────────────────────────────────────────────────
interface ConsumerTestReport {
  id: string | number
  date: string
  ward: string
  dmaName: string
  consumerNameAddress: string
  coordinates: string
  turbidity: string | number
  pH: string | number
  iron: string | number
  fluorideTest: string
  residualChlorine: string | number
  totalHardness: string | number
  bacteriologicalTest: string
}

// ─── Constants ────────────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_BASE_URL as string
const REPORT_ENDPOINT = import.meta.env.VITE_API_ENDPOINT_FOR_CONSUMER_TEST_REPORTS as string

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function TestReportConsumerPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  const [reports, setReports] = useState<ConsumerTestReport[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => { setMounted(true) }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}${REPORT_ENDPOINT}`, {
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(10000),
      })
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const json = await res.json()
      // Expect API to return an array directly or { data: [...] }
      const rows = Array.isArray(json) ? json : (json?.data ?? [])
      setReports(rows as ConsumerTestReport[])
    } catch {
      setError('Live data unavailable — please check back later or configure the API endpoint.')
      setReports([])
    } finally {
      setLoading(false)
      setLastUpdated(new Date())
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const filtered = reports.filter((r) => {
    const q = search.toLowerCase()
    return (
      !q ||
      String(r.ward).toLowerCase().includes(q) ||
      String(r.dmaName).toLowerCase().includes(q) ||
      String(r.consumerNameAddress).toLowerCase().includes(q) ||
      String(r.date).toLowerCase().includes(q)
    )
  })

  const columns = [
    { key: 'date', label: 'Date' },
    { key: 'ward', label: 'Ward' },
    { key: 'dmaName', label: 'Name of DMA' },
    { key: 'consumerNameAddress', label: 'Name and Address of Consumer' },
    { key: 'coordinates', label: 'Co-ordinates' },
    { key: 'turbidity', label: 'Turbidity' },
    { key: 'pH', label: 'pH' },
    { key: 'iron', label: 'Iron' },
    { key: 'fluorideTest', label: 'Florid Test' },
    { key: 'residualChlorine', label: 'Residual Chlorine' },
    { key: 'totalHardness', label: 'Total Hardness' },
    { key: 'bacteriologicalTest', label: 'Bacteriological Test' },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">

      {/* Tricolor top strip */}
      <div className="flex w-full" style={{ height: '4px' }}>
        <div className="flex-1" style={{ background: '#FF9933' }} />
      </div>

      {/* Top Utility Bar */}
      <div className="hidden lg:flex bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs px-6 xl:px-12 justify-between items-center text-slate-600 dark:text-slate-300 transition-colors duration-300">
        <div className="flex items-center">
          <svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="mr-3 flex-shrink-0" style={{ width: '58px', height: '35px', display: 'block' }}>
            <rect x="0" y="0" width="90" height="20" fill="#FF9933" />
            <rect x="0" y="20" width="90" height="20" fill="#FFFFFF" />
            <rect x="0" y="40" width="90" height="20" fill="#138808" />
            <circle cx="45" cy="30" r="8" fill="none" stroke="#000080" strokeWidth="1.2" />
            <circle cx="45" cy="30" r="1.5" fill="#000080" />
            {Array.from({ length: 24 }).map((_, i) => {
              const rad = (i * 360 / 24 * Math.PI) / 180
              return <line key={i} x1="45" y1="30" x2={45 + 7.5 * Math.sin(rad)} y2={30 - 7.5 * Math.cos(rad)} stroke="#000080" strokeWidth="0.7" />
            })}
          </svg>
        </div>
        <button onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} className="flex items-center justify-center p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-all" aria-label="Toggle theme">
          {mounted && resolvedTheme === 'dark' ? <Sun size={16} className="text-amber-500" /> : <Moon size={16} className="text-slate-600" />}
        </button>
      </div>

      {/* Main Header */}
      <header className="bg-white dark:bg-slate-900 py-4 px-4 md:px-6 xl:px-12 flex justify-between items-center border-b border-slate-100 dark:border-slate-800 transition-colors duration-300">
        <div className="flex items-center gap-3 md:gap-5">
          <img src="/jal-board-logo.png" alt="Tripura Jal Board Logo" className="w-12 h-12 md:w-16 md:h-16 object-contain rounded-full border border-blue-900/10 dark:border-white/10 p-0.5 bg-white" />
          <div>
            <h1 className="text-xl md:text-3xl font-bold text-[#1a2f4c] dark:text-slate-100 tracking-tight leading-tight">TRIPURA JAL BOARD</h1>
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

      {/* Navigation Bar */}
      <nav className={`bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 text-[#1a2f4c] dark:text-slate-200 font-semibold text-[13px] relative z-20 transition-colors duration-300 ${mobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-center max-w-[1600px] mx-auto px-4 lg:px-0">
          <Link to="/" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Home</Link>
          <div className="relative group">
            <button className="w-full lg:w-auto px-4 py-3.5 text-blue-600 dark:text-blue-400 flex items-center justify-between lg:justify-center gap-1.5 border-b-2 border-blue-600 dark:border-blue-400 text-left">
              Water Quality Dashboard <ChevronDown size={14} className="text-blue-400" />
            </button>
            <div className="lg:absolute top-full left-0 bg-slate-50 lg:bg-white dark:bg-slate-800 text-[#1a2f4c] dark:text-slate-200 lg:shadow-xl lg:border border-slate-200 dark:border-slate-700 min-w-[280px] hidden group-hover:block z-50 rounded-b-md overflow-hidden">
              <Link to="/water-quality/wtps" className="block px-8 lg:px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 border-b border-slate-100 dark:border-slate-700 text-[13px]">Test Report of WTPs</Link>
              <Link to="/water-quality/consumer-connections" className="block px-8 lg:px-4 py-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 font-semibold text-[13px]">Test Report of Consumer Connections</Link>
            </div>
          </div>
          <Link to="/track-application" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Track Application Status</Link>
          <Link to="/third-party-verification" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Third Party Verification</Link>
          <Link to="/public-dashboard" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Public Dashboard</Link>
          <Link to="/consumer-login" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Consumer Login</Link>
          <a href="#" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Pay Bill</a>
          <div className="lg:ml-auto">
            <Link to="/login" className="block px-6 py-3.5 bg-orange-50 dark:bg-orange-950/20 lg:bg-transparent text-orange-600 dark:text-orange-400 hover:text-orange-700 transition-colors font-bold text-left lg:text-center lg:border-l border-slate-200 dark:border-slate-800">Department Login</Link>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto w-full mt-4 mb-12">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 mb-5" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors">Home</Link>
          <ChevronRight size={12} />
          <span className="text-slate-500 dark:text-slate-400">Water Quality Dashboard</span>
          <ChevronRight size={12} />
          <span className="text-[#1a2f4c] dark:text-slate-200 font-semibold">Test Report of Consumer Connections</span>
        </nav>

        {/* Page Title Row */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 dark:bg-primary/20 flex items-center justify-center flex-shrink-0">
              <FlaskConical size={20} className="text-primary dark:text-blue-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1a2f4c] dark:text-slate-100">Test Report of Consumer Connections</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Water Quality Testing — Real Time Data</p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            {lastUpdated && <span className="text-xs text-slate-400 dark:text-slate-500">Updated: {lastUpdated.toLocaleTimeString()}</span>}
            <button onClick={fetchData} disabled={loading} className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all disabled:opacity-50">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 rounded-lg px-4 py-3 text-sm mb-5">
            <AlertTriangle size={15} className="flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Table Card */}
        <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">

          {/* Table Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-[#1a2f4c] dark:text-slate-100 text-sm">
                Water Quality Test Records
              </h3>
              {!loading && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  {filtered.length} record{filtered.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" size={14} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by ward, DMA, consumer…"
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-primary dark:focus:border-blue-400 focus:ring-1 focus:ring-primary/30 transition-all"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-10 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" style={{ opacity: 1 - i * 0.12 }} />
                ))}
              </div>
            ) : (
              <table className="w-full text-sm min-w-[1200px]">
                <thead>
                  <tr className="bg-primary text-primary-foreground">
                    <th className="py-3 px-4 text-left font-semibold whitespace-nowrap border-r border-primary-foreground/20 w-10">#</th>
                    {columns.map((col) => (
                      <th key={col.key} className="py-3 px-4 text-left font-semibold whitespace-nowrap border-r border-primary-foreground/20 last:border-r-0">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={columns.length + 1} className="py-16 text-center">
                        <div className="flex flex-col items-center gap-3 text-slate-400 dark:text-slate-500">
                          <FlaskConical size={36} className="opacity-30" />
                          <span className="text-sm font-medium">
                            {search ? `No records matching "${search}"` : 'No test report records available'}
                          </span>
                          {!search && (
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                              Configure <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-mono">VITE_API_ENDPOINT_FOR_CONSUMER_TEST_REPORTS</code> in your <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-mono">.env</code> to load live data.
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row, idx) => (
                      <tr
                        key={row.id ?? idx}
                        className={`border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${idx % 2 === 0 ? '' : 'bg-slate-50/50 dark:bg-slate-800/20'}`}
                      >
                        <td className="py-3 px-4 text-slate-400 dark:text-slate-500 text-xs font-mono border-r border-slate-100 dark:border-slate-800">{idx + 1}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-slate-600 dark:text-slate-300 border-r border-slate-100 dark:border-slate-800">{row.date ?? '—'}</td>
                        <td className="py-3 px-4 whitespace-nowrap font-medium text-[#1a2f4c] dark:text-slate-200 border-r border-slate-100 dark:border-slate-800">{row.ward ?? '—'}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-slate-600 dark:text-slate-300 border-r border-slate-100 dark:border-slate-800">{row.dmaName ?? '—'}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300 min-w-[200px] border-r border-slate-100 dark:border-slate-800">{row.consumerNameAddress ?? '—'}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-slate-500 dark:text-slate-400 font-mono text-xs border-r border-slate-100 dark:border-slate-800">{row.coordinates ?? '—'}</td>
                        <td className="py-3 px-4 text-center font-mono border-r border-slate-100 dark:border-slate-800">{row.turbidity ?? '—'}</td>
                        <td className="py-3 px-4 text-center font-mono border-r border-slate-100 dark:border-slate-800">{row.pH ?? '—'}</td>
                        <td className="py-3 px-4 text-center font-mono border-r border-slate-100 dark:border-slate-800">{row.iron ?? '—'}</td>
                        <td className="py-3 px-4 text-center border-r border-slate-100 dark:border-slate-800">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            String(row.fluorideTest).toLowerCase() === 'pass'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                              : String(row.fluorideTest).toLowerCase() === 'fail'
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}>
                            {row.fluorideTest ?? '—'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono border-r border-slate-100 dark:border-slate-800">{row.residualChlorine ?? '—'}</td>
                        <td className="py-3 px-4 text-center font-mono border-r border-slate-100 dark:border-slate-800">{row.totalHardness ?? '—'}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            String(row.bacteriologicalTest).toLowerCase() === 'pass' || String(row.bacteriologicalTest).toLowerCase() === 'absent'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                              : String(row.bacteriologicalTest).toLowerCase() === 'fail' || String(row.bacteriologicalTest).toLowerCase() === 'present'
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}>
                            {row.bacteriologicalTest ?? '—'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Table Footer */}
          {!loading && filtered.length > 0 && (
            <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
              <span>Showing {filtered.length} of {reports.length} records</span>
              <span>Last updated: {lastUpdated?.toLocaleString()}</span>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#185e6d] dark:bg-[#0b2930] text-white pt-12 pb-0 mt-auto transition-colors duration-300">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <img src="/jal-board-logo.png" className="w-12 h-12 bg-white rounded-full p-0.5 shadow-sm" alt="Tripura Jal Board Logo" />
              <h3 className="text-xl font-bold tracking-tight">Tripura Jal Board</h3>
            </div>
            <p className="text-sm text-[#a4c9d1] leading-relaxed pr-4">The Board has been established to discharge the functions of water supply and sewerage within Urban Local Body areas of Tripura.</p>
          </div>
          <div>
            <h4 className="text-[#f97316] text-[17px] font-semibold mb-5">Navigation</h4>
            <ul className="space-y-3 text-sm text-[#a4c9d1]">
              <li><Link to="/" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Home</Link></li>
              <li><Link to="/water-quality/wtps" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Test Report of WTPs</Link></li>
              <li><Link to="/water-quality/consumer-connections" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316]" /> Test Report of Consumer Connections</Link></li>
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
        <div className="bg-[#124956] dark:bg-[#071c21] py-3.5 relative transition-colors duration-300">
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
