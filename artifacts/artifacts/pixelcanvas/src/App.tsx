import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { AuthProvider } from '@/hooks/use-auth';
import { Navbar } from '@/components/layout/Navbar';

// Page Imports
import Home from '@/pages/home';
import WallpaperDetail from '@/pages/wallpaper/[id]';
import Upload from '@/pages/upload';
import Profile from '@/pages/profile/[username]';
import Search from '@/pages/search';
import Category from '@/pages/category/[slug]';
import Admin from '@/pages/admin';
import Login from '@/pages/login';
import Register from '@/pages/register';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <div className="min-h-screen bg-background text-foreground dark">
      <Navbar />
      <main className="pt-16 min-h-[100dvh] flex flex-col">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/wallpaper/:id" component={WallpaperDetail} />
          <Route path="/upload" component={Upload} />
          <Route path="/profile/:username" component={Profile} />
          <Route path="/search" component={Search} />
          <Route path="/category/:slug" component={Category} />
          <Route path="/admin" component={Admin} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <AuthProvider>
          <Router />
          <Toaster theme="dark" position="bottom-right" className="font-sans" />
        </AuthProvider>
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
