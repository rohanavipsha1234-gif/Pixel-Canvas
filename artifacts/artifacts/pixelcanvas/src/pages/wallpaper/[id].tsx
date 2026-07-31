import { useParams, Link } from "wouter"
import { useState } from "react"
import { 
  useGetWallpaper, 
  useGetRelatedWallpapers,
  useLikeWallpaper,
  useDislikeWallpaper,
  useFavoriteWallpaper,
  useUnfavoriteWallpaper,
  useDownloadWallpaper,
  useListComments,
  useCreateComment,
  getGetWallpaperQueryKey,
  getListCommentsQueryKey
} from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { MasonryGrid } from "@/components/shared/MasonryGrid"
import { WallpaperCard } from "@/components/shared/WallpaperCard"
import { Heart, ThumbsDown, Download, Bookmark, Share2, AlertTriangle, ArrowLeft } from "lucide-react"
import { formatBytes, formatNumber } from "@/lib/utils"
import { toast } from "sonner"

export default function WallpaperDetail() {
  const params = useParams<{ id: string }>()
  const id = parseInt(params.id || "0")
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const [commentText, setCommentText] = useState("")

  const { data: wallpaper, isLoading } = useGetWallpaper(id, {
    query: { enabled: !!id }
  })

  const { data: related } = useGetRelatedWallpapers(id, { limit: 8 }, {
    query: { enabled: !!id }
  })

  const { data: commentsData } = useListComments(id, undefined, {
    query: { enabled: !!id }
  })

  // Mutations
  const likeMut = useLikeWallpaper()
  const dislikeMut = useDislikeWallpaper()
  const favMut = useFavoriteWallpaper()
  const unfavMut = useUnfavoriteWallpaper()
  const downloadMut = useDownloadWallpaper()
  const commentMut = useCreateComment()

  const handleLike = () => {
    if (!isAuthenticated) return toast.error("Please login to react.")
    likeMut.mutate({ id }, {
      onSuccess: (res) => {
        queryClient.setQueryData(getGetWallpaperQueryKey(id), (old: any) => 
          old ? { ...old, likeCount: res.likeCount, dislikeCount: res.dislikeCount, userReaction: res.userReaction } : old
        )
      }
    })
  }

  const handleDislike = () => {
    if (!isAuthenticated) return toast.error("Please login to react.")
    dislikeMut.mutate({ id }, {
      onSuccess: (res) => {
        queryClient.setQueryData(getGetWallpaperQueryKey(id), (old: any) => 
          old ? { ...old, likeCount: res.likeCount, dislikeCount: res.dislikeCount, userReaction: res.userReaction } : old
        )
      }
    })
  }

  const handleFavorite = () => {
    if (!isAuthenticated) return toast.error("Please login to favorite.")
    if (wallpaper?.isFavorited) {
      unfavMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.setQueryData(getGetWallpaperQueryKey(id), (old: any) => 
            old ? { ...old, isFavorited: false } : old
          )
          toast.success("Removed from favorites")
        }
      })
    } else {
      favMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.setQueryData(getGetWallpaperQueryKey(id), (old: any) => 
            old ? { ...old, isFavorited: true } : old
          )
          toast.success("Added to favorites")
        }
      })
    }
  }

  const handleDownload = () => {
    downloadMut.mutate({ id }, {
      onSuccess: (res) => {
        queryClient.setQueryData(getGetWallpaperQueryKey(id), (old: any) => 
          old ? { ...old, downloadCount: res.downloadCount } : old
        )
        // Trigger download via anchor
        const a = document.createElement("a")
        a.href = res.downloadUrl
        a.download = wallpaper?.title || "wallpaper.jpg"
        a.click()
      }
    })
  }

  const handleComment = () => {
    if (!isAuthenticated) return toast.error("Please login to comment.")
    if (!commentText.trim()) return
    
    commentMut.mutate({ id, data: { content: commentText } }, {
      onSuccess: () => {
        setCommentText("")
        queryClient.invalidateQueries({ queryKey: getListCommentsQueryKey(id) })
        toast.success("Comment added")
      }
    })
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success("Link copied to clipboard!")
  }

  if (isLoading) {
    return (
      <div className="flex-1 p-4 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="w-full aspect-video rounded-xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="w-full h-12" />
          <Skeleton className="w-full h-64" />
        </div>
      </div>
    )
  }

  if (!wallpaper) {
    return <div className="p-8 text-center text-muted-foreground">Wallpaper not found.</div>
  }

  return (
    <div className="flex-1">
      <div className="max-w-[1600px] mx-auto w-full px-4 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Col: Image & Comments */}
        <div className="lg:col-span-3 space-y-8">
          <Button variant="ghost" asChild className="mb-4 text-muted-foreground hover:text-white">
            <Link href="/"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Gallery</Link>
          </Button>

          <div className="relative rounded-2xl overflow-hidden bg-black/50 border border-white/10 group">
            <img 
              src={wallpaper.imageUrl} 
              alt={wallpaper.title}
              className="w-full h-auto max-h-[80vh] object-contain mx-auto"
            />
          </div>

          <div className="space-y-6 max-w-3xl">
            <h3 className="text-2xl font-display font-semibold">Comments ({commentsData?.total || 0})</h3>
            
            {isAuthenticated && (
              <div className="space-y-2">
                <Textarea 
                  placeholder="Share your thoughts..." 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="bg-card border-white/10"
                />
                <Button onClick={handleComment} disabled={commentMut.isPending || !commentText.trim()}>
                  {commentMut.isPending ? "Posting..." : "Post Comment"}
                </Button>
              </div>
            )}

            <div className="space-y-4">
              {commentsData?.comments.map((comment) => (
                <div key={comment.id} className="flex gap-4 p-4 rounded-xl bg-card border border-white/5">
                  <div className="w-10 h-10 rounded-full bg-primary/20 overflow-hidden flex-shrink-0">
                    {comment.userAvatarUrl ? (
                      <img src={comment.userAvatarUrl} alt={comment.username} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-bold text-primary">
                        {comment.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Link href={`/profile/${comment.username}`} className="font-semibold hover:underline">
                        {comment.username}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-white/80 whitespace-pre-wrap">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Metadata & Actions */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-6 sticky top-24">
            <div>
              <h1 className="text-3xl font-display font-bold mb-2">{wallpaper.title}</h1>
              <p className="text-muted-foreground">{wallpaper.description || "No description provided."}</p>
            </div>

            <div className="flex items-center gap-3 pb-6 border-b border-white/10">
              <Link href={`/profile/${wallpaper.uploaderName}`} className="w-12 h-12 rounded-full bg-primary/20 overflow-hidden shrink-0">
                {wallpaper.uploader?.avatarUrl ? (
                  <img src={wallpaper.uploader.avatarUrl} alt={wallpaper.uploaderName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-primary text-xl">
                    {wallpaper.uploaderName.charAt(0).toUpperCase()}
                  </div>
                )}
              </Link>
              <div>
                <p className="text-sm text-muted-foreground">Uploaded by</p>
                <Link href={`/profile/${wallpaper.uploaderName}`} className="font-semibold text-lg hover:text-primary transition-colors">
                  {wallpaper.uploaderName}
                </Link>
              </div>
            </div>

            {/* Actions Grid */}
            <div className="grid grid-cols-2 gap-3">
              <Button 
                variant={wallpaper.userReaction === "like" ? "default" : "secondary"} 
                className="w-full"
                onClick={handleLike}
              >
                <Heart className={`w-4 h-4 mr-2 ${wallpaper.userReaction === "like" ? "fill-current" : ""}`} /> 
                {formatNumber(wallpaper.likeCount)}
              </Button>
              <Button 
                variant={wallpaper.userReaction === "dislike" ? "destructive" : "secondary"} 
                className="w-full"
                onClick={handleDislike}
              >
                <ThumbsDown className={`w-4 h-4 mr-2 ${wallpaper.userReaction === "dislike" ? "fill-current" : ""}`} /> 
                {formatNumber(wallpaper.dislikeCount)}
              </Button>
              
              <Button 
                variant={wallpaper.isFavorited ? "default" : "secondary"} 
                className="w-full col-span-2"
                onClick={handleFavorite}
              >
                <Bookmark className={`w-4 h-4 mr-2 ${wallpaper.isFavorited ? "fill-current" : ""}`} /> 
                {wallpaper.isFavorited ? "Favorited" : "Add to Favorites"}
              </Button>

              <Button 
                variant="default" 
                className="w-full col-span-2 bg-gradient-to-r from-secondary to-accent hover:from-secondary/90 hover:to-accent/90 border-0 shadow-lg shadow-accent/20 h-14 text-lg"
                onClick={handleDownload}
              >
                <Download className="w-5 h-5 mr-2" /> Download Original
              </Button>
            </div>

            {/* Meta tags */}
            <div className="space-y-4 pt-6 border-t border-white/10">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Resolution</span>
                <span className="font-mono">{wallpaper.width} × {wallpaper.height}</span>
              </div>
              {wallpaper.fileSize && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Size</span>
                  <span className="font-mono">{formatBytes(wallpaper.fileSize)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Views</span>
                <span className="font-mono">{formatNumber(wallpaper.viewCount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Downloads</span>
                <span className="font-mono">{formatNumber(wallpaper.downloadCount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Category</span>
                <Link href={`/category/${wallpaper.category}`} className="text-primary hover:underline capitalize">
                  {wallpaper.category}
                </Link>
              </div>
            </div>

            {wallpaper.tags && wallpaper.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-4">
                {wallpaper.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="bg-white/5 border-white/10">#{tag}</Badge>
                ))}
              </div>
            )}

            <div className="flex gap-2 pt-6">
              <Button variant="ghost" className="flex-1" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" /> Share
              </Button>
              <Button variant="ghost" className="flex-1 text-muted-foreground hover:text-destructive">
                <AlertTriangle className="w-4 h-4 mr-2" /> Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Wallpapers */}
      {related && related.length > 0 && (
        <div className="border-t border-white/5 bg-black/20 mt-12">
          <div className="max-w-[1600px] mx-auto w-full px-4 py-16">
            <h2 className="text-3xl font-display font-bold mb-8">You might also like</h2>
            <MasonryGrid>
              {related.map(wp => (
                <WallpaperCard key={wp.id} wallpaper={wp} />
              ))}
            </MasonryGrid>
          </div>
        </div>
      )}
    </div>
  )
}
