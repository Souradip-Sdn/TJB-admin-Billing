import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Filter, Download, Printer, MoreVertical, Eye, Edit, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const mockZones = [
  { id: 'ZN-EAST', name: 'East Zone', consumers: 12450, active: 11800, status: 'Active' },
  { id: 'ZN-CENTER', name: 'Center Zone', consumers: 28300, active: 26100, status: 'Active' },
  { id: 'ZN-NORTH', name: 'North Zone', consumers: 8900, active: 7400, status: 'Active' },
  { id: 'ZN-SOUTH', name: 'South Zone', consumers: 15200, active: 14800, status: 'Active' },
  { id: 'ZN-WEST', name: 'West Zone', consumers: 5400, active: 5100, status: 'Inactive' },
]

export default function ZoneList() {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredZones = mockZones.filter(zone =>
    zone.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    zone.id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Zone Management</h2>
          <p className="text-muted-foreground">Manage and monitor all operational zones.</p>
        </div>
        <Button className="shrink-0 gap-2">
          <Plus className="w-4 h-4" />
          Add New Zone
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search zones..."
                className="pl-8 bg-muted/50"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="w-4 h-4" />
                Filters
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="w-4 h-4" />
                Export
              </Button>
              <Button variant="outline" size="sm" className="gap-2 hidden sm:flex">
                <Printer className="w-4 h-4" />
                Print
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Zone ID</TableHead>
                  <TableHead className="font-semibold">Zone Name</TableHead>
                  <TableHead className="text-right font-semibold">Total Consumers</TableHead>
                  <TableHead className="text-right font-semibold">Active Connections</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredZones.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No results found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredZones.map((zone) => (
                    <TableRow key={zone.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium text-primary">
                        <Link to={`/admin/zones/${zone.id}`}>{zone.id}</Link>
                      </TableCell>
                      <TableCell>{zone.name}</TableCell>
                      <TableCell className="text-right">{zone.consumers.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{zone.active.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge
                          variant={zone.status === 'Active' ? 'default' : 'secondary'}
                          className={zone.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 shadow-none' : ''}
                        >
                          {zone.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link to={`/admin/zones/${zone.id}`} className="flex items-center gap-2 cursor-pointer">
                                <Eye className="w-4 h-4" /> View Details
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="flex items-center gap-2 cursor-pointer">
                              <Edit className="w-4 h-4" /> Edit Zone
                            </DropdownMenuItem>
                            <DropdownMenuItem className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer">
                              <Trash2 className="w-4 h-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between px-2 py-4">
            <div className="text-sm text-muted-foreground">
              Showing <strong>1</strong> to <strong>{filteredZones.length}</strong> of <strong>{mockZones.length}</strong> zones
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled>Previous</Button>
              <Button variant="outline" size="sm" disabled>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
