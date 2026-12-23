import type { ActivityLevel, Goal, UserProfile } from '../components/types';

const memoryStore = new Map<string, string>();

let storageAvailable: boolean | null = null;

function canUseLocalStorage(): boolean {
  if (storageAvailable !== null) return storageAvailable;
  try {
    const testKey = '__nv_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
  return storageAvailable;
}

export function safeGetItem(key: string): string | null {
  if (canUseLocalStorage()) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  return memoryStore.get(key) ?? null;
}

export function safeSetItem(key: string, value: string): void {
  if (canUseLocalStorage()) {
    try {
      window.localStorage.setItem(key, value);
      return;
    } catch {
      memoryStore.set(key, value);
      return;
    }
  }
  memoryStore.set(key, value);
}

export function safeRemoveItem(key: string): void {
  if (canUseLocalStorage()) {
    try {
      window.localStorage.removeItem(key);
      return;
    } catch {
      memoryStore.delete(key);
      return;
    }
  }
  memoryStore.delete(key);
}

// Pure-JS deterministic fallback hash when crypto.subtle is unavailable (e.g. insecure HTTP context)
function fallbackHash(str: string): string {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const a = (h2 >>> 0).toString(16).padStart(8, '0');
  const b = (h1 >>> 0).toString(16).padStart(8, '0');
  return `fb_${a}${b}`;
}

export async function hashPassword(password: string): Promise<string> {
  const salted = `nutrivision_v1::${password}`;
  try {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
      const encoded = new TextEncoder().encode(salted);
      const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
      const bytes = Array.from(new Uint8Array(buffer));
      return 'sha256_' + bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fall through to deterministic JS hash
  }
  return fallbackHash(salted);
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (storedHash.startsWith('fb_')) {
    return fallbackHash(`nutrivision_v1::${password}`) === storedHash;
  }
  const computed = await hashPassword(password);
  return computed === storedHash;
}

export function generateOtpCode(): string {
  try {
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return String(100000 + (arr[0] % 900000));
    }
  } catch {
    // fallback
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function getTodayKey(offsetDays = 0): string {
  const d = new Date();
  if (offsetDays !== 0) {
    d.setDate(d.getDate() + offsetDays);
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calculateBmi(weightKg: number, heightCm: number): {
  bmi: number;
  category: 'Underweight' | 'Healthy' | 'Overweight' | 'Obese';
  colorClass: string;
} {
  const safeH = Math.max(heightCm, 100) / 100;
  const bmi = Number((Math.max(weightKg, 25) / (safeH * safeH)).toFixed(1));
  if (bmi < 18.5) {
    return { bmi, category: 'Underweight', colorClass: 'text-sky-700' };
  }
  if (bmi < 25) {
    return { bmi, category: 'Healthy', colorClass: 'text-emerald-700' };
  }
  if (bmi < 30) {
    return { bmi, category: 'Overweight', colorClass: 'text-amber-700' };
  }
  return { bmi, category: 'Obese', colorClass: 'text-rose-700' };
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

const GOAL_CALORIE_DELTA: Record<Goal, number> = {
  weight_loss: -450,
  weight_gain: 400,
  maintain: 0,
  diabetes: -150,
  pregnancy: 300,
  post_pregnancy: 350,
  skin_glow: 0,
};

export function calculateRecommendedCalorieTarget(
  user: Pick<UserProfile, 'gender' | 'age' | 'weightKg' | 'heightCm' | 'activityLevel' | 'goal'>
): number {
  const base =
    user.gender === 'male'
      ? 10 * user.weightKg + 6.25 * user.heightCm - 5 * user.age + 5
      : 10 * user.weightKg + 6.25 * user.heightCm - 5 * user.age - 161;
  const tdee = base * ACTIVITY_MULTIPLIERS[user.activityLevel];
  return Math.max(1200, Math.round((tdee + GOAL_CALORIE_DELTA[user.goal]) / 10) * 10);
}

export function calculateCalorieTarget(
  user: Pick<UserProfile, 'gender' | 'age' | 'weightKg' | 'heightCm' | 'activityLevel' | 'goal' | 'customCalorieTarget'>
): number {
  if (
    typeof user.customCalorieTarget === 'number' &&
    Number.isFinite(user.customCalorieTarget) &&
    user.customCalorieTarget >= 1000 &&
    user.customCalorieTarget <= 6000
  ) {
    return Math.round(user.customCalorieTarget);
  }
  return calculateRecommendedCalorieTarget(user);
}

// Haversine distance in meters between two GPS coordinates (~0.75 m per step)
export function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function playTimerBeep(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    // Audio playback silently ignored if blocked by browser autoplay policy
  }
}

export function ytSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function swiggyUrl(item: string): string {
  return `https://www.swiggy.com/search?query=${encodeURIComponent(item)}`;
}

export function zomatoUrl(item: string): string {
  return `https://www.zomato.com/search?q=${encodeURIComponent(item)}`;
}

export function blinkitUrl(query = 'fresh vegetables and fruits'): string {
  return `https://blinkit.com/s/?q=${encodeURIComponent(query)}`;
}

export function formatGoalLabel(goal: Goal): string {
  const labels: Record<Goal, string> = {
    weight_loss: 'Weight loss',
    weight_gain: 'Weight gain',
    maintain: 'Maintain weight',
    diabetes: 'Diabetes care',
    pregnancy: 'Pregnancy nutrition',
    post_pregnancy: 'Post-pregnancy',
    skin_glow: 'Skin glow',
  };
  return labels[goal];
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
