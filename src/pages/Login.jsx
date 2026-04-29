import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Dumbbell, Mail, Lock, AlertCircle, Sparkles } from 'lucide-react';
import { App as CapacitorApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Escuchar el retorno del navegador para el login de Google / Correo
    const listener = CapacitorApp.addListener('appUrlOpen', async (data) => {
      if (data.url.includes('gymtracker://login-callback')) {
        try {
          await Browser.close(); // Cerrar el navegador superpuesto
        } catch (e) {
          console.log("No browser to close", e);
        }
        
        const urlObj = new URL(data.url);
        if (urlObj.hash) {
          // Extraer access_token y refresh_token manualmente del hash
          const hashParams = new URLSearchParams(urlObj.hash.substring(1));
          const access_token = hashParams.get('access_token');
          const refresh_token = hashParams.get('refresh_token');
          
          if (access_token && refresh_token) {
            const { error } = await supabase.auth.setSession({
              access_token,
              refresh_token
            });
            if (error) {
              console.error("Error seteando sesión:", error);
            }
          }
        }
      }
    });
    return () => {
      listener.then(l => l.remove());
    };
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ 
          email, 
          password,
          options: { emailRedirectTo: 'gymtracker://login-callback' }
        });
        if (error) throw error;
        else setError('¡Revisa tu correo para confirmar tu cuenta! Si estás en tu celular, haz clic en el botón del correo y volverás automáticamente a la app.');
      }
    } catch (err) {
      setError(err.message || 'Ha ocurrido un error durante la autenticación.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'gymtracker://login-callback',
          skipBrowserRedirect: true, // EVITA QUE SE SALGA DE LA APP
          queryParams: {
            prompt: 'select_account' // OBLIGA A GOOGLE A PREGUNTAR QUÉ CUENTA USAR
          }
        }
      });
      if (error) throw error;
      
      if (data?.url) {
        await Browser.open({ url: data.url });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="animate-fade-in" style={{ 
      minHeight: '100vh', display: 'flex', flexDirection: 'column', 
      alignItems: 'center', justifyContent: 'center', padding: '20px',
      background: 'var(--bg-deep)' 
    }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{ 
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
          width: '80px', height: '80px', borderRadius: '24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px', boxShadow: '0 0 30px rgba(139, 92, 246, 0.4)'
        }}>
          <Dumbbell size={40} color="white" />
        </div>
        <h1 className="text-gradient" style={{ fontSize: '36px', marginBottom: '8px' }}>Elite Tracker</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Supera tus propios límites.</p>
      </div>

      <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '32px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '24px', textAlign: 'center' }}>
          {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
        </h2>

        {error && (
          <div style={{ 
            background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)',
            padding: '12px', borderRadius: '8px', color: '#ef4444', fontSize: '14px',
            display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px'
          }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ position: 'relative' }}>
            <Mail size={18} style={{ position: 'absolute', top: '14px', left: '16px', color: 'var(--text-secondary)' }} />
            <input 
              type="email" 
              placeholder="Correo electrónico" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{ 
                width: '100%', padding: '14px 14px 14px 44px',
                background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-dim)',
                borderRadius: '12px', color: 'white'
              }} 
            />
          </div>
          
          <div style={{ position: 'relative' }}>
            <Lock size={18} style={{ position: 'absolute', top: '14px', left: '16px', color: 'var(--text-secondary)' }} />
            <input 
              type="password" 
              placeholder="Contraseña" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              style={{ 
                width: '100%', padding: '14px 14px 14px 44px',
                background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-dim)',
                borderRadius: '12px', color: 'white'
              }} 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary" 
            style={{ width: '100%', height: '50px', marginTop: '8px' }}
          >
            {loading ? 'Cargando...' : (isLogin ? 'Entrar' : 'Registrarse')}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', margin: '24px 0', color: 'var(--text-secondary)' }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-dim)' }} />
          <span style={{ padding: '0 12px', fontSize: '14px' }}>O</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-dim)' }} />
        </div>

        <button 
          onClick={handleGoogleLogin}
          style={{ 
            width: '100%', padding: '14px', background: 'white', color: '#111',
            border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px'
          }}
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" style={{ width: '20px' }} />
          Continuar con Google
        </button>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {isLogin ? 'Regístrate' : 'Inicia Sesión'}
          </button>
        </p>
      </div>
    </div>
  );
}
