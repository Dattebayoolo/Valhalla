import { Globe } from 'lucide-react'
import './accountActions.css'

export function AccountActions({ mode, onToggle }: { mode: 'signup' | 'login'; onToggle: () => void }) {
  return (
    <div className="account-actions">
      <p>
        {mode === 'signup' ? 'Already have an account?' : 'New to Valhalla?'}{' '}
        <button type="button" onClick={onToggle}>{mode === 'signup' ? 'Log in' : 'Sign up'}</button>
      </p>
      <span><Globe size={14} aria-hidden="true" /> Frontend preview · No account data is sent</span>
    </div>
  )
}
