export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-primary/10 via-background to-background z-0" />
      <div className="relative z-10 space-y-6 max-w-md">
        <h1 className="text-8xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-white/20">
          404
        </h1>
        <p className="text-xl text-muted-foreground">
          Lost in the void. The artwork you're looking for doesn't exist.
        </p>
      </div>
    </div>
  )
}
