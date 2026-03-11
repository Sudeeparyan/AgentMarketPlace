interface Props {
  src?: string
  alt?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = { xs: 'w-6 h-6', sm: 'w-8 h-8', md: 'w-10 h-10', lg: 'w-14 h-14' }

export default function Avatar({ src, alt = '', size = 'md', className = '' }: Props) {
  return (
    <img
      src={src}
      alt={alt}
      className={`${sizes[size]} rounded-full object-cover border-2 border-violet/30 ${className}`}
    />
  )
}
