import { create } from 'zustand'
import { supabase } from '../lib/supabase'

const useStore = create((set, get) => ({
  user: null,
  sessionChecked: false,
  userProfile: null,
  exercises: [],
  workouts: [],
  routines: [],
  
  // Auth Actions
  setUser: (user) => set({ user }),
  setSessionChecked: (checked) => set({ sessionChecked: checked }),
  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, workouts: [], userProfile: null, routines: [] });
  },

  // Actions
  fetchExercises: async () => {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .order('name');
    if (!error && data) set({ exercises: data });
  },

  fetchWorkouts: async () => {
    const user = get().user;
    if (!user) return;

    // Fetch all workouts and their entries for the current user
    const { data, error } = await supabase
      .from('workouts')
      .select(`
        *,
        workout_entries (*, exercises (name, muscle_group))
      `)
      .eq('user_id', user.id)
      .order('workout_date', { ascending: false });
    
    if (!error && data) set({ workouts: data });
  },

  fetchUserProfile: async () => {
    const user = get().user;
    if (!user) return;
    
    const { data, error } = await supabase.from('user_profiles').select('*').eq('user_id', user.id).single();
    if (data) {
      set({ userProfile: data });
    } else if (error && error.code === 'PGRST116') {
      // Row not found, create a default profile silently
      const { data: newProfile } = await supabase.from('user_profiles').insert([{ user_id: user.id }]).select().single();
      if (newProfile) set({ userProfile: newProfile });
    }
  },

  updateUserProfile: async (updates) => {
    const user = get().user;
    if (!user) return;
    const { data, error } = await supabase.from('user_profiles').update(updates).eq('user_id', user.id).select().single();
    if (!error && data) set({ userProfile: data });
  },

  fetchRoutines: async () => {
    const user = get().user;
    if (!user) return;

    const { data, error } = await supabase
      .from('routines')
      .select(`
        *,
        routine_exercises (*, exercises (name, muscle_group))
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    if (!error && data) set({ routines: data });
  },

  saveRoutine: async (name, description, exercises) => {
    const user = get().user;
    if (!user) return;
    
    const { data: newRoutine, error: routineError } = await supabase
      .from('routines')
      .insert([{ user_id: user.id, name, description }])
      .select()
      .single();
      
    if (routineError || !newRoutine) {
      console.error("Error saving routine:", routineError);
      return;
    }
    
    const routineExercises = exercises.map((ex, index) => ({
      routine_id: newRoutine.id,
      exercise_id: ex.exercise_id,
      default_sets: ex.sets?.length || 3,
      default_reps: ex.sets?.[0]?.reps || 10,
      order_index: index
    }));
    
    const { error: exercisesError } = await supabase.from('routine_exercises').insert(routineExercises);
    if (exercisesError) console.error("Error saving routine exercises:", exercisesError);
    
    await get().fetchRoutines();
  },

  saveWorkoutEntry: async (date, name, entries) => {
    const user = get().user;
    if (!user) return;

    let workoutId;
    const { data: existing } = await supabase
      .from('workouts')
      .select('id')
      .eq('user_id', user.id)
      .eq('workout_date', date)
      .single();

    if (existing) {
      workoutId = existing.id;
    } else {
      const { data: newWorkout } = await supabase
        .from('workouts')
        .insert([{ user_id: user.id, workout_date: date, name }])
        .select()
        .single();
      workoutId = newWorkout.id;
    }

    const formattedEntries = entries.map((entry, index) => ({
      workout_id: workoutId,
      exercise_id: entry.exercise_id,
      set_number: index + 1,
      weight: entry.weight,
      reps: entry.reps,
      rpe: entry.rpe
    }));

    const { error } = await supabase.from('workout_entries').insert(formattedEntries);
    if (error) console.error("Error inserting workout entries:", error);
    await get().fetchWorkouts();
  },

  deleteWorkout: async (workoutId) => {
    // Delete entries first (if no cascade)
    await supabase.from('workout_entries').delete().eq('workout_id', workoutId);
    const { error } = await supabase.from('workouts').delete().eq('id', workoutId);
    if (error) console.error("Error deleting workout:", error);
    await get().fetchWorkouts();
  },

  updateWorkout: async (workoutId, date, name, entries) => {
    // Update the workout header
    await supabase.from('workouts').update({ name, workout_date: date }).eq('id', workoutId);
    
    // Wipe old entries and insert new ones
    await supabase.from('workout_entries').delete().eq('workout_id', workoutId);
    
    const formattedEntries = entries.map((entry, index) => ({
      workout_id: workoutId,
      exercise_id: entry.exercise_id,
      set_number: index + 1,
      weight: entry.weight,
      reps: entry.reps,
      rpe: entry.rpe
    }));

    const { error } = await supabase.from('workout_entries').insert(formattedEntries);
    if (error) console.error("Error updating entries:", error);
    await get().fetchWorkouts();
  },

  deleteExerciseFromWorkout: async (workoutId, exerciseId) => {
    await supabase.from('workout_entries').delete().eq('workout_id', workoutId).eq('exercise_id', exerciseId);
    const { data: remaining } = await supabase.from('workout_entries').select('id').eq('workout_id', workoutId).limit(1);
    if (!remaining || remaining.length === 0) {
      await supabase.from('workouts').delete().eq('id', workoutId);
    }
    await get().fetchWorkouts();
  },

  deleteRoutine: async (routineId) => {
    await supabase.from('routine_exercises').delete().eq('routine_id', routineId);
    const { error } = await supabase.from('routines').delete().eq('id', routineId);
    if (error) console.error("Error deleting routine:", error);
    await get().fetchRoutines();
  }
}));

export default useStore;
