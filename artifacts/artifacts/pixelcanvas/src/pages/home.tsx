import { useGetTrendingWallpapers, useListWallpapers, useListCategories } from "@workspace/api-client-react"
import { MasonryGrid } from "@/components/shared/MasonryGrid"
import { WallpaperCard, WallpaperCardSkeleton } from "@/components/shared/WallpaperCard"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Link } from "wouter"
import { Badge } from "@/components/ui/badge"

export default function Home() {
  const { data: trending, isLoading: isLoadingTrending } = useGetTrendingWallpapers({ limit: 12 })
  const { data: latest, isLoading: isLoadingLatest } = useListWallpapers({ sort: "newest", limit: 20 })
  const { data: categories } = useListCategories()

  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Section */}
      <section className="relative py-24 px-4 overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        
        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8">
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-white/90 to-white/50 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            Elevate your screen.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150">
            Discover curated, high-resolution wallpapers from creators around the globe.
          </p>
          
          <div className="flex flex-wrap justify-center gap-2 pt-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
            {categories?.slice(0, 6).map((cat) => (
              <Link key={cat.id} href={`/category/${cat.slug}`}>
                <Badge variant="glass" className="px-4 py-1.5 text-sm cursor-pointer hover:bg-white/20 transition-colors">
                  {cat.name}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-[1600px] mx-auto w-full px-4 py-12 flex-1">
        <Tabs defaultValue="trending" className="w-full space-y-8">
          <div className="flex items-center justify-between">
            <TabsList className="bg-white/5 border border-white/10 p-1 glass-panel">
              <TabsTrigger value="trending" className="rounded-sm data-[state=active]:bg-primary data-[state=active]:text-white">
                Trending
              </TabsTrigger>
              <TabsTrigger value="latest" className="rounded-sm data-[state=active]:bg-primary data-[state=active]:text-white">
                Latest Arrivals
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="trending" className="animate-in fade-in duration-500">
            <MasonryGrid>
              {isLoadingTrending
                ? Array.from({ length: 8 }).map((_, i) => <WallpaperCardSkeleton key={i} />)
                : trending?.map((wallpaper) => (
                    <WallpaperCard key={wallpaper.id} wallpaper={wallpaper} />
                  ))}
            </MasonryGrid>
          </TabsContent>

          <TabsContent value="latest" className="animate-in fade-in duration-500">
            <MasonryGrid>
              {isLoadingLatest
                ? Array.from({ length: 8 }).map((_, i) => <WallpaperCardSkeleton key={i} />)
                : latest?.wallpapers.map((wallpaper) => (
                    <WallpaperCard key={wallpaper.id} wallpaper={wallpaper} />
                  ))}
            </MasonryGrid>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  )
}
