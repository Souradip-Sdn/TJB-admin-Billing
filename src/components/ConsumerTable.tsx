import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Search, Filter, Download, Printer, MoreVertical,
  Eye, Edit, Trash2, FileText, Users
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

export const consumers = [
  { id: 'CON-10021', name: 'Rajesh Kumar Sharma', address: '12/A, MG Road, Agartala', zone: 'East Zone', type: 'Domestic', status: 'Active', balance: '₹320' },
  { id: 'CON-10022', name: 'Priya Debnath', address: 'B-4, Housing Board Colony, Agartala', zone: 'Center Zone', type: 'Domestic', status: 'Active', balance: '₹0' },
  { id: 'CON-10023', name: 'Subir Das', address: 'Durga Chowmuhani, North Agartala', zone: 'North Zone', type: 'Commercial', status: 'Inactive', balance: '₹1,240' },
  { id: 'CON-10024', name: 'Anita Roy', address: 'Near Civil Hospital, South Agartala', zone: 'South Zone', type: 'Domestic', status: 'Active', balance: '₹0' },
  { id: 'CON-10025', name: 'Municipal Corporation', address: 'Town Hall, Agartala', zone: 'Center Zone', type: 'Industrial', status: 'Active', balance: '₹0' },
  { id: 'CON-10026', name: 'Amit Chakraborty', address: 'Battala, East Agartala', zone: 'East Zone', type: 'Domestic', status: 'Disconnected', balance: '₹4,560' },
  { id: 'CON-10027', name: 'Sunita Majumdar', address: '3rd Mile, Badharghat', zone: 'South Zone', type: 'Domestic', status: 'Active', balance: '₹180' },
  { id: 'CON-10028', name: 'Krishna Store', address: 'Gol Bazar, Agartala', zone: 'Center Zone', type: 'Commercial', status: 'Active', balance: '₹750' },
  { id: 'CON-10029', name: 'Biplab Saha', address: 'Ramnagar, Agartala', zone: 'North Zone', type: 'Domestic', status: 'Active', balance: '₹0' },
  { id: 'CON-10030', name: 'TSECL Office', address: 'Power House Road, Agartala', zone: 'Center Zone', type: 'Industrial', status: 'Active', balance: '₹2,100' },
]

export const statusConfig: Record<string, { label: string; className: string }> = {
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
  const [search, setSearch] = useState('')
  const [zoneFilter, setZone] = useState('all')
  const [typeFilter, setType] = useState('all')
  const [statFilter, setStat] = useState('all')
  const [page, setPage] = useState(1)
  const PER_PAGE = 8

  useEffect(() => {
    if (externalZoneFilter !== undefined) {
      setZone(externalZoneFilter)
      setPage(1)
    }
  }, [externalZoneFilter])

  const filtered = consumers.filter(c => {
    const q = search.toLowerCase()
    const matchSearch = !q || c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.address.toLowerCase().includes(q)
    const matchZone = zoneFilter === 'all' || c.zone === zoneFilter
    const matchType = typeFilter === 'all' || c.type === typeFilter
    const matchStatus = statFilter === 'all' || c.status === statFilter
    return matchSearch && matchZone && matchType && matchStatus
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-4">
        {/* Changed to a single flex-wrap container so everything aligns in one row */}
        <div className="flex flex-wrap items-center gap-3 w-full">

          {/* Search Bar - Now uses flex-1 so it takes up remaining space gracefully */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by ID, name, address…"
              className="pl-8 bg-muted/50 w-full"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
            />
          </div>

          {/* Filters */}
          {!hideZoneFilter && (
            <Select value={zoneFilter} onValueChange={v => { setZone(v); setPage(1) }}>
              <SelectTrigger className="w-[120px] h-9 bg-muted/50 text-sm border-transparent">
                <SelectValue placeholder="Zone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Zones</SelectItem>
                <SelectItem value="East Zone">East Zone</SelectItem>
                <SelectItem value="Center Zone">Center Zone</SelectItem>
                <SelectItem value="North Zone">North Zone</SelectItem>
                <SelectItem value="South Zone">South Zone</SelectItem>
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

          {/* Action Buttons */}
          {!hideExtraControls && (
            <>
              <Button variant="outline" size="sm" className="gap-1.5 h-9">
                <Filter className="w-3.5 h-3.5" /> More Filters
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 h-9">
                <Download className="w-3.5 h-3.5" /> Export
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 h-9 hidden sm:flex">
                <Printer className="w-3.5 h-3.5" /> Print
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
                <TableHead className="font-semibold text-foreground">Name</TableHead>
                <TableHead className="font-semibold text-foreground hidden md:table-cell">Address</TableHead>
                <TableHead className="font-semibold text-foreground hidden lg:table-cell">Zone</TableHead>
                <TableHead className="font-semibold text-foreground hidden sm:table-cell">Type</TableHead>
                <TableHead className="font-semibold text-foreground">Status</TableHead>
                <TableHead className="font-semibold text-foreground text-right hidden sm:table-cell">Balance</TableHead>
                {!hideActionsColumn && <TableHead className="font-semibold text-foreground text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={hideActionsColumn ? 7 : 8} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Users className="w-8 h-8 opacity-30" />
                      <p className="font-medium">No consumers found</p>
                      <p className="text-sm">Try adjusting your search or filters.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : paged.map((c, i) => (
                <motion.tr
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="font-mono text-sm font-medium text-primary">{c.id}</TableCell>
                  <TableCell className="font-medium text-sm">{c.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground hidden md:table-cell max-w-xs truncate">{c.address}</TableCell>
                  <TableCell className="text-sm hidden lg:table-cell">{c.zone}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant="outline" className={`text-xs font-medium ${typeConfig[c.type]}`}>{c.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs font-medium ${statusConfig[c.status].className}`}>
                      {statusConfig[c.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-sm font-semibold hidden sm:table-cell">
                    <span className={c.balance !== '₹0' ? 'text-red-600' : 'text-emerald-600'}>{c.balance}</span>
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
                          <DropdownMenuItem className="gap-2 cursor-pointer"><Eye className="w-4 h-4" /> View Profile</DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 cursor-pointer"><Edit className="w-4 h-4" /> Edit Details</DropdownMenuItem>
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
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-4 px-1">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{Math.min((page - 1) * PER_PAGE + 1, filtered.length)}</span>–
            <span className="font-medium">{Math.min(page * PER_PAGE, filtered.length)}</span> of{' '}
            <span className="font-medium">{filtered.length}</span> consumers
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <Button key={p} variant={p === page ? 'default' : 'outline'} size="sm"
                className="w-8 h-8 p-0" onClick={() => setPage(p)}>{p}</Button>
            ))}
            <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}