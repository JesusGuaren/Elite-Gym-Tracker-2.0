import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ycqxvaigtgcsbhoxoflv.supabase.co';
const SUPABASE_KEY = 'sb_publishable_4y4PJ8PyY6GSAvYCuL3NlQ_fFRqYDJY'; 
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const exercises = [
  // === CHEST (30+) ===
  { name: 'Bench Press (Barbell)', muscle_group: 'Chest', instructions: 'Barra al pecho, codos a 45 grados, empuje explosivo.' },
  { name: 'Incline Bench Press (Barbell)', muscle_group: 'Chest', instructions: 'Enfoque en la parte superior del pecho. Controla el descenso.' },
  { name: 'Dumbbell Chest Press', muscle_group: 'Chest', instructions: 'Mayor rango de movimiento que la barra. Junta las mancuernas arriba.' },
  { name: 'Incline Dumbbell Press', muscle_group: 'Chest', instructions: 'Enfoque superior con mancuernas. Evita chocar las pesas.' },
  { name: 'Chest Flys (Dumbbell)', muscle_group: 'Chest', instructions: 'Brazos casi rectos, abre como si abrazaras un árbol.' },
  { name: 'Cable Flys (High to Low)', muscle_group: 'Chest', instructions: 'Enfoque en la parte inferior del pecho.' },
  { name: 'Cable Flys (Low to High)', muscle_group: 'Chest', instructions: 'Enfoque en la parte superior del pecho.' },
  { name: 'Pec Deck Machine', muscle_group: 'Chest', instructions: 'Máquina de aperturas. Mantén la tensión constante.' },
  { name: 'Push-ups (Standard)', muscle_group: 'Chest', instructions: 'Clásico. Mantén el core firme y baja el pecho al suelo.' },
  { name: 'Diamond Push-ups', muscle_group: 'Chest', instructions: 'Manos juntas formando un diamante. Enfoque en pecho central y tríceps.' },
  { name: 'Decline Barbell Press', muscle_group: 'Chest', instructions: 'Enfoque en la parte inferior del pecho con barra.' },
  { name: 'Decline Dumbbell Press', muscle_group: 'Chest', instructions: 'Parte inferior del pecho con mancuernas.' },
  { name: 'Dips (Chest Focus)', muscle_group: 'Chest', instructions: 'Inclínate hacia adelante para activar las fibras del pecho.' },
  { name: 'Machine Chest Press', muscle_group: 'Chest', instructions: 'Prensa sentada. Empuja hacia adelante con control.' },
  { name: 'Floor Press (Dumbbell)', muscle_group: 'Chest', instructions: 'Acostado en el suelo. Limita el rango para proteger hombros.' },
  { name: 'Weighted Push-ups', muscle_group: 'Chest', instructions: 'Lagartijas con disco en la espalda.' },
  { name: 'Archer Push-ups', muscle_group: 'Chest', instructions: 'Variante unilateral de lagartija para fuerza máxima.' },
  { name: 'Landmine Press (Standing)', muscle_group: 'Chest', instructions: 'Barra apoyada en esquina. Empuje diagonal para pecho superior.' },
  { name: 'Svend Press', muscle_group: 'Chest', instructions: 'Aprieta un disco entre tus manos y extiende los brazos.' },
  { name: 'Guillotine Press', muscle_group: 'Chest', instructions: 'Variante de press con barra al cuello (CUIDADO, poco peso).' },
  { name: 'Dumbbell Pullover', muscle_group: 'Chest', instructions: 'Expande la caja torácica bajando la pesa tras la cabeza.' },
  { name: 'Hex Press', muscle_group: 'Chest', instructions: 'Mancuernas juntas todo el tiempo para tensión central.' },
  { name: 'Single Arm Cable Press', muscle_group: 'Chest', instructions: 'Trabajo unilateral en polea para estabilidad.' },
  { name: 'Hammer Strength Press', muscle_group: 'Chest', instructions: 'Uso de máquina Hammer para carga pesada unilateral.' },
  { name: 'Smith Machine Incline Press', muscle_group: 'Chest', instructions: 'Estabilidad máxima en máquina Smith.' },
  { name: 'Clap Push-ups', muscle_group: 'Chest', instructions: 'Potencia explosiva aplaudiendo en cada repetición.' },
  { name: 'Wide Grip Push-ups', muscle_group: 'Chest', instructions: 'Manos más abiertas de lo normal para estirar el pectoral.' },
  { name: 'Isometric Chest Squeeze', muscle_group: 'Chest', instructions: 'Aprieta las palmas frente a ti lo más fuerte posible.' },
  { name: 'Kettlebell Floor Press', muscle_group: 'Chest', instructions: 'Uso de kettlebells para un agarre diferente en suelo.' },
  { name: 'Cable Crossover', muscle_group: 'Chest', instructions: 'Cruce de poleas clásico.' },

  // === BACK (30+) ===
  { name: 'Deadlift (Conventional)', muscle_group: 'Back', instructions: 'Rey de los ejercicios. Espalda neutra, empuja con las piernas.' },
  { name: 'Pull-ups (Wide Grip)', muscle_group: 'Back', instructions: 'Dominadas abiertas para amplitud.' },
  { name: 'Chin-ups', muscle_group: 'Back', instructions: 'Dominadas supinas. Más bíceps y dorsal inferior.' },
  { name: 'Bent Over Row (Barbell)', muscle_group: 'Back', instructions: 'Remo pesado con barra. Mantén el torso estable.' },
  { name: 'One Arm Dumbbell Row', muscle_group: 'Back', instructions: 'Remo con mancuerna apoyado en banco.' },
  { name: 'Lat Pulldown (Wide Grip)', muscle_group: 'Back', instructions: 'Jalón al pecho clásico.' },
  { name: 'Seated Cable Row', muscle_group: 'Back', instructions: 'Remo en polea baja. Retrae las escápulas.' },
  { name: 'T-Bar Row', muscle_group: 'Back', instructions: 'Remo con barra en V. Enfoque en densidad central.' },
  { name: 'Face Pulls', muscle_group: 'Back', instructions: 'Cuerda a la cara para salud de hombros y trapecio.' },
  { name: 'Straight Arm Pulldown', muscle_group: 'Back', instructions: 'Brazos rectos en polea alta para aislar dorsal.' },
  { name: 'Hyperextensions', muscle_group: 'Back', instructions: 'En banco de 45 grados para lumbar.' },
  { name: 'Rack Pulls', muscle_group: 'Back', instructions: 'Peso muerto desde las rodillas.' },
  { name: 'Meadows Row', muscle_group: 'Back', instructions: 'Remo unilateral con barra tipo landmine.' },
  { name: 'Seal Row', muscle_group: 'Back', instructions: 'Remo acostado en banco alto para evitar trampa.' },
  { name: 'Kroc Rows', muscle_group: 'Back', instructions: 'Remo con mancuerna muy pesado a altas repeticiones.' },
  { name: 'Lat Pulldown (Neutral Grip)', muscle_group: 'Back', instructions: 'Jalón con agarre cerrado neutro.' },
  { name: 'Dumbbell Pullover (Back Focus)', muscle_group: 'Back', instructions: 'Igual que en pecho pero enfocando el tirón con dorsales.' },
  { name: 'Reverse Flys (Machine)', muscle_group: 'Back', instructions: 'Pájaros en máquina para deltoide posterior.' },
  { name: 'Single Arm Lat Pulldown', muscle_group: 'Back', instructions: 'Jalón unilateral para corregir asimetrías.' },
  { name: 'Incline Dumbbell Row', muscle_group: 'Back', instructions: 'Remo apoyado en banco inclinado para aislar.' },
  { name: 'Pendlay Row', muscle_group: 'Back', instructions: 'Remo estricto desde el suelo en cada repetición.' },
  { name: 'Renegade Row', muscle_group: 'Back', instructions: 'Remo en posición de plancha con mancuernas.' },
  { name: 'Barbell Shrugs', muscle_group: 'Back', instructions: 'Encogimientos para trapecios.' },
  { name: 'Superman', muscle_group: 'Back', instructions: 'En el suelo, levanta pecho y piernas para lumbar.' },
  { name: 'Machine Row (Chest Supported)', muscle_group: 'Back', instructions: 'Remo en máquina con apoyo en pecho.' },
  { name: 'V-Bar Lat Pulldown', muscle_group: 'Back', instructions: 'Jalón con agarre en V.' },
  { name: 'Cable Shrugs', muscle_group: 'Back', instructions: 'Encogimientos en polea baja.' },
  { name: 'Reverse Grip Barbell Row', muscle_group: 'Back', instructions: 'Remo supinado (estilo Yates).' },
  { name: 'Single Arm Smith Machine Row', muscle_group: 'Back', instructions: 'Remo unilateral guiado.' },
  { name: 'Australian Pull-ups', muscle_group: 'Back', instructions: 'Dominadas horizontales en barra baja.' },

  // === LEGS (30+) ===
  { name: 'Back Squat (Barbell)', muscle_group: 'Legs', instructions: 'Sentadilla clásica pesada.' },
  { name: 'Front Squat', muscle_group: 'Legs', instructions: 'Barra al frente. Enfoque en cuádriceps y core.' },
  { name: 'Leg Press', muscle_group: 'Legs', instructions: 'Prensa de piernas. No bloquees las rodillas arriba.' },
  { name: 'Leg Extension', muscle_group: 'Legs', instructions: 'Aislamiento de cuádriceps.' },
  { name: 'Lying Leg Curl', muscle_group: 'Legs', instructions: 'Isquiotibiales acostado.' },
  { name: 'Seated Leg Curl', muscle_group: 'Legs', instructions: 'Isquiotibiales sentado. Mayor estiramiento.' },
  { name: 'Romanian Deadlift', muscle_group: 'Legs', instructions: 'Peso muerto rumano. Baja la cadera atrás.' },
  { name: 'Bulgarian Split Squat', muscle_group: 'Legs', instructions: 'Sentadilla búlgara. Odio y resultados asegurados.' },
  { name: 'Walking Lunges', muscle_group: 'Legs', instructions: 'Zancadas caminando.' },
  { name: 'Goblet Squat', muscle_group: 'Legs', instructions: 'Sentadilla con pesa al pecho.' },
  { name: 'Hack Squat Machine', muscle_group: 'Legs', instructions: 'Sentadilla Hack. Estabilidad máxima.' },
  { name: 'Sumo Deadlift', muscle_group: 'Legs', instructions: 'Peso muerto con pies anchos.' },
  { name: 'Hip Thrust (Barbell)', muscle_group: 'Legs', instructions: 'Empuje de cadera para glúteos.' },
  { name: 'Standing Calf Raise', muscle_group: 'Legs', instructions: 'Elevación de talones de pie.' },
  { name: 'Seated Calf Raise', muscle_group: 'Legs', instructions: 'Elevación de talones sentado (Soleo).' },
  { name: 'Step-ups (Dumbbell)', muscle_group: 'Legs', instructions: 'Subidas al cajón.' },
  { name: 'Glute Ham Raise', muscle_group: 'Legs', instructions: 'Flexión de rodilla con cuerpo suspendido.' },
  { name: 'Box Squat', muscle_group: 'Legs', instructions: 'Sentadilla a cajón para romper el reflejo miotático.' },
  { name: 'Pistol Squat', muscle_group: 'Legs', instructions: 'Sentadilla a una pierna.' },
  { name: 'Smith Machine Squat', muscle_group: 'Legs', instructions: 'Sentadilla guiada.' },
  { name: 'Adductor Machine', muscle_group: 'Legs', instructions: 'Máquina de aductores (cerrar).' },
  { name: 'Abductor Machine', muscle_group: 'Legs', instructions: 'Máquina de abductores (abrir).' },
  { name: 'Good Mornings', muscle_group: 'Legs', instructions: 'Buenos días con barra para isquios.' },
  { name: 'Kettlebell Swings', muscle_group: 'Legs', instructions: 'Bisagra de cadera explosiva.' },
  { name: 'Single Leg Leg Press', muscle_group: 'Legs', instructions: 'Prensa a una pierna.' },
  { name: 'Zercher Squat', muscle_group: 'Legs', instructions: 'Sentadilla con barra en el hueco de los codos.' },
  { name: 'Cossack Squats', muscle_group: 'Legs', instructions: 'Estocada lateral profunda para movilidad.' },
  { name: 'Wall Sit', muscle_group: 'Legs', instructions: 'Sentadilla isométrica contra pared.' },
  { name: 'Calf Press on Leg Press', muscle_group: 'Legs', instructions: 'Gemelos en la prensa.' },
  { name: 'Jefferson Squat', muscle_group: 'Legs', instructions: 'Sentadilla con barra entre las piernas.' },

  // === SHOULDERS (30+) ===
  { name: 'Overhead Press (Barbell)', muscle_group: 'Shoulders', instructions: 'Press militar de pie.' },
  { name: 'Dumbbell Shoulder Press', muscle_group: 'Shoulders', instructions: 'Press sentado con mancuernas.' },
  { name: 'Arnold Press', muscle_group: 'Shoulders', instructions: 'Press con rotación de muñecas.' },
  { name: 'Lateral Raises (Dumbbell)', muscle_group: 'Shoulders', instructions: 'Elevaciones laterales para anchura.' },
  { name: 'Front Raises (Dumbbell)', muscle_group: 'Shoulders', instructions: 'Elevaciones frontales.' },
  { name: 'Rear Delt Flys (Dumbbell)', muscle_group: 'Shoulders', instructions: 'Pájaros con mancuerna.' },
  { name: 'Upright Row (EZ Bar)', muscle_group: 'Shoulders', instructions: 'Remo al mentón abierto.' },
  { name: 'Face Pulls (Rope)', muscle_group: 'Shoulders', instructions: 'Clásico para hombro posterior.' },
  { name: 'Push Press', muscle_group: 'Shoulders', instructions: 'Press militar con impulso de piernas.' },
  { name: 'Single Arm Landmine Press', muscle_group: 'Shoulders', instructions: 'Press unilateral landmine.' },
  { name: 'Cable Lateral Raise', muscle_group: 'Shoulders', instructions: 'Laterales en polea por detrás.' },
  { name: 'Machine Shoulder Press', muscle_group: 'Shoulders', instructions: 'Prensa de hombros guiada.' },
  { name: 'Handstand Push-ups', muscle_group: 'Shoulders', instructions: 'Flexiones haciendo el pino.' },
  { name: 'Leaning Lateral Raise', muscle_group: 'Shoulders', instructions: 'Laterales inclinado de un poste.' },
  { name: 'Reverse Pec Deck', muscle_group: 'Shoulders', instructions: 'Hombro posterior en máquina.' },
  { name: 'Barbell Front Raise', muscle_group: 'Shoulders', instructions: 'Elevación frontal con barra.' },
  { name: 'Bus Drivers', muscle_group: 'Shoulders', instructions: 'Rotación de disco al frente.' },
  { name: 'Z-Press', muscle_group: 'Shoulders', instructions: 'Press militar sentado en el suelo (core máximo).' },
  { name: 'Bradford Press', muscle_group: 'Shoulders', instructions: 'Press pasando la barra al frente y atrás.' },
  { name: 'Snatch Grip High Pull', muscle_group: 'Shoulders', instructions: 'Tirón alto explosivo agarre ancho.' },
  { name: 'Around the Worlds', muscle_group: 'Shoulders', instructions: 'Círculos con mancuernas sobre la cabeza.' },
  { name: 'Cable Front Raise', muscle_group: 'Shoulders', instructions: 'Frontal en polea baja.' },
  { name: 'Single Arm Dumbbell Press', muscle_group: 'Shoulders', instructions: 'Press unilateral para estabilidad.' },
  { name: 'Smith Machine Press', muscle_group: 'Shoulders', instructions: 'Press guiado en Smith.' },
  { name: 'Incline Rear Delt Raise', muscle_group: 'Shoulders', instructions: 'Pájaros apoyado en banco inclinado.' },
  { name: 'W-Press', muscle_group: 'Shoulders', instructions: 'Press con mancuernas en ángulo de W.' },
  { name: 'Plate Front Raise', muscle_group: 'Shoulders', instructions: 'Elevación frontal con disco.' },
  { name: 'Battle Ropes', muscle_group: 'Shoulders', instructions: 'Cuerdas de batalla para resistencia.' },
  { name: 'Pike Push-ups', muscle_group: 'Shoulders', instructions: 'Flexión en V para hombros.' },
  { name: 'Clean and Press', muscle_group: 'Shoulders', instructions: 'Cargada y press.' },

  // === ARMS (BICEPS/TRICEPS - 30+) ===
  { name: 'Barbell Curl', muscle_group: 'Arms', instructions: 'Curl de bíceps con barra recta.' },
  { name: 'EZ Bar Curl', muscle_group: 'Arms', instructions: 'Curl con barra Z (mejor para muñecas).' },
  { name: 'Dumbbell Alternate Curl', muscle_group: 'Arms', instructions: 'Curl alterno con mancuernas.' },
  { name: 'Hammer Curls', muscle_group: 'Arms', instructions: 'Curl martillo para braquial.' },
  { name: 'Preacher Curl (Barbell)', muscle_group: 'Arms', instructions: 'Curl en banco predicador.' },
  { name: 'Incline Dumbbell Curl', muscle_group: 'Arms', instructions: 'Curl inclinado para estiramiento máximo.' },
  { name: 'Concentration Curl', muscle_group: 'Arms', instructions: 'Curl de concentración sentado.' },
  { name: 'Spider Curls', muscle_group: 'Arms', instructions: 'Curl boca abajo en banco inclinado.' },
  { name: 'Cable Curls (Straight Bar)', muscle_group: 'Arms', instructions: 'Curl en polea baja.' },
  { name: 'Rope Hammer Curls', muscle_group: 'Arms', instructions: 'Martillo en polea con cuerda.' },
  { name: '21s (Barbell)', muscle_group: 'Arms', instructions: '7 reps abajo, 7 arriba, 7 completas.' },
  { name: 'Tricep Pushdown (Cable)', muscle_group: 'Arms', instructions: 'Extensión de tríceps en polea.' },
  { name: 'Skull Crushers (EZ Bar)', muscle_group: 'Arms', instructions: 'Press francés a la frente.' },
  { name: 'Overhead Tricep Ext (Dumbbell)', muscle_group: 'Arms', instructions: 'Extensión tras nuca con mancuerna.' },
  { name: 'Dips (Triceps Focus)', muscle_group: 'Arms', instructions: 'Fondos verticales para tríceps.' },
  { name: 'Close Grip Bench Press', muscle_group: 'Arms', instructions: 'Press banca agarre cerrado.' },
  { name: 'Tricep Kickbacks (Dumbbell)', muscle_group: 'Arms', instructions: 'Patada de tríceps.' },
  { name: 'Bench Dips', muscle_group: 'Arms', instructions: 'Fondos entre bancos.' },
  { name: 'Rope Overhead Extension', muscle_group: 'Arms', instructions: 'Extensión tras nuca en polea con cuerda.' },
  { name: 'Single Arm Cable Pushdown', muscle_group: 'Arms', instructions: 'Tríceps unilateral en polea.' },
  { name: 'Diamond Push-ups (Arm Focus)', muscle_group: 'Arms', instructions: 'Lagartijas diamante para tríceps.' },
  { name: 'Zottman Curl', muscle_group: 'Arms', instructions: 'Sube supinado, baja pronado.' },
  { name: 'Reverse Barbell Curl', muscle_group: 'Arms', instructions: 'Curl invertido para antebrazos.' },
  { name: 'Wrist Curls', muscle_group: 'Arms', instructions: 'Curl de muñeca para antebrazo.' },
  { name: 'Waiters Curl', muscle_group: 'Arms', instructions: 'Curl con mancuerna plana como bandeja.' },
  { name: 'Drag Curls', muscle_group: 'Arms', instructions: 'Sube la barra pegada al torso.' },
  { name: 'Floor Skull Crushers', muscle_group: 'Arms', instructions: 'Skull crushers en el suelo.' },
  { name: 'Machine Bicep Curl', muscle_group: 'Arms', instructions: 'Curl en máquina guiada.' },
  { name: 'Machine Tricep Extension', muscle_group: 'Arms', instructions: 'Extensión en máquina guiada.' },
  { name: 'Bayesian Curls', muscle_group: 'Arms', instructions: 'Curl de cable de espaldas a la polea.' },

  // === CORE (30+) ===
  { name: 'Ab Wheel Rollouts', muscle_group: 'Core', instructions: 'Rueda abdominal.' },
  { name: 'Hanging Leg Raises', muscle_group: 'Core', instructions: 'Elevación de piernas colgado.' },
  { name: 'Cable Crunches', muscle_group: 'Core', instructions: 'Crunch en polea alta.' },
  { name: 'Plank', muscle_group: 'Core', instructions: 'Plancha isométrica.' },
  { name: 'Side Plank', muscle_group: 'Core', instructions: 'Plancha lateral para oblicuos.' },
  { name: 'Russian Twists', muscle_group: 'Core', instructions: 'Giros rusos con peso.' },
  { name: 'V-Ups', muscle_group: 'Core', instructions: 'Tocar puntas de pies en V.' },
  { name: 'Bicycle Crunches', muscle_group: 'Core', instructions: 'Crunch de bicicleta.' },
  { name: 'Dead Bug', muscle_group: 'Core', instructions: 'Coordinación y core profundo.' },
  { name: 'Hollow Body Hold', muscle_group: 'Core', instructions: 'Mantener forma de cuchara en suelo.' },
  { name: 'Woodchoppers (Cable)', muscle_group: 'Core', instructions: 'Leñador en polea para oblicuos.' },
  { name: 'Dragon Flag', muscle_group: 'Core', instructions: 'Movimiento avanzado de Bruce Lee.' },
  { name: 'Bird Dog', muscle_group: 'Core', instructions: 'Estabilidad lumbar y core.' },
  { name: 'Reverse Crunches', muscle_group: 'Core', instructions: 'Crunch invertido.' },
  { name: 'Mountain Climbers', muscle_group: 'Core', instructions: 'Escaladores para core y cardio.' },
  { name: 'Toe Touches', muscle_group: 'Core', instructions: 'Tocar puntas con pies arriba.' },
  { name: 'Windshield Wipers', muscle_group: 'Core', instructions: 'Limpiaparabrisas colgado o en suelo.' },
  { name: 'L-Sit', muscle_group: 'Core', instructions: 'Sostener el cuerpo en forma de L.' },
  { name: 'Captain Chair Leg Raise', muscle_group: 'Core', instructions: 'Elevación en silla de capitán.' },
  { name: 'Pallof Press', muscle_group: 'Core', instructions: 'Anti-rotación en polea.' },
  { name: 'Heel Touches', muscle_group: 'Core', instructions: 'Tocar talones para oblicuos.' },
  { name: 'Flutter Kicks', muscle_group: 'Core', instructions: 'Patada de nadador en suelo.' },
  { name: 'Scissor Kicks', muscle_group: 'Core', instructions: 'Tijeras de piernas.' },
  { name: 'Bear Crawls', muscle_group: 'Core', instructions: 'Gateo del oso.' },
  { name: 'Farmer Walk', muscle_group: 'Core', instructions: 'Caminata del granjero (core y agarre).' },
  { name: 'Stomach Vacuum', muscle_group: 'Core', instructions: 'Vacío abdominal para transverso.' },
  { name: 'Medicine Ball Slams', muscle_group: 'Core', instructions: 'Lanzamiento de balón al suelo.' },
  { name: 'Swiss Ball Crunch', muscle_group: 'Core', instructions: 'Crunch en pelota suiza.' },
  { name: 'Leg Raises on Bench', muscle_group: 'Core', instructions: 'Elevación de piernas en banco.' },
  { name: 'Knee to Elbow Plank', muscle_group: 'Core', instructions: 'Plancha con rodilla al codo.' }
];

