import type { HTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

type Tone = 'neutral' | 'accent' | 'danger'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone
}

const tones: Record<Tone, string> = {
  neutral: 'bg-raised text-muted',
  accent: 'bg-accent text-on-accent',
  danger: 'bg-danger text-canvas',
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex min-w-5 items-center justify-center rounded-full px-1.5',
        'text-[11px] leading-5 font-medium',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
