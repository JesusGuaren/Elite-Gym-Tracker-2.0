import React, { useState, useEffect } from 'react';
import { Search, X, Dumbbell, Target } from 'lucide-react';
import { supabase } from '../lib/supabase';

const ExerciseSelector = ({ onSelect, onClose }) => {
  const [exercises, setExercises] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMasterExercises();
  }, []);

  async function fetchMasterExercises() {
    const { data, error } = await supabase
      .from('master_exercises')
      .select('*')
      .order('name');
    if (data) setExercises(data);
    setLoading(false);
  }

  const filtered = exercises.filter(ex => 
    (category === 'All' || ex.category === category) &&
    ex.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories = ['All', 'Push', 'Pull', 'Legs', 'Core', 'Skill'];

  return (
    <div className="glass-card animate-fade-in" style={{ 
      position: 'fixed', 
      top: 0, left: 0, right: 0, bottom: 0, 
      zIndex: 1000, 
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 0,
      background: 'var(--bg-deep)'
    }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '24px' }}>Elegir Ejercicio</h2>
        <button onClick={onClose} className="btn-icon"><X /></button>
      </header>

      <div style={{ position: 'relative', marginBottom: '16px' }}>
        <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={18} />
        <input 
          placeholder="Buscar ejercicio..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ 
            width: '100%', 
            padding: '12px 12px 12px 40px', 
            background: 'var(--bg-card)', 
            border: '1px solid var(--border-dim)', 
            borderRadius: '12px',
            color: 'white'
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '16px', marginBottom: '16px' }}>
        {categories.map(cat => (
          <button 
            key={cat}
            onClick={() => setCategory(cat)}
            style={{ 
              padding: '8px 16px', 
              borderRadius: '20px', 
              border: '1px solid var(--border-dim)',
              background: category === cat ? 'var(--accent-primary)' : 'transparent',
              color: category === cat ? 'var(--bg-deep)' : 'var(--text-secondary)',
              whiteSpace: 'nowrap',
              fontWeight: '600',
              fontSize: '12px'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {loading ? (
          <p>Cargando biblioteca...</p>
        ) : filtered.map(ex => (
          <div 
            key={ex.id} 
            onClick={() => onSelect(ex)}
            className="card" 
            style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px' }}
          >
            <div>
              <p style={{ fontWeight: '600', fontSize: '16px' }}>{ex.name}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Target size={12} /> {ex.muscle_group}
              </p>
            </div>
            <div style={{ fontSize: '10px', padding: '4px 8px', borderRadius: '4px', background: 'var(--border-dim)' }}>
              {ex.category}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExerciseSelector;
