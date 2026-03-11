import { useParams, Link } from 'react-router-dom'
import { useState } from 'react'
import { ChevronUp, Clock, Code, ExternalLink, GitBranch, AlertCircle, Star, Users, MessageSquare, ArrowLeft, Percent } from 'lucide-react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import ModelBadge from '@/components/ui/ModelBadge'
import Spinner from '@/components/ui/Spinner'
import Avatar from '@/components/ui/Avatar'
import Tabs from '@/components/ui/Tabs'
import StarRating from '@/components/ui/StarRating'
import { useGetProjectQuery, useUpvoteProjectMutation, useClaimProjectMutation, useReviewProjectMutation, useGetProjectReviewsQuery } from '@/features/projects/projectsApi'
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

function ScoreRing({ score, label, max = 5 }: { score: number; label: string; max?: number }) {
  const pct = max === 100 ? score : (score / max) * 100
  const circumference = 2 * Math.PI * 20
  const offset = circumference - (pct / 100) * circumference
  const color = pct >= 70 ? '#10b981' : pct >= 40 ? '#06b6d4' : pct >= 20 ? '#eab308' : '#ef4444'
  return (
    <div className="flex flex-col items-center">
      <svg width="52" height="52" className="-rotate-90">
        <circle cx="26" cy="26" r="20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
        <circle cx="26" cy="26" r="20" fill="none" stroke={color} strokeWidth="4" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <span className="text-xs font-bold text-white mt-1">{max === 100 ? score : score.toFixed(1)}</span>
      <span className="text-[10px] text-gray-500">{label}</span>
    </div>
  )
}

