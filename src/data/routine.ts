import type {
  DayId,
  ExerciseCustomConfig,
  ExerciseTemplate,
  MuscleGroupKey,
  WeeklyScheduleItem,
  WorkoutDayTemplate,
} from '../types';

export const USER_PROFILE = {
  profile: 'Mujer, nivel intermedio, gimnasio completo, sesiones de 50 a 75 minutos (60–75 min tren inferior, 45–55 min tren superior).',
  goal: 'Maximizar hipertrofia en glúteos y piernas (Frecuencia 2, ≥10 series/semana) y fortalecer de forma equilibrada el tren superior (6–10 reps, RIR 2).',
  frequency: 'Frecuencia 2 en todos los grupos principales (Glúteos, Isquios, Cuádriceps, Espalda, Pecho y Hombros).',
  recoveryRule: 'Ventana de 48 a 72 horas entre sesiones de tren inferior (ideal 72 h, Lunes y Jueves; biogénesis ribosomal 48–72 h, Roberts et al., 2023).',
  cadenceRule: 'Excéntrica controlada de ~2 s y concéntrica firme (rango efectivo 0.5–8 s; Krzysztofik et al., 2019; Bernárdez-Vázquez et al., 2022).',
  rirRule: 'Hipertrofia tren inferior: RIR 1–2 · Fortalecimiento tren superior: RIR 2.',
  targetDurationMin: 60,
  targetDurationMax: 75,
};

