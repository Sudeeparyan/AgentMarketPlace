import { useParams, Link } from 'react-router-dom'
import { useGetCategoryQuery } from '@/features/community/communityApi'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import ModelBadge from '@/components/ui/ModelBadge'
import StarRating from '@/components/ui/StarRating'
import Spinner from '@/components/ui/Spinner'
import { FolderOpen } from 'lucide-react'

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: category, isLoading } = useGetCategoryQuery(slug)

  if (isLoading) return <Spinner />
  if (!category) return <div className="text-center py-20 text-gray-400">Category not found</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet/30 to-cyan/30 flex items-center justify-center text-3xl">{category.icon || <FolderOpen className="text-violet" size={28} />}</div>
        <div>
          <h1 className="text-2xl font-bold text-white">{category.name}</h1>
          <p className="text-gray-400">{category.description}</p>
        </div>
        <Badge text={`${category.agent_count || 0} agents`} color="violet" />
      </div>

      {(category.agents || []).length === 0 ? (
        <div className="text-center py-12 text-gray-500">No agents in this category yet</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(category.agents || []).map((agent: any) => (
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
  )
}
