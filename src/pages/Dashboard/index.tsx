import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { motion } from "framer-motion"
import { MapPin, CheckCircle2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import ConsumerTable from "@/components/ConsumerTable"

const zoneCards = [
  {
    id: "ZN-EAST",
    name: "East Zone",
    consumers: 12450,
    active: 11800,
    inactive: 650,
    collectionProgress: 88,
    status: "good",
    color: "bg-blue-500",
    lightColor: "bg-blue-500/10",
    textColor: "text-blue-500"
  },
  {
    id: "ZN-CENTER",
    name: "Center Zone",
    consumers: 28300,
    active: 26100,
    inactive: 2200,
    collectionProgress: 94,
    status: "excellent",
    color: "bg-emerald-500",
    lightColor: "bg-emerald-500/10",
    textColor: "text-emerald-500"
  },
  {
    id: "ZN-NORTH",
    name: "North Zone",
    consumers: 8900,
    active: 7400,
    inactive: 1500,
    collectionProgress: 65,
    status: "warning",
    color: "bg-amber-500",
    lightColor: "bg-amber-500/10",
    textColor: "text-amber-500"
  },
  {
    id: "ZN-SOUTH",
    name: "South Zone",
    consumers: 15200,
    active: 14800,
    inactive: 400,
    collectionProgress: 91,
    status: "good",
    color: "bg-purple-500",
    lightColor: "bg-purple-500/10",
    textColor: "text-purple-500"
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 }
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [selectedZone, setSelectedZone] = useState('all')

  return (
    // Reduced space-y-6 to space-y-4 and pb-8 to pb-4
    <div className="space-y-4 pb-4">

      {/* Zone Cards */}
      <div>
        {/* Removed mt-8 and reduced mb-4 to mb-3 */}
        <h3 className="text-base font-semibold tracking-tight mb-3">Zone Performance</h3>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          // Reduced gap-4 to gap-3
          className="grid gap-3 md:grid-cols-2 lg:grid-cols-4"
        >
          {zoneCards.map((zone) => (
            <motion.div variants={itemVariants} key={zone.id}>
              <Card
                className={`overflow-hidden cursor-pointer transition-all hover:shadow-md hover:border-primary/50 group ${selectedZone === zone.name ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                onClick={() => setSelectedZone(zone.name === selectedZone ? 'all' : zone.name)}
              >
                {/* Thinner top color bar */}
                <div className={`h-1.5 w-full ${zone.color}`} />

                {/* Overriding default shadcn padding (p-6) to be much smaller */}
                <CardHeader className="p-3 pb-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-base flex items-center gap-1.5 group-hover:text-primary transition-colors">
                        <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                        {zone.name}
                      </CardTitle>
                      <CardDescription className="mt-0.5 text-xs">{zone.id}</CardDescription>
                    </div>
                    <div className={`p-1.5 rounded-lg ${zone.lightColor} ${zone.textColor}`}>
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                  </div>
                </CardHeader>

                {/* Overriding default padding here as well */}
                <CardContent className="p-3 pt-2">
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div>
                      <p className="text-[11px] text-muted-foreground uppercase tracking-wider">Active</p>
                      <p className="text-sm font-semibold">{zone.active.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground uppercase tracking-wider">Inactive</p>
                      <p className="text-sm font-semibold text-destructive">{zone.inactive.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-muted-foreground">Collection Status</span>
                      <span className="font-bold">{zone.collectionProgress}%</span>
                    </div>
                    {/* Thinner progress bar */}
                    <Progress value={zone.collectionProgress} className="h-1" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Consumer Table Section */}
      {/* Reduced mt-8 to mt-2 */}
      <div className="mt-2">
        <h3 className="text-base font-semibold tracking-tight mb-3">Consumers</h3>
        <ConsumerTable externalZoneFilter={selectedZone} hideExtraControls hideActionsColumn />
      </div>
    </div>
  )
}