import { useAppSelector } from '@/store/hooks'
import { useGetUserAgentsQuery, useGetNotificationsQuery } from '@/features/community/communityApi'
import { useGetBalanceQuery, useGetTransactionsQuery, useGetWishlistQuery, useGetCreditPacksQuery, usePurchaseCreditsMutation, useRemoveFromWishlistMutation } from '@/features/wallet/walletApi'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import ModelBadge from '@/components/ui/ModelBadge'
import StarRating from '@/components/ui/StarRating'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import Tabs from '@/components/ui/Tabs'
import { Link } from 'react-router-dom'
import { BarChart3, Package, Star, TrendingUp, Plus, Bell, DollarSign, Users, Zap, Eye, Wallet, Heart, History, CreditCard, X } from 'lucide-react'

export default function DashboardPage() {
  const user = useAppSelector((s) => s.auth.user)
  const { data: agents, isLoading } = useGetUserAgentsQuery(user?.username)
  const { data: notifications } = useGetNotificationsQuery()
  const { data: balance } = useGetBalanceQuery()
  const { data: transactions } = useGetTransactionsQuery()
  const { data: wishlist } = useGetWishlistQuery()
  const { data: packs } = useGetCreditPacksQuery()
  const [purchaseCredits] = usePurchaseCreditsMutation()
  const [removeWishlist] = useRemoveFromWishlistMutation()

  if (isLoading) return <Spinner />

  const totalSales = (agents || []).reduce((s: number, a: any) => s + (a.total_sales || 0), 0)
  const avgRating = (agents || []).length > 0 ? (agents || []).reduce((s: number, a: any) => s + (a.avg_rating || 0), 0) / (agents || []).length : 0
  const totalTasks = (agents || []).reduce((s: number, a: any) => s + (a.tasks_completed || 0), 0)
  const unreadNotifs = (notifications || []).filter((n: any) => !n.read).length

  const tabs = [
    {
      key: 'overview',
      label: 'Overview',
      icon: <BarChart3 size={14} />,
      content: (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 text-center">
              <Package className="mx-auto text-violet mb-2" size={20} />
              <div className="text-2xl font-bold text-white">{(agents || []).length}</div>
              <div className="text-xs text-gray-500">Agents</div>
            </Card>
            <Card className="p-4 text-center">
              <DollarSign className="mx-auto text-neon-green mb-2" size={20} />
              <div className="text-2xl font-bold text-white">{totalSales}</div>
              <div className="text-xs text-gray-500">Total Sales</div>
            </Card>
            <Card className="p-4 text-center">
              <Star className="mx-auto text-yellow-400 mb-2" size={20} />
              <div className="text-2xl font-bold text-white">{avgRating.toFixed(1)}</div>
              <div className="text-xs text-gray-500">Avg Rating</div>
            </Card>
            <Card className="p-4 text-center">
              <Zap className="mx-auto text-cyan mb-2" size={20} />
              <div className="text-2xl font-bold text-white">{totalTasks.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Tasks Completed</div>
            </Card>
          </div>

          {/* Recent Notifications */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-white flex items-center gap-2"><Bell size={16} /> Recent Activity</h3>
              <Link to="/notifications" className="text-xs text-violet hover:underline">View all ({unreadNotifs} unread)</Link>
            </div>
            <div className="space-y-2">
              {(notifications || []).slice(0, 5).map((n: any) => (
                <div key={n.id} className={`text-sm py-1.5 ${!n.read ? 'text-white' : 'text-gray-400'}`}>{n.message}</div>
              ))}
            </div>
          </Card>
        </div>
      ),
    },
    {
      key: 'agents',
      label: 'My Agents',
      icon: <Package size={14} />,
      content: (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Link to="/deploy"><Button><Plus size={16} /> Deploy New Agent</Button></Link>
          </div>
          {(agents || []).length === 0 ? (
            <div className="text-center py-12 text-gray-500">You haven't deployed any agents yet</div>
          ) : (
            <div className="space-y-3">
              {(agents || []).map((agent: any) => (
                <Link to={`/agents/${agent.id}`} key={agent.id}>
                  <Card className="p-4 hover:border-violet/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet/30 to-cyan/30 flex items-center justify-center text-2xl shrink-0">🤖</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-white">{agent.name}</h3>
                          <Badge text={`v${agent.version}`} color="gray" />
                          <Badge text={agent.status || 'active'} color={agent.status === 'active' ? 'green' : 'orange'} />
                        </div>
                        <p className="text-sm text-gray-400 truncate">{agent.tagline}</p>
                        <ModelBadge provider={agent.model_provider} modelName={agent.model_name} />
                      </div>
                      <div className="flex items-center gap-6 text-sm text-gray-400 shrink-0">
                        <div className="text-center"><div className="font-semibold text-white">{agent.total_sales}</div><div className="text-xs">Sales</div></div>
                        <div className="text-center"><StarRating rating={Math.round(agent.avg_rating || 0)} size={12} /><div className="text-xs">{agent.review_count} reviews</div></div>
                        <div className="text-center"><div className="font-semibold text-white">{agent.uptime_pct}%</div><div className="text-xs">Uptime</div></div>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'analytics',
      label: 'Analytics',
      icon: <TrendingUp size={14} />,
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-4">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><Eye size={16} /> Traffic Overview</h3>
              <div className="space-y-3">
                {(agents || []).slice(0, 5).map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between">
                    <span className="text-sm text-gray-300">{a.name}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-bg-primary rounded-full overflow-hidden">
                        <div className="h-full bg-violet rounded-full" style={{ width: `${Math.min(100, (a.total_sales || 0) / Math.max(1, totalSales) * 100)}%` }} />
                      </div>
                      <span className="text-xs text-gray-500">{a.total_sales}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><Users size={16} /> Top Performing</h3>
              <div className="space-y-3">
                {[...(agents || [])].sort((a: any, b: any) => (b.avg_rating || 0) - (a.avg_rating || 0)).slice(0, 5).map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between">
                    <span className="text-sm text-gray-300">{a.name}</span>
                    <StarRating rating={Math.round(a.avg_rating || 0)} size={12} />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      ),
    },
    {
      key: 'wallet',
      label: 'Wallet',
      icon: <Wallet size={14} />,
      content: (
        <div className="space-y-6">
          <Card className="p-6 text-center">
            <Wallet className="mx-auto text-neon-green mb-2" size={32} />
            <div className="text-4xl font-bold text-white">{balance?.credits || 0}</div>
            <div className="text-gray-400">Credits Available</div>
          </Card>
          <h3 className="font-semibold text-white">Buy Credits</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(packs || []).map((pack: any) => (
              <Card key={pack.id} className="p-4 text-center hover:border-violet/30 transition-colors">
                <h4 className="font-semibold text-white">{pack.name}</h4>
                <div className="text-2xl font-bold text-violet my-2">{pack.credits} <span className="text-sm text-gray-400">credits</span></div>
                <div className="text-lg text-gray-300 mb-3">${pack.price}</div>
                <Button onClick={() => purchaseCredits({ pack_id: pack.id })} className="w-full"><CreditCard size={14} /> Purchase</Button>
              </Card>
            ))}
          </div>
          <h3 className="font-semibold text-white flex items-center gap-2"><History size={16} /> Transaction History</h3>
          <Card className="p-4">
            <div className="space-y-2">
              {(transactions || []).map((txn: any) => (
                <div key={txn.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <div>
                    <div className="text-sm text-white">{txn.description}</div>
                    <div className="text-xs text-gray-500">{new Date(txn.created_at).toLocaleString()}</div>
                  </div>
                  <Badge text={`${txn.amount > 0 ? '+' : ''}${txn.amount}`} color={txn.amount > 0 ? 'green' : 'red'} />
                </div>
              ))}
              {(transactions || []).length === 0 && <div className="text-center py-4 text-gray-500">No transactions yet</div>}
            </div>
          </Card>
        </div>
      ),
    },
    {
      key: 'wishlist',
      label: 'Wishlist',
      icon: <Heart size={14} />,
      content: (
        <div className="space-y-4">
          {(wishlist || []).length === 0 ? (
            <div className="text-center py-12 text-gray-500">Your wishlist is empty. <Link to="/explore" className="text-violet hover:underline">Browse agents</Link></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(wishlist || []).map((agent: any) => (
                <Card key={agent.id} className="p-4 relative">
                  <button onClick={() => removeWishlist(agent.id)} className="absolute top-2 right-2 text-gray-500 hover:text-red-400"><X size={14} /></button>
                  <Link to={`/agents/${agent.id}`}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet/30 to-cyan/30 flex items-center justify-center text-xl">🤖</div>
                      <div>
                        <h3 className="font-semibold text-white text-sm">{agent.name}</h3>
                        <ModelBadge provider={agent.model_provider} modelName={agent.model_name} />
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 line-clamp-2">{agent.tagline}</p>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar src={user?.avatar} size="lg" />
        <div>
          <h1 className="text-2xl font-bold text-white">Welcome back, {user?.display_name}</h1>
          <p className="text-gray-400">Manage your agents and track performance</p>
        </div>
      </div>
      <Tabs tabs={tabs} defaultTab="overview" />
    </div>
  )
}
