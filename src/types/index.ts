export type MuscleGroupKey =
  | 'gluteos'
  | 'isquiotibiales'
  | 'cuadriceps'
  | 'espalda'
  | 'pecho'
  | 'hombros'
  | 'brazos';

export type BodyRegion = 'lower' | 'upper';

export type DayId = 'day-1' | 'day-2' | 'day-3' | 'day-4';

export type NavTab = 'today' | 'progress' | 'routine' | 'history';

export interface AdvancedTechnique {
  name: string;
  shortLabel: string;
  description: string;
}

export interface ExerciseAlternative {
  name: string;
  equipmentLabel: string;
  perSide?: boolean;
  execution: string;
  technicalNote: string;
  visualId: string;
}

export interface ExerciseTemplate {
  id: string;
  dayId: DayId;
  name: string;
  sets: number;
  repMin: number;
  repMax: number;
  perLeg?: boolean;
  restMinSec: number;
  restMaxSec: number;
  defaultRestSec: number;
  bodyRegion: BodyRegion;
  muscleDisplay: string;
  volumeMuscles: MuscleGroupKey[];
  execution: string;
  technicalNote?: string;
  advancedTechnique?: AdvancedTechnique;
  alternative?: ExerciseAlternative;
  optional?: boolean;
  defaultEnabled?: boolean;
  supersetWithId?: string;
}

export interface WorkoutDayTemplate {
  id: DayId;
  shortName: string;
  title: string;
  subtitle: string;
  bodyRegion: BodyRegion;
  isLowerBody: boolean;
  recommendedWeekday: number; // 1 = Lunes, 2 = Martes, 4 = Jueves, 5 = Viernes
  exercises: ExerciseTemplate[];
}

export interface WeeklyScheduleItem {
  weekday: number; // 0 = Domingo ... 6 = Sábado
  label: string;
  shortLabel: string;
  dayId: DayId | 'rest';
  title: string;
  note: string;
}

export interface SetLog {
  id: string;
  weightKg: number;
  reps: number;
  rir: number | null;
  completed: boolean;
  usedAdvancedTechnique: boolean;
}

export interface WarmupSet {
  id: string;
  weightKg: number;
  reps: number;
  pctLabel: string;
  completed: boolean;
}

export interface ExerciseLog {
  exerciseId: string;
  sets: SetLog[];
  warmups?: WarmupSet[];
  usingAlternative?: boolean;
  skipped?: boolean;
}

export interface WorkoutSession {
  id: string;
  dayId: DayId;
  startedAt: string; // ISO
  completedAt: string; // ISO
  durationSec: number;
  exercises: ExerciseLog[];
  notes: string;
  isDemo?: boolean;
}

export interface ActiveWorkoutDraft {
  dayId: DayId;
  startedAt: string;
  elapsedSec: number;
  lastTickAt: number | null;
  paused: boolean;
  exercises: ExerciseLog[];
  notes: string;
}

export interface ExerciseCustomConfig {
  restSec?: number;
  enabled?: boolean;
  personalNote?: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  autoStartRestTimer: boolean;
  soundEnabled: boolean;
}

export interface AppState {
  version: 1;
  sessions: WorkoutSession[];
  activeDraft: ActiveWorkoutDraft | null;
  exerciseConfigs: Record<string, ExerciseCustomConfig>;
  settings: AppSettings;
}

export interface ScientificPaper {
  id: string;
  authors: string;
  year: number;
  title: string;
  url: string;
  variableControlled: string;
  appApplication: string;
  keyTakeaway: string;
}

export interface MuscleVolumeStatus {
  key: MuscleGroupKey;
  label: string;
  completedSets: number;
  plannedSets: number;
  targetMin: number;
  targetMax: number;
  targetLabel: string;
  priority: 'alta' | 'media' | 'complementaria';
  note?: string;
}

export interface DoubleProgressionResult {
  ready: boolean;
  baseWeightKg: number;
  minIncrementKg: number;
  maxIncrementKg: number;
  suggestedMinKg: number;
  suggestedMaxKg: number;
  recommendedKg: number;
  nextTargetReps: number;
  reason: string;
}

export interface RecoveryCheckResult {
  needsWarning: boolean;
  hoursElapsed: number | null;
  hoursRemaining: number;
  lastSession: WorkoutSession | null;
}

export interface ExercisePersonalRecords {
  exerciseId: string;
  bestWeightKg: number;
  bestWeightDate: string | null;
  best1RM: number;
  best1RMDate: string | null;
  bestVolumeKg: number;
  bestVolumeDate: string | null;
  sessionCount: number;
}

export interface LivePRDetection {
  isWeightPR: boolean;
  is1RMPR: boolean;
  isVolumePR: boolean;
  hasAnyPR: boolean;
  badges: string[];
  maxWeightKg: number;
  best1RM: number;
  volumeKg: number;
}

export interface SessionPRSummary {
  exerciseId: string;
  exerciseName: string;
  badges: string[];
}

export interface StagnationAlert {
  exerciseId: string;
  exerciseName: string;
  dayShortName: string;
  type: 'stagnation' | 'fatigue' | 'both';
  stalledSessionsCount: number;
  consecutiveRir0Count: number;
  headline: string;
  recommendation: string;
}

export interface DeloadSummary {
  recommendDeload: boolean;
  severity: 'none' | 'watch' | 'deload';
  alerts: StagnationAlert[];
  summaryText: string;
  deloadProtocol: string;
}
