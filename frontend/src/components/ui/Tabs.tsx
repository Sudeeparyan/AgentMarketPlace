import { useState, type ReactNode } from 'react'

interface Tab {
  key: string
  label: string
  icon?: ReactNode
  content: ReactNode
}

interface Props {
  tabs: Tab[]
  defaultTab?: string
}

export default function Tabs({ tabs, defaultTab }: Props) {
  const [active, setActive] = useState(defaultTab || tabs[0]?.key)

  return (
    <div>
      <div className="flex gap-1 border-b border-violet/20 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActive(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all border-b-2 -mb-px ${
              active === tab.key
                ? 'text-violet border-violet'
                : 'text-gray-400 border-transparent hover:text-gray-200'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.find((t) => t.key === active)?.content}
    </div>
  )
}