export const WEEKLY_SCHEDULE: WeeklyScheduleItem[] = [
  {
    weekday: 1,
    label: 'Lunes',
    shortLabel: 'Lun',
    dayId: 'day-1',
    title: 'Día 1 – Pierna (Énfasis Glúteo e Isquios)',
    note: 'Glúteos, cadena posterior + prensa de cuádriceps',
  },
  {
    weekday: 2,
    label: 'Martes',
    shortLabel: 'Mar',
    dayId: 'day-2',
    title: 'Día 2 – Tren Superior A (Fuerza)',
    note: 'Espalda, pecho y deltoides medio (6–10 reps en básicos)',
  },
  {
    weekday: 3,
    label: 'Miércoles',
    shortLabel: 'Mié',
    dayId: 'rest',
    title: 'Descanso activo / recuperación',
    note: 'Cardio aeróbico suave (capilarización) y movilidad',
  },
  {
    weekday: 4,
    label: 'Jueves',
    shortLabel: 'Jue',
    dayId: 'day-3',
    title: 'Día 3 – Pierna (Énfasis Glúteo y Cuádriceps)',
    note: '48–72 h tras Día 1 · Frecuencia 2 pierna completa',
  },
  {
    weekday: 5,
    label: 'Viernes',
    shortLabel: 'Vie',
    dayId: 'day-4',
    title: 'Día 4 – Tren Superior B (Fuerza)',
    note: 'Espalda, pecho, hombro y superserie antagonista de brazos',
  },
  {
    weekday: 6,
    label: 'Sábado',
    shortLabel: 'Sáb',
    dayId: 'rest',
    title: 'Recuperación',
    note: 'Ventana de recuperación 48–72 h para tren inferior',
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
    title: 'Pierna: Énfasis Glúteo e Isquios',
    subtitle: 'Hipertrofia de glúteos, cadena posterior y primer estímulo de cuádriceps',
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
          'Primer ejercicio del día por prioridad práctica para aplicar máxima tensión mecánica en glúteos sin fatiga previa (Bernárdez-Vázquez et al., 2022; Roberts et al., 2023).',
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
          'Descanso de 2.5 a 3 min para mantener calidad técnica y carga efectiva en bisagra de cadera; aporta estímulo directo a isquiotibiales y glúteos.',
      },
      {
        id: 'prensa-piernas',
        dayId: 'day-1',
        name: 'Prensa de Piernas Inclinada',
        sets: 3,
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
        technicalNote:
          'Asegura Frecuencia 2 en cuádriceps (Schoenfeld et al., 2016) con 3 series eficientes por ejercicio (Bernárdez-Vázquez et al., 2022).',
        alternative: {
          name: 'Sentadilla Goblet con Mancuerna (Talones Elevados)',
          equipmentLabel: 'Sin máquina · Mancuerna + discos bajo talones',
          execution:
            'Sujeta una mancuerna pegada al pecho con los talones sobre dos discos bajos; desciende profundo con el torso erguido y empuja sin bloquear las rodillas.',
          technicalNote:
            'Reemplazo equivalente para cuádriceps y glúteos manteniendo el mismo patrón de flexión profunda de rodilla y cadera.',
          visualId: 'alt-prensa-piernas',
        },
      },
      {
        id: 'curl-femoral',
        dayId: 'day-1',
        name: 'Curl Femoral en Máquina',
        sets: 3,
        repMin: 10,
        repMax: 12,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'lower',
        muscleDisplay: 'Isquiotibiales',
        volumeMuscles: ['isquiotibiales'],
        execution:
          'Rodillo sobre los tobillos, cadera pegada al banco, flexión controlada hasta contracción completa y descenso en ~2 segundos sin dejar caer las placas.',
        technicalNote:
          'Aislamiento monoarticular esencial para estimular por completo los isquiotibiales biarticulares (Bernárdez-Vázquez et al., 2022).',
        advancedTechnique: {
          name: 'Drop Set puntual (última serie)',
          shortLabel: 'Drop Set',
          description:
            'Uso opcional y puntual en la última serie (-20% peso) para ahorrar tiempo o romper mesetas, no obligatorio cada semana (Krzysztofik et al., 2019).',
        },
        alternative: {
          name: 'Curl Femoral con Mancuerna en Banco',
          equipmentLabel: 'Sin máquina · Banco plano + mancuerna',
          execution:
            'Acostada boca abajo en un banco plano, sujeta una mancuerna entre los pies, flexiona rodillas hacia los glúteos sin despegar la cadera y baja en ~2 s.',
          technicalNote:
            'Cumple exactamente la misma función de flexión de rodilla monoarticular para isquiotibiales cuando la máquina está ocupada.',
          visualId: 'alt-curl-femoral',
        },
      },
    ],
  },
  {
    id: 'day-2',
    shortName: 'Día 2',
    title: 'Tren Superior A (Fuerza)',
    subtitle: 'Fortalecimiento equilibrado: espalda, pecho y hombros',
    bodyRegion: 'upper',
    isLowerBody: false,
    recommendedWeekday: 2,
    exercises: [
      {
        id: 'jalon-pecho',
        dayId: 'day-2',
        name: 'Jalón al Pecho en Polea',
        sets: 4,
        repMin: 6,
        repMax: 10,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'upper',
        muscleDisplay: 'Espalda',
        volumeMuscles: ['espalda'],
        execution:
          'Agarre ligeramente más abierto que los hombros, muslos fijos bajo rodillos, tracciona llevando codos hacia abajo y atrás hasta acercar la barra a la parte superior del pecho; retorno controlado hasta estirar completo.',
        technicalNote:
          'Rango de 6–10 reps (RIR 2) con concéntrica firme para priorizar ganancia de fuerza en tren superior (Bernárdez-Vázquez et al., 2022; Krzysztofik et al., 2019).',
        alternative: {
          name: 'Dominadas Asistidas con Banda',
          equipmentLabel: 'Sin polea · Barra fija + banda elástica',
          execution:
            'Coloca una banda elástica en la barra bajo la rodilla o pie, agarre más ancho que hombros y tracciona llevando el pecho hacia la barra; baja en ~2 s hasta estirar.',
          technicalNote:
            'Mismo patrón de tracción vertical para dorsales y espalda alta con intensidad ajustable mediante el grosor de la banda.',
          visualId: 'alt-jalon-pecho',
        },
      },
      {
        id: 'press-inclinado',
        dayId: 'day-2',
        name: 'Press Inclinado con Mancuernas',
        sets: 3,
        repMin: 6,
        repMax: 10,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'upper',
        muscleDisplay: 'Pecho / Hombro anterior',
        volumeMuscles: ['pecho'],
        execution:
          'Banco a 30 grados, hombros retraídos contra el respaldo, empuja hacia arriba con control y desciende manteniendo codos a 45 grados respecto al torso.',
        technicalNote:
          'Primer estímulo semanal de empuje en rango de fuerza (6–10 reps, RIR 2).',
      },
      {
        id: 'elevaciones-laterales',
        dayId: 'day-2',
        name: 'Elevaciones Laterales con Mancuernas',
        sets: 3,
        repMin: 12,
        repMax: 15,
        restMinSec: 90,
        restMaxSec: 90,
        defaultRestSec: 90,
        bodyRegion: 'upper',
        muscleDisplay: 'Hombros (deltoides medio)',
        volumeMuscles: ['hombros'],
        execution:
          'Eleva a los costados con ligera flexión de codos hasta la altura de los hombros sin balancear el tronco; descenso controlado en ~2 segundos.',
        advancedTechnique: {
          name: 'Superserie con Curl de Bíceps en Polea',
          shortLabel: 'Superserie',
          description:
            'Emparejar opcionalmente en Superserie con Curl de Bíceps en Polea (3 series × 12-15 reps) para optimizar tiempo (Krzysztofik et al., 2019).',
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
          'Codos pegados a los costados, flexiona ambos antebrazos con control evitando balancear la cadera; descenso controlado hasta estirar por completo.',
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
        alternative: {
          name: 'Curl de Bíceps con Mancuernas',
          equipmentLabel: 'Sin polea · Mancuernas',
          execution:
            'De pie con codos pegados a las costillas, flexiona ambos antebrazos girando ligeramente la muñeca arriba y desciende en ~2 s sin balancear el tronco.',
          technicalNote:
            'Reemplazo directo para bíceps sin depender de la estación de poleas.',
          visualId: 'alt-curl-biceps',
        },
      },
    ],
  },
  {
    id: 'day-3',
    shortName: 'Día 3',
    title: 'Pierna: Énfasis Glúteo y Cuádriceps',
    subtitle: 'Frecuencia 2 de glúteos, cuádriceps e isquiotibiales',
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
          'Cumple la Frecuencia 2 en piernas y glúteos (Schoenfeld et al., 2016) con alta tensión mecánica en estiramiento.',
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
          'Ajusta el respaldo para alinear el eje de la rodilla con la máquina, extiende de forma controlada apretando cuádriceps arriba y baja en ~2 segundos.',
        technicalNote:
          'Ejercicio fijo clave: el recto femoral es un músculo biarticular que requiere aislamiento monoarticular para hipertrofia completa y alcanza 10 series semanales (Bernárdez-Vázquez et al., 2022; Schoenfeld et al., 2017).',
        alternative: {
          name: 'Zancada Corta con Mancuernas (Torso Erguido)',
          equipmentLabel: 'Sin máquina · Mancuernas',
          perSide: true,
          execution:
            'Da un paso moderado con el torso totalmente erguido, flexiona permitiendo que la rodilla delantera avance con control y empuja fuerte con el cuádriceps al subir.',
          technicalNote:
            'Mantiene el estímulo dominante en cuádriceps cuando la máquina de extensión está ocupada.',
          visualId: 'alt-extension-cuadriceps',
        },
      },
      {
        id: 'curl-femoral-d3',
        dayId: 'day-3',
        name: 'Curl Femoral Sentado en Máquina',
        sets: 3,
        repMin: 10,
        repMax: 12,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'lower',
        muscleDisplay: 'Isquiotibiales',
        volumeMuscles: ['isquiotibiales'],
        execution:
          'Ajusta el respaldo y el rodillo sobre los tobillos con el muslo bien fijado; flexiona con control hasta el final del recorrido y regresa en ~2 segundos sin dejar caer las placas.',
        technicalNote:
          'Completa Frecuencia 2 y 10 series semanales en isquiotibiales (Schoenfeld et al., 2016, 2017). Si no hay máquina sentada, usa la variante acostada.',
        alternative: {
          name: 'Curl Femoral Deslizante o con Fitball',
          equipmentLabel: 'Sin máquina · Colchoneta + sliders/toalla o fitball',
          execution:
            'Acostada boca arriba, eleva la cadera en puente, desliza los talones hacia los glúteos manteniendo la pelvis arriba y vuelve lento en ~2 s.',
          technicalNote:
            'Excelente alternativa de flexión de rodilla en estiramiento para sostener Frecuencia 2 en isquiotibiales sin máquina.',
          visualId: 'alt-curl-femoral-d3',
        },
      },
      {
        id: 'patada-gluteo',
        dayId: 'day-3',
        name: 'Patada de Glúteo en Polea',
        sets: 3,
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
        technicalNote:
          'Cierra la semana con 15 series directas de glúteo en Frecuencia 2. Excéntrica controlada de ~2 s es más eficiente en tiempo que 4 s (Krzysztofik et al., 2019).',
        advancedTechnique: {
          name: 'Excéntrica controlada (2–3 s)',
          shortLabel: 'Excéntrica 2–3s',
          description:
            'Regreso controlado de ~2 s (o 3 s puntual para mayor control motor) sin comprometer repeticiones totales (Krzysztofik et al., 2019).',
        },
        alternative: {
          name: 'Patada de Glúteo en Cuadrupedia (Banda / Mancuerna)',
          equipmentLabel: 'Sin polea · Colchoneta + banda o mancuerna',
          perSide: true,
          execution:
            'Apoya manos y rodillas con espalda neutra, coloca una banda sobre rodillas o mancuerna en la corva y extiende la pierna atrás y arriba apretando el glúteo.',
          technicalNote:
            'Aísla la extensión de cadera del glúteo mayor sin necesidad de polea baja ni tobillera.',
          visualId: 'alt-patada-gluteo',
        },
      },
    ],
  },
  {
    id: 'day-4',
    shortName: 'Día 4',
    title: 'Tren Superior B (Fuerza)',
    subtitle: 'Espalda, pecho, hombros y superserie antagonista de brazos',
    bodyRegion: 'upper',
    isLowerBody: false,
    recommendedWeekday: 5,
    exercises: [
      {
        id: 'remo-sentado',
        dayId: 'day-4',
        name: 'Remo Sentado en Polea',
        sets: 4,
        repMin: 6,
        repMax: 10,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'upper',
        muscleDisplay: 'Espalda',
        volumeMuscles: ['espalda'],
        execution:
          'Rodillas semiflexionadas, pecho erguido, tira del agarre hacia el abdomen juntando escápulas al final y extiende de forma controlada.',
        technicalNote:
          'Segundo estímulo semanal de tracción en rango de fuerza (6–10 reps, RIR 2).',
        alternative: {
          name: 'Remo Unilateral con Mancuerna en Banco',
          equipmentLabel: 'Sin polea · Banco plano + mancuerna',
          perSide: true,
          execution:
            'Apoya mano y rodilla contrarias en banco plano con espalda recta; lleva el codo hacia la cadera apretando escápula y baja en ~2 s hasta estirar.',
          technicalNote:
            'Reemplazo de tracción horizontal para espalda media sin usar la polea baja.',
          visualId: 'alt-remo-sentado',
        },
      },
      {
        id: 'press-pecho-d4',
        dayId: 'day-4',
        name: 'Press de Pecho en Máquina / Mancuernas',
        sets: 3,
        repMin: 6,
        repMax: 10,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'upper',
        muscleDisplay: 'Pecho / Tríceps',
        volumeMuscles: ['pecho'],
        execution:
          'Escápulas retraídas contra el respaldo, empuja con firmeza al frente manteniendo codos a ~45° y desciende en ~2 segundos con control.',
        technicalNote:
          'Equilibra el tren superior dando Frecuencia 2 y 6 series semanales al empuje de pecho (Schoenfeld et al., 2016, 2017).',
        alternative: {
          name: 'Press Plano con Mancuernas en Banco',
          equipmentLabel: 'Sin máquina · Banco plano + mancuernas',
          execution:
            'Tumbada en banco plano con escápulas retraídas, desciende mancuernas controladas con codos a ~45° y empuja firme arriba sin chocarlas.',
          technicalNote:
            'Mismo patrón de empuje horizontal para sostener Frecuencia 2 y fuerza en pecho cuando la máquina está ocupada.',
          visualId: 'alt-press-pecho-d4',
        },
      },
      {
        id: 'press-militar',
        dayId: 'day-4',
        name: 'Press Militar con Mancuernas',
        sets: 3,
        repMin: 6,
        repMax: 10,
        restMinSec: 120,
        restMaxSec: 120,
        defaultRestSec: 120,
        bodyRegion: 'upper',
        muscleDisplay: 'Hombros',
        volumeMuscles: ['hombros'],
        execution:
          'Mancuernas a la altura de las orejas, abdomen firme, presiona verticalmente sin hiperextender lumbar y baja con control con codos ligeramente hacia adelante.',
        technicalNote:
          'Fortalecimiento vertical de hombros y estabilidad de core (6–10 reps, RIR 2).',
      },
      {
        id: 'extension-triceps',
        dayId: 'day-4',
        name: 'Extensión de Tríceps en Polea',
        sets: 3,
        repMin: 10,
        repMax: 12,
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
            'Superserie antagonista con Curl de Bíceps en Polea (3 series × 10-12 reps, descansando 90 s tras completar ambos) (Krzysztofik et al., 2019).',
        },
        supersetWithId: 'curl-biceps-d4',
        alternative: {
          name: 'Extensión de Tríceps Copa con Mancuerna',
          equipmentLabel: 'Sin polea · 1 mancuerna',
          execution:
            'Sujeta una mancuerna sobre la cabeza con ambas manos, codos cerrados apuntando al frente; baja controlado detrás de la cabeza y extiende firme.',
          technicalNote:
            'Excelente estímulo en estiramiento para la cabeza larga del tríceps sin usar polea alta.',
          visualId: 'alt-extension-triceps',
        },
      },
      {
        id: 'curl-biceps-d4',
        dayId: 'day-4',
        name: 'Curl de Bíceps en Polea (Superserie)',
        sets: 3,
        repMin: 10,
        repMax: 12,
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
        alternative: {
          name: 'Curl de Bíceps con Mancuernas',
          equipmentLabel: 'Sin polea · Mancuernas',
          execution:
            'De pie con codos pegados a las costillas, flexiona ambos antebrazos con control contrayendo bíceps y desciende en ~2 s sin balancear la cadera.',
          technicalNote:
            'Sustituto directo de la polea baja para mantener la superserie antagonista con tríceps.',
          visualId: 'alt-curl-biceps',
        },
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
  gluteos: { label: 'Glúteos', targetMin: 12, targetMax: 15, priority: 'alta' },
  isquiotibiales: { label: 'Isquiotibiales', targetMin: 10, targetMax: 12, priority: 'alta' },
  cuadriceps: { label: 'Cuádriceps', targetMin: 10, targetMax: 12, priority: 'alta' },
  espalda: { label: 'Espalda', targetMin: 6, targetMax: 8, priority: 'media' },
  pecho: { label: 'Pecho', targetMin: 6, targetMax: 8, priority: 'media' },
  hombros: { label: 'Hombros', targetMin: 6, targetMax: 8, priority: 'media' },
  brazos: { label: 'Brazos', targetMin: 6, targetMax: 8, priority: 'complementaria' },
};

export function isExerciseEnabled(
  exercise: ExerciseTemplate,
  exerciseConfigs: Record<string, ExerciseCustomConfig>
): boolean {
  if (!exercise.optional) return true;
  const custom = exerciseConfigs[exercise.id];
  if (custom && typeof custom.enabled === 'boolean') {
    return custom.enabled;
  }
  return exercise.defaultEnabled ?? false;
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
