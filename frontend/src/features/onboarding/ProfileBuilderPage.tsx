import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { authenticatedApi } from '../auth/AuthProvider'

type Profile = {
  service_branch: string; service_role: string; career_interest: string
  responsibility_notes: string; supervises_people: boolean | null; team_size: number | null
  equipment_used: string; maintains_records: boolean; logistics_experience: boolean
  trains_personnel: boolean; technical_maintenance: boolean; communication_systems: boolean
  self_described_skills: string; education_level: string; education_details: string
  military_training: string; certifications: string
}

const empty: Profile = {
  service_branch: '', service_role: '', career_interest: '', responsibility_notes: '',
  supervises_people: null, team_size: null, equipment_used: '', maintains_records: false,
  logistics_experience: false, trains_personnel: false, technical_maintenance: false,
  communication_systems: false, self_described_skills: '', education_level: '',
  education_details: '', military_training: '', certifications: '',
}
const steps = ['Responsibilities', 'Equipment & experience', 'Skills & education', 'Review']
const checks: Array<[keyof Profile, string]> = [
  ['maintains_records', 'Maintained records or reports'], ['logistics_experience', 'Handled logistics or supplies'],
  ['trains_personnel', 'Trained or mentored others'], ['technical_maintenance', 'Maintained technical equipment'],
  ['communication_systems', 'Used communication systems'],
]

