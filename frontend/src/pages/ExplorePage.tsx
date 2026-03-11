import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useGetAgentsQuery } from '@/features/agents/agentsApi'
import { useGetCategoriesQuery, useGetModelsQuery } from '@/features/community/communityApi'
import Card from '@/components/ui/Card'
import ModelBadge from '@/components/ui/ModelBadge'
import StarRating from '@/components/ui/StarRating'
import Badge from '@/components/ui/Badge'
import { SkeletonAgentGrid } from '@/components/ui/Skeleton'
import { Search, SlidersHorizontal, X } from 'lucide-react'

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)

  const q = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const model = searchParams.get('model') || ''
  const sort = searchParams.get('sort') || 'trending'
  const page = parseInt(searchParams.get('page') || '1')

  const { data, isLoading } = useGetAgentsQuery({
    category: category || undefined,
    model: model || undefined,
    sort,
    page,
    limit: 12,
  })
  const { data: categories } = useGetCategoriesQuery()
  const { data: models } = useGetModelsQuery()

  const updateParam = (key: string, value: string) => {
    const p = new URLSearchParams(searchParams)
    if (value) p.set(key, value)
    else p.delete(key)
    p.set('page', '1')
    setSearchParams(p)
  }

  const sortOptions = [
    { value: 'trending', label: 'Trending' },
    { value: 'most_sold', label: 'Most Sold' },
    { value: 'top_rated', label: 'Top Rated' },
    { value: 'newest', label: 'Newest' },
  ]

  const providers: string[] = Array.from(new Set((models || []).map((m: any) => String(m.provider))))

  const agents = data?.agents || []
  const total = data?.total || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Explore Agents</h1>
        <button onClick={() => setShowFilters(!showFilters)} className="md:hidden text-gray-400 hover:text-white flex items-center gap-2">
          <SlidersHorizontal size={18} />Filters
        </button>
      </div>

      <div className="flex gap-6">
        {/* Filters Sidebar */}
        <div className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-64 shrink-0 space-y-4`}>
          <Card className="p-4 space-y-4">
            <h3 className="font-semibold text-white text-sm">Sort By</h3>
            <div className="space-y-1">
              {sortOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => updateParam('sort', opt.value)}
                  className={`block w-full text-left text-sm px-3 py-1.5 rounded-lg ${sort === opt.value ? 'bg-violet/20 text-violet' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <h3 className="font-semibold text-white text-sm">Category</h3>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              <button onClick={() => updateParam('category', '')} className={`block w-full text-left text-sm px-3 py-1.5 rounded-lg ${!category ? 'bg-violet/20 text-violet' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>All</button>
              {(categories || []).map((cat: any) => (
                <button
                  key={cat.id}
                  onClick={() => updateParam('category', cat.id)}
                  className={`block w-full text-left text-sm px-3 py-1.5 rounded-lg ${category === cat.id ? 'bg-violet/20 text-violet' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                >
                  {cat.icon} {cat.name}
                </button>
              ))}
            </div>

            <h3 className="font-semibold text-white text-sm">AI Model</h3>
            <div className="space-y-1">
              <button onClick={() => updateParam('model', '')} className={`block w-full text-left text-sm px-3 py-1.5 rounded-lg ${!model ? 'bg-violet/20 text-violet' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>All Models</button>
              {providers.map((p: string) => (
                <button
                  key={p}
                  onClick={() => updateParam('model', p)}
                  className={`block w-full text-left text-sm px-3 py-1.5 rounded-lg ${model === p ? 'bg-violet/20 text-violet' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Results */}
        <div className="flex-1">
          {(category || model) && (
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {category && (
                <Badge text={`Category: ${(categories || []).find((c: any) => c.id === category)?.name || category}`} color="violet" className="cursor-pointer" />
              )}
              {model && <Badge text={`Model: ${model}`} color="blue" className="cursor-pointer" />}
              <button onClick={() => setSearchParams({})} className="text-xs text-gray-400 hover:text-white flex items-center gap-1">
                <X size={12} />Clear
              </button>
            </div>
          )}

          <p className="text-sm text-gray-400 mb-4">{total} agents found</p>

          {isLoading ? <SkeletonAgentGrid count={12} /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {agents.map((agent: any) => (
                <Link key={agent.id} to={`/agent/${agent.id}`}>
                  <Card className="cursor-pointer h-full flex flex-col">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet/30 to-cyan/30 flex items-center justify-center text-lg shrink-0">🤖</div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-white truncate">{agent.name}</h3>
                        <p className="text-xs text-gray-400 truncate">{agent.tagline}</p>
                      </div>
                    </div>
                    <ModelBadge provider={agent.model_provider} modelName={agent.model_name} className="mb-3" />
                    <div className="flex flex-wrap gap-1 mb-3">
                      {(agent.tags || []).slice(0, 3).map((t: string) => (
                        <span key={t} className="text-[10px] text-gray-400 bg-white/5 px-2 py-0.5 rounded-full">#{t}</span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-auto pt-2 border-t border-white/5 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <StarRating rating={Math.round(agent.avg_rating)} size={10} />
                        <span className="ml-1">{agent.avg_rating}</span>
                      </div>
                      <span>{agent.total_sales} sales</span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}

          {total > 12 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button disabled={page <= 1} onClick={() => updateParam('page', String(page - 1))} className="px-4 py-2 bg-bg-card border border-violet/20 rounded-lg text-sm text-gray-400 hover:text-white disabled:opacity-50">Prev</button>
              <span className="text-sm text-gray-400">Page {page} of {Math.ceil(total / 12)}</span>
              <button disabled={page >= Math.ceil(total / 12)} onClick={() => updateParam('page', String(page + 1))} className="px-4 py-2 bg-bg-card border border-violet/20 rounded-lg text-sm text-gray-400 hover:text-white disabled:opacity-50">Next</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
