import React, { useState, useEffect } from 'react';
import { ChevronLeft, Plus, X, Check, Timer, Activity } from 'lucide-react';
import ExerciseSelector from '../components/ExerciseSelector';

const WorkoutPage = ({ onBack, onSave }) => {
  const [workoutName, setWorkoutName] = useState('Entrenamiento Elite');
  const [exercises, setExercises] = useState([]);
  const [showSelector, setShowSelector] = useState(false);
  const [restTimer, setRestTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // Lógica del Timer Visual
  useEffect(() => {
    let interval;
    if (isRunning && restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer((t) => t - 1);
      }, 1000);
    } else if (restTimer === 0) {
      setIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [isRunning, restTimer]);

  const startTimer = (seconds = 90) => {
    setRestTimer(seconds);
    setIsRunning(true);
  };

  const handleSelectExercise = (ex) => {
    const newEx = { 
      id: Date.now(), 
      exercise_id: ex.id,
      name: ex.name, 
      muscle_group: ex.muscle_group,
      sets: [{ type: 'S', weight: 0, reps: 0, rpe: 8 }] 
    };
    setExercises([...exercises, newEx]);
    setShowSelector(false);
  };

  const addSet = (exId) => {
    setExercises(exercises.map(ex => {
      if (ex.id === exId) {
        const lastSet = ex.sets[ex.sets.length - 1];
        return { ...ex, sets: [...ex.sets, { ...lastSet }] };
      }
      return ex;
    }));
  };

  const updateSet = (exId, setIndex, field, value) => {
    setExercises(exercises.map(ex => {
      if (ex.id === exId) {
        const newSets = [...ex.sets];
        newSets[setIndex] = { ...newSets[setIndex], [field]: value };
        return { ...ex, sets: newSets };
      }
      return ex;
    }));
  };

  const setTypeColors = {
    'W': '#94a3b8', // Calentamiento
    'S': '#34d399', // Efectiva
    'F': '#ef4444', // Fallo
    'D': '#8b5cf6', // Drop-set
  };

  return (
    <div className="animate-fade-in" style={{ padding: '20px', minHeight: '100vh', background: 'var(--bg-deep)' }}>
      {showSelector && <ExerciseSelector onSelect={handleSelectExercise} onClose={() => setShowSelector(false)} />}
      
      {/* Rest Timer Overlay (Visual Only) */}
      {restTimer > 0 && (
        <div style={{ 
          position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', 
          background: 'var(--accent-primary)', color: 'var(--bg-deep)', 
          padding: '8px 20px', borderRadius: '20px', fontWeight: '800', 
          zIndex: 2000, boxShadow: '0 4px 20px var(--accent-glow)',
          display: 'flex', alignItems: 'center', gap: '8px'
        }}>
          <Timer size={18} /> DESCANSO: {Math.floor(restTimer / 60)}:{(restTimer % 60).toString().padStart(2, '0')}
        </div>
      )}

      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <button onClick={onBack} className="btn-icon"><ChevronLeft /></button>
        <input 
          value={workoutName} 
          onChange={(e) => setWorkoutName(e.target.value)}
          className="text-gradient"
          style={{ background: 'none', border: 'none', fontSize: '20px', fontWeight: '800', textAlign: 'center', width: '60%' }}
        />
        <button onClick={() => onSave({ name: workoutName, exercises })} className="btn-icon" style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>
          <Check />
        </button>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {exercises.map((ex) => (
          <div key={ex.id} className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px' }}>{ex.name}</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{ex.muscle_group}</p>
              </div>
              <button className="btn-icon" style={{ width: '32px', height: '32px' }}><X size={14}/></button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '40px 40px 1fr 1fr 40px', gap: '8px', alignItems: 'center', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '11px', fontWeight: '700' }}>
              <span>SET</span>
              <span>TIPO</span>
              <span>KG</span>
              <span>REPS</span>
              <span>RPE</span>
            </div>

            {ex.sets.map((set, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '40px 40px 1fr 1fr 40px', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{idx + 1}</span>
                
                {/* SET TYPE SELECTOR */}
                <select 
                  value={set.type} 
                  onChange={(e) => updateSet(ex.id, idx, 'type', e.target.value)}
                  style={{ background: setTypeColors[set.type], border: 'none', borderRadius: '6px', color: 'var(--bg-deep)', fontWeight: '800', fontSize: '12px', padding: '4px', textAlign: 'center' }}
                >
                  <option value="W">W</option>
                  <option value="S">S</option>
                  <option value="F">F</option>
                  <option value="D">D</option>
                </select>

                <input 
                  type="number" value={set.weight} 
                  onChange={(e) => updateSet(ex.id, idx, 'weight', e.target.value)}
                  style={{ background: 'var(--bg-deep)', border: '1px solid var(--border-dim)', borderRadius: '8px', color: 'white', padding: '8px', width: '100%', textAlign: 'center' }}
                />
                <input 
                  type="number" value={set.reps} 
                  onChange={(e) => updateSet(ex.id, idx, 'reps', e.target.value)}
                  style={{ background: 'var(--bg-deep)', border: '1px solid var(--border-dim)', borderRadius: '8px', color: 'white', padding: '8px', width: '100%', textAlign: 'center' }}
                />

                {/* RPE SELECTOR */}
                <input 
                  type="number" min="1" max="10" value={set.rpe} 
                  onChange={(e) => updateSet(ex.id, idx, 'rpe', e.target.value)}
                  style={{ background: 'transparent', border: '1px solid var(--accent-secondary)', color: 'var(--accent-secondary)', borderRadius: '8px', padding: '8px', width: '100%', textAlign: 'center', fontWeight: 'bold' }}
                />

                {/* CHECK/TIMER BOX */}
                <button 
                  onClick={() => { addSet(ex.id); startTimer(90); }}
                  style={{ gridColumn: 'span 5', marginTop: '4px', background: 'var(--border-dim)', border: 'none', borderRadius: '8px', color: 'var(--accent-primary)', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '12px', fontWeight: '600' }}
                >
                  <Activity size={14} /> Finalizar Serie / Iniciar Descanso
                </button>
              </div>
            ))}
          </div>
        ))}

        <button onClick={() => setShowSelector(true)} className="btn-primary" style={{ background: 'transparent', border: '2px dashed var(--accent-primary)', color: 'var(--accent-primary)', height: '60px' }}>
          <Plus size={20} /> Añadir Ejercicio Elite
        </button>
      </div>
    </div>
  );
};

export default WorkoutPage;
