import { useGetNotificationsQuery, useMarkAllReadMutation } from '@/features/community/communityApi'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import { Bell, CheckCheck, Package, MessageSquare, Star, Trophy, AlertCircle } from 'lucide-react'

const iconMap: Record<string, any> = {
  sale: Package, review: Star, discussion: MessageSquare, challenge: Trophy, system: AlertCircle,
}

export default function NotificationsPage() {
  const { data: notifications, isLoading } = useGetNotificationsQuery()
  const [markAllRead] = useMarkAllReadMutation()

  if (isLoading) return <Spinner />

  const unread = (notifications || []).filter((n: any) => !n.read)

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><Bell className="text-violet" /> Notifications</h1>
          <p className="text-gray-400 mt-1">{unread.length} unread</p>
        </div>
        {unread.length > 0 && (
          <Button variant="ghost" onClick={() => markAllRead()}><CheckCheck size={16} /> Mark all read</Button>
        )}
      </div>

      <div className="space-y-2">
        {(notifications || []).map((n: any) => {
          const Icon = iconMap[n.type] || Bell
          return (
            <Card key={n.id} className={`p-4 flex items-start gap-3 ${!n.read ? 'border-violet/30' : ''}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${!n.read ? 'bg-violet/20 text-violet' : 'bg-bg-primary text-gray-500'}`}>
                <Icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.read ? 'text-white' : 'text-gray-400'}`}>{n.message}</p>
                <span className="text-xs text-gray-500">{new Date(n.created_at).toLocaleString()}</span>
              </div>
              {!n.read && <div className="w-2 h-2 rounded-full bg-violet shrink-0 mt-2" />}
            </Card>
          )
        })}
        {(notifications || []).length === 0 && <div className="text-center py-12 text-gray-500">No notifications</div>}
      </div>
    </div>
  )
}
