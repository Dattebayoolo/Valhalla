export function ValhallaLogo({ light = true, onClick }: { light?: boolean; onClick?: () => void }) {
  return (
    <a
      className={`tv-brand ${light ? 'is-light' : 'is-dark'}`}
      href="#top"
      aria-label="Valhalla home"
      onClick={onClick ? (e) => { e.preventDefault(); onClick() } : undefined}
    >
      <svg className="tv-brand-mark" viewBox="0 0 32 28" aria-hidden="true">
        <path fill="currentColor" d="M0 2h9l8 17-5 9zM13 2h8l-5 11-4-8zM24 2h8L20 28h-8z" />
      </svg>
      <span>VALHALLA</span>
    </a>
  )
}
