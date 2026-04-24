import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Info } from 'lucide-react';
import useStore from '../store/useStore';

export default function Progress() {
  const workouts = useStore(state => state.workouts);
  
  const [selectedExerciseName, setSelectedExerciseName] = useState('');
  const [metric, setMetric] = useState('maxWeight'); // 'maxWeight' | 'totalVolume'

  // Extract unique exercise names that have been logged at least once
  const activeExerciseNames = useMemo(() => {
    const names = new Set();
    workouts.forEach(w => w.workout_entries.forEach(e => {
      if (e.exercises && e.exercises.name) names.add(e.exercises.name);
    }));
    return Array.from(names).sort();
  }, [workouts]);

  // Initialize selected exercise
  if (!selectedExerciseName && activeExerciseNames.length > 0) {
    setSelectedExerciseName(activeExerciseNames[0]);
  }

  // Compute chart data grouped by NAME (solves issue with old/new UUIDs)
  const chartData = useMemo(() => {
    if (!selectedExerciseName) return [];
    
    // Group entries by date
    const dataMap = {};
    
    workouts.forEach(w => {
      // Filter entries matching the selected exercise NAME
      const entriesForEx = w.workout_entries.filter(e => e.exercises && e.exercises.name === selectedExerciseName);
      if (entriesForEx.length === 0) return;

      const dateStr = new Date(w.workout_date).toLocaleDateString();
      
      let maxWeight = 0;
      let totalVolume = 0;

      entriesForEx.forEach(entry => {
        if (entry.weight > maxWeight) maxWeight = entry.weight;
        totalVolume += (entry.weight * entry.reps);
      });

      // If multiple workouts on same day, just take the max
      if (!dataMap[dateStr]) {
        dataMap[dateStr] = { date: dateStr, maxWeight, totalVolume, rawDate: new Date(w.workout_date) };
      } else {
        dataMap[dateStr].maxWeight = Math.max(dataMap[dateStr].maxWeight, maxWeight);
        dataMap[dateStr].totalVolume += totalVolume;
      }
    });

    // Sort by date chronological
    return Object.values(dataMap).sort((a, b) => a.rawDate - b.rawDate);
  }, [workouts, selectedExerciseName]);

  return (
    <div style={{ paddingTop: '20px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <header style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>Progresión</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Analiza tu evolución a lo largo del tiempo.</p>
      </header>

      {activeExerciseNames.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px 0' }}>
          <TrendingUp size={48} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
          <p>Registra entrenamientos para ver tus gráficas de progreso.</p>
        </div>
      ) : (
        <>
          <select 
            value={selectedExerciseName}
            onChange={(e) => setSelectedExerciseName(e.target.value)}
            style={{ 
              width: '100%', padding: '12px', background: 'var(--bg-card)', 
              border: '1px solid var(--border-dim)', borderRadius: '12px', 
              color: 'white', marginBottom: '16px', fontSize: '16px' 
            }}
          >
            {activeExerciseNames.map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
            <button 
              onClick={() => setMetric('maxWeight')}
              style={{ 
                flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid var(--border-dim)',
                background: metric === 'maxWeight' ? 'var(--accent-primary)' : 'transparent',
                color: metric === 'maxWeight' ? 'var(--bg-deep)' : 'var(--text-secondary)',
                fontWeight: '600'
              }}
            >
              Peso Máximo
            </button>
            <button 
              onClick={() => setMetric('totalVolume')}
              style={{ 
                flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid var(--border-dim)',
                background: metric === 'totalVolume' ? 'var(--accent-secondary)' : 'transparent',
                color: metric === 'totalVolume' ? '#fff' : 'var(--text-secondary)',
                fontWeight: '600'
              }}
            >
              Volumen Total
            </button>
          </div>

          <div className="card" style={{ padding: '20px 10px 10px 0', flexGrow: 1, minHeight: '300px', position: 'relative' }}>
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%" minHeight={300}>
                <LineChart data={chartData}>
                  <XAxis 
                    dataKey="date" 
                    stroke="var(--text-secondary)" 
                    fontSize={12} 
                    tickMargin={10}
                    tickFormatter={(val) => val.substring(0, 5)} // Cortar fecha para que quepa (ej: 16/04)
                  />
                  <YAxis 
                    stroke="var(--text-secondary)" 
                    fontSize={12} 
                    width={40}
                  />
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: '8px' }}
                    itemStyle={{ color: 'white' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey={metric} 
                    stroke={metric === 'maxWeight' ? 'var(--accent-primary)' : 'var(--accent-secondary)'} 
                    strokeWidth={3} 
                    dot={{ fill: 'var(--bg-deep)', strokeWidth: 2, r: 4 }} 
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : chartData.length === 1 ? (
               <div className="animate-fade-in" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '300px' }}>
                 <p style={{ fontWeight: '600', color: 'white', marginBottom: '8px' }}>Punto de partida registrado.</p>
                 <p style={{ fontSize: '14px' }}>Entrena este ejercicio un día más para ver tu línea curva conectarse y medir tu progresión real.</p>
               </div>
            ) : (
               <div style={{ color: 'var(--text-secondary)', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '300px' }}>
                 <Info size={16} /> No hay datos de este ejercicio.
               </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
