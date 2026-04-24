import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import { LayoutDashboard, Calendar as CalendarIcon, Dumbbell, TrendingUp, Settings } from 'lucide-react'
import useStore from './store/useStore'

// Pages
import Dashboard from './pages/Dashboard'
import WorkoutLogger from './pages/WorkoutLogger'
import CalendarView from './pages/CalendarView'
import Progress from './pages/Progress'
import ExerciseLibrary from './pages/ExerciseLibrary'

import './App.css'

function App() {
  const { fetchExercises, fetchWorkouts } = useStore()

  useEffect(() => {
    fetchExercises()
    fetchWorkouts()
  }, [])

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
          <NavLink to="/progress" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <TrendingUp size={24} />
            <span>Progreso</span>
          </NavLink>
        </nav>
      </div>
    </Router>
  )
}

export default App
