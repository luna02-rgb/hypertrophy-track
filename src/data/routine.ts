import type {
  DayId,
  ExerciseCustomConfig,
  ExerciseTemplate,
  MuscleGroupKey,
  WeeklyScheduleItem,
  WorkoutDayTemplate,
} from '../types';

export const USER_PROFILE = {
  profile: 'Mujer, nivel intermedio, gimnasio completo, sesiones de 60 a 75 minutos.',
  goal: 'Maximizar hipertrofia en glúteos y piernas, y lograr fortalecimiento equilibrado del tren superior.',
  frequency: 'Frecuencia 2 por grupo muscular en tren inferior y superior equilibrado.',
  recoveryRule: 'Mínimo 72 horas entre sesiones intensas de tren inferior (Día 1 y Día 3).',
  cadenceRule: '2 a 4 segundos por repetición (rango efectivo: 0.5 a 8 s).',
  rirRule: 'Objetivo recomendado: RIR 1 a 2 (dejar 1 o 2 repeticiones en reserva).',
  targetDurationMin: 60,
  targetDurationMax: 75,
};

export const WEEKLY_SCHEDULE: WeeklyScheduleItem[] = [
  {
    weekday: 1,
    label: 'Lunes',
    shortLabel: 'Lun',
    dayId: 'day-1',
    title: 'Día 1 – Glúteo e Isquios',
    note: 'Prioridad máxima de cadena posterior',
  },
  {
    weekday: 2,
    label: 'Martes',
    shortLabel: 'Mar',
    dayId: 'day-2',
    title: 'Día 2 – Tren Superior A',
    note: 'Espalda, pecho y deltoides medio',
  },
  {
    weekday: 3,
    label: 'Miércoles',
    shortLabel: 'Mié',
    dayId: 'rest',
    title: 'Descanso activo / recuperación',
    note: 'Caminata suave, movilidad o estiramientos',
  },
  {
    weekday: 4,
    label: 'Jueves',
    shortLabel: 'Jue',
    dayId: 'day-3',
    title: 'Día 3 – Glúteo y Cuádriceps',
    note: '≥ 72 h después del Día 1',
  },
  {
    weekday: 5,
    label: 'Viernes',
    shortLabel: 'Vie',
    dayId: 'day-4',
    title: 'Día 4 – Tren Superior B',
    note: 'Espalda, hombros y brazos en superserie',
  },
  {
    weekday: 6,
    label: 'Sábado',
    shortLabel: 'Sáb',
    dayId: 'rest',
    title: 'Recuperación',
    note: 'Regla: mínimo 72 h entre días de tren inferior',
  },
  {
    weekday: 0,
    label: 'Domingo',
    shortLabel: 'Dom',
    dayId: 'rest',
    title: 'Recuperación',
    note: 'Descanso completo para iniciar fuerte el lunes',
  },
];

