import { useState } from "react"
import { useLocation, Link } from "wouter"
import { useAuth } from "@/hooks/use-auth"
import { useLoginUser } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { ArrowRight, Mail, Lock } from "lucide-react"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const { setToken } = useAuth()
  const [, setLocation] = useLocation()
  
  const loginMutation = useLoginUser()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loginMutation.mutate(
      { data: { email, password } },
      {
        onSuccess: (data) => {
          setToken(data.token)
          toast.success("Welcome back to PixelCanvas!")
          setLocation("/")
        },
        onError: () => {
          toast.error("Invalid credentials. Please try again.")
        }
      }
    )
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.2),transparent_40%),radial-gradient(circle_at_bottom_left,hsl(var(--accent)/0.2),transparent_40%)]" />

      {/* Hero Visual side */}
      <div className="hidden md:flex flex-1 relative z-10 flex-col justify-between p-12 bg-black/40 border-r border-white/5 backdrop-blur-md">
        <div className="space-y-4">
          <h1 className="text-5xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-br from-white to-white/60">
            Welcome back to your gallery.
          </h1>
          <p className="text-xl text-muted-foreground max-w-md">
            Dive into millions of high-quality wallpapers submitted by artists worldwide.
          </p>
        </div>
      </div>

      {/* Form side */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-sm space-y-8 glass-panel p-8 rounded-2xl shadow-2xl">
          <div className="space-y-2 text-center">
            <h2 className="text-3xl font-display font-semibold tracking-tight text-white">Login</h2>
            <p className="text-muted-foreground text-sm">Enter your credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2 relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input 
                type="email" 
                placeholder="Email address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-10 bg-background/50 border-white/10"
              />
            </div>
            
            <div className="space-y-2 relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input 
                type="password" 
                placeholder="Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pl-10 bg-background/50 border-white/10"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full font-semibold group" 
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
              {!loginMutation.isPending && <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/register" className="text-primary hover:underline hover:text-primary/80 transition-colors">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
