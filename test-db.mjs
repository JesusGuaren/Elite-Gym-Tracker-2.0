import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ycqxvaigtgcsbhoxoflv.supabase.co';
const supabaseAnonKey = 'sb_publishable_4y4PJ8PyY6GSAvYCuL3NlQ_fFRqYDJY';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const defaultExercises = [
  { name: 'Pec fly', muscle_group: 'Chest' },
  { name: 'Incline dumbbell press', muscle_group: 'Chest' },
  { name: 'Incline barbell press', muscle_group: 'Chest' },
  { name: 'Machine chest press', muscle_group: 'Chest' },
  { name: 'Lateral raises', muscle_group: 'Shoulders' },
  { name: 'Squats (machine/free)', muscle_group: 'Legs' },
  { name: 'Romanian deadlift', muscle_group: 'Legs' },
  { name: 'Hip thrust', muscle_group: 'Legs' },
  { name: 'Biceps curl', muscle_group: 'Arms' },
  { name: 'Hammer curl', muscle_group: 'Arms' },
  { name: 'Triceps pushdown', muscle_group: 'Arms' },
  { name: 'Skullcrusher / French press', muscle_group: 'Arms' }
];

async function seed() {
  console.log('Seeding database...');
  const { data, error } = await supabase.from('exercises').insert(defaultExercises).select();
  console.log('Insert Error:', error);
  console.log('Inserted Data length:', data ? data.length : 0);
  
  if (error && error.message.includes('relation "exercises" does not exist')) {
       console.log('TABLE DOES NOT EXIST. The SQL script did not create the tables.');
  }

  const { data: fetchCheck, error: fetchErr } = await supabase.from('exercises').select('*');
  console.log('Fetch after insert length:', fetchCheck ? fetchCheck.length : 0);
}

seed();
