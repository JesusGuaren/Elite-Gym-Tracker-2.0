import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Dumbbell, Flame, Calculator } from 'lucide-react';
import useStore from '../store/useStore';
import CalculatorModal from '../components/CalculatorModal';

export default function Dashboard() {
  const navigate = useNavigate();
  const workouts = useStore(state => state.workouts);
  const [showCalc, setShowCalc] = useState(false);

  // Calcula consistencia y racha
  const uniqueDates = [...new Set(workouts.map(w => w.workout_date))];
  const totalSessions = uniqueDates.length;

  return (
    <div className="animate-fade-in" style={{ paddingTop: '20px' }}>
      {showCalc && <CalculatorModal onClose={() => setShowCalc(false)} />}
      
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '28px' }}>Hola, Campeón</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <button onClick={() => setShowCalc(true)} className="btn-icon" style={{ background: 'linear-gradient(135deg, rgba(8, 145, 178, 0.2), rgba(139, 92, 246, 0.2))', border: '1px solid var(--accent-secondary)' }}>
          <Calculator color="var(--accent-secondary)" />
        </button>
      </header>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div className="glass-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Flame color="var(--accent-primary)" size={24} />
          <span style={{ fontSize: '24px', fontWeight: '800' }}>{totalSessions}</span>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Sesiones Totales</span>
        </div>
        <div className="glass-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Dumbbell color="var(--accent-secondary)" size={24} />
          <span style={{ fontSize: '24px', fontWeight: '800' }}>{workouts.reduce((acc, w) => acc + w.workout_entries.length, 0)}</span>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Series Completadas</span>
        </div>
      </div>

      <button 
        className="btn-primary" 
        onClick={() => navigate('/workout')}
        style={{ width: '100%', height: '60px', fontSize: '16px', boxShadow: '0 8px 20px var(--accent-glow)', marginBottom: '32px' }}
      >
        <Plus size={20} /> Registrar Entrenamiento
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '18px' }}>Actividad Reciente</h3>
        <button onClick={() => navigate('/exercises')} style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontSize: '14px', cursor: 'pointer' }}>
          Ver Ejercicios
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {workouts.slice(0, 5).map(w => (
          <div key={w.id} className="card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontWeight: '600' }}>{w.name}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {new Date(w.workout_date).toLocaleDateString()} • {new Set(w.workout_entries.map(e => e.exercise_id)).size} Ejercicios
              </p>
            </div>
            <div className="btn-icon" style={{ borderRadius: '50%', width: '36px', height: '36px' }}>
              <Dumbbell size={16} />
            </div>
          </div>
        ))}
        {workouts.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Aún no hay entrenamientos.</p>}
      </div>
    </div>
  );
}
