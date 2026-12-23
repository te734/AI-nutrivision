import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Camera,
  Dumbbell,
  HeartPulse,
  Home,
  UserRound,
  UtensilsCrossed,
} from 'lucide-react';
import type {
  AppStateData,
  CycleLogState,
  DailyProgress,
  FoodLogEntry,
  LanguageCode,
  MealCategory,
  NavTab,
  UserProfile,
  WorkoutLogEntry,
} from './components/types';
import { AuthView } from './components/AuthView';
import { LoginSetupView } from './components/LoginSetupView';
import { HomeDashboard } from './components/HomeDashboard';
import { FoodsView } from './components/FoodsView';
import { PlanView } from './components/PlanView';
import { GymView } from './components/GymView';
import { ScanView } from './components/ScanView';
import { CycleView } from './components/CycleView';
import { ProfileView } from './components/ProfileView';
import { NutriVisionLogo } from './components/BrandAssets';
import { ErrorBanner } from './components/ErrorBanner';
import { LANGUAGES, TRANSLATIONS } from './data/translations';
import { getTodayKey, safeGetItem, safeSetItem } from './utils/storage';

const STORAGE_KEY = 'nutrivision_app_state_v1';

function buildInitialHistory(): Record<string, DailyProgress> {
  const history: Record<string, DailyProgress> = {};
  const today = getTodayKey();
  history[today] = {
    date: today,
    steps: 0,
    waterMl: 0,
    caloriesEaten: 0,
    caloriesBurned: 0,
    workoutMinutes: 0,
  };
  return history;
}

function loadState(): AppStateData {
  const raw = safeGetItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as AppStateData;
      if (parsed && typeof parsed === 'object' && parsed.users) {
        return parsed;
      }
    } catch {
      // fall through to clean default
    }
  }
  return {
    users: {},
    currentUserEmail: null,
    foodLogs: [],
    workoutLogs: [],
    dailyHistory: buildInitialHistory(),
    cycle: {
      lastPeriodDate: getTodayKey(-14),
      cycleLength: 28,
      mood: 'calm',
      condition: 'none',
      notes: '',
      history: [],
    },
  };
}

