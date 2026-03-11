import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateAgentMutation } from '@/features/agents/agentsApi'
import { useGetCategoriesQuery, useGetModelsQuery } from '@/features/community/communityApi'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import { Rocket, Plus, X } from 'lucide-react'

const WORKFLOW_TYPES = ['Sequential', 'Parallel', 'Router', 'Hierarchical', 'Custom']
const PRICING_TYPES = ['free', 'freemium', 'paid']

export default function DeployPage() {
  const navigate = useNavigate()
  const { data: categories } = useGetCategoriesQuery()
  const { data: models } = useGetModelsQuery()
  const [createAgent, { isLoading }] = useCreateAgentMutation()
  const [step, setStep] = useState(1)
  const [tagInput, setTagInput] = useState('')
  const [techInput, setTechInput] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', tagline: '', description: '', category_id: '', model_id: '',
    workflow_type: 'Sequential', version: '1.0.0',
    tags: [] as string[], tech_stack: [] as string[],
    pricing: { type: 'free', free_tasks: 50, monthly_pro: 0, price_per_task: 0 },
  })

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [key]: e.target.value }))
  const updatePricing = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, pricing: { ...p.pricing, [key]: key === 'type' ? e.target.value : Number(e.target.value) } }))

  const addTag = () => { if (tagInput.trim() && !form.tags.includes(tagInput.trim())) { setForm((p) => ({ ...p, tags: [...p.tags, tagInput.trim()] })); setTagInput('') } }
  const addTech = () => { if (techInput.trim() && !form.tech_stack.includes(techInput.trim())) { setForm((p) => ({ ...p, tech_stack: [...p.tech_stack, techInput.trim()] })); setTechInput('') } }

  const handleSubmit = async () => {
    setError('')
    try {
      const res = await createAgent(form).unwrap()
      navigate(`/agents/${res.id}`)
    } catch (err: any) {
      setError(err?.data?.detail || 'Failed to deploy agent')
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <Rocket className="text-violet mx-auto mb-3" size={40} />
        <h1 className="text-3xl font-bold text-white">Deploy Your Agent</h1>
        <p className="text-gray-400 mt-1">Share your AI agent with the AgentVerse community</p>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step >= s ? 'bg-violet text-white' : 'bg-bg-card text-gray-500'}`}>{s}</div>
            {s < 3 && <div className={`w-12 h-0.5 ${step > s ? 'bg-violet' : 'bg-bg-card'}`} />}
          </div>
        ))}
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 text-red-400 text-sm">{error}</div>}

      {/* Step 1: Basics */}
      {step === 1 && (
        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Basic Information</h2>
          <Input label="Agent Name" value={form.name} onChange={update('name')} placeholder="My Awesome Agent" required />
          <Input label="Tagline" value={form.tagline} onChange={update('tagline')} placeholder="A one-line description..." required />
          <div>
            <label className="block text-sm text-gray-400 mb-1">Description</label>
            <textarea value={form.description} onChange={update('description')} rows={5} placeholder="Detailed description of your agent..." className="w-full bg-bg-primary border border-violet/20 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Category</label>
              <select value={form.category_id} onChange={update('category_id')} className="w-full bg-bg-primary border border-violet/20 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none">
                <option value="">Select category...</option>
                {(categories || []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">AI Model</label>
              <select value={form.model_id} onChange={update('model_id')} className="w-full bg-bg-primary border border-violet/20 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none">
                <option value="">Select model...</option>
                {(models || []).map((m: any) => <option key={m.id} value={m.id}>{m.name} ({m.provider})</option>)}
              </select>
            </div>
          </div>
          <Button onClick={() => setStep(2)} disabled={!form.name || !form.tagline}>Next: Configuration →</Button>
        </Card>
      )}

      {/* Step 2: Configuration */}
      {step === 2 && (
        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Configuration</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Workflow Type</label>
              <select value={form.workflow_type} onChange={update('workflow_type')} className="w-full bg-bg-primary border border-violet/20 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none">
                {WORKFLOW_TYPES.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
            <Input label="Version" value={form.version} onChange={update('version')} placeholder="1.0.0" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Tags</label>
            <div className="flex gap-2 mb-2">
              <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())} placeholder="Add tag..." className="flex-1 bg-bg-primary border border-violet/20 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none" />
              <Button variant="secondary" onClick={addTag}><Plus size={14} /></Button>
            </div>
            <div className="flex flex-wrap gap-2">{form.tags.map((t) => <span key={t} className="inline-flex items-center gap-1"><Badge text={t} color="violet" /><button onClick={() => setForm((p) => ({ ...p, tags: p.tags.filter((x) => x !== t) }))} className="text-gray-500 hover:text-red-400"><X size={10} /></button></span>)}</div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Tech Stack</label>
            <div className="flex gap-2 mb-2">
              <input value={techInput} onChange={(e) => setTechInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTech())} placeholder="Add technology..." className="flex-1 bg-bg-primary border border-violet/20 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none" />
              <Button variant="secondary" onClick={addTech}><Plus size={14} /></Button>
            </div>
            <div className="flex flex-wrap gap-2">{form.tech_stack.map((t) => <span key={t} className="inline-flex items-center gap-1"><Badge text={t} color="cyan" /><button onClick={() => setForm((p) => ({ ...p, tech_stack: p.tech_stack.filter((x) => x !== t) }))} className="text-gray-500 hover:text-red-400"><X size={10} /></button></span>)}</div>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setStep(1)}>← Back</Button>
            <Button onClick={() => setStep(3)}>Next: Pricing →</Button>
          </div>
        </Card>
      )}

      {/* Step 3: Pricing & Deploy */}
      {step === 3 && (
        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Pricing</h2>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Pricing Model</label>
            <select value={form.pricing.type} onChange={updatePricing('type')} className="w-full bg-bg-primary border border-violet/20 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none">
              {PRICING_TYPES.map((p) => <option key={p} value={p} className="capitalize">{p}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Free Tasks/Day" type="number" value={String(form.pricing.free_tasks)} onChange={updatePricing('free_tasks')} />
            {form.pricing.type !== 'free' && (
              <>
                <Input label="Monthly Pro ($)" type="number" value={String(form.pricing.monthly_pro)} onChange={updatePricing('monthly_pro')} />
                <Input label="Per Task ($)" type="number" value={String(form.pricing.price_per_task)} onChange={updatePricing('price_per_task')} />
              </>
            )}
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setStep(2)}>← Back</Button>
            <Button onClick={handleSubmit} disabled={isLoading}>
              <Rocket size={16} />{isLoading ? 'Deploying...' : 'Deploy Agent'}
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
