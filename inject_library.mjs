import { createClient } from '@supabase/supabase-js';

// Setup connection (Make sure these are your Supabase keys from .env)
const SUPABASE_URL = 'https://ycqxvaigtgcsbhoxoflv.supabase.co';
// REPLACE THIS ANON KEY WITH YOUR ACTUAL SERVICE_ROLE KEY OR ANON KEY IF IT HAS RLS DISABLED
const SUPABASE_KEY = 'sb_publishable_4y4PJ8PyY6GSAvYCuL3NlQ_fFRqYDJY'; 

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const exercises = [
  // CHEST
  { name: 'Incline Dumbbell Press', muscle_group: 'Chest', type: 'Fuerza', instructions: 'Banco a 30 grados. Baja las mancuernas controladamente hasta el pecho y empuja.' },
  { name: 'Cable Crossover', muscle_group: 'Chest', type: 'Fuerza', instructions: 'Jala las poleas hacia el centro de tu pecho, cruzando ligeramente las manos al final.' },
  { name: 'Pec Deck Machine', muscle_group: 'Chest', type: 'Fuerza', instructions: 'Mantén los codos altos y aprieta el pecho en el centro por 1 segundo.' },
  { name: 'Decline Bench Press', muscle_group: 'Chest', type: 'Fuerza', instructions: 'Asegura tus piernas. Baja la barra a la parte inferior de tu pecho.' },
  { name: 'Dumbbell Pullover', muscle_group: 'Chest', type: 'Fuerza', instructions: 'Acostado cruzado en el banco, baja una mancuerna pesada por detrás de tu cabeza sintiendo el estiramiento.' },
  { name: 'Machine Chest Press', muscle_group: 'Chest', type: 'Fuerza', instructions: 'Empuje frontal en máquina. Ideal para fallar con seguridad.' },
  { name: 'Dips (Chest Focus)', muscle_group: 'Chest', type: 'Fuerza', instructions: 'Inclínate hacia adelante al hacer fondos para trasladar el peso al pecho.' },
  { name: 'Guillotine Press', muscle_group: 'Chest', type: 'Fuerza', instructions: 'Barra hacia el cuello. Excelente estiramiento, pero usa poco peso por seguridad.' },
  { name: 'Floor Press', muscle_group: 'Chest', type: 'Fuerza', instructions: 'Press acostado en el suelo. Detiene el rango antes de forzar el hombro.' },
  { name: 'Hex Press', muscle_group: 'Chest', type: 'Fuerza', instructions: 'Junta dos mancuernas pecho contra pecho y empuja hacia arriba apretando.' },

  // BACK
  { name: 'T-Bar Row', muscle_group: 'Back', type: 'Fuerza', instructions: 'Espalda recta a 45 grados, jala el agarre en V hacia tu estómago.' },
  { name: 'Seated Cable Row', muscle_group: 'Back', type: 'Fuerza', instructions: 'Saca pecho, retrae escápulas y jala el agarre hacia tu ombligo.' },
  { name: 'Lat Pulldown (Neutral)', muscle_group: 'Back', type: 'Fuerza', instructions: 'Agarre neutro (palmas enfrentadas). Jala hacia tu pecho alto.' },
  { name: 'Straight Arm Pulldown', muscle_group: 'Back', type: 'Fuerza', instructions: 'Brazos rectos, empuja la barra hacia tus muslos usando los dorsales.' },
  { name: 'Dumbbell Row', muscle_group: 'Back', type: 'Fuerza', instructions: 'Apoya una rodilla y mano. Jala la mancuerna hacia tu cadera, no hacia el pecho.' },
  { name: 'Meadows Row', muscle_group: 'Back', type: 'Fuerza', instructions: 'Remo a un brazo con barra tipo mina terrestre. Agarre prono.' },
  { name: 'Rack Pulls', muscle_group: 'Back', type: 'Fuerza', instructions: 'Peso muerto pesado pero comenzando desde las rodillas.' },
  { name: 'Pendlay Row', muscle_group: 'Back', type: 'Fuerza', instructions: 'Remo explosivo desde el piso, espalda completamente paralela al suelo.' },
  { name: 'Machine High Row', muscle_group: 'Back', type: 'Fuerza', instructions: 'Máquina de remo alto, tira hacia abajo y hacia atrás.' },
  { name: 'Reverse Pec Deck', muscle_group: 'Back', type: 'Fuerza', instructions: 'Abre los brazos hacia atrás aislando la parte posterior del hombro y trapecio.' },

  // LEGS
  { name: 'Hack Squat', muscle_group: 'Legs', type: 'Fuerza', instructions: 'Baja profundo manteniendo la espalda pegada a la máquina.' },
  { name: 'Bulgarian Split Squat', muscle_group: 'Legs', type: 'Fuerza', instructions: 'Pie trasero elevado. Baja hasta que la rodilla raspe el suelo.' },
  { name: 'Leg Press (High Stance)', muscle_group: 'Legs', type: 'Fuerza', instructions: 'Pies altos en la plataforma para máximo enfoque en isquiotibiales y glúteos.' },
  { name: 'Seated Leg Curl', muscle_group: 'Legs', type: 'Fuerza', instructions: 'Flexiona las rodillas aplicando fuerza sostenida. Controla la excéntrica.' },
  { name: 'Walking Lunges', muscle_group: 'Legs', type: 'Fuerza', instructions: 'Zancadas caminando, paso largo para glúteo, paso corto para cuádriceps.' },
  { name: 'Good Mornings', muscle_group: 'Legs', type: 'Fuerza', instructions: 'Barra en la espalda, dobla la cadera hacia atrás sintiendo el estiramiento.' },
  { name: 'Hip Thrust', muscle_group: 'Legs', type: 'Fuerza', instructions: 'Apoya escápulas, impulsa con glúteos hacia el techo y aprieta 1 segundo.' },
  { name: 'Standing Calf Raise', muscle_group: 'Legs', type: 'Fuerza', instructions: 'Elevación de talones de pie. Baja estirando al máximo.' },
  { name: 'Sissy Squat', muscle_group: 'Legs', type: 'Fuerza', instructions: 'Aíslate cayendo hacia atrás doblado desde las rodillas.' },
  { name: 'Front Squat', muscle_group: 'Legs', type: 'Fuerza', instructions: 'Barra al frente en los hombros. Postura mucho más erguida.' },

  // SHOULDERS
  { name: 'Dumbbell Lateral Raise', muscle_group: 'Shoulders', type: 'Fuerza', instructions: 'Levanta hacia los lados ligeramente hacia adelante. No pases más arriba del hombro.' },
  { name: 'Cable Lateral Raise', muscle_group: 'Shoulders', type: 'Fuerza', instructions: 'Usa la polea por detrás de tu espalda para tensión constante.' },
  { name: 'Arnorld Press', muscle_group: 'Shoulders', type: 'Fuerza', instructions: 'Dumbbells frente a la cara, rotan hacia afuera mientras subes.' },
  { name: 'Face Pulls', muscle_group: 'Shoulders', type: 'Fuerza', instructions: 'Jala la cuerda hacia tu nariz rotando los puños hacia arriba al final.' },
  { name: 'Front Raise', muscle_group: 'Shoulders', type: 'Fuerza', instructions: 'Sube disco o mancuernas al frente puro.' },
  { name: 'Upright Row', muscle_group: 'Shoulders', type: 'Fuerza', instructions: 'Agarre ancho. Sube los codos hacia el techo.' },
  { name: 'Shrugs', muscle_group: 'Shoulders', type: 'Fuerza', instructions: 'Encogimientos para trapecios. Movimiento estrictamente vertical.' },
  { name: 'Pike Pushup', muscle_group: 'Shoulders', type: 'Fuerza', instructions: 'Cuerpo en V invertida, flexión dirigida hacia los hombros frontales.' },
  { name: 'Machine Shoulder Press', muscle_group: 'Shoulders', type: 'Fuerza', instructions: 'Agarre neutro (hacia adelante) suele ser más seguro para el manguito rotador.' },
  { name: 'Reverse Cable Fly', muscle_group: 'Shoulders', type: 'Fuerza', instructions: 'Cruza cables para deltoide posterior.' },

  // ARMS
  { name: 'Incline Dumbbell Curl', muscle_group: 'Arms', type: 'Fuerza', instructions: 'En banco a 45 grados. Permite que el bíceps se estire por completo.' },
  { name: 'EZ Bar Preacher Curl', muscle_group: 'Arms', type: 'Fuerza', instructions: 'Músculo estabilizado en banco predicador, cero trampa.' },
  { name: 'Tricep Rope Pushdown', muscle_group: 'Arms', type: 'Fuerza', instructions: 'Codos pegados costillas. Separa la cuerda en la parte más baja.' },
  { name: 'Overhead Tricep Ext (Cable)', muscle_group: 'Arms', type: 'Fuerza', instructions: 'De espaldas a la polea. Estiramiento extremo del tríceps.' },
  { name: 'Spider Curl', muscle_group: 'Arms', type: 'Fuerza', instructions: 'Boca abajo en un banco inclinado, brazos colgados.' },
  { name: 'Hammer Curl', muscle_group: 'Arms', type: 'Fuerza', instructions: 'Agarre neutro, ataca el braquial y alarga el brazo visualmente.' },
  { name: 'Skull Crushers', muscle_group: 'Arms', type: 'Fuerza', instructions: 'Usa una barra EZ acostado. Evita mover los codos de su posición original.' },
  { name: 'Concentration Curl', muscle_group: 'Arms', type: 'Fuerza', instructions: 'Un brazo sentado, codo en el interior del muslo.' },
  { name: 'Reverse Grip Pushdown', muscle_group: 'Arms', type: 'Fuerza', instructions: 'Tríceps en polea con palmas hacia arriba.' },
  { name: 'Close Grip Bench Press', muscle_group: 'Arms', type: 'Fuerza', instructions: 'Press cerrado enfocando todo el poder del empuje en el tríceps.' },

  // CORE
  { name: 'Cable Crunch', muscle_group: 'Core', type: 'Fuerza', instructions: 'De rodillas bajo una polea, haz crunch sin usar las caderas.' },
  { name: 'Hanging Leg Raise', muscle_group: 'Core', type: 'Fuerza', instructions: 'Colgado de barra, sube las piernas rectas hasta 90 grados.' },
  { name: 'Ab Wheel Rollout', muscle_group: 'Core', type: 'Fuerza', instructions: 'Estiramiento profundo con rueda abdominal. Mantén el abdomen tenso para no dañar la lumbar.' },
  { name: 'Russian Twists', muscle_group: 'Core', type: 'Fuerza', instructions: 'Giros sentado balanceando peso de lado a lado.' },
  { name: 'Plank', muscle_group: 'Core', type: 'Fuerza', instructions: 'Apretando glúteos y abdomen, forma una tabla recta. Concéntrate en la respiración.' },
  { name: 'Decline Crunch', muscle_group: 'Core', type: 'Fuerza', instructions: 'Crunch en banco reclinado.' },
  { name: 'Woodchoppers (Cable)', muscle_group: 'Core', type: 'Fuerza', instructions: 'Cortes en polea, rotación anti-diagonal de abdomen.' },
  { name: 'V-Ups', muscle_group: 'Core', type: 'Fuerza', instructions: 'Acostado, toca la punta de tus pies formando una V.' },
  { name: 'Bicycle Crunches', muscle_group: 'Core', type: 'Fuerza', instructions: 'Codo derecho a rodilla izquierda y viceversa. Movimiento controlado.' },
  { name: 'Dragon Flag', muscle_group: 'Core', type: 'Fuerza', instructions: 'Movimiento avanzado levantando el cuerpo recto sostenido del cuello.' }
];

async function seedExercises() {
  console.log("Iniciando inyección masiva de ejercicios... (Asegúrate de haber alterado la tabla primero)");
  const { data, error } = await supabase.from('exercises').insert(exercises);
  
  if (error) {
    console.error("Error inyectando:", error);
  } else {
    console.log("¡Éxito! 60 ejercicios inyectados perfectamente en Supabase.");
  }
}

seedExercises();
