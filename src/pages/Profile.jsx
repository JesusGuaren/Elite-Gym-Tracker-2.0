import React, { useState, useEffect } from 'react';
import { User, Save, Target, Activity, Check } from 'lucide-react';
import useStore from '../store/useStore';

export default function Profile() {
  const user = useStore(state => state.user);
  const userProfile = useStore(state => state.userProfile);
  const updateUserProfile = useStore(state => state.updateUserProfile);

  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState('Hypertrophy');
  const [level, setLevel] = useState('Intermediate');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setWeight(userProfile.body_weight || '');
      setGoal(userProfile.goal || 'Hypertrophy');
      setLevel(userProfile.experience_level || 'Intermediate');
    }
  }, [userProfile]);

  const handleSave = async () => {
    setIsSaving(true);
    await updateUserProfile({
      body_weight: weight ? parseFloat(weight) : null,
      goal,
      experience_level: level
    });
    setIsSaving(false);
    alert('Perfil guardado exitosamente');
  };

  return (
    <div className="animate-fade-in" style={{ paddingTop: '20px', paddingBottom: '40px' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '30px' }}>
        <div style={{ background: 'var(--accent-secondary)', padding: '12px', borderRadius: '50%' }}>
          <User size={32} color="white" />
        </div>
        <div>
          <h2 style={{ fontSize: '24px', margin: 0, color: 'white' }}>Mi Perfil</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>{user?.email}</p>
        </div>
      </header>

      <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '8px' }}>
            <Activity size={16} /> Peso Corporal (kg)
          </label>
          <input 
            type="number" 
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="Ej. 75.5"
            style={{ width: '100%', padding: '12px', background: 'var(--bg-deep)', border: '1px solid var(--border-focus)', borderRadius: '8px', color: 'white', fontSize: '16px' }}
          />
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '8px' }}>
            <Target size={16} /> Objetivo Principal
          </label>
          <select 
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            style={{ width: '100%', padding: '12px', background: 'var(--bg-deep)', border: '1px solid var(--border-focus)', borderRadius: '8px', color: 'white', fontSize: '16px' }}
          >
            <option value="Strength">Fuerza (Ganar PRs)</option>
            <option value="Hypertrophy">Hipertrofia (Masa muscular)</option>
            <option value="Endurance">Resistencia</option>
          </select>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
            El objetivo ajustará los descansos recomendados automáticamente.
          </p>
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '8px' }}>
            <User size={16} /> Nivel de Experiencia
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['Beginner', 'Intermediate', 'Advanced'].map(lvl => (
              <button 
                key={lvl}
                onClick={() => setLevel(lvl)}
                style={{ 
                  flex: 1, padding: '10px 0', borderRadius: '8px', border: '1px solid var(--border-dim)',
                  background: level === lvl ? 'var(--accent-primary)' : 'transparent',
                  color: level === lvl ? 'var(--bg-deep)' : 'var(--text-secondary)',
                  fontWeight: '600', fontSize: '12px'
                }}
              >
                {lvl === 'Beginner' ? 'Principiante' : lvl === 'Intermediate' ? 'Intermedio' : 'Avanzado'}
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="btn-primary"
          style={{ width: '100%', padding: '16px', borderRadius: '12px', marginTop: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
        >
          {isSaving ? 'Guardando...' : <><Save size={20} /> Guardar Perfil</>}
        </button>

      </div>
    </div>
  );
}
