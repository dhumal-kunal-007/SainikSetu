import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

function AuthFrame({ title, intro, children, footer }: { title: string; intro: string; children: ReactNode; footer: ReactNode }) {
  return <main className="auth-page">
    <header className="auth-header"><Link className="brand" to="/" aria-label="SainikSetu home"><span className="brand-mark">S</span><span className="brand-name">sainik<span>setu</span></span></Link><Link className="back-link" to="/"><ArrowLeft size={15} /> Back to home</Link></header>
    <section className="auth-card">
      <div className="auth-kicker"><ShieldCheck size={15} /> Your next chapter starts here</div>
      <h1>{title}</h1><p className="auth-intro">{intro}</p>
      {children}
      <div className="auth-footer">{footer}</div>
    </section>
    <p className="auth-reassurance"><ShieldCheck size={15} /> Your account details stay private and secure.</p>
  </main>
}

export { AuthFrame }
