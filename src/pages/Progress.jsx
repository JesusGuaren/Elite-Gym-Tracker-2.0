import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import { TrendingUp, Info, Activity } from 'lucide-react';
import useStore from '../store/useStore';
import { getRankByWeight } from '../lib/rankingLogic';

export default function Progress() {
  const workouts = useStore(state => state.workouts);
  const exercises = useStore(state => state.exercises);
  
  const [selectedExerciseName, setSelectedExerciseName] = useState('');
  const [metric, setMetric] = useState('maxWeight'); // 'maxWeight' | 'totalVolume'
  const [viewMode, setViewMode] = useState('exercise'); // 'exercise' | 'muscleGroups'

  // Calculate muscle group volume for radar chart
  const muscleGroupData = useMemo(() => {
    const groupMap = {};
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    workouts.forEach(w => {
      if (new Date(w.workout_date) < thirtyDaysAgo) return;
      w.workout_entries?.forEach(e => {
        if (e.exercises) {
          const group = e.exercises.muscle_group || 'Otros';
          const vol = e.weight * e.reps;
          groupMap[group] = (groupMap[group] || 0) + vol;
        }
      });
    });

    return Object.keys(groupMap).map(key => ({
      subject: key,
      A: groupMap[key],
      fullMark: Math.max(...Object.values(groupMap), 1)
    })).sort((a,b) => b.A - a.A);
  }, [workouts]);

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

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button 
          onClick={() => setViewMode('exercise')}
          style={{ 
            flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid var(--border-dim)',
            background: viewMode === 'exercise' ? 'var(--accent-primary)' : 'transparent',
            color: viewMode === 'exercise' ? 'var(--bg-deep)' : 'var(--text-secondary)',
            fontWeight: '600'
          }}
        >
          Por Ejercicio
        </button>
        <button 
          onClick={() => setViewMode('muscleGroups')}
          style={{ 
            flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid var(--border-dim)',
            background: viewMode === 'muscleGroups' ? 'var(--accent-secondary)' : 'transparent',
            color: viewMode === 'muscleGroups' ? '#fff' : 'var(--text-secondary)',
            fontWeight: '600'
          }}
        >
          Músculos (30D)
        </button>
      </div>

      {viewMode === 'muscleGroups' ? (
        <div className="card animate-fade-in" style={{ padding: '20px 10px', flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <h3 style={{ color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <Activity size={18} color="var(--accent-secondary)" /> Volumen por Músculo
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Distribución del trabajo en los últimos 30 días</p>
          </div>
          
          <div style={{ width: '100%', height: '350px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {muscleGroupData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={muscleGroupData}>
                  <PolarGrid stroke="var(--border-dim)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                  <Radar name="Volumen Total (kg)" dataKey="A" stroke="var(--accent-secondary)" fill="var(--accent-secondary)" fillOpacity={0.5} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: '8px' }} itemStyle={{ color: 'white' }} formatter={(val) => [`${val.toLocaleString()} kg`, 'Volumen']} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
               <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '60px 0' }}>
                 <p>No hay datos en los últimos 30 días.</p>
               </div>
            )}
          </div>
        </div>
      ) : activeExerciseNames.length === 0 ? (
        <div className="animate-fade-in" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px 0' }}>
          <TrendingUp size={48} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
          <p>Registra entrenamientos para ver tus gráficas de progreso.</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <select 
              value={selectedExerciseName}
              onChange={(e) => setSelectedExerciseName(e.target.value)}
              style={{ 
                flex: 1, padding: '12px', background: 'var(--bg-card)', 
                border: '1px solid var(--border-dim)', borderRadius: '12px', 
                color: 'white', fontSize: '16px' 
              }}
            >
              {activeExerciseNames.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>

            {(() => {
              const selectedExDetails = exercises.find(ex => ex.name === selectedExerciseName) || { muscle_group: 'Arms', name: selectedExerciseName };
              const allTimeMaxWeight = chartData.length > 0 ? Math.max(...chartData.map(d => d.maxWeight)) : 0;
              const currentRank = getRankByWeight(allTimeMaxWeight, selectedExDetails.muscle_group, selectedExDetails.name);
              
              if (allTimeMaxWeight > 0) {
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginLeft: '16px' }}>
                    <img src={currentRank.icon} alt={currentRank.name} style={{ width: '40px', height: '40px', filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.2))' }} title={`Rango Actual: ${currentRank.name}`} />
                    <span style={{ fontSize: '10px', color: currentRank.color, fontWeight: 'bold' }}>{currentRank.name}</span>
                  </div>
                );
              }
              return null;
            })()}
          </div>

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
