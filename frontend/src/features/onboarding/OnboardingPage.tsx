import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, FileText, Save } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { authenticatedApi } from '../auth/AuthProvider'

type Profile = {
  service_branch: string
  service_role: string
  service_start_date: string | null
  service_end_date: string | null
  current_location: string
  preferred_location: string
  career_interest: string
  completion_percent: number
  profile_completed: boolean
  profile_completed_at: string | null
}

const initialProfile: Profile = {
  service_branch: '', service_role: '', service_start_date: null, service_end_date: null,
  current_location: '', preferred_location: '', career_interest: '', completion_percent: 0,
  profile_completed: false, profile_completed_at: null,
}

const steps = [
  { title: 'Your service', intro: 'Start with the experience you want to carry into your next chapter.' },
  { title: 'Where you are', intro: 'A little context helps us make future guidance more relevant.' },
  { title: 'What comes next', intro: 'You can change these preferences whenever your plans change.' },
]

function OnboardingPage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<Profile>(initialProfile)
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    if (!showSuccess) return
    const timer = window.setTimeout(() => navigate('/dashboard', { replace: true }), 1200)
    return () => window.clearTimeout(timer)
  }, [navigate, showSuccess])

  useEffect(() => {
    authenticatedApi<{ data: { profile: Profile } }>('/v1/veteran/profile/')
      .then((result) => setProfile({ ...initialProfile, ...result.data.profile }))
      .catch((requestError: Error) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [])

  function update(field: keyof Profile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }))
  }

  async function persist(): Promise<Profile | null> {
    setSaving(true)
    setError('')
    try {
      const result = await authenticatedApi<{ data: { profile: Profile } }>('/v1/veteran/profile/', {
        method: 'PATCH', body: JSON.stringify(profile),
      })
      setProfile({ ...initialProfile, ...result.data.profile })
      return result.data.profile
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'We couldn’t save your progress. Please try again.')
      return null
    } finally {
      setSaving(false)
    }
  }

  async function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const saved = await persist()
    if (saved) {
      if (step < steps.length - 1) setStep(step + 1)
      else if (saved.profile_completed) setShowSuccess(true)
      else setError('Add your service and career interest before finishing profile setup.')
    }
  }

  async function saveForLater() {
    if (await persist()) navigate('/')
  }

  if (loading) return <main className="route-loading" aria-live="polite">Opening your profile…</main>

  if (profile.profile_completed && !showSuccess) return <Navigate to="/dashboard" replace />
  if (showSuccess) return <main className="onboarding-page"><section className="onboarding-card profile-success" role="status"><div className="success-mark"><Check size={24} /></div><h1>Profile completed</h1><p>Your career profile has been successfully created. You can now continue building your career profile.</p><span>Opening your dashboard...</span></section></main>

  const currentStep = steps[step]
  return <main className="onboarding-page">
    <header className="auth-header"><Link className="brand" to="/" aria-label="SainikSetu home"><span className="brand-mark">S</span><span className="brand-name">sainik<span>setu</span></span></Link><button className="save-later" onClick={saveForLater}><Save size={15} /> Save and come back later</button></header>
    <section className="onboarding-card">
      <Link className="back-link" to="/"><ArrowLeft size={15} /> Return home</Link>
      <div className="progress-heading"><div><span>PROFILE SETUP</span><strong>{profile.completion_percent}% complete</strong></div><div className="progress-track" role="progressbar" aria-label="Profile completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={profile.completion_percent}><span style={{ width: `${profile.completion_percent}%` }} /></div></div>
      <div className="step-indicator" aria-label={`Step ${step + 1} of ${steps.length}`}>{steps.map((item, index) => <span className={index <= step ? 'step-active' : ''} key={item.title}>{index < step ? <Check size={13} /> : `0${index + 1}`}</span>)}</div>
      <div className="onboarding-copy"><div className="eyebrow">A few simple questions · Step {step + 1} of {steps.length}</div><h1>{currentStep.title}</h1><p>{currentStep.intro}</p></div>
      <form className="auth-form onboarding-form" onSubmit={next}>
        {step === 0 && <>
          <label>Which service did you serve in?<select required value={profile.service_branch} onChange={(event) => update('service_branch', event.target.value)}><option value="">Choose your service</option><option value="army">Army</option><option value="navy">Navy</option><option value="air_force">Air Force</option><option value="coast_guard">Coast Guard</option><option value="other">Another service</option></select></label>
          <label>What kind of work did you do?<textarea value={profile.service_role} maxLength={160} onChange={(event) => update('service_role', event.target.value)} placeholder="For example: communications, equipment maintenance, logistics, administration…" rows={3} /></label>
          <p className="field-hint">It’s fine to describe your work in your own words. You don’t need a civilian job title.</p>
        </>}
        {step === 1 && <>
          <div className="form-row"><label>Service start date <span className="optional-label">Optional</span><input type="date" value={profile.service_start_date || ''} onChange={(event) => update('service_start_date', event.target.value)} /></label><label>Service end date <span className="optional-label">Optional</span><input type="date" value={profile.service_end_date || ''} onChange={(event) => update('service_end_date', event.target.value)} /></label></div>
          <label>Where are you based now?<input value={profile.current_location} maxLength={120} onChange={(event) => update('current_location', event.target.value)} placeholder="City or district" /></label>
          <label>Where would you like to work? <span className="optional-label">Optional</span><input value={profile.preferred_location} maxLength={120} onChange={(event) => update('preferred_location', event.target.value)} placeholder="A city, region, or anywhere in India" /></label>
        </>}
        {step === 2 && <>
          <label>What kind of work interests you?<input required value={profile.career_interest} maxLength={160} onChange={(event) => update('career_interest', event.target.value)} placeholder="For example: operations, security, logistics, technical work…" /></label>
          <div className="resume-note"><strong>No resume? No problem.</strong><span>You can finish the guided form without a resume. Already have one? <Link className="resume-inline-link" to="/resume-upload"><FileText size={13}/> Upload it here</Link></span></div>
        </>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="onboarding-actions">{step > 0 && <button className="button button-secondary" type="button" onClick={() => setStep(step - 1)}><ArrowLeft size={15} /> Back</button>}<button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : step === steps.length - 1 ? 'Save my profile' : 'Save and continue'} <ArrowRight size={15} /></button></div>
      </form>
      <p className="onboarding-privacy">Your progress is saved to your account. You can return and make changes at any time.</p>
    </section>
  </main>
}

export { OnboardingPage }
