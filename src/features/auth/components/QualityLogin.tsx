import { LanguageSelect, useLanguage } from '@/features/quality/i18n';
import React, { useState } from 'react';
import { AlertCircle, Eye, EyeOff, HardHat, ShieldCheck, X } from 'lucide-react';
import { ASSETS } from '@/features/quality/data/seedData';
import { useQuality } from '@/features/quality/state/QualityContext';
import { ResilientImage } from '@/components/ui/ResilientImage';

export function QualityLogin() {
  const { t } = useLanguage();
  const { login, showToast } = useQuality();
  const [email, setEmail] = useState('elena.vance@cqms.vn');
  const [password, setPassword] = useState('Cqms@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const [accountError, setAccountError] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const isEmailInvalid = !trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    const isPasswordInvalid = !password || password.length < 8;

    setEmailError(isEmailInvalid);
    setPasswordError(isPasswordInvalid);

    if (isEmailInvalid || isPasswordInvalid) {
      setBannerError(true);
      return;
    }

    setBannerError(false);
    setAccountError(false);
    if (!login(trimmed)) setAccountError(true);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setForgotOpen(false);
    showToast(`Password reset instructions sent to ${resetEmail.trim()}`, 'info');
    setResetEmail('');
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Section: Enterprise Brand & Architectural Site Context */}
      <section
        aria-label={t("Product Identity")}
        className="relative overflow-hidden bg-primary text-on-primary p-6 lg:p-8 flex flex-col justify-between min-h-[240px] lg:min-h-screen"
      >
        <ResilientImage
          src={ASSETS.siteArchitecture}
          alt={t("Commercial steel-and-concrete construction site at dusk")}
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-primary/70" />

        {/* Top Brand Mark */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-10 h-10 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
            <HardHat className="w-6 h-6" aria-hidden="true" />
          </div>
          <span className="font-headline text-xl font-semibold text-on-primary tracking-tight">
            {t("CQMS")}
          </span>
        </div>

        {/* Product Name & Short Description */}
        <div className="relative z-10 max-w-md my-auto py-6">
          <h1 className="font-headline text-[28px] leading-[36px] lg:text-[36px] lg:leading-[44px] font-bold tracking-tight text-on-primary text-balance mb-2">
            {t('Construction Quality Management System')}
          </h1>
          <p className="text-[15px] leading-[22px] text-on-primary-container">
            {t('Construction Quality and Safety Management')}
          </p>
        </div>

        {/* Subtle Enterprise Footer */}
        <div className="relative z-10 flex items-center gap-2 text-on-primary-container">
          <ShieldCheck className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
          <span className="text-[13px]">{t('Enterprise Site Governance & Audit Platform')}</span>
        </div>
      </section>

      {/* Right Section: Authentication Form */}
      <section
        aria-label={t("Sign In Form")}
        className="bg-surface flex items-center justify-center p-4 sm:p-8 min-h-screen"
      >
        <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-lg p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          <LanguageSelect className="self-end" />
          <header className="flex flex-col gap-1">
            <h2 className="font-headline text-2xl font-semibold text-on-surface">{t('Welcome back')}</h2>
            <p className="text-sm text-on-surface-variant">
              {t('Sign in with your enterprise credentials to continue.')}
            </p>
          </header>

          {accountError && <div role="alert" className="px-4 py-3 rounded-md border border-outline-variant bg-error-container text-on-error-container text-[13px]">{t('Account not found or inactive')}</div>}
          {bannerError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 px-4 py-3 rounded-md border border-outline-variant bg-error-container text-on-error-container"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-[13px]">
                {t('Please correct the highlighted fields before signing in.')}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">{t('Email address')}</span>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(false);
                }}
                placeholder={t("name@company.com")}
                aria-invalid={emailError || undefined}
                className={`w-full rounded border bg-surface-container-lowest px-3 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary ${
                  emailError ? 'border-error' : 'border-outline-variant'
                }`}
              />
              {emailError && (
                <span role="alert" className="inline-flex items-center gap-1 text-[13px] text-error">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('Enter a valid work email address.')}</span>
                </span>
              )}
            </label>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password-input" className="text-xs font-semibold text-on-surface">
                {t('Password')}
              </label>
              <div className="relative flex items-center">
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(false);
                  }}
                  placeholder={t("Enter your password")}
                  aria-invalid={passwordError || undefined}
                  className={`w-full rounded border bg-surface-container-lowest pl-3 pr-10 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary ${
                    passwordError ? 'border-error' : 'border-outline-variant'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t('Hide password') : t('Show password')}
                  aria-pressed={showPassword}
                  className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordError && (
                <span role="alert" className="inline-flex items-center gap-1 text-[13px] text-error">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('Password must be at least 8 characters.')}</span>
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary"
                />
                <span className="text-[13px] text-on-surface">{t('Remember me')}</span>
              </label>

              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs font-semibold text-primary hover:underline rounded"
              >
                {t('Forgot password?')}
              </button>
            </div>

            <button
              type="submit"
              className="mt-1 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors whitespace-nowrap"
            >
              {t('Sign In')}
            </button>
          </form>

          {/* Gợi ý tài khoản demo cho người dùng mới */}
          <details className="rounded-md border border-outline-variant bg-surface px-3 py-2 text-[13px]">
            <summary className="cursor-pointer font-semibold text-on-surface select-none">
              {t('Demo accounts (any password with 8+ characters)')}
            </summary>
            <ul className="mt-2 flex flex-col gap-1 text-on-surface-variant">
              <li>
                Ban quản lý: <span className="font-mono text-on-surface">elena.vance@cqms.vn</span>
              </li>
              <li>
                QA/QC: <span className="font-mono text-on-surface">tuan.tran@cqms.vn</span>
              </li>
              <li>
                Chỉ huy trưởng: <span className="font-mono text-on-surface">minh.nguyen@cqms.vn</span>
              </li>
              <li>
                Cán bộ kỹ thuật: <span className="font-mono text-on-surface">tuan.field@cqms.vn</span>
              </li>
            </ul>
          </details>
        </div>
      </section>

      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-scrim/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-title"
            className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 id="forgot-title" className="font-headline text-base font-semibold text-on-surface">
                {t("Reset Enterprise Password")}
              </h2>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                aria-label={t("Close dialog")}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>
            <form onSubmit={handleForgotSubmit} className="p-6 flex flex-col gap-4">
              <p className="text-sm text-on-surface-variant">
                {t("Enter your work email address to receive a password reset link from your CQMS administrator.")}
              </p>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">{t("Work Email")}</span>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder={t("elena.vance@cqms.vn")}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-sm font-medium text-on-surface hover:bg-surface-container-low"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-medium hover:bg-primary-container"
                >
                  {t("Send Reset Link")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
