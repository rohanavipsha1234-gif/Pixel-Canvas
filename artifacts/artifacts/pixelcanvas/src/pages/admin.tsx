import { useState } from "react"
import {
  useGetAdminStats,
  useListAdminUsers,
  useListReports,
  useBanUser,
  useFeatureWallpaper,
} from "@workspace/api-client-react"
import { useAuth } from "@/hooks/use-auth"
import { useLocation, Link } from "wouter"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Image as ImageIcon, AlertTriangle, Download, Eye, Trash2, CheckCircle, XCircle, Star, StarOff, Shield, ShieldOff } from "lucide-react"
import { formatNumber } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { useQueryClient } from "@tanstack/react-query"

const API_BASE = "/api"

export default function AdminDashboard() {
  const { user, isAuthenticated, token } = useAuth()
  const [, setLocation] = useLocation()
  const queryClient = useQueryClient()
  const [banReason, setBanReason] = useState<Record<number, string>>({})
  const [loadingAction, setLoadingAction] = useState<string | null>(null)

  if (!isAuthenticated || (user?.role !== "admin" && user?.role !== "moderator")) {
    setLocation("/")
    return null
  }

  const { data: stats, refetch: refetchStats } = useGetAdminStats()
  const { data: usersData, refetch: refetchUsers } = useListAdminUsers({ page: 1 })
  const { data: reportsData, refetch: refetchReports } = useListReports({ status: "pending", page: 1 })

  const banMut = useBanUser()
  const featureMut = useFeatureWallpaper()

  const authHeaders = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }

  const handleBan = (userId: number, username: string) => {
    const reason = banReason[userId] || "Violation of community guidelines"
    banMut.mutate(
      { userId, data: { reason } },
      {
        onSuccess: () => {
          toast.success(`${username} has been banned`)
          refetchUsers()
        },
        onError: () => toast.error("Failed to ban user"),
      }
    )
  }

  const handleUnban = async (userId: number, username: string) => {
    setLoadingAction(`unban-${userId}`)
    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}/unban`, { method: "POST", headers: authHeaders })
      if (!res.ok) throw new Error()
      toast.success(`${username} has been unbanned`)
      refetchUsers()
    } catch {
      toast.error("Failed to unban user")
    } finally {
      setLoadingAction(null)
    }
  }

  const handleDeleteWallpaper = async (wallpaperId: number, title: string) => {
    setLoadingAction(`delete-wp-${wallpaperId}`)
    try {
      const res = await fetch(`${API_BASE}/admin/wallpapers/${wallpaperId}`, { method: "DELETE", headers: authHeaders })
      if (!res.ok) throw new Error()
      toast.success(`"${title}" has been removed`)
      refetchReports()
      refetchStats()
    } catch {
      toast.error("Failed to delete wallpaper")
    } finally {
      setLoadingAction(null)
    }
  }

  const handleResolveReport = async (reportId: number) => {
    setLoadingAction(`resolve-${reportId}`)
    try {
      const res = await fetch(`${API_BASE}/admin/reports/${reportId}/resolve`, { method: "POST", headers: authHeaders })
      if (!res.ok) throw new Error()
      toast.success("Report resolved")
      refetchReports()
      refetchStats()
    } catch {
      toast.error("Failed to resolve report")
    } finally {
      setLoadingAction(null)
    }
  }

  const handleDismissReport = async (reportId: number) => {
    setLoadingAction(`dismiss-${reportId}`)
    try {
      const res = await fetch(`${API_BASE}/admin/reports/${reportId}/dismiss`, { method: "POST", headers: authHeaders })
      if (!res.ok) throw new Error()
      toast.success("Report dismissed")
      refetchReports()
      refetchStats()
    } catch {
      toast.error("Failed to dismiss report")
    } finally {
      setLoadingAction(null)
    }
  }

  const handleToggleFeature = (wallpaperId: number, featured: boolean) => {
    featureMut.mutate(
      { id: wallpaperId, data: { featured: !featured } },
      {
        onSuccess: () => {
          toast.success(featured ? "Removed from featured" : "Added to featured")
          refetchReports()
        },
        onError: () => toast.error("Failed to update featured status"),
      }
    )
  }

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 space-y-8">
      <div>
        <h1 className="text-4xl font-display font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage platform content and users.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Users", value: stats?.totalUsers ?? 0, icon: Users, color: "" },
          { label: "Wallpapers", value: stats?.totalWallpapers ?? 0, icon: ImageIcon, color: "" },
          { label: "Total Downloads", value: stats?.totalDownloads ?? 0, icon: Download, color: "" },
          { label: "Pending Reports", value: stats?.pendingReports ?? 0, icon: AlertTriangle, color: "text-destructive", cardClass: "border-destructive/20 bg-destructive/5" },
        ].map(({ label, value, icon: Icon, color, cardClass }) => (
          <Card key={label} className={`bg-card/50 border-white/5 ${cardClass ?? ""}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className={`text-sm font-medium ${color || "text-muted-foreground"}`}>{label}</CardTitle>
              <Icon className={`w-4 h-4 ${color || "text-muted-foreground"}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold font-mono ${color}`}>{formatNumber(value)}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="reports" className="w-full">
        <TabsList className="bg-white/5 border border-white/10">
          <TabsTrigger value="reports">
            Pending Reports
            {(stats?.pendingReports ?? 0) > 0 && (
              <Badge variant="destructive" className="ml-2 text-xs px-1.5 py-0">{stats?.pendingReports}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="users">Manage Users</TabsTrigger>
        </TabsList>

        {/* Reports Tab */}
        <TabsContent value="reports" className="mt-4">
          <Card className="border-white/5">
            <CardHeader>
              <CardTitle>Content Reports</CardTitle>
            </CardHeader>
            <CardContent>
              {!reportsData?.reports.length ? (
                <div className="text-center py-12 text-muted-foreground">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No pending reports. The platform is clean!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reportsData.reports.map(report => (
                    <div key={report.id} className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link href={`/wallpaper/${report.wallpaperId}`} className="font-semibold hover:text-primary transition-colors truncate">
                              {report.wallpaperTitle}
                            </Link>
                            <Badge variant="outline" className="text-destructive border-destructive/50 shrink-0">
                              {report.reason}
                            </Badge>
                          </div>
                          {report.description && (
                            <p className="text-sm text-muted-foreground">{report.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            Reported by <span className="text-white/70">{report.reporterUsername}</span>{" "}
                            · {new Date(report.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteWallpaper(report.wallpaperId!, report.wallpaperTitle)}
                          disabled={loadingAction === `delete-wp-${report.wallpaperId}`}
                        >
                          <Trash2 className="w-3 h-3 mr-1.5" />
                          Delete Wallpaper
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleResolveReport(report.id)}
                          disabled={loadingAction === `resolve-${report.id}`}
                        >
                          <CheckCircle className="w-3 h-3 mr-1.5" />
                          Resolve
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDismissReport(report.id)}
                          disabled={loadingAction === `dismiss-${report.id}`}
                        >
                          <XCircle className="w-3 h-3 mr-1.5" />
                          Dismiss
                        </Button>
                        <Link href={`/wallpaper/${report.wallpaperId}`}>
                          <Button size="sm" variant="ghost" asChild>
                            <span><Eye className="w-3 h-3 mr-1.5" />View</span>
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="mt-4">
          <Card className="border-white/5">
            <CardHeader>
              <CardTitle>Registered Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {usersData?.users.map(u => (
                  <div key={u.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary shrink-0">
                        {u.username[0].toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link href={`/profile/${u.username}`} className="font-semibold hover:text-primary transition-colors">
                            {u.username}
                          </Link>
                          <Badge variant="outline" className="text-xs">{u.role}</Badge>
                          {u.isBanned && <Badge variant="destructive" className="text-xs">Banned</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{u.email}</p>
                        {u.banReason && (
                          <p className="text-xs text-destructive mt-0.5">Ban reason: {u.banReason}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      {u.role !== "admin" && (
                        u.isBanned ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUnban(u.id, u.username)}
                            disabled={loadingAction === `unban-${u.id}`}
                          >
                            <ShieldOff className="w-3 h-3 mr-1.5" />
                            Unban
                          </Button>
                        ) : (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleBan(u.id, u.username)}
                            disabled={banMut.isPending}
                          >
                            <Shield className="w-3 h-3 mr-1.5" />
                            Ban
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
