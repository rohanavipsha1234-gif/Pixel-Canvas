import { Wallpaper } from "@workspace/api-client-react"
import { Heart, Download, Eye } from "lucide-react"
import { Link } from "wouter"
import { formatNumber } from "@/lib/utils"
import { useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"

export function WallpaperCard({ wallpaper }: { wallpaper: Wallpaper }) {
  const [isLoaded, setIsLoaded] = useState(false);

  // Generate a predictable gradient based on wallpaper ID
  const hue1 = (wallpaper.id * 137) % 360;
  const hue2 = (wallpaper.id * 277) % 360;

  return (
    <Link href={`/wallpaper/${wallpaper.id}`}>
      <div className="group relative w-full overflow-hidden rounded-xl bg-muted cursor-pointer transition-all duration-300 hover:scale-[1.02] shadow-sm hover:shadow-primary/20 hover:shadow-xl mb-4">
        
        {/* Placeholder Gradient */}
        {!isLoaded && (
          <div 
            className="absolute inset-0 z-0 animate-pulse"
            style={{ 
              background: `linear-gradient(135deg, hsl(${hue1} 50% 20%), hsl(${hue2} 50% 20%))` 
            }}
          />
        )}

        <img
          src={wallpaper.thumbnailUrl || wallpaper.imageUrl}
          alt={wallpaper.title}
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
          className={`w-full object-cover transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        />

        {/* Glassmorphism Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
          <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="text-white font-display font-semibold truncate text-lg">{wallpaper.title}</h3>
            <p className="text-white/70 text-sm truncate mb-3">by {wallpaper.uploaderName}</p>
            
            <div className="flex items-center gap-4 text-white/90 text-xs">
              <span className="flex items-center gap-1">
                <Heart className="w-3.5 h-3.5" /> {formatNumber(wallpaper.likeCount)}
              </span>
              <span className="flex items-center gap-1">
                <Download className="w-3.5 h-3.5" /> {formatNumber(wallpaper.downloadCount)}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> {formatNumber(wallpaper.viewCount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}

export function WallpaperCardSkeleton() {
  return (
    <div className="w-full rounded-xl overflow-hidden mb-4 bg-card border border-border">
      <Skeleton className="w-full h-64" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  )
}
