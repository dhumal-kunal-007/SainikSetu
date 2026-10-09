import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'
import { LanguageSwitcher, useLanguage } from '../../i18n/LanguageProvider'

function AccountPage() {
  const { user, signOut } = useAuth()
  const { t } = useLanguage()
  if (!user) return null
  if (user.role === 'veteran') return <Navigate to="/dashboard" replace />
  return <main className="account-page">
    <header className="auth-header"><Link className="brand" to="/" aria-label="SainikSetu home"><span className="brand-mark">S</span><span className="brand-name">sainik<span>setu</span></span></Link><div className="auth-header-actions"><LanguageSwitcher /><button className="back-link signout-button" onClick={signOut}><LogOut size={15} /> {t('sign_out')}</button></div></header>
    <section className="account-card"><div className="auth-kicker"><ShieldCheck size={15} /> {t('account').toUpperCase()}</div><h1>{t('welcome', { name: user.display_name.split(' ')[0] })}</h1><p className="auth-intro">{t('workspace_unavailable', { role: t(`role_${user.role}`) })}</p><div className="account-details"><span>{t('email').toUpperCase()}</span><strong>{user.email}</strong><span>{t('account_type').toUpperCase()}</span><strong>{t(`role_${user.role}`)}</strong></div><Link className="back-link account-home" to="/"><ArrowLeft size={15} /> {t('return_sainiksetu')}</Link></section>
  </main>
}

export { AccountPage }
