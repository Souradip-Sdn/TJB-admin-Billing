import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { supabase } from "@/lib/supabase" // Import the client created above

// Domain appended to bare usernames (e.g. "admin" -> "admin@tjb.gov.in").
// Configurable via env so it always matches whatever domain your seeded/
// real accounts actually use — mismatch here was previously hardcoded and
// silently caused "Invalid Login Credentials" for bare-username logins.
const ADMIN_EMAIL_DOMAIN = import.meta.env.VITE_ADMIN_EMAIL_DOMAIN || "tjb.gov.in"

const formSchema = z.object({
  username: z.string().min(3, {
    message: "Username, Email, or Phone must be at least 3 characters.",
  }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters.",
  }),
  rememberMe: z.boolean().default(false).optional(),
})

export default function AdminLogin() {
  const navigate = useNavigate()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      password: "",
      rememberMe: false,
    },
  })

  function onSubmit(values: z.infer<typeof formSchema>) {
    const { username, password } = values;

    toast.promise(
      (async () => {
        let loginIdentifier = username.trim();
        let authResponse;

        // STEP 1: Determine Auth Payload and Sign In
        if (loginIdentifier.includes('@')) {
          authResponse = await supabase.auth.signInWithPassword({
            email: loginIdentifier,
            password: password,
          });
        } else if (/^\+?[0-9]{10,14}$/.test(loginIdentifier)) {
          if (loginIdentifier.length === 10) {
            loginIdentifier = `+91${loginIdentifier}`;
          }
          authResponse = await supabase.auth.signInWithPassword({
            phone: loginIdentifier,
            password: password,
          });
        } else {
          // Append configured domain for bare usernames
          authResponse = await supabase.auth.signInWithPassword({
            email: `${loginIdentifier}@${ADMIN_EMAIL_DOMAIN}`,
            password: password,
          });
        }

        const { data: authData, error: authError } = authResponse;

        if (authError) {
          throw new Error(authError.message || 'Invalid Login Credentials');
        }

        if (!authData.session) {
          throw new Error('Authentication failed. No active session created.');
        }

        // STEP 2: Call DB RPC via Supabase Client
        // The Supabase client automatically attaches the user's JWT to this request
        const { data: routingData, error: routingError } = await supabase.rpc('login_routing');

        if (routingError) {
          // Sign the user out locally if the routing fails
          await supabase.auth.signOut();
          throw new Error(routingError.message || 'Routing failed. Please contact support.');
        }

        // Enforce Admin/Staff Portal Restriction
        if (routingData.role === 'consumer') {
          await supabase.auth.signOut();
          throw new Error('Access Denied: This portal is for Administrators and Staff only.');
        }

        // STEP 3: Route User
        navigate(routingData.redirect_url);
        return routingData.message || 'Welcome back!';
      })(),
      {
        loading: 'Authenticating...',
        success: (message) => message,
        error: (err) => err.message,
      }
    )
  }

  return (
    <div className="flex min-h-screen">
      {/* Left Side: Artwork/Branding */}
      <div className="hidden lg:flex w-1/2 bg-primary items-center justify-center p-12 text-primary-foreground relative overflow-hidden">
        {/* Abstract Background Element */}
        <div className="absolute inset-0 opacity-10">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0,50 C30,80 70,20 100,50 L100,100 L0,100 Z" fill="white" />
          </svg>
        </div>

        <div className="max-w-lg space-y-8 relative z-10 text-center">
          <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-full bg-background/90 shadow-xl">
            <img
              src="/jal-board-logo.png"
              alt="Tripura Jal Board"
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">Tripura Jal Board</h1>
            <h2 className="text-lg font-semibold opacity-90">Government of Tripura</h2>
          </div>

          <p className="text-lg opacity-90 leading-relaxed">
            Enterprise Billing Management System. Sign in to manage consumers, zones, and revenue effectively.
          </p>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex w-full lg:w-1/2 flex-col justify-center items-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-2">
            <div className="lg:hidden flex justify-center mb-6">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-muted p-2 shadow-md">
                <img src="/jal-board-logo.png" alt="Tripura Jal Board" className="h-full w-auto" />
              </div>
            </div>
            <h2 className="text-3xl font-semibold tracking-tight">Admin Portal</h2>
            <p className="text-sm text-muted-foreground">Enter your credentials to access the dashboard.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username / Email / Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="admin or +91..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Password</FormLabel>
                      <a href="#" className="text-sm font-medium text-primary hover:underline">
                        Forgot password?
                      </a>
                    </div>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rememberMe"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="text-sm font-normal text-muted-foreground cursor-pointer">
                        Remember me for 30 days
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-11" disabled={form.formState.isSubmitting}>
                Sign in to Admin Panel
              </Button>
            </form>
          </Form>

          <p className="text-center text-xs text-muted-foreground pt-6">
            © {new Date().getFullYear()} Tripura Jal Board. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}