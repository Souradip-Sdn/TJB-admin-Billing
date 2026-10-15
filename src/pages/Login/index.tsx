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
import { setAuthToken, setUserInfo } from "@/lib/auth"

const formSchema = z.object({
  username: z.string().min(1, { message: "Email is required." }),
  password: z.string().min(1, { message: "Password is required." }),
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
    const { username, password } = values

    toast.promise(
      (async () => {
        const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
        const endpoint = (import.meta.env.VITE_API_ENDPOINT_FOR_LOGIN ?? '').replace(/^\/+/, '')

        if (!baseUrl || !endpoint) {
          throw new Error('Login API not configured. Check VITE_API_BASE_URL and VITE_API_ENDPOINT_FOR_LOGIN in .env')
        }

        const url = `${baseUrl}/${endpoint}`

        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          // Send strictly as 'email' per backend requirements
          body: JSON.stringify({
            email: username.trim(),
            password
          }),
        })

        // Try to parse JSON regardless of status code
        let body: any = {}
        try { body = await response.json() } catch { /* non-JSON body */ }

        if (!response.ok) {
          throw new Error(
            body?.message || body?.error || body?.detail ||
            `Login failed (HTTP ${response.status})`
          )
        }

        // Extract token and user info based on the backend's response structure
        const token: string =
          body?.session?.access_token ||
          body?.access_token ||
          body?.accessToken ||
          body?.token ||
          body?.data?.access_token ||
          body?.data?.token ||
          body?.jwt ||
          body?.access ||
          response.headers.get('Authorization')?.replace('Bearer ', '') ||
          ''

        if (!token) {
          console.error('Login response body:', body)
          throw new Error(
            'Authentication succeeded but no token was found. Response: ' + 
            JSON.stringify(body).substring(0, 100)
          )
        }

        // Persist token + user info
        setAuthToken(token)
        const userInfo = body?.session?.user || body?.user || body?.data?.user || body?.admin || body?.data || {}
        setUserInfo(typeof userInfo === 'object' ? userInfo : { raw: userInfo })

        navigate('/admin/dashboard')
        return body?.message || 'Welcome back!'
      })(),
      {
        loading: 'Authenticating…',
        success: (message) => message,
        error: (err: Error) => err.message,
      }
    )
  }

  return (
    <div className="flex min-h-screen">
      {/* Left Side: Artwork/Branding */}
      <div className="hidden lg:flex w-1/2 bg-primary items-center justify-center p-12 text-primary-foreground relative overflow-hidden">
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
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="admin@example.com" {...field} />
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