export type ExerciseVisualKey =
  | 'hip-thrust'
  | 'rdl'
  | 'prensa-piernas'
  | 'curl-femoral'
  | 'curl-femoral-d3'
  | 'sentadilla-bulgara'
  | 'extension-cuadriceps'
  | 'patada-gluteo'
  | 'jalon-pecho'
  | 'press-inclinado'
  | 'elevaciones-laterales'
  | 'remo-sentado'
  | 'press-pecho-d4'
  | 'press-militar'
  | 'extension-triceps'
  | 'curl-biceps'
  | 'alt-prensa-piernas'
  | 'alt-curl-femoral'
  | 'alt-jalon-pecho'
  | 'alt-curl-biceps'
  | 'alt-extension-cuadriceps'
  | 'alt-curl-femoral-d3'
  | 'alt-patada-gluteo'
  | 'alt-remo-sentado'
  | 'alt-press-pecho-d4'
  | 'alt-extension-triceps';

export interface ExerciseVisualMeta {
  visualKey: ExerciseVisualKey;
  phase1Label: string;
  phase2Label: string;
  primaryMuscle: string;
  keyCue: string;
  setupCue: string;
  executionCue: string;
  avoidCue: string;
}

export const EXERCISE_VISUALS: Record<string, ExerciseVisualMeta> = {
  'hip-thrust': {
    visualKey: 'hip-thrust',
    phase1Label: 'Inicio (cadera abajo)',
    phase2Label: 'Contracción (90°)',
    primaryMuscle: 'Glúteos',
    keyCue: 'Espinillas verticales a 90° arriba y torso alineado con muslos.',
    setupCue: 'Borde inferior de escápulas en el banco y barra acolchada sobre la cadera.',
    executionCue: 'Empuja desde los talones hasta alinear cadera con hombros y rodillas; pausa breve arriba.',
    avoidCue: 'Hiperextender la zona lumbar arriba o apoyar los pies demasiado cerca/lejos.',
  },
  rdl: {
    visualKey: 'rdl',
    phase1Label: 'Inicio (erguida)',
    phase2Label: 'Bisagra de cadera',
    primaryMuscle: 'Isquios y Glúteos',
    keyCue: 'Empuja la cadera hacia atrás manteniendo la barra rozando las piernas.',
    setupCue: 'Pies al ancho de caderas, rodillas semiflexionadas y pecho firme.',
    executionCue: 'Desciende con espalda neutra hasta sentir estiramiento en isquios y extiende la cadera fuerte.',
    avoidCue: 'Redondear la espalda baja o convertirlo en sentadilla flexionando demasiado las rodillas.',
  },
  'prensa-piernas': {
    visualKey: 'prensa-piernas',
    phase1Label: 'Flexión profunda',
    phase2Label: 'Empuje controlado',
    primaryMuscle: 'Cuádriceps y Glúteos',
    keyCue: 'Glúteo y espalda baja pegados al respaldo durante todo el recorrido.',
    setupCue: 'Pies al ancho de caderas en la zona media-alta de la plataforma.',
    executionCue: 'Baja profundo con control y empuja en diagonal sin llegar a bloquear las rodillas.',
    avoidCue: 'Despegar el sacro del asiento abajo o bloquear rodillas bruscamente arriba.',
  },
  'curl-femoral': {
    visualKey: 'curl-femoral',
    phase1Label: 'Extensión inicial',
    phase2Label: 'Flexión completa',
    primaryMuscle: 'Isquiotibiales',
    keyCue: 'Mantén la cadera pegada al banco al flexionar las rodillas.',
    setupCue: 'Rodillo sobre los tobillos/tendón de Aquiles y rodillas alineadas al eje.',
    executionCue: 'Lleva talones hacia glúteos con control y regresa en ~2 s sin soltar las placas.',
    avoidCue: 'Levantar la cadera del banco para impulsarte o dejar caer el peso rápido.',
  },
  'curl-femoral-d3': {
    visualKey: 'curl-femoral-d3',
    phase1Label: 'Piernas extendidas',
    phase2Label: 'Flexión bajo asiento',
    primaryMuscle: 'Isquiotibiales',
    keyCue: 'Muslo firme bajo la almohadilla y rango completo hacia atrás.',
    setupCue: 'Ajusta respaldo para alinear el eje de la rodilla con la bisagra de la máquina.',
    executionCue: 'Flexiona los talones por debajo del asiento apretando isquios y retorna en ~2 s.',
    avoidCue: 'Despegar la espalda del respaldo o acortar la fase de estiramiento.',
  },
  'sentadilla-bulgara': {
    visualKey: 'sentadilla-bulgara',
    phase1Label: 'Posición alta',
    phase2Label: 'Descenso vertical',
    primaryMuscle: 'Glúteos y Cuádriceps',
    keyCue: 'Torso levemente inclinado al frente y espinilla delantera casi vertical.',
    setupCue: 'Empeine trasero apoyado en banco, paso amplio y mancuernas pegadas al cuerpo.',
    executionCue: 'Desciende verticalmente llevando la rodilla trasera hacia abajo y empuja con todo el pie delantero.',
    avoidCue: 'Despegar el talón delantero o colapsar la rodilla hacia adentro.',
  },
  'extension-cuadriceps': {
    visualKey: 'extension-cuadriceps',
    phase1Label: 'Flexión a 90°',
    phase2Label: 'Extensión completa',
    primaryMuscle: 'Cuádriceps (recto femoral)',
    keyCue: 'Extiende con control hasta contraer firme arriba y baja en ~2 s.',
    setupCue: 'Espalda apoyada y eje de la rodilla alineado con el eje de la máquina.',
    executionCue: 'Sube el rodillo de forma fluida, haz una breve pausa arriba y desciende controlado.',
    avoidCue: 'Dar tirones con la cadera o despegar el glúteo del asiento.',
  },
  'patada-gluteo': {
    visualKey: 'patada-gluteo',
    phase1Label: 'Posición neutra',
    phase2Label: 'Extensión de cadera',
    primaryMuscle: 'Glúteos',
    keyCue: 'Aísla el movimiento desde la cadera sin arquear la espalda baja.',
    setupCue: 'Tobillera en polea baja, sujeta la columna para estabilizar el torso.',
    executionCue: 'Extiende la pierna hacia atrás y ligeramente en diagonal contrayendo glúteo; regresa en ~2 s.',
    avoidCue: 'Balancear el torso o hiperextender la zona lumbar para ganar recorrido.',
  },
  'jalon-pecho': {
    visualKey: 'jalon-pecho',
    phase1Label: 'Estiramiento arriba',
    phase2Label: 'Tracción al pecho',
    primaryMuscle: 'Espalda (dorsales)',
    keyCue: 'Lleva los codos hacia abajo y atrás acercando la barra al pecho alto.',
    setupCue: 'Muslos firmes bajo rodillos y agarre ligeramente más ancho que los hombros.',
    executionCue: 'Deprime escápulas, tracciona hacia la clavícula y regresa hasta estirar completo.',
    avoidCue: 'Tirar hacia atrás con la espalda baja o bajar la barra detrás de la nuca.',
  },
  'press-inclinado': {
    visualKey: 'press-inclinado',
    phase1Label: 'Codos a 45° abajo',
    phase2Label: 'Empuje vertical',
    primaryMuscle: 'Pecho superior',
    keyCue: 'Banco a 30° con codos a ~45° respecto al torso, sin abrirlos a 90°.',
    setupCue: 'Escápulas retraídas contra el respaldo y pies firmes en el suelo.',
    executionCue: 'Empuja hacia arriba con control acercando las mancuernas sobre el pecho alto.',
    avoidCue: 'Despegar los hombros del banco o rebotar las mancuernas abajo.',
  },
  'elevaciones-laterales': {
    visualKey: 'elevaciones-laterales',
    phase1Label: 'Brazos a los lados',
    phase2Label: 'Altura de hombros',
    primaryMuscle: 'Hombro (deltoides medio)',
    keyCue: 'Sube con ligera flexión de codos guiando el movimiento con los codos.',
    setupCue: 'De pie, abdomen firme y mancuernas a los costados de las caderas.',
    executionCue: 'Eleva en línea lateral hasta la altura de los hombros y baja controlado en ~2 s.',
    avoidCue: 'Balancear el tronco o encoger el trapecio hacia las orejas.',
  },
  'curl-biceps-d2': {
    visualKey: 'curl-biceps',
    phase1Label: 'Extensión inicial',
    phase2Label: 'Contracción arriba',
    primaryMuscle: 'Bíceps',
    keyCue: 'Codos pegados a las costillas sin balancear la cadera.',
    setupCue: 'De pie frente a polea baja, agarre firme y hombros relajados atrás.',
    executionCue: 'Flexiona los antebrazos contrayendo bíceps y extiende controlado hasta abajo.',
    avoidCue: 'Adelantar demasiado los codos o usar impulso con la espalda baja.',
  },
  'remo-sentado': {
    visualKey: 'remo-sentado',
    phase1Label: 'Estiramiento escapular',
    phase2Label: 'Retracción al abdomen',
    primaryMuscle: 'Espalda media',
    keyCue: 'Junta las escápulas al final manteniendo el pecho erguido.',
    setupCue: 'Rodillas semiflexionadas, torso recto y agarre neutro al frente.',
    executionCue: 'Tira del agarre hacia el abdomen con codos cerca del cuerpo y extiende controlado.',
    avoidCue: 'Mecer el torso adelante y atrás con la zona lumbar.',
  },
  'press-pecho-d4': {
    visualKey: 'press-pecho-d4',
    phase1Label: 'Inicio (retracción)',
    phase2Label: 'Empuje al frente',
    primaryMuscle: 'Pecho y tríceps',
    keyCue: 'Mantén escápulas fijas en el respaldo y codos a ~45°.',
    setupCue: 'Ajusta el asiento para que los agarres queden alineados con el centro del pecho.',
    executionCue: 'Empuja firme hacia adelante sin bloquear codos y regresa en ~2 s con control.',
    avoidCue: 'Adelantar los hombros al final o dejar caer las placas atrás.',
  },
  'press-militar': {
    visualKey: 'press-militar',
    phase1Label: 'A la altura de orejas',
    phase2Label: 'Empuje sobre cabeza',
    primaryMuscle: 'Hombros',
    keyCue: 'Abdomen firme y codos ligeramente adelantados respecto al tronco.',
    setupCue: 'Mancuernas a la altura de las orejas, muñecas neutras y espalda recta.',
    executionCue: 'Presiona verticalmente sobre la cabeza sin arquear lumbar y baja controlado.',
    avoidCue: 'Hiperextender la espalda baja o abrir codos completamente hacia atrás.',
  },
  'extension-triceps': {
    visualKey: 'extension-triceps',
    phase1Label: 'Antebrazos arriba',
    phase2Label: 'Extensión completa',
    primaryMuscle: 'Tríceps',
    keyCue: 'Codos fijos pegados a los costados: solo se mueven los antebrazos.',
    setupCue: 'Frente a polea alta, ligera inclinación del torso y hombros abajo.',
    executionCue: 'Extiende completamente hacia abajo apretando tríceps y sube controlado.',
    avoidCue: 'Abrir los codos hacia afuera o empujar el peso con los hombros.',
  },
  'curl-biceps-d4': {
    visualKey: 'curl-biceps',
    phase1Label: 'Extensión inicial',
    phase2Label: 'Contracción arriba',
    primaryMuscle: 'Bíceps',
    keyCue: 'Codos pegados a las costillas sin balancear la cadera.',
    setupCue: 'De pie frente a polea baja, agarre firme y hombros relajados atrás.',
    executionCue: 'Flexiona los antebrazos contrayendo bíceps y extiende controlado hasta abajo.',
    avoidCue: 'Adelantar demasiado los codos o usar impulso con la espalda baja.',
  },
  // ========== Alternativas si la polea o máquina está ocupada ==========
  'alt-prensa-piernas': {
    visualKey: 'alt-prensa-piernas',
    phase1Label: 'Descenso profundo',
    phase2Label: 'Empuje firme',
    primaryMuscle: 'Cuádriceps y Glúteos',
    keyCue: 'Talones elevados sobre discos bajos y torso erguido al bajar.',
    setupCue: 'Sujeta la mancuerna pegada al pecho y pies al ancho de caderas.',
    executionCue: 'Baja profundo controlando rodillas y empuja arriba sin bloquearlas.',
    avoidCue: 'Inclinar excesivamente el torso hacia adelante o colapsar rodillas adentro.',
  },
  'alt-curl-femoral': {
    visualKey: 'alt-curl-femoral',
    phase1Label: 'Extensión inicial',
    phase2Label: 'Flexión con mancuerna',
    primaryMuscle: 'Isquiotibiales',
    keyCue: 'Mantén la cadera pegada al banco y aprieta la mancuerna entre pies.',
    setupCue: 'Boca abajo en banco plano con rodillas justo en el borde.',
    executionCue: 'Flexiona rodillas hacia glúteos con control y baja en ~2 s.',
    avoidCue: 'Despegar la cadera del banco o soltar el peso rápido al descender.',
  },
  'alt-jalon-pecho': {
    visualKey: 'alt-jalon-pecho',
    phase1Label: 'Estiramiento abajo',
    phase2Label: 'Pecho hacia la barra',
    primaryMuscle: 'Espalda (dorsales)',
    keyCue: 'Codos abajo y atrás llevando el pecho alto hacia la barra.',
    setupCue: 'Banda elástica fija en barra bajo rodilla o pie y agarre amplio.',
    executionCue: 'Sube firme hasta acercar la clavícula y desciende controlado.',
    avoidCue: 'Balancear las piernas o no estirar los brazos por completo abajo.',
  },
  'alt-curl-biceps': {
    visualKey: 'alt-curl-biceps',
    phase1Label: 'Brazos abajo',
    phase2Label: 'Contracción arriba',
    primaryMuscle: 'Bíceps',
    keyCue: 'Codos pegados a las costillas sin balancear la espalda.',
    setupCue: 'De pie con una mancuerna en cada mano y hombros relajados.',
    executionCue: 'Flexiona los antebrazos contrayendo bíceps y baja controlado en ~2 s.',
    avoidCue: 'Adelantar los codos o impulsarte con la cadera.',
  },
  'alt-extension-cuadriceps': {
    visualKey: 'alt-extension-cuadriceps',
    phase1Label: 'Posición alta',
    phase2Label: 'Zancada corta',
    primaryMuscle: 'Cuádriceps',
    keyCue: 'Torso erguido para cargar al máximo el cuádriceps delantero.',
    setupCue: 'Paso moderado con mancuernas a los lados y pie delantero firme.',
    executionCue: 'Desciende vertical dejando avanzar ligeramente la rodilla y sube fuerte.',
    avoidCue: 'Despegar el talón delantero o inclinarse demasiado hacia adelante.',
  },
  'alt-curl-femoral-d3': {
    visualKey: 'alt-curl-femoral-d3',
    phase1Label: 'Puente extendido',
    phase2Label: 'Talones hacia glúteos',
    primaryMuscle: 'Isquiotibiales',
    keyCue: 'Mantén la cadera elevada durante todo el deslizamiento.',
    setupCue: 'Boca arriba en colchoneta con talones sobre sliders, toalla o fitball.',
    executionCue: 'Flexiona rodillas acercando talones a glúteos y extiende en ~2 s.',
    avoidCue: 'Dejar caer la cadera al suelo mientras flexionas las rodillas.',
  },
  'alt-patada-gluteo': {
    visualKey: 'alt-patada-gluteo',
    phase1Label: 'Cuadrupedia neutra',
    phase2Label: 'Extensión atrás',
    primaryMuscle: 'Glúteos',
    keyCue: 'Aprieta el glúteo arriba sin arquear la espalda baja.',
    setupCue: 'Manos y rodillas en colchoneta, banda o mancuerna en la corva.',
    executionCue: 'Extiende la pierna hacia atrás y arriba con pausa breve y baja en ~2 s.',
    avoidCue: 'Rotar la cadera o hiperextender la zona lumbar.',
  },
  'alt-remo-sentado': {
    visualKey: 'alt-remo-sentado',
    phase1Label: 'Estiramiento abajo',
    phase2Label: 'Codo hacia la cadera',
    primaryMuscle: 'Espalda media',
    keyCue: 'Espalda neutra y paralela al banco llevando el codo hacia atrás.',
    setupCue: 'Mano y rodilla contrarias apoyadas en banco plano.',
    executionCue: 'Tira de la mancuerna hacia la cadera juntando escápula y baja en ~2 s.',
    avoidCue: 'Girar el torso para levantar más peso o redondear la espalda.',
  },
  'alt-press-pecho-d4': {
    visualKey: 'alt-press-pecho-d4',
    phase1Label: 'Codos a 45° abajo',
    phase2Label: 'Empuje arriba',
    primaryMuscle: 'Pecho y tríceps',
    keyCue: 'Escápulas retraídas contra el banco y codos a ~45° del torso.',
    setupCue: 'Tumbada en banco plano con pies firmes y mancuernas alineadas al pecho.',
    executionCue: 'Empuja hacia arriba con control sin chocar las mancuernas.',
    avoidCue: 'Abrir codos a 90° o rebotar las mancuernas abajo.',
  },
  'alt-extension-triceps': {
    visualKey: 'alt-extension-triceps',
    phase1Label: 'Flexión detrás',
    phase2Label: 'Extensión vertical',
    primaryMuscle: 'Tríceps',
    keyCue: 'Codos cerrados y fijos apuntando al frente durante todo el recorrido.',
    setupCue: 'Sujeta una mancuerna sobre la cabeza con ambas manos y abdomen firme.',
    executionCue: 'Baja la mancuerna detrás de la cabeza y extiende vertical arriba.',
    avoidCue: 'Arquear la zona lumbar o abrir los codos hacia afuera.',
  },
};
