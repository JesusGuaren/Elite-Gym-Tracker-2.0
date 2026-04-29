import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import { LayoutDashboard, Calendar as CalendarIcon, Dumbbell, TrendingUp, Settings } from 'lucide-react'
import useStore from './store/useStore'
import { supabase } from './lib/supabase'

// Pages
import Dashboard from './pages/Dashboard'
import WorkoutLogger from './pages/WorkoutLogger'
import CalendarView from './pages/CalendarView'
import Progress from './pages/Progress'
import ExerciseLibrary from './pages/ExerciseLibrary'
import Login from './pages/Login'
import Profile from './pages/Profile'
import RoutineDesigner from './pages/RoutineDesigner'
import WeeklyAnalysis from './pages/WeeklyAnalysis'

import './App.css'

function App() {
  const { fetchExercises, fetchWorkouts, user, setUser, sessionChecked, setSessionChecked } = useStore()

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setSessionChecked(true)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (user) {
      fetchExercises()
      fetchWorkouts()
      useStore.getState().fetchRoutines()
      useStore.getState().fetchUserProfile()
    }
  }, [user])

  if (!sessionChecked) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-deep)', color: 'var(--accent-primary)', fontSize: '20px', fontWeight: 'bold' }} className="animate-pulse">Cargando Elite Tracker...</div>
  }

  if (!user) {
    return <Login />
  }

  return (
    <Router>
      <div className="app-container animate-fade-in">
        
        <main style={{ padding: '0 20px 100px', flexGrow: 1, overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/workout" element={<WorkoutLogger />} />
            <Route path="/calendar" element={<CalendarView />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/exercises" element={<ExerciseLibrary />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/design" element={<RoutineDesigner />} />
            <Route path="/analysis" element={<WeeklyAnalysis />} />
          </Routes>
        </main>

        <nav className="bottom-nav">
          <NavLink to="/" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`} end>
            <LayoutDashboard size={24} />
            <span>Resumen</span>
          </NavLink>
          <NavLink to="/workout" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <Dumbbell size={24} />
            <span>Entrenar</span>
          </NavLink>
          <NavLink to="/calendar" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <CalendarIcon size={24} />
            <span>Calendario</span>
          </NavLink>
          <NavLink to="/analysis" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <TrendingUp size={24} />
            <span>Análisis</span>
          </NavLink>
        </nav>
      </div>
    </Router>
  )
}

export default App