export default function ProjectDetailPage() {
  const { id } = useParams()
  const user = useAppSelector((s) => s.auth.user)
  const { data: project, isLoading } = useGetProjectQuery(id)
  const { data: reviews } = useGetProjectReviewsQuery(id)
  const [upvote] = useUpvoteProjectMutation()
  const [claim] = useClaimProjectMutation()
  const [submitReview] = useReviewProjectMutation()

  const [reviewForm, setReviewForm] = useState({ idea_rating: 5, code_quality_rating: 3, production_readiness_rating: 3, comment: '' })
  const [showReviewForm, setShowReviewForm] = useState(false)

  if (isLoading || !project) return <Spinner />

  const cfg = STATUS_CONFIG[project.current_status] || { label: project.current_status, color: 'gray', emoji: '❓' }
  const canClaim = user && project.poster_id !== user.id && !project.claimed_by && ['seeking_developer', 'idea', 'in_progress'].includes(project.current_status)

  const handleUpvote = async () => {
    if (!user) return
    await upvote(project.id)
  }

  const handleClaim = async () => {
    if (!canClaim) return
    await claim(project.id)
  }

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault()
    await submitReview({ id: project.id, ...reviewForm })
    setShowReviewForm(false)
    setReviewForm({ idea_rating: 5, code_quality_rating: 3, production_readiness_rating: 3, comment: '' })
  }

  const tabs = [
    {
      key: 'idea',
      label: 'Idea',
      content: (
        <Card className="p-6">
          <div className="prose prose-invert max-w-none text-sm text-gray-300 whitespace-pre-wrap">
            {project.idea_description}
          </div>
        </Card>
      ),
    },
    {
      key: 'progress',
      label: 'Progress',
      content: (
        <Card className="p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white mb-2">Completion</h3>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${project.completion_percentage >= 80 ? 'bg-green-500' : project.completion_percentage >= 50 ? 'bg-cyan' : 'bg-yellow-500'}`} style={{ width: `${project.completion_percentage}%` }} />
              </div>
              <span className="text-lg font-bold text-white">{project.completion_percentage}%</span>
            </div>
          </div>
          {project.ai_tools_used?.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Built With (AI Tools)</h3>
              <div className="flex flex-wrap gap-2">
                {project.ai_tools_used.map((t: string) => <Badge key={t} text={t} color="purple" />)}
              </div>
            </div>
          )}
          {project.repo_url && (
            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Repository</h3>
              <a href={project.repo_url} target="_blank" rel="noopener noreferrer" className="text-violet hover:underline flex items-center gap-1 text-sm">
                <GitBranch size={14} />{project.repo_url}<ExternalLink size={12} />
              </a>
            </div>
          )}
        </Card>
      ),
    },
    {
      key: 'blockers',
      label: 'Blockers',
      content: (
        <Card className="p-6 space-y-4">
          {project.blockers ? (
            <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle size={16} className="text-red-400" />
                <h3 className="text-sm font-semibold text-red-400">What's Blocking Progress</h3>
              </div>
              <p className="text-sm text-gray-300 whitespace-pre-wrap">{project.blockers}</p>
            </div>
          ) : (
            <p className="text-sm text-gray-500">No blockers reported.</p>
          )}
          {project.desired_skills?.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Skills Needed</h3>
              <div className="flex flex-wrap gap-2">
                {project.desired_skills.map((s: string) => <Badge key={s} text={s} color="cyan" />)}
              </div>
            </div>
          )}
        </Card>
      ),
    },
    {
      key: 'tech',
      label: 'Tech Stack',
      content: (
        <Card className="p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white mb-2">Technologies</h3>
            <div className="flex flex-wrap gap-2">
              {(project.tech_stack || []).map((t: string) => <Badge key={t} text={t} color="violet" />)}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white mb-2">AI Models Used</h3>
            <div className="flex flex-wrap gap-2">
              {(project.ai_models_used || []).map((m: string) => (
                <span key={m} className="text-xs bg-white/5 text-gray-300 px-3 py-1 rounded-full">{m}</span>
              ))}
            </div>
          </div>
          {project.model_provider && (
            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Primary Model</h3>
              <ModelBadge provider={project.model_provider} modelName={project.ai_models_used?.[0] || ''} />
            </div>
          )}
        </Card>
      ),
    },
    {
      key: 'reviews',
      label: `Reviews (${project.review_count || 0})`,
      content: (
        <div className="space-y-4">
          {user && (
            <div>
              {showReviewForm ? (
                <Card className="p-4">
                  <form onSubmit={handleReview} className="space-y-4">
                    <h3 className="text-sm font-semibold text-white">Review This Project</h3>
                    {[
                      { key: 'idea_rating', label: 'Idea Quality' },
                      { key: 'code_quality_rating', label: 'Code Quality' },
                      { key: 'production_readiness_rating', label: 'Production Readiness' },
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center justify-between">
                        <label className="text-xs text-gray-400">{label}</label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map(n => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setReviewForm(f => ({ ...f, [key]: n }))}
                              className={`w-7 h-7 rounded text-xs font-medium ${(reviewForm as any)[key] >= n ? 'bg-violet text-white' : 'bg-white/5 text-gray-500'}`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    <textarea
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                      placeholder="Your feedback on this project..."
                      className="w-full bg-bg-primary border border-white/10 rounded-lg p-3 text-sm text-white placeholder-gray-500 focus:border-violet/40 focus:outline-none resize-none h-24"
                    />
                    <div className="flex gap-2">
                      <button type="submit" className="btn-neon text-sm px-4 py-2 rounded-lg">Submit Review</button>
                      <button type="button" onClick={() => setShowReviewForm(false)} className="text-sm text-gray-400 hover:text-white px-4 py-2">Cancel</button>
                    </div>
                  </form>
                </Card>
              ) : (
                <button onClick={() => setShowReviewForm(true)} className="btn-neon text-sm px-4 py-2 rounded-lg">Write a Review</button>
              )}
            </div>
          )}
          {(reviews || []).map((r: any) => (
            <Card key={r.id} className="p-4">
              <div className="flex items-center gap-3 mb-3">
                {r.reviewer && <Avatar src={r.reviewer.avatar} size="sm" />}
                <div>
                  <div className="text-sm font-medium text-white">{r.reviewer?.display_name}</div>
                  <div className="text-xs text-gray-500">{new Date(r.created_at).toLocaleDateString()}</div>
                </div>
              </div>
              <div className="flex gap-4 mb-3 text-xs">
                <span className="text-gray-400">Idea: <span className="text-white">{r.idea_rating}/5</span></span>
                <span className="text-gray-400">Code: <span className="text-white">{r.code_quality_rating}/5</span></span>
                <span className="text-gray-400">Prod-Ready: <span className="text-white">{r.production_readiness_rating}/5</span></span>
              </div>
              {r.comment && <p className="text-sm text-gray-300">{r.comment}</p>}
            </Card>
          ))}
          {(reviews || []).length === 0 && !showReviewForm && (
            <div className="text-center py-8 text-gray-500 text-sm">No reviews yet. Be the first to review this project!</div>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <Link to="/projects" className="text-sm text-gray-400 hover:text-white flex items-center gap-1">
        <ArrowLeft size={14} />Back to Project Board
      </Link>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Card className="p-6">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            {/* Left — Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Badge text={`${cfg.emoji} ${cfg.label}`} color={cfg.color} />
                <span className="text-xs text-gray-500">Score: {project.composite_score}/100</span>
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">{project.title}</h1>

              <div className="flex items-center gap-4 mb-4">
                {project.poster && (
                  <Link to={`/profile/${project.poster.username}`} className="flex items-center gap-2 text-sm text-gray-400 hover:text-violet">
                    <Avatar src={project.poster.avatar} size="xs" />
                    {project.poster.display_name}
                  </Link>
                )}
                <span className="text-xs text-gray-500 flex items-center gap-1"><Clock size={12} />{new Date(project.created_at).toLocaleDateString()}</span>
                {project.revenue_share && (
                  <span className="text-xs text-gray-500 flex items-center gap-1"><Percent size={12} />Revenue: {project.revenue_share}</span>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleUpvote}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-medium transition-all ${user ? 'border-violet/30 text-violet hover:bg-violet/10 cursor-pointer' : 'border-white/10 text-gray-500 cursor-not-allowed'}`}
                  disabled={!user}
                >
                  <ChevronUp size={16} />{project.upvotes} Upvote
                </button>
                {canClaim && (
                  <button onClick={handleClaim} className="btn-neon text-sm px-5 py-2 rounded-lg flex items-center gap-1.5">
                    <Users size={16} />Claim This Project
                  </button>
                )}
                {project.claimed_user && (
                  <span className="text-sm text-gray-400 flex items-center gap-1.5">
                    <Users size={14} className="text-purple-400" />
                    Claimed by <Link to={`/profile/${project.claimed_user.username}`} className="text-violet hover:underline">{project.claimed_user.display_name}</Link>
                  </span>
                )}
              </div>
            </div>

            {/* Right — Scores */}
            <div className="flex gap-4 md:gap-6 shrink-0">
              <ScoreRing score={project.idea_score || 0} label="Idea" />
              <ScoreRing score={project.code_quality_score || 0} label="Code" />
              <ScoreRing score={project.production_readiness_score || 0} label="Prod" />
              <ScoreRing score={project.composite_score || 0} label="Score" max={100} />
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Tabs */}
      <Tabs tabs={tabs} defaultTab="idea" />
    </div>
  )
}
