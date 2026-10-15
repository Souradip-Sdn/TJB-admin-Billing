import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ChevronDown, ChevronLeft, ChevronRight, Menu, X,
  Moon, Sun, Search, ArrowUp, ExternalLink
} from 'lucide-react'
import { useTheme } from 'next-themes'

// ─── Search Index ─────────────────────────────────────────────────────────────
interface SearchItem {
  label: string
  description: string
  href: string
  category: string
  isExternal?: boolean
}

const SEARCH_INDEX: SearchItem[] = [
  { label: 'Home', description: 'Go to the landing home page', href: '/', category: 'Navigation' },
  { label: 'Water Quality Dashboard', description: 'View water quality reports and dashboards', href: '#', category: 'Navigation' },
  { label: 'Test Report of WTPs', description: 'Water Treatment Plant test reports', href: '#', category: 'Water Quality' },
  { label: 'Test Report of Consumer Connections', description: 'Consumer connection quality test reports', href: '#', category: 'Water Quality' },
  { label: 'Track Application Status', description: 'Check the status of your submitted application', href: '/track-application', category: 'Services' },
  { label: 'Third Party Verification', description: 'Third-party verification services', href: '/third-party-verification', category: 'Services' },
  { label: 'Public Dashboard', description: 'Access public data and statistics dashboard', href: '#', category: 'Portal' },
  { label: 'New Connection', description: 'Apply for a new water connection', href: '/consumer-login', category: 'Services' },
  { label: 'Consumer Login', description: 'Login to your consumer account', href: '/consumer-login', category: 'Portal' },
  { label: 'Pay Bill', description: 'Pay your water bill online', href: '#', category: 'Services' },
  { label: 'Department Login', description: 'Login to the department admin panel', href: '/login', category: 'Portal' },
  { label: 'Outage Calendar', description: 'View scheduled water supply outages by ward', href: '#outage-calendar', category: 'Information' },
  { label: 'Notifications', description: 'View latest notifications and announcements', href: '#notifications', category: 'Information' },
  { label: 'Inspection Reports', description: 'Access inspection reports', href: '#inspection-reports', category: 'Information' },
  { label: 'Contact Us', description: '+91-381-2329301 | ceo.tjb2020@gmail.com', href: '#contact', category: 'Contact' },
  { label: 'Nodal Officer', description: 'Shri Sitangshu Chakraborty - Nodal Officer', href: '#contact', category: 'Contact' },
]

function highlight(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase()
          ? <mark key={i} className="bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 rounded px-0.5 not-italic font-semibold">{part}</mark>
          : part
      )}
    </>
  )
}

function getResults(query: string): SearchItem[] {
  if (!query.trim()) return []
  const q = query.toLowerCase()
  return SEARCH_INDEX.filter(
    item =>
      item.label.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
  ).slice(0, 8)
}

// ─── Search Bar Component ─────────────────────────────────────────────────────
interface SearchBarProps {
  inputClassName?: string
  wrapperClassName?: string
  autoFocus?: boolean
  onClose?: () => void
}

