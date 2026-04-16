import { useState, useEffect, useCallback, useMemo } from "react";
import { C, CSS } from "./theme";
import { SK, DEFAULT_TEMPLATES, DEFAULT_MEALS, buildMilestones, uid, fmt } from "./constants";
import { AppContext } from "./AppContext";
import TrainTab from "./tabs/TrainTab";
import LogTab from "./tabs/LogTab";
import ProgressTab from "./tabs/ProgressTab";
import ProgramTab from "./tabs/ProgramTab";
import HistoryTab from "./tabs/HistoryTab";
import { PROFILE_KEY } from "./storage";

export default function App({ profile, setProfile }) {
  const [tab, setTab] = useState("train");
  const [entries, setEntries] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState(null);
  const [expandedDay, setExpandedDay] = useState(null);

  // Customizable data
  const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);
  const [meals, setMeals] = useState(DEFAULT_MEALS);

  // Program editing state
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [editingMeal, setEditingMeal] = useState(null);
  const [addingTemplate, setAddingTemplate] = useState(false);
  const [addingExercise, setAddingExercise] = useState(null);
  const [addingMeal, setAddingMeal] = useState(false);

  // Workout tracker state
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [workoutSets, setWorkoutSets] = useState({});
  const [currentExIdx, setCurrentExIdx] = useState(0);
  const [newPRs, setNewPRs] = useState([]);
  const [cancelConfirm, setCancelConfirm] = useState(false);

  // Daily log form
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({ date: today, weight: "", calories: "", protein: "", carbs: "", fats: "", steps: "", sleep: "", energy: "7", water: "", notes: "" });

  const show = useCallback((msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 2500) }, []);

  // Load
  useEffect(() => {
    (async () => {
      try { const r = await window.storage.get(SK.entries); if (r?.value) setEntries(JSON.parse(r.value)) } catch (e) { console.error('[App] Failed to load entries:', e) }
      try { const r = await window.storage.get(SK.sessions); if (r?.value) setSessions(JSON.parse(r.value)) } catch (e) { console.error('[App] Failed to load sessions:', e) }
      try { const r = await window.storage.get(SK.templates); if (r?.value) setTemplates(JSON.parse(r.value)) } catch (e) { console.error('[App] Failed to load templates:', e) }
      try { const r = await window.storage.get(SK.meals); if (r?.value) setMeals(JSON.parse(r.value)) } catch (e) { console.error('[App] Failed to load meals:', e) }
      setLoaded(true);
    })()
  }, []);

  const saveEntries = useCallback(async d => { try { await window.storage.set(SK.entries, JSON.stringify(d)) } catch (e) { console.error('[App] Failed to save entries:', e); show('Failed to sync entries', 'error') } }, [show]);
  const saveSessions = useCallback(async d => { try { await window.storage.set(SK.sessions, JSON.stringify(d)) } catch (e) { console.error('[App] Failed to save sessions:', e); show('Failed to sync sessions', 'error') } }, [show]);
  const saveTemplates = useCallback(async d => { try { await window.storage.set(SK.templates, JSON.stringify(d)) } catch (e) { console.error('[App] Failed to save templates:', e); show('Failed to sync templates', 'error') } }, [show]);
  const saveMeals = useCallback(async d => { try { await window.storage.set(SK.meals, JSON.stringify(d)) } catch (e) { console.error('[App] Failed to save meals:', e); show('Failed to sync meals', 'error') } }, [show]);
  const saveProfile = useCallback(async p => { setProfile(p); try { await window.storage.set(PROFILE_KEY, JSON.stringify(p)) } catch (e) { console.error('[App] Failed to save profile:', e); show('Failed to sync profile', 'error') } }, [setProfile, show]);
  const uf = useCallback((k, v) => setForm(p => ({ ...p, [k]: v })), []);

  // Submit daily log
  const submitLog = useCallback(async () => {
    if (!form.date || !form.weight) { show("Date & weight required!", "error"); return }
    const entry = { id: uid(), date: form.date, weight: parseFloat(form.weight) || null, calories: parseInt(form.calories) || null, protein: parseInt(form.protein) || null, carbs: parseInt(form.carbs) || null, fats: parseInt(form.fats) || null, steps: parseInt(form.steps) || null, sleep: parseFloat(form.sleep) || null, energy: parseInt(form.energy) || null, water: parseFloat(form.water) || null, notes: form.notes };
    let u = [...entries]; const idx = u.findIndex(e => e.date === entry.date);
    if (idx >= 0) u[idx] = { ...u[idx], ...entry }; else u.push(entry);
    u.sort((a, b) => a.date.localeCompare(b.date)); setEntries(u); await saveEntries(u);
    setForm({ date: today, weight: "", calories: "", protein: "", carbs: "", fats: "", steps: "", sleep: "", energy: "7", water: "", notes: "" }); show("Logged!");
  }, [form, entries, today, saveEntries, show]);

  // ── WORKOUT TRACKER LOGIC ──
  const startWorkout = useCallback((tplId) => {
    const tpl = templates.find(t => t.id === tplId); if (!tpl) return;
    const sets = {};
    // Check if there's already a session today for this template
    const todaySession = [...sessions].reverse().find(s => s.templateId === tplId && s.date === today);
    if (todaySession) {
      // Resume: load existing session data with sets pre-marked done
      tpl.exercises.forEach(ex => {
        const savedEx = todaySession.exercises?.find(e => e.id === ex.id);
        sets[ex.id] = Array.from({ length: ex.sets }, (_, i) => ({
          weight: savedEx?.sets?.[i]?.weight || "",
          reps: savedEx?.sets?.[i]?.reps || "",
          done: !!(savedEx?.sets?.[i]),
        }));
      });
      setEditingSessionId(todaySession.id);
    } else {
      // New: pre-fill from last session of same type
      const lastSession = [...sessions].reverse().find(s => s.templateId === tplId);
      tpl.exercises.forEach(ex => {
        const lastEx = lastSession?.exercises?.find(e => e.id === ex.id);
        sets[ex.id] = Array.from({ length: ex.sets }, (_, i) => ({
          weight: lastEx?.sets?.[i]?.weight || "",
          reps: lastEx?.sets?.[i]?.reps || "",
          done: false,
        }));
      });
      setEditingSessionId(null);
    }
    setWorkoutSets(sets); setActiveWorkout(tplId); setCurrentExIdx(0); setNewPRs([]); setCancelConfirm(false);
  }, [templates, sessions, today]);

  const finishWorkout = useCallback(async () => {
    const tpl = templates.find(t => t.id === activeWorkout); if (!tpl) return;
    const totalSets = tpl.exercises.reduce((a, ex) => a + (ex.sets || 0), 0);
    const sessionData = {
      date: today, templateId: activeWorkout, templateName: tpl.name,
      exercises: tpl.exercises.map(ex => ({ id: ex.id, name: ex.name, sets: (workoutSets[ex.id] || []).filter(s => s.done).map(s => ({ weight: parseFloat(s.weight) || 0, reps: parseInt(s.reps) || 0 })) })),
      totalSets,
      completedAt: new Date().toISOString(),
    };
    let u;
    if (editingSessionId) {
      // Update existing session
      u = sessions.map(s => s.id === editingSessionId ? { ...s, ...sessionData } : s);
    } else {
      // New session
      u = [...sessions, { id: uid(), ...sessionData }];
    }
    setSessions(u); await saveSessions(u);
    setActiveWorkout(null); setWorkoutSets({}); setNewPRs([]); setEditingSessionId(null); show(editingSessionId ? "Workout updated!" : "Workout saved!");
  }, [templates, activeWorkout, workoutSets, sessions, editingSessionId, today, saveSessions, show]);

  const cancelWorkout = useCallback(async () => {
    if (editingSessionId) {
      const u = sessions.filter(s => s.id !== editingSessionId);
      setSessions(u); await saveSessions(u);
    }
    setActiveWorkout(null); setWorkoutSets({}); setNewPRs([]); setEditingSessionId(null); setCancelConfirm(false);
  }, [editingSessionId, sessions, saveSessions]);

  // ── PR CALCULATION ──
  const getPR = useCallback((exId) => {
    let best = null;
    sessions.forEach(s => { s.exercises?.forEach(ex => { if (ex.id === exId) { ex.sets?.forEach(set => { if (set.weight && (!best || set.weight > best.weight)) best = { weight: set.weight, reps: set.reps, date: s.date } }) } }) });
    return best;
  }, [sessions]);
  const getAllPRs = useCallback(() => {
    const allExIds = new Set();
    const exNames = {};
    templates.forEach(t => t.exercises.forEach(ex => { allExIds.add(ex.id); exNames[ex.id] = ex.name }));
    return [...allExIds].map(id => ({ id, name: exNames[id], pr: getPR(id) })).filter(p => p.pr);
  }, [templates, getPR]);

  // ── STREAK CALCULATION ──
  const getStreak = useCallback(() => {
    const allDates = new Set();
    entries.forEach(e => allDates.add(e.date));
    sessions.forEach(s => allDates.add(s.date));
    if (allDates.size === 0) return { current: 0, best: 0, thisWeek: 0, heatmap: [] };
    let streak = 0, best = 0, d = new Date(); d.setHours(0, 0, 0, 0);
    while (true) {
      const ds = d.toISOString().split("T")[0];
      if (allDates.has(ds)) { streak++; d.setDate(d.getDate() - 1) } else break;
    }
    const sorted = [...allDates].sort(); let cur = 1; best = 1;
    for (let i = 1; i < sorted.length; i++) {
      const prev = new Date(sorted[i - 1] + "T00:00:00"), curr = new Date(sorted[i] + "T00:00:00");
      const diff = (curr.getTime() - prev.getTime()) / 86400000;
      if (diff === 1) { cur++; best = Math.max(best, cur) } else cur = 1;
    }
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    const thisWeek = sessions.filter(s => new Date(s.date) >= weekAgo).length;
    const heatmap = []; const hd = new Date();
    for (let i = 364; i >= 0; i--) {
      const dd = new Date(hd); dd.setDate(dd.getDate() - i); const ds = dd.toISOString().split("T")[0];
      const daySessions = sessions.filter(s => s.date === ds);
      const hasEntry = entries.some(e => e.date === ds);
      let pct = 0;
      if (daySessions.length > 0) {
        let totalSets = 0, doneSets = 0;
        daySessions.forEach(s => {
          const completed = s.exercises?.reduce((a, ex) => a + (ex.sets?.filter(st => st.weight > 0 || st.reps > 0).length || 0), 0) || 0;
          doneSets += completed;
          totalSets += s.totalSets || completed; // fallback for old sessions without totalSets
        });
        pct = totalSets > 0 ? doneSets / totalSets : 1;
      }
      heatmap.push({ date: ds, status: daySessions.length > 0 ? "trained" : hasEntry ? "logged" : "none", pct });
    }
    return { current: streak, best: Math.max(best, streak), thisWeek, heatmap };
  }, [entries, sessions]);

  const curr = entries.length ? entries[entries.length - 1].weight || profile.startWeight : profile.startWeight;
  const MILESTONES = useMemo(() => buildMilestones(profile.startWeight, profile.targetWeight), [profile.startWeight, profile.targetWeight]);
  const streak = useMemo(() => getStreak(), [getStreak]);
  const prs = useMemo(() => getAllPRs(), [getAllPRs]);
  const gd = useMemo(() => entries.map(e => ({ ...e, label: fmt(e.date) })), [entries]);

  const tabItems = [
    { id: "train", label: "Train" }, { id: "log", label: "Log" }, { id: "progress", label: "Progress" },
    { id: "program", label: "Program" }, { id: "history", label: "History" },
  ];

  const ctx = useMemo(() => ({
    // Data
    entries, sessions, templates, meals, profile, today, streak, prs, gd, curr, MILESTONES,
    // Setters
    setEntries, setSessions, setTemplates, setMeals,
    // Persistence
    saveEntries, saveSessions, saveTemplates, saveMeals, saveProfile,
    // Workout state
    activeWorkout, setActiveWorkout, workoutSets, setWorkoutSets,
    currentExIdx, setCurrentExIdx, newPRs, setNewPRs,
    cancelConfirm, setCancelConfirm, editingSessionId,
    // Workout actions
    startWorkout, finishWorkout, cancelWorkout, getPR,
    // Log form
    form, uf, submitLog,
    // Program editing
    expandedDay, setExpandedDay,
    editingTemplate, setEditingTemplate, editingMeal, setEditingMeal,
    addingTemplate, setAddingTemplate, addingExercise, setAddingExercise,
    addingMeal, setAddingMeal,
    // UI
    show, setTab,
  }), [entries, sessions, templates, meals, profile, today, streak, prs, gd, curr, MILESTONES,
    saveEntries, saveSessions, saveTemplates, saveMeals, saveProfile,
    activeWorkout, workoutSets, currentExIdx, newPRs, cancelConfirm, editingSessionId,
    startWorkout, finishWorkout, cancelWorkout, getPR,
    form, expandedDay, editingTemplate, editingMeal, addingTemplate, addingExercise, addingMeal, show, submitLog, uf]);

  if (!loaded) return (<div className="rc-app" style={{ alignItems: "center", justifyContent: "center", minHeight: "100vh" }}><style>{CSS}</style><div style={{ textAlign: "center" }}><div style={{ fontSize: 28, fontWeight: 800, color: C.accent }}>RECOMP</div><div style={{ fontSize: 11, color: C.textDim, marginTop: 4 }}>Loading...</div></div></div>);

  return (
    <AppContext.Provider value={ctx}>
    <div className="rc-app">
      <style>{CSS}</style>
      {toast && <div role="alert" aria-live="assertive" style={{ position: "fixed", top: 14, left: "50%", transform: "translateX(-50%)", zIndex: 100, padding: "9px 22px", borderRadius: 8, fontSize: 11, fontWeight: 700, fontFamily: "'IBM Plex Mono',monospace", background: toast.type === "error" ? C.red : C.green, color: "#fff", animation: "fadeIn .2s ease", boxShadow: "0 8px 30px rgba(0,0,0,.4)" }}>{toast.msg}</div>}
      <nav className="rc-sidebar" aria-label="Main navigation">
        <div className="rc-sb-brand">
          <div style={{ fontSize: 15, fontWeight: 800, color: C.accent }}>RECOMP</div>
          <div style={{ fontSize: 9, color: C.textDim, marginTop: 3 }}>{curr}kg {"\u2192"} {profile.targetWeight}kg</div>
          <div style={{ fontSize: 9, color: C.textDim }}>{streak.current} day streak</div>
        </div>
        {tabItems.map(t => <button key={t.id} className={tab === t.id ? "active" : ""} aria-current={tab === t.id ? "page" : undefined} onClick={() => setTab(t.id)}>{t.label}</button>)}
        <div style={{ marginTop: "auto", padding: "14px 18px", borderTop: `1px solid ${C.border}`, fontSize: 8, color: C.textDim, lineHeight: 1.6 }}>PPL Split · 6 days<br />{profile.calories} cal · {profile.protein}g prot<br />{sessions.length} sessions logged</div>
      </nav>
      <div className="rc-body">
        <div className="rc-header">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: -.5, background: `linear-gradient(135deg,${C.text},${C.accent})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>RECOMP PROTOCOL</div>
              <div style={{ fontSize: 9, color: C.textDim, marginTop: 2 }}>{curr}kg {"\u2192"} {profile.targetWeight}kg · {streak.current} day streak · {sessions.length} sessions</div>
            </div>
          </div>
        </div>
        <main className="rc-page" role="main">
          {activeWorkout && tab !== "train" && (() => {
            const tpl = templates.find(t => t.id === activeWorkout);
            return <div role="button" tabIndex={0} aria-label={`Resume workout: ${tpl?.name || 'Unknown'}`} onClick={() => setTab("train")} onKeyDown={e => e.key === 'Enter' && setTab('train')} style={{ cursor: "pointer", padding: "8px 14px", marginBottom: 10, borderRadius: 8, background: C.accentDim, border: `1px solid ${C.accent}40`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.accent }}>{"\u23F8"} Workout in progress — {tpl?.name || "Unknown"}</div>
              <div style={{ fontSize: 9, fontWeight: 700, color: C.accent }}>RESUME →</div>
            </div>;
          })()}
          {tab === "train" && <TrainTab />}
          {tab === "log" && <LogTab />}
          {tab === "progress" && <ProgressTab />}
          {tab === "program" && <ProgramTab />}
          {tab === "history" && <HistoryTab />}
        </main>
      </div>
      <nav className="rc-nav" aria-label="Mobile navigation">
        {tabItems.map(t => <button key={t.id} className={tab === t.id ? "active" : ""} aria-current={tab === t.id ? "page" : undefined} onClick={() => setTab(t.id)}>{t.label}</button>)}
      </nav>
    </div>
    </AppContext.Provider>
  );
}
