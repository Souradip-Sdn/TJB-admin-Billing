import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, LayoutDashboard, CreditCard, ClipboardList,
  User, HelpCircle, ArrowRight, X, Zap
} from 'lucide-react'
import { Input } from '@/components/ui/input'

// ─── Search Index ──────────────────────────────────────────────────────────────

type ResultKind = 'page' | 'action' | 'help'

interface SearchItem {
  id: string
  kind: ResultKind
  title: string
  description: string
  keywords: string[]
  icon: React.ElementType
  href?: string
  action?: () => void
}

const kindMeta: Record<ResultKind, { label: string; color: string }> = {
  page:   { label: 'Page',   color: 'text-blue-500 bg-blue-500/10' },
  action: { label: 'Action', color: 'text-purple-500 bg-purple-500/10' },
  help:   { label: 'Help',   color: 'text-amber-500 bg-amber-500/10' },
}

const STATIC_ITEMS: SearchItem[] = [
  // Pages
  {
    id: 'page-dashboard',
    kind: 'page',
    title: 'Dashboard',
    description: 'Your consumer overview and summary',
    keywords: ['dashboard', 'home', 'overview', 'summary'],
    icon: LayoutDashboard,
    href: '/consumer/dashboard',
  },
  {
    id: 'page-pay-bill',
    kind: 'page',
    title: 'Pay Bill',
    description: 'View and pay your pending water bills',
    keywords: ['pay', 'bill', 'payment', 'invoice', 'dues', 'water bill', 'outstanding'],
    icon: CreditCard,
    href: '/consumer/pay-bill',
  },
  {
    id: 'page-application-status',
    kind: 'page',
    title: 'Application Status',
    description: 'Track your new connection applications',
    keywords: ['application', 'status', 'connection', 'track', 'new connection', 'apply'],
    icon: ClipboardList,
    href: '/consumer/application-status',
  },
  {
    id: 'page-profile',
    kind: 'page',
    title: 'Consumer Profile',
    description: 'Edit your personal details and contact info',
    keywords: ['profile', 'account', 'name', 'email', 'address', 'mobile', 'edit', 'update'],
    icon: User,
    href: '/consumer/profile',
  },
  // Quick actions
  {
    id: 'action-apply',
    kind: 'action',
    title: 'Apply for New Connection',
    description: 'Start a new water connection application',
    keywords: ['apply', 'new connection', 'connection', 'application', 'register'],
    icon: Zap,
    href: '/consumer/dashboard',
  },
  {
    id: 'action-profile-edit',
    kind: 'action',
    title: 'Edit Profile Details',
    description: 'Update your name, email or address',
    keywords: ['edit', 'update', 'profile', 'change name', 'change email', 'change address'],
    icon: User,
    href: '/consumer/profile',
  },
  // Help
  {
    id: 'help-bill',
    kind: 'help',
    title: 'How to pay a bill?',
    description: 'Go to Pay Bill → select the invoice → choose payment method',
    keywords: ['how', 'pay', 'bill', 'payment', 'step'],
    icon: HelpCircle,
    href: '/consumer/pay-bill',
  },
  {
    id: 'help-status',
    kind: 'help',
    title: 'How to track my application?',
    description: 'Go to Application Status to see the latest update',
    keywords: ['track', 'application', 'status', 'update', 'how'],
    icon: HelpCircle,
    href: '/consumer/application-status',
  },
  {
    id: 'help-mobile',
    kind: 'help',
    title: 'How to change my registered mobile?',
    description: 'Contact the department — registered mobile is the login ID',
    keywords: ['change', 'mobile', 'phone', 'number', 'registered'],
    icon: HelpCircle,
    href: '/consumer/profile',
  },
  {
    id: 'help-disconnect',
    kind: 'help',
    title: 'My connection shows Disconnected',
    description: 'Clear all dues in Pay Bill and contact your zone office',
    keywords: ['disconnected', 'inactive', 'reconnect', 'connection', 'status'],
    icon: HelpCircle,
    href: '/consumer/pay-bill',
  },
]

function score(item: SearchItem, q: string): number {
  const lq = q.toLowerCase()
  if (item.title.toLowerCase().startsWith(lq)) return 100
  if (item.title.toLowerCase().includes(lq)) return 80
  if (item.description.toLowerCase().includes(lq)) return 60
  const kwMatch = item.keywords.filter(k => k.includes(lq)).length
  return kwMatch * 40
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ConsumerSearch() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const results = query.trim().length === 0
    ? []
    : STATIC_ITEMS
        .map(item => ({ item, s: score(item, query.trim()) }))
        .filter(x => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .map(x => x.item)

  useEffect(() => { setActiveIdx(0) }, [results.length, query])

  // Global keyboard shortcut: Ctrl+K / Cmd+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
      if (e.key === 'Escape') {
        setOpen(false)
        setQuery('')
        inputRef.current?.blur()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const go = useCallback((item: SearchItem) => {
    if (item.action) item.action()
    else if (item.href) navigate(item.href)
    setOpen(false)
    setQuery('')
    inputRef.current?.blur()
  }, [navigate])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx(i => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[activeIdx]) go(results[activeIdx])
    }
  }

  // Scroll active item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${activeIdx}"]`) as HTMLElement
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeIdx])

  return (
    <div className="hidden md:flex relative w-64 group">
      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors z-10 pointer-events-none" />
      <Input
        ref={inputRef}
        value={query}
        onChange={e => { setQuery(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={handleKeyDown}
        placeholder="Search…  Ctrl+K"
        className="pl-9 pr-8 bg-muted/50 border-transparent focus-visible:bg-background focus-visible:ring-1 transition-all"
      />
      {query && (
        <button
          onMouseDown={e => { e.preventDefault(); setQuery(''); inputRef.current?.focus() }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full left-0 mt-2 w-[420px] max-h-80 overflow-y-auto rounded-xl border bg-card shadow-xl z-50 py-1.5"
            ref={listRef}
          >
            {results.map((item, idx) => {
              const Icon = item.icon
              const meta = kindMeta[item.kind]
              const isActive = idx === activeIdx
              return (
                <div
                  key={item.id}
                  data-idx={idx}
                  onMouseDown={e => { e.preventDefault(); go(item) }}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors mx-1.5 rounded-lg ${
                    isActive ? 'bg-accent' : 'hover:bg-accent/50'
                  }`}
                >
                  <div className={`flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center ${meta.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-tight text-foreground truncate">{item.title}</p>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">{item.description}</p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${meta.color}`}>
                      {meta.label}
                    </span>
                    <ArrowRight className="w-3 h-3 text-muted-foreground" />
                  </div>
                </div>
              )
            })}
          </motion.div>
        )}

        {open && query.trim().length > 0 && results.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full left-0 mt-2 w-[420px] rounded-xl border bg-card shadow-xl z-50 px-4 py-6 text-center"
          >
            <Search className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm font-medium text-foreground">No results for "{query}"</p>
            <p className="text-xs text-muted-foreground mt-1">Try searching for a page, bill, or help topic</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
