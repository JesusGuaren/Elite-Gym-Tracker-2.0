import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Check, X, RotateCcw, Target, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import ExerciseLibrary from './ExerciseLibrary';
import useStore from '../store/useStore';

export default function WorkoutLogger() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const saveWorkoutEntry = useStore(state => state.saveWorkoutEntry);
  const workouts = useStore(state => state.workouts);
  
  const [workoutName, setWorkoutName] = useState('Entrenamiento Diario');
  const [date, setDate] = useState(searchParams.get('date') || new Date().toISOString().split('T')[0]);
  const [exercises, setExercises] = useState([]);
  const [showSelector, setShowSelector] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Epley Formula para estimar 1 Rep Max
  const calculate1RM = (weight, reps) => {
    if (!weight || !reps || reps === 0) return 0;
    return Math.round(weight * (1 + (reps / 30)));
  };

  const getHistoricalMaxForExercise = (exId) => {
    let max = 0;
    workouts.forEach(w => w.workout_entries.forEach(e => {
      if (e.exercise_id === exId && e.weight > max) max = e.weight;
    }));
    return max;
  };

  const handleSelectExercise = (ex) => {
    setExercises([...exercises, {
      id: Date.now(),
      exercise_id: ex.id,
      name: ex.name,
      historicalMax: getHistoricalMaxForExercise(ex.id),
      sets: [{ weight: 0, reps: 0, rpe: 8 }] // Default RPE is 8 (2 reps in reserve)
    }]);
    setShowSelector(false);
  };

  const editId = searchParams.get('editId');
  const [isEditMode, setIsEditMode] = useState(false);

  React.useEffect(() => {
    if (editId && workouts.length > 0) {
      const workout = workouts.find(w => w.id === parseInt(editId));
      if (workout) {
        setIsEditMode(true);
        setWorkoutName(workout.name);
        setDate(workout.workout_date);
        
        // Group entries into exercises format
        const exMap = {};
        workout.workout_entries.forEach(entry => {
          if (!exMap[entry.exercise_id]) {
            exMap[entry.exercise_id] = {
              id: Date.now() + entry.exercise_id, // unique local ID
              exercise_id: entry.exercise_id,
              name: entry.exercises?.name || 'Ejercicio Desconocido',
              historicalMax: getHistoricalMaxForExercise(entry.exercise_id),
              sets: []
            };
          }
          exMap[entry.exercise_id].sets.push({
            weight: entry.weight,
            reps: entry.reps,
            rpe: entry.rpe || 8
          });
        });
        setExercises(Object.values(exMap));
      }
    }
  }, [editId, workouts]);

  const addSet = (exIdx) => {
    const newExs = [...exercises];
    const lastSet = newExs[exIdx].sets[newExs[exIdx].sets.length - 1];
    newExs[exIdx].sets.push({ ...lastSet });
    setExercises(newExs);
  };

  const updateSet = (exIdx, setIdx, field, value) => {
    const newExs = [...exercises];
    newExs[exIdx].sets[setIdx][field] = Number(value);
    setExercises(newExs);
  };

  const deleteSet = (exIdx, setIdx) => {
    const newExs = [...exercises];
    newExs[exIdx].sets.splice(setIdx, 1);
    if (newExs[exIdx].sets.length === 0) {
      newExs.splice(exIdx, 1);
    }
    setExercises(newExs);
  };

  const saveWorkout = async () => {
    if (exercises.length === 0) return;
    setIsSaving(true);
    
    let prDetected = false;

    // Flat mapping the sets to entries
    const flatEntries = [];
    exercises.forEach(ex => {
      ex.sets.forEach(set => {
        if (set.weight > ex.historicalMax) prDetected = true;
        flatEntries.push({
          exercise_id: ex.exercise_id,
          weight: set.weight,
          reps: set.reps,
          rpe: set.rpe || 8
        });
      });
    });

    if (prDetected) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#34d399', '#8b5cf6', '#ffffff'] // Emerald, Violet, White
      });
    }

    if (isEditMode) {
      await useStore.getState().updateWorkout(editId, date, workoutName, flatEntries);
    } else {
      await saveWorkoutEntry(date, workoutName, flatEntries);
    }

    setIsSaving(false);
    
    if (prDetected) {
      setTimeout(() => navigate('/'), 2000); // 2 seconds to enjoy PR
    } else {
      navigate('/');
    }
  };

  if (showSelector) {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--bg-deep)', zIndex: 100, padding: '20px' }}>
        <button onClick={() => setShowSelector(false)} className="btn-icon" style={{ marginBottom: '10px' }}><X /></button>
        <div style={{ height: 'calc(100vh - 80px)' }}>
          <ExerciseLibrary onSelectMode={true} onSelect={handleSelectExercise} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: '20px' }}>
      <header style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <input 
            value={workoutName} 
            onChange={(e) => setWorkoutName(e.target.value)}
            className="text-gradient"
            style={{ background: 'transparent', border: 'none', fontSize: '24px', fontWeight: 'bold', width: '70%' }}
          />
          <button 
            onClick={saveWorkout} 
            disabled={isSaving || exercises.length === 0}
            className="btn-icon" 
            style={{ color: exercises.length > 0 ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
          >
            {isSaving ? <RotateCcw className="animate-spin" /> : <Check />}
          </button>
        </div>
        <input 
          type="date" 
          value={date} 
          onChange={(e) => setDate(e.target.value)}
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', padding: '8px 12px', borderRadius: '8px', color: 'white', width: 'fit-content' }}
        />
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {exercises.map((ex, exIdx) => {
          const sessionMax1RM = Math.max(0, ...ex.sets.map(s => calculate1RM(s.weight, s.reps)));
          const prTarget = ex.historicalMax > 0 ? ex.historicalMax : 'Nuevo';

          return (
          <div key={ex.id} className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '18px', color: 'var(--accent-secondary)' }}>{ex.name}</h3>
              <div style={{ textAlign: 'right', fontSize: '11px', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end', color: sessionMax1RM > prTarget ? 'var(--accent-primary)' : 'inherit' }}>
                  <Trophy size={12} /> PR Histórico: {prTarget}kg
                </div>
                {sessionMax1RM > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end', marginTop: '2px', color: 'var(--text-primary)' }}>
                    <Target size={12} /> 1RM Est: {sessionMax1RM}kg
                  </div>
                )}
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '30px 1fr 1fr 1fr 30px', gap: '8px', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '11px', textAlign: 'center', fontWeight: 'bold' }}>
              <span>SET</span>
              <span>KG</span>
              <span>REPS</span>
              <span>RPE</span>
              <span></span>
            </div>

            {ex.sets.map((set, setIdx) => (
              <div key={setIdx} style={{ display: 'grid', gridTemplateColumns: '30px 1fr 1fr 1fr 30px', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                <span style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{setIdx + 1}</span>
                <input 
                  type="number" value={set.weight || ''} 
                  onChange={(e) => updateSet(exIdx, setIdx, 'weight', e.target.value)}
                  style={{ background: 'transparent', border: '1px solid var(--border-focus)', borderRadius: '8px', color: 'white', padding: '10px 4px', textAlign: 'center' }}
                  placeholder="0"
                />
                <input 
                  type="number" value={set.reps || ''} 
                  onChange={(e) => updateSet(exIdx, setIdx, 'reps', e.target.value)}
                  style={{ background: 'transparent', border: '1px solid var(--border-focus)', borderRadius: '8px', color: 'white', padding: '10px 4px', textAlign: 'center' }}
                  placeholder="0"
                />
                <input 
                  type="number" value={set.rpe || ''} min="1" max="10"
                  onChange={(e) => updateSet(exIdx, setIdx, 'rpe', e.target.value)}
                  style={{ background: 'var(--bg-deep)', border: '1px dashed var(--accent-secondary)', borderRadius: '8px', color: 'white', padding: '10px 4px', textAlign: 'center', fontWeight: 'bold' }}
                  title="Esfuerzo 1-10"
                />
                <button onClick={() => deleteSet(exIdx, setIdx)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)' }}>
                  <X size={18} />
                </button>
              </div>
            ))}
            <button 
              onClick={() => addSet(exIdx)}
              style={{ width: '100%', marginTop: '12px', padding: '10px', background: 'transparent', border: '1px dashed var(--border-dim)', borderRadius: '8px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={16} /> Añadir Serie
            </button>
          </div>
          );
        })}
      </div>

      <button 
        onClick={() => setShowSelector(true)}
        className="btn-primary" 
        style={{ width: '100%', marginTop: '24px', background: 'transparent', border: '2px dashed var(--accent-primary)', color: 'var(--accent-primary)', height: '60px' }}
      >
        <Plus size={20} /> Añadir Ejercicio a la Rutina
      </button>
    </div>
  );
}
