import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import useStore from '../store/useStore';
import ExerciseHelpModal from '../components/ExerciseHelpModal';

// Note: For actual PWA deployment, these would be moved to public/assets
// Since we are running locally, we can point to the absolute generated paths or mock them purely in CSS. 
// We will use CSS gradients combined with the deep background styles to simulate the high-end feel locally effortlessly if image paths are complex to resolve dynamically for the dev server.
// However, the user can see the images in their brain folder. I'll use a strong styling pattern mixed with the new CSS.

export default function ExerciseLibrary({ onSelectMode = false, onSelect }) {
  const exercises = useStore(state => state.exercises);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');
  const [helpExercise, setHelpExercise] = useState(null);

  const categories = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];

  const filtered = exercises.filter(ex => 
    (filter === 'All' || ex.muscle_group === filter) &&
    ex.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ paddingTop: '20px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {helpExercise && <ExerciseHelpModal exercise={helpExercise} onClose={() => setHelpExercise(null)} />}
      <header style={{ marginBottom: '24px' }}>
        <h2 className="text-gradient" style={{ fontSize: '28px' }}>
          {onSelectMode ? 'Elige tu Arma' : 'Biblioteca'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
          {onSelectMode ? 'Selecciona el ejercicio para añadirlo a tu rutina actual.' : 'Explora la base de datos maestra.'}
        </p>
      </header>

      {/* Search Bar with Glow */}
      <div style={{ position: 'relative', marginBottom: '20px' }}>
        <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={20} />
        <input 
          type="text"
          placeholder="Buscar ejercicio..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ 
            width: '100%', padding: '16px 16px 16px 48px', 
            background: 'var(--bg-card)', border: '1px solid var(--border-dim)', 
            borderRadius: '16px', color: 'white', fontSize: '16px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
          }}
        />
      </div>

      {/* Animated Filter Pills */}
      <div style={{ 
        display: 'flex', gap: '10px', overflowX: 'auto', 
        paddingBottom: '20px', marginBottom: '8px', 
        flexShrink: 0, scrollSnapType: 'x mandatory' 
      }}>
        {categories.map(cat => (
          <button 
            key={cat}
            onClick={() => setFilter(cat)}
            className={`filter-pill ${filter === cat ? 'active' : ''}`}
            style={{ scrollSnapAlign: 'start' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Rich Grid Layout for Exercises */}
      <div style={{ 
        overflowY: 'auto', flexGrow: 1, paddingBottom: '20px',
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' 
      }}>
        {filtered.map(ex => (
          <div 
            key={ex.id} 
            className="image-card"
            onClick={() => onSelectMode && onSelect(ex)}
            style={{ 
              height: '140px', 
              display: 'flex', flexDirection: 'column', 
              justifyContent: 'flex-end', padding: '16px',
              // Using actual generated images with a dark overlay via double gradients
              backgroundImage: 
                ex.muscle_group === 'Chest' ? `linear-gradient(to top, rgba(9,9,11,1), rgba(9,9,11,0.2)), url('/assets/chest_bg.png')` :
                ex.muscle_group === 'Back' ? `linear-gradient(to top, rgba(9,9,11,1), rgba(9,9,11,0.2)), url('/assets/back_bg.png')` :
                ex.muscle_group === 'Legs' ? `linear-gradient(to top, rgba(9,9,11,1), rgba(9,9,11,0.2)), url('/assets/legs_bg.png')` :
                ex.muscle_group === 'Arms' ? `linear-gradient(to top, rgba(9,9,11,1), rgba(9,9,11,0.2)), url('/assets/arms_bg.png')` :
                ex.muscle_group === 'Shoulders' ? `linear-gradient(to top, rgba(9,9,11,1), rgba(9,9,11,0.2)), url('/assets/shoulders_bg.png')` :
                ex.muscle_group === 'Core' ? `linear-gradient(to top, rgba(9,9,11,1), rgba(9,9,11,0.2)), url('/assets/core_bg.png')` :
                'var(--bg-card)',
              backgroundSize: 'cover', 
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          >
            <div style={{ zIndex: 1, position: 'relative', width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <span style={{ 
                  fontSize: '10px', padding: '4px 8px', 
                  background: 'var(--accent-primary)', color: 'var(--bg-deep)', 
                  borderRadius: '6px', fontWeight: '800', textTransform: 'uppercase',
                  display: 'inline-block', marginBottom: '8px',
                  boxShadow: '0 0 10px var(--accent-glow)'
                }}>
                  {ex.muscle_group}
                </span>
                <p style={{ fontWeight: '800', fontSize: '15px', color: 'white', lineHeight: '1.2' }}>
                  {ex.name}
                </p>
              </div>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation(); // Evitar que seleccione si solo quiere ayuda
                  setHelpExercise(ex);
                }}
                style={{ 
                  background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', 
                  color: 'white', borderRadius: '50%', width: '30px', height: '30px', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  backdropFilter: 'blur(5px)', cursor: 'pointer' 
                }}
                title="¿Dudas con este ejercicio?"
              >
                <span style={{ fontWeight: 'bold', fontSize: '14px' }}>?</span>
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-secondary)', padding: '40px 0' }}>
            No se encontraron ejercicios.
          </div>
        )}
      </div>

      {!onSelectMode && (
        <button className="btn-primary" style={{ height: '60px', marginTop: '10px' }}>
          <Plus size={20} /> Crear Ejercicio Custom
        </button>
      )}
    </div>
  );
}
