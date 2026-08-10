import { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Map,
  Users,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  Search,
  Bell,
  ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const sidebarNavItems = [
  { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Zone List", href: "/admin/zones", icon: Map },
  { title: "Consumer List", href: "/admin/consumers", icon: Users },
  { title: "Billing Summary", href: "/admin/billing", icon: CreditCard },
  { title: "Settings", href: "/admin/settings", icon: Settings },
]

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isLogoutOpen, setIsLogoutOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  // Generate breadcrumbs based on pathname
  const pathnames = location.pathname.split('/').filter((x) => x)
  const breadcrumbs = pathnames.map((value, index) => {
    const to = `/${pathnames.slice(0, index + 1).join('/')}`
    return { name: value.charAt(0).toUpperCase() + value.slice(1), to }
  }).filter(b => b.name !== 'Admin')

  const handleLogout = () => {
    // Perform logout logic here
    setIsLogoutOpen(false)
    navigate('/login')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card border-r">
      <div className="p-4 flex items-center gap-3 border-b">
        <img
          src="/jal-board-logo.png"
          alt="Tripura Jal Board"
          className="w-10 h-10 rounded-full shrink-0 object-contain"
        />
        <motion.div
          initial={false}
          animate={{ opacity: isCollapsed ? 0 : 1, width: isCollapsed ? 0 : 'auto' }}
          className="overflow-hidden"
        >
          <p className="font-bold text-sm leading-tight whitespace-nowrap text-foreground">Tripura Jal Board</p>
          <p className="text-[11px] text-muted-foreground whitespace-nowrap">Admin Panel</p>
        </motion.div>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
        {sidebarNavItems.map((item) => {
          const isActive = location.pathname.includes(item.href)
          return (
            <Link key={item.href} to={item.href}>
              <div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive
                  ? 'bg-primary text-primary-foreground font-medium shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <motion.span
                  initial={false}
                  animate={{ opacity: isCollapsed ? 0 : 1, width: isCollapsed ? 0 : 'auto' }}
                  className="whitespace-nowrap overflow-hidden text-sm"
                >
                  {item.title}
                </motion.span>
              </div>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t">
        <button
          onClick={() => setIsLogoutOpen(true)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <motion.span
            initial={false}
            animate={{ opacity: isCollapsed ? 0 : 1, width: isCollapsed ? 0 : 'auto' }}
            className="whitespace-nowrap overflow-hidden text-sm font-medium"
          >
            Logout
          </motion.span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 80 : 260 }}
        className="hidden md:block z-20 shrink-0 relative"
      >
        <SidebarContent />
        {/* Collapse Toggle */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-8 bg-card border rounded-full p-1 shadow-sm hover:bg-muted"
        >
          <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${isCollapsed ? '' : 'rotate-180'}`} />
        </button>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-card border-b z-10 shrink-0">
          <div className="flex items-center gap-4">
            {/* Mobile Sidebar Toggle */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <SidebarContent />
              </SheetContent>
            </Sheet>

            {/* Logo + Panel Name visible on mobile, hidden on desktop (desktop uses sidebar) */}
            <div className="flex items-center gap-2.5 md:hidden">
              <img src="/jal-board-logo.png" alt="Jal Board" className="w-8 h-8 rounded-full object-contain" />
              <div className="leading-tight">
                <p className="text-xs font-bold text-foreground">Tripura Jal Board</p>
                <p className="text-[10px] text-muted-foreground">Admin Panel</p>
              </div>
            </div>

            {/* Breadcrumbs (desktop) */}
            <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
              <span>Admin</span>
              {breadcrumbs.map((crumb, index) => (
                <div key={crumb.to} className="flex items-center gap-2">
                  <ChevronRight className="w-4 h-4" />
                  <Link
                    to={crumb.to}
                    className={index === breadcrumbs.length - 1 ? 'text-foreground font-medium' : 'hover:text-foreground'}
                  >
                    {crumb.name}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Global Search */}
            <div className="hidden md:flex relative w-64 group">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                placeholder="Search consumers, zones..."
                className="pl-9 bg-muted/50 border-transparent focus-visible:bg-background focus-visible:ring-1 transition-all"
              />
            </div>

            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-destructive rounded-full border border-card" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8 border">
                    <AvatarImage src="" alt="Admin" />
                    <AvatarFallback className="bg-primary/10 text-primary font-medium text-xs">AD</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">Super Admin</p>
                    <p className="text-xs leading-none text-muted-foreground">admin@jalboard.gov.in</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/admin/settings">Profile Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsLogoutOpen(true)} className="text-destructive focus:text-destructive">
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-[#F4F4F5]/50 dark:bg-background p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Logout Confirmation Dialog */}
      <Dialog open={isLogoutOpen} onOpenChange={setIsLogoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure you want to logout?</DialogTitle>
            <DialogDescription>
              You will need to re-enter your credentials to access the billing system again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsLogoutOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleLogout}>Logout</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
