import { Link, useLocation } from "wouter"
import { useAuth } from "@/hooks/use-auth"
import { useGetSearchSuggestions } from "@workspace/api-client-react"
import { Search, Upload, User, LogOut, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect, useRef } from "react"
import { Input } from "@/components/ui/input"

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLFormElement>(null);

  const { data: suggestions } = useGetSearchSuggestions(
    { q: debouncedSearch },
    { query: { enabled: debouncedSearch.length > 1 } }
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent, term?: string) => {
    e.preventDefault();
    const query = term || searchQuery;
    if (query.trim()) {
      setShowSuggestions(false);
      setLocation(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <nav className="fixed top-0 inset-x-0 z-50 glass-panel border-b-0 border-white/5">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg group-hover:shadow-primary/50 transition-all">
            <div className="w-3 h-3 bg-white rounded-sm rotate-45" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight hidden md:block bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
            PixelCanvas
          </span>
        </Link>

        <form 
          ref={searchRef}
          onSubmit={(e) => handleSearch(e)} 
          className="flex-1 max-w-md relative"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Search stunning wallpapers..." 
            className="w-full pl-9 bg-background/50 border-white/10 focus-visible:ring-primary/50 rounded-full"
          />
          
          {/* Suggestions Dropdown */}
          {showSuggestions && suggestions && suggestions.length > 0 && (
            <div className="absolute top-full mt-2 left-0 right-0 glass-panel rounded-xl border-white/10 shadow-2xl overflow-hidden py-2 z-50">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => handleSearch(e, suggestion)}
                  className="w-full text-left px-4 py-2 hover:bg-white/5 text-sm transition-colors"
                >
                  <Search className="w-3 h-3 inline-block mr-2 text-muted-foreground" />
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </form>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {isAuthenticated ? (
            <>
              <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:text-white rounded-full">
                <Link href="/upload">
                  <Upload className="w-5 h-5" />
                </Link>
              </Button>
              
              {(user?.role === "admin" || user?.role === "moderator") && (
                <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:text-primary rounded-full hidden sm:flex">
                  <Link href="/admin">
                    <Shield className="w-5 h-5" />
                  </Link>
                </Button>
              )}

              <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:text-white rounded-full overflow-hidden">
                <Link href={`/profile/${user?.username}`}>
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.username} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-5 h-5" />
                  )}
                </Link>
              </Button>
              
              <Button variant="ghost" size="icon" onClick={() => logout()} className="text-muted-foreground hover:text-destructive rounded-full hidden sm:flex">
                <LogOut className="w-5 h-5" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild className="hidden sm:inline-flex text-muted-foreground hover:text-white">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild className="rounded-full bg-primary/90 hover:bg-primary shadow-lg shadow-primary/20">
                <Link href="/register">Sign Up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
