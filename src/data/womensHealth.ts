export interface ConditionGuidance {
  id:
    | 'none'
    | 'pcos'
    | 'pcod'
    | 'hypothyroid'
    | 'hyperthyroid'
    | 'irregular'
    | 'light'
    | 'heavy'
    | 'painful';
  label: string;
  friendlyNote?: string;
  dietTips: string[];
  exerciseTips: string[];
  foodQueries: string[];
  youtubeQuery: string;
  safetyNote: string;
}

export const CYCLE_CONDITIONS: ConditionGuidance[] = [
  {
    id: 'none',
    label: 'None',
    friendlyNote: 'No concern selected — keep enjoying colourful seasonal vegetables, steady hydration, iron-rich lentils, and joyful daily movement!',
    dietTips: [
      'Rotate colourful fruits, leafy greens, and whole grains each day.',
      'Stay steady with 2–2.5L of water and herbal infusions like ginger or chamomile.',
      'Pair iron-rich lentils or spinach with vitamin C (lemon, amla, citrus).',
    ],
    exerciseTips: [
      'Mix brisk walking, light strength training, and stretching through the week.',
      'Listen to your energy — choose gentle yoga on lower-energy days.',
    ],
    foodQueries: ['Spinach dal bowl', 'Mixed berry yogurt parfait'],
    youtubeQuery: 'balanced hormone friendly yoga routine',
    safetyNote: 'Schedule routine annual check-ups if you ever notice sudden cycle changes.',
  },
  {
    id: 'pcos',
    label: 'PCOS',
    dietTips: [
      'Focus on low-GI carbohydrates: millets, oats, quinoa, legumes, and non-starchy veggies.',
      'Build every meal around 20g+ protein and healthy fats (flax, chia, walnuts).',
      'Limit sugary drinks and refined white flour; add spearmint or cinnamon tea.',
    ],
    exerciseTips: [
      'Strength training 3×/week improves insulin sensitivity effectively.',
      'Follow meals with a relaxed 10–15 minute walk.',
    ],
    foodQueries: ['Ragi millet dosa', 'Chickpea quinoa salad'],
    youtubeQuery: 'PCOS friendly strength and yoga workout',
    safetyNote: 'Consult a gynecologist or endocrinologist for personalized hormone testing and medical treatment.',
  },
  {
    id: 'pcod',
    label: 'PCOD',
    dietTips: [
      'Prioritize anti-inflammatory turmeric, ginger, leafy greens, berries, and omega-3 seeds.',
      'Keep dinner light, early, and rich in cooked vegetables plus dal or lean protein.',
      'Reduce deep-fried snacks and excessive caffeine.',
    ],
    exerciseTips: [
      'Combine moderate cardio (Zumba, brisk walk, cycling) with gentle core yoga.',
      'Aim for consistent 7–8 hours of sleep to steady cortisol.',
    ],
    foodQueries: ['Moong dal chilla', 'Roasted salmon & greens'],
    youtubeQuery: 'PCOD management yoga for beginners',
    safetyNote: 'See a doctor if periods remain absent for 3+ months, acne worsens rapidly, or weight shifts suddenly.',
  },
  {
    id: 'hypothyroid',
    label: 'Hypothyroid',
    dietTips: [
      'Include selenium & zinc sources: eggs, pumpkin seeds, lentils, sunflower seeds, fish.',
      'Cook cruciferous veggies (cabbage, broccoli, cauliflower) rather than eating huge raw amounts.',
      'Space high-calcium, iron, or soy foods away from thyroid medication (ask your doctor).',
    ],
    exerciseTips: [
      'Low-impact strength training and brisk walking support energy without over-fatigue.',
      'Gentle morning sun exposure and stretching.',
    ],
    foodQueries: ['Spinach ricotta frittata', 'Dal khichdi'],
    youtubeQuery: 'hypothyroid gentle yoga and walking workout',
    safetyNote: 'Always follow prescribed thyroid medication and regular TSH lab checks with your physician.',
  },
  {
    id: 'hyperthyroid',
    label: 'Hyperthyroid',
    dietTips: [
      'Choose nutrient-dense, calming meals: oats, whole grains, dairy, berries, nuts, leafy greens.',
      'Include adequate calcium and vitamin D foods to protect bone strength.',
      'Avoid excessive caffeine and very high-iodine supplements unless advised.',
    ],
    exerciseTips: [
      'Favor calm low-heart-rate movement: restorative yoga, slow walks, light mobility.',
      'Pause high-intensity cardio if resting heart rate feels elevated.',
    ],
    foodQueries: ['Oatmeal berry bowl', 'Curd rice pomegranate'],
    youtubeQuery: 'calming restorative yoga stress relief',
    safetyNote: 'Consult an endocrinologist promptly for heart palpitations, tremors, heat intolerance, or rapid weight loss.',
  },
  {
    id: 'irregular',
    label: 'Late / Irregular period',
    dietTips: [
      'Eat regular balanced meals so your body gets steady fuel and essential healthy fats.',
      'Include iron, folate, and warm spiced foods like ginger, sesame, and dates in moderation.',
      'Avoid extreme crash dieting or long accidental fasting.',
    ],
    exerciseTips: [
      'Choose rhythmic stress-reducing movement like yoga, dance, and easy walking.',
      'Track sleep and stress patterns alongside cycle dates.',
    ],
    foodQueries: ['Sesame lentil khichdi', 'Warm spiced oats'],
    youtubeQuery: 'yoga for regular periods pelvic circulation',
    safetyNote: 'Seek medical evaluation if you miss 3+ cycles, could be pregnant, or have sudden severe changes.',
  },
  {
    id: 'light',
    label: 'Low bleeding (light periods)',
    dietTips: [
      'Nourish with folate, iron, B12, and vitamin E: beetroot, pomegranate, spinach, almonds, lentils.',
      'Enjoy warm soups, cooked grains, and hydrating herbal teas.',
      'Ensure you are not under-eating relative to your daily activity.',
    ],
    exerciseTips: [
      'Gentle hip-opening stretches, brisk walking, and butterfly pose support pelvic blood flow.',
    ],
    foodQueries: ['Beetroot salad', 'Pomegranate curd bowl'],
    youtubeQuery: 'gentle hip opening yoga healthy circulation',
    safetyNote: 'Talk to a doctor if very light periods are new for you, occur alongside pelvic pain, or follow missed cycles.',
  },
  {
    id: 'heavy',
    label: 'Heavy bleeding',
    dietTips: [
      'Replenish iron with lentils, ragi, spinach, dates, raisins, lean meat or fish paired with lemon/citrus.',
      'Sip extra water and electrolyte-rich coconut water or clear vegetable broth.',
      'Keep meals calm and anti-inflammatory (ginger, turmeric, warm stews).',
    ],
    exerciseTips: [
      'Scale back to gentle stretching, slow walking, and legs-up-the-wall rest.',
      'Avoid strenuous inverted poses or exhausting HIIT on heavy days.',
    ],
    foodQueries: ['Ragi dosa sambar', 'Spinach lentil soup'],
    youtubeQuery: 'gentle rest yoga during heavy period',
    safetyNote: 'See a doctor urgently if soaking through a pad/tampon every hour for 2+ hours, passing large clots, or feeling dizzy.',
  },
  {
    id: 'painful',
    label: 'Painful periods',
    dietTips: [
      'Magnesium-rich foods help relax muscles: dark chocolate (70%+), pumpkin seeds, banana, almonds.',
      'Sip warm ginger, chamomile, or fennel tea for soothing comfort.',
      'Cut back on excess salt, alcohol, and deep-fried foods that worsen bloating.',
    ],
    exerciseTips: [
      'Gentle child’s pose, cat-cow, pelvic tilts, and warm heating-pad rest ease cramps.',
      'Short slow walks promote natural endorphin relief.',
    ],
    foodQueries: ['Ginger chamomile soup', 'Dark chocolate banana oats'],
    youtubeQuery: 'gentle yoga stretches for period cramps relief',
    safetyNote: 'Consult a gynecologist if pain stops daily work/school, gets steadily worse, or comes with fever.',
  },
];

