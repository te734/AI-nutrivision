import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Dumbbell,
  ExternalLink,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShoppingBasket,
  Timer,
  UtensilsCrossed,
  Youtube,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DailyProgress, MealCategory, UserProfile, WorkoutLogEntry } from './types';
import { SafeImage } from './BrandAssets';
import type { TranslationBundle } from '../data/translations';
import {
  BELLY_DANCE_ROUTINES,
  BELLY_EXERCISES,
  EQUIPMENT_GUIDE,
  GYM_WORKOUTS,
  ZUMBA_STEPS,
  type EquipmentType,
  type WorkoutItem,
} from '../data/workouts';
import {
  GYM_MOTIVATION_VIDEOS,
  GYM_RECIPES,
  GYM_RECIPE_PHASES,
  MOTIVATION_CATEGORIES,
  type GymRecipePhase,
  type MotivationCategory,
} from '../data/gymFuel';
import { blinkitUrl, getTodayKey, playTimerBeep, ytSearchUrl } from '../utils/storage';

interface GymViewProps {
  user: UserProfile;
  t: TranslationBundle;
  workoutLogs: WorkoutLogEntry[];
  dailyHistory: Record<string, DailyProgress>;
  onLogWorkout: (entry: { title: string; group: WorkoutItem['group']; minutes: number; caloriesBurned: number }) => void;
  onLogMeal?: (entry: {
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

const STUDIO_IMG = '/src/assets/images/workout_studio_card_1797940626066.jpg';

export function WorkoutTimerCard({
  item,
  weightKg,
  onComplete,
}: {
  item: WorkoutItem;
  weightKg: number;
  onComplete: (item: WorkoutItem, secondsRun: number) => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(item.durationSec);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          playTimerBeep();
          onComplete(item, item.durationSec);
          return item.durationSec;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, item, onComplete]);

  const elapsedSec = item.durationSec - secondsLeft;
  const estBurnTotal = Math.round(item.met * weightKg * (item.durationSec / 3600));
  const estBurnSoFar = Math.round(item.met * weightKg * (elapsedSec / 3600));
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm border border-green-200 flex flex-col justify-between gap-3">
      <div>
        <p className="text-[11px] text-green-700 capitalize">
          {item.equipment} · MET {item.met} · ~{estBurnTotal} kcal
        </p>
        <h3 className="font-display text-base font-bold text-slate-900 mt-1 leading-snug">{item.title}</h3>
        <p className="text-xs text-slate-600 mt-1">{item.cues}</p>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between rounded-xl bg-green-50 border border-green-100 px-3 py-2">
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-green-700" />
            <span className="font-mono text-lg font-bold text-green-950 tabular-nums">
              {mm}:{ss}
            </span>
          </div>
          <span className="font-mono text-xs text-green-700 font-semibold tabular-nums">
            {estBurnSoFar} kcal
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className={`flex-1 h-9 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
              running
                ? 'bg-amber-500 text-white'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            type="button"
            aria-label="Reset timer"
            onClick={() => {
              if (elapsedSec >= 30) {
                onComplete(item, elapsedSec);
              }
              setRunning(false);
              setSecondsLeft(item.durationSec);
            }}
            className="h-9 w-9 rounded-xl bg-green-50 border border-green-200 text-green-800 hover:bg-green-100 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <a
            href={ytSearchUrl(item.youtubeQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3 rounded-xl bg-green-50 border border-green-200 text-green-900 hover:bg-green-100 text-xs font-semibold flex items-center gap-1"
          >
            <Youtube className="w-3.5 h-3.5 text-rose-600" />
            Video
          </a>
        </div>
      </div>
    </div>
  );
}

export const GymView: React.FC<GymViewProps> = ({
  user,
  t,
  workoutLogs,
  dailyHistory,
  onLogWorkout,
  onLogMeal,
  onNotify,
}) => {
  const [gymSection, setGymSection] = useState<'workouts' | 'recipes' | 'motivation'>('workouts');
  const [equipFilter, setEquipFilter] = useState<'all' | EquipmentType>('all');
  const [goalTab, setGoalTab] = useState<'all' | 'weight_loss' | 'weight_gain'>('all');
  const [showGuide, setShowGuide] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false); // Collapsed by default as requested!
  const [chartRange, setChartRange] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');
  const [recipePhase, setRecipePhase] = useState<'all' | GymRecipePhase>('all');
  const [expandedRecipeId, setExpandedRecipeId] = useState<string | null>(null);
  const [motivationCat, setMotivationCat] = useState<MotivationCategory>('all');

  const filteredGym = useMemo(() => {
    return GYM_WORKOUTS.filter((w) => {
      if (equipFilter !== 'all' && w.equipment !== equipFilter) return false;
      if (goalTab !== 'all' && w.goalTag !== goalTab) return false;
      return true;
    });
  }, [equipFilter, goalTab]);

  const filteredRecipes = useMemo(() => {
    if (recipePhase === 'all') return GYM_RECIPES;
    return GYM_RECIPES.filter((r) => r.phase === recipePhase);
  }, [recipePhase]);

  const filteredMotivation = useMemo(() => {
    if (motivationCat === 'all') return GYM_MOTIVATION_VIDEOS;
    return GYM_MOTIVATION_VIDEOS.filter((v) => v.category === motivationCat);
  }, [motivationCat]);

  const handleComplete = (item: WorkoutItem, secondsRun: number) => {
    const minutes = Math.max(1, Math.round(secondsRun / 60));
    const burned = Math.round(item.met * user.weightKg * (secondsRun / 3600));
    onLogWorkout({
      title: item.title,
      group: item.group,
      minutes,
      caloriesBurned: burned,
    });
    onNotify(`Workout logged: ${item.title} (${minutes} min, ~${burned} kcal)`);
  };

  const chartData = useMemo(() => {
    if (chartRange === 'weekly') {
      return Array.from({ length: 7 }, (_, i) => {
        const key = getTodayKey(i - 6);
        const d = new Date(`${key}T00:00:00`);
        return {
          label: d.toLocaleDateString('en-US', { weekday: 'short' }),
          minutes: dailyHistory[key]?.workoutMinutes ?? 0,
        };
      });
    }
    if (chartRange === 'monthly') {
      return Array.from({ length: 30 }, (_, i) => {
        const key = getTodayKey(i - 29);
        return {
          label: key.slice(5),
          minutes: dailyHistory[key]?.workoutMinutes ?? 0,
        };
      });
    }
    const now = new Date();
    const out = [];
    for (let m = 11; m >= 0; m--) {
      const ref = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const prefix = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, '0')}`;
      let minutes = 0;
      Object.values(dailyHistory).forEach((d) => {
        if (d.date.startsWith(prefix)) minutes += d.workoutMinutes;
      });
      out.push({ label: ref.toLocaleDateString('en-US', { month: 'short' }), minutes });
    }
    return out;
  }, [dailyHistory, chartRange]);

