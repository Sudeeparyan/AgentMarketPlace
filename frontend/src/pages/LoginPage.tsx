import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLoginMutation } from '@/features/auth/authApi'
import { useAppDispatch } from '@/store/hooks'
import { setCredentials } from '@/store/authSlice'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { LogIn } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [login, { isLoading }] = useLoginMutation()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const res = await login({ email, password }).unwrap()
      dispatch(setCredentials({ user: res.user, access_token: res.access_token, refresh_token: res.refresh_token }))
      navigate('/')
    } catch (err: any) {
      setError(err?.data?.detail || 'Invalid email or password')
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="glass-card p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet to-cyan mx-auto flex items-center justify-center mb-4">
            <LogIn className="text-white" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
          <p className="text-gray-400 text-sm mt-1">Sign in to AgentVerse</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 text-red-400 text-sm">{error}</div>}
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          <Button type="submit" className="w-full" disabled={isLoading}>{isLoading ? 'Signing in...' : 'Sign In'}</Button>
        </form>
        <p className="text-center text-gray-400 text-sm mt-6">
          Don't have an account? <Link to="/register" className="text-violet hover:underline">Sign Up</Link>
        </p>
        <div className="mt-4 text-center text-xs text-gray-500">
          Demo: alice@example.com / password123
        </div>
      </div>
    </div>
  )
}