export interface MoodSuggestion {
  id:
    | 'calm'
    | 'happy'
    | 'tired'
    | 'irritable'
    | 'craving_sweet'
    | 'craving_spicy'
    | 'bloated'
    | 'low';
  label: string;
  summary: string;
  swaps: string[];
  recipeQuery: string;
}

export const MOOD_SUGGESTIONS: MoodSuggestion[] = [
  {
    id: 'calm',
    label: 'Calm & steady',
    summary: 'Maintain balance with fibre-rich bowls and steady hydration.',
    swaps: ['Millet khichdi & sautéed greens', 'Cucumber mint infused water'],
    recipeQuery: 'Vegetable khichdi',
  },
  {
    id: 'happy',
    label: 'Energized & happy',
    summary: 'Great window for lean protein and a slightly more active workout.',
    swaps: ['Berry protein oat pancakes', 'Rainbow quinoa salad'],
    recipeQuery: 'Quinoa power bowl',
  },
  {
    id: 'tired',
    label: 'Low energy / tired',
    summary: 'Pair iron + vitamin C with slow-release complex carbs for gentle lift.',
    swaps: ['Poha with peanuts & lemon', 'Spinach lentil soup & wholewheat toast'],
    recipeQuery: 'Spinach lentil soup',
  },
  {
    id: 'irritable',
    label: 'Irritable / tense',
    summary: 'B6, magnesium, and warm calming drinks help steady mood swings.',
    swaps: ['Banana almond chia bowl', 'Warm chamomile tea & roasted pumpkin seeds'],
    recipeQuery: 'Overnight chia oats',
  },
  {
    id: 'craving_sweet',
    label: 'Craving sweet',
    summary: 'Satisfy sweet cravings naturally without sharp sugar crashes.',
    swaps: ['70% dark chocolate dipped strawberries', 'Warm baked cinnamon apple with Greek yogurt', 'Date & roasted almond cocoa energy bites'],
    recipeQuery: 'Berry yogurt parfait',
  },
  {
    id: 'craving_spicy',
    label: 'Craving spicy',
    summary: 'Enjoy bright bold spices with clean protein and gut-friendly fibre.',
    swaps: ['Tangy roasted chickpea chaat with chili-lime', 'Spicy kimchi tofu & veggie broth', 'Air-fried peri-peri paneer or sweet potato wedges'],
    recipeQuery: 'Chana chaat',
  },
  {
    id: 'bloated',
    label: 'Bloated',
    summary: 'Potassium-rich hydration and warm fennel/ginger calm water retention.',
    swaps: ['Warm pepper rasam or miso broth', 'Sliced papaya & soaked chia water'],
    recipeQuery: 'Pepper rasam',
  },
  {
    id: 'low',
    label: 'Low / moody',
    summary: 'Omega-3 fats, gentle sunlight, and warm comforting nourishment.',
    swaps: ['Baked salmon or walnut-flax oat bowl', 'Warm turmeric golden milk (unsweetened)'],
    recipeQuery: 'Baked salmon',
  },
];

