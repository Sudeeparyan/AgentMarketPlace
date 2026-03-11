import { type ReactNode } from 'react'

const variants = {
  primary: 'btn-neon',
  secondary: 'bg-bg-card border border-violet/30 text-white hover:border-violet/60 px-4 py-2 rounded-lg font-semibold transition-all',
  ghost: 'text-gray-400 hover:text-white hover:bg-white/5 px-4 py-2 rounded-lg transition-all',
  danger: 'bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 px-4 py-2 rounded-lg font-semibold transition-all',
}

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants
  children: ReactNode
}

export default function Button({ variant = 'primary', children, className = '', ...props }: Props) {
  return (
    <button className={`${variants[variant]} ${className} disabled:opacity-50 disabled:cursor-not-allowed`} {...props}>
      {children}
    </button>
  )
}
