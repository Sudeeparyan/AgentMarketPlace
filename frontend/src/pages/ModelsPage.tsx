import { useGetModelsQuery } from '@/features/community/communityApi'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import { Link } from 'react-router-dom'
import { Cpu, ArrowRight } from 'lucide-react'

const providerColors: Record<string, string> = {
  OpenAI: '#10a37f', Anthropic: '#d4a574', Google: '#4285f4', DeepSeek: '#5b6ef7',
  Alibaba: '#ff6a00', Meta: '#0668e1', Mistral: '#ff7000', Cohere: '#39594d', Custom: '#7c3aed',
}

export default function ModelsPage() {
  const { data: models, isLoading } = useGetModelsQuery()

  if (isLoading) return <Spinner />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3"><Cpu className="text-cyan" /> Model Hub</h1>
        <p className="text-gray-400 mt-1">Browse AI models powering agents on AgentVerse</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(models || []).map((model: any) => (
          <Link to={`/models/${model.slug}`} key={model.id}>
            <Card className="p-5 hover:border-violet/30 transition-colors h-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: providerColors[model.provider] || '#7c3aed' }}>
                  {model.provider.slice(0, 2)}
                </div>
                <div>
                  <h3 className="font-semibold text-white">{model.name}</h3>
                  <span className="text-xs text-gray-500">{model.provider}</span>
                </div>
              </div>
              <p className="text-sm text-gray-400 line-clamp-2 mb-3">{model.description}</p>
              <div className="flex items-center justify-between">
                <Badge text={`${model.agent_count || 0} agents`} color="cyan" />
                <ArrowRight size={16} className="text-gray-500" />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
