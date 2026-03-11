import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Lightbulb, Code, Wrench, HelpCircle, Eye } from 'lucide-react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import { useCreateProjectMutation } from '@/features/projects/projectsApi'
import { useGetCategoriesQuery, useGetModelsQuery } from '@/features/community/communityApi'

const STEPS = [
  { key: 'idea', label: 'Idea', icon: Lightbulb, desc: 'Describe your project idea' },
  { key: 'progress', label: 'Progress', icon: Code, desc: 'Current development status' },
  { key: 'tech', label: 'Tech Stack', icon: Wrench, desc: 'Technologies & AI models' },
  { key: 'help', label: 'Help Needed', icon: HelpCircle, desc: 'What you need to finish' },
]

export default function PostProjectPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [createProject, { isLoading }] = useCreateProjectMutation()
  const { data: categories } = useGetCategoriesQuery()
  const { data: models } = useGetModelsQuery()

  const [form, setForm] = useState({
    title: '',
    idea_description: '',
    category_id: '',
    current_status: 'idea',
    completion_percentage: 0,
    repo_url: '',
    tech_stack: '',
    ai_models_used: '',
    ai_tools_used: '',
    blockers: '',
    desired_skills: '',
    revenue_share: '50/50',
    model_id: '',
  })

  const update = (key: string, value: string | number) => setForm(f => ({ ...f, [key]: value }))

  const handleSubmit = async () => {
    const payload = {
      title: form.title.trim(),
      idea_description: form.idea_description.trim(),
      category_id: form.category_id || undefined,
      current_status: form.current_status,
      completion_percentage: form.completion_percentage,
      repo_url: form.repo_url.trim() || undefined,
      tech_stack: form.tech_stack.split(',').map(s => s.trim()).filter(Boolean),
      ai_models_used: form.ai_models_used.split(',').map(s => s.trim()).filter(Boolean),
      ai_tools_used: form.ai_tools_used.split(',').map(s => s.trim()).filter(Boolean),
      blockers: form.blockers.trim(),
      desired_skills: form.desired_skills.split(',').map(s => s.trim()).filter(Boolean),
      revenue_share: form.revenue_share,
      model_id: form.model_id || undefined,
    }
    const result = await createProject(payload)
    if ('data' in result) {
      navigate(`/projects/${result.data.id}`)
    }
  }

  const canNext = step === 0 ? form.title.trim() && form.idea_description.trim() : true

  const inputClass = 'w-full bg-bg-primary border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-violet/40 focus:outline-none'
  const labelClass = 'text-sm font-medium text-gray-300 mb-1 block'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/projects" className="text-sm text-gray-400 hover:text-white flex items-center gap-1">
        <ArrowLeft size={14} />Back to Project Board
      </Link>

      <h1 className="text-2xl font-bold text-white">Post Your Project</h1>
      <p className="text-sm text-gray-400">Share your idea or half-built project with the community. Senior developers can discover it, review it, and help you finish.</p>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center gap-2 flex-1">
            <button
              onClick={() => setStep(i)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all w-full ${step === i ? 'bg-violet/20 text-violet border border-violet/30' : i < step ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-white/5 text-gray-500 border border-white/5'}`}
            >
              <s.icon size={14} />
              <span className="hidden sm:inline">{s.label}</span>
            </button>
            {i < STEPS.length - 1 && <div className="w-4 h-px bg-white/10 shrink-0" />}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
        <Card className="p-6 space-y-4">
          {step === 0 && (
            <>
              <div>
                <label className={labelClass}>Project Title *</label>
                <input
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  placeholder="e.g., AI-Powered Resume Tailor"
                  className={inputClass}
                  maxLength={100}
                />
              </div>
              <div>
                <label className={labelClass}>Idea Description * (Markdown supported)</label>
                <textarea
                  value={form.idea_description}
                  onChange={(e) => update('idea_description', e.target.value)}
                  placeholder="Describe your project idea in detail. What does it do? Who is it for? What makes it unique?"
                  className={`${inputClass} h-48 resize-none`}
                />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <select value={form.category_id} onChange={(e) => update('category_id', e.target.value)} className={inputClass}>
                  <option value="">Select a category</option>
                  {(categories || []).map((c: any) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div>
                <label className={labelClass}>Current Status</label>
                <select value={form.current_status} onChange={(e) => update('current_status', e.target.value)} className={inputClass}>
                  <option value="idea">💡 Idea — just an idea, no code yet</option>
                  <option value="in_progress">🚧 In Progress — actively building</option>
                  <option value="seeking_developer">🔍 Seeking Developer — stuck, need help</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Completion Percentage: {form.completion_percentage}%</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={form.completion_percentage}
                  onChange={(e) => update('completion_percentage', parseInt(e.target.value))}
                  className="w-full accent-violet"
                />
                <div className="flex justify-between text-[10px] text-gray-500">
                  <span>Just an idea</span><span>Half-built</span><span>Almost done</span>
                </div>
              </div>
              <div>
                <label className={labelClass}>Repository URL (optional)</label>
                <input
                  value={form.repo_url}
                  onChange={(e) => update('repo_url', e.target.value)}
                  placeholder="https://github.com/you/project"
                  className={inputClass}
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <label className={labelClass}>Tech Stack (comma-separated)</label>
                <input
                  value={form.tech_stack}
                  onChange={(e) => update('tech_stack', e.target.value)}
                  placeholder="Python, React, FastAPI, LangChain"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>AI Models Used (comma-separated)</label>
                <input
                  value={form.ai_models_used}
                  onChange={(e) => update('ai_models_used', e.target.value)}
                  placeholder="GPT-4o, Claude 3.5 Sonnet"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Primary AI Model</label>
                <select value={form.model_id} onChange={(e) => update('model_id', e.target.value)} className={inputClass}>
                  <option value="">Select primary model</option>
                  {(models || []).map((m: any) => <option key={m.id} value={m.id}>{m.provider} — {m.name}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>AI Tools Used to Build (comma-separated)</label>
                <input
                  value={form.ai_tools_used}
                  onChange={(e) => update('ai_tools_used', e.target.value)}
                  placeholder="Cursor, Claude, Copilot, Bolt, Replit Agent"
                  className={inputClass}
                />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <label className={labelClass}>What's Blocking You?</label>
                <textarea
                  value={form.blockers}
                  onChange={(e) => update('blockers', e.target.value)}
                  placeholder="Describe what's stuck. E.g., 'AI lost context after 50 messages and the auth flow breaks. Need help with the backend architecture.'"
                  className={`${inputClass} h-32 resize-none`}
                />
              </div>
              <div>
                <label className={labelClass}>Skills You're Looking For (comma-separated)</label>
                <input
                  value={form.desired_skills}
                  onChange={(e) => update('desired_skills', e.target.value)}
                  placeholder="React, FastAPI, Multi-agent orchestration, DevOps"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Revenue Share</label>
                <select value={form.revenue_share} onChange={(e) => update('revenue_share', e.target.value)} className={inputClass}>
                  <option value="50/50">50/50 (equal split)</option>
                  <option value="60/40 (poster/finisher)">60/40 (poster gets more)</option>
                  <option value="40/60 (poster/finisher)">40/60 (finisher gets more)</option>
                  <option value="70/30 (poster/finisher)">70/30 (poster gets more)</option>
                  <option value="Open to discussion">Open to discussion</option>
                </select>
              </div>
            </>
          )}
        </Card>
      </motion.div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setStep(Math.max(0, step - 1))}
          className={`flex items-center gap-1 text-sm px-4 py-2 rounded-lg ${step === 0 ? 'invisible' : 'text-gray-400 hover:text-white border border-white/10 hover:border-white/20'}`}
        >
          <ArrowLeft size={14} />Previous
        </button>

        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={!canNext}
            className={`flex items-center gap-1 text-sm px-4 py-2 rounded-lg ${canNext ? 'btn-neon' : 'bg-white/5 text-gray-500 cursor-not-allowed'}`}
          >
            Next<ArrowRight size={14} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={isLoading || !form.title.trim()}
            className={`flex items-center gap-1 text-sm px-6 py-2 rounded-lg ${!isLoading && form.title.trim() ? 'btn-neon' : 'bg-white/5 text-gray-500 cursor-not-allowed'}`}
          >
            {isLoading ? 'Posting...' : 'Post Project'}
          </button>
        )}
      </div>
    </div>
  )
}