export const ROUTINE_DAYS: WorkoutDayTemplate[] = [
  {
    id: 'day-1',
    shortName: 'Día 1',
    title: 'Glúteo e Isquios',
    subtitle: 'Cadena posterior y carga máxima en glúteos',
    bodyRegion: 'lower',
    isLowerBody: true,
    recommendedWeekday: 1,
    exercises: [
      {
        id: 'hip-thrust',
        dayId: 'day-1',
        name: 'Hip Thrust con Barra',
        sets: 4,
        repMin: 8,
        repMax: 10,
        restMinSec: 150,
        restMaxSec: 180,
        defaultRestSec: 180,
        bodyRegion: 'lower',
        muscleDisplay: 'Glúteos (principal)',
        volumeMuscles: ['gluteos'],
        execution:
          'Apoya la parte inferior de las escápulas en el banco, coloca la barra acolchada sobre la cadera y empuja desde los talones hasta alinear torso y muslos con una pausa breve arriba. Mantén bajada controlada para maximizar la tensión mecánica.',
        technicalNote:
          'Primer ejercicio del día por ser el músculo prioritario, permitiendo aplicar mayor carga sin fatiga previa (Bernárdez-Vázquez et al., 2022; Roberts et al., 2023).',
      },
      {
        id: 'rdl',
        dayId: 'day-1',
        name: 'Peso Muerto Rumano con Barra',
        sets: 4,
        repMin: 8,
        repMax: 10,
        restMinSec: 150,
        restMaxSec: 180,
        defaultRestSec: 180,
        bodyRegion: 'lower',
        muscleDisplay: 'Isquiotibiales y Glúteos',
        volumeMuscles: ['isquiotibiales', 'gluteos'],
        execution:
          'Lleva la cadera hacia atrás con rodillas ligeramente flexionadas y la barra pegada a las piernas hasta sentir el estiramiento en isquiotibiales y glúteos; extiende la cadera con fuerza sin redondear la zona lumbar.',
        technicalNote:
          'Respetar descanso largo de 2.5 a 3 minutos para sostener el rendimiento y el volumen efectivo (Bernárdez-Vázquez et al., 2022).',
      },
      {
        id: 'curl-femoral',
        dayId: 'day-1',
        name: 'Curl Femoral en Máquina',
        sets: 4,
        repMin: 10,
        repMax: 12,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'lower',
        muscleDisplay: 'Isquiotibiales',
        volumeMuscles: ['isquiotibiales'],
        execution:
          'Rodillo sobre los tobillos, cadera pegada al banco, flexión controlada hasta contracción completa y descenso en 2 a 3 segundos sin dejar caer las placas.',
        advancedTechnique: {
          name: 'Drop Set (última serie)',
          shortLabel: 'Drop Set',
          description:
            'En la última serie, aplicar Drop Set reduciendo el peso un 20% al llegar cerca del fallo (Krzysztofik et al., 2019).',
        },
      },
    ],
  },
  {
    id: 'day-2',
    shortName: 'Día 2',
    title: 'Tren Superior A',
    subtitle: 'Espalda, pecho y deltoides medio',
    bodyRegion: 'upper',
    isLowerBody: false,
    recommendedWeekday: 2,
    exercises: [
      {
        id: 'jalon-pecho',
        dayId: 'day-2',
        name: 'Jalón al Pecho en Polea',
        sets: 4,
        repMin: 8,
        repMax: 12,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'upper',
        muscleDisplay: 'Espalda',
        volumeMuscles: ['espalda'],
        execution:
          'Agarre ligeramente más abierto que los hombros, muslos fijos bajo rodillos, tracciona llevando codos hacia abajo y atrás hasta acercar la barra a la parte superior del pecho; retorno controlado hasta estirar completo.',
      },
      {
        id: 'press-inclinado',
        dayId: 'day-2',
        name: 'Press Inclinado con Mancuernas',
        sets: 3,
        repMin: 8,
        repMax: 12,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'upper',
        muscleDisplay: 'Pecho / Hombro anterior',
        volumeMuscles: ['pecho'],
        execution:
          'Banco a 30 grados, hombros retraídos contra el respaldo, empuja hacia arriba con control y desciende manteniendo codos a 45 grados respecto al torso.',
      },
      {
        id: 'elevaciones-laterales',
        dayId: 'day-2',
        name: 'Elevaciones Laterales con Mancuernas',
        sets: 4,
        repMin: 12,
        repMax: 15,
        restMinSec: 90,
        restMaxSec: 90,
        defaultRestSec: 90,
        bodyRegion: 'upper',
        muscleDisplay: 'Hombros (deltoides medio)',
        volumeMuscles: ['hombros'],
        execution:
          'Eleva a los costados con ligera flexión de codos hasta la altura de los hombros sin balancear el tronco; descenso controlado en 2 segundos.',
        advancedTechnique: {
          name: 'Superserie con Curl de Bíceps en Polea',
          shortLabel: 'Superserie',
          description:
            'Emparejar en Superserie con Curl de Bíceps en Polea (opcional, 3-4 series × 12-15 reps) para optimizar tiempo (Krzysztofik et al., 2019).',
        },
        supersetWithId: 'curl-biceps-d2',
      },
      {
        id: 'curl-biceps-d2',
        dayId: 'day-2',
        name: 'Curl de Bíceps en Polea (Superserie)',
        sets: 3,
        repMin: 12,
        repMax: 15,
        restMinSec: 90,
        restMaxSec: 90,
        defaultRestSec: 90,
        bodyRegion: 'upper',
        muscleDisplay: 'Brazos (Bíceps)',
        volumeMuscles: ['brazos'],
        execution:
          'Codos pegados a los costados, flexiona ambos antebrazos con control evitando balancear la cadera; descenso lento hasta estirar por completo.',
        technicalNote:
          'Ejercicio opcional en superserie con Elevaciones Laterales para optimizar el tiempo de la sesión (Krzysztofik et al., 2019).',
        advancedTechnique: {
          name: 'Superserie',
          shortLabel: 'Superserie',
          description: 'Ejecutar justo después de Elevaciones Laterales con Mancuernas y descansar 90 s tras completar ambos.',
        },
        optional: true,
        defaultEnabled: false,
        supersetWithId: 'elevaciones-laterales',
      },
    ],
  },
  {
    id: 'day-3',
    shortName: 'Día 3',
    title: 'Glúteo y Cuádriceps',
    subtitle: 'Segundo estímulo semanal de pierna y glúteo',
    bodyRegion: 'lower',
    isLowerBody: true,
    recommendedWeekday: 4,
    exercises: [
      {
        id: 'sentadilla-bulgara',
        dayId: 'day-3',
        name: 'Sentadilla Búlgara con Mancuernas',
        sets: 4,
        repMin: 8,
        repMax: 10,
        perLeg: true,
        restMinSec: 150,
        restMaxSec: 150,
        defaultRestSec: 150,
        bodyRegion: 'lower',
        muscleDisplay: 'Glúteos y Cuádriceps',
        volumeMuscles: ['gluteos', 'cuadriceps'],
        execution:
          'Empeine trasero sobre banco, torso ligeramente inclinado adelante para mayor demanda en glúteo, descenso vertical y empuje estable con todo el pie delantero.',
        technicalNote:
          'Cumple la frecuencia de 2 estímulos semanales en piernas y glúteos (Schoenfeld et al., 2016).',
      },
      {
        id: 'prensa-piernas',
        dayId: 'day-3',
        name: 'Prensa de Piernas Inclinada',
        sets: 4,
        repMin: 10,
        repMax: 12,
        restMinSec: 150,
        restMaxSec: 150,
        defaultRestSec: 150,
        bodyRegion: 'lower',
        muscleDisplay: 'Cuádriceps y Glúteos',
        volumeMuscles: ['cuadriceps'],
        execution:
          'Pies al ancho de caderas en zona media-alta de la plataforma, espalda baja apoyada, flexión profunda controlada sin despegar el glúteo del asiento y extensión sin bloquear rodillas.',
      },
      {
        id: 'patada-gluteo',
        dayId: 'day-3',
        name: 'Patada de Glúteo en Polea',
        sets: 4,
        repMin: 12,
        repMax: 15,
        perLeg: true,
        restMinSec: 90,
        restMaxSec: 90,
        defaultRestSec: 90,
        bodyRegion: 'lower',
        muscleDisplay: 'Glúteos',
        volumeMuscles: ['gluteos'],
        execution:
          'Tobillera en polea baja, torso estable, extiende cadera atrás y ligeramente en diagonal contrayendo el glúteo sin arquear la espalda baja.',
        advancedTechnique: {
          name: 'Fase excéntrica acentuada (3 s)',
          shortLabel: 'Excéntrica 3s',
          description:
            'Fase excéntrica acentuada de 3 segundos al regresar en cada repetición (Krzysztofik et al., 2019).',
        },
      },
      {
        id: 'extension-cuadriceps',
        dayId: 'day-3',
        name: 'Extensión de Cuádriceps en Máquina',
        sets: 3,
        repMin: 10,
        repMax: 15,
        restMinSec: 90,
        restMaxSec: 90,
        defaultRestSec: 90,
        bodyRegion: 'lower',
        muscleDisplay: 'Cuádriceps',
        volumeMuscles: ['cuadriceps'],
        execution:
          'Ajusta el respaldo para alinear el eje de la rodilla con la máquina, extiende de forma controlada apretando cuádriceps arriba y baja en 2 segundos.',
        technicalNote:
          'Ejercicio opcional activable si sobra tiempo dentro de los 60-75 min para superar con holgura las 10 series semanales de cuádriceps (Schoenfeld et al., 2017).',
        optional: true,
        defaultEnabled: false,
      },
    ],
  },
  {
    id: 'day-4',
    shortName: 'Día 4',
    title: 'Tren Superior B',
    subtitle: 'Espalda, hombros y superserie antagonista de brazos',
    bodyRegion: 'upper',
    isLowerBody: false,
    recommendedWeekday: 5,
    exercises: [
      {
        id: 'remo-sentado',
        dayId: 'day-4',
        name: 'Remo Sentado en Polea',
        sets: 4,
        repMin: 8,
        repMax: 12,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'upper',
        muscleDisplay: 'Espalda',
        volumeMuscles: ['espalda'],
        execution:
          'Rodillas semiflexionadas, pecho erguido, tira del agarre hacia el abdomen juntando escápulas al final y extiende de forma controlada.',
      },
      {
        id: 'press-militar',
        dayId: 'day-4',
        name: 'Press Militar con Mancuernas',
        sets: 3,
        repMin: 8,
        repMax: 12,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'upper',
        muscleDisplay: 'Hombros',
        volumeMuscles: ['hombros'],
        execution:
          'Mancuernas a la altura de las orejas, abdomen firme, presiona verticalmente sin hiperextender lumbar y baja con control con codos ligeramente hacia adelante.',
      },
      {
        id: 'extension-triceps',
        dayId: 'day-4',
        name: 'Extensión de Tríceps en Polea',
        sets: 3,
        repMin: 10,
        repMax: 15,
        restMinSec: 90,
        restMaxSec: 90,
        defaultRestSec: 90,
        bodyRegion: 'upper',
        muscleDisplay: 'Tríceps (Brazos)',
        volumeMuscles: ['brazos'],
        execution:
          'Codos pegados a los costados, extiende antebrazos completamente hacia abajo y sube controlado sin mover los hombros.',
        advancedTechnique: {
          name: 'Superserie antagonista con Curl de Bíceps',
          shortLabel: 'Superserie',
          description:
            'Superserie antagonista con Curl de Bíceps en Polea (3 series × 10-15 reps, descansando 90 s tras completar ambos) (Krzysztofik et al., 2019).',
        },
        supersetWithId: 'curl-biceps-d4',
      },
      {
        id: 'curl-biceps-d4',
        dayId: 'day-4',
        name: 'Curl de Bíceps en Polea (Superserie)',
        sets: 3,
        repMin: 10,
        repMax: 15,
        restMinSec: 90,
        restMaxSec: 90,
        defaultRestSec: 90,
        bodyRegion: 'upper',
        muscleDisplay: 'Bíceps (Brazos)',
        volumeMuscles: ['brazos'],
        execution:
          'Codos pegados al torso, eleva la barra o cuerda con control contrayendo bíceps y desciende lentamente. Descansa 90 s al completar la pareja tríceps + bíceps.',
        technicalNote:
          'Integrado como superserie antagonista junto a Extensión de Tríceps en Polea para optimizar tiempo y estímulo (Krzysztofik et al., 2019).',
        advancedTechnique: {
          name: 'Superserie antagonista',
          shortLabel: 'Superserie',
          description: 'Descansar 90 s únicamente después de completar Extensión de Tríceps + Curl de Bíceps.',
        },
        optional: true,
        defaultEnabled: true,
        supersetWithId: 'extension-triceps',
      },
    ],
  },
];

