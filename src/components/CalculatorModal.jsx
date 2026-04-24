import React, { useState } from 'react';
import { X, Calculator as CalcIcon, Percent } from 'lucide-react';

export default function CalculatorModal({ onClose }) {
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');

  // Epley Formula
  const calculate1RM = (w, r) => {
    if (!w || !r || r === 0) return 0;
    return Math.round(w * (1 + (r / 30)));
  };

  const rm = calculate1RM(parseFloat(weight), parseInt(reps));

  const percentages = [
    { p: 100, reps: 1 },
    { p: 95, reps: 2 },
    { p: 90, reps: 4 },
    { p: 85, reps: 6 },
    { p: 80, reps: 8 },
    { p: 75, reps: 10 },
    { p: 70, reps: 12 },
    { p: 65, reps: 16 },
    { p: 60, reps: 20 },
  ];

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '24px', background: 'var(--bg-deep)', border: '1px solid var(--accent-secondary)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CalcIcon color="var(--accent-secondary)" />
            <h2 style={{ fontSize: '20px' }}>Calculadora 1RM</h2>
          </div>
          <button onClick={onClose} className="btn-icon" style={{ background: 'transparent', border: 'none' }}><X /></button>
        </div>

        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>PESO (KG)</label>
            <input 
              type="number" 
              value={weight} 
              onChange={(e) => setWeight(e.target.value)}
              placeholder="Ej: 100"
              style={{ width: '100%', padding: '16px', background: 'var(--bg-card)', border: '1px solid var(--border-focus)', borderRadius: '12px', color: 'white', fontSize: '18px', textAlign: 'center' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>REPETICIONES</label>
            <input 
              type="number" 
              value={reps} 
              onChange={(e) => setReps(e.target.value)}
              placeholder="Ej: 5"
              style={{ width: '100%', padding: '16px', background: 'var(--bg-card)', border: '1px solid var(--border-focus)', borderRadius: '12px', color: 'white', fontSize: '18px', textAlign: 'center' }}
            />
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '32px', padding: '24px', background: 'linear-gradient(135deg, rgba(8, 145, 178, 0.2), rgba(139, 92, 246, 0.1))', borderRadius: '16px', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '8px' }}>TU REP MÁXIMA (1RM) ES</p>
          <div style={{ fontSize: '48px', fontWeight: '900', color: 'white', textShadow: '0 0 20px var(--accent-glow)' }}>
            {rm > 0 ? rm : '--'}<span style={{ fontSize: '20px', color: 'var(--text-secondary)', fontWeight: 'normal' }}> kg</span>
          </div>
        </div>

        {rm > 0 && (
          <div className="animate-fade-in" style={{ padding: '0 8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--text-secondary)', fontSize: '12px', letterSpacing: '1px' }}>
              <Percent size={14} /> DESGLOSE DE PORCENTAJES
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto', paddingRight: '8px' }}>
              {percentages.map(pct => (
                <div key={pct.p} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--bg-card)', borderRadius: '8px', borderLeft: pct.p === 100 ? '3px solid var(--accent-primary)' : '3px solid var(--accent-secondary)' }}>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <span style={{ fontWeight: 'bold' }}>{pct.p}%</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>~{pct.reps} {pct.reps === 1 ? 'rep' : 'reps'}</span>
                  </div>
                  <span style={{ fontWeight: 'bold', color: 'white' }}>{Math.round(rm * (pct.p / 100))} kg</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
