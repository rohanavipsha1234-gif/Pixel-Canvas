import { useGetCategory } from "@workspace/api-client-react"
import { useParams } from "wouter"
import { MasonryGrid } from "@/components/shared/MasonryGrid"
import { WallpaperCard, WallpaperCardSkeleton } from "@/components/shared/WallpaperCard"

export default function CategoryPage() {
  const params = useParams<{ slug: string }>()
  const slug = params.slug || ""

  const { data, isLoading, error } = useGetCategory(
    slug,
    { query: { enabled: !!slug } }
  )

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <p className="text-muted-foreground text-xl">Category not found.</p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="relative h-64 overflow-hidden border-b border-white/5 flex items-center justify-center">
        {data?.category.thumbnailUrl && (
          <img 
            src={data.category.thumbnailUrl} 
            alt={data.category.name}
            className="absolute inset-0 w-full h-full object-cover opacity-30" 
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background to-background/50" />
        
        <div className="relative z-10 text-center space-y-2">
          <h1 className="text-5xl font-display font-bold text-white capitalize">{data?.category.name || slug}</h1>
          <p className="text-muted-foreground">
            {data ? `${data.total} exquisite wallpapers` : "Loading..."}
          </p>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto w-full px-4 py-12 flex-1">
        <MasonryGrid>
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <WallpaperCardSkeleton key={i} />)
            : data?.wallpapers.map((wallpaper) => (
                <WallpaperCard key={wallpaper.id} wallpaper={wallpaper} />
              ))}
        </MasonryGrid>
        
        {!isLoading && data?.wallpapers.length === 0 && (
          <div className="py-20 text-center text-muted-foreground">
            <p>No wallpapers in this category yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
