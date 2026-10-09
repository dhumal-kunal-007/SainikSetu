import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthFrame } from './AuthFrame'
import { useAuth } from './AuthProvider'
import { useLanguage } from '../../i18n/LanguageProvider'

function LoginPage() {
  const { signIn } = useAuth()
  const { t } = useLanguage()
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
      setError(requestError instanceof Error ? requestError.message : t('sign_in') + ' failed. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return <AuthFrame title={t('welcome_back')} intro={t('sign_in_continue')} footer={<>{t('new_to')} <Link to="/register">{t('create_an_account')}</Link></>}>
    <form className="auth-form" onSubmit={submit}>
      <label>{t('email')}<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
      <label>{t('password')}<input name="password" type="password" autoComplete="current-password" required placeholder={t('your_password')} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary auth-submit" disabled={saving}>{saving ? t('signing_in') : t('sign_in')}</button>
    </form>
  </AuthFrame>
}

export { LoginPage }
