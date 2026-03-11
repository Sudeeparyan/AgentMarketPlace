interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export default function Input({ label, className = '', ...props }: Props) {
  return (
    <div className="space-y-1">
      {label && <label className="text-sm font-medium text-gray-300">{label}</label>}
      <input
        className={`w-full bg-bg-card border border-violet/20 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:border-violet/60 focus:outline-none focus:ring-1 focus:ring-violet/40 transition-all ${className}`}
        {...props}
      />
    </div>
  )
}
