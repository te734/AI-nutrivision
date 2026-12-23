import type { MealCategory } from '../components/types';

export type GymRecipePhase = 'pre_workout' | 'post_workout' | 'muscle_gain' | 'lean_cut';

export interface GymRecipeItem {
  id: string;
  title: string;
  phase: GymRecipePhase;
  mealCategory: MealCategory;
  dietTag: 'Veg' | 'Egg' | 'Non-Veg' | 'Vegan';
  prepMinutes: number;
  servingGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  youtubeQuery: string;
  ingredients: string[];
  steps: string[];
}

export const GYM_RECIPE_PHASES: { id: 'all' | GymRecipePhase; label: string }[] = [
  { id: 'all', label: 'All gym recipes' },
  { id: 'pre_workout', label: 'Pre-workout' },
  { id: 'post_workout', label: 'Post-workout' },
  { id: 'muscle_gain', label: 'Muscle gain' },
  { id: 'lean_cut', label: 'Lean cut' },
];

export const GYM_RECIPES: GymRecipeItem[] = [
  {
    id: 'gr1',
    title: 'Peanut Butter Banana Power Oats',
    phase: 'pre_workout',
    mealCategory: 'breakfast',
    dietTag: 'Veg',
    prepMinutes: 8,
    servingGrams: 320,
    calories: 430,
    protein: 22,
    carbs: 56,
    fat: 13,
    fiber: 7,
    youtubeQuery: 'peanut butter banana protein oats pre workout recipe',
    ingredients: ['Rolled oats (60g)', 'Ripe banana (1 medium)', 'Milk or soy milk (200ml)', 'Whey protein (1/2 scoop)', 'Peanut butter (1 tbsp)', 'Chia seeds (1 tsp)'],
    steps: [
      'Simmer oats in milk for 4–5 minutes until creamy.',
      'Cool slightly, then stir in whey protein until smooth.',
      'Top with sliced banana, peanut butter, and chia seeds 60–90 min before lifting.',
    ],
  },
  {
    id: 'gr2',
    title: 'Grilled Chicken & Quinoa Power Bowl',
    phase: 'post_workout',
    mealCategory: 'lunch',
    dietTag: 'Non-Veg',
    prepMinutes: 20,
    servingGrams: 380,
    calories: 510,
    protein: 46,
    carbs: 44,
    fat: 15,
    fiber: 6,
    youtubeQuery: 'grilled chicken quinoa high protein gym meal prep recipe',
    ingredients: ['Chicken breast (160g)', 'Cooked quinoa (150g)', 'Broccoli florets (80g)', 'Cherry tomatoes (60g)', 'Olive oil (1 tsp)', 'Lemon, garlic & black pepper'],
    steps: [
      'Season chicken breast with garlic, paprika, pepper, and lemon juice; grill 5–6 min per side.',
      'Steam broccoli lightly for 3 minutes to keep it crisp and vibrant.',
      'Assemble warm quinoa, sliced chicken, veggies, and drizzle olive oil over top.',
    ],
  },
  {
    id: 'gr3',
    title: 'Paneer & Moong Dal Protein Chilla',
    phase: 'post_workout',
    mealCategory: 'breakfast',
    dietTag: 'Veg',
    prepMinutes: 15,
    servingGrams: 290,
    calories: 390,
    protein: 29,
    carbs: 34,
    fat: 14,
    fiber: 8,
    youtubeQuery: 'high protein moong dal paneer chilla gym recipe',
    ingredients: ['Soaked yellow moong dal (100g)', 'Low-fat paneer crumbled (80g)', 'Spinach chopped (40g)', 'Ginger & green chilli', 'Cumin & turmeric', 'Cold-pressed oil (1 tsp)'],
    steps: [
      'Blend soaked moong dal with ginger, chilli, turmeric, and a splash of water into a smooth batter.',
      'Cook thin pancakes on a non-stick tawa with minimal oil until golden.',
      'Stuff with spiced crumbled paneer and spinach, fold, and serve with mint chutney.',
    ],
  },
  {
    id: 'gr4',
    title: 'Egg White & Spinach Whole-Wheat Wrap',
    phase: 'lean_cut',
    mealCategory: 'breakfast',
    dietTag: 'Egg',
    prepMinutes: 10,
    servingGrams: 260,
    calories: 310,
    protein: 28,
    carbs: 28,
    fat: 9,
    fiber: 5,
    youtubeQuery: 'egg white spinach wrap lean muscle breakfast recipe',
    ingredients: ['Egg whites (5) + 1 whole egg', 'Whole-wheat roti/wrap (1)', 'Fresh spinach (50g)', 'Onion & bell peppers (50g)', 'Black pepper & oregano'],
    steps: [
      'Sauté chopped peppers, onion, and spinach on a lightly greased pan for 2 minutes.',
      'Pour in whisked eggs, season with pepper and oregano, and scramble softly.',
      'Roll into a warm whole-wheat wrap and toast lightly for crunch.',
    ],
  },
  {
    id: 'gr5',
    title: 'Soya Chunks High-Protein Pulao',
    phase: 'muscle_gain',
    mealCategory: 'lunch',
    dietTag: 'Vegan',
    prepMinutes: 25,
    servingGrams: 400,
    calories: 540,
    protein: 38,
    carbs: 68,
    fat: 11,
    fiber: 10,
    youtubeQuery: 'soya chunks high protein pulao gym vegetarian recipe',
    ingredients: ['Soya chunks (60g dry)', 'Basmati rice (80g dry)', 'Mixed peas & carrots (80g)', 'Ginger-garlic paste (1 tsp)', 'Whole garam masala', 'Olive oil or ghee (1.5 tsp)'],
    steps: [
      'Boil soya chunks for 5 minutes, rinse in cold water, and squeeze dry completely.',
      'Sauté spices, ginger-garlic, veggies, and soya chunks in a pot for 3 minutes.',
      'Add soaked rice and double water; cover and simmer 12–14 minutes until fluffy.',
    ],
  },
  {
    id: 'gr6',
    title: 'Mass-Gain Chocolate Whey Smoothie',
    phase: 'muscle_gain',
    mealCategory: 'snack',
    dietTag: 'Veg',
    prepMinutes: 5,
    servingGrams: 450,
    calories: 610,
    protein: 42,
    carbs: 64,
    fat: 20,
    fiber: 7,
    youtubeQuery: 'high calorie muscle gain protein shake recipe',
    ingredients: ['Whey protein chocolate (1 scoop)', 'Full-cream or oat milk (300ml)', 'Banana (1 large)', 'Rolled oats (40g)', 'Peanut butter (1.5 tbsp)', 'Cocoa powder (1 tsp)'],
    steps: [
      'Add oats to a blender first and pulse into a fine powder.',
      'Add milk, frozen banana, whey protein, peanut butter, and cocoa powder.',
      'Blend 40 seconds until thick and drink right after heavy strength training.',
    ],
  },
  {
    id: 'gr7',
    title: 'Sprouts, Tofu & Quinoa Stir-Fry',
    phase: 'lean_cut',
    mealCategory: 'dinner',
    dietTag: 'Vegan',
    prepMinutes: 15,
    servingGrams: 340,
    calories: 345,
    protein: 27,
    carbs: 32,
    fat: 12,
    fiber: 9,
    youtubeQuery: 'high protein tofu sprouts stir fry weight loss dinner',
    ingredients: ['Firm tofu cubed (130g)', 'Mixed moong sprouts (100g)', 'Cooked quinoa (80g)', 'Bell peppers & cabbage (80g)', 'Low-sodium soy sauce (1 tbsp)', 'Sesame oil (1 tsp)'],
    steps: [
      'Pan-sear tofu cubes in sesame oil until crisp on all edges.',
      'Toss in bell peppers, cabbage, and sprouts; stir-fry on high heat for 3 minutes.',
      'Fold in cooked quinoa and soy sauce, finish with toasted sesame seeds.',
    ],
  },
  {
    id: 'gr8',
    title: 'Greek Yogurt Berry Crunch Bowl',
    phase: 'post_workout',
    mealCategory: 'snack',
    dietTag: 'Veg',
    prepMinutes: 4,
    servingGrams: 260,
    calories: 270,
    protein: 24,
    carbs: 28,
    fat: 6,
    fiber: 5,
    youtubeQuery: 'greek yogurt high protein berry bowl snack recipe',
    ingredients: ['Greek yogurt unsweetened (200g)', 'Mixed berries (60g)', 'Roasted almonds (10g)', 'Flaxseeds ground (1 tsp)', 'Raw honey drizzle (1 tsp)'],
    steps: [
      'Spoon chilled Greek yogurt into a wide bowl.',
      'Top with berries, chopped roasted almonds, and ground flaxseeds.',
      'Finish with a light honey drizzle for quick glycogen replenishment.',
    ],
  },
  {
    id: 'gr9',
    title: 'Pre-Workout Sweet Potato & Boiled Eggs',
    phase: 'pre_workout',
    mealCategory: 'snack',
    dietTag: 'Egg',
    prepMinutes: 12,
    servingGrams: 250,
    calories: 320,
    protein: 19,
    carbs: 37,
    fat: 10,
    fiber: 5,
    youtubeQuery: 'sweet potato boiled eggs pre workout meal',
    ingredients: ['Sweet potato boiled (180g)', 'Whole boiled eggs (2)', 'Pinch of rock salt & black pepper', 'Fresh coriander'],
    steps: [
      'Boil or microwave sweet potato until fork-tender, then cube.',
      'Slice boiled eggs alongside the warm sweet potato.',
      'Season lightly with rock salt (great electrolytes!) and black pepper.',
    ],
  },
  {
    id: 'gr10',
    title: 'Grilled Fish & Garlic Green Beans',
    phase: 'lean_cut',
    mealCategory: 'dinner',
    dietTag: 'Non-Veg',
    prepMinutes: 18,
    servingGrams: 300,
    calories: 350,
    protein: 40,
    carbs: 14,
    fat: 15,
    fiber: 4,
    youtubeQuery: 'grilled salmon or fish high protein lean cut dinner',
    ingredients: ['Fish fillet (salmon/tilapia, 170g)', 'Green beans (120g)', 'Olive oil (1 tsp)', 'Garlic minced', 'Lemon zest & herbs'],
    steps: [
      'Brush fish fillet with olive oil, lemon, garlic, and herbs; sear 3–4 min per side.',
      'Sauté green beans in the same pan with a pinch of salt until crisp-tender.',
      'Plate with extra lemon wedges for bright flavour without extra calories.',
    ],
  },
  {
    id: 'gr11',
    title: 'Rajma & Brown Rice Muscle Bowl',
    phase: 'muscle_gain',
    mealCategory: 'lunch',
    dietTag: 'Vegan',
    prepMinutes: 25,
    servingGrams: 410,
    calories: 520,
    protein: 22,
    carbs: 82,
    fat: 9,
    fiber: 14,
    youtubeQuery: 'healthy rajma brown rice high protein gym meal',
    ingredients: ['Cooked kidney beans / rajma (180g)', 'Cooked brown rice (180g)', 'Tomato-onion gravy (80g)', 'Cumin & ginger-garlic', 'Side cucumber salad'],
    steps: [
      'Simmer cooked rajma in lightly spiced tomato-onion masala with minimal oil.',
      'Serve generously over steamed brown rice for slow-digesting energy.',
      'Add sliced cucumber and a squeeze of lime for freshness.',
    ],
  },
  {
    id: 'gr12',
    title: 'Espresso Banana Pre-Workout Shake',
    phase: 'pre_workout',
    mealCategory: 'snack',
    dietTag: 'Veg',
    prepMinutes: 3,
    servingGrams: 300,
    calories: 240,
    protein: 21,
    carbs: 32,
    fat: 3,
    fiber: 3,
    youtubeQuery: 'coffee banana protein pre workout shake',
    ingredients: ['Brewed black coffee chilled (120ml)', 'Whey protein vanilla (1 scoop)', 'Banana (1 small)', 'Almond or skim milk (150ml)', 'Ice cubes'],
    steps: [
      'Combine chilled espresso/coffee, milk, vanilla whey, banana, and ice in a blender.',
      'Blend 25 seconds until frothy.',
      'Drink 30–40 minutes before your gym session for clean energy and focus.',
    ],
  },
];

