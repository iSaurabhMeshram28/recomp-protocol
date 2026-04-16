import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { supabase } from './supabase';
import { C, F } from './src/theme';
import { setupStorage, PROFILE_KEY } from './src/storage';
import { GLOBAL_RESET } from './src/AuthScreen';
import ErrorBoundary from './src/components/ErrorBoundary';
import AuthScreen from './src/AuthScreen';
import Onboarding from './src/Onboarding';
import App from './src/App';

function Root() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let mounted = true;
    const init = async (s) => {
      setupStorage(s.user.id);
      try {
        const r = await window.storage.get(PROFILE_KEY);
        if (mounted && r?.value) setProfile(JSON.parse(r.value));
      } catch (e) {
        console.error('[Root] Failed to load profile:', e);
      }
      if (mounted) { setSession(s); setLoading(false); }
    };
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (s) init(s); else if (mounted) setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'SIGNED_OUT') { setSession(null); setProfile(null); }
      else if (event === 'SIGNED_IN' && s && !session) init(s);
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const logout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  };

  const splash = (msg) => (
    <div style={{ fontFamily: F, background: C.bg, color: C.text, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <style>{GLOBAL_RESET}</style>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 28, fontWeight: 800, color: C.accent }}>RECOMP</div>
        <div style={{ fontSize: 11, color: C.textDim, marginTop: 4 }}>{msg}</div>
      </div>
    </div>
  );

  if (loading) return splash('Loading...');
  if (!session) return <AuthScreen />;

  if (!profile) {
    return <Onboarding onComplete={async (p) => {
      await window.storage.set(PROFILE_KEY, JSON.stringify(p));
      setProfile(p);
    }} onLogout={logout} />;
  }

  return (
    <>
      <style>{GLOBAL_RESET}</style>
      <div style={{ position: 'fixed', bottom: 58, right: 10, zIndex: 100, display: 'flex', gap: 6 }}>
        <button onClick={logout} title="Sign out"
          style={{ background: C.surface, border: `1px solid ${C.border}`, color: C.textDim, padding: '5px 10px', borderRadius: 6, fontSize: 8, fontWeight: 700, fontFamily: F, cursor: 'pointer', letterSpacing: 0.4 }}>
          LOGOUT
        </button>
      </div>
      <App profile={profile} setProfile={setProfile} />
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <Root />
  </ErrorBoundary>
);
