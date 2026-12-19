import { cn } from '../../utils/cn'

export type PresenceStatus = 'online' | 'away' | 'busy' | 'offline'

export interface AvatarProps {
  name: string
  /** URL da imagem. Sem ela, mostramos as iniciais. */
  src?: string
  size?: 'sm' | 'md' | 'lg'
  status?: PresenceStatus
  className?: string
}

const sizes = {
  sm: { box: 'size-7 text-[11px]', dot: 'size-2.5' },
  md: { box: 'size-9 text-xs', dot: 'size-3' },
  lg: { box: 'size-12 text-sm', dot: 'size-3.5' },
}

const statusColor: Record<PresenceStatus, string> = {
  online: 'bg-success',
  away: 'bg-warning',
  busy: 'bg-danger',
  offline: 'bg-offline',
}

const statusLabel: Record<PresenceStatus, string> = {
  online: 'Online',
  away: 'Ausente',
  busy: 'Ocupado',
  offline: 'Offline',
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

export function Avatar({ name, src, size = 'md', status, className }: AvatarProps) {
  const s = sizes[size]
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn(
          'inline-flex items-center justify-center overflow-hidden rounded-full',
          'bg-raised font-medium text-fg',
          s.box,
        )}
      >
        {src ? (
          <img src={src} alt={name} className="size-full object-cover" />
        ) : (
          <span aria-label={name}>{initials(name)}</span>
        )}
      </span>
      {status && (
        <span
          role="img"
          aria-label={statusLabel[status]}
          className={cn(
            'absolute -right-0.5 -bottom-0.5 rounded-full ring-2 ring-surface',
            s.dot,
            statusColor[status],
          )}
        />
      )}
    </span>
  )
}
