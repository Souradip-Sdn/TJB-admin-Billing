import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, UserCheck, UserX, Users, FileText } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import ConsumerTable from '@/components/ConsumerTable'
import AddConsumerDialog from '@/components/AddConsumerDialog'

const statCards = [
  { label: 'Total Consumers', value: '64,850', icon: Users,     color: 'text-blue-600',    bg: 'bg-blue-50' },
  { label: 'Active',          value: '60,100', icon: UserCheck,  color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'Inactive',        value: '4,750',  icon: UserX,      color: 'text-red-600',     bg: 'bg-red-50' },
  { label: 'Pending Dues',    value: '₹18.4L', icon: FileText,   color: 'text-amber-600',   bg: 'bg-amber-50' },
]

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } }
const itemVariants       = { hidden: { y: 16, opacity: 0 }, show: { y: 0, opacity: 1 } }

export default function ConsumerList() {
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Consumer Management</h2>
          <p className="text-muted-foreground text-sm mt-1">View, manage and track all registered consumers.</p>
        </div>
        <Button className="gap-2 shrink-0" onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4" /> Add Consumer
        </Button>
      </div>

      {/* Stat Cards */}
      <motion.div variants={containerVariants} initial="hidden" animate="show"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(s => (
          <motion.div variants={itemVariants} key={s.label}>
            <Card className="border shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`${s.bg} ${s.color} p-3 rounded-xl`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
                  <p className="text-xl font-bold tracking-tight">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Table Card */}
      <ConsumerTable />

      {/* Add Consumer Dialog */}
      <AddConsumerDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={(data) => {
          console.log('New consumer registered:', data)
          // TODO: persist to Supabase
        }}
      />
    </div>
  )
}
