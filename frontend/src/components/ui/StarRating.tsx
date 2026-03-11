import { Star } from 'lucide-react'

interface Props {
  rating: number
  onChange?: (rating: number) => void
  size?: number
}

export default function StarRating({ rating, onChange, size = 16 }: Props) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={`${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-600'} ${onChange ? 'cursor-pointer hover:text-amber-300' : ''}`}
          onClick={() => onChange?.(star)}
        />
      ))}
    </div>
  )
}
