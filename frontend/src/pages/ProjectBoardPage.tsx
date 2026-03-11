import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Lightbulb, Search, Rocket, ChevronUp, Clock, MessageSquare, Code, Users, ArrowRight, AlertCircle, Plus, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import ModelBadge from '@/components/ui/ModelBadge'
import Spinner from '@/components/ui/Spinner'
import Avatar from '@/components/ui/Avatar'
import Tabs from '@/components/ui/Tabs'
import { useGetProjectLeaderboardQuery, useGetProjectsQuery } from '@/features/projects/projectsApi'
import { useAppSelector } from '@/store/hooks'

const STATUS_CONFIG: Record<string, { label: string; color: string; emoji: string }> = {
  idea: { label: 'Idea', color: 'yellow', emoji: '💡' },
  in_progress: { label: 'In Progress', color: 'blue', emoji: '🚧' },
  seeking_developer: { label: 'Seeking Developer', color: 'red', emoji: '🔍' },
  claimed: { label: 'Claimed', color: 'purple', emoji: '👥' },
  in_review: { label: 'In Review', color: 'cyan', emoji: '🧪' },
  production_ready: { label: 'Production Ready', color: 'green', emoji: '🚀' },
  listed: { label: 'Listed', color: 'green', emoji: '📦' },
}

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] || { label: status, color: 'gray', emoji: '❓' }
  return <Badge text={`${cfg.emoji} ${cfg.label}`} color={cfg.color} />
}

function CompletionBar({ pct }: { pct: number }) {
  const color = pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-cyan' : pct >= 20 ? 'bg-yellow-500' : 'bg-red-500'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-400 w-8 text-right">{pct}%</span>
    </div>
  )
}

function ProjectCard({ project }: { project: any }) {
  return (
    <Link to={`/projects/${project.id}`}>
      <Card className="cursor-pointer h-full flex flex-col hover:border-violet/40 transition-all">
        <div className="flex items-start justify-between mb-3">
          <StatusBadge status={project.current_status} />
          <div className="flex items-center gap-1 text-gray-400">
            <ChevronUp size={14} />
            <span className="text-xs font-medium">{project.upvotes}</span>
          </div>
        </div>

        <h3 className="font-semibold text-white mb-1 line-clamp-2">{project.title}</h3>

        <div className="mb-3">
          <CompletionBar pct={project.completion_percentage} />
        </div>

        {project.model_provider && (
          <div className="mb-2">
            <ModelBadge provider={project.model_provider} modelName={project.ai_models_used?.[0] || ''} />
          </div>
        )}

        <div className="flex flex-wrap gap-1 mb-3">
          {(project.tech_stack || []).slice(0, 4).map((t: string) => (
            <span key={t} className="text-[10px] text-gray-400 bg-white/5 px-2 py-0.5 rounded-full">{t}</span>
          ))}
        </div>

        {project.current_status === 'seeking_developer' && project.blockers && (
          <div className="flex items-start gap-1.5 mb-3 text-xs text-red-400/80 bg-red-500/5 rounded-lg p-2">
            <AlertCircle size={12} className="shrink-0 mt-0.5" />
            <span className="line-clamp-2">{project.blockers}</span>
          </div>
        )}

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
          <div className="flex items-center gap-2">
            {project.poster && <Avatar src={project.poster.avatar} size="xs" />}
            <span className="text-xs text-gray-400">{project.poster?.display_name}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1"><MessageSquare size={10} />{project.review_count}</span>
            {project.desired_skills?.length > 0 && (
              <span className="flex items-center gap-1"><Code size={10} />{project.desired_skills.length} skills</span>
            )}
          </div>
        </div>
      </Card>
    </Link>
  )
}

function RescuerRow({ rescuer, rank }: { rescuer: any; rank: number }) {
  return (
    <div className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
      <span className="text-sm text-gray-400 w-6 text-center font-medium">
        {rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : `#${rank}`}
      </span>
      <Avatar src={rescuer.avatar} size="md" />
      <div className="flex-1 min-w-0">
        <Link to={`/profile/${rescuer.username}`} className="font-medium text-white hover:text-violet">{rescuer.display_name}</Link>
        <div className="text-xs text-gray-500">@{rescuer.username}</div>
      </div>
      <div className="text-right">
        <div className="text-sm font-semibold text-white">{rescuer.projects_rescued} rescued</div>
        <div className="text-xs text-gray-500">avg score {rescuer.avg_score}</div>
      </div>
    </div>
  )
}

