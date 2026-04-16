import { useState } from "react";
import { C, F } from "../theme";
import { Card, Title, Sec, Tag, Row, Inp, Btn } from "../components/ui";
import { AddExerciseForm, AddTemplateForm, AddMealForm } from "../components/CrudForms";
import { DEFAULT_TEMPLATES, DEFAULT_MEALS } from "../constants";
import { useApp } from "../AppContext";

export default function ProgramTab() {
  const { profile, saveProfile, templates, setTemplates, saveTemplates, meals, setMeals, saveMeals, expandedDay, setExpandedDay, show, editingTemplate, setEditingTemplate, editingMeal, setEditingMeal, addingTemplate, setAddingTemplate, addingExercise, setAddingExercise, addingMeal, setAddingMeal, activeWorkout, today, sessions } = useApp();
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ ...profile });
  const [confirmAction, setConfirmAction] = useState(null);

  const updateTemplate = (tplId, updates) => { const u = templates.map(t => t.id === tplId ? { ...t, ...updates } : t); setTemplates(u); saveTemplates(u) };
  const deleteTemplate = (tplId) => {
    if (tplId === activeWorkout) { show("Can't delete — workout in progress", "error"); return; }
    if (sessions.some(s => s.templateId === tplId && s.date === today)) { show("Can't delete — used today", "error"); return; }
    const u = templates.filter(t => t.id !== tplId); setTemplates(u); saveTemplates(u); setEditingTemplate(null); show("Workout deleted", "error");
  };
  const addTemplate = (t) => { const u = [...templates, t]; setTemplates(u); saveTemplates(u); setAddingTemplate(false); show("Workout added!") };
  const updateExercise = (tplId, exId, updates) => { updateTemplate(tplId, { exercises: templates.find(t => t.id === tplId).exercises.map(e => e.id === exId ? { ...e, ...updates } : e) }) };
  const deleteExercise = (tplId, exId) => { updateTemplate(tplId, { exercises: templates.find(t => t.id === tplId).exercises.filter(e => e.id !== exId) }) };
  const addExercise = (tplId, ex) => { const tpl = templates.find(t => t.id === tplId); updateTemplate(tplId, { exercises: [...tpl.exercises, ex] }); setAddingExercise(null); show("Exercise added!") };
  const updateMeal = (idx, updates) => { const u = meals.map((m, i) => i === idx ? { ...m, ...updates } : m); setMeals(u); saveMeals(u) };
  const deleteMeal = (idx) => { const u = meals.filter((_, i) => i !== idx); setMeals(u); saveMeals(u); setEditingMeal(null); show("Meal deleted", "error") };
  const addMeal = (m) => { const u = [...meals, m]; setMeals(u); saveMeals(u); setAddingMeal(false); show("Meal added!") };
  const resetToDefaults = () => { setTemplates(DEFAULT_TEMPLATES); saveTemplates(DEFAULT_TEMPLATES); setMeals(DEFAULT_MEALS); saveMeals(DEFAULT_MEALS); show("Reset to defaults!") };
  const clearAll = () => { setTemplates([]); saveTemplates([]); setMeals([]); saveMeals([]); show("Cleared all!", "error") };

  return (
    <div>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <Title style={{ margin: 0 }}>Daily Targets</Title>
          <button onClick={() => { setEditingProfile(!editingProfile); if (!editingProfile) setProfileForm({ ...profile }); }} style={{ background: "none", border: "none", color: editingProfile ? C.accent : C.textDim, fontSize: 10, cursor: "pointer", fontFamily: F, fontWeight: 700 }}>{editingProfile ? "CANCEL" : "EDIT"}</button>
        </div>
        {editingProfile ? (
          <div>
            <Row><Inp label="Name" value={profileForm.name} onChange={v => setProfileForm(p => ({ ...p, name: v }))} type="text" /><Inp label="Age" value={profileForm.age} onChange={v => setProfileForm(p => ({ ...p, age: v }))} /><Inp label="Height (cm)" value={profileForm.height} onChange={v => setProfileForm(p => ({ ...p, height: v }))} /></Row>
            <Row><Inp label="Start Weight" value={profileForm.startWeight} onChange={v => setProfileForm(p => ({ ...p, startWeight: v }))} /><Inp label="Target Weight" value={profileForm.targetWeight} onChange={v => setProfileForm(p => ({ ...p, targetWeight: v }))} /></Row>
            <Row><Inp label="Calories" value={profileForm.calories} onChange={v => setProfileForm(p => ({ ...p, calories: v }))} /><Inp label="Protein (g)" value={profileForm.protein} onChange={v => setProfileForm(p => ({ ...p, protein: v }))} /><Inp label="Carbs (g)" value={profileForm.carbs} onChange={v => setProfileForm(p => ({ ...p, carbs: v }))} /><Inp label="Fat (g)" value={profileForm.fats} onChange={v => setProfileForm(p => ({ ...p, fats: v }))} /></Row>
            <Btn small onClick={() => { saveProfile(profileForm); setEditingProfile(false); show("Profile updated!"); }} style={{ marginTop: 8, color: C.green, borderColor: C.green + "40" }}>Save Profile</Btn>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
            {[{ l: "Cal", v: String(profile.calories), c: C.text }, { l: "Prot", v: profile.protein + "g", c: C.orange }, { l: "Carbs", v: profile.carbs + "g", c: C.accent }, { l: "Fat", v: profile.fats + "g", c: C.green }].map(m => (
              <div key={m.l} style={{ textAlign: "center" }}><div style={{ fontSize: 7, fontWeight: 700, color: C.textDim, textTransform: "uppercase" }}>{m.l}</div><div style={{ fontSize: 15, fontWeight: 800, color: m.c }}>{m.v}</div></div>
            ))}
          </div>
        )}
      </Card>

      {confirmAction ? (
        <Card style={{ marginBottom: 4, border: `1px solid ${confirmAction === "clear" ? C.red : C.accent}40`, background: confirmAction === "clear" ? C.redDim : C.accentDim }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: confirmAction === "clear" ? C.red : C.accent, marginBottom: 8 }}>{confirmAction === "clear" ? "Clear all workouts & meals?" : "Reset to default templates?"}</div>
          <Row style={{ gap: 8 }}>
            <Btn small onClick={() => { confirmAction === "clear" ? clearAll() : resetToDefaults(); setConfirmAction(null); }} style={{ background: confirmAction === "clear" ? C.red : C.accent, color: "#fff", border: "none" }}>Confirm</Btn>
            <Btn small onClick={() => setConfirmAction(null)}>Cancel</Btn>
          </Row>
        </Card>
      ) : (
        <Row style={{ gap: 6, marginBottom: 4, flexWrap: "wrap" }}>
          <Btn small onClick={() => setConfirmAction("reset")} style={{ borderColor: C.accent + "60", color: C.accent }}>Reset Defaults</Btn>
          <Btn small onClick={() => setConfirmAction("clear")} style={{ borderColor: C.red + "40", color: C.red }}>Clear All</Btn>
        </Row>
      )}

      <Sec>Workouts ({templates.length})</Sec>
      {templates.map((t, idx) => (
        <Card key={t.id}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => setExpandedDay(expandedDay === idx ? null : idx)}>
            <div><div style={{ fontSize: 11, fontWeight: 700, color: C.accent }}>{t.name} <span style={{ color: C.textDim, fontWeight: 500 }}>— {t.label}</span></div><div style={{ fontSize: 9, color: C.textDim, marginTop: 1 }}>{t.focus}</div></div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button onClick={e => { e.stopPropagation(); setEditingTemplate(editingTemplate === t.id ? null : t.id) }} style={{ background: "none", border: "none", color: editingTemplate === t.id ? C.accent : C.textDim, fontSize: 10, cursor: "pointer", fontFamily: F, fontWeight: 700 }}>{editingTemplate === t.id ? "DONE" : "EDIT"}</button>
              <span style={{ color: C.textDim, fontSize: 13, transform: expandedDay === idx ? "rotate(180deg)" : "", transition: ".2s" }}>{"\u25BE"}</span>
            </div>
          </div>

          {editingTemplate === t.id && <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.border}` }}>
            <Row><Inp label="Name" value={t.name} onChange={v => updateTemplate(t.id, { name: v })} type="text" placeholder="PUSH A" /><Inp label="Day Label" value={t.label} onChange={v => updateTemplate(t.id, { label: v })} type="text" placeholder="Monday" /></Row>
            <Inp label="Focus" value={t.focus} onChange={v => updateTemplate(t.id, { focus: v })} type="text" placeholder="Chest · Shoulders" />
            <Row style={{ marginTop: 6 }}><Inp label="Warmup" value={t.warmup} onChange={v => updateTemplate(t.id, { warmup: v })} type="text" placeholder="5 min jumping jacks" /><Inp label="Cooldown" value={t.cooldown} onChange={v => updateTemplate(t.id, { cooldown: v })} type="text" placeholder="Stretch 30s each" /></Row>
            <Btn small onClick={() => deleteTemplate(t.id)} style={{ marginTop: 8, color: C.red, borderColor: C.red + "40" }}>Delete Workout</Btn>
          </div>}

          {expandedDay === idx && <div style={{ marginTop: 10 }}>
            {t.warmup && <div style={{ marginBottom: 8 }}><Tag color={C.green}>WARMUP: {t.warmup}</Tag></div>}
            {t.exercises.map((ex) => (
              <div key={ex.id} style={{ padding: "7px 0", borderBottom: `1px solid ${C.border}` }}>
                {editingTemplate === t.id ? (
                  <div>
                    <Row><Inp label="Exercise" value={ex.name} onChange={v => updateExercise(t.id, ex.id, { name: v })} type="text" /></Row>
                    <Row>
                      <Inp label="Sets" value={ex.sets} onChange={v => updateExercise(t.id, ex.id, { sets: parseInt(v) || 0 })} placeholder="4" />
                      <Inp label="Reps" value={ex.reps} onChange={v => updateExercise(t.id, ex.id, { reps: v })} type="text" placeholder="8-10" />
                      <Inp label="Rest(s)" value={ex.rest} onChange={v => updateExercise(t.id, ex.id, { rest: parseInt(v) || 0 })} placeholder="90" />
                    </Row>
                    <Inp label="Notes" value={ex.notes} onChange={v => updateExercise(t.id, ex.id, { notes: v })} type="text" placeholder="Tips" />
                    <button onClick={() => deleteExercise(t.id, ex.id)} style={{ background: "none", border: "none", color: C.red, fontSize: 8, fontWeight: 700, cursor: "pointer", fontFamily: F, marginTop: 2 }}>REMOVE</button>
                  </div>
                ) : (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div style={{ flex: 1 }}><div style={{ fontSize: 11, fontWeight: 600, color: C.text }}>{ex.name}</div><div style={{ fontSize: 9, color: C.textDim }}>{ex.notes}</div></div>
                    <div style={{ textAlign: "right", fontSize: 10, minWidth: 65, color: C.textMid }}><div style={{ fontWeight: 700 }}>{ex.sets}x{ex.reps}</div><div style={{ color: C.textDim }}>{ex.rest}s</div></div>
                  </div>
                )}
              </div>
            ))}
            {t.cooldown && <div style={{ marginTop: 8 }}><Tag color={C.accent}>COOLDOWN: {t.cooldown}</Tag></div>}

            {editingTemplate === t.id && (addingExercise === t.id ? <AddExerciseForm onAdd={ex => addExercise(t.id, ex)} onCancel={() => setAddingExercise(null)} /> :
              <Btn small onClick={() => setAddingExercise(t.id)} style={{ marginTop: 8, color: C.green, borderColor: C.green + "40" }}>+ Add Exercise</Btn>)}
          </div>}
        </Card>
      ))}

      {addingTemplate ? <AddTemplateForm onAdd={addTemplate} onCancel={() => setAddingTemplate(false)} /> :
        <Btn onClick={() => setAddingTemplate(true)} style={{ borderColor: C.accent + "60", color: C.accent }}>+ Add Workout</Btn>}

      <div style={{ marginTop: 12 }}><Sec>Meal Plan ({meals.length})</Sec></div>
      {meals.map((meal, i) => (
        <Card key={i} style={{ borderLeft: `3px solid ${C.accent}`, paddingLeft: 12 }}>
          {editingMeal === i ? (
            <div>
              <Inp label="Meal Name" value={meal.name} onChange={v => updateMeal(i, { name: v })} type="text" placeholder="Breakfast — 8 AM" />
              <Inp label="Items" value={meal.items} onChange={v => updateMeal(i, { items: v })} type="text" placeholder="3 eggs + toast" />
              <Row>
                <Inp label="Cal" value={meal.macros.cal} onChange={v => updateMeal(i, { macros: { ...meal.macros, cal: parseInt(v) || 0 } })} placeholder="350" />
                <Inp label="Protein" value={meal.macros.p} onChange={v => updateMeal(i, { macros: { ...meal.macros, p: parseInt(v) || 0 } })} placeholder="28" />
                <Inp label="Carbs" value={meal.macros.c} onChange={v => updateMeal(i, { macros: { ...meal.macros, c: parseInt(v) || 0 } })} placeholder="22" />
                <Inp label="Fat" value={meal.macros.f} onChange={v => updateMeal(i, { macros: { ...meal.macros, f: parseInt(v) || 0 } })} placeholder="18" />
              </Row>
              <Row style={{ gap: 6, marginTop: 4 }}>
                <Btn small onClick={() => setEditingMeal(null)} style={{ color: C.accent, borderColor: C.accent + "60" }}>Done</Btn>
                <Btn small onClick={() => deleteMeal(i)} style={{ color: C.red, borderColor: C.red + "40" }}>Delete</Btn>
              </Row>
            </div>
          ) : (
            <div onClick={() => setEditingMeal(i)} style={{ cursor: "pointer" }}>
              <div style={{ fontSize: 9, fontWeight: 700, color: C.accent, marginBottom: 3 }}>{meal.name}</div>
              <div style={{ fontSize: 10, color: C.text, marginBottom: 4, lineHeight: 1.5 }}>{meal.items}</div>
              <div style={{ display: "flex", gap: 3, flexWrap: "wrap", alignItems: "center" }}>
                <Tag color={C.text}>{meal.macros.cal}cal</Tag><Tag color={C.orange}>P:{meal.macros.p}g</Tag><Tag color={C.accent}>C:{meal.macros.c}g</Tag><Tag color={C.green}>F:{meal.macros.f}g</Tag>
                <span style={{ fontSize: 7, color: C.textDim, marginLeft: 4 }}>TAP TO EDIT</span>
              </div>
            </div>
          )}
        </Card>
      ))}

      {addingMeal ? <AddMealForm onAdd={addMeal} onCancel={() => setAddingMeal(false)} /> :
        <Btn onClick={() => setAddingMeal(true)} style={{ borderColor: C.accent + "60", color: C.accent }}>+ Add Meal</Btn>}
    </div>
  );
}
