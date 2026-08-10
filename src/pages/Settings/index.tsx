import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  User, Mail, Phone, Shield, Key, Save, RotateCcw,
  Eye, EyeOff, CheckSquare, Square, Camera
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'

// ── Permission Matrix ──────────────────────────────────────
const modules = ['Users', 'Billing', 'Consumers', 'Zones', 'Settings', 'Reports', 'Audit Logs']
const roles: { name: string; color: string; permissions: boolean[] }[] = [
  {
    name: 'Super Admin',
    color: 'bg-[#0f5c75]/10 text-[#0f5c75] border-[#0f5c75]/20',
    permissions: [true, true, true, true, true, true, true],
  },
  {
    name: 'Admin',
    color: 'bg-blue-500/10 text-blue-700 border-blue-200',
    permissions: [true, true, true, true, false, true, true],
  },
  {
    name: 'Editor',
    color: 'bg-purple-500/10 text-purple-700 border-purple-200',
    permissions: [false, true, true, true, false, true, false],
  },
  {
    name: 'Viewer',
    color: 'bg-slate-100 text-slate-600 border-slate-200',
    permissions: [false, false, true, true, false, true, false],
  },
]

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
const item = { hidden: { y: 14, opacity: 0 }, show: { y: 0, opacity: 1 } }

