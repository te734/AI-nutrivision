import React, { useMemo } from 'react';
import { CalendarHeart, ExternalLink, ShieldAlert, ShoppingBasket, Youtube } from 'lucide-react';
import type { CycleLogState, UserProfile } from './types';
import { SafeImage } from './BrandAssets';
import { WorkoutTimerCard } from './GymView';
import type { TranslationBundle } from '../data/translations';
import {
  CYCLE_CONDITIONS,
  MOOD_SUGGESTIONS,
  SPECIAL_DIET_PLANS,
} from '../data/womensHealth';
import { FACE_YOGA_ROUTINES, type WorkoutItem } from '../data/workouts';
import { blinkitUrl, swiggyUrl, ytSearchUrl, zomatoUrl } from '../utils/storage';

interface CycleViewProps {
  user: UserProfile;
  t: TranslationBundle;
  cycle: CycleLogState;
  onUpdateCycle: (patch: Partial<CycleLogState>) => void;
  onLogWorkout: (entry: { title: string; group: WorkoutItem['group']; minutes: number; caloriesBurned: number }) => void;
  onNotify: (msg: string) => void;
}

const CYCLE_IMG = '/src/assets/images/womens_cycle_wellness_1797940626342.jpg';
const FACE_YOGA_IMG = '/src/assets/images/skin_glow_face_yoga_1797940627071.jpg';

