const providerColors: Record<string, string> = {
  OpenAI: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  Anthropic: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  Google: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  DeepSeek: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  Alibaba: 'bg-red-500/20 text-red-400 border-red-500/30',
  Meta: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  Mistral: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  Cohere: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  Custom: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
}

interface Props {
  provider: string
  modelName: string
  className?: string
}

export default function ModelBadge({ provider, modelName, className = '' }: Props) {
  const colors = providerColors[provider] || providerColors.Custom
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${colors} ${className}`}>
      <span className="w-2 h-2 rounded-full bg-current opacity-60" />
      {modelName}
    </span>
  )
}