export default function Settings() {
  const [showPassword, setShowPassword] = useState(false)
  const [showNew, setShowNew]       = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [permMatrix, setPermMatrix] = useState(roles.map(r => [...r.permissions]))

  const toggle = (rIdx: number, pIdx: number) => {
    setPermMatrix(prev => {
      const next = prev.map(r => [...r])
      // Super Admin always has all
      if (rIdx === 0) return next
      next[rIdx][pIdx] = !next[rIdx][pIdx]
      return next
    })
  }

  const [notifications, setNotifications] = useState({
    emailBilling: true,
    emailSecurity: true,
    emailMarketing: false,
    pushComplaints: true,
    pushPayments: true,
    smsAlerts: false,
  })

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
        <p className="text-muted-foreground text-sm mt-1">Manage admin profile, password, roles and permissions.</p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList className="bg-muted/50 mb-6 flex-wrap h-auto p-1">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        {/* ── Profile Tab ─────────────────────────────────── */}
        <TabsContent value="profile">
          <motion.div variants={container} initial="hidden" animate="show" className="grid gap-6 lg:grid-cols-3">
            {/* Avatar Card */}
            <motion.div variants={item}>
              <Card className="border shadow-sm">
                <CardContent className="p-6 flex flex-col items-center gap-4">
                  <div className="relative">
                    <Avatar className="w-24 h-24 border-4 border-[#0f5c75]/20 shadow-lg">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-[#0f5c75]/10 text-[#0f5c75] text-3xl font-bold">SA</AvatarFallback>
                    </Avatar>
                    <button className="absolute bottom-0 right-0 w-8 h-8 bg-[#0f5c75] text-white rounded-full flex items-center justify-center shadow-md hover:bg-[#0f5c75]/90 transition-colors">
                      <Camera className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-lg">Super Admin</p>
                    <p className="text-sm text-muted-foreground">admin@jalboard.gov.in</p>
                  </div>
                  <Badge className="bg-[#0f5c75]/10 text-[#0f5c75] border border-[#0f5c75]/20 hover:bg-[#0f5c75]/10 shadow-none">
                    <Shield className="w-3 h-3 mr-1" />Super Admin
                  </Badge>
                  <Separator />
                  <div className="w-full text-sm space-y-2 text-muted-foreground">
                    <div className="flex justify-between"><span>Last Login</span><span className="font-medium text-foreground">Today, 4:15 PM</span></div>
                    <div className="flex justify-between"><span>Sessions</span><span className="font-medium text-foreground">1 active</span></div>
                    <div className="flex justify-between"><span>Status</span><Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">Active</Badge></div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Profile Form */}
            <motion.div variants={item} className="lg:col-span-2">
              <Card className="border shadow-sm h-full">
                <CardHeader>
                  <CardTitle className="text-base">Personal Information</CardTitle>
                  <CardDescription>Update your admin account details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <div className="relative">
                        <User className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input id="firstName" defaultValue="Super" className="pl-8" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <div className="relative">
                        <User className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input id="lastName" defaultValue="Admin" className="pl-8" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input id="email" type="email" defaultValue="admin@jalboard.gov.in" className="pl-8" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input id="phone" defaultValue="+91 98765 43210" className="pl-8" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="designation">Designation</Label>
                    <Input id="designation" defaultValue="System Administrator" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Input id="department" defaultValue="Tripura Jal Board – IT Division" />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button className="gap-2">
                      <Save className="w-4 h-4" /> Save Changes
                    </Button>
                    <Button variant="outline" className="gap-2">
                      <RotateCcw className="w-4 h-4" /> Reset
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </TabsContent>

        {/* ── Password Tab ─────────────────────────────────── */}
        <TabsContent value="password">
          <motion.div variants={container} initial="hidden" animate="show"
            className="max-w-lg">
            <motion.div variants={item}>
              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Key className="w-4 h-4 text-[#0f5c75]" /> Change Password
                  </CardTitle>
                  <CardDescription>Use a strong password with letters, numbers and symbols.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  {[
                    { id: 'current', label: 'Current Password', show: showPassword, toggle: () => setShowPassword(p => !p) },
                    { id: 'new',     label: 'New Password',     show: showNew,      toggle: () => setShowNew(p => !p) },
                    { id: 'confirm', label: 'Confirm Password', show: showConfirm,  toggle: () => setShowConfirm(p => !p) },
                  ].map(f => (
                    <div key={f.id} className="space-y-2">
                      <Label htmlFor={f.id}>{f.label}</Label>
                      <div className="relative">
                        <Input id={f.id} type={f.show ? 'text' : 'password'} placeholder="••••••••" className="pr-10" />
                        <button type="button" onClick={f.toggle}
                          className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground transition-colors">
                          {f.show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Password strength hint */}
                  <div className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">Password Requirements</p>
                    <ul className="space-y-0.5 text-xs list-disc list-inside">
                      <li>At least 8 characters long</li>
                      <li>Contains uppercase and lowercase letters</li>
                      <li>Contains at least one number</li>
                      <li>Contains at least one special character</li>
                    </ul>
                  </div>

                  <div className="flex gap-3 pt-1">
                    <Button className="gap-2"><Save className="w-4 h-4" /> Update Password</Button>
                    <Button variant="outline" className="gap-2"><RotateCcw className="w-4 h-4" /> Clear</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </TabsContent>

        {/* ── Roles & Permissions Tab ───────────────────────── */}
        <TabsContent value="roles">
          <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
            <motion.div variants={item}>
              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#0f5c75]" /> Role Management
                  </CardTitle>
                  <CardDescription>Configure what each role can access within the system.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-muted/50 border-b">
                          <th className="text-left px-4 py-3 font-semibold text-foreground min-w-[140px]">Module</th>
                          {roles.map(r => (
                            <th key={r.name} className="text-center px-4 py-3 font-semibold text-foreground min-w-[110px]">
                              <Badge variant="outline" className={`${r.color} font-medium`}>{r.name}</Badge>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {modules.map((mod, pIdx) => (
                          <tr key={mod} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                            <td className="px-4 py-3 font-medium text-foreground">{mod}</td>
                            {roles.map((_, rIdx) => (
                              <td key={rIdx} className="px-4 py-3 text-center">
                                <button
                                  onClick={() => toggle(rIdx, pIdx)}
                                  className={`transition-colors ${rIdx === 0 ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:scale-110 transition-transform'}`}
                                >
                                  {permMatrix[rIdx][pIdx]
                                    ? <CheckSquare className="w-5 h-5 text-[#0f5c75] mx-auto" />
                                    : <Square className="w-5 h-5 text-muted-foreground mx-auto" />}
                                </button>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button className="gap-2"><Save className="w-4 h-4" /> Save Permissions</Button>
                    <Button variant="outline" className="gap-2" onClick={() => setPermMatrix(roles.map(r => [...r.permissions]))}>
                      <RotateCcw className="w-4 h-4" /> Reset to Default
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </TabsContent>

        {/* ── Notifications Tab ─────────────────────────────── */}
        <TabsContent value="notifications">
          <motion.div variants={container} initial="hidden" animate="show" className="max-w-3xl space-y-6">
            <motion.div variants={item}>
              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#0f5c75]" /> Email Notifications
                  </CardTitle>
                  <CardDescription>Manage what emails you receive from the system.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/40 transition-colors">
                    <Checkbox 
                      id="emailBilling" 
                      checked={notifications.emailBilling} 
                      onCheckedChange={() => toggleNotification('emailBilling')} 
                    />
                    <div className="space-y-1 leading-none">
                      <Label htmlFor="emailBilling" className="cursor-pointer">Billing & Revenue Reports</Label>
                      <p className="text-sm text-muted-foreground">Receive weekly summaries of collections and dues.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/40 transition-colors">
                    <Checkbox 
                      id="emailSecurity" 
                      checked={notifications.emailSecurity} 
                      onCheckedChange={() => toggleNotification('emailSecurity')} 
                    />
                    <div className="space-y-1 leading-none">
                      <Label htmlFor="emailSecurity" className="cursor-pointer">Security Alerts</Label>
                      <p className="text-sm text-muted-foreground">Get notified about new logins and permission changes.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/40 transition-colors">
                    <Checkbox 
                      id="emailMarketing" 
                      checked={notifications.emailMarketing} 
                      onCheckedChange={() => toggleNotification('emailMarketing')} 
                    />
                    <div className="space-y-1 leading-none">
                      <Label htmlFor="emailMarketing" className="cursor-pointer">News & Updates</Label>
                      <p className="text-sm text-muted-foreground">Receive updates about the platform and new features.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={item}>
              <Card className="border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#0f5c75]" /> Push & SMS Alerts
                  </CardTitle>
                  <CardDescription>Configure real-time alerts sent to your devices.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/40 transition-colors">
                    <Checkbox 
                      id="pushComplaints" 
                      checked={notifications.pushComplaints} 
                      onCheckedChange={() => toggleNotification('pushComplaints')} 
                    />
                    <div className="space-y-1 leading-none">
                      <Label htmlFor="pushComplaints" className="cursor-pointer">Consumer Complaints</Label>
                      <p className="text-sm text-muted-foreground">Immediate push notifications for urgent consumer issues.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/40 transition-colors">
                    <Checkbox 
                      id="pushPayments" 
                      checked={notifications.pushPayments} 
                      onCheckedChange={() => toggleNotification('pushPayments')} 
                    />
                    <div className="space-y-1 leading-none">
                      <Label htmlFor="pushPayments" className="cursor-pointer">Payment Failures</Label>
                      <p className="text-sm text-muted-foreground">Alerts when large transactions fail or are reversed.</p>
                    </div>
                  </div>
                  <Separator className="my-4" />
                  <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/40 transition-colors">
                    <Checkbox 
                      id="smsAlerts" 
                      checked={notifications.smsAlerts} 
                      onCheckedChange={() => toggleNotification('smsAlerts')} 
                    />
                    <div className="space-y-1 leading-none">
                      <Label htmlFor="smsAlerts" className="cursor-pointer">Critical SMS Alerts</Label>
                      <p className="text-sm text-muted-foreground">Receive SMS messages for critical system downtime or breaches.</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-3 mt-6 pt-4">
                    <Button className="gap-2"><Save className="w-4 h-4" /> Save Preferences</Button>
                    <Button variant="outline" className="gap-2" onClick={() => setNotifications({
                      emailBilling: true, emailSecurity: true, emailMarketing: false,
                      pushComplaints: true, pushPayments: true, smsAlerts: false
                    })}>
                      <RotateCcw className="w-4 h-4" /> Reset
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