export const ALL_EXERCISES: ExerciseTemplate[] = ROUTINE_DAYS.flatMap((day) => day.exercises);

export const EXERCISE_BY_ID: Record<string, ExerciseTemplate> = Object.fromEntries(
  ALL_EXERCISES.map((ex) => [ex.id, ex])
);

export const DAY_BY_ID: Record<DayId, WorkoutDayTemplate> = Object.fromEntries(
  ROUTINE_DAYS.map((day) => [day.id, day])
) as Record<DayId, WorkoutDayTemplate>;

export const MUSCLE_META: Record<
  MuscleGroupKey,
  {
    label: string;
    targetMin: number;
    targetMax: number;
    priority: 'alta' | 'media' | 'complementaria';
  }
> = {
  gluteos: { label: 'Glúteos', targetMin: 16, targetMax: 16, priority: 'alta' },
  isquiotibiales: { label: 'Isquiotibiales', targetMin: 8, targetMax: 10, priority: 'alta' },
  cuadriceps: { label: 'Cuádriceps', targetMin: 8, targetMax: 11, priority: 'alta' },
  espalda: { label: 'Espalda', targetMin: 6, targetMax: 8, priority: 'media' },
  hombros: { label: 'Hombros', targetMin: 6, targetMax: 8, priority: 'media' },
  brazos: { label: 'Brazos', targetMin: 6, targetMax: 8, priority: 'complementaria' },
  pecho: { label: 'Pecho', targetMin: 6, targetMax: 8, priority: 'media' },
};

export function isExerciseEnabled(
  exercise: ExerciseTemplate,
  exerciseConfigs: Record<string, ExerciseCustomConfig>
): boolean {
  const custom = exerciseConfigs[exercise.id];
  if (custom && typeof custom.enabled === 'boolean') {
    return custom.enabled;
  }
  if (exercise.optional) {
    return exercise.defaultEnabled ?? false;
  }
  return true;
}

export function getEffectiveRestSec(
  exercise: ExerciseTemplate,
  exerciseConfigs: Record<string, ExerciseCustomConfig>
): number {
  const custom = exerciseConfigs[exercise.id];
  if (custom && typeof custom.restSec === 'number' && custom.restSec > 0) {
    return custom.restSec;
  }
  return exercise.defaultRestSec;
}
