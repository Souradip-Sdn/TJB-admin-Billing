import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Filter, Download, MoreVertical,
  Eye, Edit, Trash2, FileText, Users, Loader2, AlertCircle, MapPin, Phone
} from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import ViewConsumerDialog from '@/components/ViewConsumerDialog'
import EditConsumerDialog from '@/components/EditConsumerDialog'
import { authHeaders, clearAuthToken } from '@/lib/auth'

export const statusConfig: Record<string, { label: string; className: string }> = {
  '1': { label: 'Active', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
  '0': { label: 'Inactive', className: 'bg-slate-100 text-slate-500 border-slate-200' },
  Active: { label: 'Active', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
  Inactive: { label: 'Inactive', className: 'bg-slate-100 text-slate-500 border-slate-200' },
  Disconnected: { label: 'Disconnected', className: 'bg-red-500/10 text-red-600 border-red-200' },
}

export const typeConfig: Record<string, string> = {
  Domestic: 'bg-blue-500/10 text-blue-600 border-blue-200',
  Commercial: 'bg-purple-500/10 text-purple-600 border-purple-200',
  Industrial: 'bg-amber-500/10 text-amber-600 border-amber-200',
}

interface ConsumerTableProps {
  externalZoneFilter?: string;
  hideZoneFilter?: boolean;
  hideExtraControls?: boolean;
  hideActionsColumn?: boolean;
}

export default function ConsumerTable({ externalZoneFilter, hideZoneFilter, hideExtraControls, hideActionsColumn }: ConsumerTableProps) {
  const [consumers, setConsumers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [zoneFilter, setZone] = useState('all')
  const [typeFilter, setType] = useState('all')
  const [statFilter, setStat] = useState('all')
  const [page, setPage] = useState(1)
  const PER_PAGE = 8

  const [selectedConsumer, setSelectedConsumer] = useState<any | null>(null)
  const [viewOpen, setViewOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  const openView = (c: any) => { setSelectedConsumer(c); setViewOpen(true) }
  const openEdit = (c: any) => { setSelectedConsumer(c); setEditOpen(true) }

  const handleConsumerUpdated = (updated: any) => {
    setConsumers(prev => prev.map(c =>
      (c.consumer_id || c.id) === (updated.consumer_id || updated.id) ? { ...c, ...updated } : c
    ))
  }

  useEffect(() => {
    if (externalZoneFilter !== undefined) {
      setZone(externalZoneFilter)
      setPage(1)
    }
  }, [externalZoneFilter])

  useEffect(() => {
    const fetchConsumers = async () => {
      try {
        setLoading(true)
        const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? import.meta.env.API_BASE_URL ?? "").replace(/\/+$/, '')
        const endpoint = (import.meta.env.VITE_API_ENDPOINT_FOR_GETTING_ALL_CONSUMERS_LIST ?? import.meta.env.API_ENDPOINT_FOR_GETTING_ALL_CONSUMERS_LIST ?? "").replace(/^\/+/, '')
        const url = `${baseUrl}/${endpoint}`

        if (url === '/') {
          throw new Error("API environment variables not found. Make sure to use VITE_ prefix in Vite.")
        }

        const response = await fetch(url, {
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders(),
          },
        })

        if (response.status === 401 || response.status === 403) {
          const errBody = await response.text().catch(() => '')
          console.error(`Auth Error (${response.status}):`, errBody)
          clearAuthToken()
          window.location.href = '/login'
          throw new Error('Session expired or unauthorized. Please log in again.')
        }

        if (!response.ok) throw new Error('Failed to fetch consumers')

        const data = await response.json()
        const consumerData = Array.isArray(data) ? data : (data.data || data.consumers || [])
        setConsumers(consumerData)
      } catch (err: any) {
        console.error("Error fetching consumers:", err)
        setError(err.message || 'An error occurred')
      } finally {
        setLoading(false)
      }
    }
    fetchConsumers()
  }, [])

  const filtered = consumers.filter(c => {
    const q = search.toLowerCase()
    const idStr = String(c.consumer_id || c.id || '')
    const matchSearch = !q ||
      (c.name && c.name.toLowerCase().includes(q)) ||
      idStr.toLowerCase().includes(q) ||
      (c.mobile_no && c.mobile_no.includes(q))

    const matchZone = zoneFilter === 'all' || c.zone === zoneFilter
    const matchType = typeFilter === 'all' || c.connection_type === typeFilter || c.type === typeFilter

    let currentStatus = 'all'
    if (c.status === 1 || c.status === 'Active') currentStatus = 'Active'
    else if (c.status === 0 || c.status === 'Inactive') currentStatus = 'Inactive'
    else if (c.status === 'Disconnected') currentStatus = 'Disconnected'

    const matchStatus = statFilter === 'all' || currentStatus === statFilter

    return matchSearch && matchZone && matchType && matchStatus
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center gap-3 w-full">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by ID, Name, or Mobile…"
              className="pl-8 bg-muted/50 w-full"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
            />
          </div>

          {!hideZoneFilter && (
            <Select value={zoneFilter} onValueChange={v => { setZone(v); setPage(1) }}>
              <SelectTrigger className="w-[120px] h-9 bg-muted/50 text-sm border-transparent">
                <SelectValue placeholder="Zone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Zones</SelectItem>
                <SelectItem value="Central">Central Zone</SelectItem>
                <SelectItem value="East">East Zone</SelectItem>
                <SelectItem value="North">North Zone</SelectItem>
                <SelectItem value="South">South Zone</SelectItem>
              </SelectContent>
            </Select>
          )}

          <Select value={typeFilter} onValueChange={v => { setType(v); setPage(1) }}>
            <SelectTrigger className="w-[120px] h-9 bg-muted/50 text-sm border-transparent">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Domestic">Domestic</SelectItem>
              <SelectItem value="Commercial">Commercial</SelectItem>
              <SelectItem value="Industrial">Industrial</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statFilter} onValueChange={v => { setStat(v); setPage(1) }}>
            <SelectTrigger className="w-[120px] h-9 bg-muted/50 text-sm border-transparent">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
              <SelectItem value="Disconnected">Disconnected</SelectItem>
            </SelectContent>
          </Select>

          {!hideExtraControls && (
            <>
              <Button variant="outline" size="sm" className="gap-1.5 h-9">
                <Filter className="w-3.5 h-3.5" /> More Filters
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 h-9">
                <Download className="w-3.5 h-3.5" /> Export
              </Button>
            </>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="font-semibold text-foreground">Consumer ID</TableHead>
                <TableHead className="font-semibold text-foreground">Consumer Details</TableHead>
                <TableHead className="font-semibold text-foreground">Location</TableHead>
                <TableHead className="font-semibold text-foreground">Type</TableHead>
                <TableHead className="font-semibold text-foreground">Status</TableHead>
                {!hideActionsColumn && <TableHead className="font-semibold text-foreground text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={hideActionsColumn ? 5 : 6} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      <p className="font-medium">Loading consumers...</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={hideActionsColumn ? 5 : 6} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-2 text-destructive">
                      <AlertCircle className="w-8 h-8" />
                      <p className="font-medium">Failed to load consumers</p>
                      <p className="text-sm opacity-80">{error}</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : paged.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={hideActionsColumn ? 5 : 6} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Users className="w-8 h-8 opacity-30" />
                      <p className="font-medium">No consumers found</p>
                      <p className="text-sm">Try adjusting your search or filters.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                <AnimatePresence>
                  {paged.map((c, i) => (
                    <motion.tr
                      key={c.consumer_id || c.id || i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <TableCell className="font-mono text-sm font-medium text-primary">
                        {c.consumer_id || c.id || '-'}
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-sm text-foreground">{c.name || 'N/A'}</span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {c.mobile_no || 'No Contact'}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm truncate max-w-[200px]" title={c.address}>
                            {c.address || c.area || 'N/A'}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {c.zone ? `${c.zone} Zone` : 'No Zone'} {c.ward_no ? `• Ward ${c.ward_no}` : ''}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge variant="outline" className={`text-xs font-medium ${typeConfig[c.connection_type || c.type] || 'bg-muted'}`}>
                          {c.connection_type || c.type || 'Unknown'}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge variant="outline" className={`text-xs font-medium ${statusConfig[String(c.status)] ? statusConfig[String(c.status)].className : 'bg-muted'}`}>
                          {statusConfig[String(c.status)] ? statusConfig[String(c.status)].label : (c.status || 'Unknown')}
                        </Badge>
                      </TableCell>

                      {!hideActionsColumn && (
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => openView(c)}><Eye className="w-4 h-4" /> View Profile</DropdownMenuItem>
                              <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => openEdit(c)}><Edit className="w-4 h-4" /> Edit Details</DropdownMenuItem>
                              <DropdownMenuItem className="gap-2 cursor-pointer"><FileText className="w-4 h-4" /> Billing History</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="gap-2 text-destructive focus:text-destructive cursor-pointer">
                                <Trash2 className="w-4 h-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      )}
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between pt-4 px-1">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{Math.min((page - 1) * PER_PAGE + (filtered.length ? 1 : 0), filtered.length)}</span>–
            <span className="font-medium">{Math.min(page * PER_PAGE, filtered.length)}</span> of{' '}
            <span className="font-medium">{filtered.length}</span> consumers
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <Button key={p} variant={p === page ? 'default' : 'outline'} size="sm"
                className="w-8 h-8 p-0" onClick={() => setPage(p)}>{p}</Button>
            ))}
            <Button variant="outline" size="sm" disabled={page === totalPages || totalPages === 0} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        </div>
      </CardContent>

      <ViewConsumerDialog
        open={viewOpen}
        onOpenChange={setViewOpen}
        consumer={selectedConsumer}
      />

      <EditConsumerDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        consumer={selectedConsumer}
        onSaved={handleConsumerUpdated}
      />
    </Card>
  )
}