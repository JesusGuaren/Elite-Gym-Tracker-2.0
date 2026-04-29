import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Dumbbell, Flame, Calculator, LogOut, User as UserIcon, Sparkles } from 'lucide-react';
import useStore from '../store/useStore';
import CalculatorModal from '../components/CalculatorModal';
import VirtualAssistant from '../components/VirtualAssistant';
import { getRankByWeight } from '../lib/rankingLogic';

export default function Dashboard() {
  const navigate = useNavigate();
  const { workouts, logout } = useStore();
  const [showCalc, setShowCalc] = useState(false);

  // Calcula consistencia y racha
  const uniqueDates = [...new Set(workouts.map(w => w.workout_date))];
  const totalSessions = uniqueDates.length;

  // Calcular Rango Global (el mejor rango alcanzado en cualquier ejercicio)
  let bestRankRatio = -1;
  let globalRank = getRankByWeight(0, 'Arms'); // Por defecto Carbón
  
  workouts.forEach(w => {
    w.workout_entries?.forEach(e => {
      const mg = e.exercises?.muscle_group || 'Arms';
      const exName = e.exercises?.name || '';
      const rank = getRankByWeight(e.weight, mg, exName);
      if (rank.minRatio > bestRankRatio) {
        bestRankRatio = rank.minRatio;
        globalRank = rank;
      }
    });
  });

  return (
    <div className="animate-fade-in" style={{ paddingTop: '20px' }}>
      {showCalc && <CalculatorModal onClose={() => setShowCalc(false)} />}
      
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src={globalRank.icon} alt={globalRank.name} style={{ width: '48px', height: '48px', filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.2))' }} title={`Rango Global: ${globalRank.name}`} />
          <div>
            <h1 className="text-gradient" style={{ fontSize: '26px', margin: 0, lineHeight: '1.2' }}>Hola, Campeón</h1>
            <p style={{ color: globalRank.color || 'var(--text-secondary)', fontWeight: 'bold', fontSize: '13px', margin: 0 }}>
              Rango: {globalRank.name}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setShowCalc(true)} className="btn-icon" style={{ background: 'linear-gradient(135deg, rgba(8, 145, 178, 0.2), rgba(139, 92, 246, 0.2))', border: '1px solid var(--accent-secondary)' }} title="Calculadora">
            <Calculator color="var(--accent-secondary)" size={20} />
          </button>
          <button onClick={() => navigate('/profile')} className="btn-icon" style={{ marginLeft: '10px', color: 'white' }} title="Mi Perfil">
            <UserIcon size={20} />
          </button>
          <button onClick={logout} className="btn-icon" style={{ marginLeft: '10px', color: 'var(--accent-secondary)' }} title="Cerrar Sesión">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <VirtualAssistant />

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
        style={{ width: '100%', height: '60px', fontSize: '16px', boxShadow: '0 8px 20px var(--accent-glow)', marginBottom: '12px' }}
      >
        <Plus size={20} /> Registrar Entrenamiento
      </button>

      <button 
        className="glass-card" 
        onClick={() => navigate('/design')}
        style={{ 
          width: '100%', 
          height: '56px', 
          fontSize: '15px', 
          marginBottom: '32px', 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          gap: '8px', 
          border: '1px solid rgba(139, 92, 246, 0.3)',
          background: 'rgba(139, 92, 246, 0.05)',
          color: 'var(--text-primary)',
          cursor: 'pointer',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(139, 92, 246, 0.05)'}
      >
        <Sparkles size={18} color="var(--accent-secondary)" /> 
        <span style={{ fontWeight: '600' }}>Diseñador de Rutinas Smart</span>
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
