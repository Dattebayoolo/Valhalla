import type { KeyboardEvent, RefObject } from 'react'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import { ValhallaLogo } from './ValhallaLogo'
import { HeaderUtilities } from './HeaderUtilities'
import { LANGUAGES, NAV_ITEMS } from './headerNavigation'
import './siteHeader.css'

type Language = (typeof LANGUAGES)[number]
type Utility = 'lang' | 'account' | null

type SiteHeaderProps = {
  scrolled: boolean
  pricingOpen: boolean
  menuOpen: boolean
  openNav: string | null
  openUtility: Utility
  language: Language
  navRef: RefObject<HTMLElement | null>
  utilitiesRef: RefObject<HTMLDivElement | null>
  openSearchModal: () => void
  handleNavHover: (id: string | null) => void
  closePricing: () => void
  toggleNavItem: (id: string) => void
  handleChevronKeyDown: (event: KeyboardEvent<HTMLSpanElement>, id: string) => void
  closeNav: () => void
  openPricing: () => void
  toggleUtility: (id: 'lang' | 'account') => void
  setLanguage: (language: Language) => void
  setOpenUtility: (utility: Utility) => void
  openAuth: (mode?: 'signup' | 'login') => void
  handleHeaderGetStarted: () => void
  setMenuOpen: (open: boolean) => void
  setOpenNav: (id: string | null) => void
}

export function SiteHeader({ scrolled, pricingOpen, menuOpen, openNav, openUtility, language, navRef, utilitiesRef, openSearchModal, handleNavHover, closePricing, toggleNavItem, handleChevronKeyDown, closeNav, openPricing, toggleUtility, setLanguage, setOpenUtility, openAuth, handleHeaderGetStarted, setMenuOpen, setOpenNav }: SiteHeaderProps) {
  return (
    <header className={`tv-header site-header ${scrolled ? 'is-scrolled' : ''} ${pricingOpen ? 'is-pricing-open' : ''}`}>
        <div className="tv-header-inner">
          <ValhallaLogo light onClick={pricingOpen ? closePricing : undefined} />

          <button
            type="button"
            className="tv-search-pill"
            onClick={openSearchModal}
            aria-label="Search markets (Ctrl+K)"
          >
            <Search size={15} />
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>

          <nav ref={navRef} className={`tv-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
            <ul className="tv-nav-list">
              {NAV_ITEMS.map((item) => {
                const isOpen = openNav === item.id
                return (
                  <li
                    key={item.id}
                    className={`tv-nav-item ${isOpen ? 'is-open' : ''}`}
                    onMouseEnter={() => handleNavHover(item.id)}
                    onMouseLeave={() => handleNavHover(null)}
                  >
                    <a
                      href={item.href}
                      aria-haspopup="true"
                      aria-expanded={isOpen}
                      onClick={(e) => {
                        e.preventDefault()
                        if (pricingOpen) closePricing()
                        toggleNavItem(item.id)
                      }}
                    >
                      {item.label}
                      <span
                        className="tv-nav-chevron"
                        role="button"
                        tabIndex={0}
                        aria-haspopup="true"
                        aria-expanded={isOpen}
                        aria-label={`${item.label} menu`}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          toggleNavItem(item.id)
                        }}
                        onKeyDown={(e) => handleChevronKeyDown(e, item.id)}
                      >
                        <ChevronDown size={15} aria-hidden="true" />
                      </span>
                    </a>
                    <div className="tv-nav-menu" role="menu" aria-label={`${item.label} menu`}>
                      {item.sections.map((section, sectionIndex) => (
                        <div className="tv-nav-menu-group" key={section.title ?? `group-${sectionIndex}`}>
                          {section.title && (
                            <div className="tv-nav-menu-title">{section.title}</div>
                          )}
                          {section.links.map((link) => {
                            const Icon = link.icon
                            return (
                              <div className="tv-nav-menu-row" key={link.label}>
                                <a
                                  className="tv-nav-menu-item"
                                  href={link.href}
                                  role="menuitem"
                                  onClick={(e) => {
                                    if (link.href === '#pricing') {
                                      e.preventDefault()
                                      openPricing()
                                      return
                                    }
                                    closeNav()
                                    if (pricingOpen) closePricing()
                                  }}
                                >
                                  <span className="tv-nav-menu-item-icon" aria-hidden="true">
                                    <Icon size={24} strokeWidth={1.6} />
                                  </span>
                                  <span className="tv-nav-menu-item-info">
                                    <span className="tv-nav-menu-item-label">{link.label}</span>
                                    {link.description && (
                                      <span className="tv-nav-menu-item-desc">{link.description}</span>
                                    )}
                                  </span>
                                </a>
                              </div>
                            )
                          })}
                        </div>
                      ))}
                    </div>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="tv-header-actions" ref={utilitiesRef}>
            <HeaderUtilities open={openUtility} language={language} onToggle={toggleUtility} onClose={() => setOpenUtility(null)}
              onLanguage={setLanguage} onAuth={openAuth} onPricing={openPricing} onNavigate={closeNav} />
            <button
              type="button"
              className="tv-header-cta"
              onClick={handleHeaderGetStarted}
            >
              Get started
            </button>
            <button
              type="button"
              className="tv-mobile-toggle"
              onClick={() => {
                setMenuOpen(!menuOpen)
                setOpenNav(null)
                setOpenUtility(null)
              }}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-haspopup="true"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
  )
}
