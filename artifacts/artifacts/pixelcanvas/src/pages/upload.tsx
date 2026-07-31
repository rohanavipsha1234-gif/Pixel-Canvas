import { useState, useRef, useCallback } from "react"
import { useLocation } from "wouter"
import { useListCategories } from "@workspace/api-client-react"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { UploadCloud, CheckCircle2, X, Loader2 } from "lucide-react"

const API_BASE = "/api";

export default function Upload() {
  const { isAuthenticated, token } = useAuth()
  const [, setLocation] = useLocation()

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [tagsInput, setTagsInput] = useState("")

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data: categories } = useListCategories()

  // Set default category once loaded
  const categoryValue = category || (categories?.[0]?.slug ?? "")

  const handleFile = useCallback((f: File) => {
    if (!f.type.startsWith("image/")) {
      toast.error("Only image files are allowed")
      return
    }
    if (f.size > 500 * 1024 * 1024) {
      toast.error("File must be under 500 MB")
      return
    }
    setFile(f)
    const url = URL.createObjectURL(f)
    setPreview(url)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [handleFile])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
  }

  const removeFile = () => {
    setFile(null)
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) { toast.error("Please select an image"); return }
    if (!title.trim()) { toast.error("Title is required"); return }

    setIsUploading(true)
    try {
      const form = new FormData()
      form.append("image", file)
      form.append("title", title.trim())
      form.append("description", description.trim())
      form.append("category", categoryValue)
      form.append("tags", tagsInput.split(",").map(t => t.trim()).filter(Boolean).join(","))

      const res = await fetch(`${API_BASE}/wallpapers/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error((err as any).error ?? "Upload failed")
      }

      const wallpaper = await res.json()
      toast.success("Wallpaper published!")
      setLocation(`/wallpaper/${wallpaper.id}`)
    } catch (err: any) {
      toast.error(err.message ?? "Upload failed. Please try again.")
    } finally {
      setIsUploading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Authentication Required</h2>
          <p className="text-muted-foreground">You must be logged in to upload wallpapers.</p>
          <Button onClick={() => setLocation("/login")}>Go to Login</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto w-full px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">Upload Artwork</h1>
        <p className="text-muted-foreground">Share your creations with the PixelCanvas community.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Upload Zone */}
        <div
          className={`border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-8 transition-colors cursor-pointer ${
            isDragActive ? "border-primary bg-primary/10" : "border-white/20 bg-card hover:bg-white/5"
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragActive(true) }}
          onDragLeave={() => setIsDragActive(false)}
          onDrop={handleDrop}
          onClick={() => !file && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileInput}
          />

          {file && preview ? (
            <div className="w-full space-y-4 text-center">
              <div className="relative rounded-xl overflow-hidden aspect-video bg-black/50">
                <img src={preview} alt="Preview" className="w-full h-full object-contain" />
              </div>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <p className="text-sm font-medium truncate max-w-[200px]">{file.name}</p>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeFile() }}
                  className="text-muted-foreground hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                {(file.size / 1024 / 1024).toFixed(1)} MB
              </p>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                <UploadCloud className="w-10 h-10 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-lg">Drag & drop your image here</p>
                <p className="text-sm text-muted-foreground">Supports JPG, PNG, WEBP (Max 500MB)</p>
              </div>
              <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()}>
                Browse Files
              </Button>
            </div>
          )}
        </div>

        {/* Form Details */}
        <form onSubmit={handleSubmit} className="space-y-6 glass-panel p-6 rounded-2xl">
          <div className="space-y-2">
            <label className="text-sm font-medium">Title *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Neon Cyber City"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell us about this artwork..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category *</label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                value={categoryValue}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {categories?.map(c => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Tags</label>
              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="space, dark, stars"
              />
              <p className="text-xs text-muted-foreground">Comma-separated</p>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={isUploading || !file}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Uploading & Processing...
              </>
            ) : "Publish Artwork"}
          </Button>
        </form>
      </div>
    </div>
  )
}
