import { useState } from 'react';
import { C, F } from './theme';
import { supabase } from '../supabase';

const GLOBAL_RESET = `*{box-sizing:border-box;margin:0;padding:0}html,body{background:${C.bg};overflow-x:hidden}`;

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  background: C.surfaceHi,
  border: `1px solid ${C.borderHi}`,
  borderRadius: 8,
  color: C.text,
  fontSize: 14,
  fontFamily: F,
  outline: 'none',
  boxSizing: 'border-box',
  marginBottom: 8,
};

const btnStyle = {
  width: '100%',
  padding: 13,
  background: C.accent,
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 700,
  fontFamily: F,
  cursor: 'pointer',
  letterSpacing: 0.5,
  textTransform: 'uppercase',
  marginTop: 4,
};

export { inputStyle, btnStyle, GLOBAL_RESET };

export default function AuthScreen({ onSuccess: _onSuccess }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Email and password are required'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setSubmitting(true);
    try {
      const { error: authError } =
        mode === 'signup'
          ? await supabase.auth.signUp({ email, password })
          : await supabase.auth.signInWithPassword({ email, password });

      if (authError) {
        setError(authError.message);
      } else if (mode === 'signup') {
        setError('');
        setShowBanner(true);
        setTimeout(() => setShowBanner(false), 4000);
      }
    } catch (err) {
      console.error('[Auth] Authentication error:', err);
      setError('Something went wrong. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div
      style={{
        fontFamily: F,
        background: C.bg,
        color: C.text,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <style>{GLOBAL_RESET}</style>
      <div style={{ maxWidth: 380, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              background: `linear-gradient(135deg, ${C.text}, ${C.accent})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            RECOMP PROTOCOL
          </div>
          <div style={{ fontSize: 10, color: C.textDim, marginTop: 6 }}>
            {mode === 'login' ? 'Sign in to continue' : 'Create your account'}
          </div>
        </div>

        {showBanner && (
          <div
            style={{
              background: C.green,
              color: '#fff',
              textAlign: 'center',
              padding: '10px 14px',
              borderRadius: 8,
              fontSize: 11,
              fontWeight: 700,
              fontFamily: F,
              marginBottom: 16,
            }}
          >
            Check your email to confirm your account
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            background: C.surface,
            borderRadius: 12,
            padding: 24,
            border: `1px solid ${C.border}`,
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: C.textDim,
              textTransform: 'uppercase',
              letterSpacing: 1.2,
              marginBottom: 16,
            }}
          >
            {mode === 'login' ? 'Login' : 'Sign Up'}
          </div>

          <input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="Email"
            autoComplete="email"
            style={inputStyle}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            placeholder="Password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            style={inputStyle}
          />

          {error && (
            <div style={{ fontSize: 10, color: C.red, marginBottom: 8 }}>{error}</div>
          )}

          <button type="submit" disabled={submitting} style={{ ...btnStyle, opacity: submitting ? 0.5 : 1 }}>
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: 11, color: C.textDim }}>
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
              style={{
                background: 'none',
                border: 'none',
                color: C.accent,
                fontWeight: 700,
                fontFamily: F,
                fontSize: 11,
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              {mode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
