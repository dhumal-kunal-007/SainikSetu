import { ArrowDown, ArrowRight, ArrowUpRight, Compass, ShieldCheck, Sparkles } from 'lucide-react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthProvider'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { AccountPage } from '../features/auth/AccountPage'
import { CompletedProfileRoute, ProtectedRoute } from '../features/auth/ProtectedRoute'
import { OnboardingPage } from '../features/onboarding/OnboardingPage'
import { ProfileBuilderPage } from '../features/onboarding/ProfileBuilderPage'
import { ResumeUploadPage } from '../features/onboarding/ResumeUploadPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'

const steps = [
  { number: '01', icon: Compass, title: 'Make sense of your experience', description: 'Your service has built real skills. We’ll help put them into words employers recognise.' },
  { number: '02', icon: Sparkles, title: 'Find a direction that fits', description: 'Explore civilian careers that connect with the work you’ve already done.' },
  { number: '03', icon: ShieldCheck, title: 'Get ready for your next step', description: 'See what you bring today and what could help you move forward with confidence.' },
]

function LandingPage() {
  const { user, signOut } = useAuth()
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="SainikSetu home"><span className="brand-mark" aria-hidden="true">S</span><span className="brand-name">sainik<span>setu</span></span></a>
        <nav className="header-nav" aria-label="Main navigation"><a href="#how-it-works">How it works</a><a href="#built-for-you">Built for you</a></nav>
        <div className="header-actions">
          {user ? <><Link className="header-link" to={user.role === 'veteran' ? '/dashboard' : '/account'}>My account</Link><button className="text-button" onClick={signOut}>Sign out</button></> : <><Link className="header-link" to="/login">Sign in</Link><Link className="header-cta" to="/register">Get started <ArrowUpRight size={16} aria-hidden="true" /></Link></>}
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> A new chapter, built on your service</div>
          <h1>Your experience<br />has a <em>future.</em></h1>
          <p className="hero-description">The skills you built in service matter in civilian life. Find a way to carry them forward.</p>
          <div className="hero-actions"><Link className="button button-primary" to="/register">Build my career profile <ArrowRight size={17} aria-hidden="true" /></Link><a className="button button-secondary" href="#how-it-works">See how it works</a></div>
          <p className="reassurance"><ShieldCheck size={16} aria-hidden="true" /> No resume needed to get started</p>
        </div>
        <div className="hero-art" role="img" aria-label="Illustration of a path forward from service experience">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-sun" /><div className="art-path" /><div className="art-hill hill-back" /><div className="art-hill hill-front" />
          <div className="art-label label-service"><span className="label-dot dot-dark" /> Your service</div><div className="art-label label-future"><span className="label-dot dot-gold" /> What comes next <ArrowUpRight size={14} aria-hidden="true" /></div>
          <div className="art-caption">Every journey brings<br />something valuable.</div><span className="art-star star-one" aria-hidden="true">✳</span><span className="art-star star-two" aria-hidden="true">✳</span>
        </div>
        <a className="scroll-cue" href="#how-it-works"><span>Discover your next step</span><ArrowDown size={15} aria-hidden="true" /></a>
      </section>

      <section className="intro-band" id="built-for-you">
        <div className="intro-kicker">A hub made around your journey</div>
        <p>Your time in service is more than a line on a page. SainikSetu helps you <strong>understand what you can do, where it can take you, and how to get there.</strong></p>
      </section>

      <section className="journey-section" id="how-it-works">
        <div className="section-heading"><div><div className="eyebrow eyebrow-light">Your next chapter, step by step</div><h2>A bridge from<br />service to <em>what’s next.</em></h2></div><p>Clear guidance at every step. You stay in control of your story and the choices you make.</p></div>
        <div className="step-grid">{steps.map(({ number, icon: Icon, title, description }) => <article className="step-card" key={number}><div className="step-top"><span>{number}</span><Icon size={20} strokeWidth={1.6} aria-hidden="true" /></div><h3>{title}</h3><p>{description}</p></article>)}</div>
      </section>

      <section className="start-section" id="start"><div className="start-icon"><Sparkles size={22} aria-hidden="true" /></div><div><div className="eyebrow">Built around your next chapter</div><h2>Your story is a good place to start.</h2><p>You can create your account now. Guided profile setup is the next development increment.</p></div><Link className="button button-primary" to="/register">Create account <ArrowRight size={16} aria-hidden="true" /></Link></section>
      <footer className="site-footer"><a className="brand brand-footer" href="#home"><span className="brand-mark" aria-hidden="true">S</span><span className="brand-name">sainik<span>setu</span></span></a><p>Honouring your service. Opening doors to what’s next.</p><span className="footer-country">Made for those who served <span aria-hidden="true">✳</span></span></footer>
    </main>
  )
}

function App() {
  return <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/dashboard" element={<ProtectedRoute roles={['veteran']}><DashboardPage /></ProtectedRoute>} />
    <Route path="/onboarding" element={<ProtectedRoute roles={['veteran']}><OnboardingPage /></ProtectedRoute>} />
    <Route path="/profile-builder" element={<ProtectedRoute roles={['veteran']}><CompletedProfileRoute><ProfileBuilderPage /></CompletedProfileRoute></ProtectedRoute>} />
    <Route path="/resume-upload" element={<ProtectedRoute roles={['veteran']}><CompletedProfileRoute><ResumeUploadPage /></CompletedProfileRoute></ProtectedRoute>} />
    <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}

export default App