export default function ProjectBoardPage() {
  const user = useAppSelector((s) => s.auth.user)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [sort, setSort] = useState('composite_score')

  const { data: lb, isLoading: lbLoading } = useGetProjectLeaderboardQuery()
  const { data: allProjects, isLoading: allLoading } = useGetProjectsQuery({ sort, status: statusFilter || undefined, limit: 50 })

  const isLoading = lbLoading || allLoading

  const statusFilters = [
    { key: '', label: 'All' },
    { key: 'idea', label: '💡 Ideas' },
    { key: 'seeking_developer', label: '🔍 Seeking Dev' },
    { key: 'in_progress', label: '🚧 In Progress' },
    { key: 'claimed', label: '👥 Claimed' },
    { key: 'in_review', label: '🧪 In Review' },
    { key: 'production_ready', label: '🚀 Ready' },
  ]

  const sortOptions = [
    { key: 'composite_score', label: 'Top Ranked' },
    { key: 'upvotes', label: 'Most Upvoted' },
    { key: 'newest', label: 'Newest' },
    { key: 'completion', label: 'Most Complete' },
  ]

  const tabs = [
    {
      key: 'board',
      label: 'Project Board',
      icon: <Lightbulb size={14} />,
      content: (
        <div className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <Filter size={14} className="text-gray-400" />
            {statusFilters.map(sf => (
              <button
                key={sf.key}
                onClick={() => setStatusFilter(sf.key)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${statusFilter === sf.key ? 'border-violet text-violet bg-violet/10' : 'border-white/10 text-gray-400 hover:border-white/20'}`}
              >
                {sf.label}
              </button>
            ))}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="ml-auto text-xs bg-bg-card border border-white/10 text-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet/40"
            >
              {sortOptions.map(so => <option key={so.key} value={so.key}>{so.label}</option>)}
            </select>
          </div>

          {/* Grid */}
          {allLoading ? <Spinner /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(allProjects?.projects || []).map((p: any) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
          {!allLoading && (allProjects?.projects || []).length === 0 && (
            <div className="text-center py-12 text-gray-500">No projects found matching your filters.</div>
          )}
        </div>
      ),
    },
    {
      key: 'seeking',
      label: '🆘 Seeking Dev',
      content: (
        <div className="space-y-4">
          <p className="text-sm text-gray-400 mb-4">These projects are stuck and need an experienced developer to help finish them. Browse, review, and claim one to become a co-builder.</p>
          {lbLoading ? <Spinner /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(lb?.seeking_developer || []).map((p: any) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'top_ideas',
      label: '🔥 Top Ideas',
      content: (
        <div className="space-y-4">
          <p className="text-sm text-gray-400 mb-4">The most upvoted ideas and in-progress projects. Vote for the projects you want to see completed.</p>
          {lbLoading ? <Spinner /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(lb?.top_ideas || []).map((p: any) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'completed',
      label: '🚀 Completed',
      content: (
        <div className="space-y-4">
          <p className="text-sm text-gray-400 mb-4">Success stories — projects that went from idea to production through community collaboration.</p>
          {lbLoading ? <Spinner /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(lb?.recently_completed || []).map((p: any) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'rescuers',
      label: '🦸 Top Rescuers',
      content: (
        <div className="space-y-4">
          <p className="text-sm text-gray-400 mb-4">Senior developers who rescue stuck projects and bring them to production.</p>
          {lbLoading ? <Spinner /> : (
            <Card className="p-4">
              {(lb?.top_rescuers || []).length === 0 ? (
                <div className="text-center py-8 text-gray-500">No rescuers yet. Be the first to claim a project!</div>
              ) : (
                (lb?.top_rescuers || []).map((r: any, i: number) => (
                  <RescuerRow key={r.user_id} rescuer={r} rank={i + 1} />
                ))
              )}
            </Card>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.section className="text-center py-10 relative overflow-hidden" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="absolute inset-0 bg-gradient-to-b from-red-500/5 via-violet/5 to-transparent" />
        <motion.div className="absolute top-5 left-1/3 w-48 h-48 bg-red-500/10 rounded-full blur-3xl" animate={{ x: [0, 20, 0], y: [0, -15, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="absolute bottom-5 right-1/3 w-40 h-40 bg-violet/10 rounded-full blur-3xl" animate={{ x: [0, -15, 0], y: [0, 20, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} />
        <div className="relative z-10">
          <h1 className="text-3xl md:text-5xl font-bold mb-3">
            <span className="gradient-text-animated">Great Ideas Shouldn't Die.</span>
            <br />
            <span className="text-white">Finish What AI Started.</span>
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto mb-6">
            Vibe coders build amazing projects but get stuck when AI hits its limits. Post your half-built project, get it ranked by the community, and let senior developers help you finish it.
          </p>
          <div className="flex items-center justify-center gap-3">
            {user ? (
              <Link to="/projects/new" className="btn-neon flex items-center gap-2 px-6 py-3 rounded-xl">
                <Plus size={18} />Post Your Project
              </Link>
            ) : (
              <Link to="/register" className="btn-neon flex items-center gap-2 px-6 py-3 rounded-xl">
                <Plus size={18} />Sign Up to Post
              </Link>
            )}
            <a href="#board" className="bg-bg-card border border-violet/30 text-white hover:border-violet/60 px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2">
              <Search size={18} />Browse Projects
            </a>
          </div>
        </div>
      </motion.section>

      {/* Quick Stats */}
      {!isLoading && (
        <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-3" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} viewport={{ once: true }}>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-white">{allProjects?.total || 0}</div>
            <div className="text-xs text-gray-400">Total Projects</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-red-400">{(lb?.seeking_developer || []).length}</div>
            <div className="text-xs text-gray-400">Seeking Developer</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-green-400">{(lb?.recently_completed || []).length}</div>
            <div className="text-xs text-gray-400">Completed</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-violet">{(lb?.top_rescuers || []).length}</div>
            <div className="text-xs text-gray-400">Active Rescuers</div>
          </Card>
        </motion.div>
      )}

      {/* Tabs */}
      <div id="board">
        <Tabs tabs={tabs} defaultTab="board" />
      </div>
    </div>
  )
}
