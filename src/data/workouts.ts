export type EquipmentType =
  | 'none'
  | 'dumbbells'
  | 'resistance bands'
  | 'yoga mat'
  | 'treadmill'
  | 'kettlebell'
  | 'barbell'
  | 'stationary bike'
  | 'pull-up bar'
  | 'skipping rope';

export interface EquipmentGuideItem {
  id: EquipmentType;
  label: string;
  tip: string;
  bestFor: string;
}

export const EQUIPMENT_GUIDE: EquipmentGuideItem[] = [
  { id: 'none', label: 'No equipment', tip: 'Use bodyweight tempo and controlled breathing for joint-safe strength.', bestFor: 'Beginners & home workouts' },
  { id: 'dumbbells', label: 'Dumbbells', tip: 'Start with a weight that lets you complete 12 clean reps with 2 reps in reserve.', bestFor: 'Toning & lean muscle' },
  { id: 'resistance bands', label: 'Resistance bands', tip: 'Maintain constant tension on both the lift and the slow return phase.', bestFor: 'Glutes, shoulders & travel' },
  { id: 'yoga mat', label: 'Yoga mat', tip: 'Pick a 6mm+ non-slip mat to protect wrists, knees, and spine during floor work.', bestFor: 'Core, mobility & belly exercises' },
  { id: 'treadmill', label: 'Treadmill', tip: 'Alternate brisk incline walking (6–10% grade) with easy flat recovery intervals.', bestFor: 'Low-impact fat burn' },
  { id: 'kettlebell', label: 'Kettlebell', tip: 'Drive swings with a crisp hip hinge — arms simply guide the bell.', bestFor: 'Metabolic conditioning' },
  { id: 'barbell', label: 'Barbell', tip: 'Warm up with an empty bar, keep a neutral spine, and use safety pins when solo.', bestFor: 'Progressive weight gain & strength' },
  { id: 'stationary bike', label: 'Stationary bike', tip: 'Adjust seat height so your knee holds a slight 15–20° bend at the bottom stroke.', bestFor: 'Joint-friendly cardio' },
  { id: 'pull-up bar', label: 'Pull-up bar', tip: 'Begin with dead hangs or banded negatives before full chin-over-bar reps.', bestFor: 'Back, posture & grip' },
  { id: 'skipping rope', label: 'Skipping rope', tip: 'Land softly on the balls of your feet with elbows tucked close to the ribs.', bestFor: 'High-burn quick cardio' },
];

export interface WorkoutItem {
  id: string;
  title: string;
  group: 'gym' | 'belly' | 'dance' | 'zumba' | 'face_yoga';
  goalTag: 'weight_loss' | 'weight_gain' | 'general';
  equipment: EquipmentType;
  durationSec: number;
  met: number;
  youtubeQuery: string;
  cues: string;
}

export const GYM_WORKOUTS: WorkoutItem[] = [
  { id: 'g1', title: 'Full-Body Fat Burn Circuit', group: 'gym', goalTag: 'weight_loss', equipment: 'none', durationSec: 900, met: 7.0, youtubeQuery: '15 min bodyweight fat burn full body workout', cues: 'Squats, incline push-ups, reverse lunges, mountain climbers — 40s on / 20s rest.' },
  { id: 'g2', title: 'Dumbbell Hypertrophy Upper & Lower', group: 'gym', goalTag: 'weight_gain', equipment: 'dumbbells', durationSec: 1200, met: 6.0, youtubeQuery: '20 min dumbbell muscle building workout', cues: 'Goblet squats, Romanian deadlifts, overhead press, bent-over rows.' },
  { id: 'g3', title: 'Dumbbell Fat-Loss Metabolic Flow', group: 'gym', goalTag: 'weight_loss', equipment: 'dumbbells', durationSec: 1080, met: 7.5, youtubeQuery: 'dumbbell metabolic conditioning weight loss workout', cues: 'Thrusters, renegade rows, walking lunges, curl-to-press.' },
  { id: 'g4', title: 'Resistance Band Glute & Core Sculpt', group: 'gym', goalTag: 'weight_loss', equipment: 'resistance bands', durationSec: 900, met: 4.8, youtubeQuery: 'resistance band glute and core workout 15 min', cues: 'Clamshells, banded glute bridges, lateral walks, banded deadbugs.' },
  { id: 'g5', title: 'Yoga Mat Mobility & Core Stability', group: 'gym', goalTag: 'general', equipment: 'yoga mat', durationSec: 900, met: 3.5, youtubeQuery: '15 min yoga mat core strength mobility routine', cues: 'Cat-cow, bird-dog, forearm plank, glute bridge holds, gentle twist.' },
  { id: 'g6', title: 'Incline Treadmill Fat-Loss Walk', group: 'gym', goalTag: 'weight_loss', equipment: 'treadmill', durationSec: 1200, met: 6.8, youtubeQuery: '20 min incline treadmill walk for weight loss', cues: 'Warm up 3 min, alternate 6–10% incline at brisk pace, cool down 3 min.' },
  { id: 'g7', title: 'Kettlebell Swing & Strength Complex', group: 'gym', goalTag: 'weight_loss', equipment: 'kettlebell', durationSec: 900, met: 8.5, youtubeQuery: '15 min kettlebell swing strength workout', cues: 'Two-hand swings, goblet squats, halos, single-arm clean.' },
  { id: 'g8', title: 'Barbell Strength Foundation (Mass)', group: 'gym', goalTag: 'weight_gain', equipment: 'barbell', durationSec: 1500, met: 6.2, youtubeQuery: 'beginner barbell full body strength workout', cues: 'Back squat, bench press, barbell row — controlled progressive overload.' },
  { id: 'g9', title: 'Stationary Bike Interval Ride', group: 'gym', goalTag: 'weight_loss', equipment: 'stationary bike', durationSec: 1200, met: 7.2, youtubeQuery: '20 min stationary bike HIIT fat burn', cues: '1 min moderate resistance / 30s crisp sprint × 10 rounds.' },
  { id: 'g10', title: 'Pull-Up Bar Upper Back Builder', group: 'gym', goalTag: 'weight_gain', equipment: 'pull-up bar', durationSec: 600, met: 5.8, youtubeQuery: 'pull up bar beginner back workout progression', cues: 'Dead hangs, scapular pulls, negative pull-ups, hanging knee raises.' },
  { id: 'g11', title: 'Skipping Rope Shred Intervals', group: 'gym', goalTag: 'weight_loss', equipment: 'skipping rope', durationSec: 600, met: 11.0, youtubeQuery: '10 min skipping rope workout weight loss', cues: '45s light bounce / 15s rest — focus on rhythm and soft ankles.' },
];

