import React, { useState, useMemo } from 'react';
import { Plus, X, Save, AlertTriangle, CheckCircle2, TrendingUp, Info, Calendar, LayoutGrid } from 'lucide-react';
import { analyzeRoutine } from '../lib/services/RoutineIntelligence';
import ExerciseLibrary from './ExerciseLibrary';
import useStore from '../store/useStore';
import { useNavigate } from 'react-router-dom';

const PREDEFINED_SPLITS = [
  { id: 'ppl', name: 'Push / Pull / Legs', days: ['Empuje', 'Tracción', 'Pierna'] },
  { id: 'ul', name: 'Upper / Lower', days: ['Tren Superior', 'Tren Inferior'] },
  { id: 'arnold', name: 'Arnold Split', days: ['Pecho/Espalda', 'Hombro/Brazos', 'Piernas'] },
  { id: 'full', name: 'Full Body', days: ['Cuerpo Completo'] }
];

export default function RoutineDesigner() {
  const navigate = useNavigate();
  const saveRoutine = useStore(state => state.saveRoutine);
  
  const [routineName, setRoutineName] = useState('Mi Rutina Inteligente');
  const [selectedDays, setSelectedDays] = useState([]);
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  
  // Estructura: days = [ { name: 'Empuje', exercises: [...] }, ... ]
  const [daysData, setDaysData] = useState([]);

  // Análisis de toda la semana
  const weeklyAnalysis = useMemo(() => {
    const allExercises = daysData.flatMap(day => day.exercises);
    return analyzeRoutine(allExercises);
  }, [daysData]);

  const handleSelectSplit = (split) => {
    const newData = split.days.map(dayName => ({
      name: dayName,
      exercises: []
    }));
    setDaysData(newData);
    setActiveDayIdx(0);
  };

  const addExerciseToDay = (ex) => {
    const newData = [...daysData];
    newData[activeDayIdx].exercises.push({
      exercise_id: ex.id,
      name: ex.name,
      muscle_group: ex.muscle_group,
      sets: Array(3).fill({ weight: 0, reps: 10 }) // Mock sets for simulation
    });
    setDaysData(newData);
    setShowExerciseSelector(false);
  };

  const removeExercise = (dayIdx, exIdx) => {
    const newData = [...daysData];
    newData[dayIdx].exercises.splice(exIdx, 1);
    setDaysData(newData);
  };

  const updateDayName = (idx, newName) => {
    const newData = [...daysData];
    newData[idx].name = newName;
    setDaysData(newData);
  };

  const removeDay = (idx) => {
    if (daysData.length <= 1) return;
    if (window.confirm(`¿Eliminar todo el "${daysData[idx].name}"?`)) {
      const newData = [...daysData];
      newData.splice(idx, 1);
      setDaysData(newData);
      setActiveDayIdx(0);
    }
  };

  const addNewDay = () => {
    const lastDayName = daysData[daysData.length - 1]?.name.toLowerCase();
    let nextName = `Día ${daysData.length + 1}`;
    
    // Lógica inteligente de nombres correlativos (Soporta EN/ES)
    if (lastDayName.includes('upper') || lastDayName.includes('superior')) nextName = 'Tren Inferior';
    else if (lastDayName.includes('lower') || lastDayName.includes('inferior')) nextName = 'Tren Superior';
    else if (lastDayName.includes('empuje') || lastDayName.includes('pecho')) nextName = 'Tracción';
    else if (lastDayName.includes('tracción') || lastDayName.includes('espalda')) nextName = 'Pierna';
    else if (lastDayName.includes('pierna')) nextName = 'Empuje 2';

    setDaysData([...daysData, { name: nextName, exercises: [] }]);
    setActiveDayIdx(daysData.length);
  };

  const handleSave = async () => {
    if (daysData.length === 0) return;
    // Por ahora guardamos como rutinas individuales o implementamos el concepto de Programa
    for (const day of daysData) {
      if (day.exercises.length > 0) {
        await saveRoutine(`${routineName} - ${day.name}`, "Programa Inteligente", day.exercises);
      }
    }
    navigate('/');
  };

  if (showExerciseSelector) {
    return (
      <div className="animate-fade-in" style={{ paddingTop: '20px' }}>
        <button onClick={() => setShowExerciseSelector(false)} className="btn-icon" style={{ marginBottom: '16px' }}><X /></button>
        <ExerciseLibrary onSelectMode={true} onSelect={addExerciseToDay} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '100px' }}>
      <header style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 className="text-gradient" style={{ margin: 0 }}>Diseñador Smart</h1>
          <button 
            onClick={handleSave}
            disabled={daysData.length === 0}
            className="btn-primary" 
            style={{ borderRadius: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Save size={18} /> Guardar
          </button>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Crea una rutina equilibrada basada en ciencia.</p>
      </header>

      {/* Selector de Splits */}
      {daysData.length === 0 && (
        <section className="card" style={{ padding: '20px', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', color: 'white', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LayoutGrid size={20} color="var(--accent-primary)" /> Elige un Split Base
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {PREDEFINED_SPLITS.map(split => (
              <button 
                key={split.id} 
                onClick={() => handleSelectSplit(split)}
                className="glass-card" 
                style={{ 
                  padding: '20px', 
                  textAlign: 'center', 
                  height: 'auto', 
                  flexDirection: 'column',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <div style={{ fontWeight: 'bold', color: 'white', fontSize: '15px' }}>{split.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--accent-primary)', marginTop: '4px' }}>{split.days.length} días</div>
              </button>
            ))}
          </div>
          <button 
            onClick={() => handleSelectSplit({ name: 'Custom', days: ['Día 1'] })}
            style={{ 
              width: '100%', 
              marginTop: '16px', 
              padding: '12px',
              background: 'transparent',
              border: '1px dashed var(--border-dim)', 
              borderRadius: '12px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            + Crear desde cero
          </button>
        </section>
      )}

      {daysData.length > 0 && (
        <>
          {/* Navegación de Días */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '16px' }}>
            {daysData.map((day, idx) => (
              <button 
                key={idx}
                onClick={() => setActiveDayIdx(idx)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  whiteSpace: 'nowrap',
                  background: activeDayIdx === idx ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)',
                  color: activeDayIdx === idx ? 'var(--bg-deep)' : 'var(--text-secondary)',
                  border: 'none',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                {day.name}
              </button>
            ))}
            <button 
              onClick={addNewDay}
              style={{ padding: '8px 12px', borderRadius: '20px', background: 'transparent', border: '1px dashed var(--border-dim)', color: 'var(--text-secondary)', cursor: 'pointer' }}
            >
              <Plus size={16} />
            </button>
          </div>

          {/* Listado de Ejercicios del Día Activo */}
          <section className="card" style={{ padding: '24px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                <input 
                  value={daysData[activeDayIdx].name}
                  onChange={(e) => updateDayName(activeDayIdx, e.target.value)}
                  style={{ 
                    background: 'transparent', 
                    border: 'none', 
                    color: 'white', 
                    fontSize: '20px', 
                    fontWeight: 'bold',
                    borderBottom: '1px solid transparent',
                    padding: '2px 0',
                    width: '150px'
                  }}
                  onFocus={(e) => e.target.style.borderBottom = '1px solid var(--accent-primary)'}
                  onBlur={(e) => e.target.style.borderBottom = '1px solid transparent'}
                />
                <button 
                  onClick={() => removeDay(activeDayIdx)} 
                  style={{ background: 'transparent', border: 'none', color: '#ef4444', opacity: 0.6, cursor: 'pointer', padding: '4px' }}
                  title="Eliminar este día"
                >
                  <X size={16} />
                </button>
              </div>
              <button onClick={() => setShowExerciseSelector(true)} className="btn-icon" style={{ background: 'var(--accent-primary)', color: 'var(--bg-deep)', boxShadow: '0 0 15px var(--accent-glow)' }}><Plus size={20} /></button>
            </div>

            {daysData[activeDayIdx].exercises.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px 0' }}>No hay ejercicios en este día.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {daysData[activeDayIdx].exercises.map((ex, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                    <div>
                      <div style={{ color: 'white', fontWeight: '500' }}>{ex.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--accent-secondary)' }}>{ex.muscle_group}</div>
                    </div>
                    <button onClick={() => removeExercise(activeDayIdx, idx)} style={{ background: 'none', border: 'none', color: '#f87171' }}><X size={18} /></button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SIMULADOR / COACH (INTELIGENCIA) */}
          <section className="card" style={{ padding: '20px', border: '1px solid var(--border-focus)' }}>
            <h3 style={{ margin: '0 0 16px 0', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={20} color="var(--accent-primary)" /> Simulación Semanal
            </h3>

            {/* Perfil de Volumen */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              {Object.entries(weeklyAnalysis.profile).map(([muscle, data]) => (
                <div key={muscle}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-primary)' }}>{muscle}</span>
                    <span style={{ color: data.status.color }}>{data.sets} series ({data.status.label})</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ 
                      width: `${Math.min((data.sets / 25) * 100, 100)}%`, 
                      height: '100%', 
                      background: data.status.color,
                      boxShadow: `0 0 10px ${data.status.color}40`
                    }} />
                  </div>
                </div>
              ))}
              {Object.keys(weeklyAnalysis.profile).length === 0 && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'center' }}>Añade ejercicios para ver el análisis de volumen.</p>
              )}
            </div>

            {/* Alertas del Coach */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {weeklyAnalysis.warnings.map((w, i) => (
                <div key={i} style={{ padding: '10px 12px', background: 'rgba(248, 113, 113, 0.1)', borderLeft: '3px solid #f87171', borderRadius: '4px', fontSize: '12px', color: '#fca5a5' }}>
                  {w}
                </div>
              ))}
              {weeklyAnalysis.insights.map((ins, i) => (
                <div key={i} style={{ padding: '10px 12px', background: 'rgba(52, 211, 153, 0.1)', borderLeft: '3px solid #34d399', borderRadius: '4px', fontSize: '12px', color: '#a7f3d0' }}>
                  {ins}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
