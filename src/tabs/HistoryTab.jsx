import { useState } from "react";
import { C, F } from "../theme";
import { Card, Tag, Btn } from "../components/ui";
import { fmt } from "../constants";
import { useApp } from "../AppContext";

export default function HistoryTab() {
  const { entries, sessions, saveEntries, setEntries, saveSessions, setSessions, show } = useApp();
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const all = [
    ...entries.map(e => ({ type: "log", date: e.date, data: e })),
    ...sessions.map(s => ({ type: "session", date: s.date, data: s })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      {all.length > 0 && <div style={{ marginBottom: 10 }}><Btn onClick={() => {
        const csv = ["Date,Type,Weight,Calories,Protein,Workout,Notes", ...all.map(a => a.type === "log" ? `${a.data.date},log,${a.data.weight || ""},${a.data.calories || ""},${a.data.protein || ""},,${(a.data.notes || "").replace(/"/g, '""')}` : `${a.data.date},session,,,,${a.data.templateName},`)].join("\n");
        const b = new Blob([csv], { type: "text/csv" }); const u = URL.createObjectURL(b); const aa = document.createElement("a"); aa.href = u; aa.download = "recomp-export.csv"; aa.click(); show("Exported!");
      }}>Export CSV</Btn></div>}
      {all.length === 0 && <Card style={{ textAlign: "center", padding: 30 }}><div style={{ fontSize: 24, marginBottom: 6 }}>{"\uD83D\uDCCB"}</div><div style={{ fontSize: 11, color: C.textDim }}>No data yet. Start training!</div></Card>}
      {all.map((item, i) => (
        <Card key={i}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, flexWrap: "wrap", gap: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: C.accent }}>{fmt(item.date)}</span>
              <Tag color={item.type === "session" ? C.green : C.violet}>{item.type === "session" ? "WORKOUT" : "LOG"}</Tag>
            </div>
            {item.type === "session" && <Tag color={C.accent}>{item.data.templateName}</Tag>}
          </div>
          {item.type === "log" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(90px,1fr))", gap: 4, fontSize: 10 }}>
              {item.data.weight && <div><span style={{ color: C.textDim }}>Wt </span><b>{item.data.weight}kg</b></div>}
              {item.data.calories && <div><span style={{ color: C.textDim }}>Cal </span><b>{item.data.calories}</b></div>}
              {item.data.protein && <div><span style={{ color: C.textDim }}>Prot </span><b style={{ color: item.data.protein >= 150 ? C.green : C.red }}>{item.data.protein}g</b></div>}
              {item.data.sleep && <div><span style={{ color: C.textDim }}>Sleep </span><b>{item.data.sleep}h</b></div>}
              {item.data.energy && <div><span style={{ color: C.textDim }}>Energy </span><b>{item.data.energy}/10</b></div>}
            </div>
          )}
          {item.type === "session" && (
            <div style={{ fontSize: 10 }}>
              {item.data.exercises?.filter(e => e.sets?.length > 0).map((ex, ei) => (
                <div key={ei} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: `1px solid ${C.border}` }}>
                  <span style={{ color: C.textMid }}>{ex.name}</span>
                  <span style={{ color: C.textDim }}>{ex.sets.map(s => `${s.weight}x${s.reps}`).join(", ")}</span>
                </div>
              ))}
            </div>
          )}
          {item.data.notes && <div style={{ fontSize: 9, color: C.textDim, marginTop: 4, fontStyle: "italic" }}>{item.data.notes}</div>}
          <div style={{ marginTop: 6, textAlign: "right" }}>
            {deleteConfirm === item.data.id ? <span style={{ fontSize: 9 }}><span style={{ color: C.textDim, marginRight: 6 }}>Delete?</span><button onClick={() => {
              if (item.type === "log") { const u = entries.filter(e => e.id !== item.data.id); setEntries(u); saveEntries(u); }
              else { const u = sessions.filter(s => s.id !== item.data.id); setSessions(u); saveSessions(u); }
              setDeleteConfirm(null); show("Deleted", "error");
            }} style={{ background: "none", border: "none", color: C.red, fontWeight: 700, fontSize: 9, cursor: "pointer", fontFamily: F, marginRight: 6 }}>YES</button><button onClick={() => setDeleteConfirm(null)} style={{ background: "none", border: "none", color: C.textDim, fontSize: 9, cursor: "pointer", fontFamily: F }}>NO</button></span> :
              <button onClick={() => setDeleteConfirm(item.data.id)} style={{ background: "none", border: "none", color: C.textDim, fontSize: 8, cursor: "pointer", fontFamily: F, opacity: .5 }}>DELETE</button>}
          </div>
        </Card>
      ))}
    </div>
  );
}
