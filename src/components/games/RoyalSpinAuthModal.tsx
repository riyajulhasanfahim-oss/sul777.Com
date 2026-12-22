import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  mapFirebaseAuthError,
  registerRoyalSpinEmail,
  sendRoyalSpinPasswordReset,
  signInRoyalSpinEmail,
  signInRoyalSpinGoogle,
} from './royalSpinFirebase';

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.5 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.83z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.44-3.44A11.96 11.96 0 0 0 12 0 12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
    />
  </svg>
);

export interface RoyalSpinAuthFormProps {
  language?: 'bn' | 'en';
  title?: string;
  subtitle?: string;
  onSuccess?: (user: User, infoMessage?: string) => void;
}

export const RoyalSpinAuthForm: React.FC<RoyalSpinAuthFormProps> = ({
  language = 'en',
  title,
  subtitle,
  onSuccess,
}) => {
  const bn = language === 'bn';
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState<'none' | 'email' | 'google' | 'reset'>('none');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleGoogle = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setBusy('google');
    try {
      const user = await signInRoyalSpinGoogle();
      setInfoMsg(bn ? 'Google লগইন সফল হয়েছে!' : 'Signed in with Google!');
      onSuccess?.(user);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err, language));
    } finally {
      setBusy('none');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg(
        bn ? 'সঠিক Gmail বা ইমেইল ঠিকানা লিখুন।' : 'Please enter a valid Gmail or email address.'
      );
      return;
    }
    if (password.length < (mode === 'register' ? 6 : 1)) {
      setErrorMsg(
        mode === 'register'
          ? bn
            ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
            : 'Password must be at least 6 characters.'
          : bn
          ? 'পাসওয়ার্ড লিখুন।'
          : 'Please enter your password.'
      );
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setErrorMsg(
        bn ? 'পাসওয়ার্ড এবং নিশ্চিত পাসওয়ার্ড মেলেনি।' : 'Passwords do not match.'
      );
      return;
    }

    setBusy('email');
    try {
      if (mode === 'login') {
        const user = await signInRoyalSpinEmail(trimmedEmail, password);
        setPassword('');
        setInfoMsg(bn ? 'লগইন সফল হয়েছে!' : 'Signed in successfully!');
        onSuccess?.(user);
      } else {
        const { user, verificationSent } = await registerRoyalSpinEmail(
          trimmedEmail,
          password,
          displayName
        );
        setPassword('');
        setConfirmPassword('');
        const msg = verificationSent
          ? bn
            ? 'অ্যাকাউন্ট তৈরি হয়েছে! আপনার ইমেইলে ভেরিফিকেশন লিংক পাঠানো হয়েছে।'
            : 'Account created! A verification link has been sent to your email.'
          : bn
          ? 'অ্যাকাউন্ট তৈরি হয়েছে!'
          : 'Account created successfully!';
        setInfoMsg(msg);
        onSuccess?.(user, msg);
      }
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err, language));
    } finally {
      setBusy('none');
    }
  };

  const handleReset = async () => {
    setErrorMsg('');
    setInfoMsg('');
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg(
        bn
          ? 'পাসওয়ার্ড রিসেটের জন্য আগে আপনার Gmail/ইমেইল লিখুন।'
          : 'Enter your Gmail/email address first to receive a reset link.'
      );
      return;
    }
    setBusy('reset');
    try {
      await sendRoyalSpinPasswordReset(trimmedEmail);
      setInfoMsg(
        bn
          ? 'পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে।'
          : 'Password reset link sent to your email.'
      );
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err, language));
    } finally {
      setBusy('none');
    }
  };

  const isDisabled = busy !== 'none';

  return (
    <div className="space-y-4 text-left">
      {(title || subtitle) && (
        <div className="text-center space-y-1">
          {title && (
            <h2 className="font-display font-black text-lg text-[#FEF08A]">{title}</h2>
          )}
          {subtitle && (
            <p className="text-xs text-white/70 leading-relaxed">{subtitle}</p>
          )}
        </div>
      )}

      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-2 p-1 rounded-xl bg-black/35 border border-white/10">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setErrorMsg('');
            setInfoMsg('');
          }}
          className={`py-2 rounded-lg text-xs font-display font-bold transition ${
            mode === 'login'
              ? 'bg-amber-400 text-[#231403]'
              : 'text-white/70 hover:text-white'
          }`}
        >
          {bn ? 'লগইন' : 'Sign In'}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setErrorMsg('');
            setInfoMsg('');
          }}
          className={`py-2 rounded-lg text-xs font-display font-bold transition ${
            mode === 'register'
              ? 'bg-amber-400 text-[#231403]'
              : 'text-white/70 hover:text-white'
          }`}
        >
          {bn ? 'নতুন অ্যাকাউন্ট' : 'Create Account'}
        </button>
      </div>

      {/* Google Sign-In Button */}
      <button
        type="button"
        disabled={isDisabled}
        onClick={() => void handleGoogle()}
        className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow transition disabled:opacity-60"
      >
        {busy === 'google' ? (
          <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
        ) : (
          <GoogleMark className="w-4 h-4" />
        )}
        <span>{bn ? 'Google দিয়ে এগিয়ে যান' : 'Continue with Google'}</span>
      </button>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-white/15" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
          {bn ? 'অথবা Gmail' : 'OR EMAIL'}
        </span>
        <div className="h-px flex-1 bg-white/15" />
      </div>

      {/* Email/Password Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === 'register' && (
          <div className="relative flex items-center rounded-xl bg-black/35 border border-white/15 focus-within:border-amber-300/75 px-3 h-11">
            <UserIcon className="w-4 h-4 text-amber-300/80 shrink-0" />
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              autoComplete="name"
              placeholder={bn ? 'আপনার নাম (ঐচ্ছিক)' : 'Display name (optional)'}
              aria-label={bn ? 'আপনার নাম' : 'Display name'}
              className="w-full bg-transparent pl-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none"
            />
          </div>
        )}

        <div className="relative flex items-center rounded-xl bg-black/35 border border-white/15 focus-within:border-amber-300/75 px-3 h-11">
          <Mail className="w-4 h-4 text-amber-300/80 shrink-0" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder={bn ? 'Gmail / ইমেইল ঠিকানা' : 'Gmail / Email address'}
            aria-label={bn ? 'Gmail বা ইমেইল ঠিকানা' : 'Gmail or email address'}
            className="w-full bg-transparent pl-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none"
          />
        </div>

        <div className="relative flex items-center rounded-xl bg-black/35 border border-white/15 focus-within:border-amber-300/75 px-3 h-11">
          <Lock className="w-4 h-4 text-amber-300/80 shrink-0" />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            minLength={mode === 'register' ? 6 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            placeholder={
              mode === 'register'
                ? bn
                  ? 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)'
                  : 'Password (min 6 characters)'
                : bn
                ? 'পাসওয়ার্ড'
                : 'Password'
            }
            aria-label={bn ? 'পাসওয়ার্ড' : 'Password'}
            className="w-full bg-transparent pl-2.5 pr-8 text-sm text-white placeholder:text-white/45 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="text-white/55 hover:text-white p-1"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {mode === 'register' && (
          <div className="relative flex items-center rounded-xl bg-black/35 border border-white/15 focus-within:border-amber-300/75 px-3 h-11">
            <Lock className="w-4 h-4 text-amber-300/80 shrink-0" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              placeholder={bn ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm password'}
              aria-label={bn ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm password'}
              className="w-full bg-transparent pl-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none"
            />
          </div>
        )}

        {mode === 'login' && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={isDisabled}
              onClick={() => void handleReset()}
              className="text-[11px] font-semibold text-amber-300 hover:underline disabled:opacity-50"
            >
              {busy === 'reset'
                ? bn
                  ? 'পাঠানো হচ্ছে...'
                  : 'Sending...'
                : bn
                ? 'পাসওয়ার্ড ভুলে গেছেন?'
                : 'Forgot password?'}
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-rose-950/75 border border-rose-400/40 px-3 py-2 text-xs text-rose-100">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="rounded-xl bg-emerald-950/75 border border-emerald-400/40 px-3 py-2 text-xs text-emerald-100 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isDisabled}
          className="w-full h-11 rounded-xl bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#CA8A04] text-[#231403] font-display font-black text-sm shadow-lg hover:brightness-105 active:scale-[0.98] transition flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {busy === 'email' && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>
            {mode === 'login'
              ? bn
                ? 'Gmail দিয়ে লগইন'
                : 'Sign In with Email'
              : bn
              ? 'নতুন অ্যাকাউন্ট খুলুন'
              : 'Create Free Account'}
          </span>
        </button>
      </form>

      <p className="text-[11px] text-center text-white/50">
        {bn
          ? 'ভার্চুয়াল ডেমো ক্রেডিট মাত্র (১০,০০০)। কোনো আসল টাকা নেই।'
          : 'Virtual demo credits only (10,000 starting credits). No real-money gambling.'}
      </p>
    </div>
  );
};

interface RoyalSpinAuthModalProps {
  language?: 'bn' | 'en';
  onClose: () => void;
  onSuccess?: (user: User, infoMessage?: string) => void;
}

export const RoyalSpinAuthModal: React.FC<RoyalSpinAuthModalProps> = ({
  language = 'en',
  onClose,
  onSuccess,
}) => {
  const bn = language === 'bn';
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={bn ? 'অ্যাকাউন্ট লগইন বা নিবন্ধন' : 'Sign In or Create Account'}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-gradient-to-b from-[#162922] to-[#0E161C] border border-amber-300/35 p-5 sm:p-6 shadow-2xl text-white max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label={bn ? 'বন্ধ করুন' : 'Close'}
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
        >
          <X className="w-4 h-4" />
        </button>
        <RoyalSpinAuthForm
          language={language}
          title={bn ? 'ফায়ারবেস অ্যাকাউন্ট সিঙ্ক' : 'Sync Your Royal Spin Account'}
          subtitle={
            bn
              ? 'Google অথবা Gmail ও পাসওয়ার্ড দিয়ে লগইন করুন বা নতুন অ্যাকাউন্ট খুলুন।'
              : 'Sign in or create an account with Google or Gmail & password to sync demo credits and history.'
          }
          onSuccess={(user, msg) => {
            onSuccess?.(user, msg);
            onClose();
          }}
        />
      </div>
    </div>
  );
};
