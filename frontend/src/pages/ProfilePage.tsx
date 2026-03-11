import { useParams } from 'react-router-dom'
import { useGetUserProfileQuery, useGetUserAgentsQuery } from '@/features/community/communityApi'
import Card from '@/components/ui/Card'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import ModelBadge from '@/components/ui/ModelBadge'
import StarRating from '@/components/ui/StarRating'
import Spinner from '@/components/ui/Spinner'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, Link as LinkIcon, GitBranch } from 'lucide-react'

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>()
  const { data: profile, isLoading } = useGetUserProfileQuery(username)
  const { data: agents } = useGetUserAgentsQuery(username)

  if (isLoading) return <Spinner />
  if (!profile) return <div className="text-center py-20 text-gray-400">User not found</div>

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Profile Sidebar */}
      <div className="space-y-4">
        <Card className="p-6 text-center">
          <Avatar src={profile.avatar} size="lg" />
          <h1 className="text-xl font-bold text-white mt-4">{profile.display_name}</h1>
          <p className="text-gray-400 text-sm">@{profile.username}</p>
          <Badge text={profile.role} color={profile.role === 'seller' ? 'violet' : profile.role === 'admin' ? 'red' : 'cyan'} />
          {profile.bio && <p className="text-sm text-gray-300 mt-3">{profile.bio}</p>}
          <div className="space-y-2 mt-4 text-sm text-gray-400">
            <div className="flex items-center gap-2 justify-center"><Calendar size={14} />Joined {new Date(profile.created_at).toLocaleDateString()}</div>
            {profile.location && <div className="flex items-center gap-2 justify-center"><MapPin size={14} />{profile.location}</div>}
            {profile.website && <div className="flex items-center gap-2 justify-center"><LinkIcon size={14} /><a href={profile.website} target="_blank" rel="noreferrer" className="text-violet hover:underline">{profile.website}</a></div>}
            {profile.github && <div className="flex items-center gap-2 justify-center"><GitBranch size={14} /><a href={`https://github.com/${profile.github}`} target="_blank" rel="noreferrer" className="text-violet hover:underline">{profile.github}</a></div>}
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold text-gray-400 mb-3">Stats</h3>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div>
              <div className="text-lg font-bold text-white">{profile.agent_count || 0}</div>
              <div className="text-xs text-gray-500">Agents</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white">{profile.total_sales || 0}</div>
              <div className="text-xs text-gray-500">Sales</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white">{profile.avg_rating?.toFixed(1) || '—'}</div>
              <div className="text-xs text-gray-500">Avg Rating</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white">{profile.follower_count || 0}</div>
              <div className="text-xs text-gray-500">Followers</div>
            </div>
          </div>
        </Card>

        {profile.skills?.length > 0 && (
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s: string) => <Badge key={s} text={s} color="cyan" />)}
            </div>
          </Card>
        )}
      </div>

      {/* Agents Grid */}
      <div className="lg:col-span-3">
        <h2 className="text-xl font-bold text-white mb-4">Agents by {profile.display_name}</h2>
        {(agents || []).length === 0 ? (
          <div className="text-center py-12 text-gray-500">No agents published yet</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {(agents || []).map((agent: any) => (
              <Link to={`/agents/${agent.id}`} key={agent.id}>
                <Card className="p-4 hover:border-violet/30 transition-colors h-full">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet/30 to-cyan/30 flex items-center justify-center text-xl">🤖</div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-white text-sm truncate">{agent.name}</h3>
                      <ModelBadge provider={agent.model_provider} modelName={agent.model_name} />
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-2 mb-3">{agent.tagline}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <StarRating rating={Math.round(agent.avg_rating || 0)} size={10} />
                    <span>{agent.total_sales} sales</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
