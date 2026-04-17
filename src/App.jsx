import { useState, useEffect } from "react";
import { C, CSS } from "./theme";
import { SK, DEFAULT_TEMPLATES, DEFAULT_MEALS, buildMilestones, uid, fmt } from "./constants";
import { AppContext } from "./AppContext";
import TrainTab from "./tabs/TrainTab";
import LogTab from "./tabs/LogTab";
import ProgressTab from "./tabs/ProgressTab";
import ProgramTab from "./tabs/ProgramTab";
import HistoryTab from "./tabs/HistoryTab";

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

  const show = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 2500) };

  // Load from localStorage
  useEffect(() => {
    try { const r = localStorage.getItem(SK.entries); if (r) setEntries(JSON.parse(r)) } catch {}
    try { const r = localStorage.getItem(SK.sessions); if (r) setSessions(JSON.parse(r)) } catch {}
    try { const r = localStorage.getItem(SK.templates); if (r) setTemplates(JSON.parse(r)) } catch {}
    try { const r = localStorage.getItem(SK.meals); if (r) setMeals(JSON.parse(r)) } catch {}
    setLoaded(true);
  }, []);

  const saveEntries = d => { try { localStorage.setItem(SK.entries, JSON.stringify(d)) } catch { show('Failed to save', 'error') } };
  const saveSessions = d => { try { localStorage.setItem(SK.sessions, JSON.stringify(d)) } catch { show('Failed to save', 'error') } };
  const saveTemplates = d => { try { localStorage.setItem(SK.templates, JSON.stringify(d)) } catch { show('Failed to save', 'error') } };
  const saveMeals = d => { try { localStorage.setItem(SK.meals, JSON.stringify(d)) } catch { show('Failed to save', 'error') } };
  const saveProfile = p => { setProfile(p); try { localStorage.setItem(SK.profile, JSON.stringify(p)) } catch { show('Failed to save', 'error') } };
  const uf = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // Submit daily log
  const submitLog = () => {
    if (!form.date || !form.weight) { show("Date & weight required!", "error"); return }
    const entry = { id: uid(), date: form.date, weight: parseFloat(form.weight) || null, calories: parseInt(form.calories) || null, protein: parseInt(form.protein) || null, carbs: parseInt(form.carbs) || null, fats: parseInt(form.fats) || null, steps: parseInt(form.steps) || null, sleep: parseFloat(form.sleep) || null, energy: parseInt(form.energy) || null, water: parseFloat(form.water) || null, notes: form.notes };
    let u = [...entries]; const idx = u.findIndex(e => e.date === entry.date);
    if (idx >= 0) u[idx] = { ...u[idx], ...entry }; else u.push(entry);
    u.sort((a, b) => a.date.localeCompare(b.date)); setEntries(u); saveEntries(u);
    setForm({ date: today, weight: "", calories: "", protein: "", carbs: "", fats: "", steps: "", sleep: "", energy: "7", water: "", notes: "" }); show("Logged!");
  };

  // ── WORKOUT TRACKER LOGIC ──
  const startWorkout = (tplId) => {
    const tpl = templates.find(t => t.id === tplId); if (!tpl) return;
    const sets = {};
    const todaySession = [...sessions].reverse().find(s => s.templateId === tplId && s.date === today);
    if (todaySession) {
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
  };

  const finishWorkout = () => {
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
      u = sessions.map(s => s.id === editingSessionId ? { ...s, ...sessionData } : s);
    } else {
      u = [...sessions, { id: uid(), ...sessionData }];
    }
    setSessions(u); saveSessions(u);
    setActiveWorkout(null); setWorkoutSets({}); setNewPRs([]); setEditingSessionId(null); show(editingSessionId ? "Workout updated!" : "Workout saved!");
  };

  const cancelWorkout = () => {
    if (editingSessionId) {
      const u = sessions.filter(s => s.id !== editingSessionId);
      setSessions(u); saveSessions(u);
    }
    setActiveWorkout(null); setWorkoutSets({}); setNewPRs([]); setEditingSessionId(null); setCancelConfirm(false);
  };

  // ── PR CALCULATION ──
  const getPR = (exId) => {
    let best = null;
    sessions.forEach(s => { s.exercises?.forEach(ex => { if (ex.id === exId) { ex.sets?.forEach(set => { if (set.weight && (!best || set.weight > best.weight)) best = { weight: set.weight, reps: set.reps, date: s.date } }) } }) });
    return best;
  };
  const getAllPRs = () => {
    const allExIds = new Set();
    const exNames = {};
    templates.forEach(t => t.exercises.forEach(ex => { allExIds.add(ex.id); exNames[ex.id] = ex.name }));
    return [...allExIds].map(id => ({ id, name: exNames[id], pr: getPR(id) })).filter(p => p.pr);
  };

  const getStreak = () => {
    const allDates = new Set();
    entries.forEach(e => allDates.add(e.date));
    sessions.forEach(s => allDates.add(s.date));
    const buildHeatmap = () => {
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
            totalSets += s.totalSets || completed;
          });
          pct = totalSets > 0 ? doneSets / totalSets : 1;
        }
        heatmap.push({ date: ds, status: daySessions.length > 0 ? "trained" : hasEntry ? "logged" : "none", pct });
      }
      return heatmap;
    };
    if (allDates.size === 0) return { current: 0, best: 0, thisWeek: 0, heatmap: buildHeatmap() };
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
    return { current: streak, best: Math.max(best, streak), thisWeek, heatmap: buildHeatmap() };
  };

  const curr = entries.length ? entries[entries.length - 1].weight || profile.startWeight : profile.startWeight;
  const MILESTONES = buildMilestones(profile.startWeight, profile.targetWeight);
  const streak = getStreak();
  const prs = getAllPRs();
  const gd = entries.map(e => ({ ...e, label: fmt(e.date) }));

  const tabItems = [
    { id: "train", label: "Train" }, { id: "log", label: "Log" }, { id: "progress", label: "Progress" },
    { id: "program", label: "Program" }, { id: "history", label: "History" },
  ];

  const ctx = {
    entries, sessions, templates, meals, profile, today, streak, prs, gd, curr, MILESTONES,
    setEntries, setSessions, setTemplates, setMeals,
    saveEntries, saveSessions, saveTemplates, saveMeals, saveProfile,
    activeWorkout, setActiveWorkout, workoutSets, setWorkoutSets,
    currentExIdx, setCurrentExIdx, newPRs, setNewPRs,
    cancelConfirm, setCancelConfirm, editingSessionId,
    startWorkout, finishWorkout, cancelWorkout, getPR,
    form, uf, submitLog,
    expandedDay, setExpandedDay,
    editingTemplate, setEditingTemplate, editingMeal, setEditingMeal,
    addingTemplate, setAddingTemplate, addingExercise, setAddingExercise,
    addingMeal, setAddingMeal,
    show, setTab,
  };

  if (!loaded) return (<div className="rc-app" style={{ alignItems: "center", justifyContent: "center", minHeight: "100vh" }}><style>{CSS}</style><div style={{ textAlign: "center" }}><div style={{ fontSize: 28, fontWeight: 800, color: C.accent }}>RECOMP</div><div style={{ fontSize: 11, color: C.textDim, marginTop: 4 }}>Loading...</div></div></div>);

  return (
    <AppContext.Provider value={ctx}>
    <div className="rc-app">
      <style>{CSS}</style>
      {toast && <div style={{ position: "fixed", top: 14, left: "50%", transform: "translateX(-50%)", zIndex: 100, padding: "9px 22px", borderRadius: 8, fontSize: 11, fontWeight: 700, fontFamily: "'IBM Plex Mono',monospace", background: toast.type === "error" ? C.red : C.green, color: "#fff", animation: "fadeIn .2s ease", boxShadow: "0 8px 30px rgba(0,0,0,.4)" }}>{toast.msg}</div>}
      <nav className="rc-sidebar">
        <div className="rc-sb-brand">
          <div style={{ fontSize: 15, fontWeight: 800, color: C.accent }}>RECOMP</div>
          <div style={{ fontSize: 9, color: C.textDim, marginTop: 3 }}>{curr}kg {"\u2192"} {profile.targetWeight}kg</div>
          <div style={{ fontSize: 9, color: C.textDim }}>{streak.current} day streak</div>
        </div>
        {tabItems.map(t => <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>{t.label}</button>)}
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
        <main className="rc-page">
          {activeWorkout && tab !== "train" && (() => {
            const tpl = templates.find(t => t.id === activeWorkout);
            return <div onClick={() => setTab("train")} style={{ cursor: "pointer", padding: "8px 14px", marginBottom: 10, borderRadius: 8, background: C.accentDim, border: `1px solid ${C.accent}40`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
      <nav className="rc-nav">
        {tabItems.map(t => <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>{t.label}</button>)}
      </nav>
    </div>
    </AppContext.Provider>
  );
}