  const totalMinToday = workoutLogs
    .filter((w) => w.date === getTodayKey())
    .reduce((acc, w) => acc + w.minutes, 0);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="relative rounded-3xl overflow-hidden shadow-sm bg-gradient-to-r from-green-100 via-emerald-50 to-white border border-green-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-green-700">MET × weight ({user.weightKg} kg) × time · Audio beep on finish</p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1 text-green-950">
                Workout studio &amp; timer
              </h1>
              <p className="text-sm text-slate-700 mt-2">
                Today logged: <span className="font-mono font-bold text-green-800 tabular-nums">{totalMinToday} min</span> across gym strength, cardio, belly fat flow, dance &amp; Zumba.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide((s) => !s)}
              className="self-start px-4 py-2 rounded-xl bg-green-600 text-white text-xs font-bold hover:bg-green-700 cursor-pointer"
            >
              {showGuide ? 'Hide equipment guide' : 'Open equipment guide (10 items)'}
            </button>
          </div>
          <div className="lg:col-span-5 relative min-h-[160px]">
            <SafeImage
              src={STUDIO_IMG}
              alt="Sunlit home workout studio with teal yoga mat, dumbbells, resistance bands, kettlebell and skipping rope"
              className="w-full h-full object-cover"
              fallbackGradient="from-green-200 to-emerald-100"
            />
          </div>
        </div>
      </section>

      {/* Equipment Guide */}
      {showGuide && (
        <section className="rounded-3xl bg-white border border-green-200 p-5 shadow-sm">
          <h2 className="font-display text-base font-bold text-green-950 mb-3">Equipment guide</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {EQUIPMENT_GUIDE.map((eq) => (
              <div key={eq.id} className="rounded-xl bg-green-50 border border-green-100 p-3">
                <p className="font-display font-bold text-sm text-green-950">{eq.label}</p>
                <p className="text-[11px] font-medium text-green-700 mt-0.5">{eq.bestFor}</p>
                <p className="text-xs text-slate-600 mt-1">{eq.tip}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section Switcher: Workouts / Gym Food Recipes / YouTube Motivation */}
      <section className="rounded-2xl bg-white border border-green-200 p-2 shadow-sm grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setGymSection('workouts')}
          className={`h-11 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap px-2 ${
            gymSection === 'workouts'
              ? 'bg-green-600 text-white shadow-sm'
              : 'text-green-950 hover:bg-green-50'
          }`}
        >
          <Dumbbell className="w-4 h-4 shrink-0" />
          <span className="truncate">Workouts &amp; timer</span>
        </button>
        <button
          type="button"
          onClick={() => setGymSection('recipes')}
          className={`h-11 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap px-2 ${
            gymSection === 'recipes'
              ? 'bg-green-600 text-white shadow-sm'
              : 'text-green-950 hover:bg-green-50'
          }`}
        >
          <UtensilsCrossed className="w-4 h-4 shrink-0" />
          <span className="truncate">Gym food recipes ({GYM_RECIPES.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setGymSection('motivation')}
          className={`h-11 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap px-2 ${
            gymSection === 'motivation'
              ? 'bg-green-600 text-white shadow-sm'
              : 'text-green-950 hover:bg-green-50'
          }`}
        >
          <Youtube className="w-4 h-4 shrink-0" />
          <span className="truncate">Motivation videos ({GYM_MOTIVATION_VIDEOS.length})</span>
        </button>
      </section>

      {gymSection === 'workouts' && (
      <>
      {/* Filters */}
      <section className="rounded-2xl bg-white border border-green-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['all', 'weight_loss', 'weight_gain'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGoalTab(g)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                goalTab === g
                  ? 'bg-green-600 text-white shadow-sm'
                  : 'bg-green-50 text-green-900 hover:bg-green-100'
              }`}
            >
              {g === 'all' ? 'All gym videos' : g === 'weight_loss' ? 'Weight loss' : 'Weight gain'}
            </button>
          ))}
        </div>
        <select
          aria-label="Filter by equipment"
          value={equipFilter}
          onChange={(e) => setEquipFilter(e.target.value as 'all' | EquipmentType)}
          className="h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm"
        >
          <option value="all">All equipment (10)</option>
          {EQUIPMENT_GUIDE.map((eq) => (
            <option key={eq.id} value={eq.id}>{eq.label}</option>
          ))}
        </select>
      </section>

      {/* Gym Workout Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredGym.map((w) => (
          <WorkoutTimerCard key={w.id} item={w} weightKg={user.weightKg} onComplete={handleComplete} />
        ))}
      </section>

      {/* Collapsed "More workouts" Panel */}
      <section className="rounded-3xl bg-white shadow-sm overflow-hidden border border-green-200">
        <button
          type="button"
          onClick={() => setMoreOpen((o) => !o)}
          aria-expanded={moreOpen}
          className="w-full px-6 py-4 flex items-center justify-between bg-green-50 hover:bg-green-100/70 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 text-left">
            <Dumbbell className="w-5 h-5 text-green-700 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold text-green-950">{t.moreWorkouts}</h2>
              <p className="text-xs text-slate-600">
                Belly fat remover exercises · Belly fat dance (6 routines) · Zumba steps (9 routines)
              </p>
            </div>
          </div>
          {moreOpen ? <ChevronUp className="w-5 h-5 text-green-700" /> : <ChevronDown className="w-5 h-5 text-green-700" />}
        </button>

        {moreOpen && (
          <div className="p-5 sm:p-6 space-y-6">
            <div>
              <h3 className="font-display text-base font-bold text-green-800 mb-3">Belly fat remover exercises</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {BELLY_EXERCISES.map((w) => (
                  <WorkoutTimerCard key={w.id} item={w} weightKg={user.weightKg} onComplete={handleComplete} />
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-green-800 mb-3">Belly fat dance</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {BELLY_DANCE_ROUTINES.map((w) => (
                  <WorkoutTimerCard key={w.id} item={w} weightKg={user.weightKg} onComplete={handleComplete} />
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-green-800 mb-3">Zumba steps</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {ZUMBA_STEPS.map((w) => (
                  <WorkoutTimerCard key={w.id} item={w} weightKg={user.weightKg} onComplete={handleComplete} />
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
      </>
      )}

      {/* GYM FOOD RECIPES */}
      {gymSection === 'recipes' && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-white border border-green-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-green-950">High-protein gym food recipes</h2>
              <p className="text-xs text-slate-600">
                Pre-workout fuel, post-workout recovery, muscle-gain bowls, and lean-cut dinners with exact macros.
              </p>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {GYM_RECIPE_PHASES.map((phase) => (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => setRecipePhase(phase.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    recipePhase === phase.id
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'bg-green-50 text-green-900 hover:bg-green-100'
                  }`}
                >
                  {phase.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredRecipes.map((r) => {
              const expanded = expandedRecipeId === r.id;
              return (
                <article
                  key={r.id}
                  className="rounded-2xl bg-white border border-green-200 hover:border-green-400 p-4 shadow-sm flex flex-col justify-between gap-3 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span className="text-green-700 capitalize">
                        {r.phase.replace('_', ' ')} · {r.prepMinutes} min
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-green-50 border border-green-200 text-green-900">
                        {r.dietTag}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                      {r.title}
                    </h3>

                    <div className="grid grid-cols-4 gap-1.5 text-center bg-green-50 border border-green-100 rounded-xl py-2 px-1 font-mono text-xs tabular-nums">
                      <div>
                        <p className="font-bold text-green-950">{r.calories}</p>
                        <p className="text-[10px] font-sans text-slate-600">kcal</p>
                      </div>
                      <div>
                        <p className="font-bold text-green-700">{r.protein}g</p>
                        <p className="text-[10px] font-sans text-slate-600">protein</p>
                      </div>
                      <div>
                        <p className="font-bold text-emerald-700">{r.carbs}g</p>
                        <p className="text-[10px] font-sans text-slate-600">carbs</p>
                      </div>
                      <div>
                        <p className="font-bold text-lime-700">{r.fat}g</p>
                        <p className="text-[10px] font-sans text-slate-600">fat</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedRecipeId(expanded ? null : r.id)}
                      className="text-xs font-semibold text-green-700 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      {expanded ? 'Hide ingredients & steps' : 'View ingredients & cooking steps'}
                    </button>

                    {expanded && (
                      <div className="rounded-xl bg-green-50/70 border border-green-100 p-3 space-y-2 text-xs text-slate-700">
                        <div>
                          <p className="font-bold text-green-950 mb-1">Ingredients:</p>
                          <ul className="list-disc pl-4 space-y-0.5">
                            {r.ingredients.map((ing) => (
                              <li key={ing}>{ing}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="font-bold text-green-950 mb-1">Steps:</p>
                          <ol className="list-decimal pl-4 space-y-0.5">
                            {r.steps.map((step) => (
                              <li key={step}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
                      <a
                        href={ytSearchUrl(r.youtubeQuery)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-8 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 hover:bg-rose-100 flex items-center justify-center gap-1"
                      >
                        <Youtube className="w-3.5 h-3.5 text-rose-600" />
                        Recipe video
                      </a>
                      <a
                        href={blinkitUrl(r.ingredients[0]?.replace(/\s*\(.*\)/, '') || r.title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-8 rounded-lg bg-green-50 border border-green-200 text-green-900 hover:bg-green-100 flex items-center justify-center gap-1"
                      >
                        <ShoppingBasket className="w-3.5 h-3.5 text-green-700" />
                        Groceries
                      </a>
                    </div>
                    {onLogMeal && (
                      <button
                        type="button"
                        onClick={() => {
                          onLogMeal({
                            name: r.title,
                            cuisine: 'Gym Fuel',
                            category: r.mealCategory,
                            grams: r.servingGrams,
                            calories: r.calories,
                            protein: r.protein,
                            carbs: r.carbs,
                            fat: r.fat,
                            fiber: r.fiber,
                          });
                          onNotify(`Logged ${r.title} (${r.protein}g protein, ${r.calories} kcal)`);
                        }}
                        className="w-full h-9 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Log gym meal ({r.servingGrams}g)
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* YOUTUBE GYM MOTIVATION VIDEOS */}
      {gymSection === 'motivation' && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-white border border-green-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-green-950 flex items-center gap-2">
                <Flame className="w-5 h-5 text-green-700" />
                YouTube gym motivation videos
              </h2>
              <p className="text-xs text-slate-600">
                Boost focus before lifting, build morning discipline, and stay consistent every day.
              </p>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {MOTIVATION_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setMotivationCat(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    motivationCat === cat.id
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'bg-green-50 text-green-900 hover:bg-green-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredMotivation.map((vid) => (
              <article
                key={vid.id}
                className="rounded-2xl bg-white border border-green-200 overflow-hidden shadow-sm flex flex-col justify-between hover:border-green-400 transition-colors"
              >
                <a
                  href={ytSearchUrl(vid.youtubeQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`relative h-36 bg-gradient-to-br ${vid.accentGradient} p-4 flex flex-col justify-between text-white group`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-sm">
                      {vid.channelHint}
                    </span>
                    <span className="font-mono">{vid.durationLabel}</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-white/95 text-rose-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </div>
                  <p className="text-[11px] text-white/90 truncate font-medium">
                    Watch motivation on YouTube
                  </p>
                </a>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                      {vid.title}
                    </h3>
                    <p className="text-xs italic text-slate-600 mt-1.5">
                      “{vid.quote}”
                    </p>
                  </div>
                  <a
                    href={ytSearchUrl(vid.youtubeQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-9 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Youtube className="w-4 h-4" />
                    Watch on YouTube
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Workout Tracking Chart */}
      <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-lg font-bold text-green-950">Workout minutes tracking</h2>
          <div className="inline-flex items-center gap-1 p-1 bg-green-50 border border-green-200 rounded-xl">
            {(['weekly', 'monthly', 'yearly'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setChartRange(r)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  chartRange === r
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'text-green-900 hover:bg-green-100'
                }`}
              >
                {t[r]}
              </button>
            ))}
          </div>
        </div>
        <div className="h-[230px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #bbf7d0', fontSize: 12 }} />
              <Bar dataKey="minutes" name="Minutes" fill="#16a34a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
