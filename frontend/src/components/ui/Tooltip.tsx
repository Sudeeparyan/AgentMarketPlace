import { useState, type ReactNode } from 'react'

interface Props {
  text: string
  children: ReactNode
}

export default function Tooltip({ text, children }: Props) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative inline-flex" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 text-xs bg-bg-card border border-violet/30 rounded-lg text-white whitespace-nowrap z-50">
          {text}
        </div>
      )}
    </div>
  )
}
