import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Receipt, IndianRupee, Calendar, CreditCard, CheckCircle2,
  Clock, AlertTriangle, ExternalLink, ChevronDown, ChevronUp,
  Banknote, Smartphone, Building2, Wallet, Info
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

// ─── Types ────────────────────────────────────────────────────────────────────

type BillStatus = 'Paid' | 'Pending' | 'Overdue' | 'Partial'

interface Bill {
  id: number
  billPeriod: string
  billDate: string
  dueDate: string
  amount: number
  arrears: number
  rebate: number
  finalAmount: number
  status: BillStatus
  paymentOn: string | null
  paymentMode: string | null
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_BILLS: Bill[] = [
  {
    id: 54,
    billPeriod: '01 April 2026 – 31 March 2027',
    billDate: '08 Sep 2026',
    dueDate: '31 March 2027',
    amount: 720, arrears: 200, rebate: 0, finalAmount: 920,
    status: 'Pending', paymentOn: null, paymentMode: null,
  },
  {
    id: 53,
    billPeriod: '01 April 2025 – 31 March 2026',
    billDate: '08 Sep 2025',
    dueDate: '31 March 2026',
    amount: 480, arrears: 0, rebate: 0, finalAmount: 480,
    status: 'Pending', paymentOn: null, paymentMode: null,
  },
  {
    id: 52,
    billPeriod: '01 April 2024 – 31 March 2025',
    billDate: '08 Sep 2024',
    dueDate: '31 March 2025',
    amount: 480, arrears: 0, rebate: 0, finalAmount: 480,
    status: 'Overdue', paymentOn: null, paymentMode: null,
  },
  {
    id: 51,
    billPeriod: '01 April 2023 – 31 March 2024',
    billDate: '08 Sep 2023',
    dueDate: '31 March 2024',
    amount: 480, arrears: 0, rebate: 20, finalAmount: 460,
    status: 'Paid', paymentOn: '15 Mar 2024', paymentMode: 'UPI',
  },
  {
    id: 50,
    billPeriod: '01 April 2022 – 31 March 2023',
    billDate: '08 Sep 2022',
    dueDate: '31 March 2023',
    amount: 480, arrears: 0, rebate: 0, finalAmount: 480,
    status: 'Paid', paymentOn: '22 Feb 2023', paymentMode: 'Net Banking',
  },
  {
    id: 49,
    billPeriod: '01 April 2021 – 31 March 2022',
    billDate: '08 Sep 2021',
    dueDate: '31 March 2022',
    amount: 420, arrears: 0, rebate: 0, finalAmount: 420,
    status: 'Paid', paymentOn: '10 Jan 2022', paymentMode: 'Cash',
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const statusConfig: Record<BillStatus, { label: string; classes: string; icon: React.ElementType; dot: string }> = {
  Paid:    { label: 'Paid',    classes: 'bg-emerald-500/10 text-emerald-700 border-emerald-200 dark:text-emerald-400 dark:border-emerald-800', icon: CheckCircle2,  dot: 'bg-emerald-500' },
  Pending: { label: 'Pending', classes: 'bg-amber-500/10 text-amber-700 border-amber-200 dark:text-amber-400 dark:border-amber-800',           icon: Clock,         dot: 'bg-amber-500'   },
  Overdue: { label: 'Overdue', classes: 'bg-red-500/10 text-red-700 border-red-200 dark:text-red-400 dark:border-red-800',                     icon: AlertTriangle, dot: 'bg-red-500'     },
  Partial: { label: 'Partial', classes: 'bg-blue-500/10 text-blue-700 border-blue-200 dark:text-blue-400 dark:border-blue-800',                icon: Info,          dot: 'bg-blue-500'    },
}

const paymentModeIcon: Record<string, React.ElementType> = {
  'UPI': Smartphone,
  'Net Banking': Building2,
  'Cash': Banknote,
  'Card': CreditCard,
  'Wallet': Wallet,
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-IN').format(n)
}

// ─── Summary Cards ────────────────────────────────────────────────────────────

function SummaryCards({ bills }: { bills: Bill[] }) {
  const totalDue   = bills.filter(b => b.status !== 'Paid').reduce((s, b) => s + b.finalAmount, 0)
  const totalPaid  = bills.filter(b => b.status === 'Paid').reduce((s, b) => s + b.finalAmount, 0)
  const overdueCount = bills.filter(b => b.status === 'Overdue').length
  const pendingCount = bills.filter(b => b.status === 'Pending').length

  const cards = [
    {
      label: 'Total Outstanding', value: `₹${fmt(totalDue)}`,
      sub: `${pendingCount + overdueCount} bill(s) unpaid`,
      icon: IndianRupee, color: 'from-[#0f5c75] to-[#0a3d50]',
    },
    {
      label: 'Total Paid', value: `₹${fmt(totalPaid)}`,
      sub: `${bills.filter(b => b.status === 'Paid').length} bill(s) cleared`,
      icon: CheckCircle2, color: 'from-emerald-600 to-emerald-700',
    },
    {
      label: 'Overdue Bills', value: String(overdueCount),
      sub: overdueCount > 0 ? 'Immediate action needed' : "None — you're on track!",
      icon: AlertTriangle, color: overdueCount > 0 ? 'from-red-500 to-red-600' : 'from-slate-400 to-slate-500',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((c, i) => {
        const Icon = c.icon
        return (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.25 }}
          >
            <div className={`rounded-xl bg-gradient-to-br ${c.color} p-5 shadow-md flex items-start gap-4`}>
              <div className="bg-white/15 rounded-lg p-2 mt-0.5 shrink-0">
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">{c.label}</p>
                <p className="text-white text-2xl font-bold mt-0.5 leading-none">{c.value}</p>
                <p className="text-white/60 text-xs mt-1">{c.sub}</p>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

// ─── Desktop Table Row ────────────────────────────────────────────────────────

function BillRow({ bill, index }: { bill: Bill; index: number }) {
  const cfg = statusConfig[bill.status]
  const StatusIcon = cfg.icon
  const ModeIcon = bill.paymentMode ? (paymentModeIcon[bill.paymentMode] ?? CreditCard) : null
  const isPayable = bill.status !== 'Paid'

  return (
    <motion.tr
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.2 }}
      className={`border-b border-border/60 transition-colors hover:bg-muted/30 ${index % 2 === 1 ? 'bg-muted/10' : ''}`}
    >
      {/* Bill ID */}
      <td className="py-4 px-4 text-center">
        <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#0f5c75]/10 dark:bg-[#5bb8d4]/10 text-[#0f5c75] dark:text-[#5bb8d4] text-sm font-bold">
          {bill.id}
        </span>
      </td>
      {/* Bill Period */}
      <td className="py-4 px-4 text-center">
        <span className="text-sm text-foreground font-medium leading-snug">{bill.billPeriod}</span>
      </td>
      {/* Bill Date */}
      <td className="py-4 px-4 text-center text-sm text-muted-foreground">{bill.billDate}</td>
      {/* Due Date */}
      <td className="py-4 px-4 text-center">
        <span className={`text-sm font-medium ${bill.status === 'Overdue' ? 'text-red-600 dark:text-red-400' : 'text-foreground'}`}>
          {bill.dueDate}
        </span>
      </td>
      {/* Amount */}
      <td className="py-4 px-4 text-center">
        <span className="text-sm font-semibold text-foreground">₹{fmt(bill.amount)}</span>
      </td>
      {/* Arrears */}
      <td className="py-4 px-4 text-center">
        <span className={`text-sm font-medium ${bill.arrears > 0 ? 'text-amber-600 dark:text-amber-400 font-semibold' : 'text-muted-foreground'}`}>
          {bill.arrears > 0 ? `₹${fmt(bill.arrears)}` : '₹0'}
        </span>
      </td>
      {/* Rebate */}
      <td className="py-4 px-4 text-center">
        <span className={`text-sm font-medium ${bill.rebate > 0 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-muted-foreground'}`}>
          {bill.rebate > 0 ? `₹${fmt(bill.rebate)}` : '₹0'}
        </span>
      </td>
      {/* Final Amount */}
      <td className="py-4 px-4 text-center">
        <span className="text-sm font-bold text-foreground">₹{fmt(bill.finalAmount)}</span>
      </td>
      {/* Status */}
      <td className="py-4 px-4 text-center">
        <Badge variant="outline" className={`text-xs gap-1 ${cfg.classes}`}>
          <StatusIcon className="w-3 h-3" />
          {cfg.label}
        </Badge>
      </td>
      {/* Payment On */}
      <td className="py-4 px-4 text-center">
        {bill.paymentOn
          ? <span className="text-sm text-muted-foreground">{bill.paymentOn}</span>
          : <span className="text-muted-foreground/40 text-sm select-none">—</span>}
      </td>
      {/* Payment Mode */}
      <td className="py-4 px-4 text-center">
        {bill.paymentMode && ModeIcon
          ? <div className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"><ModeIcon className="w-3.5 h-3.5" />{bill.paymentMode}</div>
          : <span className="text-muted-foreground/40 text-sm select-none">—</span>}
      </td>
      {/* Action */}
      <td className="py-4 px-4 text-center">
        {isPayable ? (
          <Button size="sm" className="h-8 px-4 text-xs bg-[#0f5c75] hover:bg-[#0a3d50] text-white shadow-sm">
            Pay Now
          </Button>
        ) : (
          <Button size="sm" variant="outline" className="h-8 px-3 text-xs gap-1 text-emerald-700 border-emerald-200 hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-800 dark:hover:bg-emerald-950">
            <ExternalLink className="w-3 h-3" /> Receipt
          </Button>
        )}
      </td>
    </motion.tr>
  )
}

// ─── Mobile Bill Card ─────────────────────────────────────────────────────────

function MobileBillCard({ bill, index }: { bill: Bill; index: number }) {
  const [open, setOpen] = useState(false)
  const cfg = statusConfig[bill.status]
  const StatusIcon = cfg.icon
  const isPayable = bill.status !== 'Paid'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.22 }}
      className="border border-border rounded-xl overflow-hidden bg-card shadow-sm"
    >
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#0f5c75]/10 dark:bg-[#5bb8d4]/10 text-[#0f5c75] dark:text-[#5bb8d4] flex items-center justify-center text-sm font-bold shrink-0">
            {bill.id}
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{bill.billPeriod}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Due: {bill.dueDate}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="outline" className={`text-xs gap-1 ${cfg.classes}`}>
            <StatusIcon className="w-3 h-3" />{cfg.label}
          </Badge>
          {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 border-t border-border/60 pt-3 space-y-3">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                {[
                  ['Bill Date', bill.billDate],
                  ['Due Date', bill.dueDate],
                  ['Amount', `₹${fmt(bill.amount)}`],
                  ['Arrears', bill.arrears > 0 ? `₹${fmt(bill.arrears)}` : '₹0'],
                  ['Rebate', bill.rebate > 0 ? `₹${fmt(bill.rebate)}` : '₹0'],
                  ['Final Amount', `₹${fmt(bill.finalAmount)}`],
                  ['Payment On', bill.paymentOn ?? '—'],
                  ['Payment Mode', bill.paymentMode ?? '—'],
                ].map(([label, val]) => (
                  <div key={label}>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">{label}</p>
                    <p className="text-sm font-medium text-foreground">{val}</p>
                  </div>
                ))}
              </div>
              <div className="pt-1">
                {isPayable ? (
                  <Button className="w-full h-9 text-sm bg-[#0f5c75] hover:bg-[#0a3d50] text-white">
                    Pay Now — ₹{fmt(bill.finalAmount)}
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full h-9 text-sm gap-2 text-emerald-700 border-emerald-200 hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-800">
                    <ExternalLink className="w-4 h-4" /> Download Receipt
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ConsumerPayBill() {
  const [filterStatus, setFilterStatus] = useState<BillStatus | 'All'>('All')

  const filtered = filterStatus === 'All'
    ? MOCK_BILLS
    : MOCK_BILLS.filter(b => b.status === filterStatus)

  const filterOptions: { value: BillStatus | 'All'; label: string }[] = [
    { value: 'All', label: 'All Bills' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Overdue', label: 'Overdue' },
    { value: 'Paid', label: 'Paid' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="space-y-6 max-w-7xl"
    >
      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Receipt className="w-6 h-6 text-[#0f5c75] dark:text-[#5bb8d4]" />
            Bill History
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            View, manage and pay your water bills issued by Tripura Jal Board.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground border rounded-lg px-3 py-2 bg-muted/30 self-start sm:self-auto">
          <Calendar className="w-3.5 h-3.5 text-[#0f5c75] dark:text-[#5bb8d4]" />
          Consumer ID: <span className="font-semibold text-foreground font-mono ml-1">TJB-00423</span>
        </div>
      </div>

      {/* ── Summary Cards ────────────────────────────────────────────────── */}
      <SummaryCards bills={MOCK_BILLS} />

      {/* ── Table Card ───────────────────────────────────────────────────── */}
      <Card className="overflow-hidden shadow-md border">
        {/* Card header + filter pills */}
        <CardHeader className="px-6 py-4 border-b bg-muted/20">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-[#0f5c75] dark:text-[#5bb8d4]" />
              All Bills
              <span className="text-xs text-muted-foreground font-normal">({filtered.length} record{filtered.length !== 1 ? 's' : ''})</span>
            </CardTitle>
            <div className="flex items-center gap-1.5 flex-wrap">
              {filterOptions.map(opt => {
                const active = filterStatus === opt.value
                const cfg = opt.value !== 'All' ? statusConfig[opt.value as BillStatus] : null
                return (
                  <button
                    key={opt.value}
                    onClick={() => setFilterStatus(opt.value)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-all duration-150 flex items-center gap-1.5
                      ${active
                        ? 'bg-[#0f5c75] text-white border-[#0f5c75] shadow-sm'
                        : 'bg-background text-muted-foreground border-border hover:border-[#0f5c75]/40 hover:text-foreground'}`}
                  >
                    {cfg && <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />}
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {/* Desktop table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b bg-[#0f5c75]/5 dark:bg-[#5bb8d4]/5">
                  {['Bill ID', 'Bill Period', 'Bill Date', 'Due Date', 'Amount', 'Arrears', 'Rebate', 'Final Amount', 'Status', 'Payment On', 'Payment Mode', 'Action'].map(h => (
                    <th key={h} className="py-3 px-4 text-center text-[11px] font-semibold text-[#0f5c75] dark:text-[#5bb8d4] uppercase tracking-widest whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="py-16 text-center text-muted-foreground text-sm">
                      No bills found for the selected filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((bill, i) => <BillRow key={bill.id} bill={bill} index={i} />)
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="lg:hidden p-4 space-y-3">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground text-sm">No bills found for the selected filter.</p>
            ) : (
              filtered.map((bill, i) => <MobileBillCard key={bill.id} bill={bill} index={i} />)
            )}
          </div>
        </CardContent>
      </Card>

      {/* ── Footnote ─────────────────────────────────────────────────────── */}
      <p className="text-[11px] text-muted-foreground flex items-start gap-1.5 pb-4">
        <Info className="w-3 h-3 shrink-0 mt-0.5" />
        For billing discrepancies, contact your zone office or call the TJB helpline.
        Bills are generated annually and may include arrears from previous periods.
      </p>
    </motion.div>
  )
}
