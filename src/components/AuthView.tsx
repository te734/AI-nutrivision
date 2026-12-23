import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, MailCheck, ShieldCheck } from 'lucide-react';
import type { ActivityLevel, Gender, Goal, LanguageCode, PendingOtp, UserProfile } from './types';
import { NutriVisionLogo, SafeImage } from './BrandAssets';
import { generateOtpCode, hashPassword, verifyPassword } from '../utils/storage';
import { LANGUAGES } from '../data/translations';

interface AuthViewProps {
  users: Record<string, UserProfile>;
  langCode: LanguageCode;
  onLanguageChange: (code: LanguageCode) => void;
  onAuthenticate: (user: UserProfile, updatedUsers?: Record<string, UserProfile>, showNewPasswordPrompt?: boolean) => void;
  onNotify: (msg: string) => void;
}

type AuthMode = 'login' | 'register' | 'forgot' | 'verify_otp';

const AUTH_IMAGE = '/src/assets/images/auth_fresh_produce_1797940626175.jpg';

export const AuthView: React.FC<AuthViewProps> = ({
  users,
  langCode,
  onLanguageChange,
  onAuthenticate,
  onNotify,
}) => {
  const [mode, setMode] = useState<AuthMode>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  // Onboarding defaults on registration
  const [gender, setGender] = useState<Gender>('female');
  const [age, setAge] = useState(24);
  const [weightKg, setWeightKg] = useState(60);
  const [heightCm, setHeightCm] = useState(163);
  const [goal, setGoal] = useState<Goal>('weight_loss');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const language: LanguageCode = langCode;
  const setLanguage = onLanguageChange;
  const todayFormatted = new Intl.DateTimeFormat(langCode, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  // OTP state
  const [pendingOtp, setPendingOtp] = useState<PendingOtp | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const key = email.trim().toLowerCase();
    const user = users[key];
    if (!user) {
      setError('No account found for that email. Please register first.');
      return;
    }
    setBusy(true);
    const ok = await verifyPassword(password, user.passwordHash);
    setBusy(false);
    if (!ok) {
      setError('Incorrect password. You can also reset with "Forgot password?".');
      return;
    }
    onAuthenticate(user);
    onNotify(`Welcome ${user.name}`);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = name.trim();
    const key = email.trim().toLowerCase();
    if (!cleanName) {
      setError('Please enter your full name.');
      return;
    }
    if (!key || !key.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (users[key]) {
      setError('That email is already registered. Try logging in instead.');
      return;
    }
    setBusy(true);
    const passwordHash = await hashPassword(password);
    const newUser: UserProfile = {
      name: cleanName,
      email: key,
      passwordHash,
      gender,
      age: Math.max(12, Math.min(100, Number(age) || 24)),
      weightKg: Math.max(25, Math.min(250, Number(weightKg) || 60)),
      heightCm: Math.max(100, Math.min(240, Number(heightCm) || 163)),
      goal,
      activityLevel,
      allergies: [],
      language,
      createdAt: new Date().toISOString(),
    };
    const nextUsers = { ...users, [key]: newUser };
    setBusy(false);
    onAuthenticate(newUser, nextUsers);
    onNotify(`Welcome ${newUser.name}`);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const key = email.trim().toLowerCase();
    if (!users[key]) {
      setError('Email is not registered. Please create an account first.');
      return;
    }
    const code = generateOtpCode();
    setPendingOtp({
      email: key,
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
      attemptsLeft: 5,
    });
    setOtpInput('');
    setMode('verify_otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!pendingOtp) return;
    if (Date.now() > pendingOtp.expiresAt) {
      setError('This OTP expired (5-minute limit). Request a new code.');
      setPendingOtp(null);
      setMode('forgot');
      return;
    }
    if (pendingOtp.attemptsLeft <= 0) {
      setError('No attempts left. Please request a fresh OTP.');
      setPendingOtp(null);
      setMode('forgot');
      return;
    }
    if (otpInput.trim() !== pendingOtp.code) {
      const remaining = pendingOtp.attemptsLeft - 1;
      setPendingOtp({ ...pendingOtp, attemptsLeft: remaining });
      setError(`Incorrect code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`);
      return;
    }
    const user = users[pendingOtp.email];
    if (user) {
      onAuthenticate(user, undefined, true);
      onNotify(`OTP verified — Welcome ${user.name}. You can set a new password now.`);
    }
  };

  const remainingMin = pendingOtp
    ? Math.max(0, Math.ceil((pendingOtp.expiresAt - Date.now()) / 60000))
    : 0;

  return (
    <div className="min-h-screen bg-[#F3FBF5] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl rounded-3xl bg-white border border-green-200 shadow-lg shadow-green-900/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left editorial photo panel */}
        <div className="relative hidden lg:block lg:col-span-5 min-h-[580px]">
          <SafeImage
            src={AUTH_IMAGE}
            alt="Fresh citrus, kiwi, kale, turmeric and green smoothie"
            className="w-full h-full object-cover"
            fallbackGradient="from-green-200 via-emerald-100 to-white"
            fallbackTitle="Eat vibrantly, live well"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-green-950/80 via-green-900/20 to-transparent flex flex-col justify-between p-8 text-white">
            <NutriVisionLogo compact />
            <div>
              <h1 className="font-display text-3xl font-bold leading-tight text-white">
                Fresh, green nutrition for everyday life.
              </h1>
              <p className="mt-3 text-sm text-white/90 leading-relaxed">
                10,000+ global recipes across 195 countries, image &amp; live camera food scanning, timed workouts, and cycle wellness in 10 languages.
              </p>
              <div className="mt-5 flex items-center gap-3 text-xs text-white/85">
                <span>195 countries</span>
                <span aria-hidden="true">·</span>
                <span>10 languages</span>
                <span aria-hidden="true">·</span>
                <span>Mobile-first</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="lg:col-span-7 p-6 sm:p-9 lg:p-11 flex flex-col justify-center bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <NutriVisionLogo />
            <div className="flex items-center gap-2">
              <select
                aria-label="Choose language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="h-9 rounded-lg border border-green-200 bg-green-50/70 px-2.5 text-xs font-semibold text-green-950 outline-none focus:border-green-600"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.native}</option>
                ))}
              </select>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-green-50 border border-green-200">
                <button
                  type="button"
                  onClick={() => { setMode('register'); setError(null); }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    mode === 'register'
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'text-green-900 hover:bg-green-100'
                  }`}
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(null); }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    mode === 'login' || mode === 'forgot' || mode === 'verify_otp'
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'text-green-900 hover:bg-green-100'
                  }`}
                >
                  Log in
                </button>
              </div>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-green-50/70 border border-green-200 px-3.5 py-2 text-xs">
            <span className="font-medium text-green-900">{todayFormatted}</span>
            <button
              type="button"
              onClick={() => { setMode('forgot'); setError(null); }}
              className="font-bold text-green-700 hover:text-green-900 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Forgot password?
            </button>
          </div>

          {error && (
            <div role="alert" className="mb-4 rounded-xl bg-rose-50 text-rose-800 border border-rose-200 px-4 py-3 text-sm font-medium">
              {error}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-green-950">Sign in to your plan</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Track meals, BMI, steps, workouts, and cycle insights in one place.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="login-email">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 rounded-xl border border-green-200 bg-green-50/50 px-3.5 text-sm focus:bg-white focus:border-green-600 outline-none"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700" htmlFor="login-password">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(null); }}
                    className="text-xs font-semibold text-green-700 hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full h-11 rounded-xl border border-green-200 bg-green-50/50 pl-3.5 pr-11 text-sm focus:bg-white focus:border-green-600 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-green-800 cursor-pointer"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Checking…' : 'Open NutriVision'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-xs text-slate-600 text-center pt-1">
                New to NutriVision?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('register'); setError(null); }}
                  className="font-semibold text-green-700 hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </p>

              {Object.keys(users).length > 0 && (
                <p className="text-xs text-slate-500 text-center pt-1">
                  Accounts are stored safely on this device with hashed passwords and in-memory fallback.
                </p>
              )}
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <h2 className="font-display text-2xl font-bold text-green-950">Create your account</h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Register to personalise your BMI, daily calorie target, meal library, and food scanner.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reg-name">Full name</label>
                  <input id="reg-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ananya Rao" className="w-full h-11 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm focus:bg-white focus:border-green-600 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reg-email">Email</label>
                  <input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ananya@example.com" className="w-full h-11 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm focus:bg-white focus:border-green-600 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reg-pw">Password (min 6 characters)</label>
                <div className="relative">
                  <input id="reg-pw" type={showPw ? 'text' : 'password'} required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a strong password" className="w-full h-11 rounded-xl border border-green-200 bg-green-50/50 pl-3 pr-11 text-sm focus:bg-white focus:border-green-600 outline-none" />
                  <button type="button" onClick={() => setShowPw((v) => !v)} aria-label="Toggle password visibility" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-green-800 cursor-pointer">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reg-gender">Gender</label>
                  <select id="reg-gender" value={gender} onChange={(e) => setGender(e.target.value as Gender)} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-2.5 text-sm focus:bg-white focus:border-green-600 outline-none">
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reg-age">Age</label>
                  <input id="reg-age" type="number" min={12} max={100} value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-2.5 text-sm tabular-nums focus:bg-white focus:border-green-600 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reg-wt">Weight (kg)</label>
                  <input id="reg-wt" type="number" min={25} max={250} value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-2.5 text-sm tabular-nums focus:bg-white focus:border-green-600 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reg-ht">Height (cm)</label>
                  <input id="reg-ht" type="number" min={100} max={240} value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-2.5 text-sm tabular-nums focus:bg-white focus:border-green-600 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reg-goal">Goal</label>
                  <select id="reg-goal" value={goal} onChange={(e) => setGoal(e.target.value as Goal)} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-2.5 text-sm focus:bg-white focus:border-green-600 outline-none">
                    <option value="weight_loss">Weight loss</option>
                    <option value="weight_gain">Weight gain</option>
                    <option value="maintain">Maintain</option>
                    <option value="diabetes">Diabetes</option>
                    <option value="pregnancy">Pregnancy</option>
                    <option value="post_pregnancy">Post-pregnancy</option>
                    <option value="skin_glow">Skin glow</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reg-act">Activity</label>
                  <select id="reg-act" value={activityLevel} onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-2.5 text-sm focus:bg-white focus:border-green-600 outline-none">
                    <option value="sedentary">Sedentary</option>
                    <option value="light">Light</option>
                    <option value="moderate">Moderate</option>
                    <option value="active">Active</option>
                    <option value="athlete">Athlete</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reg-lang">Language</label>
                  <select id="reg-lang" value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-2.5 text-sm focus:bg-white focus:border-green-600 outline-none">
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>{l.label} ({l.native})</option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Creating account…' : 'Create account & start'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-xs text-slate-600 text-center">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(null); }}
                  className="font-semibold text-green-700 hover:underline cursor-pointer"
                >
                  Log in
                </button>
                <span className="mx-2 text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(null); }}
                  className="font-semibold text-green-700 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-green-600 shrink-0" />
                Passwords are hashed with SHA-256 (with safe fallback when crypto.subtle is unavailable).
              </p>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-green-950">Reset with 6-digit OTP</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Enter your registered email. In this browser preview (no email keys set), demo mode shows the 6-digit OTP directly on screen.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="fp-email">Registered email</label>
                <input
                  id="fp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 rounded-xl border border-green-200 bg-green-50/50 px-3.5 text-sm focus:bg-white outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                Send 6-digit OTP
              </button>
              <button
                type="button"
                onClick={() => { setMode('login'); setError(null); }}
                className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-green-900 cursor-pointer"
              >
                Back to login
              </button>
            </form>
          )}

          {mode === 'verify_otp' && pendingOtp && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-green-950">Enter your 6-digit OTP</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Valid for ~{remainingMin} min · {pendingOtp.attemptsLeft} attempts left.
                </p>
              </div>
              <div className="rounded-2xl bg-green-50 border border-green-200 p-4 flex items-center gap-3">
                <MailCheck className="w-5 h-5 text-green-700 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-green-950">Demo mode OTP (EmailJS/SMTP not configured)</p>
                  <p className="font-mono text-xl font-bold tracking-[0.25em] text-green-700 mt-0.5 tabular-nums">
                    {pendingOtp.code}
                  </p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="otp-code">6-digit code</label>
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full h-12 rounded-xl border border-green-200 bg-green-50/50 px-4 font-mono text-lg tracking-[0.3em] text-center focus:bg-white outline-none tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm cursor-pointer"
              >
                Verify & open app
              </button>
              <button
                type="button"
                onClick={() => { setPendingOtp(null); setMode('forgot'); setError(null); }}
                className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Request a new OTP
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
