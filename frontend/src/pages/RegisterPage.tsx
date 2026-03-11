import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRegisterMutation } from '@/features/auth/authApi'
import { useAppDispatch } from '@/store/hooks'
import { setCredentials } from '@/store/authSlice'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { UserPlus } from 'lucide-react'

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', display_name: '' })
  const [error, setError] = useState('')
  const [register, { isLoading }] = useRegisterMutation()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((p) => ({ ...p, [key]: e.target.value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const res = await register(form).unwrap()
      dispatch(setCredentials({ user: res.user, access_token: res.access_token, refresh_token: res.refresh_token }))
      navigate('/')
    } catch (err: any) {
      setError(err?.data?.detail || 'Registration failed')
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="glass-card p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet to-cyan mx-auto flex items-center justify-center mb-4">
            <UserPlus className="text-white" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-white">Join AgentVerse</h1>
          <p className="text-gray-400 text-sm mt-1">Create your developer account</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 text-red-400 text-sm">{error}</div>}
          <Input label="Display Name" value={form.display_name} onChange={update('display_name')} placeholder="Sudeep Aryan" required />
          <Input label="Username" value={form.username} onChange={update('username')} placeholder="sudeeparyan" required />
          <Input label="Email" type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" required />
          <Input label="Password" type="password" value={form.password} onChange={update('password')} placeholder="Min 8 characters" required />
          <Button type="submit" className="w-full" disabled={isLoading}>{isLoading ? 'Creating account...' : 'Create Account'}</Button>
        </form>
        <p className="text-center text-gray-400 text-sm mt-6">
          Already have an account? <Link to="/login" className="text-violet hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  )
}