export const BELLY_EXERCISES: WorkoutItem[] = [
  { id: 'b1', title: 'Standing Oblique Crunches', group: 'belly', goalTag: 'weight_loss', equipment: 'none', durationSec: 300, met: 5.2, youtubeQuery: 'standing oblique crunches belly fat workout', cues: 'Draw knee toward elbow with a firm exhale; alternate sides smoothly.' },
  { id: 'b2', title: 'Plank & Hip Dip Series', group: 'belly', goalTag: 'weight_loss', equipment: 'yoga mat', durationSec: 360, met: 4.5, youtubeQuery: 'plank hip dips core belly workout', cues: 'Brace abs tightly without sagging the lower back; controlled side taps.' },
  { id: 'b3', title: 'Deadbug & Hollow Core Hold', group: 'belly', goalTag: 'weight_loss', equipment: 'yoga mat', durationSec: 420, met: 4.0, youtubeQuery: 'deadbug core exercise beginners flat belly', cues: 'Keep lower spine gently pressed to mat while extending opposite limbs.' },
  { id: 'b4', title: 'Mountain Climber Core Finisher', group: 'belly', goalTag: 'weight_loss', equipment: 'none', durationSec: 300, met: 8.0, youtubeQuery: 'mountain climbers cardio belly fat workout', cues: 'Hands under shoulders, quick light knee drives, steady breath.' },
];

export const BELLY_DANCE_ROUTINES: WorkoutItem[] = [
  { id: 'bd1', title: 'Hip Circles', group: 'dance', goalTag: 'weight_loss', equipment: 'none', durationSec: 300, met: 4.8, youtubeQuery: 'belly dance hip circles beginner tutorial', cues: 'Soft knees, trace wide smooth figure-zero circles clockwise & reverse.' },
  { id: 'bd2', title: 'Waist Twist', group: 'dance', goalTag: 'weight_loss', equipment: 'none', durationSec: 300, met: 5.0, youtubeQuery: 'belly dance waist twist cardio tutorial', cues: 'Isolate ribcage and hips in opposite directions on the beat.' },
  { id: 'bd3', title: 'Shimmy', group: 'dance', goalTag: 'weight_loss', equipment: 'none', durationSec: 240, met: 6.2, youtubeQuery: 'belly dance hip shimmy beginner workout', cues: 'Alternating quick knee bends create a loose, energetic hip shimmy.' },
  { id: 'bd4', title: 'Salsa Sway', group: 'dance', goalTag: 'weight_loss', equipment: 'none', durationSec: 300, met: 5.5, youtubeQuery: 'salsa sway waist workout dance cardio', cues: 'Step side-to-side rolling weight smoothly through the ribcage.' },
  { id: 'bd5', title: 'Bollywood Belly Dance', group: 'dance', goalTag: 'weight_loss', equipment: 'none', durationSec: 480, met: 6.5, youtubeQuery: 'Bollywood belly dance workout fat burn', cues: 'Combine graceful arm waves with upbeat hip drops and side steps.' },
  { id: 'bd6', title: '20-Minute Full Belly Dance', group: 'dance', goalTag: 'weight_loss', equipment: 'none', durationSec: 1200, met: 6.0, youtubeQuery: '20 minute belly dance workout weight loss', cues: 'Full flow blending warm-up, hip circles, shimmy, twists, and cool-down.' },
];

