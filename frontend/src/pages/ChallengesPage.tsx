import { useGetChallengesQuery } from '@/features/community/communityApi'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import { Trophy, Calendar, Users, Zap } from 'lucide-react'

const statusColor: Record<string, string> = { active: 'green', upcoming: 'blue', completed: 'gray' }

export default function ChallengesPage() {
  const { data: challenges, isLoading } = useGetChallengesQuery()

  if (isLoading) return <Spinner />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3"><Trophy className="text-yellow-400" /> Challenges</h1>
        <p className="text-gray-400 mt-1">Compete with fellow developers and win prizes</p>
      </div>

      <div className="space-y-4">
        {(challenges || []).map((c: any) => (
          <Card key={c.id} className="p-6">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-xl font-bold text-white">{c.title}</h2>
                  <Badge text={c.status} color={statusColor[c.status] as any || 'gray'} />
                </div>
                <p className="text-gray-400">{c.description}</p>
              </div>
              {c.prize_pool && (
                <div className="text-right shrink-0 ml-4">
                  <div className="text-2xl font-bold text-yellow-400">${c.prize_pool.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">Prize Pool</div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-6 text-sm text-gray-400 mt-4">
              <div className="flex items-center gap-2"><Calendar size={14} />{new Date(c.start_date).toLocaleDateString()} — {new Date(c.end_date).toLocaleDateString()}</div>
              <div className="flex items-center gap-2"><Users size={14} />{c.participant_count || 0} participants</div>
              <div className="flex items-center gap-2"><Zap size={14} />{c.submission_count || 0} submissions</div>
            </div>

            {c.rules?.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-400 mb-2">Rules</h4>
                <ul className="list-disc list-inside text-sm text-gray-400 space-y-1">
                  {c.rules.map((rule: string, i: number) => <li key={i}>{rule}</li>)}
                </ul>
              </div>
            )}

            {c.prizes?.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-400 mb-2">Prizes</h4>
                <div className="flex gap-3">
                  {c.prizes.map((p: any, i: number) => (
                    <div key={i} className="glass-card px-4 py-2 text-center">
                      <div className="text-xs text-gray-500">{p.place}</div>
                      <div className="font-semibold text-white">${p.amount}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {c.status === 'active' && (
              <button className="btn-neon mt-4 text-sm">Join Challenge</button>
            )}
          </Card>
        ))}
        {(challenges || []).length === 0 && <div className="text-center py-12 text-gray-500">No challenges available</div>}
      </div>
    </div>
  )
}
