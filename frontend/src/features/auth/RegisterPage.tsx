import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthFrame } from './AuthFrame'
import { useAuth } from './AuthProvider'
import { useLanguage } from '../../i18n/LanguageProvider'

function RegisterPage() {
  const { register } = useAuth()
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
      const account = await register({
        display_name: String(form.get('display_name') || '').trim(),
        email: String(form.get('email') || '').trim(),
        phone_number: String(form.get('phone_number') || '').trim(),
        password: String(form.get('password') || ''),
      })
      navigate(account.role === 'veteran' ? '/dashboard' : '/account')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t('creating_account'))
    } finally {
      setSaving(false)
    }
  }

  return <AuthFrame title={t('lets_start')} intro={t('create_account_intro')} footer={<>{t('already_account')} <Link to="/login">{t('sign_in')}</Link></>}>
    <form className="auth-form" onSubmit={submit}>
      <label>{t('call_me')}<input name="display_name" autoComplete="name" maxLength={120} required placeholder={t('your_name')} /></label>
      <label>{t('email')}<input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com" /></label>
      <label>{t('mobile')} <span className="optional-label">{t('optional')}</span><input name="phone_number" type="tel" autoComplete="tel" maxLength={20} placeholder="+91 98765 43210" /></label>
      <label>{t('create_password')}<input name="password" type="password" autoComplete="new-password" minLength={10} required placeholder="At least 10 characters" /><span className="field-hint">{t('password_hint')}</span></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary auth-submit" disabled={saving}>{saving ? t('creating_account') : t('create_my_account')}</button>
      <p className="form-legal">{t('legal')}</p>
    </form>
  </AuthFrame>
}

export { RegisterPage }
