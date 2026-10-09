import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthFrame } from './AuthFrame'
import { useAuth } from './AuthProvider'

function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSaving(true)
    const form = new FormData(event.currentTarget)
    try {
      const account = await signIn(String(form.get('email') || '').trim(), String(form.get('password') || ''))
      navigate(account.role === 'veteran' ? '/dashboard' : '/account')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'We couldn’t sign you in. Check your details and try again.')
    } finally {
      setSaving(false)
    }
  }

  return <AuthFrame title="Welcome back." intro="Sign in to continue your career journey." footer={<>New to SainikSetu? <Link to="/register">Create an account</Link></>}>
    <form className="auth-form" onSubmit={submit}>
      <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required placeholder="Your password" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary auth-submit" disabled={saving}>{saving ? 'Signing in…' : 'Sign in'}</button>
    </form>
  </AuthFrame>
}

export { LoginPage }
