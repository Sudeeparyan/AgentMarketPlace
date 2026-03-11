import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useGetAgentQuery, useRunAgentMutation, useGetAgentMetricsQuery } from '@/features/agents/agentsApi'
import { useGetReviewsQuery, useCreateReviewMutation, useToggleHelpfulMutation } from '@/features/community/communityApi'
import { useAppSelector } from '@/store/hooks'
import Card from '@/components/ui/Card'
import Tabs from '@/components/ui/Tabs'
import ModelBadge from '@/components/ui/ModelBadge'
import StarRating from '@/components/ui/StarRating'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import Avatar from '@/components/ui/Avatar'
import { Play, Code, BarChart3, MessageSquare, FileText, Clock, Zap, ThumbsUp, Send, Shield } from 'lucide-react'

export default function AgentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: agent, isLoading } = useGetAgentQuery(id)
  const { data: reviews } = useGetReviewsQuery(id)
  const { data: metrics } = useGetAgentMetricsQuery(id)
  const [runAgent] = useRunAgentMutation()
  const [createReview] = useCreateReviewMutation()
  const [toggleHelpful] = useToggleHelpfulMutation()
  const user = useAppSelector((s) => s.auth.user)

  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<{ role: string; content: string; meta?: any }[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(5)

  if (isLoading) return <Spinner />
  if (!agent) return <div className="text-center py-20 text-gray-400">Agent not found</div>

  const handleRun = async () => {
    if (!chatInput.trim()) return
    const userMsg = chatInput.trim()
    setChatMessages((prev) => [...prev, { role: 'user', content: userMsg }])
    setChatInput('')
    setIsRunning(true)
    try {
      const res = await runAgent({ id: agent.id, prompt: userMsg }).unwrap()
      setChatMessages((prev) => [...prev, { role: 'assistant', content: res.response, meta: { model: res.model, tokens: res.tokens_used, time: res.response_time_ms } }])
    } catch {
      setChatMessages((prev) => [...prev, { role: 'assistant', content: 'Error running agent. Please try again.' }])
    }
    setIsRunning(false)
  }

  const handleReview = async () => {
    if (!reviewText.trim()) return
    await createReview({ agentId: agent.id, rating: reviewRating, text: reviewText })
    setReviewText('')
    setReviewRating(5)
  }

  const pricingLabel = agent.pricing?.type === 'free' ? 'Free' : agent.pricing?.type === 'freemium' ? `Free / $${agent.pricing.monthly_pro}/mo` : `$${agent.pricing.monthly_pro}/mo`

  const tabs = [
    {
      key: 'overview',
      label: 'Overview',
      icon: <FileText size={14} />,
      content: (
        <div className="prose prose-invert max-w-none">
          <div className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed">{agent.description}</div>
          <div className="flex flex-wrap gap-2 mt-6">
            {(agent.tech_stack || []).map((t: string) => (
              <Badge key={t} text={t} color="cyan" />
            ))}
          </div>
        </div>
      ),
    },
    {
      key: 'demo',
      label: 'Playground',
      icon: <Play size={14} />,
      content: (
        <div className="space-y-4">
          <div className="glass-card p-4 h-80 overflow-y-auto space-y-3">
            {chatMessages.length === 0 && (
              <div className="text-center text-gray-500 py-12">Send a message to try {agent.name}</div>
            )}
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-xl px-4 py-2 text-sm ${msg.role === 'user' ? 'bg-violet/20 text-white' : 'bg-bg-card text-gray-300'}`}>
                  {msg.content}
                  {msg.meta && (
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-500">
                      <span>Model: {msg.meta.model}</span>
                      <span>{msg.meta.tokens} tokens</span>
                      <span>{msg.meta.time}ms</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isRunning && <div className="flex justify-start"><div className="bg-bg-card rounded-xl px-4 py-2 text-sm text-gray-400 animate-pulse">Thinking...</div></div>}
          </div>
          <div className="flex gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleRun()}
              placeholder={`Ask ${agent.name} something...`}
              className="flex-1 bg-bg-card border border-violet/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:border-violet/50 focus:outline-none"
            />
            <Button onClick={handleRun} disabled={isRunning || !chatInput.trim()}>
              <Send size={16} />
            </Button>
          </div>
        </div>
      ),
    },
    {
      key: 'code',
      label: 'Code & Workflow',
      icon: <Code size={14} />,
      content: (
        <Card>
          <h3 className="font-semibold text-white mb-3">Workflow Type: <Badge text={agent.workflow_type} color="violet" /></h3>
          <div className="bg-bg-primary rounded-lg p-4 font-mono text-sm text-gray-300">
            <pre>{`# ${agent.name} - ${agent.workflow_type} agent
# Model: ${agent.model_name} (${agent.model_provider})
# Tech Stack: ${(agent.tech_stack || []).join(', ')}

class ${agent.name.replace(/\s/g, '')}Agent:
    def __init__(self):
        self.model = "${agent.model_name}"
        self.workflow = "${agent.workflow_type}"
    
    async def run(self, prompt: str) -> str:
        # Agent logic here
        response = await self.model.generate(prompt)
        return response`}</pre>
          </div>
        </Card>
      ),
    },
    {
      key: 'pricing',
      label: 'Pricing',
      icon: <Zap size={14} />,
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="text-center">
            <h3 className="font-semibold text-white mb-2">Free Tier</h3>
            <div className="text-3xl font-bold text-white mb-2">$0</div>
            <p className="text-sm text-gray-400">{agent.pricing?.free_tasks || 0} tasks/day</p>
          </Card>
          {agent.pricing?.monthly_pro > 0 && (
            <Card className="text-center border-violet/30">
              <h3 className="font-semibold text-violet mb-2">Pro</h3>
              <div className="text-3xl font-bold text-white mb-2">${agent.pricing.monthly_pro}<span className="text-sm text-gray-400">/mo</span></div>
              <p className="text-sm text-gray-400">Unlimited tasks</p>
            </Card>
          )}
          {agent.pricing?.price_per_task > 0 && (
            <Card className="text-center">
              <h3 className="font-semibold text-white mb-2">Pay Per Task</h3>
              <div className="text-3xl font-bold text-white mb-2">${agent.pricing.price_per_task}</div>
              <p className="text-sm text-gray-400">per task</p>
            </Card>
          )}
        </div>
      ),
    },
    {
      key: 'reviews',
      label: `Reviews (${agent.review_count || 0})`,
      icon: <MessageSquare size={14} />,
      content: (
        <div className="space-y-4">
          <div className="flex items-center gap-4 mb-6">
            <div className="text-4xl font-bold text-white">{agent.avg_rating}</div>
            <div>
              <StarRating rating={Math.round(agent.avg_rating)} size={20} />
              <p className="text-sm text-gray-400 mt-1">{agent.review_count} reviews</p>
            </div>
          </div>
          {user && (
            <Card className="p-4 space-y-3">
              <h4 className="font-medium text-white">Write a Review</h4>
              <StarRating rating={reviewRating} onChange={setReviewRating} size={24} />
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={3}
                placeholder="Share your experience..."
                className="w-full bg-bg-primary border border-violet/20 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none resize-none"
              />
              <Button onClick={handleReview} disabled={!reviewText.trim()}>Submit Review</Button>
            </Card>
          )}
          <div className="space-y-3">
            {(reviews || []).map((rev: any) => (
              <Card key={rev.id} className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  {rev.user && <Avatar src={rev.user.avatar} size="sm" />}
                  <div>
                    <div className="text-sm font-medium text-white">{rev.user?.display_name}</div>
                    <StarRating rating={rev.rating} size={12} />
                  </div>
                  <span className="text-xs text-gray-500 ml-auto">{new Date(rev.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-gray-300">{rev.text}</p>
                <button onClick={() => toggleHelpful(rev.id)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-violet mt-2">
                  <ThumbsUp size={12} />{rev.helpful_count} helpful
                </button>
              </Card>
            ))}
          </div>
        </div>
      ),
    },
    {
      key: 'metrics',
      label: 'Metrics',
      icon: <BarChart3 size={14} />,
      content: (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-neon-green">{metrics?.uptime_pct || 99.5}%</div>
            <div className="text-xs text-gray-400">Uptime</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-cyan">{((metrics?.avg_response_time_ms || 2500) / 1000).toFixed(1)}s</div>
            <div className="text-xs text-gray-400">Avg Response</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-violet">{(metrics?.tasks_completed || 0).toLocaleString()}</div>
            <div className="text-xs text-gray-400">Tasks Completed</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-neon-pink">{(metrics?.total_sales || 0).toLocaleString()}</div>
            <div className="text-xs text-gray-400">Total Sales</div>
          </Card>
        </div>
      ),
    },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-3 space-y-6">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet/30 to-cyan/30 flex items-center justify-center text-3xl shrink-0">🤖</div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-white">{agent.name}</h1>
              {agent.is_verified && <Shield size={16} className="text-emerald-400" />}
              {agent.is_featured && <Badge text="Featured" color="violet" />}
            </div>
            <p className="text-gray-400 mb-2">{agent.tagline}</p>
            <div className="flex items-center gap-3">
              <ModelBadge provider={agent.model_provider} modelName={agent.model_name} />
              <Badge text={pricingLabel} color={agent.pricing?.type === 'free' ? 'green' : 'cyan'} />
              <Badge text={`v${agent.version}`} color="gray" />
            </div>
          </div>
        </div>

        <Tabs tabs={tabs} defaultTab="overview" />
      </div>

      {/* Sidebar */}
      <div className="space-y-4">
        {agent.seller && (
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-3">Created By</h3>
            <Link to={`/profile/${agent.seller.username}`} className="flex items-center gap-3 hover:opacity-80">
              <Avatar src={agent.seller.avatar} size="md" />
              <div>
                <div className="text-sm font-medium text-white">{agent.seller.display_name}</div>
                <div className="text-xs text-gray-400">@{agent.seller.username}</div>
              </div>
            </Link>
          </Card>
        )}

        <Card className="p-4">
          <h3 className="text-sm font-semibold text-gray-400 mb-3">Quick Stats</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-400">Rating</span><span className="text-white">{agent.avg_rating} ({agent.review_count})</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Sales</span><span className="text-white">{agent.total_sales}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Tasks</span><span className="text-white">{agent.tasks_completed?.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Uptime</span><span className="text-neon-green">{agent.uptime_pct}%</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Workflow</span><span className="text-white">{agent.workflow_type}</span></div>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-semibold text-gray-400 mb-3">Tech Stack</h3>
          <div className="flex flex-wrap gap-2">
            {(agent.tech_stack || []).map((t: string) => (
              <Badge key={t} text={t} color="cyan" />
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
