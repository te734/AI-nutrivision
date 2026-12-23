import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Droplets,
  ExternalLink,
  Flame,
  ImagePlus,
  Info,
  Leaf,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  Wheat,
  Youtube,
  Dumbbell,
  CalendarDays,
  ChefHat,
  ShoppingBasket,
} from 'lucide-react';
import type { MealCategory, UserProfile } from './types';
import type { TranslationBundle } from '../data/translations';
import { FOOD_SCAN_CATALOG, type FoodEstimatePreset } from '../data/recipes';
import { blinkitUrl, calculateCalorieTarget, getTodayKey, swiggyUrl, ytSearchUrl, zomatoUrl } from '../utils/storage';

interface ScanViewProps {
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

export interface PlateItemAnalysis {
  name: string;
  portion: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface ScanApiResponse {
  isFood: boolean;
  analyzedAt?: string;
  name: string;
  confidence: number;
  estimatedGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  itemsDetected: string[];
  plateItems?: PlateItemAnalysis[];
  isJunk: boolean;
  healthySwap: string;
  allergens: string[];
  missingNutrients: string[];
  healthNote: string;
  ingredients?: string[];
  recipeSteps?: string[];
}

interface DetectionResult {
  label: string;
  confidence: number;
  preset: FoodEstimatePreset;
  source: 'vision_upload' | 'vision_camera' | 'picker';
  itemsDetected: string[];
  plateItems: PlateItemAnalysis[];
  missingNutrients: string[];
  healthNote: string;
  ingredients: string[];
  recipeSteps: string[];
  scannedAt: string;
}

function resizeImageToDataUrl(img: HTMLImageElement, maxSide = 1024): string {
  const w = img.naturalWidth || img.width || 640;
  const h = img.naturalHeight || img.height || 480;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const targetW = Math.max(1, Math.round(w * scale));
  const targetH = Math.max(1, Math.round(h * scale));
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas.toDataURL('image/jpeg', 0.86);
}

const SUPPORTED_UPLOAD_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:')) {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = window.setTimeout(() => reject(new Error('Image decoding timed out.')), 10000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('Browser could not decode this image format.'));
    };
    img.src = src;
  });
}

async function prepareImageForScan(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  const rawDataUrl = await readFileAsDataUrl(file);
  try {
    const img = await loadImageElement(rawDataUrl);
    const resized = resizeImageToDataUrl(img, 1024);
    return { dataUrl: resized, mimeType: 'image/jpeg' };
  } catch {
    const detectedMime = rawDataUrl.slice(5, rawDataUrl.indexOf(';')).toLowerCase();
    const fallbackMime = SUPPORTED_UPLOAD_MIMES.has(detectedMime)
      ? detectedMime
      : SUPPORTED_UPLOAD_MIMES.has(file.type.toLowerCase())
        ? file.type.toLowerCase()
        : '';
    if (fallbackMime) {
      return { dataUrl: rawDataUrl, mimeType: fallbackMime };
    }
    throw new Error(
      'This photo format (such as HEIC) could not be read here. Please upload a JPG, PNG, or WebP photo.'
    );
  }
}

function apiResultToDetection(
  data: ScanApiResponse,
  source: 'vision_upload' | 'vision_camera'
): DetectionResult {
  const grams = Math.max(10, data.estimatedGrams || 200);
  const per100 = 100 / grams;
  return {
    label: data.name,
    confidence: data.confidence,
    source,
    itemsDetected: data.itemsDetected || [],
    plateItems: Array.isArray(data.plateItems) ? data.plateItems : [],
    missingNutrients: data.missingNutrients || [],
    healthNote: data.healthNote || '',
    ingredients: data.ingredients || [],
    recipeSteps: data.recipeSteps || [],
    scannedAt: data.analyzedAt || new Date().toISOString(),
    preset: {
      name: data.name,
      kcalPer100g: Math.max(0, data.calories * per100),
      proPer100g: Math.max(0, data.protein * per100),
      carbPer100g: Math.max(0, data.carbs * per100),
      fatPer100g: Math.max(0, data.fat * per100),
      fibPer100g: Math.max(0, data.fiber * per100),
      defaultGrams: grams,
      isJunk: data.isJunk,
      allergens: data.allergens || [],
      healthySwap: data.healthySwap || undefined,
    },
  };
}

