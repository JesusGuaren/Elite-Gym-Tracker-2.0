import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ycqxvaigtgcsbhoxoflv.supabase.co';
const supabaseAnonKey = 'sb_publishable_4y4PJ8PyY6GSAvYCuL3NlQ_fFRqYDJY';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const allExercises = [
  // Original Chest
  { name: 'Pec fly', muscle_group: 'Chest' },
  { name: 'Incline dumbbell press', muscle_group: 'Chest' },
  { name: 'Incline barbell press', muscle_group: 'Chest' },
  { name: 'Machine chest press', muscle_group: 'Chest' },
  // Legs
  { name: 'Squats (machine/free)', muscle_group: 'Legs' },
  { name: 'Romanian deadlift', muscle_group: 'Legs' },
  { name: 'Hip thrust', muscle_group: 'Legs' },
  { name: 'Leg Press', muscle_group: 'Legs' },
  { name: 'Leg Extensions', muscle_group: 'Legs' },
  { name: 'Hamstring Curls', muscle_group: 'Legs' },
  { name: 'Calf Raises', muscle_group: 'Legs' },
  // Shoulders
  { name: 'Lateral raises', muscle_group: 'Shoulders' },
  { name: 'Overhead Press', muscle_group: 'Shoulders' },
  { name: 'Front Raises', muscle_group: 'Shoulders' },
  { name: 'Reverse Pec Deck', muscle_group: 'Shoulders' },
  // Arms
  { name: 'Biceps curl', muscle_group: 'Arms' },
  { name: 'Hammer curl', muscle_group: 'Arms' },
  { name: 'Triceps pushdown', muscle_group: 'Arms' },
  { name: 'Skullcrusher / French press', muscle_group: 'Arms' },
  // NEW: Back (10 exercises requested)
  { name: 'Lat Pulldown', muscle_group: 'Back' },
  { name: 'Barbell Row', muscle_group: 'Back' },
  { name: 'Dumbbell Row', muscle_group: 'Back' },
  { name: 'Seated Cable Row', muscle_group: 'Back' },
  { name: 'Pull Ups', muscle_group: 'Back' },
  { name: 'Face Pulls', muscle_group: 'Back' },
  { name: 'T-Bar Row', muscle_group: 'Back' },
  { name: 'Straight Arm Pulldown', muscle_group: 'Back' },
  { name: 'Deadlift', muscle_group: 'Back' },
  { name: 'Hyperextensions', muscle_group: 'Back' }
];

async function fixDB() {
  console.log('1. Fetching existing exercises to wipe them out completely...');
  const { data: currentExercises, error: fetchErr } = await supabase.from('exercises').select('id');
  if (fetchErr) {
    console.error('Error fetching:', fetchErr);
    return;
  }
  
  if (currentExercises && currentExercises.length > 0) {
    const idsToDelete = currentExercises.map(e => e.id);
    console.log(`Borrando ${idsToDelete.length} ejercicios duplicados/viejos...`);
    const { error: delErr } = await supabase.from('exercises').delete().in('id', idsToDelete);
    if (delErr) console.error('Error deleting:', delErr);
  }

  console.log('2. Inserting clean, unique exercise list...');
  const { error: insertErr } = await supabase.from('exercises').insert(allExercises);
  if (insertErr) {
    console.error('Error inserting:', insertErr);
  } else {
    console.log('✓ Database cleaned and re-seeded successfully with 10 new Back exercises!');
  }
}

fixDB();
