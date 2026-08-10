import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp, TrendingDown, Wallet, Receipt, CheckCircle2,
  Clock, AlertCircle, Download, Printer, Search, Eye, MoreVertical, Loader2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

// ── Mock Data ──────────────────────────────────────────────
const monthlyRevenue = [
  { month: 'Jan', collected: 120000, billed: 145000 },
  { month: 'Feb', collected: 145000, billed: 162000 },
  { month: 'Mar', collected: 110000, billed: 138000 },
  { month: 'Apr', collected: 180000, billed: 195000 },
  { month: 'May', collected: 210000, billed: 228000 },
  { month: 'Jun', collected: 190000, billed: 210000 },
  { month: 'Jul', collected: 240000, billed: 258000 },
]

const zoneCollection = [
  { zone: 'East', collected: 88, pending: 12, fill: '#0f5c75' },
  { zone: 'Center', collected: 94, pending: 6, fill: '#10b981' },
  { zone: 'North', collected: 65, pending: 35, fill: '#f59e0b' },
  { zone: 'South', collected: 91, pending: 9, fill: '#8b5cf6' },
]

const paymentStatus = [
  { name: 'Paid', value: 71200, fill: '#10b981' },
  { name: 'Pending', value: 14300, fill: '#f59e0b' },
  { name: 'Overdue', value: 4750, fill: '#ef4444' },
]

const mockTransactions = [
  { bill: 'BILL-24071', consumer: 'CON-10021', name: 'Rajesh Kumar', zone: 'East Zone', amount: '₹480', due: '15 Jul 2026', paid: '10 Jul 2026', status: 'Paid' },
  { bill: 'BILL-24072', consumer: 'CON-10022', name: 'Priya Debnath', zone: 'Center Zone', amount: '₹320', due: '15 Jul 2026', paid: '—', status: 'Pending' },
  { bill: 'BILL-24073', consumer: 'CON-10023', name: 'Subir Das', zone: 'North Zone', amount: '₹1,240', due: '01 Jul 2026', paid: '—', status: 'Overdue' },
  { bill: 'BILL-24074', consumer: 'CON-10024', name: 'Anita Roy', zone: 'South Zone', amount: '₹260', due: '15 Jul 2026', paid: '12 Jul 2026', status: 'Paid' },
  { bill: 'BILL-24075', consumer: 'CON-10025', name: 'Municipal Corp', zone: 'Center Zone', amount: '₹8,400', due: '15 Jul 2026', paid: '15 Jul 2026', status: 'Paid' },
  { bill: 'BILL-24076', consumer: 'CON-10026', name: 'Amit Chakraborty', zone: 'East Zone', amount: '₹4,560', due: '01 Jun 2026', paid: '—', status: 'Overdue' },
  { bill: 'BILL-24077', consumer: 'CON-10027', name: 'Sunita Majumdar', zone: 'South Zone', amount: '₹180', due: '15 Jul 2026', paid: '—', status: 'Pending' },
]

const statusMap: Record<string, string> = {
  Paid: 'bg-emerald-500/10 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-500/10 text-amber-700 border-amber-200',
  Overdue: 'bg-red-500/10 text-red-600 border-red-200',
}

const summaryCards = [
  { label: 'Total Revenue', value: '₹45.2M', sub: '+20.1% this month', icon: Wallet, color: 'text-[#0f5c75]', bg: 'bg-[#0f5c75]/10', trend: 'up' },
  { label: 'Bills Generated', value: '90,250', sub: '7,200 this month', icon: Receipt, color: 'text-blue-600', bg: 'bg-blue-50', trend: 'up' },
  { label: 'Paid Bills', value: '71,200', sub: '78.9% collection', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: 'up' },
  { label: 'Pending Bills', value: '14,300', sub: '15.8% of total', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', trend: 'down' },
  { label: 'Overdue Bills', value: '4,750', sub: '5.3% of total', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', trend: 'down' },
  { label: 'Monthly Collection', value: '₹2.4M', sub: '+12.5% vs last mo', icon: TrendingUp, color: 'text-[#0f5c75]', bg: 'bg-[#0f5c75]/10', trend: 'up' },
]

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } }
const item = { hidden: { y: 14, opacity: 0 }, show: { y: 0, opacity: 1 } }

