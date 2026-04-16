import { C, F } from "../theme";
import { Card, Title, Sec, Row, Inp, Sel, Btn } from "../components/ui";
import { useApp } from "../AppContext";

export default function LogTab() {
  const { form, uf, submitLog } = useApp();
  return (
    <div>
      <

      Card>
        <Title>Daily Metrics</Title>
        <

        Row><Inp label="Date" value={form.date} onChange={v => uf("date", v)} type="date" /><Inp label="Weight" value={form.weight} onChange={v => uf("weight", v)} placeholder="79.7" unit="kg" step="0.1" /></Row>
        <Sec>Nutrition</Sec>
        <Row

        Row><Inp label="Calories" value={form.calories} onChange={v => uf("calories", v)} placeholder="1850" unit="cal" /><Inp label="Protein" value={form.protein} onChange={v => uf("protein", v)} placeholder="155" unit="g" /></Row>
        <

        Row><Inp label="Carbs" value={form.carbs} onChange={v => uf("carbs", v)} placeholder="170" unit="g" /><Inp label="Fats" value={form.fats} onChange={v => uf("fats", v)} placeholder="55" unit="g" /></Row>
        <Sec>Lifestyle</Sec>
        <

        Row><Inp label="Steps" value={form.steps} onChange={v => uf("steps", v)} placeholder="7000" /><Inp label="Sleep" value={form.sleep} onChange={v => uf("sleep", v)} placeholder="7" unit="hrs" step="0.5" /></Row>
        <Row

        Row><Inp label="Water" value={form.water} onChange={v => uf("water", v)} placeholder="3" unit="L" step="0.5" /><Sel label="Energy" value={form.energy} onChange={v => uf("energy", v)} options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => ({ value: String(n), label: `${n}/10` }))} /></Row>
        <div style={{ marginBottom: 10 }}>
          <label style={{ display: "block", fontSize: 8, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, color: C.textDim, marginBottom: 3 }}>Notes</label>
          <textarea value={form.notes} onChange={e => uf("notes", e.target.value)} placeholder="How are you feeling today?" rows={2}
            style={{ width: "100%", padding: "9px 10px", background: C.surfaceHi, border: `1px solid ${C.borderHi}`, borderRadius: 6, color: C.text, fontSize: 12, fontFamily: F, outline: "none", resize: "vertical", boxSizing: "border-box" }} />
        </div>
        <

        Btn primary onClick={submitLog}>Save Log</Btn>
      </Card>
    </div>
  );
}