export const ScanView: React.FC<ScanViewProps> = ({ user, t, onLogMeal, onNotify }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const uploadImgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef(0);

  const [scanMode, setScanMode] = useState<'upload' | 'camera'>('upload');
  const [promptOpen, setPromptOpen] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [detection, setDetection] = useState<DetectionResult | null>(null);
  const [grams, setGrams] = useState(220);
  const [mealCategory, setMealCategory] = useState<MealCategory>('lunch');
  const [pickerSearch, setPickerSearch] = useState('');

  // Uploaded image state
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [dragging, setDragging] = useState(false);
  const [lastDataUrl, setLastDataUrl] = useState<string | null>(null);
  const [lastMimeType, setLastMimeType] = useState<string>('image/jpeg');

  const dailyGoalKcal = useMemo(() => calculateCalorieTarget(user), [user]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (uploadedUrl && uploadedUrl.startsWith('blob:')) URL.revokeObjectURL(uploadedUrl);
    };
  }, [uploadedUrl]);

  const analyzeImageDataUrl = async (
    dataUrl: string,
    source: 'vision_upload' | 'vision_camera',
    mimeType = 'image/jpeg'
  ) => {
    const reqId = ++requestIdRef.current;
    setAnalyzing(true);
    setErrorMessage(null);
    setStatusMessage('Scanning food plate for calories, protein, carbs, fat & fibre…');

    try {
      const response = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType,
          language: user.language,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as Partial<ScanApiResponse> & {
        error?: string;
      };

      if (reqId !== requestIdRef.current) return;

      if (!response.ok) {
        setAnalyzing(false);
        setDetection(null);
        setStatusMessage(null);
        setErrorMessage(
          payload.error ||
            'Could not analyse this photo right now. Please try again or choose your dish below.'
        );
        return;
      }

      if (!payload.isFood) {
        setAnalyzing(false);
        setDetection(null);
        setStatusMessage(null);
        setErrorMessage(
          payload.healthNote ||
            'This image does not look like food. Please upload a clear photo of a meal, snack, fruit, or drink.'
        );
        return;
      }

      const nextDetection = apiResultToDetection(payload as ScanApiResponse, source);
      setDetection(nextDetection);
      setGrams(nextDetection.preset.defaultGrams);
      setAnalyzing(false);
      setStatusMessage(
        `Scanned "${nextDetection.label}" (~${payload.calories ?? 0} kcal, ${payload.protein ?? 0}g protein, ${payload.carbs ?? 0}g carbs, ${payload.fat ?? 0}g fat).`
      );
      onNotify(`Scanned: ${nextDetection.label}`);
    } catch {
      if (reqId !== requestIdRef.current) return;
      setAnalyzing(false);
      setDetection(null);
      setStatusMessage(null);
      setErrorMessage(
        'Network error while scanning the image. Please check your connection and try again, or pick a dish below.'
      );
    }
  };

  const handleSelectedFile = async (file: File | undefined | null) => {
    if (!file) return;
    const isImageFile =
      file.type.startsWith('image/') ||
      /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(file.name);
    if (!isImageFile) {
      setErrorMessage('Please select a valid image file (JPG, PNG, WebP, or GIF).');
      return;
    }

    stopCamera();
    if (uploadedUrl && uploadedUrl.startsWith('blob:')) {
      URL.revokeObjectURL(uploadedUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    setUploadedUrl(previewUrl);
    setUploadedFileName(file.name);
    setScanMode('upload');
    setDetection(null);
    setErrorMessage(null);
    setAnalyzing(true);
    setStatusMessage('Preparing photo and starting nutrition scan…');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    try {
      const prepared = await prepareImageForScan(file);
      setLastDataUrl(prepared.dataUrl);
      setLastMimeType(prepared.mimeType);
      setUploadedUrl((prev) => {
        if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return prepared.dataUrl;
      });
      await analyzeImageDataUrl(prepared.dataUrl, 'vision_upload', prepared.mimeType);
    } catch (err) {
      setAnalyzing(false);
      setStatusMessage(null);
      setErrorMessage(
        (err as Error).message ||
          'Could not read the uploaded image. Please try another JPG, PNG, or WebP photo.'
      );
    }
  };

  const clearUploadedImage = () => {
    requestIdRef.current++;
    if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    setUploadedUrl(null);
    setUploadedFileName('');
    setLastDataUrl(null);
    setDetection(null);
    setAnalyzing(false);
    setErrorMessage(null);
    setStatusMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startLiveCamera = async () => {
    setPromptOpen(false);
    setScanMode('camera');
    setErrorMessage(null);
    setStatusMessage('Requesting camera permission…');
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMessage('Camera API is unavailable here. Upload a food photo or pick a dish below.');
      setStatusMessage(null);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setStatusMessage('Point your camera at a meal and tap "Scan photo" to calculate calories & macros.');
    } catch (err) {
      setCameraActive(false);
      setStatusMessage(null);
      setErrorMessage(
        `Camera permission declined or unavailable (${(err as Error).message}). Upload an image instead.`
      );
    }
  };

  const captureAndScanCamera = async () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      setErrorMessage('Camera feed is still starting. Wait a second and tap Scan photo again.');
      return;
    }
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    const scale = Math.min(1, 1024 / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    setLastDataUrl(dataUrl);
    await analyzeImageDataUrl(dataUrl, 'vision_camera');
  };

  const pickerFiltered = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return FOOD_SCAN_CATALOG;
    return FOOD_SCAN_CATALOG.filter((p) => p.name.toLowerCase().includes(q));
  }, [pickerSearch]);

  const activePreset = detection?.preset ?? null;
  const safeGrams = Math.max(10, grams || 0);
  const ratio = safeGrams / 100;
  const estKcal = activePreset ? Math.round(activePreset.kcalPer100g * ratio) : 0;
  const estPro = activePreset ? Number((activePreset.proPer100g * ratio).toFixed(1)) : 0;
  const estCarb = activePreset ? Number((activePreset.carbPer100g * ratio).toFixed(1)) : 0;
  const estFat = activePreset ? Number((activePreset.fatPer100g * ratio).toFixed(1)) : 0;
  const estFib = activePreset ? Number((activePreset.fibPer100g * ratio).toFixed(1)) : 0;

  // Macro energy percentages for visual bar clarity
  const macroKcalTotal = Math.max(1, estPro * 4 + estCarb * 4 + estFat * 9);
  const proPct = activePreset ? Math.round(((estPro * 4) / macroKcalTotal) * 100) : 0;
  const carbPct = activePreset ? Math.round(((estCarb * 4) / macroKcalTotal) * 100) : 0;
  const fatPct = activePreset ? Math.max(0, 100 - proPct - carbPct) : 0;
  const calDailyPct = activePreset ? Math.min(100, Math.round((estKcal / dailyGoalKcal) * 100)) : 0;
  const fiberDailyPct = activePreset ? Math.min(100, Math.round((estFib / 28) * 100)) : 0;

  const missingNutrients = useMemo(() => {
    if (!activePreset) return [];
    if (detection?.missingNutrients && detection.missingNutrients.length > 0) {
      return detection.missingNutrients;
    }
    const list: string[] = [];
    if (estFib < 5) list.push('Fibre (add leafy greens, sprouts, or chia)');
    if (estPro < 12) list.push('Protein (add dal, paneer, eggs, tofu, or yogurt)');
    if (activePreset.isJunk || estFib < 4) {
      list.push('Vitamins & antioxidants (pair with citrus, berries, or salad)');
    }
    return list;
  }, [activePreset, detection, estFib, estPro]);

  const matchedAllergens = useMemo(() => {
    if (!activePreset) return [];
    return activePreset.allergens.filter((a) =>
      user.allergies.map((u) => u.toLowerCase()).includes(a.toLowerCase())
    );
  }, [activePreset, user.allergies]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-r from-green-100 via-emerald-50 to-white border border-green-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-green-700">
              Upload any food photo · Instant nutrition cards · Live camera
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1 text-green-950">
              Smart food scanner
            </h1>
            <p className="text-sm text-slate-700 mt-2 max-w-2xl">
              Upload any meal, fruit, snack, or Indian dish photo to instantly get Calories, Protein, Carbs, Fat, and Fibre cards with junk-food swaps and allergen alerts.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-green-200 shrink-0 self-start">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                setScanMode('upload');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                scanMode === 'upload'
                  ? 'bg-green-600 text-white shadow-sm'
                  : 'text-green-900 hover:bg-green-50'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Upload image
            </button>
            <button
              type="button"
              onClick={() => setScanMode('camera')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                scanMode === 'camera'
                  ? 'bg-green-600 text-white shadow-sm'
                  : 'text-green-900 hover:bg-green-50'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              Live camera
            </button>
          </div>
        </div>
      </section>

      {/* Main Upload / Camera Stage + Meal Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-green-200 overflow-hidden shadow-sm flex flex-col justify-between min-h-[340px] relative">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleSelectedFile(e.target.files?.[0])}
            className="sr-only"
            aria-label="Upload food photo"
          />

          {scanMode === 'upload' && !uploadedUrl && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleSelectedFile(e.dataTransfer.files?.[0]);
              }}
              className={`flex-1 m-4 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-8 text-center transition-colors ${
                dragging
                  ? 'border-green-600 bg-green-100/70'
                  : 'border-green-300 bg-green-50/60'
              }`}
            >
              <div className="w-16 h-16 rounded-2xl bg-white border border-green-200 flex items-center justify-center mb-4 shadow-sm">
                <ImagePlus className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="font-display text-lg font-bold text-green-950">
                Upload any food image
              </h2>
              <p className="text-xs text-slate-600 mt-1 max-w-sm">
                Drag and drop or select a JPG, PNG, or WebP photo. We automatically scan the dish and show Calories, Protein, Carbs, Fat, and Fibre cards.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-5 px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Choose image
              </button>
            </div>
          )}

          {scanMode === 'upload' && uploadedUrl && (
            <div className="flex-1 flex flex-col">
              <div className="relative flex-1 bg-green-50 flex items-center justify-center min-h-[270px] max-h-[400px] overflow-hidden">
                <img
                  ref={uploadImgRef}
                  src={uploadedUrl}
                  alt={uploadedFileName || 'Uploaded meal preview'}
                  onError={() => {
                    if (!analyzing) {
                      setErrorMessage('Preview could not display this format. Please upload a JPG, PNG, or WebP photo.');
                    }
                  }}
                  className="max-h-[400px] w-full object-contain"
                />
                {analyzing && (
                  <div className="absolute inset-0 bg-green-950/45 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2.5 text-white p-4 text-center">
                    <Loader2 className="w-9 h-9 animate-spin text-green-200" />
                    <p className="font-display text-base font-bold">Scanning your meal…</p>
                    <p className="text-xs text-green-100">
                      Calculating Calories, Protein, Carbs, Fat &amp; Fibre
                    </p>
                  </div>
                )}
              </div>
              <div className="px-4 py-3 bg-white border-t border-green-100 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-green-950 truncate max-w-[230px]">
                    {uploadedFileName || 'Uploaded image'}
                  </p>
                  <p className="text-slate-600 truncate">
                    {analyzing
                      ? 'Analysing nutrition…'
                      : errorMessage
                        ? 'Scan needs attention'
                        : detection?.source === 'vision_upload'
                          ? `${detection.label} · ${detection.confidence}% match`
                          : statusMessage ?? 'Ready'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {lastDataUrl && !analyzing && (
                    <button
                      type="button"
                      onClick={() => analyzeImageDataUrl(lastDataUrl, 'vision_upload', lastMimeType)}
                      className="px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {detection ? 'Re-scan' : 'Scan plate'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-green-100 text-green-900 hover:bg-green-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={clearUploadedImage}
                    aria-label="Remove uploaded image"
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          )}

          {scanMode === 'camera' && (
            <div className="flex-1 flex flex-col justify-between min-h-[340px] relative bg-green-50/70">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full h-full object-cover min-h-[320px] ${cameraActive ? 'block' : 'hidden'}`}
              />

              {!cameraActive && (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-green-200 flex items-center justify-center mb-4 shadow-sm">
                    <Camera className="w-8 h-8 text-green-600" />
                  </div>
                  <h2 className="font-display text-lg font-bold text-green-950">Live camera scan</h2>
                  <p className="text-xs text-slate-600 mt-1 max-w-sm">
                    Point your camera directly at a plate and snap a frame to get full Calories, Protein, Carbs, Fat, and Fibre cards.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPromptOpen(true)}
                    className="mt-5 px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    {t.startCamera}
                  </button>
                </div>
              )}

              {cameraActive && (
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 bg-white/95 backdrop-blur-sm border border-green-200 text-slate-900 px-4 py-2.5 rounded-2xl shadow-sm">
                  <div className="text-xs min-w-0">
                    <p className="font-semibold text-green-950 truncate">
                      {analyzing
                        ? 'Scanning photo…'
                        : detection
                          ? `${detection.label} (${detection.confidence}%)`
                          : 'Ready to scan'}
                    </p>
                    <p className="text-[11px] text-slate-600 truncate">
                      {statusMessage || 'Tap Scan photo to analyse your plate.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={analyzing}
                      onClick={captureAndScanCamera}
                      className="px-3.5 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {analyzing ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      Scan photo
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <CameraOff className="w-3.5 h-3.5" />
                      {t.stopCamera}
                    </button>
                  </div>
                </div>
              )}

              {promptOpen && (
                <div className="absolute inset-0 bg-green-950/60 backdrop-blur-sm flex items-center justify-center p-6 z-10">
                  <div className="max-w-sm rounded-2xl bg-white text-slate-900 p-5 space-y-3 shadow-xl border border-green-200">
                    <h3 className="font-display text-base font-bold text-green-950">
                      Camera permission required
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      NutriVision will turn on your camera so you can snap a meal photo and estimate calories, protein, carbs, fat, and fibre.
                    </p>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setPromptOpen(false)}
                        className="px-3.5 py-2 rounded-xl bg-green-50 text-xs font-semibold text-green-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={startLiveCamera}
                        className="px-4 py-2 rounded-xl bg-green-600 text-xs font-bold text-white cursor-pointer"
                      >
                        Allow camera
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Summary & Controls Card */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
          {errorMessage ? (
            <div className="my-auto rounded-2xl bg-rose-50 border border-rose-200 p-5 text-center space-y-3">
              <AlertTriangle className="w-7 h-7 text-rose-600 mx-auto" />
              <p className="font-display text-base font-bold text-rose-900">
                Could not complete scan
              </p>
              <p className="text-xs text-rose-800 leading-relaxed">{errorMessage}</p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {lastDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      analyzeImageDataUrl(
                        lastDataUrl,
                        scanMode === 'camera' ? 'vision_camera' : 'vision_upload',
                        lastMimeType
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-green-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Try again
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-white border border-rose-200 text-rose-800 text-xs font-semibold cursor-pointer"
                >
                  Upload another photo
                </button>
              </div>
            </div>
          ) : analyzing ? (
            <div className="my-auto text-center py-10 space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-green-600 mx-auto" />
              <p className="font-display text-base font-bold text-green-950">
                Analysing your food photo…
              </p>
              <p className="text-xs text-slate-600 max-w-xs mx-auto">
                Identifying dishes and estimating portion weight, Calories, Protein, Carbs, Fat, and Fibre.
              </p>
            </div>
          ) : !activePreset ? (
            <div className="my-auto text-center py-8 space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-green-50 border border-green-200 flex items-center justify-center mx-auto mb-2">
                <Sparkles className="w-6 h-6 text-green-600" />
              </div>
              <p className="font-display text-base font-bold text-green-950">
                Upload a meal to see nutrition cards
              </p>
              <p className="text-xs text-slate-600 max-w-xs mx-auto">
                Drop any food image on the left, snap from your live camera, or pick a dish below to view dedicated Calories, Protein, Carbs, Fat, and Fibre cards.
              </p>
              {statusMessage && (
                <p className="mt-3 text-xs text-green-900 bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                  {statusMessage}
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-green-700 flex flex-wrap items-center gap-1.5">
                      <span>
                        {detection?.source === 'vision_upload'
                          ? `Image scan · ${detection.confidence}% match`
                          : detection?.source === 'vision_camera'
                            ? `Camera scan · ${detection.confidence}% match`
                            : 'Selected from dish picker'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                        <CalendarDays className="w-3 h-3 text-green-700" />
                        {new Intl.DateTimeFormat(user.language || 'en', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(new Date(detection?.scannedAt || Date.now()))}{' '}
                        ({getTodayKey()})
                      </span>
                    </p>
                    <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5 leading-snug">
                      {activePreset.name}
                    </h2>
                  </div>
                  {activePreset.isJunk ? (
                    <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />
                  )}
                </div>

                {/* Instant Plate Totals (Calories, Protein, Carbs, Fat) */}
                <div className="grid grid-cols-4 gap-2 text-center bg-green-50 border border-green-200 rounded-2xl p-2.5 font-mono tabular-nums">
                  <div>
                    <p className="text-base sm:text-lg font-extrabold text-green-950">{estKcal}</p>
                    <p className="text-[10px] font-sans font-semibold text-slate-600">kcal</p>
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-extrabold text-green-700">{estPro}g</p>
                    <p className="text-[10px] font-sans font-semibold text-slate-600">Protein</p>
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-extrabold text-emerald-700">{estCarb}g</p>
                    <p className="text-[10px] font-sans font-semibold text-slate-600">Carbs</p>
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-extrabold text-lime-700">{estFat}g</p>
                    <p className="text-[10px] font-sans font-semibold text-slate-600">Fat</p>
                  </div>
                </div>

                {/* Detected items breakdown */}
                {detection?.itemsDetected && detection.itemsDetected.length > 0 && (
                  <div className="rounded-xl bg-green-50/70 border border-green-100 p-3">
                    <p className="text-[11px] font-bold text-green-900 mb-1.5">
                      Items spotted on plate
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {detection.itemsDetected.map((item) => (
                        <span
                          key={item}
                          className="text-[11px] font-medium bg-white border border-green-200 text-slate-800 px-2 py-0.5 rounded-lg"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {detection?.healthNote && (
                  <p className="text-xs text-green-900 bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                    {detection.healthNote}
                  </p>
                )}

                {/* Portion + Meal Slot Controls */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      className="block text-[11px] font-semibold text-slate-600 mb-1"
                      htmlFor="scan-grams"
                    >
                      Portion weight (g)
                    </label>
                    <input
                      id="scan-grams"
                      type="number"
                      min={10}
                      max={3000}
                      value={grams}
                      onChange={(e) => setGrams(Number(e.target.value))}
                      className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-3 text-sm font-mono font-semibold text-green-950 tabular-nums outline-none focus:bg-white focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label
                      className="block text-[11px] font-semibold text-slate-600 mb-1"
                      htmlFor="scan-slot"
                    >
                      Log as meal
                    </label>
                    <select
                      id="scan-slot"
                      value={mealCategory}
                      onChange={(e) => setMealCategory(e.target.value as MealCategory)}
                      className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 px-2.5 text-sm font-medium text-slate-800 outline-none focus:bg-white focus:border-green-500"
                    >
                      <option value="breakfast">Breakfast</option>
                      <option value="lunch">Lunch</option>
                      <option value="snack">Evening snack</option>
                      <option value="dinner">Light dinner</option>
                    </select>
                  </div>
                </div>

                {/* Junk Food Warning */}
                {activePreset.isJunk && (
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 space-y-2">
                    <p className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      High-calorie / junk food detected — enjoy occasionally
                    </p>
                    {activePreset.healthySwap && (
                      <>
                        <p className="text-xs text-rose-900">
                          Healthier homemade swap: <strong>{activePreset.healthySwap}</strong>
                        </p>
                        <div className="flex flex-wrap gap-2 pt-0.5 text-[11px] font-semibold">
                          <a
                            href={ytSearchUrl(`${activePreset.healthySwap} healthy recipe`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-rose-600 text-white inline-flex items-center gap-1"
                          >
                            <Youtube className="w-3.5 h-3.5" /> Recipe video
                          </a>
                          <a
                            href={swiggyUrl(activePreset.healthySwap)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-green-700 text-white inline-flex items-center gap-1"
                          >
                            Swiggy <ExternalLink className="w-3 h-3" />
                          </a>
                          <a
                            href={zomatoUrl(activePreset.healthySwap)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-green-100 text-green-900 inline-flex items-center gap-1"
                          >
                            Zomato <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Allergen Warning */}
                {(activePreset.allergens.length > 0 || matchedAllergens.length > 0) && (
                  <div
                    className={`rounded-xl px-3 py-2 text-xs flex items-start gap-2 ${
                      matchedAllergens.length > 0
                        ? 'bg-rose-100 text-rose-900 font-semibold'
                        : 'bg-green-50 border border-green-200 text-green-900'
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      {matchedAllergens.length > 0
                        ? `Allergen alert for your profile: ${matchedAllergens.join(', ')}`
                        : `Possible allergens: ${activePreset.allergens.join(', ')}`}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onLogMeal({
                    name: activePreset.name,
                    cuisine:
                      detection?.source === 'vision_upload'
                        ? 'Photo Scan'
                        : detection?.source === 'vision_camera'
                          ? 'Camera Scan'
                          : 'Dish Picker',
                    category: mealCategory,
                    grams: safeGrams,
                    calories: estKcal,
                    protein: estPro,
                    carbs: estCarb,
                    fat: estFat,
                    fiber: estFib,
                  });
                  onNotify(`Logged ${activePreset.name} (~${estKcal} kcal)`);
                }}
                className="w-full h-11 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" />
                {t.logMeal} (~{estKcal} kcal)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Dedicated Nutrition Breakdown Cards (Calories, Protein, Carbs, Fat, Fibre) */}
      {activePreset && !analyzing && !errorMessage && (
        <section className="space-y-3" aria-label="Scanned nutrition cards">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-green-950">
                Nutrition breakdown cards
              </h2>
              <p className="text-xs text-slate-600">
                Estimated values for <strong>{safeGrams}g</strong> of {activePreset.name}. Adjust portion weight above to update every card live.
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-green-800 bg-green-100 border border-green-200 px-3 py-1 rounded-xl tabular-nums">
              {calDailyPct}% of ~{dailyGoalKcal} kcal goal
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {/* Calories Card */}
            <div className="col-span-2 sm:col-span-1 rounded-2xl bg-green-600 text-white p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-green-100">Calories</span>
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                  <Flame className="w-4 h-4 text-white" />
                </div>
              </div>
              <div>
                <p className="font-mono text-3xl font-extrabold tabular-nums leading-none">
                  {estKcal}
                </p>
                <p className="text-xs text-green-100 mt-1">kcal total energy</p>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-300"
                    style={{ width: `${calDailyPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-green-100 tabular-nums">
                  {calDailyPct}% of daily goal
                </p>
              </div>
            </div>

            {/* Protein Card */}
            <div className="rounded-2xl bg-white border border-green-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-green-800">Protein</span>
                <div className="w-8 h-8 rounded-xl bg-green-100 flex items-center justify-center">
                  <Dumbbell className="w-4 h-4 text-green-700" />
                </div>
              </div>
              <div>
                <p className="font-mono text-3xl font-extrabold text-green-950 tabular-nums leading-none">
                  {estPro}
                  <span className="text-base font-bold text-green-700 ml-0.5">g</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  ~{Math.round(estPro * 4)} kcal from protein
                </p>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded-full bg-green-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-green-600 transition-all duration-300"
                    style={{ width: `${Math.min(100, proPct)}%` }}
                  />
                </div>
                <p className="text-[11px] font-medium text-green-800 tabular-nums">
                  {proPct}% of calories
                </p>
              </div>
            </div>

            {/* Carbs Card */}
            <div className="rounded-2xl bg-white border border-green-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-green-800">Carbs</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <Wheat className="w-4 h-4 text-emerald-700" />
                </div>
              </div>
              <div>
                <p className="font-mono text-3xl font-extrabold text-green-950 tabular-nums leading-none">
                  {estCarb}
                  <span className="text-base font-bold text-emerald-700 ml-0.5">g</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  ~{Math.round(estCarb * 4)} kcal from carbs
                </p>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded-full bg-emerald-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, carbPct)}%` }}
                  />
                </div>
                <p className="text-[11px] font-medium text-emerald-800 tabular-nums">
                  {carbPct}% of calories
                </p>
              </div>
            </div>

            {/* Fat Card */}
            <div className="rounded-2xl bg-white border border-green-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-green-800">Fat</span>
                <div className="w-8 h-8 rounded-xl bg-lime-100 flex items-center justify-center">
                  <Droplets className="w-4 h-4 text-lime-700" />
                </div>
              </div>
              <div>
                <p className="font-mono text-3xl font-extrabold text-green-950 tabular-nums leading-none">
                  {estFat}
                  <span className="text-base font-bold text-lime-700 ml-0.5">g</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  ~{Math.round(estFat * 9)} kcal from fat
                </p>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded-full bg-lime-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-lime-600 transition-all duration-300"
                    style={{ width: `${Math.min(100, fatPct)}%` }}
                  />
                </div>
                <p className="text-[11px] font-medium text-lime-800 tabular-nums">
                  {fatPct}% of calories
                </p>
              </div>
            </div>

            {/* Fibre Card */}
            <div className="rounded-2xl bg-white border border-green-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-green-800">Fibre</span>
                <div className="w-8 h-8 rounded-xl bg-green-100 flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-green-700" />
                </div>
              </div>
              <div>
                <p className="font-mono text-3xl font-extrabold text-green-950 tabular-nums leading-none">
                  {estFib}
                  <span className="text-base font-bold text-green-700 ml-0.5">g</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">of 28g daily target</p>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded-full bg-green-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all duration-300"
                    style={{ width: `${fiberDailyPct}%` }}
                  />
                </div>
                <p className="text-[11px] font-medium text-green-800 tabular-nums">
                  {fiberDailyPct}% daily fibre
                </p>
              </div>
            </div>
          </div>

          {/* Per-Item Plate Breakdown */}
          {detection?.plateItems && detection.plateItems.length > 0 && (() => {
            const scaleFactor = activePreset.defaultGrams > 0 ? safeGrams / activePreset.defaultGrams : 1;
            return (
              <div className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm space-y-3 overflow-x-auto">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-green-950">
                      Item-by-item plate analysis
                    </h3>
                    <p className="text-xs text-slate-600">
                      Breakdown of every food detected on your plate (scaled to <strong>{safeGrams}g</strong> total).
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-green-800 bg-green-50 border border-green-200 px-2.5 py-1 rounded-lg">
                    {detection.plateItems.length} item{detection.plateItems.length === 1 ? '' : 's'} found
                  </span>
                </div>
                <table className="w-full text-xs sm:text-sm min-w-[480px]">
                  <thead>
                    <tr className="text-left text-[11px] font-semibold text-slate-500 border-b border-green-100">
                      <th className="pb-2">Food item</th>
                      <th className="pb-2">Portion</th>
                      <th className="pb-2 text-right">Calories</th>
                      <th className="pb-2 text-right">Protein</th>
                      <th className="pb-2 text-right">Carbs</th>
                      <th className="pb-2 text-right">Fat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-green-100 font-mono text-xs tabular-nums">
                    {detection.plateItems.map((item, idx) => (
                      <tr key={`${item.name}-${idx}`} className="hover:bg-green-50/60">
                        <td className="py-2.5 pr-3 font-sans font-semibold text-slate-900">{item.name}</td>
                        <td className="py-2.5 pr-3 font-sans text-slate-600">
                          {item.portion} · ~{Math.round(item.grams * scaleFactor)}g
                        </td>
                        <td className="py-2.5 text-right font-bold text-green-800">
                          {Math.round(item.calories * scaleFactor)} kcal
                        </td>
                        <td className="py-2.5 text-right text-green-700">
                          {(item.protein * scaleFactor).toFixed(1)}g
                        </td>
                        <td className="py-2.5 text-right text-emerald-700">
                          {(item.carbs * scaleFactor).toFixed(1)}g
                        </td>
                        <td className="py-2.5 text-right text-lime-700">
                          {(item.fat * scaleFactor).toFixed(1)}g
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-green-200 font-mono text-xs font-bold tabular-nums bg-green-50/70">
                      <td className="py-2.5 pl-2 font-sans text-green-950">Plate total</td>
                      <td className="py-2.5 font-sans text-green-900">~{safeGrams}g</td>
                      <td className="py-2.5 text-right text-green-950">{estKcal} kcal</td>
                      <td className="py-2.5 text-right text-green-800">{estPro}g</td>
                      <td className="py-2.5 text-right text-emerald-800">{estCarb}g</td>
                      <td className="py-2.5 text-right pr-2 text-lime-800">{estFat}g</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            );
          })()}

          {missingNutrients.length > 0 && (
            <div className="rounded-2xl bg-white border border-green-200 p-4 text-xs space-y-1 shadow-sm">
              <p className="font-bold text-green-950">Potentially low / missing nutrients:</p>
              <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                {missingNutrients.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Recipes, YouTube Video, Blinkit Groceries, Swiggy & Zomato */}
          <div className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base sm:text-lg font-bold text-green-950 flex items-center gap-2">
                  <ChefHat className="w-5 h-5 text-green-700" />
                  Recipe video, groceries &amp; order online
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Watch how to cook <strong>{activePreset.healthySwap || activePreset.name}</strong>, buy fresh ingredients on Blinkit, or order ready-made on Swiggy &amp; Zomato.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-bold shrink-0">
                <a
                  href={ytSearchUrl(`${activePreset.healthySwap || activePreset.name} healthy recipe`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white inline-flex items-center gap-1.5"
                >
                  <Youtube className="w-4 h-4" />
                  YouTube recipe
                </a>
                <a
                  href={blinkitUrl(
                    detection?.ingredients?.length
                      ? detection.ingredients.slice(0, 2).join(' ')
                      : `${activePreset.name} fresh vegetables ingredients`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white inline-flex items-center gap-1.5"
                >
                  <ShoppingBasket className="w-4 h-4" />
                  Blinkit
                </a>
                <a
                  href={swiggyUrl(activePreset.healthySwap || activePreset.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-green-100 hover:bg-green-200 text-green-950 border border-green-200 inline-flex items-center gap-1"
                >
                  Swiggy <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={zomatoUrl(activePreset.healthySwap || activePreset.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-green-50 text-green-950 border border-green-300 inline-flex items-center gap-1"
                >
                  Zomato <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {((detection?.recipeSteps && detection.recipeSteps.length > 0) ||
              (detection?.ingredients && detection.ingredients.length > 0)) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-green-100">
                {detection?.recipeSteps && detection.recipeSteps.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-green-950">Quick homemade recipe steps</p>
                    <ol className="list-decimal pl-4 text-xs text-slate-700 space-y-1.5">
                      {detection.recipeSteps.map((step, idx) => (
                        <li key={`${idx}-${step.slice(0, 12)}`}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}
                {detection?.ingredients && detection.ingredients.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-green-950">
                      Buy ingredients directly on Blinkit
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {detection.ingredients.map((ing) => (
                        <a
                          key={ing}
                          href={blinkitUrl(ing)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-xl bg-green-50 hover:bg-green-100 border border-green-200 text-xs font-semibold text-green-900 inline-flex items-center gap-1"
                        >
                          <ShoppingBasket className="w-3 h-3 text-green-700" />
                          {ing}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Honest Estimation Note */}
      <div className="rounded-2xl bg-white border border-green-200 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-700 shadow-sm">
        <Info className="w-4 h-4 text-green-700 shrink-0 mt-0.5" />
        <span>
          <strong>Nutrition estimate note:</strong> Calories, portion weights, protein, carbs, fat, and fibre calculated from photos are visual estimates and may vary by oil, ghee, sugar, and recipe method. Consult a doctor or dietitian for medical nutrition plans.
        </span>
      </div>

      {/* Dish-Name Picker Fallback */}
      <section className="rounded-3xl bg-white border border-green-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-green-950">
              Dish-name picker (quick manual lookup)
            </h2>
            <p className="text-xs text-slate-600">
              Tap any dish to instantly view its Calories, Protein, Carbs, Fat, and Fibre cards.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-green-700 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              placeholder="Search dish…"
              className="w-full h-10 rounded-xl border border-green-200 bg-green-50/50 pl-9 pr-3 text-sm outline-none focus:bg-white focus:border-green-500"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {pickerFiltered.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setDetection({
                  label: item.name,
                  confidence: 100,
                  preset: item,
                  source: 'picker',
                  itemsDetected: [],
                  plateItems: [],
                  missingNutrients: [],
                  healthNote: '',
                  ingredients: [],
                  recipeSteps: [],
                  scannedAt: new Date().toISOString(),
                });
                setGrams(item.defaultGrams);
              }}
              className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                activePreset?.name === item.name
                  ? 'bg-green-100 border-green-500'
                  : item.isJunk
                    ? 'bg-rose-50/40 border-rose-100 hover:border-rose-300'
                    : 'bg-green-50/50 border-green-100 hover:border-green-400'
              }`}
            >
              <p className="text-xs font-bold text-slate-900 leading-snug">{item.name}</p>
              <p className="font-mono text-[11px] text-green-800 mt-1 tabular-nums">
                {item.kcalPer100g} kcal/100g {item.isJunk ? '· Junk warning' : ''}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