export const SPECIAL_DIET_PLANS = {
  diabetic: {
    title: 'Diabetic-Friendly Low-GI Guide',
    summary: 'Built around slow-digesting millets, high-fibre legumes, non-starchy greens, and consistent meal spacing.',
    meals: [
      { slot: 'Breakfast', item: 'Moong Dal Chilla or Ragi Dosa with mint chutney (no sugary tea)' },
      { slot: 'Lunch', item: '1 bowl raw salad first, then dal/chana, sautéed greens, and small millet or brown rice portion' },
      { slot: 'Evening snack', item: 'Roasted chana / makhana or cucumber hummus sticks' },
      { slot: 'Light dinner', item: 'Clear vegetable soup + grilled paneer/tofu/fish or lauki dal' },
    ],
    tips: [
      'Take a gentle 10–15 minute walk after lunch and dinner.',
      'Pair every carbohydrate with protein, fibre, or healthy fat.',
      'Monitor blood sugar as advised by your doctor before making big diet changes.',
    ],
  },
  pregnancy: [
    {
      stage: 'Trimester 1 (Weeks 1–12)',
      focus: 'Folate, B6 for gentle nausea relief, hydration, and small frequent meals.',
      meals: ['Dry wholegrain toast with ginger tea', 'Spinach & lentil khichdi', 'Fresh citrus & roasted almonds', 'Warm mild soup with soft idli or rice'],
    },
    {
      stage: 'Trimester 2 (Weeks 13–26)',
      focus: 'Iron, calcium, vitamin D, omega-3 DHA, and steady protein for growth.',
      meals: ['Paneer or egg wholewheat wrap', 'Dal, curd, leafy greens & whole grain', 'Walnut berry yogurt bowl', 'Grilled fish or tofu with sweet potato & broccoli'],
    },
    {
      stage: 'Trimester 3 (Weeks 27–40)',
      focus: 'Compact nutrient-dense portions, fibre to prevent constipation, and plenty of water.',
      meals: ['Overnight oats with figs & chia', 'Small frequent rajma/chana vegetable bowls', 'Coconut water & soaked dates (if approved)', 'Early light dinner: palak soup & soft khichdi'],
    },
  ],
  postPregnancy: [
    {
      stage: '0–6 Weeks (Early Recovery)',
      focus: 'Warm, easy-to-digest, iron- and protein-rich traditional healing foods plus generous fluids.',
      meals: ['Warm jeera/ajwain oats or rice porridge', 'Moong dal khichdi with gentle ghee & cooked bottle gourd', 'Warm turmeric milk & soaked almonds', 'Light vegetable broth & steamed idli'],
      hydration: '3L+ warm water, soups & herbal fluids (confirm with OB/GYN)',
    },
    {
      stage: '6 Weeks–6 Months (Rebuilding)',
      focus: 'Sustained lactation calories, calcium, iron, omega-3s, and steady energy for new parents.',
      meals: ['Ragi/oats porridge with flax & nuts', 'Balanced dal, paneer/egg/lean chicken & greens', 'Makhana, boiled chickpeas or fruit smoothie', 'Wholewheat roti, palak paneer & light soup'],
      hydration: 'Sip a glass of water at every feeding or meal',
    },
    {
      stage: 'After 6 Months (Long-Term Vitality)',
      focus: 'Gradual sustainable core strength, balanced macros, and colourful family meals.',
      meals: ['Pesarattu or avocado egg toast', 'Global protein + veggie bowls (South/North Indian, Mediterranean)', 'Sprouts chaat or Greek yogurt berries', 'Light stir-fry tofu/fish & mixed greens'],
      hydration: '2.5–3L water daily',
    },
  ],
  skinGlow: [
    { title: 'ABC Antioxidant Juice', benefit: 'Apple, beetroot, carrot + lemon supports vibrant glow & iron', query: 'ABC juice recipe skin glow' },
    { title: 'Berry Chia Parfait', benefit: 'Vitamin C + omega-3s for skin barrier hydration', query: 'berry chia yogurt parfait' },
    { title: 'Moringa & Spinach Dal', benefit: 'Chlorophyll, folate, and plant protein for natural radiance', query: 'moringa spinach dal recipe' },
    { title: 'Citrus Cucumber Mint Infused Water', benefit: 'Crisp hydration and antioxidants throughout the day', query: 'cucumber citrus infused water' },
  ],
};
