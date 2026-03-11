import { useState } from 'react'
import { useAppSelector } from '@/store/hooks'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import Tabs from '@/components/ui/Tabs'
import { Shield, Users, Package, BarChart3, Ban, CheckCircle, Star, AlertTriangle } from 'lucide-react'

// Admin page uses direct fetch since RTK Query injects auth automatically
import { useGetAdminStatsQuery, useGetAdminUsersQuery, useBanUserMutation, useVerifyAgentMutation, useFeatureAgentMutation } from '@/features/admin/adminApi'

export default function AdminPage() {
  const user = useAppSelector((s) => s.auth.user)
  const { data: stats, isLoading: statsLoading } = useGetAdminStatsQuery()
  const { data: users } = useGetAdminUsersQuery()
  const [banUser] = useBanUserMutation()
  const [verifyAgent] = useVerifyAgentMutation()
  const [featureAgent] = useFeatureAgentMutation()

  if (user?.role !== 'admin') {
    return <div className="text-center py-20 text-gray-400"><AlertTriangle className="mx-auto mb-3 text-yellow-400" size={40} />Access denied. Admin only.</div>
  }

  if (statsLoading) return <Spinner />

  const tabs = [
    {
      key: 'overview',
      label: 'Overview',
      icon: <BarChart3 size={14} />,
      content: (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center">
            <Users className="mx-auto text-violet mb-2" size={20} />
            <div className="text-2xl font-bold text-white">{stats?.total_users || 0}</div>
            <div className="text-xs text-gray-500">Users</div>
          </Card>
          <Card className="p-4 text-center">
            <Package className="mx-auto text-cyan mb-2" size={20} />
            <div className="text-2xl font-bold text-white">{stats?.total_agents || 0}</div>
            <div className="text-xs text-gray-500">Agents</div>
          </Card>
          <Card className="p-4 text-center">
            <Star className="mx-auto text-yellow-400 mb-2" size={20} />
            <div className="text-2xl font-bold text-white">{stats?.total_reviews || 0}</div>
            <div className="text-xs text-gray-500">Reviews</div>
          </Card>
          <Card className="p-4 text-center">
            <Shield className="mx-auto text-neon-green mb-2" size={20} />
            <div className="text-2xl font-bold text-white">{stats?.verified_agents || 0}</div>
            <div className="text-xs text-gray-500">Verified Agents</div>
          </Card>
        </div>
      ),
    },
    {
      key: 'users',
      label: 'Users',
      icon: <Users size={14} />,
      content: (
        <Card className="p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-white/5">
                  <th className="text-left py-2">User</th>
                  <th className="text-left py-2">Email</th>
                  <th className="text-left py-2">Role</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-right py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(users || []).map((u: any) => (
                  <tr key={u.id} className="border-b border-white/5">
                    <td className="py-2 text-white">{u.display_name} <span className="text-gray-500">@{u.username}</span></td>
                    <td className="py-2 text-gray-400">{u.email}</td>
                    <td className="py-2"><Badge text={u.role} color={u.role === 'admin' ? 'red' : u.role === 'seller' ? 'violet' : 'cyan'} /></td>
                    <td className="py-2"><Badge text={u.is_banned ? 'Banned' : 'Active'} color={u.is_banned ? 'red' : 'green'} /></td>
                    <td className="py-2 text-right">
                      {u.role !== 'admin' && (
                        <Button variant="ghost" onClick={() => banUser({ userId: u.id, banned: !u.is_banned })}>
                          {u.is_banned ? <CheckCircle size={14} /> : <Ban size={14} />}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3"><Shield className="text-red-400" /> Admin Panel</h1>
        <p className="text-gray-400 mt-1">Manage users, agents, and platform settings</p>
      </div>
      <Tabs tabs={tabs} defaultTab="overview" />
    </div>
  )
}
