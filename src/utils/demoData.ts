import { getMondayOfWeek } from './analytics';
import type { DayId, ExerciseLog, SetLog, WorkoutSession } from '../types';

function makeSets(
  idPrefix: string,
  weight: number,
  repsArr: number[],
  rirs: (number | null)[],
  advancedLast = false,
  advancedAll = false
): SetLog[] {
  return repsArr.map((reps, i) => ({
    id: `${idPrefix}-s${i + 1}`,
    weightKg: weight,
    reps,
    rir: rirs[i] ?? 2,
    completed: true,
    usedAdvancedTechnique: advancedAll || (advancedLast && i === repsArr.length - 1),
  }));
}

function makeSession(
  id: string,
  dayId: DayId,
  monday: Date,
  offsetDays: number,
  hour: number,
  durationMin: number,
  exercises: ExerciseLog[],
  notes: string
): WorkoutSession {
  const start = new Date(monday);
  start.setDate(start.getDate() + offsetDays);
  start.setHours(hour, 15, 0, 0);
  const end = new Date(start.getTime() + durationMin * 60 * 1000);
  return {
    id,
    dayId,
    startedAt: start.toISOString(),
    completedAt: end.toISOString(),
    durationSec: durationMin * 60,
    exercises,
    notes,
    isDemo: true,
  };
}

/**
 * Genera 3 semanas realistas de ejemplo (12 sesiones: Lun/Mar/Jue/Vie)
 * que culminan en la semana pasada para no bloquear la recuperación de 72 h hoy.
 */
