import { useParams } from "wouter"
import { 
  useGetUserProfile, 
  useGetUserWallpapers, 
  useGetUserFavorites 
} from "@workspace/api-client-react"
import { MasonryGrid } from "@/components/shared/MasonryGrid"
import { WallpaperCard, WallpaperCardSkeleton } from "@/components/shared/WallpaperCard"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { User, Image as ImageIcon, Heart, Download } from "lucide-react"
import { formatNumber } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

export default function Profile() {
  const params = useParams<{ username: string }>()
  const username = params.username || ""

  const { data: profile, isLoading: isProfileLoading } = useGetUserProfile(username, {
    query: { enabled: !!username }
  })

  const { data: uploads, isLoading: isUploadsLoading } = useGetUserWallpapers(username, { limit: 20 }, {
    query: { enabled: !!username }
  })

  const { data: favorites, isLoading: isFavoritesLoading } = useGetUserFavorites({ page: 1 }, {
    query: { enabled: !!username } // Technically favorites might be "me" only depending on API, but we'll try
  })

  if (isProfileLoading) {
    return (
      <div className="max-w-5xl mx-auto w-full px-4 py-12 space-y-8">
        <Skeleton className="w-full h-48 rounded-2xl" />
        <MasonryGrid>
          {Array.from({ length: 6 }).map((_, i) => <WallpaperCardSkeleton key={i} />)}
        </MasonryGrid>
      </div>
    )
  }

  if (!profile) {
    return <div className="p-8 text-center text-muted-foreground text-xl">User not found</div>
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Profile Header */}
      <div className="relative pt-32 pb-12 px-4 border-b border-white/5 bg-black/20">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.15),transparent_70%)]" />
        
        <div className="max-w-5xl mx-auto relative z-10 flex flex-col md:flex-row items-center md:items-end gap-6 text-center md:text-left">
          <div className="w-32 h-32 rounded-full border-4 border-background bg-card overflow-hidden shadow-xl shrink-0 -mt-16 bg-primary/20">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.username} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-primary text-5xl">
                {profile.username.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          
          <div className="flex-1 space-y-2">
            <h1 className="text-4xl font-display font-bold">{profile.username}</h1>
            <p className="text-muted-foreground max-w-lg mx-auto md:mx-0">
              {profile.bio || "No bio provided."}
            </p>
            <p className="text-sm text-white/40">Joined {new Date(profile.createdAt).toLocaleDateString()}</p>
          </div>

          <div className="flex gap-6 pt-4 md:pt-0">
            <div className="text-center">
              <p className="text-2xl font-bold font-mono">{formatNumber(profile.uploadCount || 0)}</p>
              <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                <ImageIcon className="w-3 h-3" /> Uploads
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold font-mono">{formatNumber(profile.totalLikes || 0)}</p>
              <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                <Heart className="w-3 h-3" /> Likes
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold font-mono">{formatNumber(profile.totalDownloads || 0)}</p>
              <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                <Download className="w-3 h-3" /> Downloads
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="max-w-[1600px] mx-auto w-full px-4 py-8 flex-1">
        <Tabs defaultValue="uploads" className="w-full">
          <TabsList className="bg-transparent border-b border-white/10 rounded-none p-0 w-full justify-start h-auto mb-8 space-x-8">
            <TabsTrigger 
              value="uploads" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-3 text-lg"
            >
              Gallery
            </TabsTrigger>
            <TabsTrigger 
              value="favorites" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-3 text-lg"
            >
              Favorites
            </TabsTrigger>
          </TabsList>

          <TabsContent value="uploads" className="mt-0">
            <MasonryGrid>
              {isUploadsLoading
                ? Array.from({ length: 8 }).map((_, i) => <WallpaperCardSkeleton key={i} />)
                : uploads?.wallpapers.map((wallpaper) => (
                    <WallpaperCard key={wallpaper.id} wallpaper={wallpaper} />
                  ))}
            </MasonryGrid>
            {uploads?.wallpapers.length === 0 && (
              <div className="text-center py-20 text-muted-foreground">
                This user hasn't uploaded any wallpapers yet.
              </div>
            )}
          </TabsContent>

          <TabsContent value="favorites" className="mt-0">
            <MasonryGrid>
              {isFavoritesLoading
                ? Array.from({ length: 8 }).map((_, i) => <WallpaperCardSkeleton key={i} />)
                : favorites?.wallpapers.map((wallpaper) => (
                    <WallpaperCard key={wallpaper.id} wallpaper={wallpaper} />
                  ))}
            </MasonryGrid>
            {favorites?.wallpapers.length === 0 && (
              <div className="text-center py-20 text-muted-foreground">
                No favorite wallpapers found.
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