export type MotivationCategory = 'all' | 'pre_workout' | 'strength' | 'consistency' | 'morning' | 'transformation';

export interface MotivationVideoItem {
  id: string;
  title: string;
  category: Exclude<MotivationCategory, 'all'>;
  durationLabel: string;
  channelHint: string;
  quote: string;
  youtubeQuery: string;
  accentGradient: string;
}

export const MOTIVATION_CATEGORIES: { id: MotivationCategory; label: string }[] = [
  { id: 'all', label: 'All videos' },
  { id: 'pre_workout', label: 'Pre-workout hype' },
  { id: 'strength', label: 'Strength mindset' },
  { id: 'consistency', label: 'Discipline' },
  { id: 'morning', label: 'Morning drive' },
  { id: 'transformation', label: 'Transformations' },
];

export const GYM_MOTIVATION_VIDEOS: MotivationVideoItem[] = [
  {
    id: 'mv1',
    title: 'No Excuses — Ultimate Gym Motivation',
    category: 'pre_workout',
    durationLabel: '10 min',
    channelHint: 'Pre-workout hype mix',
    quote: 'Discipline beats motivation on the days you feel tired.',
    youtubeQuery: 'ultimate gym motivation no excuses workout speech',
    accentGradient: 'from-green-700 via-emerald-600 to-green-900',
  },
  {
    id: 'mv2',
    title: 'Lift Heavy, Stay Focused — Strength Speech',
    category: 'strength',
    durationLabel: '12 min',
    channelHint: 'Heavy training mindset',
    quote: 'Every rep you finish when it burns builds your next level.',
    youtubeQuery: 'gym strength training motivation speech bodybuilding',
    accentGradient: 'from-emerald-800 via-green-700 to-teal-900',
  },
  {
    id: 'mv3',
    title: '5 AM Morning Workout Discipline',
    category: 'morning',
    durationLabel: '8 min',
    channelHint: 'Morning routine fuel',
    quote: 'Win the first hour of the morning and the rest of the day follows.',
    youtubeQuery: '5 am morning gym workout motivation discipline',
    accentGradient: 'from-green-600 via-lime-600 to-emerald-800',
  },
  {
    id: 'mv4',
    title: 'Consistency Over Perfection — Fat Loss Journey',
    category: 'consistency',
    durationLabel: '15 min',
    channelHint: 'Real habit building',
    quote: 'Small daily wins compound into an unstoppable physique.',
    youtubeQuery: 'fitness consistency motivation do not quit workout',
    accentGradient: 'from-teal-700 via-emerald-700 to-green-900',
  },
  {
    id: 'mv5',
    title: 'Inspiring 1-Year Gym Transformations',
    category: 'transformation',
    durationLabel: '14 min',
    channelHint: 'Real people, real work',
    quote: 'Twelve months from now you will be glad you started today.',
    youtubeQuery: 'inspiring natural gym transformation motivation 1 year',
    accentGradient: 'from-green-800 via-emerald-600 to-lime-700',
  },
  {
    id: 'mv6',
    title: 'Beast Mode Leg Day Motivation',
    category: 'pre_workout',
    durationLabel: '9 min',
    channelHint: 'High-energy soundtrack',
    quote: 'Never skip the hard sets — that is where real confidence lives.',
    youtubeQuery: 'leg day gym motivation intense workout video',
    accentGradient: 'from-emerald-900 via-green-700 to-emerald-600',
  },
  {
    id: 'mv7',
    title: 'Train Like an Athlete — Mental Toughness',
    category: 'strength',
    durationLabel: '11 min',
    channelHint: 'Athlete mindset talks',
    quote: 'Strong body, calm mind — show up even when nobody is watching.',
    youtubeQuery: 'athlete mental toughness gym motivation speech',
    accentGradient: 'from-green-700 via-teal-600 to-emerald-900',
  },
  {
    id: 'mv8',
    title: 'From Beginner to Confident Lifter',
    category: 'transformation',
    durationLabel: '13 min',
    channelHint: 'Beginner inspiration',
    quote: 'Everyone strong once walked into the gym for the very first time.',
    youtubeQuery: 'beginner gym confidence motivation transformation story',
    accentGradient: 'from-lime-700 via-green-700 to-emerald-800',
  },
  {
    id: 'mv9',
    title: 'Show Up on Hard Days — Daily Discipline',
    category: 'consistency',
    durationLabel: '7 min',
    channelHint: 'Short focus boost',
    quote: 'A 20-minute workout always beats zero.',
    youtubeQuery: 'show up on hard days fitness motivation short speech',
    accentGradient: 'from-emerald-700 via-green-600 to-green-900',
  },
];
