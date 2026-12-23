import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_BASE64_BYTES = 5 * 1024 * 1024; // 5 MB raw image limit

const ALLOWED_LANGUAGES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  kn: 'Kannada',
  te: 'Telugu',
  ta: 'Tamil',
  ml: 'Malayalam',
  zh: 'Chinese',
  ko: 'Korean',
  ja: 'Japanese',
  es: 'Spanish',
};

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const FOOD_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    isFood: {
      type: 'boolean',
      description: 'True if the image contains food, a meal, a snack, fruit, vegetable, or drink.',
    },
    name: {
      type: 'string',
      description: 'Clear name of the dish or meal (e.g., "Masala Dosa with Sambar & Chutney" or "Grilled Chicken Salad").',
    },
    confidence: {
      type: 'number',
      description: 'Estimated recognition confidence from 0 to 100.',
    },
    estimatedGrams: {
      type: 'number',
      description: 'Estimated total visible weight of the meal portion in grams.',
    },
    calories: {
      type: 'number',
      description: 'Estimated total calories (kcal) for the visible portion.',
    },
    protein: {
      type: 'number',
      description: 'Estimated total protein in grams for the visible portion.',
    },
    carbs: {
      type: 'number',
      description: 'Estimated total carbohydrates in grams for the visible portion.',
    },
    fat: {
      type: 'number',
      description: 'Estimated total fat in grams for the visible portion.',
    },
    fiber: {
      type: 'number',
      description: 'Estimated total dietary fibre in grams for the visible portion.',
    },
    itemsDetected: {
      type: 'array',
      items: { type: 'string' },
      description: 'List of individual food items seen with rough quantities (e.g., "Idli (2 pcs)", "Sambar (1 bowl)").',
    },
    plateItems: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Individual food item on the plate.' },
          portion: { type: 'string', description: 'Estimated visible portion (e.g., "1 bowl", "2 pcs", "150g").' },
          grams: { type: 'number', description: 'Estimated weight in grams.' },
          calories: { type: 'number', description: 'Estimated calories (kcal) for this item.' },
          protein: { type: 'number', description: 'Estimated protein (g) for this item.' },
          carbs: { type: 'number', description: 'Estimated carbs (g) for this item.' },
          fat: { type: 'number', description: 'Estimated fat (g) for this item.' },
        },
        required: ['name', 'portion', 'grams', 'calories', 'protein', 'carbs', 'fat'],
      },
      description: 'Per-item nutrition breakdown for every distinct food item visible on the plate.',
    },
    isJunk: {
      type: 'boolean',
      description: 'True if predominantly ultra-processed, deep-fried fast food, sugary dessert, chips, or sugary drink.',
    },
    healthySwap: {
      type: 'string',
      description: 'If isJunk is true, suggest one realistic homemade healthy alternative; otherwise empty string.',
    },
    allergens: {
      type: 'array',
      items: { type: 'string' },
      description: 'Likely common allergens (e.g., Dairy, Gluten, Peanuts, Tree nuts, Soy, Eggs, Shellfish, Fish, Sesame).',
    },
    missingNutrients: {
      type: 'array',
      items: { type: 'string' },
      description: 'Up to 3 concise suggestions for nutrients that may be low in this meal (e.g., Fibre, Protein, Vitamins).',
    },
    healthNote: {
      type: 'string',
      description: 'One brief encouraging nutrition tip about this meal (max 22 words).',
    },
    ingredients: {
      type: 'array',
      items: { type: 'string' },
      description: 'Up to 6 fresh ingredients/vegetables/fruits needed to cook a healthy homemade version (for grocery ordering on Blinkit).',
    },
    recipeSteps: {
      type: 'array',
      items: { type: 'string' },
      description: '3 to 5 concise numbered-style cooking steps to prepare a healthy homemade version of this dish.',
    },
  },
  required: [
    'isFood',
    'name',
    'confidence',
    'estimatedGrams',
    'calories',
    'protein',
    'carbs',
    'fat',
    'fiber',
    'itemsDetected',
    'plateItems',
    'isJunk',
    'healthySwap',
    'allergens',
    'missingNutrients',
    'healthNote',
    'ingredients',
    'recipeSteps',
  ],
};

function clampNum(value: unknown, min: number, max: number, decimals = 0): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  const clamped = Math.min(max, Math.max(min, n));
  if (decimals <= 0) return Math.round(clamped);
  const factor = 10 ** decimals;
  return Math.round(clamped * factor) / factor;
}

function cleanStringArray(value: unknown, maxItems: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim().slice(0, 120))
    .slice(0, maxItems);
}