export default function App() {
  const [state, setState] = useState<AppStateData>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [guestLanguage, setGuestLanguage] = useState<LanguageCode>(() => {
    const saved = safeGetItem('nutrivision_lang_v1');
    return (saved && saved in TRANSLATIONS ? saved : 'en') as LanguageCode;
  });
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forcePasswordBanner, setForcePasswordBanner] = useState(false);
  const [showLoginSetup, setShowLoginSetup] = useState(false);

  // Persist safely (localStorage with in-memory fallback)
  useEffect(() => {
    try {
      safeSetItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignored
    }
  }, [state]);

  // Global red error banner ignoring generic cross-origin "Script error"
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      const msg = e.message || '';
      if (!msg || msg === 'Script error.' || msg === 'Script error') return;
      setErrorMsg(msg);
    };
    const onRejection = (e: PromiseRejectionEvent) => {
      const reason = String(e.reason?.message ?? e.reason ?? '');
      if (!reason || reason.includes('Script error')) return;
      setErrorMsg(reason);
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const currentUser: UserProfile | null = state.currentUserEmail
    ? state.users[state.currentUserEmail] ?? null
    : null;

  const langCode: LanguageCode = currentUser?.language ?? guestLanguage;
  const t = TRANSLATIONS[langCode] ?? TRANSLATIONS.en;

  const todayKey = getTodayKey();
  const todayProgress: DailyProgress = state.dailyHistory[todayKey] ?? {
    date: todayKey,
    steps: 0,
    waterMl: 0,
    caloriesEaten: 0,
    caloriesBurned: 0,
    workoutMinutes: 0,
  };

  const todayFoods = useMemo(
    () => state.foodLogs.filter((f) => f.date === todayKey),
    [state.foodLogs, todayKey]
  );

  const handleAuthenticate = (
    user: UserProfile,
    updatedUsers?: Record<string, UserProfile>,
    showNewPwPrompt = false
  ) => {
    setState((prev) => ({
      ...prev,
      users: updatedUsers ?? prev.users,
      currentUserEmail: user.email,
    }));
    setForcePasswordBanner(showNewPwPrompt);
    if (showNewPwPrompt) {
      setShowLoginSetup(false);
      setActiveTab('profile');
    } else {
      setShowLoginSetup(true);
      setActiveTab('home');
    }
  };

  const handleSaveProfile = (updated: UserProfile) => {
    setState((prev) => ({
      ...prev,
      users: { ...prev.users, [updated.email]: updated },
    }));
  };

  const handleLanguageChange = (code: LanguageCode) => {
    setGuestLanguage(code);
    safeSetItem('nutrivision_lang_v1', code);
    if (!currentUser) return;
    handleSaveProfile({ ...currentUser, language: code });
  };

  const handleLogMeal = useCallback(
    (entry: {
      name: string;
      cuisine: string;
      category: MealCategory;
      grams: number;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      fiber: number;
    }) => {
      const date = getTodayKey();
      const newEntry: FoodLogEntry = {
        ...entry,
        id: `fl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        date,
        loggedAt: new Date().toISOString(),
      };
      setState((prev) => {
        const curr = prev.dailyHistory[date] ?? {
          date,
          steps: 0,
          waterMl: 0,
          caloriesEaten: 0,
          caloriesBurned: 0,
          workoutMinutes: 0,
        };
        return {
          ...prev,
          foodLogs: [newEntry, ...prev.foodLogs],
          dailyHistory: {
            ...prev.dailyHistory,
            [date]: {
              ...curr,
              caloriesEaten: curr.caloriesEaten + entry.calories,
            },
          },
        };
      });
    },
    []
  );

  const handleLogWorkout = useCallback(
    (entry: { title: string; group: WorkoutLogEntry['group']; minutes: number; caloriesBurned: number }) => {
      const date = getTodayKey();
      const newEntry: WorkoutLogEntry = {
        ...entry,
        id: `wk_${Date.now()}`,
        date,
        loggedAt: new Date().toISOString(),
      };
      setState((prev) => {
        const curr = prev.dailyHistory[date] ?? {
          date,
          steps: 0,
          waterMl: 0,
          caloriesEaten: 0,
          caloriesBurned: 0,
          workoutMinutes: 0,
        };
        return {
          ...prev,
          workoutLogs: [newEntry, ...prev.workoutLogs],
          dailyHistory: {
            ...prev.dailyHistory,
            [date]: {
              ...curr,
              caloriesBurned: curr.caloriesBurned + entry.caloriesBurned,
              workoutMinutes: curr.workoutMinutes + entry.minutes,
            },
          },
        };
      });
    },
    []
  );

  const handleUpdateWater = useCallback((deltaMl: number) => {
    const date = getTodayKey();
    setState((prev) => {
      const curr = prev.dailyHistory[date] ?? {
        date,
        steps: 0,
        waterMl: 0,
        caloriesEaten: 0,
        caloriesBurned: 0,
        workoutMinutes: 0,
      };
      return {
        ...prev,
        dailyHistory: {
          ...prev.dailyHistory,
          [date]: { ...curr, waterMl: Math.max(0, curr.waterMl + deltaMl) },
        },
      };
    });
  }, []);

  const handleAddSteps = useCallback((stepsDelta: number) => {
    const date = getTodayKey();
    setState((prev) => {
      const curr = prev.dailyHistory[date] ?? {
        date,
        steps: 0,
        waterMl: 0,
        caloriesEaten: 0,
        caloriesBurned: 0,
        workoutMinutes: 0,
      };
      return {
        ...prev,
        dailyHistory: {
          ...prev.dailyHistory,
          [date]: { ...curr, steps: curr.steps + stepsDelta },
        },
      };
    });
  }, []);

  const handleUpdateCycle = useCallback((patch: Partial<CycleLogState>) => {
    setState((prev) => ({
      ...prev,
      cycle: { ...prev.cycle, ...patch },
    }));
  }, []);

  const handleLogout = () => {
    setState((prev) => ({ ...prev, currentUserEmail: null }));
    setForcePasswordBanner(false);
    setShowLoginSetup(false);
    setActiveTab('home');
  };

  if (!currentUser) {
    return (
      <>
        <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg(null)} />
        <AuthView
          users={state.users}
          langCode={langCode}
          onLanguageChange={handleLanguageChange}
          onAuthenticate={handleAuthenticate}
          onNotify={notify}
        />
      </>
    );
  }

  if (showLoginSetup) {
    return (
      <>
        <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg(null)} />
        <LoginSetupView
          user={currentUser}
          onComplete={(updated, targetTab) => {
            handleSaveProfile(updated);
            setShowLoginSetup(false);
            setActiveTab(targetTab);
            notify('Daily BMI, calorie target & preferences saved.');
          }}
          onSkip={() => {
            setShowLoginSetup(false);
            setActiveTab('home');
          }}
        />
      </>
    );
  }

  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }>; grad: string }[] = [
    { id: 'home', label: t.navHome, icon: Home, grad: 'from-green-500 to-emerald-600' },
    { id: 'foods', label: t.navFoods, icon: UtensilsCrossed, grad: 'from-green-500 to-emerald-600' },
    { id: 'plan', label: t.navPlan, icon: CalendarDays, grad: 'from-green-500 to-emerald-600' },
    { id: 'gym', label: t.navGym, icon: Dumbbell, grad: 'from-green-500 to-emerald-600' },
    { id: 'scan', label: t.navScan, icon: Camera, grad: 'from-green-500 to-emerald-600' },
    { id: 'cycle', label: t.navCycle, icon: HeartPulse, grad: 'from-green-500 to-emerald-600' },
    { id: 'profile', label: t.navProfile, icon: UserRound, grad: 'from-green-500 to-emerald-600' },
  ];

  return (
    <div className="min-h-screen bg-[#F3FBF5] text-slate-900 flex">
      <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg(null)} />

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 bg-white border-r border-green-200/80 p-5 sticky top-0 h-screen justify-between no-print">
        <div className="space-y-6">
          <div className="px-1">
            <NutriVisionLogo />
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-green-100 text-green-900 shadow-sm border border-green-200'
                      : 'text-slate-600 hover:bg-green-50 hover:text-green-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-green-700' : ''}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-green-100 pt-4">
          <div>
            <label htmlFor="desk-lang" className="block text-[11px] font-medium text-green-800 mb-1">Language</label>
            <select
              id="desk-lang"
              value={langCode}
              onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
              className="w-full h-9 rounded-lg border border-green-200 bg-green-50/70 px-2.5 text-xs font-medium text-green-950"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.label} ({l.native})</option>
              ))}
            </select>
          </div>
          <p className="text-[11px] text-slate-600 truncate">
            {currentUser.name}
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-30 h-13 px-4 bg-white/95 backdrop-blur-md border-b border-green-200/80 flex items-center justify-between gap-4 no-print">
          <NutriVisionLogo />
          <select
            aria-label="Language"
            value={langCode}
            onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
            className="h-8 rounded-lg border border-green-200 bg-green-50/70 px-2 text-xs font-medium text-green-950 max-w-[130px]"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.native}</option>
            ))}
          </select>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:pb-10">
          {activeTab === 'home' && (
            <HomeDashboard
              user={currentUser}
              t={t}
              todayProgress={todayProgress}
              dailyHistory={state.dailyHistory}
              todayFoods={todayFoods}
              onUpdateWater={handleUpdateWater}
              onAddSteps={handleAddSteps}
              onNavigate={setActiveTab}
              onNotify={notify}
            />
          )}
          {activeTab === 'foods' && (
            <FoodsView
              user={currentUser}
              t={t}
              onLogMeal={handleLogMeal}
              onNotify={notify}
            />
          )}
          {activeTab === 'plan' && (
            <PlanView
              user={currentUser}
              t={t}
              onLogMeal={handleLogMeal}
              onNotify={notify}
            />
          )}
          {activeTab === 'gym' && (
            <GymView
              user={currentUser}
              t={t}
              workoutLogs={state.workoutLogs}
              dailyHistory={state.dailyHistory}
              onLogWorkout={handleLogWorkout}
              onLogMeal={handleLogMeal}
              onNotify={notify}
            />
          )}
          {activeTab === 'scan' && (
            <ScanView
              user={currentUser}
              t={t}
              onLogMeal={handleLogMeal}
              onNotify={notify}
            />
          )}
          {activeTab === 'cycle' && (
            <CycleView
              user={currentUser}
              t={t}
              cycle={state.cycle}
              onUpdateCycle={handleUpdateCycle}
              onLogWorkout={handleLogWorkout}
              onNotify={notify}
            />
          )}
          {activeTab === 'profile' && (
            <ProfileView
              user={currentUser}
              t={t}
              forcePasswordBanner={forcePasswordBanner}
              onDismissPasswordBanner={() => setForcePasswordBanner(false)}
              onSaveProfile={handleSaveProfile}
              onLogout={handleLogout}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation (7 Tabs: Home, Foods, Plan, Gym, Scan, Cycle, Profile) */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-green-200 pb-safe no-print"
      >
        <div className="grid grid-cols-7 h-14 items-center px-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-green-800' : 'text-slate-500'
                }`}
              >
                <span
                  className={`p-1 rounded-lg transition-all ${
                    active ? 'bg-green-100 text-green-800' : ''
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-[10px] font-semibold leading-none truncate max-w-full px-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Transient Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-16 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-green-800 text-white text-xs font-semibold shadow-lg whitespace-nowrap no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
