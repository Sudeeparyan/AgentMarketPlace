import { useParams, Link } from 'react-router-dom'
import { useGetModelQuery } from '@/features/community/communityApi'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import ModelBadge from '@/components/ui/ModelBadge'
import StarRating from '@/components/ui/StarRating'
import Spinner from '@/components/ui/Spinner'
import { Cpu } from 'lucide-react'

export default function ModelDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: model, isLoading } = useGetModelQuery(slug)

  if (isLoading) return <Spinner />
  if (!model) return <div className="text-center py-20 text-gray-400">Model not found</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet/30 to-cyan/30 flex items-center justify-center"><Cpu className="text-cyan" size={28} /></div>
        <div>
          <h1 className="text-2xl font-bold text-white">{model.name}</h1>
          <p className="text-gray-400">{model.provider}</p>
        </div>
      </div>

      {model.description && <p className="text-gray-300">{model.description}</p>}

      <h2 className="text-xl font-semibold text-white">Agents using {model.name}</h2>
      {(model.agents || []).length === 0 ? (
        <div className="text-center py-12 text-gray-500">No agents using this model yet</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(model.agents || []).map((agent: any) => (
            <Link to={`/agents/${agent.id}`} key={agent.id}>
              <Card className="p-4 hover:border-violet/30 transition-colors h-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet/30 to-cyan/30 flex items-center justify-center text-xl">🤖</div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">{agent.name}</h3>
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
  )
}
