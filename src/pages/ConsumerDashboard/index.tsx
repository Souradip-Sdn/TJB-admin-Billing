import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PlusCircle, Droplets, Receipt, Activity } from 'lucide-react'
import ApplyConnectionModal from '@/components/ApplyConnectionModal'

export default function ConsumerDashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Example placeholder phone number. In a real app, this might come from context or token
  const phoneNumber = "1234567890"

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Consumer Dashboard</h1>
          <p className="text-muted-foreground">Manage your water connections and bills.</p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} className="bg-[#0f5c75] hover:bg-[#0a3d50] text-white">
          <PlusCircle className="w-4 h-4 mr-2" />
          Apply New Connection
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Connections</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              You have no active connections yet
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Bills</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹0.00</div>
            <p className="text-xs text-muted-foreground">
              All clear
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              No recent activity
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Welcome to Tripura Jal Board Consumer Portal</CardTitle>
          <CardDescription>
            You can use this portal to apply for new water connections, pay your bills, and track your usage.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center p-12 text-center border-t">
          <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mb-4">
            <Droplets className="h-10 w-10 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Get Started</h3>
          <p className="text-sm text-muted-foreground max-w-md mb-6">
            Apply for a new water connection to start using our services. The process is quick and easy.
          </p>
          <Button onClick={() => setIsModalOpen(true)} className="bg-[#0f5c75] hover:bg-[#0a3d50] text-white">
            <PlusCircle className="w-4 h-4 mr-2" />
            Apply New Connection
          </Button>
        </CardContent>
      </Card>

      <ApplyConnectionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        mobileNumber={phoneNumber}
      />
    </div>
  )
}
