import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Check, X, RotateCcw, Target, Trophy, Clock, Sparkles, Save, BookOpen, Trash2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import ExerciseLibrary from './ExerciseLibrary';
import RestTimer from '../components/RestTimer';
import useStore from '../store/useStore';
import { getRankByWeight } from '../lib/rankingLogic';

export default function WorkoutLogger() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const saveWorkoutEntry = useStore(state => state.saveWorkoutEntry);
  const workouts = useStore(state => state.workouts);
  const routines = useStore(state => state.routines);
  const saveRoutine = useStore(state => state.saveRoutine);
  const userProfile = useStore(state => state.userProfile);
  
  const [workoutName, setWorkoutName] = useState('Entrenamiento Diario');
  const [date, setDate] = useState(searchParams.get('date') || new Date().toISOString().split('T')[0]);
  const [exercises, setExercises] = useState([]);
  const [showSelector, setShowSelector] = useState(false);
  const [showRoutines, setShowRoutines] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showTimer, setShowTimer] = useState(false);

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

  const getSuggestionForExercise = (exId) => {
    let allPreviousEntries = [];
    const today = new Date().toISOString().split('T')[0];
    
    workouts.forEach(w => {
      // Ignoramos el entrenamiento de hoy para ver realmente la "última" sesión
      if (w.workout_date !== today && w.workout_date !== date) {
        const sets = w.workout_entries?.filter(e => e.exercise_id === exId) || [];
        if (sets.length > 0) {
          allPreviousEntries.push({ date: w.workout_date, sets });
        }
      }
    });

    if (allPreviousEntries.length === 0) return null;

    // Obtener el mejor set de la sesión actual (si ya empezó a llenar datos)
    const currentEx = exercises.find(e => e.exercise_id === exId);
    let currentBestWeight = 0;
    if (currentEx) {
      currentEx.sets.forEach(s => {
        if (s.weight > currentBestWeight) currentBestWeight = s.weight;
      });
    }

    // Ordenar de más reciente a más antiguo
    allPreviousEntries.sort((a, b) => new Date(b.date) - new Date(a.date));
    const lastSession = allPreviousEntries[0];

    // Encontrar el mejor set de esa sesión
    let bestSet = lastSession.sets[0];
    lastSession.sets.forEach(s => {
      if (s.weight > bestSet.weight) bestSet = s;
      else if (s.weight === bestSet.weight && s.reps > bestSet.reps) bestSet = s;
    });

    // LÓGICA SMART: Si ya superó la sugerencia estándar, felicitarlo
    const suggestedWeight = bestSet.reps >= 8 ? bestSet.weight + 2.5 : bestSet.weight;
    
    if (currentBestWeight > suggestedWeight) {
      return {
        text: `¡Nivel Leyenda! 🏆 Estás superando los ${suggestedWeight}kg sugeridos. ¡Dale con todo!`,
        color: '#60a5fa' // Azul brillante
      };
    }

    if (bestSet.reps >= 9) {
      return { 
        text: `Última vez: ${bestSet.weight}kg x ${bestSet.reps}. Sugerencia: Sube a ${suggestedWeight}kg 🚀`,
        color: 'var(--accent-primary)'
      };
    } else {
      return { 
        text: `Última vez: ${bestSet.weight}kg x ${bestSet.reps}. Sugerencia: Mantén ${bestSet.weight}kg y busca más reps 🔥`,
        color: '#fbbf24' // Ambar
      };
    }
  };

  const removeExercise = (idx) => {
    if (window.confirm("¿Quitar este ejercicio de la sesión?")) {
      const newExs = [...exercises];
      newExs.splice(idx, 1);
      setExercises(newExs);
    }
  };

  const calculateRestTime = () => {
    let baseTime = 120; // 2 minutos por defecto
    const goal = userProfile?.goal || 'Hypertrophy';
    
    if (exercises.length > 0) {
      const lastExercise = exercises[exercises.length - 1];
      
      if (['Legs', 'Back', 'Chest'].includes(lastExercise.muscle_group)) {
        baseTime += 30; // Compuestos grandes
      } else if (['Arms', 'Shoulders', 'Core'].includes(lastExercise.muscle_group)) {
        baseTime -= 30; // Músculos pequeños
      }
    }

    if (goal === 'Strength') baseTime += 60; // Fuerza: más descanso (+1 min)
    if (goal === 'Endurance') baseTime -= 30; // Resistencia: menos descanso (-30s)

    return Math.max(60, Math.min(baseTime, 300));
  };

  const deleteRoutine = useStore(state => state.deleteRoutine);

  const handleSelectExercise = (ex) => {
    setExercises([...exercises, {
      id: Date.now(),
      exercise_id: ex.id,
      name: ex.name,
      muscle_group: ex.muscle_group || 'Arms',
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
              muscle_group: entry.exercises?.muscle_group || 'Arms',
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

  const handleLoadRoutine = (routine) => {
    const loadedExs = routine.routine_exercises?.map((re, index) => {
      const sets = [];
      for(let i=0; i<(re.default_sets || 3); i++) {
        sets.push({ weight: 0, reps: re.default_reps || 10, rpe: 8 });
      }
      return {
        id: Date.now() + index,
        exercise_id: re.exercise_id,
        name: re.exercises?.name || 'Ejercicio Desconocido',
        muscle_group: re.exercises?.muscle_group || 'Arms',
        historicalMax: getHistoricalMaxForExercise(re.exercise_id),
        sets
      };
    }) || [];
    
    setExercises(loadedExs);
    setWorkoutName(routine.name);
    setShowRoutines(false);
  };

  const handleSaveAsRoutine = async () => {
    const routineName = prompt("Nombre de tu nueva rutina:", workoutName);
    if (!routineName) return;
    await saveRoutine(routineName, "", exercises);
    alert("¡Rutina guardada exitosamente!");
  };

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
      <div className="animate-fade-in" style={{ paddingTop: '20px', paddingBottom: '40px' }}>
        <button onClick={() => setShowSelector(false)} className="btn-icon" style={{ marginBottom: '10px' }}><X /></button>
        <ExerciseLibrary onSelectMode={true} onSelect={handleSelectExercise} />
      </div>
    );
  }

  if (showRoutines) {
    return (
      <div className="animate-fade-in" style={{ paddingTop: '20px', paddingBottom: '40px' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
          <button onClick={() => setShowRoutines(false)} className="btn-icon"><X /></button>
          <h2 style={{ color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen color="var(--accent-primary)" /> Mis Rutinas
          </h2>
        </header>

        {routines.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '40px' }}>No tienes rutinas guardadas. Añade ejercicios y guárdalos como rutina para usarlos después.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[...routines].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })).map(r => (
              <div key={r.id} className="card" style={{ padding: '16px', position: 'relative', border: '1px solid var(--border-dim)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div onClick={() => handleLoadRoutine(r)} style={{ cursor: 'pointer', flex: 1 }}>
                    <h3 style={{ margin: '0 0 8px 0', color: 'white' }}>{r.name}</h3>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
                      {r.routine_exercises?.length || 0} ejercicios
                    </p>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if(window.confirm(`¿Seguro que quieres eliminar la rutina "${r.name}"?`)) deleteRoutine(r.id);
                    }}
                    style={{ background: 'transparent', border: 'none', color: '#f87171', padding: '4px', cursor: 'pointer' }}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div onClick={() => handleLoadRoutine(r)} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px', cursor: 'pointer' }}>
                  {r.routine_exercises?.map(re => (
                    <span key={re.id} style={{ background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {re.exercises?.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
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
          <div style={{ display: 'flex', gap: '8px' }}>
            {exercises.length > 0 && (
              <button 
                onClick={handleSaveAsRoutine} 
                className="btn-icon" 
                style={{ color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)' }}
                title="Guardar como Rutina"
              >
                <Save size={18} />
              </button>
            )}
            <button 
              onClick={saveWorkout} 
              disabled={isSaving || exercises.length === 0}
              className="btn-icon" 
              style={{ color: exercises.length > 0 ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
            >
              {isSaving ? <RotateCcw className="animate-spin" /> : <Check />}
            </button>
          </div>
        </div>
        <input 
          type="date" 
          value={date} 
          onChange={(e) => setDate(e.target.value)}
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', padding: '8px 12px', borderRadius: '8px', color: 'white', width: 'fit-content' }}
        />
      </header>

      {exercises.length === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', justifyContent: 'center', padding: '40px 0' }}>
          <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '24px', borderRadius: '50%', marginBottom: '8px' }}>
            <Target size={48} color="var(--accent-secondary)" />
          </div>
          <h2 style={{ color: 'white', margin: 0 }}>Entrenamiento Vacío</h2>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '300px', fontSize: '14px', lineHeight: '1.5' }}>
            Añade ejercicios manualmente o carga una rutina completa pre-guardada para arrancar rápido.
          </p>
          <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '16px' }}>
            <button onClick={() => setShowRoutines(true)} className="btn-secondary" style={{ flex: 1, padding: '14px', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={18} /> Cargar Rutina
            </button>
            <button onClick={() => setShowSelector(true)} className="btn-primary" style={{ flex: 1, padding: '14px', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              <Plus size={18} /> Ejercicio
            </button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {exercises.map((ex, exIdx) => {
          const sessionMax1RM = Math.max(0, ...ex.sets.map(s => calculate1RM(s.weight, s.reps)));
          const prTarget = ex.historicalMax > 0 ? ex.historicalMax : 'Nuevo';
          const currentRank = getRankByWeight(sessionMax1RM, ex.muscle_group, ex.name);
          const suggestion = getSuggestionForExercise(ex.exercise_id);

          return (
          <div key={ex.id} className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img src={currentRank.icon} alt={currentRank.name} style={{ width: '32px', height: '32px', objectFit: 'contain', filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.2))' }} title={`Rango: ${currentRank.name}`} />
                <h3 style={{ fontSize: '18px', color: currentRank.color || 'var(--accent-secondary)', textShadow: `0 0 10px ${currentRank.color}40` }}>{ex.name}</h3>
              </div>
              <div style={{ textAlign: 'right', fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end', color: sessionMax1RM > prTarget ? 'var(--accent-primary)' : 'inherit' }}>
                    <Trophy size={12} /> PR Histórico: {prTarget}kg
                  </div>
                  {sessionMax1RM > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end', marginTop: '2px', color: 'var(--text-primary)' }}>
                      <Target size={12} /> 1RM Est: {sessionMax1RM}kg
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => removeExercise(exIdx)}
                  style={{ background: 'rgba(248, 113, 113, 0.1)', border: 'none', color: '#f87171', padding: '6px', borderRadius: '8px', cursor: 'pointer' }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {suggestion && (
              <div className="animate-fade-in" style={{ marginBottom: '12px', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', borderLeft: `3px solid ${suggestion.color}`, fontSize: '12.5px', color: 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} color={suggestion.color} style={{ minWidth: '16px' }} />
                <span>{suggestion.text}</span>
              </div>
            )}
            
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

      {exercises.length > 0 && (
        <button 
          onClick={() => setShowSelector(true)}
          className="btn-primary" 
          style={{ width: '100%', marginTop: '24px', background: 'transparent', border: '2px dashed var(--accent-primary)', color: 'var(--accent-primary)', height: '60px' }}
        >
          <Plus size={20} /> Añadir Ejercicio a la Rutina
        </button>
      )}

      {/* Floating Rest Timer */}
      {showTimer && <RestTimer onClose={() => setShowTimer(false)} initialSeconds={calculateRestTime()} />}
      
      {!showTimer && (
        <button 
          onClick={() => setShowTimer(true)}
          title="Iniciar Descanso"
          style={{
            position: 'fixed', bottom: '90px', right: '20px',
            background: 'var(--accent-primary)', color: 'var(--bg-deep)',
            borderRadius: '50%', width: '56px', height: '56px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(52, 211, 153, 0.4)', zIndex: 40, border: 'none',
            cursor: 'pointer'
          }}
        >
          <Clock size={24} />
        </button>
      )}
    </div>
  );
}
