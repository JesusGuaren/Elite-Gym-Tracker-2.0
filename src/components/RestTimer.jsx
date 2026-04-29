import React, { useState, useEffect } from 'react';
import { Play, Pause, X, Clock } from 'lucide-react';

export default function RestTimer({ initialSeconds = 90, onClose }) {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Play a sound or vibrate if possible
      if (typeof window !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 500]);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const addTime = (secs) => {
    setTimeLeft(t => Math.max(0, t + secs));
    if (!isActive && timeLeft + secs > 0) setIsActive(true);
  };

  return (
    <div className="animate-fade-in" style={{
      position: 'fixed', bottom: '90px', right: '20px', 
      background: 'rgba(9, 9, 11, 0.95)', border: '1px solid var(--accent-primary)',
      borderRadius: '16px', padding: '16px', zIndex: 100,
      boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 15px rgba(52, 211, 153, 0.2)',
      backdropFilter: 'blur(10px)',
      display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '200px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-primary)' }}>
          <Clock size={16} className={isActive ? "animate-pulse" : ""} />
          <span style={{ fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase' }}>Descanso</span>
        </div>
        <button onClick={onClose} style={{ color: 'var(--text-secondary)', background: 'none', border: 'none', cursor: 'pointer' }}>
          <X size={18} />
        </button>
      </div>

      <div style={{ 
        textAlign: 'center', fontSize: '42px', fontWeight: '900', 
        color: timeLeft === 0 ? 'var(--accent-secondary)' : 'white', 
        fontFamily: 'monospace', textShadow: timeLeft === 0 ? '0 0 10px rgba(139, 92, 246, 0.5)' : 'none' 
      }}>
        {formatTime(timeLeft)}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
        <button onClick={() => addTime(-15)} style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border-dim)', color: 'white', borderRadius: '8px', padding: '8px 0', fontSize: '13px', cursor: 'pointer' }}>
          -15s
        </button>
        
        <button 
          onClick={() => setIsActive(!isActive)}
          style={{ 
            background: timeLeft === 0 ? 'var(--accent-secondary)' : 'var(--accent-primary)', 
            border: 'none', color: 'var(--bg-deep)', borderRadius: '50%', 
            width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flexShrink: 0
          }}
        >
          {isActive ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
        </button>

        <button onClick={() => addTime(30)} style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border-dim)', color: 'white', borderRadius: '8px', padding: '8px 0', fontSize: '13px', cursor: 'pointer' }}>
          +30s
        </button>
      </div>
    </div>
  );
}
