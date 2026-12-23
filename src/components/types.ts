export type NavTab = 'home' | 'foods' | 'plan' | 'gym' | 'scan' | 'cycle' | 'profile';

export type Gender = 'female' | 'male' | 'other';

export type Goal =
  | 'weight_loss'
  | 'weight_gain'
  | 'maintain'
  | 'diabetes'
  | 'pregnancy'
  | 'post_pregnancy'
  | 'skin_glow';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';

export type LanguageCode = 'en' | 'hi' | 'kn' | 'te' | 'ta' | 'ml' | 'zh' | 'ko' | 'ja' | 'es';

export type MealCategory = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export interface UserProfile {
  name: string;
  email: string;
  passwordHash: string;
  gender: Gender;
  age: number;
  weightKg: number;
  heightCm: number;
  goal: Goal;
  activityLevel: ActivityLevel;
  allergies: string[];
  language: LanguageCode;
  customCalorieTarget?: number;
  preferredCuisine?: string;
  createdAt: string;
}

export interface FoodLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  cuisine: string;
  category: MealCategory;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  loggedAt: string;
}

export interface WorkoutLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  group: 'gym' | 'belly' | 'dance' | 'zumba' | 'face_yoga';
  minutes: number;
  caloriesBurned: number;
  loggedAt: string;
}

export interface DailyProgress {
  date: string; // YYYY-MM-DD
  steps: number;
  waterMl: number;
  caloriesEaten: number;
  caloriesBurned: number;
  workoutMinutes: number;
}

export interface CycleLogState {
  lastPeriodDate: string; // YYYY-MM-DD
  cycleLength: number;
  mood: 'calm' | 'happy' | 'tired' | 'irritable' | 'craving_sweet' | 'craving_spicy' | 'bloated' | 'low';
  condition:
    | 'none'
    | 'pcos'
    | 'pcod'
    | 'hypothyroid'
    | 'hyperthyroid'
    | 'irregular'
    | 'light'
    | 'heavy'
    | 'painful';
  notes: string;
  history: { date: string; mood: string; condition: string }[];
}

export interface RecipeItem {
  id: string;
  baseDish: string;
  version: string;
  title: string;
  country: string;
  cuisine: string; // e.g., South Indian, North Indian, Italian, Korean, American, UK, or Country name
  category: MealCategory;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  servingGrams: number;
  prepMinutes: number;
  goals: Goal[];
  allergens: string[];
  description: string;
  ingredients: string[];
}

export interface PendingOtp {
  email: string;
  code: string;
  expiresAt: number;
  attemptsLeft: number;
}

export interface AppStateData {
  users: Record<string, UserProfile>;
  currentUserEmail: string | null;
  foodLogs: FoodLogEntry[];
  workoutLogs: WorkoutLogEntry[];
  dailyHistory: Record<string, DailyProgress>;
  cycle: CycleLogState;
}