function SearchBar({ inputClassName = '', wrapperClassName = '', autoFocus = false, onClose }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchItem[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [open, setOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (autoFocus && inputRef.current) inputRef.current.focus()
  }, [autoFocus])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    const res = getResults(val)
    setResults(res)
    setActiveIndex(-1)
    setOpen(res.length > 0 || val.trim().length > 0)
  }

  const handleSelect = useCallback((item: SearchItem) => {
    setQuery('')
    setResults([])
    setOpen(false)
    onClose?.()
    if (item.href.startsWith('/')) {
      navigate(item.href)
    } else if (item.href.startsWith('#')) {
      const el = document.querySelector(item.href)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.open(item.href, '_blank')
    }
  }, [navigate, onClose])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(prev => (prev + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(prev => (prev - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && results[activeIndex]) {
        handleSelect(results[activeIndex])
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
      setQuery('')
      setResults([])
      onClose?.()
    }
  }

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current && !inputRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const grouped = results.reduce<Record<string, SearchItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = []
    acc[item.category].push(item)
    return acc
  }, {})

  return (
    <div className={`relative ${wrapperClassName}`}>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" size={15} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (results.length > 0) setOpen(true) }}
          placeholder="Search pages, services…"
          autoComplete="off"
          spellCheck={false}
          className={`pl-10 pr-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#1a2f4c] dark:focus:border-primary focus:ring-2 focus:ring-[#1a2f4c]/20 dark:focus:ring-primary/30 transition-all ${inputClassName}`}
          aria-label="Search site"
          aria-haspopup="listbox"
          aria-expanded={open && results.length > 0}
          role="combobox"
          aria-autocomplete="list"
        />
        {query && (
          <button
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            onClick={() => { setQuery(''); setResults([]); setOpen(false); inputRef.current?.focus() }}
            aria-label="Clear search"
            tabIndex={-1}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {open && (
        <div
          ref={dropdownRef}
          role="listbox"
          className="absolute top-[calc(100%+8px)] left-0 right-0 z-[9999] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
          style={{ minWidth: '320px' }}
        >
          {results.length === 0 && query.trim() ? (
            <div className="px-5 py-8 text-center text-slate-400 dark:text-slate-500 text-sm">
              <Search size={28} className="mx-auto mb-2 opacity-30" />
              No results for <span className="font-semibold text-slate-600 dark:text-slate-300">&ldquo;{query}&rdquo;</span>
            </div>
          ) : (
            <div className="py-2 max-h-[420px] overflow-y-auto">
              {Object.entries(grouped).map(([category, items]) => (
                <div key={category}>
                  <div className="px-4 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    {category}
                  </div>
                  {items.map((item) => {
                    const flatIndex = results.indexOf(item)
                    return (
                      <button
                        key={item.label}
                        role="option"
                        aria-selected={flatIndex === activeIndex}
                        onMouseDown={(e) => { e.preventDefault(); handleSelect(item) }}
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        className={`w-full text-left px-4 py-2.5 flex items-start gap-3 transition-colors duration-100 ${flatIndex === activeIndex
                          ? 'bg-blue-50 dark:bg-slate-800'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                      >
                        <Search size={14} className={`mt-0.5 flex-shrink-0 ${flatIndex === activeIndex ? 'text-blue-500' : 'text-slate-400 dark:text-slate-500'}`} />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-tight">
                            {highlight(item.label, query)}
                          </div>
                          <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                            {highlight(item.description, query)}
                          </div>
                        </div>
                        {item.isExternal && <ExternalLink size={12} className="text-slate-300 dark:text-slate-600 flex-shrink-0 mt-1" />}
                      </button>
                    )
                  })}
                </div>
              ))}
              <div className="px-4 py-2 mt-1 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 text-[10px] text-slate-400 dark:text-slate-500">
                <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[9px] text-slate-500">&uarr;&darr;</kbd> navigate</span>
                <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[9px] text-slate-500">&crarr;</kbd> select</span>
                <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[9px] text-slate-500">Esc</kbd> close</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Landing Page ─────────────────────────────────────────────────────────────
export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const openMobileSearch = () => {
    setMobileMenuOpen(false)
    setMobileSearchOpen(true)
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">

      {/* Tricolor top strip */}
      <div className="flex w-full" style={{ height: '4px' }}>
        <div className="flex-1" style={{ background: '#FF9933' }} />
      </div>
      {/* Top Utility Bar */}
      <div className="hidden lg:flex bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs px-6 xl:px-12 justify-between items-center text-slate-600 dark:text-slate-300 transition-colors duration-300">
        <div className="flex items-center">
          {/* Indian Flag with proper Ashoka Chakra */}
          <svg
            viewBox="0 0 90 60"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
            className="mr-3 flex-shrink-0"
            style={{ width: '58px', height: '35px', display: 'block' }}
          >
            {/* Saffron stripe */}
            <rect x="0" y="0" width="90" height="20" fill="#FF9933" />
            {/* White stripe */}
            <rect x="0" y="20" width="90" height="20" fill="#FFFFFF" />
            {/* Green stripe */}
            <rect x="0" y="40" width="90" height="20" fill="#138808" />
            {/* Ashoka Chakra - navy blue wheel with 24 spokes */}
            <circle cx="45" cy="30" r="8" fill="none" stroke="#000080" strokeWidth="1.2" />
            <circle cx="45" cy="30" r="1.5" fill="#000080" />
            {Array.from({ length: 24 }).map((_, i) => {
              const angle = (i * 360) / 24
              const rad = (angle * Math.PI) / 180
              const x2 = 45 + 7.5 * Math.sin(rad)
              const y2 = 30 - 7.5 * Math.cos(rad)
              return <line key={i} x1="45" y1="30" x2={x2} y2={y2} stroke="#000080" strokeWidth="0.7" />
            })}
          </svg>
        </div>
        <div className="flex items-center">
          <button
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="flex items-center justify-center p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all duration-300"
            title="Toggle theme"
            aria-label="Toggle theme"
          >
            {mounted && resolvedTheme === 'dark' ? (
              <Sun size={16} className="text-amber-500 transition-transform duration-300 rotate-0 hover:rotate-45" />
            ) : (
              <Moon size={16} className="text-slate-600 dark:text-slate-400 transition-transform duration-300 hover:-rotate-12" />
            )}
          </button>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white dark:bg-slate-900 py-4 px-4 md:px-6 xl:px-12 flex justify-between items-center border-b border-slate-100 dark:border-slate-800 transition-colors duration-300">
        <div className="flex items-center gap-3 md:gap-5">
          <img
            src="/jal-board-logo.png"
            alt="Tripura Jal Board Logo"
            className="w-12 h-12 md:w-16 md:h-16 object-contain rounded-full border border-blue-900/10 dark:border-white/10 p-0.5 bg-white"
          />
          <div>
            <h1 className="text-xl md:text-3xl font-bold text-[#1a2f4c] dark:text-slate-100 tracking-tight leading-tight">
              TRIPURA JAL BOARD
            </h1>
            <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 font-bold tracking-widest uppercase mt-0.5">
              Government of Tripura
            </p>
          </div>
        </div>

        {/* Desktop Header Right Side */}
        <div className="hidden lg:flex items-center gap-8">
          <div className="flex items-center gap-3 p-1.5 dark:bg-white dark:rounded-lg dark:shadow-sm transition-colors duration-300">
            {/* Logos */}
            <img src="/right-logo-1.png" alt="Azadi ka Amrit Mahotsav" className="h-10 object-contain" />
            <img src="/right-logo-2.png" alt="Make in India" className="h-10 object-contain" />
            <img src="/right-logo-3.png" alt="Digital India" className="h-10 object-contain" />
            {/* Ashoka Stambha */}
            <img src="/ashok%20stambha.png" alt="Ashoka Stambha" className="h-10 object-contain" />
          </div>
          {/* Desktop Search Bar */}
          <SearchBar inputClassName="w-[280px]" wrapperClassName="w-[280px]" />
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-1 sm:gap-2">
          <Link
            to="/consumer-login"
            className="text-[10px] sm:text-xs font-bold bg-[#FF9933] text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded shadow-sm whitespace-nowrap transition-transform active:scale-95 uppercase tracking-wide mr-0.5 sm:mr-1"
          >
            New Connection
          </Link>
          {/* Mobile Search Toggle */}
          <button
            onClick={openMobileSearch}
            className="p-1.5 sm:p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full transition-all"
            aria-label="Open search"
          >
            <Search size={18} className="sm:w-[20px] sm:h-[20px]" />
          </button>
          <button
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="p-1.5 sm:p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full transition-all"
            aria-label="Toggle theme"
          >
            {mounted && resolvedTheme === 'dark' ? (
              <Sun size={18} className="text-amber-500 sm:w-[20px] sm:h-[20px]" />
            ) : (
              <Moon size={18} className="text-slate-600 dark:text-slate-400 sm:w-[20px] sm:h-[20px]" />
            )}
          </button>
          <button
            className="text-[#1a2f4c] dark:text-slate-200 p-1.5 sm:p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={20} className="sm:w-6 sm:h-6" /> : <Menu size={20} className="sm:w-6 sm:h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Search Overlay */}
      {mobileSearchOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex flex-col" onClick={() => setMobileSearchOpen(false)}>
          <div
            className="bg-white dark:bg-slate-900 px-4 py-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <SearchBar
                  inputClassName="w-full"
                  wrapperClassName="w-full"
                  autoFocus
                  onClose={() => setMobileSearchOpen(false)}
                />
              </div>
              <button
                onClick={() => setMobileSearchOpen(false)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors flex-shrink-0"
                aria-label="Close search"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Bar */}
      <nav className={`bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 text-[#1a2f4c] dark:text-slate-200 font-semibold text-[12px] relative z-20 transition-colors duration-300 ${mobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
        <div className="flex flex-col lg:flex-row lg:items-center w-full lg:px-6 xl:px-12">
          <Link to="/" className="px-4 lg:pl-0 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Home</Link>

          <div className="relative group">
            <button className="w-full lg:w-auto px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center justify-between lg:justify-center gap-1.5 text-left border-b lg:border-b-0 border-slate-100 dark:border-slate-800">
              Water Quality Dashboard <ChevronDown size={14} className="text-slate-400" />
            </button>
            <div className="lg:absolute top-full left-0 bg-slate-50 lg:bg-white dark:bg-slate-800 text-[#1a2f4c] dark:text-slate-200 lg:shadow-xl lg:border border-slate-200 dark:border-slate-700 min-w-[260px] hidden group-hover:block transition-all z-50 rounded-b-md overflow-hidden">
              <Link to="/water-quality/wtps" className="block px-8 lg:px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 lg:hover:bg-slate-50 lg:dark:hover:bg-slate-700 border-b border-slate-100 dark:border-slate-700 text-[13px]">Test Report of WTPs</Link>
              <Link to="/water-quality/consumer-connections" className="block px-8 lg:px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 lg:hover:bg-slate-50 lg:dark:hover:bg-slate-700 text-[13px]">Test Report of Consumer Connections</Link>
            </div>
          </div>

          <Link to="/track-application" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Track Application Status</Link>
          <Link to="/third-party-verification" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Third Party Verification</Link>
          <Link to="/public-dashboard" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Public Dashboard</Link>
          <Link to="/consumer-login" className="px-6 py-3.5 bg-blue-50 dark:bg-blue-950/20 lg:bg-transparent text-orange-600 dark:text-blue-400 hover:text-blue-700 hover:bg-blue-100 lg:hover:bg-slate-50 lg:dark:hover:bg-slate-800 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">New Connection</Link>
          <Link to="/consumer-login" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Consumer Login</Link>
          {/* <a href="#" className="px-4 py-3.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left lg:text-center border-b lg:border-b-0 border-slate-100 dark:border-slate-800">Pay Bill</a> */}
          <div className="lg:ml-auto flex flex-col lg:flex-row">

            <Link to="/login" className="px-6 py-3.5 bg-orange-50 dark:bg-orange-950/20 lg:bg-transparent text-orange-600 dark:text-orange-400 hover:text-orange-700 hover:bg-orange-100 lg:hover:bg-slate-50 lg:dark:hover:bg-slate-800 transition-colors font-bold text-left lg:text-center lg:border-l border-slate-200 dark:border-slate-800">
              Department Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto w-full mt-4 mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Outage Calendar Card */}
          <div id="outage-calendar" className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col min-h-[300px] transition-colors duration-300">
            <div className="bg-primary py-3 px-4 text-center">
              <h2 className="text-primary-foreground font-bold text-lg">Outage Calendar</h2>
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded">
                <table className="w-full text-sm text-center">
                  <thead>
                    <tr className="bg-primary text-primary-foreground">
                      <th className="py-2.5 px-2 font-semibold border-r border-primary-foreground/20 whitespace-nowrap">Ward No.</th>
                      <th className="py-2.5 px-2 font-semibold border-r border-primary-foreground/20 whitespace-nowrap">Date</th>
                      <th className="py-2.5 px-2 font-semibold border-r border-primary-foreground/20 whitespace-nowrap">Start Time</th>
                      <th className="py-2.5 px-2 font-semibold border-r border-primary-foreground/20 whitespace-nowrap">End Time</th>
                      <th className="py-2.5 px-2 font-semibold whitespace-nowrap">Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td colSpan={5} className="py-8 text-slate-500 dark:text-slate-400 font-medium text-center">
                        No record(s) found
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between mt-auto pt-4 text-slate-400 dark:text-slate-500">
                <button className="p-1.5 hover:text-slate-700 dark:hover:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 rounded"><ChevronLeft className="w-5 h-5" /></button>
                <div className="h-1.5 flex-1 mx-4 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-400 dark:bg-slate-600 w-1/4 rounded-full"></div>
                </div>
                <button className="p-1.5 hover:text-slate-700 dark:hover:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 rounded"><ChevronRight className="w-5 h-5" /></button>
              </div>
            </div>
          </div>

          {/* Notifications Card */}
          <div id="notifications" className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col min-h-[300px] transition-colors duration-300">
            <div className="bg-primary py-3 px-4 text-center">
              <h2 className="text-primary-foreground font-bold text-lg">Notifications</h2>
            </div>
            <div className="p-4 flex-1 flex items-center justify-center text-slate-400 dark:text-slate-500">
              <p className="text-sm">No new notifications</p>
            </div>
          </div>

          {/* Inspection Reports Card */}
          <div id="inspection-reports" className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col min-h-[300px] transition-colors duration-300">
            <div className="bg-primary py-3 px-4 text-center">
              <h2 className="text-primary-foreground font-bold text-lg">Inspection Reports</h2>
            </div>
            <div className="p-4 flex-1 flex items-center justify-center text-slate-400 dark:text-slate-500">
              <p className="text-sm">No inspection reports available</p>
            </div>
          </div>
        </div>
      </main>

      {/* Main Footer */}
      <footer id="contact" className="bg-[#185e6d] dark:bg-[#0b2930] text-white pt-12 pb-0 mt-auto transition-colors duration-300">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Column 1: Branding & Description */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <img src="/jal-board-logo.png" className="w-12 h-12 bg-white rounded-full p-0.5 shadow-sm" alt="Tripura Jal Board Logo" />
              <h3 className="text-xl font-bold tracking-tight">Tripura Jal Board</h3>
            </div>
            <p className="text-sm text-[#a4c9d1] dark:text-[#7fa7b0] leading-relaxed pr-4">
              The Board has been established to discharge the functions of water supply and sewerage within Urban Local Body areas of Tripura.
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <h4 className="text-[#f97316] dark:text-orange-400 text-[17px] font-semibold mb-5">Navigation</h4>
            <ul className="space-y-3 text-sm text-[#a4c9d1] dark:text-[#7fa7b0]">
              <li><Link to="/" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316] dark:text-orange-400" /> Home</Link></li>
              <li><Link to="/water-quality/wtps" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316] dark:text-orange-400" /> Test Report of WTPs</Link></li>
              <li><Link to="/water-quality/consumer-connections" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316] dark:text-orange-400" /> Test Report of Consumer Connections</Link></li>
              <li><Link to="/track-application" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316] dark:text-orange-400" /> Track Application Status</Link></li>
              <li><Link to="/third-party-verification" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316] dark:text-orange-400" /> Third Party Verification</Link></li>
            </ul>
          </div>

          {/* Column 3: Services & Portal */}
          <div>
            <h4 className="text-[#f97316] dark:text-orange-400 text-[17px] font-semibold mb-5">Services &amp; Portal</h4>
            <ul className="space-y-3 text-sm text-[#a4c9d1] dark:text-[#7fa7b0]">
              <li><Link to="/public-dashboard" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316] dark:text-orange-400" /> Public Dashboard</Link></li>
              <li><Link to="/consumer-login" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316] dark:text-orange-400" /> Consumer Login</Link></li>
              <li><a href="#" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316] dark:text-orange-400" /> Pay Bill</a></li>
              <li><Link to="/login" className="hover:text-white flex items-center gap-2 transition-colors"><ChevronRight size={14} className="text-[#f97316] dark:text-orange-400" /> Department Login</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h4 className="text-[#f97316] dark:text-orange-400 text-[17px] font-semibold mb-5">Contact</h4>
            <p className="text-sm text-[#a4c9d1] dark:text-[#7fa7b0] mb-3">Shri Sitangshu Chakraborty, Nodal Officer</p>
            <div className="inline-block bg-[#227282] dark:bg-[#154e59] px-4 py-2 rounded-md mb-4 text-sm font-medium border border-[#2d8799] dark:border-[#1e616f] shadow-inner text-white">
              +91-381-2329301
            </div>
            <p className="text-sm text-[#a4c9d1] dark:text-[#7fa7b0] mb-5 hover:text-white cursor-pointer transition-colors">ceo.tjb2020@gmail.com</p>
            <div className="flex items-center gap-3">
              <button className="w-9 h-9 rounded-full border border-[#2d8799] dark:border-[#1e616f] flex items-center justify-center hover:bg-[#227282] dark:hover:bg-[#154e59] hover:text-white text-[#a4c9d1] dark:text-[#7fa7b0] transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
              </button>
              <button className="w-9 h-9 rounded-full border border-[#2d8799] dark:border-[#1e616f] flex items-center justify-center hover:bg-[#227282] dark:hover:bg-[#154e59] hover:text-white text-[#a4c9d1] dark:text-[#7fa7b0] transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" /></svg>
              </button>
              <button className="w-9 h-9 rounded-full border border-[#2d8799] dark:border-[#1e616f] flex items-center justify-center hover:bg-[#227282] dark:hover:bg-[#154e59] hover:text-white text-[#a4c9d1] dark:text-[#7fa7b0] transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z" /><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" /></svg>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Footer Bar */}
        <div className="bg-[#124956] dark:bg-[#071c21] py-3.5 relative transition-colors duration-300">
          <div className="max-w-[1600px] mx-auto px-6 md:px-12 flex flex-col lg:flex-row items-center justify-between text-[11px] md:text-xs text-[#8abdc8] dark:text-[#5f8c96]">
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-5 mb-4 lg:mb-0 text-center md:text-left">
              <p>Copyright © 2026 - All Rights Reserved - Tripura Jal Board | Government of Tripura</p>
            </div>

            {/* Small Emblems Bar */}
            <div className="flex items-center gap-5 p-1.5 pr-12 lg:pr-1.5 bg-white/90 dark:bg-white rounded transition-colors duration-300">
              <img src="/right-logo-1.png" alt="Emblem 1" className="h-6 object-contain" />
              <img src="/right-logo-2.png" alt="Emblem 2" className="h-6 object-contain" />
              <img src="/right-logo-3.png" alt="Emblem 3" className="h-6 object-contain" />
            </div>
          </div>

          {/* Scroll to top button */}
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
