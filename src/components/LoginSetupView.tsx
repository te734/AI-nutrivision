import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Camera,
  Dumbbell,
  Flame,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import type { ActivityLevel, Gender, Goal, NavTab, UserProfile } from './types';
import { NutriVisionLogo } from './BrandAssets';
import { COMMON_ALLERGENS, PRIMARY_CUISINES } from '../data/recipes';
import {
  calculateBmi,
  calculateRecommendedCalorieTarget,
  formatGoalLabel,
} from '../utils/storage';

interface LoginSetupViewProps {
  user: UserProfile;
  onComplete: (updated: UserProfile, targetTab: NavTab) => void;
  onSkip: () => void;
}

export const LoginSetupView: React.FC<LoginSetupViewProps> = ({
  user,
  onComplete,
  onSkip,
}) => {
  const [gender, setGender] = useState<Gender>(user.gender);
  const [age, setAge] = useState<number>(user.age);
  const [weightKg, setWeightKg] = useState<number>(user.weightKg);
  const [heightCm, setHeightCm] = useState<number>(user.heightCm);
  const [goal, setGoal] = useState<Goal>(user.goal);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(user.activityLevel);
  const [customCalorieStr, setCustomCalorieStr] = useState<string>(
    user.customCalorieTarget ? String(user.customCalorieTarget) : ''
  );
  const [preferredCuisine, setPreferredCuisine] = useState<string>(
    user.preferredCuisine || 'All'
  );
  const [allergies, setAllergies] = useState<string[]>(user.allergies || []);

  const safeAge = Math.max(12, Math.min(100, Number(age) || 24));
  const safeWeight = Math.max(25, Math.min(250, Number(weightKg) || 60));
  const safeHeight = Math.max(100, Math.min(240, Number(heightCm) || 163));

  const bmiInfo = useMemo(
    () => calculateBmi(safeWeight, safeHeight),
    [safeWeight, safeHeight]
  );

  const recommendedKcal = useMemo(
    () =>
      calculateRecommendedCalorieTarget({
        gender,
        age: safeAge,
        weightKg: safeWeight,
        heightCm: safeHeight,
        activityLevel,
        goal,
      }),
    [gender, safeAge, safeWeight, safeHeight, activityLevel, goal]
  );

  const effectiveKcal = useMemo(() => {
    const parsed = Number(customCalorieStr);
    if (customCalorieStr.trim() && Number.isFinite(parsed) && parsed >= 1000 && parsed <= 6000) {
      return Math.round(parsed);
    }
    return recommendedKcal;
  }, [customCalorieStr, recommendedKcal]);

  const toggleAllergy = (al: string) => {
    setAllergies((prev) =>
      prev.includes(al) ? prev.filter((item) => item !== al) : [...prev, al]
    );
  };

  const buildUpdatedProfile = (): UserProfile => {
    const parsed = Number(customCalorieStr);
    const hasCustom =
      customCalorieStr.trim().length > 0 &&
      Number.isFinite(parsed) &&
      parsed >= 1000 &&
      parsed <= 6000;
    return {
      ...user,
      gender,
      age: safeAge,
      weightKg: safeWeight,
      heightCm: safeHeight,
      goal,
      activityLevel,
      customCalorieTarget: hasCustom ? Math.round(parsed) : undefined,
      preferredCuisine,
      allergies,
    };
  };

  const healthyMinKg = Math.round(18.5 * (safeHeight / 100) ** 2);
  const healthyMaxKg = Math.round(24.9 * (safeHeight / 100) ** 2);

  return (
    <div className="min-h-screen bg-[#F3FBF5] px-4 py-6 sm:px-6 lg:px-10 flex items-start justify-center">
      <div className="w-full max-w-5xl space-y-6">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <NutriVisionLogo />
          <button
            type="button"
            onClick={onSkip}
            className="text-xs font-semibold text-green-800 hover:text-green-950 hover:underline cursor-pointer"
          >
            Skip straight to dashboard →
          </button>
        </header>

        {/* Intro banner */}
        <section className="rounded-3xl bg-gradient-to-r from-green-100 via-emerald-50 to-white border border-green-200 p-6 sm:p-8 shadow-sm">
          <p className="text-xs font-semibold text-green-700 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Quick post-login setup for {user.name}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-green-950 mt-1">
            Personalise your BMI, daily calorie target, meal library &amp; food scanner
          </h1>
          <p className="text-sm text-slate-700 mt-2 max-w-2xl">
            Confirm your body details below so every meal macro, gym recipe, and AI plate scan matches your exact daily target. You can launch straight into any tool at the bottom.
          </p>
        </section>

        {/* 4 Interactive Setup Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Card 1: BMI */}
          <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-green-700" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-green-950">1. Check your BMI</h2>
                    <p className="text-xs text-slate-500">Body mass index from height &amp; weight</p>
                  </div>
                </div>
                <span className={`text-xs font-bold ${bmiInfo.colorClass}`}>
                  {bmiInfo.category}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1" htmlFor="setup-wt">
                    Weight (kg)
                  </label>
                  <input
                    id="setup-wt"
                    type="number"
                    min={25}
                    max={250}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono font-semibold tabular-nums outline-none focus:bg-white focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1" htmlFor="setup-ht">
                    Height (cm)
                  </label>
                  <input
                    id="setup-ht"
                    type="number"
                    min={100}
                    max={240}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono font-semibold tabular-nums outline-none focus:bg-white focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1" htmlFor="setup-age">
                    Age
                  </label>
                  <input
                    id="setup-age"
                    type="number"
                    min={12}
                    max={100}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono font-semibold tabular-nums outline-none focus:bg-white focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1" htmlFor="setup-gender">
                    Gender
                  </label>
                  <select
                    id="setup-gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Gender)}
                    className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-2 text-sm font-medium outline-none focus:bg-white focus:border-green-600"
                  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-green-50 border border-green-100 p-4 space-y-2.5">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-3xl font-extrabold text-green-950 tabular-nums">
                  {bmiInfo.bmi}
                </span>
                <span className="text-xs text-slate-600 tabular-nums">
                  Healthy range: <strong>{healthyMinKg}–{healthyMaxKg} kg</strong>
                </span>
              </div>
              <div className="grid grid-cols-4 h-2 rounded-full overflow-hidden gap-0.5">
                <div className="bg-sky-300" />
                <div className="bg-green-500" />
                <div className="bg-amber-300" />
                <div className="bg-rose-400" />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500 tabular-nums">
                <span>&lt;18.5</span>
                <span>18.5–24.9</span>
                <span>25–29.9</span>
                <span>30+</span>
              </div>
            </div>
          </section>

          {/* Card 2: Daily Calorie Target */}
          <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-green-950">2. Daily calorie target</h2>
                  <p className="text-xs text-slate-500">Pick your goal &amp; activity or set a custom kcal target</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1" htmlFor="setup-goal">
                    Health goal
                  </label>
                  <select
                    id="setup-goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value as Goal)}
                    className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-medium outline-none focus:bg-white focus:border-green-600"
                  >
                    <option value="weight_loss">Weight loss</option>
                    <option value="weight_gain">Weight gain / Muscle bulk</option>
                    <option value="maintain">Maintain weight</option>
                    <option value="diabetes">Diabetes care</option>
                    <option value="pregnancy">Pregnancy</option>
                    <option value="post_pregnancy">Post-pregnancy</option>
                    <option value="skin_glow">Skin glow</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1" htmlFor="setup-act">
                    Activity level
                  </label>
                  <select
                    id="setup-act"
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                    className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-medium outline-none focus:bg-white focus:border-green-600"
                  >
                    <option value="sedentary">Sedentary (desk job)</option>
                    <option value="light">Light (1–3 workouts/wk)</option>
                    <option value="moderate">Moderate (3–5 workouts/wk)</option>
                    <option value="active">Active (daily gym / sports)</option>
                    <option value="athlete">Athlete (intense training)</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-600" htmlFor="setup-kcal">
                    Custom target (optional, kcal/day)
                  </label>
                  {customCalorieStr && (
                    <button
                      type="button"
                      onClick={() => setCustomCalorieStr('')}
                      className="text-[11px] font-semibold text-green-700 hover:underline cursor-pointer"
                    >
                      Use recommended ({recommendedKcal})
                    </button>
                  )}
                </div>
                <input
                  id="setup-kcal"
                  type="number"
                  min={1000}
                  max={6000}
                  value={customCalorieStr}
                  onChange={(e) => setCustomCalorieStr(e.target.value)}
                  placeholder={`Auto recommended: ${recommendedKcal} kcal`}
                  className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono tabular-nums outline-none focus:bg-white focus:border-green-600"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-green-600 text-white p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium text-green-100">
                  {formatGoalLabel(goal)} target
                </p>
                <p className="font-mono text-3xl font-extrabold tabular-nums leading-tight">
                  {effectiveKcal} <span className="text-sm font-semibold text-green-100">kcal/day</span>
                </p>
              </div>
              <div className="text-right text-[11px] text-green-100 space-y-0.5 tabular-nums">
                <p>~{Math.round((effectiveKcal * 0.25) / 4)}g protein</p>
                <p>~{Math.round((effectiveKcal * 0.45) / 4)}g carbs</p>
                <p>~{Math.round((effectiveKcal * 0.3) / 9)}g fat</p>
              </div>
            </div>
          </section>

          {/* Card 3: Meal Library */}
          <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <UtensilsCrossed className="w-5 h-5 text-green-700" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-green-950">3. Meal library</h2>
                  <p className="text-xs text-slate-500">Choose your default cuisine &amp; allergies to filter 10,000+ recipes</p>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-600 mb-1.5">Preferred cuisine</p>
                <div className="flex flex-wrap gap-1.5">
                  {PRIMARY_CUISINES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setPreferredCuisine(c)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        preferredCuisine === c
                          ? 'bg-green-600 text-white shadow-sm'
                          : 'bg-green-50 border border-green-200 text-green-900 hover:bg-green-100'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-600 mb-1.5">Allergies to hide (optional)</p>
                <div className="flex flex-wrap gap-1.5">
                  {COMMON_ALLERGENS.map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => toggleAllergy(al)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                        allergies.includes(al)
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {al}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onComplete(buildUpdatedProfile(), 'foods')}
                className="h-10 rounded-xl bg-green-50 hover:bg-green-100 border border-green-200 text-green-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UtensilsCrossed className="w-3.5 h-3.5 text-green-700" />
                Open meal library
              </button>
              <button
                type="button"
                onClick={() => onComplete(buildUpdatedProfile(), 'gym')}
                className="h-10 rounded-xl bg-green-50 hover:bg-green-100 border border-green-200 text-green-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Dumbbell className="w-3.5 h-3.5 text-green-700" />
                Gym recipes &amp; motivation
              </button>
            </div>
          </section>

          {/* Card 4: Food Scanner */}
          <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <Camera className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-green-950">4. AI plate food scanner</h2>
                  <p className="text-xs text-slate-500">Upload a photo or snap with your camera for instant macros</p>
                </div>
              </div>

              <div className="rounded-2xl bg-green-50/70 border border-green-200 border-dashed p-5 space-y-2">
                <p className="text-sm font-bold text-green-950">
                  See exact calories, protein, carbs &amp; fat on your plate
                </p>
                <ul className="text-xs text-slate-700 space-y-1 list-disc pl-4">
                  <li>AI detects every individual food item on the plate</li>
                  <li>Calculates item-by-item and total calories, protein, fat, carbs &amp; fibre</li>
                  <li>Flags junk food with healthier homemade swaps &amp; YouTube recipe links</li>
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onComplete(buildUpdatedProfile(), 'scan')}
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              Open food scanner now
            </button>
          </section>
        </div>

        {/* Save & Go to Dashboard */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-white border border-green-200 p-4 shadow-sm">
          <p className="text-xs text-slate-600">
            Summary: <strong className="text-green-950">BMI {bmiInfo.bmi}</strong> ({bmiInfo.category}) ·{' '}
            <strong className="text-green-950">{effectiveKcal} kcal/day</strong> ·{' '}
            <strong className="text-green-950">{preferredCuisine}</strong> meals
          </p>
          <button
            type="button"
            onClick={() => onComplete(buildUpdatedProfile(), 'home')}
            className="w-full sm:w-auto px-6 h-11 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            Save &amp; open dashboard
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
