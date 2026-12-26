import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown, CircleHelp, CreditCard, Globe, LogIn, Moon, Newspaper, Search, UserPlus, UserRound, X } from 'lucide-react'
import { LANGUAGES } from './headerNavigation'
import './headerUtilities.css'

type Language = (typeof LANGUAGES)[number]
type Utility = 'lang' | 'account' | null

function moveFocus(event: KeyboardEvent<HTMLElement>) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-menu-option]'))
  if (!items.length) return
  const index = items.indexOf(document.activeElement as HTMLElement)
  const next = event.key === 'Home' ? 0
    : event.key === 'End' ? items.length - 1
      : event.key === 'ArrowDown' ? (index + 1) % items.length
        : (index <= 0 ? items.length - 1 : index - 1)
  event.preventDefault()
  items[next].focus()
}

export function HeaderUtilities({ open, language, onToggle, onClose, onLanguage, onAuth, onPricing, onNavigate }: {
  open: Utility
  language: Language
  onToggle: (utility: 'lang' | 'account') => void
  onClose: () => void
  onLanguage: (language: Language) => void
  onAuth: (mode: 'signup' | 'login') => void
  onPricing: () => void
  onNavigate: () => void
}) {
  const [query, setQuery] = useState('')
  const languageTrigger = useRef<HTMLButtonElement>(null)
  const accountTrigger = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const accountPanel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open === 'lang') {
      setQuery('')
      searchRef.current?.focus()
    } else if (open === 'account') {
      accountPanel.current?.querySelector<HTMLElement>('[data-menu-option]')?.focus()
    }
  }, [open])

  function closeAndFocus() {
    const trigger = open === 'lang' ? languageTrigger.current : accountTrigger.current
    onClose()
    trigger?.focus()
  }

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeAndFocus()
    } else if (event.target instanceof HTMLInputElement && !['ArrowDown', 'ArrowUp'].includes(event.key)) {
      return
    } else {
      moveFocus(event)
    }
  }

  const term = query.trim().toLocaleLowerCase()
  const languages = LANGUAGES.filter((item) => `${item.label} ${item.code}`.toLocaleLowerCase().includes(term))

  return (
    <>
      <div className="header-utility" onBlur={(event) => {
        if (open === 'lang' && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onClose()
      }}>
        <button ref={languageTrigger} type="button" className="header-utility-trigger" aria-label={`Language: ${language.label}`}
          aria-expanded={open === 'lang'} aria-controls={open === 'lang' ? 'header-language-panel' : undefined} onClick={() => onToggle('lang')}>
          <Globe size={20} aria-hidden="true" />
          <span>{language.code}</span>
          <ChevronDown size={13} className={open === 'lang' ? 'is-rotated' : ''} aria-hidden="true" />
        </button>
        {open === 'lang' && (
          <div id="header-language-panel" className="header-utility-panel language-panel" role="dialog" aria-label="Choose language" onKeyDown={handleKeys}>
            <div className="utility-panel-heading">
              <strong>Language</strong>
              <button type="button" className="utility-close" aria-label="Close language picker" onClick={closeAndFocus}><X size={16} /></button>
            </div>
            <label className="utility-language-search">
              <Search size={16} aria-hidden="true" />
              <input ref={searchRef} type="search" placeholder="Search languages" aria-label="Search languages" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <div className="utility-language-list">
              {languages.map((item) => (
                <button key={item.label} type="button" data-menu-option className={`utility-language-option ${item.label === language.label ? 'is-selected' : ''}`}
                  aria-pressed={item.label === language.label} onClick={() => { onLanguage(item); closeAndFocus() }}>
                  <span>{item.label}</span>
                  {item.label === language.label && <Check size={16} aria-hidden="true" />}
                </button>
              ))}
              {!languages.length && <p className="utility-empty">No languages found.</p>}
            </div>
          </div>
        )}
      </div>

      <div className="header-utility" onBlur={(event) => {
        if (open === 'account' && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onClose()
      }}>
        <button ref={accountTrigger} type="button" className="header-utility-trigger account-trigger" aria-label="Account"
          aria-expanded={open === 'account'} aria-haspopup="menu" aria-controls={open === 'account' ? 'header-account-panel' : undefined}
          onClick={() => onToggle('account')}>
          <UserRound size={20} aria-hidden="true" />
        </button>
        {open === 'account' && (
          <div ref={accountPanel} id="header-account-panel" className="header-utility-panel account-panel" role="menu" aria-label="Account" onKeyDown={handleKeys}>
            <div className="utility-panel-heading" role="presentation"><strong>Account</strong></div>
            <button type="button" role="menuitem" data-menu-option className="utility-account-option" onClick={() => onAuth('login')}><LogIn size={18} /> Log in</button>
            <button type="button" role="menuitem" data-menu-option className="utility-account-option" onClick={() => onAuth('signup')}><UserPlus size={18} /> Sign up</button>
            <div className="utility-divider" role="separator" />
            <button type="button" role="menuitem" data-menu-option className="utility-account-option" onClick={onPricing}><CreditCard size={18} /> Pricing &amp; plans</button>
            <a href="#/knowledge-base" role="menuitem" data-menu-option className="utility-account-option" onClick={onNavigate}><CircleHelp size={18} /> Help</a>
            <a href="#/whats-new" role="menuitem" data-menu-option className="utility-account-option" onClick={onNavigate}><Newspaper size={18} /> What&apos;s new</a>
            <div className="utility-divider" role="separator" />
            <div className="utility-appearance" role="presentation"><Moon size={16} aria-hidden="true" /><span>Appearance</span><span>Dark</span></div>
          </div>
        )}
      </div>
    </>
  )
}
