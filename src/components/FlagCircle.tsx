export type FlagCode = 'US' | 'EU' | 'JP' | 'GB' | 'AU' | 'CA' | 'CH' | 'NZ' | 'ES'

export function FlagCircle({ code, size = 22 }: { code: FlagCode; size?: number }) {
  return (
    <span
      className="tv-flag-svg-wrap"
      style={{ width: size, height: size }}
      aria-label={code}
      role="img"
    >
      <svg viewBox="0 0 24 24" width={size} height={size}>
        {code === 'US' && (
          <>
            <rect width="24" height="24" fill="#b22234" />
            <rect y="2" width="24" height="2" fill="#fff" />
            <rect y="6" width="24" height="2" fill="#fff" />
            <rect y="10" width="24" height="2" fill="#fff" />
            <rect y="14" width="24" height="2" fill="#fff" />
            <rect y="18" width="24" height="2" fill="#fff" />
            <rect y="22" width="24" height="2" fill="#fff" />
            <rect width="12" height="12" fill="#3c3b6e" />
            <circle cx="3" cy="3" r="0.8" fill="#fff" />
            <circle cx="6.2" cy="3" r="0.8" fill="#fff" />
            <circle cx="9.4" cy="3" r="0.8" fill="#fff" />
            <circle cx="4.6" cy="6" r="0.8" fill="#fff" />
            <circle cx="7.8" cy="6" r="0.8" fill="#fff" />
            <circle cx="3" cy="9" r="0.8" fill="#fff" />
            <circle cx="6.2" cy="9" r="0.8" fill="#fff" />
            <circle cx="9.4" cy="9" r="0.8" fill="#fff" />
          </>
        )}
        {code === 'EU' && (
          <>
            <rect width="24" height="24" fill="#003399" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180
              return (
                <circle
                  key={deg}
                  cx={12 + Math.cos(rad) * 6.8}
                  cy={12 + Math.sin(rad) * 6.8}
                  r="0.95"
                  fill="#ffcc00"
                />
              )
            })}
          </>
        )}
        {code === 'JP' && (
          <>
            <rect width="24" height="24" fill="#ffffff" />
            <circle cx="12" cy="12" r="5.5" fill="#bc002d" />
          </>
        )}
        {code === 'GB' && (
          <>
            <rect width="24" height="24" fill="#012169" />
            <path d="M0 0 L24 24 M24 0 L0 24" stroke="#ffffff" strokeWidth="4.4" />
            <path d="M0 0 L24 24 M24 0 L0 24" stroke="#c8102e" strokeWidth="2.2" />
            <path d="M12 0 V24 M0 12 H24" stroke="#ffffff" strokeWidth="6" />
            <path d="M12 0 V24 M0 12 H24" stroke="#c8102e" strokeWidth="3.4" />
          </>
        )}
        {code === 'AU' && (
          <>
            <rect width="24" height="24" fill="#00008b" />
            <path d="M0 0 L12 12 M12 0 L0 12" stroke="#fff" strokeWidth="2.4" />
            <path d="M0 0 L12 12 M12 0 L0 12" stroke="#c8102e" strokeWidth="1.2" />
            <path d="M6 0 V12 M0 6 H12" stroke="#fff" strokeWidth="3.2" />
            <path d="M6 0 V12 M0 6 H12" stroke="#c8102e" strokeWidth="1.8" />
            <circle cx="17.5" cy="7.5" r="1.2" fill="#fff" />
            <circle cx="15" cy="14" r="1" fill="#fff" />
            <circle cx="19.2" cy="15.5" r="1" fill="#fff" />
            <circle cx="16.8" cy="18.8" r="1.2" fill="#fff" />
            <circle cx="6.2" cy="17.5" r="1.6" fill="#fff" />
          </>
        )}
        {code === 'CA' && (
          <>
            <rect width="24" height="24" fill="#ffffff" />
            <rect width="6" height="24" fill="#d80621" />
            <rect x="18" width="6" height="24" fill="#d80621" />
            <path d="M12 6.5 L13.4 9.5 L16 9 L14.5 11.4 L16 13 L13 13.5 L12.5 17 H11.5 L11 13.5 L8 13 L9.5 11.4 L8 9 L10.6 9.5 Z" fill="#d80621" />
          </>
        )}
        {code === 'CH' && (
          <>
            <rect width="24" height="24" fill="#d52b1e" />
            <rect x="10" y="5.5" width="4" height="13" fill="#fff" rx="0.5" />
            <rect x="5.5" y="10" width="13" height="4" fill="#fff" rx="0.5" />
          </>
        )}
        {code === 'NZ' && (
          <>
            <rect width="24" height="24" fill="#00247d" />
            <path d="M0 0 L12 12 M12 0 L0 12" stroke="#fff" strokeWidth="2.4" />
            <path d="M0 0 L12 12 M12 0 L0 12" stroke="#cc142b" strokeWidth="1.2" />
            <path d="M6 0 V12 M0 6 H12" stroke="#fff" strokeWidth="3.2" />
            <path d="M6 0 V12 M0 6 H12" stroke="#cc142b" strokeWidth="1.8" />
            <circle cx="17.5" cy="7.5" r="1.3" fill="#cc142b" stroke="#fff" strokeWidth="0.6" />
            <circle cx="20.2" cy="12" r="1.1" fill="#cc142b" stroke="#fff" strokeWidth="0.6" />
            <circle cx="15" cy="12.6" r="1.1" fill="#cc142b" stroke="#fff" strokeWidth="0.6" />
            <circle cx="17.5" cy="17.5" r="1.4" fill="#cc142b" stroke="#fff" strokeWidth="0.6" />
          </>
        )}
        {code === 'ES' && (
          <>
            <rect width="24" height="24" fill="#aa151b" />
            <rect y="6" width="24" height="12" fill="#f1bf00" />
            <rect x="5.5" y="9.5" width="3" height="5" rx="0.8" fill="#aa151b" />
          </>
        )}
      </svg>
    </span>
  )
}
