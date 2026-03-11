import { Link, useNavigate } from 'react-router-dom'
import { Search, Bell, Menu, X, LogOut, User, LayoutDashboard } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { logout } from '@/store/authSlice'
import Avatar from '@/components/ui/Avatar'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useGetNotificationsQuery } from '@/features/community/communityApi'

export default function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const { lastMessage } = useWebSocket()
  const { data: notifications, refetch } = useGetNotificationsQuery(undefined, { skip: !user })
  const [liveCount, setLiveCount] = useState(0)

  // Set initial unread count from API
  useEffect(() => {
    if (notifications) {
      setLiveCount((notifications as any[]).filter((n: any) => !n.read).length)
    }
  }, [notifications])

  // Bump count on WebSocket notification events
  useEffect(() => {
    if (lastMessage?.type === 'notification') {
      setLiveCount((c) => c + 1)
      refetch()
    }
  }, [lastMessage, refetch])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/explore?q=${encodeURIComponent(query.trim())}`)
      setSearchOpen(false)
    }
  }

  return (
    <nav className="sticky top-0 z-40 bg-bg-primary/80 backdrop-blur-xl border-b border-violet/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet to-cyan flex items-center justify-center text-white font-bold text-sm">AV</div>
          <span className="text-xl font-bold bg-gradient-to-r from-violet to-cyan bg-clip-text text-transparent hidden sm:block">AgentVerse</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm">
          <Link to="/explore" className="text-gray-300 hover:text-white transition-colors">Explore</Link>
          <Link to="/projects" className="text-gray-300 hover:text-white transition-colors">Projects</Link>
          <Link to="/community" className="text-gray-300 hover:text-white transition-colors">Community</Link>
          <Link to="/models" className="text-gray-300 hover:text-white transition-colors">Models</Link>
          <Link to="/leaderboard" className="text-gray-300 hover:text-white transition-colors">Rankings</Link>
        </div>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search agents, models, developers..."
              className="w-full bg-bg-card border border-violet/15 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:border-violet/40 focus:outline-none"
            />
          </div>
        </form>

        <div className="flex items-center gap-3">
          <button onClick={() => setSearchOpen(!searchOpen)} className="md:hidden text-gray-400 hover:text-white">
            <Search size={20} />
          </button>
          {user ? (
            <>
              <Link to="/notifications" className="relative text-gray-400 hover:text-white" onClick={() => setLiveCount(0)}>
                <Bell size={20} />
                {liveCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white animate-pulse">
                    {liveCount > 9 ? '9+' : liveCount}
                  </span>
                )}
              </Link>
              <div className="relative">
                <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2">
                  <Avatar src={user.avatar} size="sm" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-12 w-48 glass-card p-2 z-50">
                    <Link to={`/profile/${user.username}`} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg" onClick={() => setMenuOpen(false)}>
                      <User size={16} />Profile
                    </Link>
                    <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg" onClick={() => setMenuOpen(false)}>
                      <LayoutDashboard size={16} />Dashboard
                    </Link>
                    <button onClick={() => { dispatch(logout()); setMenuOpen(false) }} className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-white/5 rounded-lg w-full">
                      <LogOut size={16} />Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-sm text-gray-300 hover:text-white px-3 py-1.5">Login</Link>
              <Link to="/register" className="btn-neon text-sm px-4 py-1.5">Sign Up</Link>
            </div>
          )}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-gray-400 hover:text-white">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={handleSearch} className="md:hidden px-4 pb-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            className="w-full bg-bg-card border border-violet/15 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none"
            autoFocus
          />
        </form>
      )}
    </nav>
  )
}
