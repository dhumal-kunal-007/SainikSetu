import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, FileText, ShieldCheck, Trash2, Upload } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { authenticatedApi } from '../auth/AuthProvider'

type Resume = {
  id: string; original_filename: string; file_size: number
  parse_status: 'extracted' | 'needs_ocr'; extracted_text_preview: string
  is_profile_source: boolean; uploaded_at: string
}
const sizeLabel = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`

function ResumeUploadPage() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [resumes, setResumes] = useState<Resume[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState('')
  const [pendingDelete, setPendingDelete] = useState('')
  const [selecting, setSelecting] = useState('')
  const [error, setError] = useState('')
  const [listFailed, setListFailed] = useState(false)
  const [notice, setNotice] = useState('')
  const [dragging, setDragging] = useState(false)
  const [selectedFilename, setSelectedFilename] = useState('')

  async function loadResumes() {
    setLoading(true)
    setListFailed(false)
    try {
      const result = await authenticatedApi<{ data: { resumes: Resume[] } }>('/v1/veteran/resumes/')
      setResumes(result.data.resumes)
      setError('')
    } catch (requestError) {
      setListFailed(true)
      setError(requestError instanceof Error ? requestError.message : 'Could not load saved resumes.')
    } finally { setLoading(false) }
  }

  useEffect(() => { void loadResumes() }, [])

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const file = inputRef.current?.files?.[0]
    if (!file) { setError('Choose a PDF or DOCX resume first.'); return }
    if (file.size > 8 * 1024 * 1024) { setError('The resume must be 8 MB or smaller.'); return }
    const body = new FormData()
    body.append('file', file)
    setUploading(true); setError(''); setNotice('')
    try {
      const result = await authenticatedApi<{ data: { resume: Resume }; message: string }>('/v1/veteran/resumes/', { method: 'POST', body })
      setResumes((current) => [result.data.resume, ...current])
      setNotice(result.message)
      if (inputRef.current) inputRef.current.value = ''
      setSelectedFilename('')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Upload failed. Please try again.')
    } finally { setUploading(false) }
  }

  async function remove(resume: Resume) {
    setDeleting(resume.id); setError(''); setNotice('')
    try {
      await authenticatedApi(`/v1/veteran/resumes/${resume.id}/`, { method: 'DELETE' })
      setResumes((current) => current.filter((item) => item.id !== resume.id))
      setPendingDelete('')
      setNotice('Resume deleted. Your career profile will need confirmation again if this was its source.')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not delete this resume.')
    } finally { setDeleting('') }
  }

  async function useAsCareerProfile(resume: Resume) {
    setSelecting(resume.id); setError(''); setNotice('')
    try {
      await authenticatedApi('/v1/veteran/profile/confirm/', {
        method: 'POST', body: JSON.stringify({ source: 'resume', resume_id: resume.id }),
      })
      navigate('/dashboard')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not link this resume to your career profile.')
    } finally { setSelecting('') }
  }

  return <main className="onboarding-page">
    <header className="auth-header"><Link className="brand" to="/dashboard"><span className="brand-mark">S</span><span className="brand-name">sainik<span>setu</span></span></Link><Link className="save-later" to="/dashboard"><ArrowLeft size={14}/> Dashboard</Link></header>
    <section className="onboarding-card resume-upload-card">
      <div className="auth-kicker"><ShieldCheck size={15}/> EXISTING RESUME PATH</div>
      <div className="onboarding-copy"><h1>Upload your resume</h1><p>Have a resume? Add it here. This path is optional; you can use the guided profile builder without one.</p></div>
      <div className="resume-note"><strong>Your file stays linked to your account.</strong><span>We validate and privately store it, then extract text for your review. It will not change your profile automatically.</span></div>
      <form className="auth-form onboarding-form" onSubmit={upload}>
        <div className={`resume-dropzone${dragging ? ' is-active' : ''}`} onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); const file = event.dataTransfer.files[0]; if (file && inputRef.current) { const transfer = new DataTransfer(); transfer.items.add(file); inputRef.current.files = transfer.files; setSelectedFilename(file.name) } }}><Upload size={20}/><label htmlFor="resume-file">Drop your resume here or <span>browse files</span></label><input ref={inputRef} id="resume-file" name="file" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => setSelectedFilename(event.target.files?.[0]?.name ?? '')}/>{selectedFilename && <small>{selectedFilename}</small>}</div>
        <p className="field-hint">Maximum 8 MB. PDF and DOCX only; password-protected PDFs are not supported.</p>
        {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="resume-success" role="status">{notice}</p>}
        <div className="onboarding-actions"><button type="submit" className="button button-primary" disabled={uploading || resumes.length >= 5}>{uploading ? 'Uploading...' : resumes.length >= 5 ? 'Resume limit reached' : <><Upload size={15}/> Upload resume</>}</button></div>
        {uploading && <div className="resume-upload-progress" role="status"><span>Uploading and extracting text...</span><div className="progress-track"><span/></div></div>}
      </form>
      <div className="resume-list-heading"><h2>Saved resumes</h2><span>{resumes.length}/5</span></div>
      {loading ? <p className="field-hint" aria-live="polite">Loading your saved resumes...</p> : listFailed ? <div className="resume-empty"><FileText size={19}/><span>Could not check your saved resumes.</span><button type="button" className="back-link" onClick={() => void loadResumes()}>Retry</button></div> : resumes.length === 0 ? <div className="resume-empty"><FileText size={19}/><span>No resume uploaded. You can continue without one.</span></div> : <ul className="resume-list">{resumes.map((resume) => <li key={resume.id} className="resume-item">
        <div className="resume-file-icon"><FileText size={17}/></div><div className="resume-file-info"><strong>{resume.original_filename}</strong><span>{sizeLabel(resume.file_size)} · {resume.parse_status === 'extracted' ? 'Text extracted for review' : 'No selectable text; OCR may be needed'}</span></div>
        {pendingDelete === resume.id ? <div className="resume-delete-confirm"><button type="button" onClick={() => remove(resume)} disabled={deleting === resume.id}>{deleting === resume.id ? 'Deleting...' : 'Delete'}</button><button type="button" onClick={() => setPendingDelete('')} disabled={deleting === resume.id}>Cancel</button></div> : <button type="button" className="resume-delete" aria-label={`Delete ${resume.original_filename}`} onClick={() => setPendingDelete(resume.id)}><Trash2 size={16}/></button>}
        {resume.extracted_text_preview && <details className="resume-preview"><summary>Review extracted text</summary><pre>{resume.extracted_text_preview}</pre></details>}
        {resume.is_profile_source ? <span className="resume-linked-label">Linked to career profile</span> : resume.parse_status === 'extracted' && <button type="button" className="button button-secondary resume-use-button" onClick={() => useAsCareerProfile(resume)} disabled={Boolean(selecting)}>{selecting === resume.id ? 'Linking...' : 'Use as my career profile'}</button>}
      </li>)}</ul>}
      <div className="resume-next-steps"><strong>Continue the approved career flow</strong><Link className="button button-primary" to="/dashboard">Return to dashboard <ArrowRight size={15}/></Link><Link className="button button-secondary" to="/profile-builder">No resume? Build with guided questions</Link></div>
      <p className="onboarding-privacy">You can delete a saved resume at any time. Uploading is never required.</p>
    </section>
  </main>
}

export { ResumeUploadPage }
