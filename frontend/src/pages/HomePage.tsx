import { Link } from 'react-router-dom'
import { Search, Rocket, Zap, Users, TrendingUp, Star, ArrowRight, Lightbulb } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGetAgentsQuery, useGetFeaturedAgentsQuery } from '@/features/agents/agentsApi'
import { useGetCategoriesQuery, useGetLeaderboardQuery } from '@/features/community/communityApi'
import { useGetProjectsQuery } from '@/features/projects/projectsApi'
import Card from '@/components/ui/Card'
import ModelBadge from '@/components/ui/ModelBadge'
import StarRating from '@/components/ui/StarRating'
import Badge from '@/components/ui/Badge'
import { SkeletonAgentGrid } from '@/components/ui/Skeleton'

export default function HomePage() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { data: featured, isLoading: fl } = useGetFeaturedAgentsQuery()
  const { data: agentsData } = useGetAgentsQuery({ sort: 'most_sold', limit: 6 })
  const { data: categories } = useGetCategoriesQuery()
  const { data: leaderboard } = useGetLeaderboardQuery()
  const { data: seekingProjects } = useGetProjectsQuery({ status: 'seeking_developer', sort: 'composite_score', limit: 3 })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) navigate(`/explore?q=${encodeURIComponent(query.trim())}`)
  }

  const stats = [
    { label: 'AI Agents', value: '20+', icon: Zap },
    { label: 'Tasks Today', value: '12K+', icon: TrendingUp },
    { label: 'Active Developers', value: '500+', icon: Users },
    { label: 'Projects Rescued', value: '15+', icon: Lightbulb },
  ]

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="text-center py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-violet/5 to-transparent" />
        {/* Animated orbs */}
        <motion.div className="absolute top-10 left-1/4 w-64 h-64 bg-violet/10 rounded-full blur-3xl" animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="absolute bottom-10 right-1/4 w-48 h-48 bg-cyan/10 rounded-full blur-3xl" animate={{ x: [0, -20, 0], y: [0, 30, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="relative z-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            <span className="gradient-text-animated">The Community</span>
            <br />for AI Developers
          </h1>
          <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto">
            Build, deploy, and sell AI agents. Rescue stuck projects. Discover the best agents powered by OpenAI, Claude, Gemini, DeepSeek, and more.
          </p>
          <form onSubmit={handleSearch} className="flex max-w-lg mx-auto gap-2 mb-6">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search agents, models, developers..."
                className="w-full bg-bg-card border border-violet/20 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:border-violet/50 focus:outline-none"
              />
            </div>
            <button type="submit" className="btn-neon px-6 py-3 rounded-xl">Search</button>
          </form>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/deploy" className="btn-neon flex items-center gap-2 px-6 py-3 rounded-xl">
              <Rocket size={18} />Deploy Your Agent
            </Link>
            <Link to="/projects" className="bg-bg-card border border-red-500/30 text-red-400 hover:border-red-500/60 px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2">
              <Lightbulb size={18} />Rescue a Project
            </Link>
            <Link to="/explore" className="bg-bg-card border border-violet/30 text-white hover:border-violet/60 px-6 py-3 rounded-xl font-semibold transition-all">
              Find an Agent
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <motion.section className="grid grid-cols-2 md:grid-cols-4 gap-4" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} viewport={{ once: true }}>
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="text-center">
            <Icon className="mx-auto mb-2 text-violet" size={24} />
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-sm text-gray-400">{label}</div>
          </Card>
        ))}
      </motion.section>

      {/* Featured Agents Carousel */}
      <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} viewport={{ once: true }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">⭐ Featured Agents</h2>
          <Link to="/explore?featured=true" className="text-violet text-sm hover:underline flex items-center gap-1">View All <ArrowRight size={14} /></Link>
        </div>
        {fl ? <SkeletonAgentGrid count={6} /> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(featured || []).slice(0, 6).map((agent: any) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        )}
      </motion.section>

      {/* Categories */}
      <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }} viewport={{ once: true }}>
        <h2 className="text-2xl font-bold text-white mb-6">🗂️ Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {(categories || []).map((cat: any) => (
            <Link key={cat.id} to={`/category/${cat.slug}`}>
              <Card className="text-center cursor-pointer hover:border-violet/50 p-4">
                <div className="text-3xl mb-2">{cat.icon}</div>
                <div className="text-sm font-medium text-white">{cat.name}</div>
                <div className="text-xs text-gray-500">{cat.agent_count} agents</div>
              </Card>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* Most Sold This Week */}
      <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} viewport={{ once: true }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">🔥 Most Sold</h2>
          <Link to="/leaderboard" className="text-violet text-sm hover:underline flex items-center gap-1">Full Rankings <ArrowRight size={14} /></Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(agentsData?.agents || []).map((agent: any) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      </motion.section>

      {/* Projects Seeking Developers */}
      {(seekingProjects?.projects || []).length > 0 && (
        <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.25 }} viewport={{ once: true }}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">🆘 Projects Seeking Developers</h2>
            <Link to="/projects?status=seeking_developer" className="text-red-400 text-sm hover:underline flex items-center gap-1">View All <ArrowRight size={14} /></Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(seekingProjects.projects || []).map((proj: any) => (
              <Link key={proj.id} to={`/projects/${proj.id}`}>
                <Card className="cursor-pointer h-full hover:border-red-500/30 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full">🔍 Seeking Developer</span>
                    <span className="text-xs text-gray-400">⬆ {proj.upvotes}</span>
                  </div>
                  <h3 className="font-semibold text-white mb-2">{proj.title}</h3>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${proj.completion_percentage}%` }} />
                    </div>
                    <span className="text-xs text-gray-400">{proj.completion_percentage}%</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {(proj.desired_skills || []).slice(0, 3).map((s: string) => (
                      <span key={s} className="text-[10px] text-cyan bg-cyan/10 px-2 py-0.5 rounded-full">{s}</span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-2">{proj.blockers}</p>
                </Card>
              </Link>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  )
}

function AgentCard({ agent }: { agent: any }) {
  return (
    <Link to={`/agent/${agent.id}`}>
      <Card className="cursor-pointer h-full flex flex-col">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet/30 to-cyan/30 flex items-center justify-center text-xl shrink-0">
            🤖
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-white truncate">{agent.name}</h3>
              {agent.is_verified && <Badge text="✓" color="green" />}
            </div>
            <p className="text-sm text-gray-400 truncate">{agent.tagline}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 mb-3">
          <ModelBadge provider={agent.model_provider} modelName={agent.model_name} />
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {(agent.tags || []).slice(0, 3).map((tag: string) => (
            <span key={tag} className="text-[10px] text-gray-400 bg-white/5 px-2 py-0.5 rounded-full">#{tag}</span>
          ))}
        </div>
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
          <div className="flex items-center gap-1">
            <StarRating rating={Math.round(agent.avg_rating)} size={12} />
            <span className="text-xs text-gray-400 ml-1">{agent.avg_rating}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>{agent.total_sales} sales</span>
            <span>{(agent.tasks_completed / 1000).toFixed(1)}K tasks</span>
          </div>
        </div>
      </Card>
    </Link>
  )
}
