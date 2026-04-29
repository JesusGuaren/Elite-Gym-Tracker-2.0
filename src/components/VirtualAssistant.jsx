import React, { useState, useEffect } from 'react';
import { Bot, Sparkles, Trophy, Flame } from 'lucide-react';
import useStore from '../store/useStore';

export default function VirtualAssistant() {
  const workouts = useStore(state => state.workouts);
  const [summary, setSummary] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayWorkouts = workouts.filter(w => w.workout_date === today);

    if (todayWorkouts.length === 0) {
      setSummary("¡Hola! Aún no has registrado ningún entrenamiento hoy. ¿Listo para destrozar tus récords?");
      return;
    }

    let totalVolume = 0;
    let totalSets = 0;
    let exercisesMap = {};
    
    todayWorkouts.forEach(w => {
      w.workout_entries.forEach(e => {
        totalVolume += (e.weight * e.reps);
        totalSets += 1;
        if (e.exercises) {
          const name = e.exercises.name;
          if (!exercisesMap[name]) exercisesMap[name] = { sets: 0, maxWeight: 0, totalReps: 0 };
          exercisesMap[name].sets += 1;
          exercisesMap[name].totalReps += e.reps;
          if (e.weight > exercisesMap[name].maxWeight) exercisesMap[name].maxWeight = e.weight;
        }
      });
    });

    const exNames = Object.keys(exercisesMap);
    let msg = `¡Qué gran entrenamiento hoy! Has completado **${totalSets} series** en total.<br><br>`;
    
    msg += `<ul style="margin: 0 0 16px 0; padding-left: 20px; color: var(--text-secondary); font-size: 13px;">`;
    for (const [name, data] of Object.entries(exercisesMap)) {
      msg += `<li style="margin-bottom: 6px;"><strong style="color:white">${name}</strong><br> ${data.sets} series, ${data.totalReps} reps. Top peso: <strong style="color: var(--accent-primary)">${data.maxWeight}kg</strong></li>`;
    }
    msg += `</ul>`;

    if (totalVolume > 0) {
      msg += `Volumen total levantado: **${totalVolume}kg**. `;
      if (totalVolume > 10000) msg += "¡Eso es más pesado que un elefante! 🐘";
      else if (totalVolume > 5000) msg += "¡Eso es casi como levantar un camión pequeño! 🚛";
      else if (totalVolume > 1000) msg += "¡Levantaste el equivalente a un coche! 🚗";
    }
    
    setSummary(msg);

  }, [workouts]);

  return (
    <div style={{ marginBottom: '24px' }}>
      {!isOpen ? (
        <button 
          onClick={() => setIsOpen(true)}
          className="card animate-fade-in"
          style={{ 
            width: '100%', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', 
            background: 'linear-gradient(145deg, rgba(139, 92, 246, 0.1) 0%, rgba(9, 9, 11, 0.9) 100%)',
            border: '1px solid rgba(139, 92, 246, 0.3)', cursor: 'pointer', textAlign: 'left'
          }}
        >
          <div style={{ background: 'rgba(139, 92, 246, 0.2)', padding: '12px', borderRadius: '50%' }}>
            <Bot size={24} color="var(--accent-secondary)" />
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '16px', color: 'white', display: 'flex', alignItems: 'center', gap: '6px' }}>
              Asistente IA <Sparkles size={14} color="var(--accent-primary)" />
            </h4>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Toca para ver tu resumen de hoy</p>
          </div>
        </button>
      ) : (
        <div className="card animate-fade-in" style={{ padding: '20px', border: '1px solid var(--accent-secondary)', position: 'relative' }}>
          <button 
            onClick={() => setIsOpen(false)}
            style={{ position: 'absolute', top: '12px', right: '12px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            ✕
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ background: 'var(--accent-secondary)', padding: '8px', borderRadius: '50%', boxShadow: '0 0 15px rgba(139, 92, 246, 0.5)' }}>
              <Bot size={24} color="white" />
            </div>
            <h3 style={{ margin: 0, color: 'white' }}>Resumen del Día</h3>
          </div>
          
          <div style={{ 
            background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px',
            fontSize: '14px', lineHeight: '1.6', color: 'rgba(255,255,255,0.9)'
          }} dangerouslySetInnerHTML={{ __html: summary.replace(/\*\*(.*?)\*\*/g, '<strong style="color: var(--accent-primary)">$1</strong>') }}>
          </div>
          
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', background: 'rgba(52, 211, 153, 0.1)', padding: '10px', borderRadius: '8px', fontSize: '13px', color: 'var(--accent-primary)', fontWeight: 'bold' }}>
              <Flame size={16} /> Bestia
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', background: 'rgba(139, 92, 246, 0.1)', padding: '10px', borderRadius: '8px', fontSize: '13px', color: 'var(--accent-secondary)', fontWeight: 'bold' }}>
              <Trophy size={16} /> Imparable
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