async function seedMassiveLibrary() {
  console.log("Iniciando inyección inteligente para evitar duplicados...");
  
  // 1. Obtener ejercicios actuales
  const { data: existingExs, error: fetchError } = await supabase
    .from('exercises')
    .select('name');

  if (fetchError) {
    console.error("Error al obtener ejercicios existentes:", fetchError);
    return;
  }

  const existingNames = new Set(existingExs.map(e => e.name.toLowerCase()));
  
  // 2. Filtrar la lista masiva para solo incluir los que NO están en la DB
  const newExercises = exercises.filter(e => !existingNames.has(e.name.toLowerCase()));

  if (newExercises.length === 0) {
    console.log("¡Todos los ejercicios ya están en la base de datos! Nada que agregar.");
    return;
  }

  console.log(`Filtrados: ${newExercises.length} ejercicios nuevos de ${exercises.length} totales.`);

  // 3. Inyectar solo los nuevos
  const { data, error } = await supabase
    .from('exercises')
    .insert(newExercises);
  
  if (error) {
    console.error("Error inyectando nuevos ejercicios:", error);
  } else {
    console.log(`¡Éxito! Se han agregado ${newExercises.length} ejercicios nuevos.`);
    console.log("Resumen de nuevos ejercicios:");
    const groups = {};
    newExercises.forEach(e => groups[e.muscle_group] = (groups[e.muscle_group] || 0) + 1);
    console.table(groups);
  }
}

seedMassiveLibrary();