function ProfileBuilderPage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<Profile>(empty)
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    authenticatedApi<{ data: { profile: Profile } }>('/v1/veteran/profile/')
      .then((result) => setProfile({ ...empty, ...result.data.profile }))
      .catch((requestError: Error) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [])

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((current) => ({ ...current, [key]: value }))
  }

  async function save() {
    setSaving(true); setError('')
    try {
      const result = await authenticatedApi<{ data: { profile: Profile } }>('/v1/veteran/profile/', {
        method: 'PATCH', body: JSON.stringify(profile),
      })
      setProfile({ ...empty, ...result.data.profile })
      return true
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not save your profile. Please try again.')
      return false
    } finally { setSaving(false) }
  }

  async function next(event: FormEvent) {
    event.preventDefault()
    if (await save()) setStep((current) => Math.min(3, current + 1))
  }

  async function confirm() {
    setSaving(true); setError('')
    try {
      await authenticatedApi('/v1/veteran/profile/confirm/', { method: 'POST', body: JSON.stringify({ confirmed: true }) })
      navigate('/dashboard')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not confirm your profile. Please try again.')
    } finally { setSaving(false) }
  }

  if (loading) return <main className="route-loading" aria-live="polite">Loading your profile...</main>
  const text = (key: keyof Profile, label: string, placeholder: string) => <label>{label}<textarea rows={3} value={String(profile[key] ?? '')} placeholder={placeholder} onChange={(event) => update(key, event.target.value as never)} /></label>
  const canConfirm = Boolean(profile.service_branch && profile.career_interest && (profile.service_role || profile.responsibility_notes))
  const intro = [
    'Describe the work you did in your own words.',
    'Tell us about the equipment and practical responsibilities involved.',
    'Add skills, education, and training you want employers to know about.',
    'Review your details before confirming your profile.',
  ][step]

  return <main className="onboarding-page">
    <header className="auth-header"><Link className="brand" to="/account"><span className="brand-mark">S</span><span className="brand-name">sainik<span>setu</span></span></Link><Link className="save-later" to="/account"><ArrowLeft size={14} /> Save for later</Link></header>
    <section className="onboarding-card builder-card">
      <div className="auth-kicker"><ShieldCheck size={15} /> YOUR EXPERIENCE, YOUR WORDS</div>
      <div className="progress-heading"><div><span>STEP {step + 1} OF 4</span><strong>{(step + 1) * 25}% complete</strong></div><div className="progress-track"><span style={{ width: `${(step + 1) * 25}%` }} /></div></div>
      <div className="step-indicator">{steps.map((_, index) => <span className={index === step ? 'step-active' : ''} key={index}>{index + 1}</span>)}</div>
      <div className="onboarding-copy"><h1>{steps[step]}</h1><p>{intro}</p></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {step < 3 ? <form className="auth-form onboarding-form" onSubmit={next}>
        {step === 0 && <>
          {text('responsibility_notes', 'What were your main responsibilities?', 'Describe your day-to-day work or a typical task...')}
          <label>Did you supervise or lead people?<select value={profile.supervises_people === null ? '' : String(profile.supervises_people)} onChange={(event) => update('supervises_people', event.target.value === '' ? null : event.target.value === 'true')}><option value="">Select one</option><option value="true">Yes</option><option value="false">No</option></select></label>
          {profile.supervises_people && <label>Approximate team size<input type="number" min="1" max="100000" value={profile.team_size ?? ''} onChange={(event) => update('team_size', event.target.value ? Number(event.target.value) : null)} /></label>}
        </>}
        {step === 1 && <>
          {text('equipment_used', 'Equipment, tools, or systems used', 'Vehicles, tools, machinery, or systems...')}
          <div className="builder-checks">{checks.map(([key, label]) => <label key={key}><input type="checkbox" checked={Boolean(profile[key])} onChange={(event) => update(key, event.target.checked as never)} />{label}</label>)}</div>
        </>}
        {step === 2 && <>
          <label>Highest education level<select value={profile.education_level} onChange={(event) => update('education_level', event.target.value)}><option value="">Select if you wish</option>{[['below_tenth', 'Below 10th'], ['tenth', '10th'], ['twelfth', '12th'], ['diploma', 'Diploma'], ['iti', 'ITI'], ['graduation', 'Graduation'], ['postgraduate', 'Postgraduate'], ['military', 'Military education'], ['other', 'Other']].map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
          {text('education_details', 'Education details', 'Course, subject, or other details...')}{text('military_training', 'Military or specialist training', 'Courses, qualifications, or training...')}{text('certifications', 'Certifications', 'Professional or trade certifications...')}{text('self_described_skills', 'Skills you would like to highlight', 'List practical or personal skills...')}
        </>}
        <div className="onboarding-actions">{step > 0 && <button type="button" className="button button-secondary" onClick={() => setStep((current) => current - 1)}>Back</button>}<button className="button button-primary" disabled={saving}>{saving ? 'Saving...' : 'Save and continue'} <ArrowRight size={15} /></button></div>
      </form> : <>
        <div className="resume-note"><strong>{profile.service_role || 'Service experience'}{profile.service_branch ? ` · ${profile.service_branch}` : ''}</strong><span>{profile.responsibility_notes || 'No responsibilities added yet.'}</span>{profile.equipment_used && <span><b>Equipment:</b> {profile.equipment_used}</span>}{profile.self_described_skills && <span><b>Skills:</b> {profile.self_described_skills}</span>}{profile.education_level && <span><b>Education:</b> {profile.education_level}</span>}</div>
        <p className="onboarding-privacy">This summary uses only information you entered. Confirm when it accurately represents your experience. You can edit it later.</p>
        {!canConfirm && <div className="resume-note"><strong>Add a few basic details first</strong><span>Confirmation needs your service branch, career interest, and a service role or responsibility description.</span><Link className="resume-inline-link" to="/onboarding">Complete basic profile details <ArrowRight size={13} /></Link></div>}
        <div className="onboarding-actions"><button className="button button-secondary" onClick={() => setStep(2)}>Edit</button>{canConfirm ? <button className="button button-primary" disabled={saving} onClick={confirm}>{saving ? 'Saving...' : 'Confirm profile'} <Check size={15} /></button> : <Link className="button button-primary" to="/onboarding">Complete basic details <ArrowRight size={15} /></Link>}</div>
      </>}
    </section>
  </main>
}

export { ProfileBuilderPage }
