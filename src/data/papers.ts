import type { ScientificPaper } from '../types';

export const SCIENTIFIC_PAPERS: ScientificPaper[] = [
  {
    id: 'bernardez-2022',
    authors: 'Bernárdez-Vázquez et al.',
    year: 2022,
    title: 'Resistance Training Variables for Optimization of Muscle Hypertrophy: An Umbrella Review',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9302196/',
    variableControlled: 'Descansos, orden de ejercicios, RIR y cadencia',
    appApplication:
      'Prioriza Hip Thrust al inicio del Día 1 sin fatiga previa, fija descansos de 150-180 s en compuestos y recuerda mantener cadencia de 2-4 s por repetición con RIR 1-2.',
    keyTakeaway:
      'Descansos largos en ejercicios multiarticulares y cercanía moderada al fallo maximizan el volumen efectivo y la hipertrofia.',
  },
  {
    id: 'schoenfeld-2017',
    authors: 'Schoenfeld, Ogborn & Krieger',
    year: 2017,
    title: 'Dose-response relationship between weekly resistance training volume and increases in muscle mass',
    url: 'https://pubmed.ncbi.nlm.nih.gov/27433992/',
    variableControlled: 'Volumen semanal por grupo muscular (series efectivas)',
    appApplication:
      'Controla las metas semanales en las barras de progreso: Glúteos 16 series (>10), Isquios 8-10+, Cuádriceps 8-11+ (con Extensión opcional activable) y 6-8 en tren superior.',
    keyTakeaway:
      'Existe una clara relación dosis-respuesta: superar las 10 series semanales por músculo prioritario potencia el crecimiento muscular.',
  },
  {
    id: 'schoenfeld-2016',
    authors: 'Schoenfeld, Ogborn & Krieger',
    year: 2016,
    title: 'Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy',
    url: 'https://pubmed.ncbi.nlm.nih.gov/27102172/',
    variableControlled: 'Frecuencia semanal (2 estímulos por grupo) y recuperación',
    appApplication:
      'Estructura la división en Lunes/Jueves para tren inferior (Frecuencia 2) y Martes/Viernes para tren superior, junto con la alerta de recuperación de 72 horas entre Día 1 y Día 3.',
    keyTakeaway:
      'Entrenar cada grupo muscular al menos 2 veces por semana suele ser superior a 1 vez por semana para maximizar la hipertrofia.',
  },
  {
    id: 'roberts-2023',
    authors: 'Roberts et al.',
    year: 2023,
    title: 'Mechanisms of mechanical overload-induced skeletal muscle hypertrophy',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10625844/',
    variableControlled: 'Sobrecarga mecánica progresiva (doble progresión)',
    appApplication:
      'Alimenta el motor automático "¡Listo para subir peso!": al completar todas las series en el límite superior de reps con RIR ≥ 1, sugiere +2.5 a +5 kg (inferior) o +1 a +2 kg (superior).',
    keyTakeaway:
      'La tensión mecánica progresiva sostenida en el tiempo es el principal detonante molecular de la hipertrofia.',
  },
  {
    id: 'krzysztofik-2019',
    authors: 'Krzysztofik et al.',
    year: 2019,
    title: 'Maximizing Muscle Hypertrophy: A Systematic Review of Advanced Resistance Training Techniques and Methods',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6950543/',
    variableControlled: 'Técnicas avanzadas (Drop Set, Excéntrica acentuada, Superseries)',
    appApplication:
      'Integra etiquetas opcionales por serie para registrar Drop Set (-20% en Curl Femoral), fase excéntrica de 3 s (Patada de Glúteo) y superseries (Elevaciones Laterales / Tríceps + Bíceps).',
    keyTakeaway:
      'Las técnicas avanzadas son herramientas eficientes para aumentar estrés metabólico o ahorrar tiempo sin sacrificar la sesión de 60-75 min.',
  },
];
