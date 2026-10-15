import { useState, useEffect } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Bell,
  ChevronRight,
  Sun,
  Moon,
  CreditCard,
  User,
  ClipboardList
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import ConsumerSearch from '@/components/ConsumerSearch'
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
import { playSidebarSound } from '@/lib/audio'

const sidebarNavItems = [
  { title: "Dashboard", href: "/consumer/dashboard", icon: LayoutDashboard },
  { title: "Pay Bill", href: "/consumer/pay-bill", icon: CreditCard },
  { title: "Application Status", href: "/consumer/application-status", icon: ClipboardList },
  { title: "Consumer Profile", href: "/consumer/profile", icon: User },
]

export default function ConsumerLayout() {
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(true)
  const [isLogoutOpen, setIsLogoutOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Generate breadcrumbs based on pathname
  const pathnames = location.pathname.split('/').filter((x) => x)
  const breadcrumbs = pathnames.map((value, index) => {
    const to = `/${pathnames.slice(0, index + 1).join('/')}`
    return { name: value.charAt(0).toUpperCase() + value.slice(1), to }
  }).filter(b => b.name !== 'Consumer')

  const handleLogout = () => {
    sessionStorage.removeItem('consumer_token')
    setIsLogoutOpen(false)
    navigate('/consumer-login')
  }

  const SidebarContent = ({ collapsed = false }: { collapsed?: boolean }) => (
    <div className="flex flex-col h-full bg-card border-r">
      <div className="p-4 flex items-center gap-3 border-b">
        <img
          src="/jal-board-logo.png"
          alt="Tripura Jal Board"
          className="w-10 h-10 rounded-full shrink-0 object-contain dark:bg-white dark:p-0.5"
        />
        <motion.div
          initial={false}
          animate={{ opacity: collapsed ? 0 : 1, width: collapsed ? 0 : 'auto' }}
          className="overflow-hidden"
        >
          <p className="font-bold text-sm leading-tight whitespace-nowrap text-foreground">Tripura Jal Board</p>
          <p className="text-[11px] text-muted-foreground whitespace-nowrap">Consumer Portal</p>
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
                  animate={{ opacity: collapsed ? 0 : 1, width: collapsed ? 0 : 'auto' }}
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
            animate={{ opacity: collapsed ? 0 : 1, width: collapsed ? 0 : 'auto' }}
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
        animate={{ width: isDesktopCollapsed ? 80 : 260 }}
        onMouseEnter={() => {
          if (isDesktopCollapsed) playSidebarSound(true)
          setIsDesktopCollapsed(false)
        }}
        onMouseLeave={() => {
          if (!isDesktopCollapsed) playSidebarSound(false)
          setIsDesktopCollapsed(true)
        }}
        className="hidden md:block z-20 shrink-0 relative transition-all duration-300"
      >
        <SidebarContent collapsed={isDesktopCollapsed} />
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-18 flex items-center justify-between px-6 bg-card border-b z-10 shrink-0">
          <div className="flex items-center gap-4">
            {/* Mobile Sidebar Toggle */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <SidebarContent collapsed={false} />
              </SheetContent>
            </Sheet>

            {/* Logo + Panel Name visible on mobile, hidden on desktop (desktop uses sidebar) */}
            <div className="flex items-center gap-2.5 md:hidden">
              <img src="/jal-board-logo.png" alt="Jal Board" className="w-8 h-8 rounded-full object-contain dark:bg-white dark:p-0.5" />
              <div className="leading-tight">
                <p className="text-xs font-bold text-foreground">Tripura Jal Board</p>
                <p className="text-[10px] text-muted-foreground">Consumer Portal</p>
              </div>
            </div>

            {/* Breadcrumbs (desktop) */}
            <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
              <span>Consumer</span>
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
            <ConsumerSearch />

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="text-muted-foreground hover:text-foreground rounded-full transition-all duration-300"
              aria-label="Toggle theme"
            >
              {mounted && resolvedTheme === 'dark' ? (
                <Sun className="w-5 h-5 text-amber-500 transition-transform duration-300 rotate-0 hover:rotate-45" />
              ) : (
                <Moon className="w-5 h-5 transition-transform duration-300 hover:-rotate-12" />
              )}
            </Button>

            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <Bell className="w-5 h-5" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8 border">
                    <AvatarImage src="" alt="Consumer" />
                    <AvatarFallback className="bg-primary/10 text-primary font-medium text-xs">
                      CO
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      Consumer
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      User
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/consumer/profile">
                    <User className="w-4 h-4 mr-2" />
                    Consumer Profile
                  </Link>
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
              You will need to verify your phone number with an OTP to access your account again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setIsLogoutOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleLogout}>Logout</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