export const CycleView: React.FC<CycleViewProps> = ({
  user,
  t,
  cycle,
  onUpdateCycle,
  onLogWorkout,
  onNotify,
}) => {
  const nextPeriodInfo = useMemo(() => {
    if (!cycle.lastPeriodDate) return { nextDate: '—', daysUntil: null, cycleDay: null };
    const start = new Date(`${cycle.lastPeriodDate}T00:00:00`);
    const next = new Date(start);
    next.setDate(next.getDate() + Math.max(20, Math.min(45, cycle.cycleLength || 28)));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysUntil = Math.round((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    const cycleDay = Math.max(1, Math.round((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
    return {
      nextDate: next.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      daysUntil,
      cycleDay,
    };
  }, [cycle.lastPeriodDate, cycle.cycleLength]);

  const activeMood = MOOD_SUGGESTIONS.find((m) => m.id === cycle.mood) ?? MOOD_SUGGESTIONS[0];
  const activeCondition = CYCLE_CONDITIONS.find((c) => c.id === cycle.condition) ?? CYCLE_CONDITIONS[0];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="relative rounded-3xl overflow-hidden shadow-sm bg-gradient-to-r from-green-100 via-emerald-50 to-white border border-green-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-green-700">Cycle care · Craving swaps · Face yoga · Post-pregnancy</p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1 text-green-950">
                Women’s cycle &amp; skin glow
              </h1>
              <p className="text-sm text-slate-700 mt-2">
                {nextPeriodInfo.daysUntil !== null
                  ? `Next estimated period: ${nextPeriodInfo.nextDate} (${nextPeriodInfo.daysUntil >= 0 ? `in ${nextPeriodInfo.daysUntil} days` : `${Math.abs(nextPeriodInfo.daysUntil)} days overdue`}) · Day ${nextPeriodInfo.cycleDay}`
                  : 'Enter your last period date below to estimate your next cycle.'}
              </p>
            </div>
            <a
              href={blinkitUrl('beetroot pomegranate spinach almonds fruits vegetables')}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-600 text-white text-xs font-bold hover:bg-green-700 transition-colors"
            >
              <ShoppingBasket className="w-4 h-4" />
              {t.buyProduce}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="lg:col-span-5 relative min-h-[160px]">
            <SafeImage
              src={CYCLE_IMG}
              alt="Hibiscus herbal tea, raspberries, dark chocolate, almonds, figs and pumpkin seeds"
              className="w-full h-full object-cover"
              fallbackGradient="from-green-200 to-emerald-100"
            />
          </div>
        </div>
      </section>

      {/* Period Dates & Mood Tracker */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <CalendarHeart className="w-5 h-5 text-green-600" />
            <h2 className="font-display text-lg font-bold text-green-950">Cycle dates</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="last-period">
                Last period start date
              </label>
              <input
                id="last-period"
                type="date"
                value={cycle.lastPeriodDate}
                onChange={(e) => onUpdateCycle({ lastPeriodDate: e.target.value })}
                className="w-full h-11 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="cycle-len">
                Average cycle length (days)
              </label>
              <input
                id="cycle-len"
                type="number"
                min={20}
                max={45}
                value={cycle.cycleLength}
                onChange={(e) => onUpdateCycle({ cycleLength: Number(e.target.value) })}
                className="w-full h-11 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono tabular-nums"
              />
            </div>
            <div className="rounded-2xl bg-green-50 border border-green-200 p-4 text-sm">
              <p className="text-xs font-semibold text-green-800">Estimated next period</p>
              <p className="font-display text-xl font-bold text-green-950 mt-0.5">{nextPeriodInfo.nextDate}</p>
            </div>
          </div>
        </div>

        {/* Mood & Craving Food Suggestions */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-green-950">Mood &amp; craving swaps</h2>
            <p className="text-xs text-slate-600">Pick how you feel today — including healthy spicy &amp; sweet craving recommendations.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {MOOD_SUGGESTIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onUpdateCycle({ mood: m.id })}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  cycle.mood === m.id
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'bg-green-50 border border-green-100 text-green-900 hover:bg-green-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="rounded-2xl bg-green-50/80 p-4 space-y-2.5 border border-green-200">
            <p className="font-display font-bold text-sm text-green-950">{activeMood.label}</p>
            <p className="text-xs text-slate-700">{activeMood.summary}</p>
            <ul className="list-disc pl-4 text-sm text-slate-800 space-y-1">
              {activeMood.swaps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
              <a href={ytSearchUrl(`${activeMood.recipeQuery} healthy recipe`)} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-green-600 text-white inline-flex items-center gap-1 hover:bg-green-700">
                <Youtube className="w-3.5 h-3.5" /> Recipe video
              </a>
              <a href={swiggyUrl(activeMood.recipeQuery)} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-white border border-green-200 text-green-900 inline-flex items-center gap-1 hover:bg-green-50">
                Swiggy <ExternalLink className="w-3 h-3" />
              </a>
              <a href={zomatoUrl(activeMood.recipeQuery)} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-white border border-green-200 text-green-900 inline-flex items-center gap-1 hover:bg-green-50">
                Zomato <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Condition Selector (9 options) */}
      <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-green-950">Cycle &amp; hormone condition guide</h2>
            <p className="text-xs text-slate-600">Select a condition for gentle diet, exercise, links, and when to see a doctor.</p>
          </div>
          <select
            aria-label="Select condition"
            value={cycle.condition}
            onChange={(e) => onUpdateCycle({ condition: e.target.value as CycleLogState['condition'] })}
            className="h-11 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-medium"
          >
            {CYCLE_CONDITIONS.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>

        {activeCondition.friendlyNote && (
          <div className="rounded-2xl bg-green-50 border border-green-200 p-4 text-sm text-green-950 font-medium">
            {activeCondition.friendlyNote}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-green-50/60 border border-green-100 p-4 space-y-2">
            <h3 className="font-display text-sm font-bold text-green-900">Diet tips</h3>
            <ul className="list-disc pl-4 text-sm text-slate-700 space-y-1.5">
              {activeCondition.dietTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-green-50/60 border border-green-100 p-4 space-y-2">
            <h3 className="font-display text-sm font-bold text-green-900">Exercise tips</h3>
            <ul className="list-disc pl-4 text-sm text-slate-700 space-y-1.5">
              {activeCondition.exerciseTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 pt-2 text-xs font-semibold">
              <a href={ytSearchUrl(activeCondition.youtubeQuery)} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-green-600 text-white inline-flex items-center gap-1 hover:bg-green-700">
                <Youtube className="w-3.5 h-3.5" /> Guided video
              </a>
              <a href={swiggyUrl(activeCondition.foodQueries[0])} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-white border border-green-200 text-green-900 inline-flex items-center gap-1">
                Swiggy
              </a>
              <a href={zomatoUrl(activeCondition.foodQueries[0])} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-white border border-green-200 text-green-900 inline-flex items-center gap-1">
                Zomato
              </a>
              <a href={blinkitUrl('fresh greens berries seeds vegetables')} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-green-700 text-white inline-flex items-center gap-1">
                Blinkit produce
              </a>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-950">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span><strong>When to see a doctor:</strong> {activeCondition.safetyNote}</span>
        </div>
      </section>

      {/* Face Yoga for Glowing Skin & Circulation */}
      <section className="space-y-4">
        <div className="rounded-3xl bg-white border border-green-200 overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[200px]">
            <SafeImage
              src={FACE_YOGA_IMG}
              alt="Green jade facial roller, cucumber slices, orange halves and berry infused water"
              className="w-full h-full object-cover"
              fallbackGradient="from-green-200 to-emerald-100"
            />
          </div>
          <div className="lg:col-span-7 p-6 flex flex-col justify-center space-y-3">
            <h2 className="font-display text-xl font-bold text-green-950">Face yoga &amp; skin-glow recipes</h2>
            <p className="text-sm text-slate-600">
              Gentle 3–4 minute facial movements encourage circulation and lymphatic comfort — pair with antioxidant-rich hydration.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SPECIAL_DIET_PLANS.skinGlow.map((r) => (
                <div key={r.title} className="rounded-xl bg-green-50 border border-green-100 p-3">
                  <p className="font-display font-bold text-xs text-green-950">{r.title}</p>
                  <p className="text-[11px] text-slate-700 mt-0.5">{r.benefit}</p>
                  <a href={ytSearchUrl(r.query)} target="_blank" rel="noopener noreferrer" className="text-[11px] font-semibold text-green-800 hover:underline mt-1 inline-block">
                    Watch recipe →
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {FACE_YOGA_ROUTINES.map((fy) => (
            <WorkoutTimerCard
              key={fy.id}
              item={fy}
              weightKg={user.weightKg}
              onComplete={(item, secs) => {
                const mins = Math.max(1, Math.round(secs / 60));
                const burned = Math.round(item.met * user.weightKg * (secs / 3600));
                onLogWorkout({ title: item.title, group: 'face_yoga', minutes: mins, caloriesBurned: burned });
                onNotify(`Face yoga completed: ${item.title}`);
              }}
            />
          ))}
        </div>
      </section>

      {/* Post-Pregnancy Healthy Recipe Chart */}
      <section className="rounded-3xl bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">Post-pregnancy healthy recipe chart</h2>
          <p className="text-xs text-slate-500">{t.doctorDisclaimer}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-green-200">
                <th className="pb-2 pr-4 font-semibold">Stage</th>
                <th className="pb-2 pr-4 font-semibold">Nutrition focus</th>
                <th className="pb-2 pr-4 font-semibold">Sample recipes</th>
                <th className="pb-2 font-semibold">Hydration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-100 text-xs">
              {SPECIAL_DIET_PLANS.postPregnancy.map((row) => (
                <tr key={row.stage} className="align-top">
                  <td className="py-3 pr-4 font-display font-bold text-green-950 whitespace-nowrap">{row.stage}</td>
                  <td className="py-3 pr-4 text-slate-700 max-w-xs">{row.focus}</td>
                  <td className="py-3 pr-4 text-slate-800">{row.meals.join(' · ')}</td>
                  <td className="py-3 text-green-800 font-medium">{row.hydration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
