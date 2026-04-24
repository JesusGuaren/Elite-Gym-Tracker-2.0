import React from 'react';
import { X, Play, Info } from 'lucide-react';

export default function ExerciseHelpModal({ exercise, onClose }) {
  if (!exercise) return null;

  // Generate YouTube search link based on exercise name
  const youtubeUrl = `https://www.youtube.com/results?search_query=how+to+do+${encodeURIComponent(exercise.name)}+exercise`;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(15px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px', background: 'var(--bg-deep)', border: '1px solid var(--accent-secondary)', overflow: 'hidden' }}>
        
        {/* Dynamic Image Header (reusing the same muscle bg image logic from library) */}
        <div style={{ 
          height: '160px', 
          position: 'relative',
          backgroundImage: 
            exercise.muscle_group === 'Chest' ? `url('/assets/chest_bg.png')` :
            exercise.muscle_group === 'Back' ? `url('/assets/back_bg.png')` :
            exercise.muscle_group === 'Legs' ? `url('/assets/legs_bg.png')` :
            exercise.muscle_group === 'Arms' ? `url('/assets/arms_bg.png')` :
            exercise.muscle_group === 'Shoulders' ? `url('/assets/shoulders_bg.png')` :
            exercise.muscle_group === 'Core' ? `url('/assets/core_bg.png')` :
            'var(--bg-card)',
          backgroundSize: 'cover', 
          backgroundPosition: 'center',
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(9,9,11,0.2) 0%, rgba(9,9,11,1) 100%)' }} />
          <button onClick={onClose} className="btn-icon" style={{ position: 'absolute', top: '16px', right: '16px', background: 'var(--glass)', border: 'none' }}>
            <X size={20}/>
          </button>
          <div style={{ position: 'absolute', bottom: '16px', left: '20px', right: '20px' }}>
            <span style={{ fontSize: '10px', padding: '4px 8px', background: 'var(--accent-secondary)', color: 'white', borderRadius: '6px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '8px', display: 'inline-block' }}>
              {exercise.muscle_group}
            </span>
            <h2 style={{ fontSize: '24px', color: 'white', lineHeight: '1.1' }}>{exercise.name}</h2>
          </div>
        </div>

        <div style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--accent-primary)', fontWeight: 'bold' }}>
            <Info size={18} /> Instrucciones Biomecánicas
          </div>
          
          <div style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6', marginBottom: '24px', background: 'var(--bg-card)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-dim)' }}>
            {exercise.instructions || "Técnica estándar recomendada. Mantén una postura estable, controla el peso durante todo el recorrido y evita balanceos innecesarios para prevenir lesiones."}
          </div>

          <a 
            href={youtubeUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', width: '100%', padding: '16px', background: 'linear-gradient(135deg, rgba(8, 145, 178, 0.2), rgba(139, 92, 246, 0.4))', border: '1px solid var(--accent-secondary)', borderRadius: '14px', color: 'white', textDecoration: 'none', fontWeight: 'bold', boxShadow: '0 8px 20px rgba(139, 92, 246, 0.2)', transition: 'all 0.3s ease' }}
          >
            <Play fill="white" size={20} /> Ver Ejecución Perfecta
          </a>
        </div>
      </div>
    </div>
  );
}
