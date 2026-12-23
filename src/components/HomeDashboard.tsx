import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Droplets,
  ExternalLink,
  Flame,
  Footprints,
  MapPin,
  Minus,
  Plus,
  ShoppingBasket,
  Smartphone,
  Utensils,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DailyProgress, FoodLogEntry, NavTab, UserProfile } from './types';
import { SafeImage } from './BrandAssets';
import type { TranslationBundle } from '../data/translations';
import {
  blinkitUrl,
  calculateBmi,
  calculateCalorieTarget,
  formatGoalLabel,
  getTodayKey,
  haversineMeters,
} from '../utils/storage';

interface HomeDashboardProps {
  user: UserProfile;
  t: TranslationBundle;
  todayProgress: DailyProgress;
  dailyHistory: Record<string, DailyProgress>;
  todayFoods: FoodLogEntry[];
  onUpdateWater: (deltaMl: number) => void;
  onAddSteps: (stepsDelta: number) => void;
  onNavigate: (tab: NavTab) => void;
  onNotify: (msg: string) => void;
}

const HERO_IMG = '/src/assets/images/hero_nutrivision_bowl_1797940626068.jpg';

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  user,
  t,
  todayProgress,
  dailyHistory,
  todayFoods,
  onUpdateWater,
  onAddSteps,
  onNavigate,
  onNotify,
}) => {
  const [range, setRange] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');
  const [manualSteps, setManualSteps] = useState('');

  // GPS auto step tracking
  const [gpsActive, setGpsActive] = useState(false);
  const [gpsPromptOpen, setGpsPromptOpen] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [gpsDistanceM, setGpsDistanceM] = useState(0);
  const lastCoordsRef = useRef<{ lat: number; lon: number } | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const carryMetersRef = useRef(0);

  // Motion sensor step tracking
  const [motionActive, setMotionActive] = useState(false);
  const lastPeakRef = useRef(0);

  const bmiInfo = calculateBmi(user.weightKg, user.heightCm);
  const targetKcal = calculateCalorieTarget(user);
  const pctEaten = Math.min(100, Math.round((todayProgress.caloriesEaten / targetKcal) * 100));
  const pctWater = Math.min(100, Math.round((todayProgress.waterMl / 2500) * 100));
  const pctSteps = Math.min(100, Math.round((todayProgress.steps / 8000) * 100));

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Motion sensor listener
  useEffect(() => {
    if (!motionActive) return;
    const handler = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc || acc.x == null || acc.y == null || acc.z == null) return;
      const mag = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
      const now = Date.now();
      if (mag > 12.2 && now - lastPeakRef.current > 360) {
        lastPeakRef.current = now;
        onAddSteps(1);
      }
    };
    window.addEventListener('devicemotion', handler);
    return () => window.removeEventListener('devicemotion', handler);
  }, [motionActive, onAddSteps]);

  const startGpsTracking = () => {
    setGpsPromptOpen(false);
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported by this browser.');
      return;
    }
    setGpsStatus('Waiting for GPS signal…');
    setGpsActive(true);
    lastCoordsRef.current = null;
    carryMetersRef.current = 0;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (!lastCoordsRef.current) {
          lastCoordsRef.current = { lat: latitude, lon: longitude };
          setGpsStatus('GPS connected — counting steps (~0.75 m per step).');
          return;
        }
        const delta = haversineMeters(
          lastCoordsRef.current.lat,
          lastCoordsRef.current.lon,
          latitude,
          longitude
        );
        if (delta >= 1.0 && delta < 80) {
          lastCoordsRef.current = { lat: latitude, lon: longitude };
          setGpsDistanceM((prev) => Number((prev + delta).toFixed(1)));
          carryMetersRef.current += delta;
          const wholeSteps = Math.floor(carryMetersRef.current / 0.75);
          if (wholeSteps > 0) {
            carryMetersRef.current -= wholeSteps * 0.75;
            onAddSteps(wholeSteps);
          }
        }
      },
      (err) => {
        setGpsStatus(`Location unavailable: ${err.message}. You can still log steps manually.`);
        setGpsActive(false);
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 12000 }
    );
  };

  const stopGpsTracking = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsActive(false);
    setGpsStatus('GPS step tracking paused.');
  };

  const toggleMotionSensor = async () => {
    if (motionActive) {
      setMotionActive(false);
      return;
    }
    const DM = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DM?.requestPermission === 'function') {
      try {
        const res = await DM.requestPermission();
        if (res !== 'granted') {
          onNotify('Motion sensor permission denied. Try manual or GPS steps.');
          return;
        }
      } catch {
        onNotify('Could not activate motion sensor on this device.');
        return;
      }
    }
    setMotionActive(true);
    onNotify('Phone motion step sensor active.');
  };

  const chartData = useMemo(() => {
    if (range === 'weekly') {
      return Array.from({ length: 7 }, (_, i) => {
        const key = getTodayKey(i - 6);
        const entry = dailyHistory[key];
        const d = new Date(`${key}T00:00:00`);
        return {
          label: d.toLocaleDateString('en-US', { weekday: 'short' }),
          date: key,
          eaten: entry?.caloriesEaten ?? 0,
          burned: entry?.caloriesBurned ?? 0,
          steps: entry?.steps ?? 0,
        };
      });
    }
    if (range === 'monthly') {
      return Array.from({ length: 30 }, (_, i) => {
        const key = getTodayKey(i - 29);
        const entry = dailyHistory[key];
        return {
          label: key.slice(5),
          date: key,
          eaten: entry?.caloriesEaten ?? 0,
          burned: entry?.caloriesBurned ?? 0,
          steps: entry?.steps ?? 0,
        };
      });
    }
    // Yearly — aggregate by month for past 12 months
    const now = new Date();
    const out = [];
    for (let m = 11; m >= 0; m--) {
      const ref = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const prefix = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, '0')}`;
      let eaten = 0;
      let burned = 0;
      let steps = 0;
      let days = 0;
      Object.values(dailyHistory).forEach((d) => {
        if (d.date.startsWith(prefix)) {
          eaten += d.caloriesEaten;
          burned += d.caloriesBurned;
          steps += d.steps;
          days++;
        }
      });
      out.push({
        label: ref.toLocaleDateString('en-US', { month: 'short' }),
        date: prefix,
        eaten: days > 0 ? Math.round(eaten / days) : 0,
        burned: days > 0 ? Math.round(burned / days) : 0,
        steps,
      });
    }
    return out;
  }, [dailyHistory, range]);

  const recentHistoryRows = useMemo(() => {
    return Object.values(dailyHistory)
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 7);
  }, [dailyHistory]);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden shadow-sm bg-gradient-to-r from-green-100 via-emerald-50 to-white border border-green-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-green-700">
                {formatGoalLabel(user.goal)} · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight mt-1 text-green-950">
                {t.welcome} {user.name}
              </h1>
              <p className="text-sm text-slate-700 mt-2 max-w-xl">
                Daily goal: <span className="font-mono font-semibold text-green-800 tabular-nums">{targetKcal} kcal</span> · BMI{' '}
                <span className="font-mono font-semibold text-green-800 tabular-nums">{bmiInfo.bmi}</span> ({bmiInfo.category}).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('scan')}
                className="px-4 py-2.5 rounded-xl bg-green-600 text-white text-xs sm:text-sm font-bold shadow-sm hover:bg-green-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                Upload / scan food
              </button>
              <button
                type="button"
                onClick={() => onNavigate('foods')}
                className="px-4 py-2.5 rounded-xl bg-white border border-green-200 text-green-900 text-xs sm:text-sm font-semibold hover:bg-green-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                Explore 10,000+ recipes
              </button>
              <a
                href={blinkitUrl('fresh vegetables and fruits')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-green-50 border border-green-200 text-green-900 text-xs sm:text-sm font-semibold hover:bg-green-100 transition-colors whitespace-nowrap"
              >
                <ShoppingBasket className="w-4 h-4 text-green-700" />
                {t.buyProduce}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-5 relative min-h-[180px] lg:min-h-full">
            <SafeImage
              src={HERO_IMG}
              alt="Colourful fresh healthy bowls with avocado, lentils, berries and greens"
              className="w-full h-full object-cover"
              fallbackGradient="from-green-200 to-emerald-100"
            />
          </div>
        </div>
      </section>

      {/* Primary KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-green-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-green-800">{t.eaten}</span>
            <Utensils className="w-4 h-4 text-green-600" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold mt-2 text-green-950 tabular-nums">
            {todayProgress.caloriesEaten}
          </p>
          <p className="text-xs text-slate-600 mt-1 tabular-nums">of {targetKcal} kcal ({pctEaten}%)</p>
          <div className="w-full h-2 bg-green-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-green-600 rounded-full transition-all" style={{ width: `${pctEaten}%` }} />
          </div>
        </div>

        <div className="rounded-2xl bg-green-50 border border-green-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-green-800">{t.burned}</span>
            <Flame className="w-4 h-4 text-green-600" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold mt-2 text-green-950 tabular-nums">
            {todayProgress.caloriesBurned}
          </p>
          <p className="text-xs text-slate-600 mt-1 tabular-nums">{todayProgress.workoutMinutes} workout min</p>
          <div className="w-full h-2 bg-white rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${Math.min(100, Math.round((todayProgress.caloriesBurned / 500) * 100))}%` }} />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-green-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-green-800">{t.steps}</span>
            <Footprints className="w-4 h-4 text-green-600" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold mt-2 text-green-950 tabular-nums">
            {todayProgress.steps.toLocaleString()}
          </p>
          <p className="text-xs text-slate-600 mt-1 tabular-nums">Goal 8,000 ({pctSteps}%)</p>
          <div className="w-full h-2 bg-green-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${pctSteps}%` }} />
          </div>
        </div>

        <div className="rounded-2xl bg-green-50 border border-green-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-green-800">{t.water}</span>
            <Droplets className="w-4 h-4 text-green-600" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold mt-2 text-green-950 tabular-nums">
            {(todayProgress.waterMl / 1000).toFixed(2)} L
          </p>
          <div className="flex items-center gap-2 mt-2.5">
            <button
              type="button"
              onClick={() => onUpdateWater(-250)}
              aria-label="Remove 250 ml water"
              className="w-8 h-8 rounded-lg bg-white border border-green-200 text-green-800 hover:bg-green-100 flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onUpdateWater(250)}
              className="flex-1 h-8 rounded-lg bg-green-600 text-white text-xs font-bold hover:bg-green-700 flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              250 ml
            </button>
          </div>
          <p className="text-[11px] text-slate-600 mt-1.5 tabular-nums">{pctWater}% of 2.5 L</p>
        </div>
      </section>

      {/* Step Counter Controls + BMI Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-green-950">Step counter</h2>
              <p className="text-xs text-slate-600">Manual entry, phone motion sensor, or GPS Haversine (~0.75 m/step).</p>
            </div>
            <span className="font-mono text-sm font-bold text-green-700 tabular-nums">
              {todayProgress.steps.toLocaleString()} steps
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Manual entry */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const val = Number(manualSteps);
                if (val > 0) {
                  onAddSteps(Math.round(val));
                  setManualSteps('');
                  onNotify(`Added ${Math.round(val)} steps.`);
                }
              }}
              className="flex items-center gap-2"
            >
              <input
                type="number"
                min={1}
                max={50000}
                value={manualSteps}
                onChange={(e) => setManualSteps(e.target.value)}
                placeholder="Add steps…"
                className="flex-1 min-w-0 h-11 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm tabular-nums outline-none focus:border-green-600 focus:bg-white"
              />
              <button
                type="submit"
                className="h-11 px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                Add
              </button>
            </form>

            {/* Phone Motion Sensor */}
            <button
              type="button"
              onClick={toggleMotionSensor}
              className={`h-11 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                motionActive
                  ? 'bg-green-600 text-white shadow-sm'
                  : 'bg-green-50 text-green-900 border border-green-200 hover:bg-green-100'
              }`}
            >
              <Smartphone className="w-4 h-4 shrink-0" />
              {motionActive ? 'Stop motion sensor' : 'Phone motion sensor'}
            </button>

            {/* GPS Location watchPosition */}
            <button
              type="button"
              onClick={() => (gpsActive ? stopGpsTracking() : setGpsPromptOpen(true))}
              className={`h-11 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                gpsActive
                  ? 'bg-green-700 text-white shadow-sm'
                  : 'bg-white text-green-900 border border-green-200 hover:bg-green-50'
              }`}
            >
              <MapPin className="w-4 h-4 shrink-0" />
              {gpsActive ? 'Pause GPS steps' : 'Auto count via GPS'}
            </button>
          </div>

          {gpsPromptOpen && (
            <div className="mt-4 rounded-2xl bg-green-50 border border-green-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-sm text-green-950">
                <p className="font-semibold">Location permission needed</p>
                <p className="text-xs text-slate-700 mt-0.5">
                  NutriVision uses your live GPS coordinates locally in your browser with the Haversine formula (~0.75 m per step). Coordinates are never sent to a server.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setGpsPromptOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-green-900 bg-white border border-green-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={startGpsTracking}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-green-600 hover:bg-green-700 cursor-pointer"
                >
                  Allow & start
                </button>
              </div>
            </div>
          )}

          {gpsStatus && (
            <p className="mt-3 text-xs text-slate-600">
              {gpsStatus} {gpsDistanceM > 0 && <span className="font-mono font-semibold tabular-nums">({gpsDistanceM} m tracked)</span>}
            </p>
          )}
        </div>

        {/* BMI summary card */}
        <div className="lg:col-span-4 rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-green-950">{t.bmi}</h2>
              <Activity className="w-4 h-4 text-green-600" />
            </div>
            <div className="flex items-baseline gap-2.5 mt-3">
              <span className="font-mono text-4xl font-bold text-green-950 tabular-nums">{bmiInfo.bmi}</span>
              <span className={`text-sm font-semibold ${bmiInfo.colorClass}`}>{bmiInfo.category}</span>
            </div>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              {user.weightKg} kg · {user.heightCm} cm · {user.age} yrs
            </p>
            <div className="mt-4">
              <div className="grid grid-cols-4 h-2 rounded-full overflow-hidden gap-0.5">
                <div className="bg-green-200" />
                <div className="bg-green-500" />
                <div className="bg-amber-300" />
                <div className="bg-rose-400" />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono tabular-nums">
                <span>&lt;18.5</span>
                <span>18.5–24.9</span>
                <span>25–29.9</span>
                <span>30+</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="mt-4 text-xs font-semibold text-green-700 hover:underline self-start cursor-pointer"
          >
            Update weight or height →
          </button>
        </div>
      </section>

      {/* Progress Charts (Weekly / Monthly / Yearly) */}
      <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-green-950">Progress charts</h2>
            <p className="text-xs text-slate-600">Calories eaten vs burned and steps saved daily.</p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-green-50 border border-green-200 rounded-xl">
            {(['weekly', 'monthly', 'yearly'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  range === r
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'text-green-900 hover:bg-green-100'
                }`}
              >
                {t[r]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-[240px]">
            <p className="text-xs font-semibold text-slate-700 mb-2">Calories eaten vs burned (kcal)</p>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="nvEaten" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="nvBurned" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#86efac" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#86efac" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #bbf7d0', fontSize: 12 }} />
                <Area type="monotone" dataKey="eaten" name="Eaten kcal" stroke="#15803d" strokeWidth={2.5} fill="url(#nvEaten)" />
                <Area type="monotone" dataKey="burned" name="Burned kcal" stroke="#4ade80" strokeWidth={2.5} fill="url(#nvBurned)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="h-[240px]">
            <p className="text-xs font-semibold text-slate-700 mb-2">Steps recorded</p>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #bbf7d0', fontSize: 12 }} />
                <Bar dataKey="steps" name="Steps" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Today's Meals & Daily History */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-3xl bg-white border border-green-100 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-green-950">Today’s logged meals</h2>
            <button
              type="button"
              onClick={() => onNavigate('foods')}
              className="text-xs font-semibold text-green-700 hover:underline cursor-pointer"
            >
              + Add meal
            </button>
          </div>
          {todayFoods.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No meals logged today yet. Open <strong>Foods</strong> or <strong>Scan</strong> to log your first dish.
            </p>
          ) : (
            <div className="divide-y divide-green-100">
              {todayFoods.slice(0, 6).map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{item.name}</p>
                    <p className="text-xs text-slate-500 capitalize">
                      {item.category} · {item.cuisine} · {item.grams}g
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-green-700 shrink-0 tabular-nums">
                    {item.calories} kcal
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-white border border-green-100 p-5 sm:p-6 shadow-sm overflow-x-auto">
          <h2 className="font-display text-lg font-bold text-green-950 mb-3">Daily history</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-green-100">
                <th className="pb-2 font-semibold">Date</th>
                <th className="pb-2 font-semibold text-right">Eaten</th>
                <th className="pb-2 font-semibold text-right">Burned</th>
                <th className="pb-2 font-semibold text-right">Steps</th>
                <th className="pb-2 font-semibold text-right">Water</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-100 font-mono text-xs tabular-nums">
              {recentHistoryRows.map((row) => (
                <tr key={row.date} className="hover:bg-green-50/60">
                  <td className="py-2.5 font-sans font-medium text-slate-800">{row.date}</td>
                  <td className="py-2.5 text-right text-green-700">{row.caloriesEaten}</td>
                  <td className="py-2.5 text-right text-emerald-700">{row.caloriesBurned}</td>
                  <td className="py-2.5 text-right text-green-800">{row.steps.toLocaleString()}</td>
                  <td className="py-2.5 text-right text-emerald-600">{(row.waterMl / 1000).toFixed(1)}L</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
