import { memo } from "react";
import { C } from "../theme";
import { Card, Title } from "../components/ui";
import { Graph } from "../components/Graph";
import { fmt } from "../constants";
import { useApp } from "../AppContext";

export default memo(function ProgressTab() {
  const { entries, sessions, streak, profile, curr, prs, MILESTONES, gd } = useApp();
  const ins = (() => {
    if (entries.length < 2) return null;
    const l = entries.slice(-7), p = entries.slice(-14, -7);
    const a = (arr, k) => { const v = arr.map(x => x[k]).filter(x => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null };
    return { wN: a(l, "weight"), wP: p.length ? a(p, "weight") : null, prot: a(l, "protein"), cal: a(l, "calories") };
  })();

  return (
    <div>
      <div className="g4" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
        <Card style={{ marginBottom: 0, textAlign: "center" }}><div style={{ fontSize: 8, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: 1 }}>Streak</div><div style={{ fontSize: 22, fontWeight: 800, color: C.accent }}>{streak.current}</div><div style={{ fontSize: 8, color: C.textDim }}>days</div></Card>
        <Card style={{ marginBottom: 0, textAlign: "center" }}><div style={{ fontSize: 8, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: 1 }}>Current</div><div style={{ fontSize: 22, fontWeight: 800, color: C.text }}>{curr}<span style={{ fontSize: 10, color: C.textDim }}>kg</span></div></Card>
        <Card style={{ marginBottom: 0, textAlign: "center" }}><div style={{ fontSize: 8, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: 1 }}>Target</div><div style={{ fontSize: 22, fontWeight: 800, color: C.green }}>{profile.targetWeight}<span style={{ fontSize: 10, color: C.textDim }}>kg</span></div></Card>
        <Card style={{ marginBottom: 0, textAlign: "center" }}><div style={{ fontSize: 8, fontWeight: 700, color: C.textDim, textTransform: "uppercase", letterSpacing: 1 }}>Sessions</div><div style={{ fontSize: 22, fontWeight: 800, color: C.orange }}>{sessions.length}</div></Card>
      </div>

      <Card>
        <Title>Activity</Title>
        {(() => {
          const hm = streak.heatmap;
          const remapDay = (d) => { const js = new Date(d + "T00:00:00").getDay(); return js === 0 ? 6 : js - 1; };
          const firstOffset = hm.length > 0 ? remapDay(hm[0].date) : 0;
          const totalSlots = hm.length + firstOffset;
          const weeks = Math.ceil(totalSlots / 7);
          // Grid: 7 rows (Mon–Sun) × weeks columns, flowing column-first
          const grid = Array.from({ length: 7 }, () => Array(weeks).fill(null));
          hm.forEach((d, i) => { const idx = i + firstOffset; grid[idx % 7][Math.floor(idx / 7)] = d; });
          // Month labels for top header
          const monthLabels = Array(weeks).fill("");
          for (let w = 0; w < weeks; w++) {
            const cell = grid.find(row => row[w])?.[w];
            if (cell) {
              const dt = new Date(cell.date + "T00:00:00");
              if (w === 0 || dt.getDate() <= 7) monthLabels[w] = dt.toLocaleString("en", { month: "short" });
            }
          }
          const days = ["M", "T", "W", "T", "F", "S", "S"];
          return <div role="img" aria-label={`Activity heatmap: ${streak.current} day streak, ${streak.thisWeek} workouts this week`} style={{ overflowX: "auto", overflowY: "hidden", WebkitOverflowScrolling: "touch" }}>
            <div style={{ display: "grid", gridTemplateColumns: `14px repeat(${weeks}, minmax(10px, 14px))`, gridTemplateRows: `14px repeat(7, minmax(10px, 14px))`, gap: 2, width: "max-content", minWidth: "100%" }}>
              <div />
              {monthLabels.map((m, i) => <div key={`m${i}`} style={{ fontSize: 7, fontWeight: 700, color: C.textDim, textAlign: "center", lineHeight: "14px" }}>{m}</div>)}
              {days.map((day, r) => [
                <div key={`d${r}`} style={{ fontSize: 7, fontWeight: 700, color: C.textDim, textAlign: "right", paddingRight: 2, lineHeight: "1", display: "flex", alignItems: "center", justifyContent: "flex-end" }}>{day}</div>,
                ...grid[r].map((d, c) => {
                  if (!d) return <div key={`${r}-${c}`} style={{ borderRadius: 2 }} />;
                  let bg = "rgba(255,255,255,0.03)";
                  if (d.status === "trained") {
                    const p = d.pct || 0;
                    if (p <= 0) bg = "rgba(255,255,255,0.06)";
                    else if (p < 0.25) bg = "rgba(52,211,153,0.15)";
                    else if (p < 0.5) bg = "rgba(52,211,153,0.35)";
                    else if (p < 0.75) bg = "rgba(52,211,153,0.55)";
                    else if (p < 1) bg = "rgba(52,211,153,0.78)";
                    else bg = C.green;
                  } else if (d.status === "logged") bg = C.accentDim;
                  return <div key={`${r}-${c}`} title={`${d.date}: ${d.status}${d.status === "trained" ? ` (${Math.round((d.pct || 0) * 100)}%)` : ""}`} style={{ borderRadius: 2, background: bg }} />;
                })
              ])}
            </div>
          </div>;
        })()}
        <div style={{ display: "flex", gap: 10, marginTop: 6, fontSize: 8, color: C.textDim, flexWrap: "wrap" }}>
          <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 1, background: C.green, marginRight: 3, verticalAlign: "middle" }} /> 100%</span>
          <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 1, background: "rgba(52,211,153,0.35)", marginRight: 3, verticalAlign: "middle" }} /> Partial</span>
          <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 1, background: C.accentDim, marginRight: 3, verticalAlign: "middle" }} /> Logged</span>
          <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 1, background: "rgba(255,255,255,0.03)", marginRight: 3, verticalAlign: "middle" }} /> No data</span>
        </div>
      </Card>

      {prs.length > 0 && <Card>
        <Title>PR Board</Title>
        <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 6 }}>
          {prs.map(p => (
            <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: C.surfaceHi, borderRadius: 7, border: `1px solid ${C.border}` }}>
              <div><div style={{ fontSize: 11, fontWeight: 700, color: C.text }}>{p.name}</div><div style={{ fontSize: 8, color: C.textDim }}>{fmt(p.pr.date)}</div></div>
              <div style={{ textAlign: "right" }}><div style={{ fontSize: 16, fontWeight: 800, color: C.yellow }}>{p.pr.weight}<span style={{ fontSize: 9, color: C.textDim }}>kg</span></div><div style={{ fontSize: 8, color: C.textDim }}>x{p.pr.reps}</div></div>
            </div>
          ))}
        </div>
      </Card>}

      <Card>
        <Title>Weight Milestones</Title>
        <div style={{ position: "relative", paddingLeft: 20 }}>
          <div style={{ position: "absolute", left: 9, top: 0, bottom: 0, width: 2, background: C.border }} />
          {MILESTONES.map((m, i) => {
            const hit = curr <= m.kg; const hitDate = entries.find(e => e.weight && e.weight <= m.kg)?.date;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, position: "relative" }}>
                <div style={{ width: 12, height: 12, borderRadius: 6, background: hit ? C.green : C.surfaceHi, border: `2px solid ${hit ? C.green : C.border}`, position: "absolute", left: -15, zIndex: 1 }} />
                <div style={{ marginLeft: 14, flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: hit ? C.green : C.textDim }}>{m.kg}kg</span>
                    {hitDate && <span style={{ fontSize: 8, color: C.green }}>{fmt(hitDate)}</span>}
                  </div>
                  <div style={{ fontSize: 9, color: hit ? C.textMid : C.textDim }}>{m.text}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
        <Graph data={gd} dataKey="weight" color={C.accent} label="Weight" unit="kg" />
        <Graph data={gd} dataKey="protein" color={C.pink} label="Protein" unit="g" />
        <Graph data={gd} dataKey="calories" color={C.violet} label="Calories" unit="cal" />
        <Graph data={gd} dataKey="energy" color={C.orange} label="Energy" unit="/10" />
      </div>

      {ins && <Card style={{ marginTop: 10, background: `linear-gradient(135deg,${C.accentDim},${C.surface})` }}>
        <Title>Coach Insights</Title>
        <div style={{ fontSize: 10, color: C.textMid, lineHeight: 1.9 }}>
          {ins.wP != null && ins.wN != null && <div style={{ marginBottom: 4 }}><span style={{ color: ins.wN < ins.wP ? C.green : C.orange, fontWeight: 700 }}>{ins.wN < ins.wP ? "\u2713 WEIGHT:" : "\u26A0 WEIGHT:"}</span> {ins.wN.toFixed(1)}kg avg vs {ins.wP.toFixed(1)}kg prev — {ins.wN < ins.wP ? "trending down." : "check deficit."}</div>}
          {ins.prot != null && <div style={{ marginBottom: 4 }}><span style={{ color: ins.prot >= 140 ? C.green : C.red, fontWeight: 700 }}>{ins.prot >= 140 ? "\u2713 PROTEIN:" : "\u2717 PROTEIN:"}</span> {ins.prot.toFixed(0)}g avg. {ins.prot >= 140 ? "On track." : "Under target."}</div>}
          <div><span style={{ color: streak.thisWeek >= 5 ? C.green : C.orange, fontWeight: 700 }}>{streak.thisWeek >= 5 ? "\u2713" : "\u26A0"} CONSISTENCY:</span> {streak.thisWeek}/6 sessions this week.</div>
        </div>
      </Card>}
    </div>
  );
});
