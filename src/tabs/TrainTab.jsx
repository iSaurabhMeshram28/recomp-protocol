import { useState, memo } from "react";
import { C, F } from "../theme";
import { Card, Bar, Inp, Row, Btn } from "../components/ui";
import { useApp } from "../AppContext";

export default memo(function TrainTab() {
  const { templates, sessions, streak, today, startWorkout: startWk, activeWorkout, workoutSets, setWorkoutSets, currentExIdx, setCurrentExIdx, newPRs, setNewPRs, cancelConfirm, setCancelConfirm, cancelWorkout, finishWorkout, getPR, show } = useApp();
  const doneToday = new Set(sessions.filter(s => s.date === today).map(s => s.templateId));
  const [selectedOverride, setSelectedOverride] = useState(null);
  if (activeWorkout) {
    const tpl = templates.find(t => t.id === activeWorkout);
    const ex = tpl.exercises[currentExIdx];
    const sets = workoutSets[ex.id] || [];
    const allExDone = sets.every(s => s.done);
    const isLastEx = currentExIdx === tpl.exercises.length - 1;
    const totalSets = tpl.exercises.reduce((a, e) => a + (workoutSets[e.id] || []).length, 0);
    const doneSets = tpl.exercises.reduce((a, e) => a + (workoutSets[e.id] || []).filter(s => s.done).length, 0);
    const hasPR = newPRs.some(p => p.exerciseId === ex.id);

    const updateSet = (exId, setIdx, field, val) => {
      setWorkoutSets(p => ({ ...p, [exId]: p[exId].map((s, i) => i === setIdx ? { ...s, [field]: val } : s) }));
    };

    const completeSet = (exId, setIdx) => {
      const curr = workoutSets[exId]?.[setIdx];
      if (curr && !curr.weight && !curr.reps) { show("Enter weight or reps first", "error"); return; }
      setWorkoutSets(p => {
        const updated = { ...p, [exId]: p[exId].map((s, i) => i === setIdx ? { ...s, done: true } : s) };
        const w = parseFloat(updated[exId][setIdx].weight);
        if (w) {
          const prevBest = getPR(exId);
          if (!prevBest || w > prevBest.weight) {
            setNewPRs(pr => [...pr, { exerciseId: exId, weight: w }]);
          }
        }
        return updated;
      });
    };

    return (
      <div>
        <Card style={{ padding: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: C.textDim, marginBottom: 4 }}>
            <span>{tpl.name}</span><span>{doneSets}/{totalSets} sets</span>
          </div>
          <Bar value={doneSets} max={totalSets} color={C.accent} h={4} />
        </Card>

        <div style={{ display: "flex", gap: 4, marginBottom: 10, overflowX: "auto", paddingBottom: 4 }}>
          {tpl.exercises.map((e, i) => {
            const exSets = (workoutSets[e.id] || []);
            const sDone = exSets.filter(s => s.done).length;
            const sTotal = exSets.length;
            const allDone = sDone === sTotal && sTotal > 0;
            const wasSkipped = allDone && exSets.every(s => parseFloat(s.weight) === 0 && parseInt(s.reps) === 0);
            return <button key={i} onClick={() => { setCurrentExIdx(i) }}
              style={{ padding: "6px 10px", borderRadius: 6, fontSize: 9, fontWeight: 700, fontFamily: F, cursor: "pointer", whiteSpace: "nowrap", border: i === currentExIdx ? `2px solid ${C.accent}` : `1px solid ${C.border}`, background: wasSkipped ? C.orangeDim : allDone ? C.greenDim : i === currentExIdx ? C.accentDim : "transparent", color: wasSkipped ? C.orange : allDone ? C.green : i === currentExIdx ? C.accent : C.textDim }}>{i + 1}</button>;
          })}
        </div>

        <Card style={hasPR ? { border: `1px solid ${C.yellow}`, animation: "prFlash 1s ease" } : {}}>
          {hasPR && <div style={{ fontSize: 10, fontWeight: 800, color: C.yellow, marginBottom: 6, textAlign: "center" }}>NEW PR!</div>}
          <div style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 2 }}>{ex.name}</div>
          <div style={{ fontSize: 10, color: C.textDim, marginBottom: 10 }}>{ex.notes}</div>

          <div>
              <div style={{ display: "grid", gridTemplateColumns: "40px 1fr 1fr 60px", gap: 6, marginBottom: 6, fontSize: 8, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: 1 }}>
                <span>Set</span><span>Weight</span><span>Reps</span><span></span>
              </div>
              {sets.map((s, si) => (
                <div key={si} style={{ display: "grid", gridTemplateColumns: "40px 1fr 1fr 60px", gap: 6, marginBottom: 6, alignItems: "center", opacity: s.done ? .5 : 1 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: C.accent }}>{si + 1}</span>
                  <Inp value={s.weight} onChange={v => updateSet(ex.id, si, "weight", v)} placeholder="kg" unit="kg" step="0.5" />
                  <Inp value={s.reps} onChange={v => updateSet(ex.id, si, "reps", v)} placeholder="reps" />
                  {s.done ? <button onClick={() => updateSet(ex.id, si, "done", false)} style={{ padding: "8px", background: "transparent", color: C.green, border: `1px solid ${C.green}40`, borderRadius: 6, fontSize: 9, fontWeight: 700, fontFamily: F, cursor: "pointer" }}>{"\u2713"}</button> :
                    <button onClick={() => completeSet(ex.id, si)} style={{ padding: "8px", background: C.accent, color: "#fff", border: "none", borderRadius: 6, fontSize: 9, fontWeight: 700, fontFamily: F, cursor: "pointer" }}>DONE</button>}
                </div>
              ))}
            </div>
        </Card>

        <Row style={{ gap: 8 }}>
          {currentExIdx > 0 && <Btn onClick={() => { setCurrentExIdx(p => p - 1) }}>Prev</Btn>}
          {!isLastEx && <Btn primary={allExDone} onClick={() => {
            if (!allExDone) { setWorkoutSets(p => ({ ...p, [ex.id]: p[ex.id].map(s => s.done ? s : { ...s, weight: s.weight || "0", reps: s.reps || "0", done: true }) })) }
            setCurrentExIdx(p => p + 1);
          }}>{allExDone ? "Next Exercise" : "Skip \u00BB"}</Btn>}
          {!isLastEx && <Btn onClick={() => finishWorkout()} style={{ background: C.green + "60", color: C.green, border: `1px solid ${C.green}40` }}>Finish Early</Btn>}
          {isLastEx && <Btn primary onClick={() => {
            if (!allExDone) { setWorkoutSets(p => ({ ...p, [ex.id]: p[ex.id].map(s => s.done ? s : { ...s, weight: s.weight || "0", reps: s.reps || "0", done: true }) })) }
            finishWorkout();
          }} style={{ background: C.green }}>Finish Workout</Btn>}
        </Row>
        {!cancelConfirm ? <Btn onClick={() => setCancelConfirm(true)} small style={{ marginTop: 4, fontSize: 9, color: C.red, borderColor: C.red + "40" }}>Cancel Workout</Btn> :
          <Card style={{ marginTop: 4, border: `1px solid ${C.red}40`, background: C.redDim }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.red, marginBottom: 8 }}>Discard this workout?</div>
            <div style={{ fontSize: 10, color: C.textMid, marginBottom: 10 }}>All sets logged in this session will be lost.</div>
            <Row style={{ gap: 8 }}>
              <Btn onClick={() => { cancelWorkout(); show("Workout discarded", "error") }} style={{ background: C.red, color: "#fff", border: "none" }} primary>Yes, Discard</Btn>
              <Btn onClick={() => setCancelConfirm(false)}>Keep Training</Btn>
            </Row>
          </Card>}
      </div>
    );
  }

  // Workout selection screen
  // Lock to today's completed workout OR active workout with at least 1 done set
  const completedToday = [...sessions].reverse().find(s =>
    s.date === today && s.exercises?.some(ex => ex.sets?.length > 0)
  );
  const hasDoneSet = activeWorkout && Object.values(workoutSets).some(sets => sets.some(s => s.done));
  const lockedTemplateId = completedToday?.templateId || null;
  const selectionLocked = !!lockedTemplateId || !!hasDoneSet;

  const dayOfWeek = new Date().getDay();
  // Cycle templates: Mon=0, Tue=1, ..., Sun=6. Skip Sunday (rest day) if no override.
  const defaultTemplate = templates.length > 0
    ? (dayOfWeek === 0 ? null : templates[(dayOfWeek - 1) % templates.length])
    : null;
  const todayTemplate = lockedTemplateId
    ? templates.find(t => t.id === lockedTemplateId) || defaultTemplate
    : selectedOverride
      ? templates.find(t => t.id === selectedOverride) || defaultTemplate
      : defaultTemplate;
  const isDone = todayTemplate && doneToday.has(todayTemplate.id);

  return (
    <div>
      <Card style={{ background: `linear-gradient(135deg,${C.accentDim},${C.surface})`, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ fontSize: 28, fontWeight: 800, color: C.accent, minWidth: 44, textAlign: "center" }}>{streak.current}</div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.text }}>Day Streak</div>
          <div style={{ fontSize: 9, color: C.textDim }}>Best: {streak.best} · This week: {streak.thisWeek}/6 workouts</div>
        </div>
      </Card>

      {todayTemplate && <div style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Today&apos;s Workout</div>
        <Card style={{ cursor: "pointer", border: `1px solid ${C.accentSolid}` }} onClick={() => startWk(todayTemplate.id)}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div><div style={{ fontSize: 13, fontWeight: 700, color: C.accent }}>{todayTemplate.name}</div><div style={{ fontSize: 10, color: C.textDim, marginTop: 2 }}>{todayTemplate.focus}</div></div>
            <div style={{ background: isDone ? C.green : C.accent, color: "#fff", padding: "8px 14px", borderRadius: 6, fontSize: 10, fontWeight: 700 }}>{isDone ? "EDIT" : "START"}</div>
          </div>
        </Card>
      </div>}

      {templates.length === 0 && <Card style={{ textAlign: "center", padding: 20 }}>
        <div style={{ fontSize: 22, marginBottom: 8 }}>{"\uD83C\uDFCB\uFE0F"}</div>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.text, marginBottom: 4 }}>No workouts yet</div>
        <div style={{ fontSize: 9, color: C.textDim }}>Head to the <span style={{ color: C.accent, fontWeight: 700 }}>Program</span> tab to create your first workout routine.</div>
      </Card>}
      {templates.length > 0 && <><div style={{ fontSize: 9, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>All Workouts {!selectionLocked && <span style={{ fontWeight: 500, textTransform: "none", letterSpacing: 0 }}>{"\u2014"} tap to set as today&apos;s</span>}{selectionLocked && <span style={{ fontWeight: 500, textTransform: "none", letterSpacing: 0, color: C.orange }}>{"\u2014"} {completedToday ? "1 workout per day" : "locked (workout in progress)"}</span>}</div>
      {templates.map(t => {
        const isSelected = todayTemplate && t.id === todayTemplate.id;
        const done = doneToday.has(t.id);
        const canSelect = !selectionLocked && !isSelected;
        return (
          <Card key={t.id} style={{ cursor: canSelect ? "pointer" : "default", border: isSelected ? `1px solid ${C.accent}` : undefined, background: isSelected ? C.accentDim : undefined, opacity: selectionLocked && !isSelected ? 0.4 : 1 }} onClick={() => { if (canSelect) { setSelectedOverride(t.id); show(`${t.name} set as today's workout`); } }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><div style={{ fontSize: 11, fontWeight: 700, color: isSelected ? C.accent : C.text }}>{t.name}</div><div style={{ fontSize: 9, color: C.textDim }}>{t.focus}</div></div>
              {done
                ? <div style={{ fontSize: 9, color: C.green, fontWeight: 700 }}>{"\u2713"} DONE</div>
                : isSelected
                  ? <div style={{ fontSize: 9, color: C.accent, fontWeight: 700 }}>SELECTED</div>
                  : selectionLocked
                    ? <div style={{ fontSize: 9, color: C.textDim, fontWeight: 600 }}>LOCKED</div>
                    : <div style={{ fontSize: 9, color: C.textDim, fontWeight: 600 }}>SELECT</div>}
            </div>
          </Card>
        );
      })}
      </>}
    </div>
  );
});