export default function BillingSummary() {
  const [search, setSearch] = useState('')
  const [apiData, setApiData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [isApiView, setIsApiView] = useState(false)

  // In development: VITE_API_BASE_URL="" so fetch uses a relative path (/api/...)
  // which the Vite dev-server proxy forwards to the UAT backend (avoids CORS).
  // In production: set VITE_API_BASE_URL to the full backend URL in your build env.
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

  const fetchPendingBills = async () => {
    if (!search.trim()) {
      setIsApiView(false)
      setApiData([])
      return
    }

    setIsLoading(true)
    setError('')
    setIsApiView(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/consumer_pending_bills`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ consumer_id: search.trim() }),
      })

      const result = await response.json()

      if (result.status === 'success' && Array.isArray(result.data)) {
        // Map API payload into table-friendly structure
        const mappedData = result.data.map((b: any) => ({
          bill: `BILL-${b.bill_id}`,
          consumer: b.consumer_id,
          name: b.name,
          zone: 'N/A', // Not provided by the payload
          amount: `₹${b.amount}`,
          due: b.bill_period, // Using bill_period for context since due_date isn't returned
          paid: '—',
          status: 'Pending'
        }))
        setApiData(mappedData)
      } else {
        setError(result.message || 'No pending bills found for this consumer.')
        setApiData([])
      }
    } catch (err) {
      console.error('API Error:', err)
      setError('Failed to fetch data from the server. Please check your connection and configuration.')
      setApiData([])
    } finally {
      setIsLoading(false)
    }
  }

  // Handle reverting back to local search if input clears
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setSearch(val)
    if (!val) {
      setIsApiView(false)
      setError('')
      setApiData([])
    }
  }

  // Determine which data to display
  const displayData = isApiView ? apiData : mockTransactions.filter(t =>
    !search ||
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.bill.toLowerCase().includes(search.toLowerCase()) ||
    t.consumer.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Billing Summary</h2>
          <p className="text-muted-foreground text-sm mt-1">Financial overview of billing, collection and outstanding dues.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2"><Download className="w-4 h-4" /> Export PDF</Button>
          <Button className="gap-2"><Download className="w-4 h-4" /> Export Excel</Button>
        </div>
      </div>

      {/* Summary Cards */}
      <motion.div variants={container} initial="hidden" animate="show"
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {summaryCards.map(s => (
          <motion.div variants={item} key={s.label}>
            <Card className="border shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className={`${s.bg} ${s.color} w-9 h-9 rounded-lg flex items-center justify-center mb-3`}>
                  <s.icon className="w-4 h-4" />
                </div>
                <p className="text-xs text-muted-foreground font-medium leading-tight">{s.label}</p>
                <p className="text-xl font-bold tracking-tight mt-0.5">{s.value}</p>
                <p className={`text-xs mt-1 flex items-center gap-1 ${s.trend === 'up' ? 'text-emerald-600' : 'text-red-500'}`}>
                  {s.trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {s.sub}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-7">
        {/* Revenue Area Chart */}
        <Card className="col-span-4 border shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Monthly Revenue vs Billed</CardTitle>
            <CardDescription>Comparison of billed amount vs actual collection</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradCollected" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0f5c75" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0f5c75" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradBilled" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={v => `₹${v / 1000}k`} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(v: any) => [`₹${Number(v).toLocaleString()}`, '']} />
                  <Legend iconType="circle" iconSize={8} />
                  <Area type="monotone" dataKey="billed" name="Billed" stroke="#10b981" strokeWidth={2} fill="url(#gradBilled)" strokeDasharray="5 3" />
                  <Area type="monotone" dataKey="collected" name="Collected" stroke="#0f5c75" strokeWidth={3} fill="url(#gradCollected)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Right column: Pie + Bar */}
        <div className="col-span-3 flex flex-col gap-4">
          {/* Payment Status Donut */}
          <Card className="border shadow-sm flex-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Payment Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[120px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={paymentStatus} cx="50%" cy="50%" innerRadius={36} outerRadius={52}
                      paddingAngle={3} dataKey="value">
                      {paymentStatus.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: any) => v.toLocaleString()} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgb(0 0 0 / 0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-around mt-2">
                {paymentStatus.map(p => (
                  <div key={p.name} className="text-center">
                    <div className="flex items-center justify-center gap-1 mb-0.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.fill }} />
                      <span className="text-xs text-muted-foreground">{p.name}</span>
                    </div>
                    <p className="text-sm font-bold">{p.value.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Zone Collection Bar */}
          <Card className="border shadow-sm flex-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Zone Collection %</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[120px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={zoneCollection} layout="vertical" margin={{ top: 0, right: 8, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                    <XAxis type="number" hide domain={[0, 100]} />
                    <YAxis dataKey="zone" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} width={44} />
                    <Tooltip formatter={(v: any) => [`${v}%`, 'Collected']} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="collected" radius={[0, 4, 4, 0]}>
                      {zoneCollection.map((e, i) => <Cell key={i} fill={e.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row justify-between gap-3">
            <div>
              <CardTitle className="text-base">Recent Transactions & Bills</CardTitle>
              <CardDescription>Latest billing activity or check consumer dues</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-full flex items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Enter Consumer ID to search server..." className="pl-8 bg-muted/50 h-9"
                    value={search} onChange={handleSearchChange}
                    onKeyDown={(e) => e.key === 'Enter' && fetchPendingBills()} />
                </div>
                <Button onClick={fetchPendingBills} disabled={isLoading || !search.trim()} size="sm" className="h-9">
                  {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Check Dues API"}
                </Button>
              </div>
              <Button variant="outline" size="sm" className="gap-1.5 h-9 ml-2"><Printer className="w-3.5 h-3.5" /> Print</Button>
            </div>
          </div>
          {error && <p className="text-sm text-red-500 mt-2 font-medium">{error}</p>}
        </CardHeader>

        <Tabs defaultValue="all">
          <div className="px-6">
            <TabsList className="bg-muted/50">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="paid">Paid</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="overdue">Overdue</TabsTrigger>
            </TabsList>
          </div>

          {['all', 'paid', 'pending', 'overdue'].map(tab => (
            <TabsContent key={tab} value={tab} className="mt-0">
              <CardContent className="pt-4">
                <div className="rounded-lg border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50 hover:bg-muted/50">
                        <TableHead className="font-semibold text-foreground">Bill No.</TableHead>
                        <TableHead className="font-semibold text-foreground">Consumer</TableHead>
                        <TableHead className="font-semibold text-foreground hidden lg:table-cell">Zone</TableHead>
                        <TableHead className="font-semibold text-foreground text-right">Amount</TableHead>
                        <TableHead className="font-semibold text-foreground hidden md:table-cell">Due/Period</TableHead>
                        <TableHead className="font-semibold text-foreground hidden md:table-cell">Paid Date</TableHead>
                        <TableHead className="font-semibold text-foreground">Status</TableHead>
                        <TableHead className="font-semibold text-foreground text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {displayData
                        .filter(t => tab === 'all' || t.status.toLowerCase() === tab)
                        .map((t, i) => (
                          <motion.tr key={`${t.bill}-${i}`}
                            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04 }}
                            className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                          >
                            <TableCell className="font-mono text-xs font-semibold text-primary">{t.bill}</TableCell>
                            <TableCell>
                              <p className="font-medium text-sm">{t.name}</p>
                              <p className="text-xs text-muted-foreground">{t.consumer}</p>
                            </TableCell>
                            <TableCell className="text-sm hidden lg:table-cell">{t.zone}</TableCell>
                            <TableCell className="text-right font-semibold text-sm">{t.amount}</TableCell>
                            <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{t.due}</TableCell>
                            <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{t.paid}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={`text-xs font-medium ${statusMap[t.status]}`}>{t.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0"><MoreVertical className="h-4 w-4" /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-40">
                                  <DropdownMenuItem className="gap-2 cursor-pointer"><Eye className="w-4 h-4" /> View Bill</DropdownMenuItem>
                                  <DropdownMenuItem className="gap-2 cursor-pointer"><Download className="w-4 h-4" /> Download</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </motion.tr>
                        ))}
                      {displayData.length === 0 && !isLoading && (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                            No bills found matching your criteria.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </TabsContent>
          ))}
        </Tabs>
      </Card>
    </div>
  )
}