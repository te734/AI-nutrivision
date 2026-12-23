import React, { useMemo, useState } from 'react';
import { CalendarDays, ExternalLink, Info, Plus, Youtube } from 'lucide-react';
import type { MealCategory, UserProfile } from './types';
import type { TranslationBundle } from '../data/translations';
import { calculateCalorieTarget, formatGoalLabel, ytSearchUrl } from '../utils/storage';
import { getAllRecipes } from '../data/recipes';
import { SPECIAL_DIET_PLANS } from '../data/womensHealth';

interface PlanViewProps {
  user: UserProfile;
  t: TranslationBundle;
  onLogMeal: (entry: {
    name: string;
    cuisine: string;
    category: MealCategory;
    grams: number;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  }) => void;
  onNotify: (msg: string) => void;
}

export const PlanView: React.FC<PlanViewProps> = ({ user, t, onLogMeal, onNotify }) => {
  const [horizon, setHorizon] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');
  const [specialTab, setSpecialTab] = useState<'diabetic' | 'pregnancy' | 'post_pregnancy'>('diabetic');

  const targetKcal = calculateCalorieTarget(user);
  const allRecipes = useMemo(() => getAllRecipes(), []);

  const dailySlots = useMemo(() => {
    const pick = (cat: MealCategory, slotRatio: number, label: string) => {
      const candidates = allRecipes.filter(
        (r) =>
          r.category === cat &&
          r.goals.includes(user.goal) &&
          !r.allergens.some((a) => user.allergies.includes(a))
      );
      const chosen = candidates[0] ?? allRecipes.find((r) => r.category === cat)!;
      return { label, target: Math.round(targetKcal * slotRatio), recipe: chosen };
    };
    return [
      pick('breakfast', 0.25, 'Breakfast'),
      pick('lunch', 0.35, 'Lunch'),
      pick('snack', 0.15, 'Evening snack'),
      pick('dinner', 0.25, 'Light dinner'),
    ];
  }, [allRecipes, user.goal, user.allergies, targetKcal]);

  const weeklySchedule = [
    { day: 'Monday', focus: 'High-protein start & brisk walk', kcal: targetKcal },
    { day: 'Tuesday', focus: 'South Indian millet & greens focus', kcal: targetKcal - 40 },
    { day: 'Wednesday', focus: 'Lean strength recovery & hydration', kcal: targetKcal + 40 },
    { day: 'Thursday', focus: 'Low-GI soups, salads & fibre', kcal: targetKcal - 50 },
    { day: 'Friday', focus: 'Global bowl (Korean / Italian)', kcal: targetKcal },
    { day: 'Saturday', focus: 'Active dance / Zumba + hearty lunch', kcal: targetKcal + 80 },
    { day: 'Sunday', focus: 'Batch meal-prep & calm stretching', kcal: targetKcal - 30 },
  ];

  const monthlyMilestones = [
    { period: 'Week 1', focus: 'Build consistent meal timings & hit 2.5 L daily water', kcalTarget: targetKcal },
    { period: 'Week 2', focus: 'Swap refined evening snacks for roasted chana, fruit, or sprouts', kcalTarget: targetKcal },
    { period: 'Week 3', focus: 'Add 20–30 min timed movement 4 days this week', kcalTarget: targetKcal },
    { period: 'Week 4', focus: 'Review weight/BMI trend, favourite recipes & sleep rhythm', kcalTarget: targetKcal },
  ];

  const yearlyMilestones = [
    { period: 'Quarter 1', focus: 'Establish sustainable habits, baseline BMI & daily step rhythm', kcalTarget: `${targetKcal} kcal/day` },
    { period: 'Quarter 2', focus: 'Seasonal produce rotation & progressive strength / stamina', kcalTarget: 'Re-check BMI & target' },
    { period: 'Quarter 3', focus: 'Refine protein/fibre balance & stress recovery routines', kcalTarget: 'Re-check BMI & target' },
    { period: 'Quarter 4', focus: 'Celebrate consistency, annual lab check-up & fresh goal review', kcalTarget: 'Long-term maintenance' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-r from-green-100 via-emerald-50 to-white border border-green-200 p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold text-green-700">Personalised for {formatGoalLabel(user.goal)}</p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1 text-green-950">
          Your meal plan &amp; calorie roadmap
        </h1>
        <p className="text-sm text-slate-700 mt-2">
          Target: <span className="font-mono font-bold text-green-800 tabular-nums">{targetKcal} kcal/day</span> · Weekly{' '}
          <span className="font-mono font-bold text-green-800 tabular-nums">{(targetKcal * 7).toLocaleString()} kcal</span> · Monthly{' '}
          <span className="font-mono font-bold text-green-800 tabular-nums">{(targetKcal * 30).toLocaleString()} kcal</span>.
        </p>
      </section>

      {/* Doctor disclaimer */}
      <div className="rounded-2xl bg-green-50 border border-green-200 px-4 py-3 flex items-start gap-2.5 text-xs text-green-950">
        <Info className="w-4 h-4 text-green-700 shrink-0 mt-0.5" />
        <span>{t.doctorDisclaimer}</span>
      </div>

      {/* Daily 4-meal blueprint */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">Today’s recommended 4 meals</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {dailySlots.map(({ label, target, recipe }) => (
            <div key={label} className="rounded-2xl bg-white p-4 shadow-sm border border-green-200 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-green-800">{label}</span>
                  <span className="font-mono text-slate-500 tabular-nums">~{target} kcal</span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 mt-1.5 leading-snug">
                  {recipe.baseDish}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{recipe.version} · {recipe.cuisine}</p>
                <p className="font-mono text-xs text-green-800 mt-2 tabular-nums">
                  {recipe.calories} kcal · P {recipe.protein}g · Fib {recipe.fiber}g
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={ytSearchUrl(`${recipe.baseDish} healthy recipe`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3 rounded-xl bg-green-50 border border-green-200 text-green-900 text-xs font-semibold flex items-center gap-1 hover:bg-green-100"
                >
                  <Youtube className="w-3.5 h-3.5 text-rose-600" />
                  Video
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onLogMeal({
                      name: recipe.title,
                      cuisine: recipe.cuisine,
                      category: recipe.category,
                      grams: recipe.servingGrams,
                      calories: recipe.calories,
                      protein: recipe.protein,
                      carbs: recipe.carbs,
                      fat: recipe.fat,
                      fiber: recipe.fiber,
                    });
                    onNotify(`Logged ${recipe.baseDish}`);
                  }}
                  className="flex-1 h-9 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.logMeal}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Weekly / Monthly / Yearly Planner */}
      <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-green-600" />
            <h2 className="font-display text-lg font-bold text-green-950">Long-term roadmap</h2>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-green-50 border border-green-200 rounded-xl">
            {(['weekly', 'monthly', 'yearly'] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizon(h)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  horizon === h
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'text-green-900 hover:bg-green-100'
                }`}
              >
                {t[h]}
              </button>
            ))}
          </div>
        </div>

        {horizon === 'weekly' && (
          <div className="divide-y divide-green-100">
            {weeklySchedule.map((row) => (
              <div key={row.day} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <span className="font-display font-bold text-sm text-green-950">{row.day}</span>
                  <span className="text-sm text-slate-600 sm:ml-3 block sm:inline">{row.focus}</span>
                </div>
                <span className="font-mono text-xs font-semibold text-green-700 tabular-nums shrink-0">
                  {row.kcal} kcal
                </span>
              </div>
            ))}
          </div>
        )}

        {horizon === 'monthly' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {monthlyMilestones.map((m) => (
              <div key={m.period} className="rounded-2xl bg-green-50 border border-green-100 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-green-900">{m.period}</h3>
                  <span className="font-mono text-xs text-green-700 tabular-nums">{m.kcalTarget} kcal/day</span>
                </div>
                <p className="text-sm text-slate-700 mt-1.5">{m.focus}</p>
              </div>
            ))}
          </div>
        )}

        {horizon === 'yearly' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {yearlyMilestones.map((q) => (
              <div key={q.period} className="rounded-2xl bg-green-50 border border-green-100 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-green-900">{q.period}</h3>
                  <span className="font-mono text-xs text-green-700">{q.kcalTarget}</span>
                </div>
                <p className="text-sm text-slate-700 mt-1.5">{q.focus}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Specialised Diets: Diabetic, Pregnancy, Post-Pregnancy */}
      <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-green-950">Specialised care diets</h2>
            <p className="text-xs text-slate-600">Educational guides — always confirm medical diets with your doctor or dietitian.</p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-green-50 border border-green-200 rounded-xl overflow-x-auto no-scrollbar">
            {([
              ['diabetic', 'Diabetic'],
              ['pregnancy', 'Pregnancy'],
              ['post_pregnancy', 'Post-pregnancy'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSpecialTab(key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  specialTab === key
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'text-green-900 hover:bg-green-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {specialTab === 'diabetic' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 space-y-2.5">
              <p className="text-sm text-slate-700">{SPECIAL_DIET_PLANS.diabetic.summary}</p>
              {SPECIAL_DIET_PLANS.diabetic.meals.map((m) => (
                <div key={m.slot} className="rounded-xl bg-green-50 border border-green-100 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-green-800">{m.slot}</p>
                    <p className="text-sm text-slate-800">{m.item}</p>
                  </div>
                  <a
                    href={ytSearchUrl(`${m.item} diabetic friendly recipe`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-green-800 hover:underline whitespace-nowrap"
                  >
                    Recipe video <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
            <div className="lg:col-span-5 rounded-2xl bg-green-50/70 border border-green-100 p-4 space-y-2">
              <h3 className="font-display font-bold text-sm text-green-950">Key daily habits</h3>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-4">
                {SPECIAL_DIET_PLANS.diabetic.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {specialTab === 'pregnancy' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SPECIAL_DIET_PLANS.pregnancy.map((tr) => (
              <div key={tr.stage} className="rounded-2xl bg-green-50/70 p-4 space-y-2.5 border border-green-200">
                <h3 className="font-display font-bold text-sm text-green-950">{tr.stage}</h3>
                <p className="text-xs text-slate-700">{tr.focus}</p>
                <ul className="text-xs text-slate-800 space-y-1.5 list-disc pl-4">
                  {tr.meals.map((meal) => (
                    <li key={meal}>{meal}</li>
                  ))}
                </ul>
                <a
                  href={ytSearchUrl(`${tr.stage} healthy pregnancy recipes`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-green-800 hover:underline pt-1"
                >
                  <Youtube className="w-3.5 h-3.5 text-rose-600" /> Recipe ideas
                </a>
              </div>
            ))}
          </div>
        )}

        {specialTab === 'post_pregnancy' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SPECIAL_DIET_PLANS.postPregnancy.map((stage) => (
              <div key={stage.stage} className="rounded-2xl bg-green-50/70 p-4 space-y-2.5 border border-green-200">
                <h3 className="font-display font-bold text-sm text-green-950">{stage.stage}</h3>
                <p className="text-xs text-slate-700">{stage.focus}</p>
                <ul className="text-xs text-slate-800 space-y-1.5 list-disc pl-4">
                  {stage.meals.map((meal) => (
                    <li key={meal}>{meal}</li>
                  ))}
                </ul>
                <p className="text-[11px] font-medium text-green-800 pt-1">Hydration: {stage.hydration}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
