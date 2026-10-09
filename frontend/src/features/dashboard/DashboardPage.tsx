import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Check, Compass, FileText, LogOut, ShieldCheck } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { authenticatedApi, useAuth } from '../auth/AuthProvider'

type Profile = {
  service_branch: string; service_role: string; career_interest: string
  completion_percent: number; profile_completed: boolean; profile_completed_at: string | null
  profile_confirmed: boolean; profile_source: '' | 'builder' | 'resume'; source_resume: string | null
}
type Resume = { id: string; original_filename: string; parse_status: 'extracted' | 'needs_ocr' }
const laterStages = [
  'AI Skill & Experience Extraction', 'Military-to-Civilian Translation', 'Career Path Suggestions',
  'Target Career / Job', 'Job Matching Engine', 'Explainable Match Score', 'Matched Skills', 'Skill Gaps',
  'AI Learning Plan', 'Career Consultation', 'Training Modules', 'Assessment', 'Career Readiness Score',
  'Resume Improvement', 'AI Interview Preparation', 'Recommended Jobs', 'Job Application',
  'Recruiter', 'AI Candidate Matching', 'Candidate Comparison', 'Shortlist / Interview',
  'Admin', 'Verification', 'Moderation', 'Analytics', 'Application Outcome',
  'Veteran Feedback', 'AI Feedback & Learning Improvement', 'Career Growth',
]

function DashboardPage() {
  const { user, signOut } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [resumes, setResumes] = useState<Resume[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [profileResult, resumeResult] = await Promise.all([
        authenticatedApi<{ data: { profile: Profile } }>('/v1/veteran/profile/'),
        authenticatedApi<{ data: { resumes: Resume[] } }>('/v1/veteran/resumes/'),
      ])
      setProfile(profileResult.data.profile)
      setResumes(resumeResult.data.resumes)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load your dashboard.')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { void load() }, [load, reload])

  if (loading) return <main className="route-loading" aria-live="polite">Loading your career dashboard...</main>
  if (error) return <main className="route-loading dashboard-load-error"><p role="alert">{error}</p><button className="button button-primary" onClick={() => setReload((count) => count + 1)}>Retry</button></main>
  if (!profile?.profile_completed) return <Navigate to="/onboarding" replace />

  const selectedResume = resumes.find((resume) => resume.id === profile.source_resume)
  const careerDataComplete = profile.profile_confirmed
  const nextStepLabel = careerDataComplete
    ? profile.profile_source === 'resume' ? 'Resume reviewed and linked to your career profile' : 'Smart Profile Builder complete'
    : resumes.length ? 'Resume uploaded; review extracted text to continue' : 'Choose a resume or build your profile with questions'

  return <main className="dashboard-page">
    <header className="auth-header dashboard-header"><Link className="brand" to="/" aria-label="SainikSetu home"><span className="brand-mark">S</span><span className="brand-name">sainik<span>setu</span></span></Link><button className="back-link signout-button" onClick={signOut}><LogOut size={15}/> Sign out</button></header>
    <section className="dashboard-main">
      <div className="dashboard-welcome"><div><div className="auth-kicker"><Compass size={15}/> VETERAN CAREER HUB</div><h1>Welcome, {user?.display_name.split(' ')[0]}.</h1><p>Your profile is saved. Continue your career journey from here.</p></div><div className="dashboard-profile-status"><ShieldCheck size={18}/><span><strong>Profile completed</strong><small>Confirmed by your account</small></span></div></div>

      <section className="dashboard-section" aria-labelledby="next-step-title"><div className="dashboard-section-heading"><div><span className="dashboard-overline">YOUR NEXT STEP</span><h2 id="next-step-title">Resume or guided profile</h2></div><span className="dashboard-current-stage">{nextStepLabel}</span></div>
        {selectedResume && <div className="resume-note dashboard-resume-status"><strong>Career profile source: {selectedResume.original_filename}</strong><span>Resume text is linked to your unified career profile. You can manage saved resumes below.</span></div>}
        {resumes.filter((resume) => resume.id !== profile.source_resume).map((resume) => <div className="dashboard-resume-status resume-note" key={resume.id}><strong>Saved resume: {resume.original_filename}</strong><span>{resume.parse_status === 'extracted' ? 'Text extracted; review it and confirm to use it in your career profile.' : 'This appears to be a scanned resume. OCR is not available yet.'}</span></div>)}
        {!careerDataComplete && <div className="dashboard-choice-grid">
          <article className="dashboard-choice"><div className="dashboard-choice-icon"><FileText size={19}/></div><div><span className="dashboard-overline">EXISTING RESUME</span><h3>Upload your resume</h3><p>Save a PDF or DOCX privately. Review extracted text before linking it to your career profile.</p></div><Link className="button button-primary" to="/resume-upload">{resumes.length ? 'Review or manage resume' : 'Upload resume'} <ArrowRight size={15}/></Link></article>
          <article className="dashboard-choice"><div className="dashboard-choice-icon"><Compass size={19}/></div><div><span className="dashboard-overline">NO RESUME</span><h3>Build with guided questions</h3><p>Describe your experience, equipment, skills, education, and career interests in your own words.</p></div><Link className="button button-secondary" to="/profile-builder">Build my career profile <ArrowRight size={15}/></Link></article>
        </div>}
        {careerDataComplete && <div className="dashboard-complete"><Check size={17}/><span><strong>Unified career profile ready</strong><small>{profile.profile_source === 'resume' ? 'Based on your reviewed resume.' : 'Built from the experience you entered.'}</small></span><Link className="back-link" to={profile.profile_source === 'resume' ? '/resume-upload' : '/profile-builder'}>Review source <ArrowRight size={14}/></Link></div>}
      </section>

      <section className="dashboard-section dashboard-progress" aria-labelledby="progress-title"><div className="dashboard-section-heading"><div><span className="dashboard-overline">CAREER PROGRESS</span><h2 id="progress-title">Your path forward</h2></div><span className="dashboard-progress-note">Future steps unlock as they are built.</span></div>
        <ol className="dashboard-stage-list"><li className="dashboard-stage is-complete"><span className="dashboard-stage-marker"><Check size={13}/></span><span><strong>Veteran onboarding & profile setup</strong><small>Completed · {profile.completion_percent}% profile detail coverage</small></span></li><li className={`dashboard-stage ${careerDataComplete ? 'is-complete' : 'is-current'}`}><span className="dashboard-stage-marker">{careerDataComplete?<Check size={13}/>:<span>2</span>}</span><span><strong>{profile.profile_source === 'resume' ? 'Resume Parser' : 'Smart Profile Builder'} → Unified Career Profile</strong><small>{careerDataComplete?'Completed':resumes.length?'Resume saved; awaiting your review':'Ready to start'}</small></span></li>{laterStages.map((stage) => <li className="dashboard-stage is-pending" key={stage}><span className="dashboard-stage-marker">·</span><span><strong>{stage}</strong><small>Not available yet</small></span></li>)}</ol>
      </section>
      <p className="dashboard-privacy">You control what you add. Resume text is never used to overwrite your details without your review.</p>
    </section>
  </main>
}

export { DashboardPage }
