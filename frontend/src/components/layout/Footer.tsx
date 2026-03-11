import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-violet/10 bg-bg-primary/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet to-cyan flex items-center justify-center text-white font-bold text-sm">AV</div>
            <span className="text-lg font-bold text-white">AgentVerse</span>
          </div>
          <p className="text-gray-400 text-sm">The community for AI developers. Build, deploy, and sell AI agents.</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Platform</h4>
          <div className="space-y-2">
            <Link to="/explore" className="block text-sm text-gray-400 hover:text-white">Explore Agents</Link>
            <Link to="/models" className="block text-sm text-gray-400 hover:text-white">AI Models</Link>
            <Link to="/leaderboard" className="block text-sm text-gray-400 hover:text-white">Rankings</Link>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Community</h4>
          <div className="space-y-2">
            <Link to="/community" className="block text-sm text-gray-400 hover:text-white">Discussions</Link>
            <Link to="/challenges" className="block text-sm text-gray-400 hover:text-white">Challenges</Link>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Developers</h4>
          <div className="space-y-2">
            <Link to="/deploy" className="block text-sm text-gray-400 hover:text-white">Deploy Agent</Link>
            <Link to="/dashboard" className="block text-sm text-gray-400 hover:text-white">Dashboard</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-violet/10 py-4 text-center text-xs text-gray-500">
        © 2026 AgentVerse. Built for AI developers, by AI developers.
      </div>
    </footer>
  )
}
