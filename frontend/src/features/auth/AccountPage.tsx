import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'

function AccountPage() {
  const { user, signOut } = useAuth()
  if (!user) return null
  if (user.role === 'veteran') return <Navigate to="/dashboard" replace />
  return <main className="account-page">
    <header className="auth-header"><Link className="brand" to="/" aria-label="SainikSetu home"><span className="brand-mark">S</span><span className="brand-name">sainik<span>setu</span></span></Link><button className="back-link signout-button" onClick={signOut}><LogOut size={15} /> Sign out</button></header>
    <section className="account-card"><div className="auth-kicker"><ShieldCheck size={15} /> ACCOUNT</div><h1>Welcome, {user.display_name.split(' ')[0]}.</h1><p className="auth-intro">The {user.role} workspace is not available yet. Your account is active.</p><div className="account-details"><span>EMAIL</span><strong>{user.email}</strong><span>ACCOUNT TYPE</span><strong>{user.role}</strong></div><Link className="back-link account-home" to="/"><ArrowLeft size={15} /> Return to SainikSetu</Link></section>
  </main>
}

export { AccountPage }
