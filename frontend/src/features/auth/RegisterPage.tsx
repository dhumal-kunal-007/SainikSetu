import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthFrame } from './AuthFrame'
import { useAuth } from './AuthProvider'

function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSaving(true)
    const form = new FormData(event.currentTarget)
    try {
      const account = await register({
        display_name: String(form.get('display_name') || '').trim(),
        email: String(form.get('email') || '').trim(),
        phone_number: String(form.get('phone_number') || '').trim(),
        password: String(form.get('password') || ''),
      })
      navigate(account.role === 'veteran' ? '/dashboard' : '/account')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'We couldn’t create your account. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return <AuthFrame title="Let’s get you started." intro="Create your account. You don’t need a resume to begin." footer={<>Already have an account? <Link to="/login">Sign in</Link></>}>
    <form className="auth-form" onSubmit={submit}>
      <label>What should we call you?<input name="display_name" autoComplete="name" maxLength={120} required placeholder="Your name" /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com" /></label>
      <label>Mobile number <span className="optional-label">Optional</span><input name="phone_number" type="tel" autoComplete="tel" maxLength={20} placeholder="+91 98765 43210" /></label>
      <label>Create a password<input name="password" type="password" autoComplete="new-password" minLength={10} required placeholder="At least 10 characters" /><span className="field-hint">Use at least 10 characters. A mix of words and symbols is stronger.</span></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary auth-submit" disabled={saving}>{saving ? 'Creating your account…' : 'Create my account'}</button>
      <p className="form-legal">By creating an account, you agree to use SainikSetu to explore your career transition. You control what profile information you share.</p>
    </form>
  </AuthFrame>
}

export { RegisterPage }
