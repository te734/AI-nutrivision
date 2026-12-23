# NutriVision — Run Locally in VS Code

NutriVision is a full-stack nutrition, fitness, global recipe library, gym recipes & YouTube motivation hub, and AI plate food scanner powered by React, Vite, Express, and the Gemini API.

## 1. Prerequisites
- **Node.js 20+** (download from https://nodejs.org)
- **VS Code** (https://code.visualstudio.com)
- A **Gemini API Key** (from Google AI Studio) for the AI plate food scanner

## 2. Open & Install in VS Code
1. Download/extract or clone this project folder.
2. Open **VS Code** → **File → Open Folder…** and select the project folder.
3. Open the VS Code terminal (**Terminal → New Terminal**) and run:

```bash
npm install
```

## 3. Configure Environment Variables
1. Duplicate `.env.example` and rename the copy to `.env` in the root folder.
2. Add your API key inside `.env`:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

## 4. Run the App
In the VS Code terminal, run:

```bash
npm run dev
```

Open **http://localhost:3000** in your browser. Both the frontend and the `/api/analyze-food` backend run together on port `3000`.

## 5. Production Build
```bash
npm run build
npm start
```

## Main Features
- **Post-Login Setup**: Right after logging in or registering, review & customize your **BMI**, **Daily Calorie Target** (auto or custom kcal), **Meal Library** cuisine & allergy filters, and jump straight to the **Food Scanner**.
- **AI Plate Food Scanner**: Upload a plate photo or use the live camera to detect every food item on the plate and view both **total** and **item-by-item Calories, Protein, Carbs, Fat, and Fibre**.
- **Gym Hub**: Includes workout timers, equipment guide, **High-Protein Gym Food Recipes** (pre-workout, post-workout, muscle gain, lean cut with log-meal & Blinkit/YouTube links), and **YouTube Gym Motivation Videos**.
- **Global Recipe Library & Cycle Wellness**: Explore 10,000+ recipes across 195 countries and track women's cycle care in 10 languages.
