import React, { useState } from 'react';
import {
  KeyRound,
  LogOut,
  Save,
} from 'lucide-react';
import type { ActivityLevel, Gender, Goal, LanguageCode, UserProfile } from './types';
import type { TranslationBundle } from '../data/translations';
import { LANGUAGES } from '../data/translations';
import { COMMON_ALLERGENS } from '../data/recipes';
import {
  calculateBmi,
  calculateCalorieTarget,
  formatGoalLabel,
  hashPassword,
} from '../utils/storage';

interface ProfileViewProps {
  user: UserProfile;
  t: TranslationBundle;
  forcePasswordBanner: boolean;
  onDismissPasswordBanner: () => void;
  onSaveProfile: (updated: UserProfile) => void;
  onLogout: () => void;
  onNotify: (msg: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  t,
  forcePasswordBanner,
  onDismissPasswordBanner,
  onSaveProfile,
  onLogout,
  onNotify,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile>(user);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  const bmi = calculateBmi(user.weightKg, user.heightCm);
  const targetKcal = calculateCalorieTarget(user);

  const toggleAllergy = (al: string) => {
    setDraft((prev) => ({
      ...prev,
      allergies: prev.allergies.includes(al)
        ? prev.allergies.filter((x) => x !== al)
        : [...prev.allergies, al],
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...draft,
      name: draft.name.trim() || user.name,
      age: Math.max(12, Math.min(100, Number(draft.age) || 24)),
      weightKg: Math.max(25, Math.min(250, Number(draft.weightKg) || 60)),
      heightCm: Math.max(100, Math.min(240, Number(draft.heightCm) || 163)),
    });
    setEditing(false);
    onNotify('Profile updated.');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword.length < 6) {
      setPwMsg('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMsg('Passwords do not match.');
      return;
    }
    const passwordHash = await hashPassword(newPassword);
    onSaveProfile({ ...user, passwordHash });
    setNewPassword('');
    setConfirmPassword('');
    onDismissPasswordBanner();
    onNotify('Password changed securely.');
  };

  return (
    <div className="space-y-6">
      {forcePasswordBanner && (
        <div className="rounded-2xl bg-green-50 border border-green-200 p-4 flex items-center justify-between gap-3 text-sm text-green-950 no-print">
          <span>OTP verified! You can set a new password right below whenever you’re ready.</span>
          <button type="button" onClick={onDismissPasswordBanner} className="text-xs font-bold text-green-700 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Profile Header */}
      <section className="rounded-3xl bg-gradient-to-r from-green-100 via-emerald-50 to-white border border-green-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs text-green-700 font-medium">{user.email}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-0.5 text-green-950">{user.name}</h1>
          <p className="text-sm text-slate-700 mt-1 tabular-nums">
            BMI {bmi.bmi} ({bmi.category}) · {targetKcal} kcal/day · {formatGoalLabel(user.goal)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => { setDraft(user); setEditing((e) => !e); }}
            className="px-4 py-2.5 rounded-xl bg-green-600 text-white text-xs font-bold hover:bg-green-700 cursor-pointer"
          >
            {editing ? 'Cancel edit' : t.editProfile}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2.5 rounded-xl bg-white border border-green-200 text-green-900 text-xs font-semibold flex items-center gap-1.5 hover:bg-green-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.signOut}
          </button>
        </div>
      </section>

      {/* Details or Edit Form */}
      <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm no-print">
        {!editing ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 text-sm">
            <div><p className="text-xs text-slate-500">Gender</p><p className="font-semibold capitalize mt-0.5">{user.gender}</p></div>
            <div><p className="text-xs text-slate-500">Age</p><p className="font-mono font-semibold mt-0.5 tabular-nums">{user.age} yrs</p></div>
            <div><p className="text-xs text-slate-500">Weight</p><p className="font-mono font-semibold mt-0.5 tabular-nums">{user.weightKg} kg</p></div>
            <div><p className="text-xs text-slate-500">Height</p><p className="font-mono font-semibold mt-0.5 tabular-nums">{user.heightCm} cm</p></div>
            <div><p className="text-xs text-slate-500">Goal</p><p className="font-semibold mt-0.5">{formatGoalLabel(user.goal)}</p></div>
            <div><p className="text-xs text-slate-500">Activity</p><p className="font-semibold capitalize mt-0.5">{user.activityLevel}</p></div>
            <div><p className="text-xs text-slate-500">Language</p><p className="font-semibold mt-0.5">{LANGUAGES.find((l) => l.code === user.language)?.label}</p></div>
            <div><p className="text-xs text-slate-500">Allergies</p><p className="font-semibold mt-0.5">{user.allergies.length ? user.allergies.join(', ') : 'None'}</p></div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <h2 className="font-display text-lg font-bold text-green-950">Edit all profile details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full name</label>
                <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                <select value={draft.gender} onChange={(e) => setDraft({ ...draft, gender: e.target.value as Gender })} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm">
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                <input type="number" min={12} max={100} value={draft.age} onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) })} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Weight (kg)</label>
                <input type="number" min={25} max={250} value={draft.weightKg} onChange={(e) => setDraft({ ...draft, weightKg: Number(e.target.value) })} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Height (cm)</label>
                <input type="number" min={100} max={240} value={draft.heightCm} onChange={(e) => setDraft({ ...draft, heightCm: Number(e.target.value) })} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Goal</label>
                <select value={draft.goal} onChange={(e) => setDraft({ ...draft, goal: e.target.value as Goal })} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm">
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Activity</label>
                <select value={draft.activityLevel} onChange={(e) => setDraft({ ...draft, activityLevel: e.target.value as ActivityLevel })} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm">
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Light</option>
                  <option value="moderate">Moderate</option>
                  <option value="active">Active</option>
                  <option value="athlete">Athlete</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Language</label>
                <select value={draft.language} onChange={(e) => setDraft({ ...draft, language: e.target.value as LanguageCode })} className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm">
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>{l.label} ({l.native})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Custom daily kcal (optional)</label>
                <input
                  type="number"
                  min={1000}
                  max={6000}
                  value={draft.customCalorieTarget ?? ''}
                  onChange={(e) => {
                    const v = e.target.value.trim();
                    setDraft({ ...draft, customCalorieTarget: v ? Number(v) : undefined });
                  }}
                  placeholder="Auto from BMI & goal"
                  className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono tabular-nums"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">Allergies (auto-hidden in Foods)</p>
              <div className="flex flex-wrap gap-2">
                {COMMON_ALLERGENS.map((al) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() => toggleAllergy(al)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      draft.allergies.includes(al)
                        ? 'bg-rose-600 text-white'
                        : 'bg-green-50 border border-green-200 text-green-900 hover:bg-green-100'
                    }`}
                  >
                    {al}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
              <Save className="w-4 h-4" />
              Save changes
            </button>
          </form>
        )}
      </section>

      {/* Change Password */}
      <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm no-print">
        <div className="flex items-center gap-2 mb-3">
          <KeyRound className="w-4 h-4 text-green-700" />
          <h2 className="font-display text-lg font-bold text-green-950">Change password</h2>
        </div>
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="new-pw">New password</label>
            <input id="new-pw" type="password" minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimum 6 characters" className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="cfm-pw">Confirm password</label>
            <input id="cfm-pw" type="password" minLength={6} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat password" className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm" />
          </div>
          <button type="submit" className="h-10 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold cursor-pointer">
            Update password
          </button>
        </form>
        {pwMsg && <p className="text-xs text-rose-700 mt-2 font-medium">{pwMsg}</p>}
      </section>
    </div>
  );
};