async function analyzeWithRetry(base64Data: string, mimeType: string, languageName: string) {
  const prompt =
    'Identify every distinct food item visible on this plate or in this image (including Indian, South Indian, North Indian, Asian, European, American, gym meals, snacks, desserts, fruits, and drinks). ' +
    'For EACH individual item on the plate, populate plateItems with its name, portion description, weight (grams), calories (kcal), protein (g), carbs (g), and fat (g). ' +
    'Also estimate the total visible portion weight in grams and calculate realistic total Calories (kcal), Protein (g), Carbs (g), Fat (g), and Fibre (g) for the entire visible serving, summing consistently with plateItems. ' +
    'Ensure Calories roughly match (protein*4 + carbs*4 + fat*9). ' +
    'Also provide up to 6 key grocery ingredients needed to cook a healthy homemade version and 3 to 5 short cooking steps. ' +
    `Write the dish name, healthNote, missingNutrients, healthySwap, and recipeSteps in ${languageName}. Keep ingredients concise in English so grocery search links work cleanly. ` +
    'If the image does not show food or drinks, set isFood to false, plateItems to [], and set nutrition values to 0.';

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are a careful nutritionist estimating portion weights and macronutrients from food photos. Be realistic and concise. Return strictly valid JSON matching the requested schema.',
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: base64Data,
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: FOOD_ANALYSIS_SCHEMA,
        },
        store: false,
      });
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (attempt === 0 && (status === 500 || status === 503 || status === 504)) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));

  app.post('/api/analyze-food', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'Food image analysis is not configured yet. Please check your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const body = req.body as { imageBase64?: unknown; mimeType?: unknown; language?: unknown } | undefined;
      if (!body || typeof body.imageBase64 !== 'string' || typeof body.mimeType !== 'string') {
        res.status(400).json({ error: 'Please provide a valid food image to analyse.' });
        return;
      }

      const rawLang = typeof body.language === 'string' ? body.language.trim().toLowerCase() : 'en';
      const languageName = ALLOWED_LANGUAGES[rawLang] ?? 'English';

      const mimeType = body.mimeType.trim().toLowerCase();
      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        res.status(400).json({
          error: 'Unsupported image type. Please upload a JPG, PNG, WebP, or GIF photo.',
        });
        return;
      }

      const rawInput = body.imageBase64.trim();
      const base64Data = rawInput.includes(',')
        ? rawInput.slice(rawInput.indexOf(',') + 1).replace(/\s+/g, '')
        : rawInput.replace(/\s+/g, '');

      const estimatedBytes = Math.floor((base64Data.length * 3) / 4);
      if (!base64Data) {
        res.status(400).json({ error: 'The uploaded image data could not be read. Please try another photo.' });
        return;
      }
      if (estimatedBytes > MAX_BASE64_BYTES) {
        res.status(413).json({ error: 'Image is too large. Please upload a photo smaller than 5 MB.' });
        return;
      }

      if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64Data)) {
        res.status(400).json({ error: 'The uploaded image data could not be read. Please try another photo.' });
        return;
      }

      const interaction = await analyzeWithRetry(base64Data, mimeType, languageName);
      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        res.status(502).json({ error: 'No analysis was returned for this image. Please try again.' });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(outputText) as Record<string, unknown>;
      } catch {
        res.status(502).json({ error: 'Could not read nutrition results. Please retry scanning the photo.' });
        return;
      }

      const isFood = Boolean(parsed.isFood);
      const result = {
        isFood,
        analyzedAt: new Date().toISOString(),
        name:
          typeof parsed.name === 'string' && parsed.name.trim()
            ? parsed.name.trim().slice(0, 120)
            : isFood
              ? 'Mixed meal'
              : 'Not a food item',
        confidence: clampNum(parsed.confidence, 0, 100, 0),
        estimatedGrams: isFood ? clampNum(parsed.estimatedGrams, 10, 3000, 0) : 0,
        calories: isFood ? clampNum(parsed.calories, 0, 6000, 0) : 0,
        protein: isFood ? clampNum(parsed.protein, 0, 400, 1) : 0,
        carbs: isFood ? clampNum(parsed.carbs, 0, 700, 1) : 0,
        fat: isFood ? clampNum(parsed.fat, 0, 400, 1) : 0,
        fiber: isFood ? clampNum(parsed.fiber, 0, 150, 1) : 0,
        itemsDetected: isFood ? cleanStringArray(parsed.itemsDetected, 12) : [],
        plateItems:
          isFood && Array.isArray(parsed.plateItems)
            ? parsed.plateItems
                .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
                .map((item) => ({
                  name: typeof item.name === 'string' ? item.name.trim().slice(0, 80) : 'Food item',
                  portion: typeof item.portion === 'string' ? item.portion.trim().slice(0, 40) : '1 serving',
                  grams: clampNum(item.grams, 5, 2000, 0),
                  calories: clampNum(item.calories, 0, 3000, 0),
                  protein: clampNum(item.protein, 0, 250, 1),
                  carbs: clampNum(item.carbs, 0, 400, 1),
                  fat: clampNum(item.fat, 0, 250, 1),
                }))
                .slice(0, 12)
            : [],
        isJunk: isFood ? Boolean(parsed.isJunk) : false,
        healthySwap:
          isFood && typeof parsed.healthySwap === 'string'
            ? parsed.healthySwap.trim().slice(0, 160)
            : '',
        allergens: isFood ? cleanStringArray(parsed.allergens, 10) : [],
        missingNutrients: isFood ? cleanStringArray(parsed.missingNutrients, 4) : [],
        healthNote:
          typeof parsed.healthNote === 'string'
            ? parsed.healthNote.trim().slice(0, 220)
            : '',
        ingredients: isFood ? cleanStringArray(parsed.ingredients, 8) : [],
        recipeSteps: isFood ? cleanStringArray(parsed.recipeSteps, 6) : [],
      };

      res.json(result);
    } catch (err: unknown) {
      const apiErr = err as { status?: number; message?: string };
      const status = apiErr?.status;
      if (status === 400 || status === 403) {
        res.status(502).json({
          error:
            'Image scanning could not authenticate with the vision service. Please verify your API key in Settings > Secrets.',
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error:
            'Too many image scans right now or quota reached. Please wait a moment and try again.',
        });
        return;
      }
      console.error('Food analysis error:', apiErr?.message || err);
      res.status(500).json({
        error: 'Unable to analyse this food image right now. Please try again or use the dish-name picker.',
      });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (indexFile.startsWith(distDir + path.sep) && fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('App build not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NutriVision server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
