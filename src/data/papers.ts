import type { ScientificPaper } from '../types';

export const SCIENTIFIC_PAPERS: ScientificPaper[] = [
  {
    id: 'bernardez-2022',
    authors: 'Bernárdez-Vázquez et al.',
    year: 2022,
    title: 'Resistance Training Variables for Optimization of Muscle Hypertrophy: An Umbrella Review',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9302196/',
    variableControlled: 'Volumen por ejercicio, músculos biarticulares, cadencia y orden',
    appApplication:
      'Usa 3–4 series por ejercicio sumando ≥10 series semanales en tren inferior, incluye monoarticulares fijos (Curl Femoral y Extensión) para músculos biarticulares, cadencia de 0.5–8 s y prioriza Hip Thrust al inicio por objetivo práctico (el orden no mostró ventaja estadística significativa en Nunes et al., 2020).',
    keyTakeaway:
      'El volumen semanal (≥10 series/grupo con 2–3+ series por ejercicio) es la variable más determinante; esta revisión no evalúa intervalos de descanso.',
  },
  {
    id: 'schoenfeld-2017',
    authors: 'Schoenfeld, Ogborn & Krieger',
    year: 2017,
    title: 'Dose-response relationship between weekly resistance training volume and increases in muscle mass',
    url: 'https://pubmed.ncbi.nlm.nih.gov/27433992/',
    variableControlled: 'Volumen semanal por grupo muscular (dosis-respuesta)',
    appApplication:
      'Lleva Glúteos (12–15 series), Isquiotibiales (10 series) y Cuádriceps (10 series) por encima del umbral óptimo de 10+ series semanales, mientras mantiene volumen moderado (6–8 series) en tren superior enfocado en fortalecimiento y vigila el exceso de fatiga.',
    keyTakeaway:
      'Cada serie semanal adicional aporta ~+0.37% de hipertrofia (P = 0.002), con mejores resultados en ≥10 series frente a <5, respetando un techo tolerable.',
  },
  {
    id: 'schoenfeld-2016',
    authors: 'Schoenfeld, Ogborn & Krieger',
    year: 2016,
    title: 'Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy',
    url: 'https://pubmed.ncbi.nlm.nih.gov/27102172/',
    variableControlled: 'Frecuencia semanal (≥2 estímulos) y descargas (deload)',
    appApplication:
      'Organiza la semana para dar Frecuencia 2 real a Glúteos, Isquiotibiales, Cuádriceps, Espalda, Pecho y Hombros (D1/D3 pierna completa y D2/D4 superior), junto con alertas de estancamiento/fatiga para programar descargas.',
    keyTakeaway:
      'Entrenar cada grupo muscular ≥2 veces por semana supera a 1 vez por semana (6.8% vs 3.7%, P = 0.003); las descargas previenen el sobreentrenamiento.',
  },
  {
    id: 'roberts-2023',
    authors: 'Roberts et al.',
    year: 2023,
    title: 'Mechanisms of mechanical overload-induced skeletal muscle hypertrophy',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10625844/',
    variableControlled: 'Sobrecarga mecánica, recuperación 48–72 h y fisiología femenina',
    appApplication:
      'Sustenta el motor de doble progresión (mTORC1), la ventana de 48–72 h entre sesiones de pierna (persistencia de biogénesis ribosomal rRNA), el descanso activo aeróbico del miércoles (capilarización) y las alertas para evitar hielo o AINEs en dosis altas post-entreno.',
    keyTakeaway:
      'La hipertrofia relativa es equivalente entre mujeres y hombres (P = 0.31); la adaptación miofibrilar real requiere proteína suficiente y ~6–10 semanas (15–20 sesiones).',
  },
  {
    id: 'krzysztofik-2019',
    authors: 'Krzysztofik et al.',
    year: 2019,
    title: 'Maximizing Muscle Hypertrophy: A Systematic Review of Advanced Resistance Training Techniques and Methods',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6950543/',
    variableControlled: 'Cargas para fuerza, tempo excéntrico, superseries y Drop Sets',
    appApplication:
      'Usa 6–10 reps (RIR 2) en básicos de tren superior para priorizar fuerza, promueve una excéntrica controlada de ~2 s (más eficiente que 4 s), mantiene la superserie antagonista Tríceps + Bíceps en D4 y reserva los Drop Sets para ahorrar tiempo o romper mesetas.',
    keyTakeaway:
      'Las superseries antagonistas optimizan el tiempo sin perder volumen; los drop sets y excéntricas lentas son herramientas puntuales más que obligatorias cada semana.',
  },
];
