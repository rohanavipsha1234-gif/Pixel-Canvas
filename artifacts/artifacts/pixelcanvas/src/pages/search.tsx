import { useSearchWallpapers } from "@workspace/api-client-react"
import { useSearch } from "wouter"
import { MasonryGrid } from "@/components/shared/MasonryGrid"
import { WallpaperCard, WallpaperCardSkeleton } from "@/components/shared/WallpaperCard"

export default function SearchResults() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const q = searchParams.get("q") || "";

  const { data, isLoading } = useSearchWallpapers(
    { q },
    { query: { enabled: !!q } }
  );

  return (
    <div className="flex-1 flex flex-col max-w-[1600px] mx-auto w-full px-4 py-8">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-display font-bold">
          Search results for <span className="text-primary">"{q}"</span>
        </h1>
        <p className="text-muted-foreground">
          {data ? `${data.total} wallpapers found` : "Searching..."}
        </p>
      </div>

      <MasonryGrid>
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <WallpaperCardSkeleton key={i} />)
          : data?.wallpapers.map((wallpaper) => (
              <WallpaperCard key={wallpaper.id} wallpaper={wallpaper} />
            ))}
      </MasonryGrid>
      
      {!isLoading && data?.wallpapers.length === 0 && (
        <div className="py-20 text-center text-muted-foreground">
          <p>No wallpapers found for this query.</p>
        </div>
      )}
    </div>
  )
}