export function generateDemoSessions(referenceDate: Date = new Date()): WorkoutSession[] {
  const currentMonday = getMondayOfWeek(referenceDate);
  const w1 = new Date(currentMonday);
  w1.setDate(w1.getDate() - 21);
  const w2 = new Date(currentMonday);
  w2.setDate(w2.getDate() - 14);
  const w3 = new Date(currentMonday);
  w3.setDate(w3.getDate() - 7);

  return [
    // ================= SEMANA 1 =================
    makeSession(
      'demo-w1-d1',
      'day-1',
      w1,
      0,
      18,
      66,
      [
        { exerciseId: 'hip-thrust', sets: makeSets('demo-w1-ht', 60, [9, 9, 8, 8], [2, 2, 1, 1]) },
        { exerciseId: 'rdl', sets: makeSets('demo-w1-rdl', 45, [9, 8, 8, 8], [2, 2, 2, 1]) },
        { exerciseId: 'curl-femoral', sets: makeSets('demo-w1-cf', 30, [11, 11, 10, 10], [2, 2, 1, 1], true) },
      ],
      'Muy buena conexión con glúteo en Hip Thrust. Respetados los 3 min de descanso.'
    ),
    makeSession(
      'demo-w1-d2',
      'day-2',
      w1,
      1,
      18,
      62,
      [
        { exerciseId: 'jalon-pecho', sets: makeSets('demo-w1-jp', 35, [10, 10, 9, 9], [2, 2, 1, 1]) },
        { exerciseId: 'press-inclinado', sets: makeSets('demo-w1-pi', 10, [10, 9, 9], [2, 2, 1]) },
        { exerciseId: 'elevaciones-laterales', sets: makeSets('demo-w1-el', 5, [14, 13, 12, 12], [2, 2, 1, 1]) },
      ],
      'Excelente control excéntrico en elevaciones laterales.'
    ),
    makeSession(
      'demo-w1-d3',
      'day-3',
      w1,
      3,
      18,
      70,
      [
        { exerciseId: 'sentadilla-bulgara', sets: makeSets('demo-w1-sb', 10, [9, 9, 8, 8], [2, 2, 1, 1]) },
        { exerciseId: 'prensa-piernas', sets: makeSets('demo-w1-pp', 80, [11, 10, 10, 10], [2, 2, 2, 1]) },
        { exerciseId: 'patada-gluteo', sets: makeSets('demo-w1-pg', 10, [14, 13, 12, 12], [2, 2, 1, 1], false, true) },
      ],
      'Más de 72 h desde el lunes, piernas frescas. Patada con excéntrica de 3 s ardió fuerte.'
    ),
    makeSession(
      'demo-w1-d4',
      'day-4',
      w1,
      4,
      18,
      64,
      [
        { exerciseId: 'remo-sentado', sets: makeSets('demo-w1-rs', 35, [11, 10, 10, 9], [2, 2, 1, 1]) },
        { exerciseId: 'press-militar', sets: makeSets('demo-w1-pm', 8, [10, 10, 9], [2, 2, 1]) },
        { exerciseId: 'extension-triceps', sets: makeSets('demo-w1-et', 15, [14, 13, 12], [2, 1, 1], false, true) },
        { exerciseId: 'curl-biceps-d4', sets: makeSets('demo-w1-cb4', 10, [13, 12, 12], [2, 2, 1], false, true) },
      ],
      'Superserie antagonista de tríceps + bíceps agilizó el cierre de la sesión.'
    ),

    // ================= SEMANA 2 =================
    makeSession(
      'demo-w2-d1',
      'day-1',
      w2,
      0,
      18,
      68,
      [
        { exerciseId: 'hip-thrust', sets: makeSets('demo-w2-ht', 60, [10, 10, 10, 10], [2, 2, 2, 1]) },
        { exerciseId: 'rdl', sets: makeSets('demo-w2-rdl', 45, [10, 9, 9, 9], [2, 2, 1, 1]) },
        { exerciseId: 'curl-femoral', sets: makeSets('demo-w2-cf', 30, [12, 12, 11, 11], [2, 1, 1, 1], true) },
      ],
      '¡Doble progresión lograda en Hip Thrust 4×10! La próxima semana subo carga.'
    ),
    makeSession(
      'demo-w2-d2',
      'day-2',
      w2,
      1,
      18,
      61,
      [
        { exerciseId: 'jalon-pecho', sets: makeSets('demo-w2-jp', 35, [12, 11, 11, 10], [2, 2, 1, 1]) },
        { exerciseId: 'press-inclinado', sets: makeSets('demo-w2-pi', 10, [11, 11, 10], [2, 2, 1]) },
        { exerciseId: 'elevaciones-laterales', sets: makeSets('demo-w2-el', 5, [15, 14, 14, 13], [2, 2, 1, 1]) },
      ],
      'Buena energía, banco inclinado a 30° ajustado perfecto.'
    ),
    makeSession(
      'demo-w2-d3',
      'day-3',
      w2,
      3,
      18,
      71,
      [
        { exerciseId: 'sentadilla-bulgara', sets: makeSets('demo-w2-sb', 10, [10, 10, 9, 9], [2, 2, 1, 1]) },
        { exerciseId: 'prensa-piernas', sets: makeSets('demo-w2-pp', 80, [12, 12, 11, 11], [2, 2, 1, 1]) },
        { exerciseId: 'patada-gluteo', sets: makeSets('demo-w2-pg', 10, [15, 15, 14, 14], [2, 2, 1, 1], false, true) },
      ],
      'Profundidad impecable en prensa sin despegar el glúteo.'
    ),
    makeSession(
      'demo-w2-d4',
      'day-4',
      w2,
      4,
      18,
      63,
      [
        { exerciseId: 'remo-sentado', sets: makeSets('demo-w2-rs', 35, [12, 12, 11, 11], [2, 2, 1, 1]) },
        { exerciseId: 'press-militar', sets: makeSets('demo-w2-pm', 8, [12, 11, 11], [2, 1, 1]) },
        { exerciseId: 'extension-triceps', sets: makeSets('demo-w2-et', 15, [15, 14, 14], [2, 1, 1], false, true) },
        { exerciseId: 'curl-biceps-d4', sets: makeSets('demo-w2-cb4', 10, [14, 14, 13], [2, 2, 1], false, true) },
      ],
      'Estable en abdomen durante press militar.'
    ),

    // ================= SEMANA 3 =================
    makeSession(
      'demo-w3-d1',
      'day-1',
      w3,
      0,
      18,
      69,
      [
        { exerciseId: 'hip-thrust', sets: makeSets('demo-w3-ht', 65, [10, 10, 10, 10], [2, 1, 1, 1]) },
        { exerciseId: 'rdl', sets: makeSets('demo-w3-rdl', 47.5, [9, 9, 8, 8], [2, 2, 1, 1]) },
        { exerciseId: 'curl-femoral', sets: makeSets('demo-w3-cf', 30, [12, 12, 12, 12], [2, 2, 1, 1], true) },
      ],
      'Subí a 65 kg en Hip Thrust y completé 4×10 sólido. Drop Set brutal en Curl Femoral.'
    ),
    makeSession(
      'demo-w3-d2',
      'day-2',
      w3,
      1,
      18,
      63,
      [
        { exerciseId: 'jalon-pecho', sets: makeSets('demo-w3-jp', 35, [12, 12, 12, 12], [2, 2, 1, 1]) },
        { exerciseId: 'press-inclinado', sets: makeSets('demo-w3-pi', 10, [12, 12, 12], [2, 1, 1]) },
        { exerciseId: 'elevaciones-laterales', sets: makeSets('demo-w3-el', 5, [15, 15, 15, 14], [2, 2, 1, 1]) },
      ],
      'Listo para subir peso en Jalón al Pecho y Press Inclinado la siguiente semana.'
    ),
    makeSession(
      'demo-w3-d3',
      'day-3',
      w3,
      3,
      18,
      72,
      [
        { exerciseId: 'sentadilla-bulgara', sets: makeSets('demo-w3-sb', 10, [10, 10, 10, 10], [2, 2, 1, 1]) },
        { exerciseId: 'prensa-piernas', sets: makeSets('demo-w3-pp', 85, [11, 11, 10, 10], [2, 2, 1, 1]) },
        { exerciseId: 'patada-gluteo', sets: makeSets('demo-w3-pg', 10, [15, 15, 15, 15], [2, 2, 1, 1], false, true) },
      ],
      'Gran progreso en Sentadilla Búlgara y Patada de Glúteo con excéntrica controlada.'
    ),
    makeSession(
      'demo-w3-d4',
      'day-4',
      w3,
      4,
      18,
      65,
      [
        { exerciseId: 'remo-sentado', sets: makeSets('demo-w3-rs', 37.5, [10, 10, 9, 9], [2, 2, 1, 1]) },
        { exerciseId: 'press-militar', sets: makeSets('demo-w3-pm', 8, [12, 12, 12], [2, 1, 1]) },
        { exerciseId: 'extension-triceps', sets: makeSets('demo-w3-et', 15, [15, 15, 15], [2, 2, 1], false, true) },
        { exerciseId: 'curl-biceps-d4', sets: makeSets('demo-w3-cb4', 10, [15, 15, 15], [2, 1, 1], false, true) },
      ],
      'Cierre fuerte de la semana 3. Superé el límite superior en hombros y brazos.'
    ),
  ];
}
