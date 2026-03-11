import { Link, useLocation } from 'react-router-dom'
import { Home, Compass, Users, Trophy, Rocket } from 'lucide-react'

const tabs = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/explore', icon: Compass, label: 'Explore' },
  { to: '/deploy', icon: Rocket, label: 'Deploy' },
  { to: '/community', icon: Users, label: 'Community' },
  { to: '/leaderboard', icon: Trophy, label: 'Rankings' },
]

export default function MobileNav() {
  const { pathname } = useLocation()
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-bg-primary/95 backdrop-blur-xl border-t border-violet/10">
      <div className="flex items-center justify-around h-16">
        {tabs.map(({ to, icon: Icon, label }) => {
          const active = pathname === to
          return (
            <Link key={to} to={to} className={`flex flex-col items-center gap-1 text-[10px] ${active ? 'text-violet' : 'text-gray-500'}`}>
              <Icon size={20} />
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
