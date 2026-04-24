import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, subMonths, addMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Dumbbell, X, Trash } from 'lucide-react';
import useStore from '../store/useStore';

export default function CalendarView() {
  const workouts = useStore(state => state.workouts);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedWorkout, setSelectedWorkout] = useState(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const navigate = useNavigate();

  const getWorkoutForDay = (day) => {
    return workouts.find(w => w.workout_date === format(day, 'yyyy-MM-dd'));
  };

  return (
    <div className="animate-fade-in" style={{ paddingTop: '20px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="btn-icon">
          <ChevronLeft />
        </button>
        <h2 style={{ fontSize: '20px', textTransform: 'capitalize' }}>
          {format(currentDate, 'MMMM yyyy', { locale: es })}
        </h2>
        <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="btn-icon">
          <ChevronRight />
        </button>
      </header>

      <div className="card" style={{ padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', marginBottom: '16px' }}>
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => (
            <div key={d} style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '12px' }}>{d}</div>
          ))}
          
          {/* Espacios vacíos al principio del mes */}
          {Array.from({ length: (monthStart.getDay() + 6) % 7 }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}

          {/* Días del mes */}
          {daysInMonth.map(day => {
            const isToday = isSameDay(day, new Date());
            const workout = getWorkoutForDay(day);
            const hasWorkout = !!workout;

            return (
              <div 
                key={day.toString()}
                onClick={() => {
                  if (hasWorkout) {
                    setSelectedWorkout(workout);
                  } else {
                    const confirmAdd = window.confirm(`¿Añadir entrenamiento para el ${format(day, 'd / MM / yyyy')}?`);
                    if (confirmAdd) navigate(`/workout?date=${format(day, 'yyyy-MM-dd')}`);
                  }
                }}
                style={{
                  aspectRatio: '1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: isToday ? 'bold' : 'normal',
                  background: hasWorkout ? 'var(--accent-glow)' : 'transparent',
                  border: `1px solid ${hasWorkout ? 'var(--accent-primary)' : isToday ? 'white' : 'var(--border-dim)'}`,
                  color: isToday ? 'white' : 'var(--text-primary)',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseOver={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.zIndex = 10; }}
                onMouseOut={(e) => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.zIndex = 1; }}
              >
                {format(day, 'd')}
                {hasWorkout && (
                  <div style={{ position: 'absolute', bottom: '2px', width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent-primary)' }} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selectedWorkout ? (
        <div className="animate-fade-in glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '18px' }}>{selectedWorkout.name}</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => navigate(`/workout?editId=${selectedWorkout.id}`)} 
                className="btn-icon" 
                style={{ width: '32px', height: '32px', color: 'var(--accent-primary)' }}
                title="Editar Entreno"
              >
                <Dumbbell size={16} />
              </button>
              <button 
                onClick={async () => {
                  if (window.confirm('¿Estás seguro de que deseas eliminar permanentemente este entrenamiento y todas sus series?')) {
                    await useStore.getState().deleteWorkout(selectedWorkout.id);
                    setSelectedWorkout(null);
                  }
                }} 
                className="btn-icon" 
                style={{ width: '32px', height: '32px', color: '#ef4444' }}
                title="Eliminar Entreno"
              >
                <Trash size={16} />
              </button>
              <button onClick={() => setSelectedWorkout(null)} className="btn-icon" style={{ width: '32px', height: '32px' }}>
                <X size={16} />
              </button>
            </div>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
            {format(new Date(selectedWorkout.workout_date), 'dd/MM/yyyy')}
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Agrupar entradas por ejercicio */}
            {Object.values(selectedWorkout.workout_entries.reduce((acc, entry) => {
              const name = entry.exercises.name;
              if (!acc[name]) acc[name] = { name, exercise_id: entry.exercise_id, sets: [] };
              acc[name].sets.push(entry);
              return acc;
            }, {})).map(ex => (
              <div key={ex.name} style={{ background: 'var(--bg-deep)', padding: '12px', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <p style={{ fontWeight: '600' }}>{ex.name}</p>
                  <button 
                    onClick={async () => {
                      if (window.confirm(`¿Seguro que deseas eliminar todas las series de ${ex.name} de este día?`)) {
                        await useStore.getState().deleteExerciseFromWorkout(selectedWorkout.id, ex.exercise_id);
                        // Refresh the view
                        const updatedWorkouts = useStore.getState().workouts;
                        const freshWorkout = updatedWorkouts.find(w => w.id === selectedWorkout.id);
                        setSelectedWorkout(freshWorkout || null);
                      }
                    }} 
                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}
                    title="Eliminar este ejercicio"
                  >
                    <Trash size={14} />
                  </button>
                </div>
                {ex.sets.map(s => (
                  <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    <span>Set {s.set_number}</span>
                    <span>{s.weight} kg × {s.reps} reps</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px 0' }}>
          <Dumbbell size={48} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
          <p>Selecciona un día con entrenamiento para ver el detalle.</p>
        </div>
      )}
    </div>
  );
}
