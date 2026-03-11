import { useGetLeaderboardQuery } from '@/features/community/communityApi'
import { useGetProjectLeaderboardQuery } from '@/features/projects/projectsApi'
import Card from '@/components/ui/Card'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import Tabs from '@/components/ui/Tabs'
import Spinner from '@/components/ui/Spinner'
import StarRating from '@/components/ui/StarRating'
import { Trophy, TrendingUp, Star, Crown, Cpu, Lightbulb, HeartHandshake } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function LeaderboardPage() {
  const { data: lb, isLoading } = useGetLeaderboardQuery()
  const { data: plb } = useGetProjectLeaderboardQuery()

  if (isLoading) return <Spinner />

  const RankBadge = ({ rank }: { rank: number }) => {
    if (rank === 1) return <Crown size={18} className="text-yellow-400" />
    if (rank === 2) return <Crown size={16} className="text-gray-300" />
    if (rank === 3) return <Crown size={16} className="text-amber-600" />
    return <span className="text-sm text-gray-400 w-5 text-center">#{rank}</span>
  }

  const AgentRow = ({ agent, rank, metric, metricLabel }: any) => (
    <div className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
      <RankBadge rank={rank} />
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet/30 to-cyan/30 flex items-center justify-center text-xl shrink-0">🤖</div>
      <div className="flex-1 min-w-0">
        <Link to={`/agents/${agent.id}`} className="font-medium text-white hover:text-violet">{agent.name}</Link>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-gray-500">{agent.model_provider}</span>
          <StarRating rating={Math.round(agent.avg_rating || 0)} size={10} />
        </div>
      </div>
      <div className="text-right">
        <div className="text-sm font-semibold text-white">{metric}</div>
        <div className="text-xs text-gray-500">{metricLabel}</div>
      </div>
    </div>
  )

  const BuilderRow = ({ builder, rank }: any) => (
    <div className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
      <RankBadge rank={rank} />
      <Avatar src={builder.avatar} size="md" />
      <div className="flex-1 min-w-0">
        <Link to={`/profile/${builder.username}`} className="font-medium text-white hover:text-violet">{builder.display_name}</Link>
        <div className="text-xs text-gray-500">@{builder.username}</div>
      </div>
      <div className="text-right">
        <div className="text-sm font-semibold text-white">{builder.total_sales} sales</div>
        <div className="text-xs text-gray-500">{builder.agent_count} agents</div>
      </div>
    </div>
  )

  const tabs = [
    {
      key: 'most_sold',
      label: 'Most Sold',
      icon: <Trophy size={14} />,
      content: (
        <Card className="p-4">
          {(lb?.most_sold || []).map((a: any, i: number) => (
            <AgentRow key={a.id} agent={a} rank={i + 1} metric={a.total_sales} metricLabel="sales" />
          ))}
        </Card>
      ),
    },
    {
      key: 'top_rated',
      label: 'Top Rated',
      icon: <Star size={14} />,
      content: (
        <Card className="p-4">
          {(lb?.top_rated || []).map((a: any, i: number) => (
            <AgentRow key={a.id} agent={a} rank={i + 1} metric={`${a.avg_rating} ★`} metricLabel={`${a.review_count} reviews`} />
          ))}
        </Card>
      ),
    },
    {
      key: 'trending',
      label: 'Trending',
      icon: <TrendingUp size={14} />,
      content: (
        <Card className="p-4">
          {(lb?.trending || []).map((a: any, i: number) => (
            <AgentRow key={a.id} agent={a} rank={i + 1} metric={a.total_sales} metricLabel="sales" />
          ))}
        </Card>
      ),
    },
    {
      key: 'top_builders',
      label: 'Top Builders',
      icon: <Crown size={14} />,
      content: (
        <Card className="p-4">
          {(lb?.top_builders || []).map((b: any, i: number) => (
            <BuilderRow key={b.user_id} builder={b} rank={i + 1} />
          ))}
        </Card>
      ),
    },
    {
      key: 'by_model',
      label: 'By Model',
      icon: <Cpu size={14} />,
      content: (
        <div className="space-y-4">
          {(lb?.model_popularity || []).map((m: any) => (
            <Card key={m.provider} className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-white">{m.provider}</h3>
                <Badge text={`${m.agent_count} agents`} color="cyan" />
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-400">Avg Rating: <span className="text-white">{m.avg_rating} ★</span></span>
                <span className="text-gray-400">Total Sales: <span className="text-white">{m.total_sales}</span></span>
              </div>
            </Card>
          ))}
        </div>
      ),
    },
    {
      key: 'top_ideas',
      label: 'Top Ideas',
      icon: <Lightbulb size={14} />,
      content: (
        <Card className="p-4">
          {(plb?.top_ideas || []).map((p: any, i: number) => (
            <div key={p.id} className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
              <RankBadge rank={i + 1} />
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500/20 to-red-500/20 flex items-center justify-center text-xl shrink-0">💡</div>
              <div className="flex-1 min-w-0">
                <Link to={`/projects/${p.id}`} className="font-medium text-white hover:text-violet">{p.title}</Link>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-gray-500">{p.completion_percentage}% complete</span>
                  <span className="text-xs text-gray-500">·</span>
                  <span className="text-xs text-gray-500">{p.status_label}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-white">⬆ {p.upvotes}</div>
                <div className="text-xs text-gray-500">upvotes</div>
              </div>
            </div>
          ))}
          {(plb?.top_ideas || []).length === 0 && <div className="text-center py-8 text-gray-500 text-sm">No projects yet</div>}
        </Card>
      ),
    },
    {
      key: 'top_rescuers',
      label: 'Top Rescuers',
      icon: <HeartHandshake size={14} />,
      content: (
        <Card className="p-4">
          {(plb?.top_rescuers || []).map((r: any, i: number) => (
            <div key={r.user_id} className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
              <RankBadge rank={i + 1} />
              <Avatar src={r.avatar} size="md" />
              <div className="flex-1 min-w-0">
                <Link to={`/profile/${r.username}`} className="font-medium text-white hover:text-violet">{r.display_name}</Link>
                <div className="text-xs text-gray-500">@{r.username}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-white">{r.projects_rescued} rescued</div>
                <div className="text-xs text-gray-500">avg score {r.avg_score}</div>
              </div>
            </div>
          ))}
          {(plb?.top_rescuers || []).length === 0 && <div className="text-center py-8 text-gray-500 text-sm">No rescuers yet</div>}
        </Card>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3"><Trophy className="text-yellow-400" /> Leaderboard</h1>
        <p className="text-gray-400 mt-1">Top agents and builders in the AgentVerse ecosystem</p>
      </div>
      <Tabs tabs={tabs} defaultTab="most_sold" />
    </div>
  )
}
