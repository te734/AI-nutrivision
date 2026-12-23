import React, { useMemo, useState } from 'react';
import {
  Calculator,
  ExternalLink,
  Plus,
  Search,
  ShoppingBag,
  ShoppingBasket,
  ShieldAlert,
  Youtube,
} from 'lucide-react';
import type { Goal, MealCategory, RecipeItem, UserProfile } from './types';
import { SafeImage } from './BrandAssets';
import type { TranslationBundle } from '../data/translations';
import {
  ALL_COUNTRIES,
  FOOD_SCAN_CATALOG,
  getAllRecipes,
  PRIMARY_CUISINES,
  RECIPE_STATS,
} from '../data/recipes';
import { blinkitUrl, swiggyUrl, ytSearchUrl, zomatoUrl } from '../utils/storage';

interface FoodsViewProps {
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

const CUISINE_BANNER = '/src/assets/images/global_cuisine_spread_1797940627141.jpg';
const PAGE_SIZE = 24;

export const FoodsView: React.FC<FoodsViewProps> = ({ user, t, onLogMeal, onNotify }) => {
  const [cuisineFilter, setCuisineFilter] = useState<string>(() =>
    user.preferredCuisine && (PRIMARY_CUISINES as readonly string[]).includes(user.preferredCuisine)
      ? user.preferredCuisine
      : 'All'
  );
  const [countryFilter, setCountryFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MealCategory>('all');
  const [goalFilter, setGoalFilter] = useState<'all' | Goal>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hideAllergies, setHideAllergies] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Quick custom weight / calorie estimator
  const [estDishIdx, setEstDishIdx] = useState(0);
  const [estGrams, setEstGrams] = useState(250);
  const [customOrder, setCustomOrder] = useState('');

  const allRecipes = useMemo(() => getAllRecipes(), []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const userAllergens = user.allergies.map((a) => a.toLowerCase());
    return allRecipes.filter((r) => {
      if (cuisineFilter !== 'All' && r.cuisine !== cuisineFilter) return false;
      if (countryFilter !== 'All' && r.country !== countryFilter) return false;
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (goalFilter !== 'all' && !r.goals.includes(goalFilter)) return false;
      if (hideAllergies && userAllergens.length > 0) {
        if (r.allergens.some((al) => userAllergens.includes(al.toLowerCase()))) return false;
      }
      if (q) {
        const hay = `${r.title} ${r.country} ${r.cuisine} ${r.ingredients.join(' ')} ${r.version}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allRecipes, cuisineFilter, countryFilter, categoryFilter, goalFilter, searchQuery, hideAllergies, user.allergies]);

  const displayed = filtered.slice(0, visibleCount);
  const preset = FOOD_SCAN_CATALOG[estDishIdx] ?? FOOD_SCAN_CATALOG[0];
  const estRatio = Math.max(20, estGrams) / 100;

  const handleLogRecipe = (r: RecipeItem) => {
    onLogMeal({
      name: r.title,
      cuisine: r.cuisine,
      category: r.category,
      grams: r.servingGrams,
      calories: r.calories,
      protein: r.protein,
      carbs: r.carbs,
      fat: r.fat,
      fiber: r.fiber,
    });
    onNotify(`Logged ${r.baseDish} (${r.calories} kcal)`);
  };

  const resetPaging = () => setVisibleCount(PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="relative rounded-3xl overflow-hidden shadow-sm bg-gradient-to-r from-green-100 via-emerald-50 to-white border border-green-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-green-700">
                {RECIPE_STATS.total.toLocaleString()} recipes · {RECIPE_STATS.countries} countries · 12 versions each
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1 text-green-950">
                Global recipe library
              </h1>
              <p className="text-sm text-slate-700 mt-2 max-w-xl">
                South Indian ({RECIPE_STATS.southIndian}) · North Indian ({RECIPE_STATS.northIndian}) · Italian ({RECIPE_STATS.italian}) · Korean ({RECIPE_STATS.korean}) · American ({RECIPE_STATS.american}) · UK ({RECIPE_STATS.uk}) plus every UN country.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={blinkitUrl('fresh vegetables and fruits')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-600 text-white text-xs font-bold hover:bg-green-700 transition-colors whitespace-nowrap"
              >
                <ShoppingBasket className="w-4 h-4" />
                {t.buyProduce}
              </a>
            </div>
          </div>
          <div className="lg:col-span-5 relative min-h-[160px]">
            <SafeImage
              src={CUISINE_BANNER}
              alt="South Indian millet dosa, Korean bibimbap, Italian caprese and fresh herb salad"
              className="w-full h-full object-cover"
              fallbackGradient="from-green-200 to-emerald-100"
            />
          </div>
        </div>
      </section>

      {/* Food weight / calorie estimator + Order any item */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-green-200 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Calculator className="w-4 h-4 text-green-700" />
            <h2 className="font-display text-base font-bold text-green-950">Quick portion &amp; calorie estimator</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5">
              <label className="block text-xs text-slate-600 mb-1" htmlFor="est-dish">Dish</label>
              <select
                id="est-dish"
                value={estDishIdx}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setEstDishIdx(idx);
                  setEstGrams(FOOD_SCAN_CATALOG[idx]?.defaultGrams ?? 250);
                }}
                className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm"
              >
                {FOOD_SCAN_CATALOG.map((item, idx) => (
                  <option key={item.name} value={idx}>{item.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs text-slate-600 mb-1" htmlFor="est-grams">Weight (grams)</label>
              <input
                id="est-grams"
                type="number"
                min={20}
                max={2000}
                value={estGrams}
                onChange={(e) => setEstGrams(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono tabular-nums"
              />
            </div>
            <div className="sm:col-span-4 flex items-center justify-between gap-2 bg-green-50 border border-green-200 rounded-xl px-3 h-10">
              <span className="font-mono text-sm font-bold text-green-800 tabular-nums">
                ~{Math.round(preset.kcalPer100g * estRatio)} kcal
              </span>
              <button
                type="button"
                onClick={() => {
                  onLogMeal({
                    name: preset.name,
                    cuisine: 'Estimated',
                    category: 'lunch',
                    grams: Math.max(20, estGrams),
                    calories: Math.round(preset.kcalPer100g * estRatio),
                    protein: Number((preset.proPer100g * estRatio).toFixed(1)),
                    carbs: Number((preset.carbPer100g * estRatio).toFixed(1)),
                    fat: Number((preset.fatPer100g * estRatio).toFixed(1)),
                    fiber: Number((preset.fibPer100g * estRatio).toFixed(1)),
                  });
                  onNotify(`Logged ${preset.name} (${estGrams}g)`);
                }}
                className="px-2.5 py-1 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Log
              </button>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Calories and portion weights are nutritional estimates (P {Math.round(preset.proPer100g * estRatio)}g · C {Math.round(preset.carbPer100g * estRatio)}g · F {Math.round(preset.fatPer100g * estRatio)}g · Fib {Math.round(preset.fibPer100g * estRatio)}g).
          </p>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-green-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShoppingBag className="w-4 h-4 text-green-700" />
              <h2 className="font-display text-base font-bold text-green-950">Order any item</h2>
            </div>
            <input
              value={customOrder}
              onChange={(e) => setCustomOrder(e.target.value)}
              placeholder="e.g. Ragi dosa, tofu bowl, berries…"
              className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm outline-none focus:border-green-600"
            />
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3">
            <a href={swiggyUrl(customOrder || 'healthy salad bowl')} target="_blank" rel="noopener noreferrer" className="h-9 rounded-lg bg-green-600 text-white text-xs font-semibold flex items-center justify-center hover:bg-green-700">Swiggy</a>
            <a href={zomatoUrl(customOrder || 'healthy salad bowl')} target="_blank" rel="noopener noreferrer" className="h-9 rounded-lg bg-green-100 text-green-900 text-xs font-semibold flex items-center justify-center hover:bg-green-200">Zomato</a>
            <a href={blinkitUrl(customOrder || 'fresh vegetables')} target="_blank" rel="noopener noreferrer" className="h-9 rounded-lg bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center hover:bg-emerald-800">Blinkit</a>
          </div>
        </div>
      </section>

      {/* Filters Toolbar */}
      <section className="rounded-3xl bg-white p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); resetPaging(); }}
              placeholder={t.searchRecipes}
              className="w-full h-11 rounded-xl border border-green-200 bg-green-50/50 pl-10 pr-4 text-sm outline-none focus:bg-white focus:border-green-500"
            />
          </div>
          <select
            aria-label="Filter by country"
            value={countryFilter}
            onChange={(e) => { setCountryFilter(e.target.value); setCuisineFilter('All'); resetPaging(); }}
            className="h-11 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm"
          >
            <option value="All">All 195 countries</option>
            {ALL_COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            aria-label="Filter by meal category"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value as 'all' | MealCategory); resetPaging(); }}
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
          >
            <option value="all">All meals</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="snack">Evening snack</option>
            <option value="dinner">Light dinner</option>
          </select>
          <select
            aria-label="Filter by health goal"
            value={goalFilter}
            onChange={(e) => { setGoalFilter(e.target.value as 'all' | Goal); resetPaging(); }}
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
          >
            <option value="all">All goals</option>
            <option value="weight_loss">Weight loss</option>
            <option value="weight_gain">Weight gain</option>
            <option value="maintain">Maintain</option>
            <option value="diabetes">Diabetic-friendly</option>
            <option value="pregnancy">Pregnancy</option>
            <option value="post_pregnancy">Post-pregnancy</option>
            <option value="skin_glow">Skin glow</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {PRIMARY_CUISINES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => { setCuisineFilter(c); setCountryFilter('All'); resetPaging(); }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  cuisineFilter === c
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'bg-green-50 text-green-900 border border-green-100 hover:bg-green-100'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
              <input
                type="checkbox"
                checked={hideAllergies}
                onChange={(e) => { setHideAllergies(e.target.checked); resetPaging(); }}
                className="accent-green-600 w-4 h-4 rounded"
              />
              Hide my allergens ({user.allergies.length})
            </label>
            <span className="font-mono text-green-800 tabular-nums">
              {filtered.length.toLocaleString()} matches
            </span>
          </div>
        </div>
      </section>

      {/* Recipe Cards Grid */}
      {displayed.length === 0 ? (
        <div className="rounded-3xl bg-white border border-green-200 p-10 text-center shadow-sm">
          <p className="font-display text-lg font-bold text-green-950">No recipes match those filters</p>
          <p className="text-sm text-slate-600 mt-1">Try clearing search text, switching country to All, or toggling allergy filtering.</p>
          <button
            type="button"
            onClick={() => {
              setCuisineFilter('All');
              setCountryFilter('All');
              setCategoryFilter('all');
              setGoalFilter('all');
              setSearchQuery('');
              resetPaging();
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-green-600 text-white text-xs font-semibold cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayed.map((r) => (
            <article
              key={r.id}
              className="rounded-2xl bg-white p-4 shadow-sm flex flex-col justify-between gap-3 border border-green-200 hover:border-green-400 transition-colors"
            >
              <div>
                <p className="text-[11px] font-medium text-green-700 capitalize">
                  {r.cuisine} · {r.category} · {r.prepMinutes} min
                </p>
                <h3 className="font-display text-base font-bold text-slate-900 mt-1 leading-snug">
                  {r.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{r.description}</p>

                <div className="mt-3 grid grid-cols-4 gap-2 text-center bg-green-50 border border-green-100 rounded-xl py-2 px-1 font-mono text-xs tabular-nums">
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
                    <p className="font-bold text-green-800">{r.fiber}g</p>
                    <p className="text-[10px] font-sans text-slate-600">fibre</p>
                  </div>
                </div>

                {r.allergens.length > 0 && (
                  <p className="mt-2 text-[11px] text-amber-800 flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    Contains: {r.allergens.join(', ')}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold">
                  <a
                    href={ytSearchUrl(`${r.baseDish} ${r.version} healthy recipe`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 rounded-lg bg-green-50 border border-green-200 text-green-900 hover:bg-green-100 flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Youtube className="w-3.5 h-3.5 text-rose-600" />
                    Video
                  </a>
                  <a
                    href={swiggyUrl(r.baseDish)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 rounded-lg bg-green-50 border border-green-200 text-green-900 hover:bg-green-100 flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    Swiggy
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={zomatoUrl(r.baseDish)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 rounded-lg bg-green-50 border border-green-200 text-green-900 hover:bg-green-100 flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    Zomato
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => handleLogRecipe(r)}
                  className="w-full h-9 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.logMeal} ({r.servingGrams}g)
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Load More */}
      {visibleCount < filtered.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="px-6 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold shadow-sm cursor-pointer"
          >
            {t.loadMore} ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
};
