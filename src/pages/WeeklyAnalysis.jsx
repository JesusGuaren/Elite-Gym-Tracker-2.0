import React, { useMemo } from 'react';
import { TrendingUp, Award, Calendar, AlertCircle, CheckCircle, ChevronRight, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import useStore from '../store/useStore';
import { calculateVolumeProfile, compareVolumes } from '../lib/services/VolumeService';
import { analyzeRoutine } from '../lib/services/RoutineIntelligence';

export default function WeeklyAnalysis() {
  const workouts = useStore(state => state.workouts);

  const stats = useMemo(() => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const currentWeekWorkouts = workouts.filter(w => new Date(w.workout_date) >= oneWeekAgo);
    const lastWeekWorkouts = workouts.filter(w => new Date(w.workout_date) >= twoWeeksAgo && new Date(w.workout_date) < oneWeekAgo);

    const currentExercises = currentWeekWorkouts.flatMap(w => {
      // Re-agrupar entries por ejercicio
      const exMap = {};
      w.workout_entries.forEach(e => {
        if (!exMap[e.exercise_id]) exMap[e.exercise_id] = { muscle_group: e.exercises?.muscle_group, sets: [] };
        exMap[e.exercise_id].sets.push(e);
      });
      return Object.values(exMap);
    });

    const lastExercises = lastWeekWorkouts.flatMap(w => {
      const exMap = {};
      w.workout_entries.forEach(e => {
        if (!exMap[e.exercise_id]) exMap[e.exercise_id] = { muscle_group: e.exercises?.muscle_group, sets: [] };
        exMap[e.exercise_id].sets.push(e);
      });
      return Object.values(exMap);
    });

    const currentProfile = calculateVolumeProfile(currentExercises);
    const lastProfile = calculateVolumeProfile(lastExercises);
    const comparison = compareVolumes(currentProfile, lastProfile);
    const analysis = analyzeRoutine(currentExercises);

    return {
      current: {
        sessions: currentWeekWorkouts.length,
        tonnage: Object.values(currentProfile).reduce((acc, d) => acc + d.tonnage, 0),
        sets: currentExercises.reduce((acc, ex) => acc + ex.sets.length, 0),
        profile: currentProfile
      },
      last: {
        sessions: lastWeekWorkouts.length,
        tonnage: Object.values(lastProfile).reduce((acc, d) => acc + d.tonnage, 0)
      },
      comparison,
      analysis
    };
  }, [workouts]);

  const tonnageDiffPct = stats.last.tonnage > 0 
    ? ((stats.current.tonnage - stats.last.tonnage) / stats.last.tonnage) * 100 
    : 100;

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      <header style={{ marginBottom: '24px' }}>
        <h1 className="text-gradient" style={{ margin: 0 }}>Análisis Semanal</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Comparativa de rendimiento y salud muscular.</p>
      </header>

      {/* Resumen de Alto Nivel */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div className="glass-card" style={{ padding: '20px', border: '1px solid rgba(52, 211, 153, 0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <Activity size={20} color="var(--accent-primary)" />
            <span style={{ 
              fontSize: '12px', 
              color: tonnageDiffPct >= 0 ? '#34d399' : '#f87171',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              {tonnageDiffPct >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              {Math.abs(tonnageDiffPct).toFixed(1)}%
            </span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', textShadow: '0 0 10px rgba(52, 211, 153, 0.2)' }}>{stats.current.tonnage.toLocaleString()}kg</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Tonelaje Semanal</div>
        </div>

        <div className="glass-card" style={{ padding: '20px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <Award size={20} color="var(--accent-secondary)" />
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{stats.current.sessions} sesiones</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', textShadow: '0 0 10px rgba(139, 92, 246, 0.2)' }}>{stats.current.sets}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Series Totales</div>
        </div>
      </div>

      {/* COACH VIRTUAL (INSIGHTS) */}
      <section className="glass-card" style={{ padding: '24px', marginBottom: '24px', background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05), rgba(52, 211, 153, 0.05))', border: '1px solid rgba(255,255,255,0.05)' }}>
        <h3 style={{ margin: '0 0 20px 0', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px' }}>
          <CheckCircle size={22} color="var(--accent-primary)" /> Virtual Coach Insights
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {stats.analysis.warnings.length === 0 && stats.analysis.insights.length === 0 && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'center', padding: '10px 0' }}>Entrena esta semana para generar consejos personalizados.</p>
          )}
          {stats.analysis.warnings.map((w, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px', background: 'rgba(248, 113, 113, 0.05)', borderRadius: '12px' }}>
              <AlertCircle size={18} color="#f87171" style={{ marginTop: '2px', minWidth: '18px' }} />
              <p style={{ margin: 0, fontSize: '13px', color: '#fca5a5', lineHeight: '1.4' }}>{w}</p>
            </div>
          ))}
          {stats.analysis.insights.map((ins, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px', background: 'rgba(52, 211, 153, 0.05)', borderRadius: '12px' }}>
              <TrendingUp size={18} color="#34d399" style={{ marginTop: '2px', minWidth: '18px' }} />
              <p style={{ margin: 0, fontSize: '13px', color: '#a7f3d0', lineHeight: '1.4' }}>{ins}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Desglose por Músculo */}
      <section className="glass-card" style={{ padding: '24px' }}>
        <h3 style={{ margin: '0 0 24px 0', color: 'white', fontSize: '18px' }}>Distribución Muscular</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {Object.entries(stats.current.profile).map(([muscle, data]) => {
            const comp = stats.comparison[muscle] || { tonnagePct: 0 };
            return (
              <div key={muscle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '6px' }}>
                  <div>
                    <div style={{ color: 'white', fontWeight: '500', fontSize: '14px' }}>{muscle}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{data.sets.toFixed(1)} series • {data.tonnage.toLocaleString()}kg</div>
                  </div>
                  <div style={{ fontSize: '11px', color: comp.tonnagePct >= 0 ? '#34d399' : '#f87171', fontWeight: 'bold' }}>
                    {comp.tonnagePct >= 0 ? '+' : ''}{Math.min(comp.tonnagePct, 999).toFixed(0)}% vol
                  </div>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ 
                    width: `${Math.min((data.sets / 20) * 100, 100)}%`, 
                    height: '100%', 
                    background: data.status.color,
                    boxShadow: `0 0 10px ${data.status.color}40`
                  }} />
                </div>
                <div style={{ fontSize: '10px', color: data.status.color, marginTop: '4px', textAlign: 'right' }}>
                  {data.status.label}
                </div>
              </div>
            );
          })}
          {Object.keys(stats.current.profile).length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>No hay datos suficientes esta semana.</p>
          )}
        </div>
      </section>
    </div>
  );
}
