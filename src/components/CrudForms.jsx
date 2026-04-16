import { useState } from "react";
import { C } from "../theme";
import { Card, Inp, Row, Btn } from "./ui";
import { uid } from "../constants";

export function AddExerciseForm({ onAdd, onCancel }) {
  const [n, sN] = useState(""); const [s, sS] = useState(3); const [r, sR] = useState("8-10"); const [rest, sRe] = useState(90); const [notes, sNo] = useState("");
  return (
    <Card style={{ border: `1px dashed ${C.green}40` }}>
      <div style={{ fontSize: 9, fontWeight: 700, color: C.green, marginBottom: 8 }}>ADD EXERCISE</div>
      <Inp label="Name" value={n} onChange={sN} type="text" placeholder="e.g. DB Bench Press" />
      <Row><Inp label="Sets" value={s} onChange={v => sS(parseInt(v) || 0)} placeholder="3" /><Inp label="Reps" value={r} onChange={sR} type="text" placeholder="8-10" /><Inp label="Rest(s)" value={rest} onChange={v => sRe(parseInt(v) || 0)} placeholder="90" /></Row>
      <Inp label="Notes" value={notes} onChange={sNo} type="text" placeholder="Tips or cues" />
      <Row style={{ gap: 6, marginTop: 6 }}>
        <Btn small primary onClick={() => { if (!n.trim()) return; onAdd({ id: uid(), name: n.trim(), sets: s, reps: r, rest, notes }) }} disabled={!n.trim()}>Add</Btn>
        <Btn small onClick={onCancel}>Cancel</Btn>
      </Row>
    </Card>
  );
}

export function AddTemplateForm({ onAdd, onCancel }) {
  const [name, sN] = useState(""); const [label, sL] = useState(""); const [focus, sF] = useState(""); const [warmup, sW] = useState(""); const [cooldown, sC] = useState("");
  return (
    <Card style={{ border: `1px dashed ${C.accent}40` }}>
      <div style={{ fontSize: 9, fontWeight: 700, color: C.accent, marginBottom: 8 }}>ADD WORKOUT</div>
      <Row><Inp label="Name" value={name} onChange={sN} type="text" placeholder="PUSH C" /><Inp label="Day Label" value={label} onChange={sL} type="text" placeholder="Wednesday" /></Row>
      <Inp label="Focus" value={focus} onChange={sF} type="text" placeholder="Chest · Shoulders" />
      <Row><Inp label="Warmup" value={warmup} onChange={sW} type="text" placeholder="5 min jumping jacks" /><Inp label="Cooldown" value={cooldown} onChange={sC} type="text" placeholder="Stretch 30s each" /></Row>
      <Row style={{ gap: 6, marginTop: 6 }}>
        <Btn small primary onClick={() => { if (!name.trim()) return; onAdd({ id: uid(), name: name.trim(), label, focus, warmup, cooldown, exercises: [] }) }} disabled={!name.trim()}>Add Workout</Btn>
        <Btn small onClick={onCancel}>Cancel</Btn>
      </Row>
    </Card>
  );
}

export function AddMealForm({ onAdd, onCancel }) {
  const [name, sN] = useState(""); const [items, sI] = useState(""); const [cal, sC] = useState(0); const [p, sP] = useState(0); const [c, sCr] = useState(0); const [f, sF] = useState(0);
  return (
    <Card style={{ border: `1px dashed ${C.accent}40` }}>
      <div style={{ fontSize: 9, fontWeight: 700, color: C.accent, marginBottom: 8 }}>ADD MEAL</div>
      <Inp label="Meal Name" value={name} onChange={sN} type="text" placeholder="Breakfast — 8 AM" />
      <Inp label="Items" value={items} onChange={sI} type="text" placeholder="3 whole eggs, 2 toast, peanut butter" />
      <Row><Inp label="Cal" value={cal} onChange={v => sC(parseInt(v) || 0)} placeholder="350" /><Inp label="Protein" value={p} onChange={v => sP(parseInt(v) || 0)} placeholder="28" /><Inp label="Carbs" value={c} onChange={v => sCr(parseInt(v) || 0)} placeholder="22" /><Inp label="Fat" value={f} onChange={v => sF(parseInt(v) || 0)} placeholder="18" /></Row>
      <Row style={{ gap: 6, marginTop: 6 }}>
        <Btn small primary onClick={() => { if (!name.trim()) return; onAdd({ name: name.trim(), items, macros: { cal, p, c, f } }) }} disabled={!name.trim()}>Add Meal</Btn>
        <Btn small onClick={onCancel}>Cancel</Btn>
      </Row>
    </Card>
  );
}
