import { useState } from "react"
import { useLocation, Link } from "wouter"
import { useAuth } from "@/hooks/use-auth"
import { useRegisterUser } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { ArrowRight, Mail, Lock, User } from "lucide-react"

export default function Register() {
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const { setToken } = useAuth()
  const [, setLocation] = useLocation()
  
  const registerMutation = useRegisterUser()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    registerMutation.mutate(
      { data: { username, email, password } },
      {
        onSuccess: (data) => {
          setToken(data.token)
          toast.success("Welcome to PixelCanvas!")
          setLocation("/")
        },
        onError: () => {
          toast.error("Registration failed. Try a different username/email.")
        }
      }
    )
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row-reverse min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_left,hsl(var(--secondary)/0.2),transparent_40%),radial-gradient(circle_at_bottom_right,hsl(var(--accent)/0.2),transparent_40%)]" />

      {/* Hero Visual side */}
      <div className="hidden md:flex flex-1 relative z-10 flex-col justify-between p-12 bg-black/40 border-l border-white/5 backdrop-blur-md">
        <div className="space-y-4">
          <h1 className="text-5xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-br from-white to-white/60">
            Join the collective.
          </h1>
          <p className="text-xl text-muted-foreground max-w-md">
            Upload your art, discover inspiration, and curate your perfect gallery.
          </p>
        </div>
      </div>

      {/* Form side */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-sm space-y-8 glass-panel p-8 rounded-2xl shadow-2xl">
          <div className="space-y-2 text-center">
            <h2 className="text-3xl font-display font-semibold tracking-tight text-white">Register</h2>
            <p className="text-muted-foreground text-sm">Create an account to start sharing</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2 relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input 
                type="text" 
                placeholder="Username (min 3 chars)" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={3}
                className="pl-10 bg-background/50 border-white/10"
              />
            </div>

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
                placeholder="Password (min 8 chars)" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="pl-10 bg-background/50 border-white/10"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full font-semibold group" 
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "Creating account..." : "Create Account"}
              {!registerMutation.isPending && <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline hover:text-primary/80 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
