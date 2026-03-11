import { useState } from 'react'
import { useGetDiscussionsQuery, useCreateDiscussionMutation } from '@/features/community/communityApi'
import { useAppSelector } from '@/store/hooks'
import { Link } from 'react-router-dom'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Avatar from '@/components/ui/Avatar'
import Spinner from '@/components/ui/Spinner'
import { MessageSquare, Plus, ChevronUp, Clock, X } from 'lucide-react'

const TAGS = ['general', 'help', 'showcase', 'tutorial', 'feedback', 'bug-report']
const tagColor: Record<string, string> = { general: 'gray', help: 'orange', showcase: 'violet', tutorial: 'blue', feedback: 'cyan', 'bug-report': 'red' }

export default function CommunityPage() {
  const [selectedTag, setSelectedTag] = useState('')
  const { data: discussions, isLoading } = useGetDiscussionsQuery({ tag: selectedTag || undefined })
  const [createDiscussion] = useCreateDiscussionMutation()
  const user = useAppSelector((s) => s.auth.user)
  const [showNew, setShowNew] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [newTags, setNewTags] = useState<string[]>(['general'])

  const handleCreate = async () => {
    if (!newTitle.trim() || !newContent.trim()) return
    await createDiscussion({ title: newTitle, content: newContent, tags: newTags })
    setShowNew(false)
    setNewTitle('')
    setNewContent('')
    setNewTags(['general'])
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Community</h1>
          <p className="text-gray-400 mt-1">Discuss, share, and learn with fellow AI developers</p>
        </div>
        {user && <Button onClick={() => setShowNew(true)}><Plus size={16} /> New Discussion</Button>}
      </div>

      {/* Tag Filters */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setSelectedTag('')} className={`px-3 py-1 rounded-lg text-sm ${!selectedTag ? 'bg-violet/20 text-violet' : 'bg-bg-card text-gray-400 hover:text-white'}`}>All</button>
        {TAGS.map((tag) => (
          <button key={tag} onClick={() => setSelectedTag(tag)} className={`px-3 py-1 rounded-lg text-sm capitalize ${selectedTag === tag ? 'bg-violet/20 text-violet' : 'bg-bg-card text-gray-400 hover:text-white'}`}>{tag}</button>
        ))}
      </div>

      {/* New Discussion Modal */}
      {showNew && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">New Discussion</h3>
            <button onClick={() => setShowNew(false)}><X size={18} className="text-gray-400" /></button>
          </div>
          <Input label="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="What's on your mind?" />
          <div>
            <label className="block text-sm text-gray-400 mb-1">Content</label>
            <textarea value={newContent} onChange={(e) => setNewContent(e.target.value)} rows={4} placeholder="Share your thoughts..." className="w-full bg-bg-primary border border-violet/20 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none resize-none" />
          </div>
          <div className="flex flex-wrap gap-2">
            {TAGS.map((tag) => (
              <button key={tag} onClick={() => setNewTags((p) => p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag])}
                className={`px-3 py-1 rounded-lg text-xs capitalize ${newTags.includes(tag) ? 'bg-violet/20 text-violet' : 'bg-bg-primary text-gray-500'}`}>{tag}</button>
            ))}
          </div>
          <Button onClick={handleCreate} disabled={!newTitle.trim() || !newContent.trim()}>Post Discussion</Button>
        </Card>
      )}

      {/* Discussion List */}
      {isLoading ? <Spinner /> : (
        <div className="space-y-3">
          {(discussions || []).map((d: any) => (
            <Link to={`/community/${d.id}`} key={d.id}>
              <Card className="p-4 hover:border-violet/30 transition-colors">
                <div className="flex gap-4">
                  <div className="flex flex-col items-center gap-1 text-sm text-gray-400 shrink-0 w-12">
                    <ChevronUp size={16} />
                    <span>{d.upvotes}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white">{d.title}</h3>
                    <p className="text-sm text-gray-400 line-clamp-1 mt-1">{d.content}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-2">
                        {d.author && <Avatar src={d.author.avatar} size="sm" />}
                        <span className="text-xs text-gray-400">{d.author?.display_name}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500"><Clock size={10} />{new Date(d.created_at).toLocaleDateString()}</div>
                      <div className="flex items-center gap-1 text-xs text-gray-500"><MessageSquare size={10} />{d.reply_count} replies</div>
                      <div className="flex gap-1 ml-auto">
                        {(d.tags || []).map((t: string) => <Badge key={t} text={t} color={(tagColor[t] || 'gray') as any} />)}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
          {(discussions || []).length === 0 && <div className="text-center py-12 text-gray-500">No discussions yet. Start one!</div>}
        </div>
      )}
    </div>
  )
}
