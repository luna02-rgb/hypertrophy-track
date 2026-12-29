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
 * alineadas con la rutina optimizada (Frecuencia 2 en pierna y fuerza en tren superior)
 * que culminan en la semana pasada para no bloquear la recuperación de 48–72 h hoy.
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
      68,
      [
        { exerciseId: 'hip-thrust', sets: makeSets('demo-w1-ht', 60, [9, 9, 8, 8], [2, 2, 1, 1]) },
        { exerciseId: 'rdl', sets: makeSets('demo-w1-rdl', 45, [9, 8, 8, 8], [2, 2, 2, 1]) },
        { exerciseId: 'prensa-piernas', sets: makeSets('demo-w1-pp', 80, [11, 10, 10], [2, 2, 1]) },
        { exerciseId: 'curl-femoral', sets: makeSets('demo-w1-cf', 30, [11, 10, 10], [2, 1, 1]) },
      ],
      'Muy buena conexión con glúteo en Hip Thrust. Respetados los 3 min de descanso.'
    ),
    makeSession(
      'demo-w1-d2',
      'day-2',
      w1,
      1,
      18,
      48,
      [
        { exerciseId: 'jalon-pecho', sets: makeSets('demo-w1-jp', 37.5, [8, 8, 7, 7], [2, 2, 2, 2]) },
        { exerciseId: 'press-inclinado', sets: makeSets('demo-w1-pi', 12, [8, 7, 7], [2, 2, 2]) },
        { exerciseId: 'elevaciones-laterales', sets: makeSets('demo-w1-el', 5, [13, 13, 12], [2, 1, 1]) },
      ],
      'Enfoque de fuerza (6–10 reps, RIR 2) en espalda y pecho.'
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
        { exerciseId: 'extension-cuadriceps', sets: makeSets('demo-w1-ec', 30, [12, 12, 11], [2, 2, 1]) },
        { exerciseId: 'curl-femoral-d3', sets: makeSets('demo-w1-cf3', 30, [11, 10, 10], [2, 2, 1]) },
        { exerciseId: 'patada-gluteo', sets: makeSets('demo-w1-pg', 10, [13, 13, 12], [2, 1, 1], false, true) },
      ],
      'Más de 72 h desde el lunes, piernas frescas. Excelente estímulo biarticular con Extensión y Curl sentado.'
    ),
    makeSession(
      'demo-w1-d4',
      'day-4',
      w1,
      4,
      18,
      54,
      [
        { exerciseId: 'remo-sentado', sets: makeSets('demo-w1-rs', 37.5, [8, 8, 7, 7], [2, 2, 2, 2]) },
        { exerciseId: 'press-pecho-d4', sets: makeSets('demo-w1-pp4', 30, [8, 7, 7], [2, 2, 2]) },
        { exerciseId: 'press-militar', sets: makeSets('demo-w1-pm', 9, [8, 8, 7], [2, 2, 2]) },
        { exerciseId: 'extension-triceps', sets: makeSets('demo-w1-et', 15, [11, 11, 10], [2, 1, 1], false, true) },
        { exerciseId: 'curl-biceps-d4', sets: makeSets('demo-w1-cb4', 10, [11, 10, 10], [2, 2, 1], false, true) },
      ],
      'Frecuencia 2 de pecho y superserie antagonista de tríceps + bíceps agilizó el cierre.'
    ),

    // ================= SEMANA 2 =================
    makeSession(
      'demo-w2-d1',
      'day-1',
      w2,
      0,
      18,
      69,
      [
        { exerciseId: 'hip-thrust', sets: makeSets('demo-w2-ht', 60, [10, 10, 10, 10], [2, 2, 2, 1]) },
        { exerciseId: 'rdl', sets: makeSets('demo-w2-rdl', 45, [10, 9, 9, 9], [2, 2, 1, 1]) },
        { exerciseId: 'prensa-piernas', sets: makeSets('demo-w2-pp', 80, [12, 11, 11], [2, 2, 1]) },
        { exerciseId: 'curl-femoral', sets: makeSets('demo-w2-cf', 30, [12, 11, 11], [2, 1, 1]) },
      ],
      '¡Doble progresión lograda en Hip Thrust 4×10! La próxima semana subo carga.'
    ),
    makeSession(
      'demo-w2-d2',
      'day-2',
      w2,
      1,
      18,
      49,
      [
        { exerciseId: 'jalon-pecho', sets: makeSets('demo-w2-jp', 37.5, [9, 9, 8, 8], [2, 2, 2, 2]) },
        { exerciseId: 'press-inclinado', sets: makeSets('demo-w2-pi', 12, [9, 9, 8], [2, 2, 2]) },
        { exerciseId: 'elevaciones-laterales', sets: makeSets('demo-w2-el', 5, [14, 14, 13], [2, 1, 1]) },
      ],
      'Buena energía, técnica firme con excéntrica de ~2 s.'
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
        { exerciseId: 'extension-cuadriceps', sets: makeSets('demo-w2-ec', 30, [13, 13, 12], [2, 2, 1]) },
        { exerciseId: 'curl-femoral-d3', sets: makeSets('demo-w2-cf3', 30, [12, 11, 11], [2, 1, 1]) },
        { exerciseId: 'patada-gluteo', sets: makeSets('demo-w2-pg', 10, [14, 14, 13], [2, 2, 1], false, true) },
      ],
      'Gran control en Extensión de Cuádriceps y Curl Femoral sentado.'
    ),
    makeSession(
      'demo-w2-d4',
      'day-4',
      w2,
      4,
      18,
      53,
      [
        { exerciseId: 'remo-sentado', sets: makeSets('demo-w2-rs', 37.5, [9, 9, 9, 8], [2, 2, 2, 2]) },
        { exerciseId: 'press-pecho-d4', sets: makeSets('demo-w2-pp4', 30, [9, 9, 8], [2, 2, 2]) },
        { exerciseId: 'press-militar', sets: makeSets('demo-w2-pm', 9, [9, 9, 8], [2, 2, 2]) },
        { exerciseId: 'extension-triceps', sets: makeSets('demo-w2-et', 15, [12, 11, 11], [2, 1, 1], false, true) },
        { exerciseId: 'curl-biceps-d4', sets: makeSets('demo-w2-cb4', 10, [12, 11, 11], [2, 2, 1], false, true) },
      ],
      'Sólido progreso de fuerza en empuje y tracción horizontal.'
    ),

    // ================= SEMANA 3 =================
    makeSession(
      'demo-w3-d1',
      'day-1',
      w3,
      0,
      18,
      70,
      [
        { exerciseId: 'hip-thrust', sets: makeSets('demo-w3-ht', 65, [10, 10, 10, 10], [2, 1, 1, 1]) },
        { exerciseId: 'rdl', sets: makeSets('demo-w3-rdl', 47.5, [9, 9, 8, 8], [2, 2, 1, 1]) },
        { exerciseId: 'prensa-piernas', sets: makeSets('demo-w3-pp', 85, [11, 10, 10], [2, 2, 1]) },
        { exerciseId: 'curl-femoral', sets: makeSets('demo-w3-cf', 30, [12, 12, 12], [2, 1, 1], true) },
      ],
      'Subí a 65 kg en Hip Thrust y completé 4×10 sólido. Drop Set puntual en Curl Femoral.'
    ),
    makeSession(
      'demo-w3-d2',
      'day-2',
      w3,
      1,
      18,
      50,
      [
        { exerciseId: 'jalon-pecho', sets: makeSets('demo-w3-jp', 37.5, [10, 10, 10, 10], [2, 2, 2, 2]) },
        { exerciseId: 'press-inclinado', sets: makeSets('demo-w3-pi', 12, [10, 10, 10], [2, 2, 2]) },
        { exerciseId: 'elevaciones-laterales', sets: makeSets('demo-w3-el', 5, [15, 15, 14], [2, 1, 1]) },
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
        { exerciseId: 'extension-cuadriceps', sets: makeSets('demo-w3-ec', 30, [15, 15, 15], [2, 2, 1]) },
        { exerciseId: 'curl-femoral-d3', sets: makeSets('demo-w3-cf3', 30, [12, 12, 12], [2, 1, 1]) },
        { exerciseId: 'patada-gluteo', sets: makeSets('demo-w3-pg', 10, [15, 15, 15], [2, 2, 1], false, true) },
      ],
      'Gran progreso en pierna completa con Frecuencia 2 y 10+ series por grupo.'
    ),
    makeSession(
      'demo-w3-d4',
      'day-4',
      w3,
      4,
      18,
      55,
      [
        { exerciseId: 'remo-sentado', sets: makeSets('demo-w3-rs', 37.5, [10, 10, 10, 10], [2, 2, 2, 2]) },
        { exerciseId: 'press-pecho-d4', sets: makeSets('demo-w3-pp4', 32, [8, 8, 7], [2, 2, 2]) },
        { exerciseId: 'press-militar', sets: makeSets('demo-w3-pm', 9, [10, 10, 10], [2, 2, 2]) },
        { exerciseId: 'extension-triceps', sets: makeSets('demo-w3-et', 15, [12, 12, 12], [2, 2, 1], false, true) },
        { exerciseId: 'curl-biceps-d4', sets: makeSets('demo-w3-cb4', 10, [12, 12, 12], [2, 1, 1], false, true) },
      ],
      'Cierre fuerte de la semana 3. Superé el límite superior en Remo, Press Militar y brazos.'
    ),
  ];
}
