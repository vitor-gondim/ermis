/** Símbolo PROVISÓRIO (três linhas conectadas, inspirado na letra E — spec 2.4). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="Ermis">
      <g fill="currentColor">
        <rect x="6" y="7" width="20" height="4" rx="2" />
        <rect x="6" y="14" width="14" height="4" rx="2" />
        <rect x="6" y="21" width="20" height="4" rx="2" />
      </g>
    </svg>
  )
}