export const ZUMBA_STEPS: WorkoutItem[] = [
  { id: 'z1', title: 'Zumba Warm-Up', group: 'zumba', goalTag: 'weight_loss', equipment: 'none', durationSec: 240, met: 4.5, youtubeQuery: 'zumba warm up song easy follow along', cues: 'Easy march, shoulder rolls, step touch, and gentle side stretches.' },
  { id: 'z2', title: 'Merengue', group: 'zumba', goalTag: 'weight_loss', equipment: 'none', durationSec: 300, met: 6.2, youtubeQuery: 'zumba merengue basic steps tutorial', cues: 'March in place swinging hips playfully left and right on every count.' },
  { id: 'z3', title: 'Salsa', group: 'zumba', goalTag: 'weight_loss', equipment: 'none', durationSec: 300, met: 6.8, youtubeQuery: 'zumba salsa step workout beginners', cues: 'Forward-back rock step with lively arm swings and rhythm.' },
  { id: 'z4', title: 'Cumbia', group: 'zumba', goalTag: 'weight_loss', equipment: 'none', durationSec: 300, met: 6.0, youtubeQuery: 'zumba cumbia step tutorial beginner', cues: 'Heel-tap back step with a smooth swaying shoulder groove.' },
  { id: 'z5', title: 'Reggaeton', group: 'zumba', goalTag: 'weight_loss', equipment: 'none', durationSec: 300, met: 7.4, youtubeQuery: 'zumba reggaeton dance fitness workout', cues: 'Stomp-step power move, chest pops, and athletic squat bounces.' },
  { id: 'z6', title: 'Samba', group: 'zumba', goalTag: 'weight_loss', equipment: 'none', durationSec: 300, met: 7.8, youtubeQuery: 'zumba samba fitness steps tutorial', cues: 'Light quick bounce with rhythmic forward-side-back triple steps.' },
  { id: 'z7', title: 'Bollywood Zumba', group: 'zumba', goalTag: 'weight_loss', equipment: 'none', durationSec: 360, met: 7.2, youtubeQuery: 'bollywood zumba dance workout energy', cues: 'Bhangra shoulder bounces, wrist twists, and cheerful travelling steps.' },
  { id: 'z8', title: 'Zumba Cool-Down', group: 'zumba', goalTag: 'general', equipment: 'none', durationSec: 240, met: 2.8, youtubeQuery: 'zumba cool down stretch relaxing', cues: 'Slow deep inhales, quad/hamstring stretch, gentle side bends.' },
  { id: 'z9', title: '20-Minute Full Zumba', group: 'zumba', goalTag: 'weight_loss', equipment: 'none', durationSec: 1200, met: 7.2, youtubeQuery: '20 minute full zumba workout weight loss', cues: 'Complete non-stop Latin & Bollywood cardio party from warm-up to stretch.' },
];

export const FACE_YOGA_ROUTINES: WorkoutItem[] = [
  { id: 'fy1', title: 'Forehead Smooth & Brow Lift', group: 'face_yoga', goalTag: 'general', equipment: 'none', durationSec: 180, met: 1.5, youtubeQuery: 'face yoga forehead smooth brow lift tutorial', cues: 'Sweep fingertips lightly outward across forehead while breathing deeply.' },
  { id: 'fy2', title: 'Cheek Sculpt & Glow Tapping', group: 'face_yoga', goalTag: 'general', equipment: 'none', durationSec: 240, met: 1.5, youtubeQuery: 'face yoga cheek glow blood circulation tapping', cues: 'Gentle fingertip raindrop taps along cheekbones to boost micro-circulation.' },
  { id: 'fy3', title: 'Jawline Release & Neck Stretch', group: 'face_yoga', goalTag: 'general', equipment: 'none', durationSec: 180, met: 1.5, youtubeQuery: 'face yoga jawline neck circulation massage', cues: 'Tilt chin gently upward and glide flat knuckles along the jaw toward the ears.' },
  { id: 'fy4', title: 'Under-Eye Brightening Press', group: 'face_yoga', goalTag: 'general', equipment: 'none', durationSec: 180, met: 1.4, youtubeQuery: 'face yoga under eye lymphatic drainage glow', cues: 'Use ring fingers with feather-light pressure sweeping outward toward temples.' },
];
