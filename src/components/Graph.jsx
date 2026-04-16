import { memo } from "react";
import { C } from "../theme";

export const Graph = memo(function Graph({ data, dataKey, color, label, unit, height: h = 120 }) {
  if (!data || data.length < 2) return <div style={{ background: C.surface, borderRadius: 10, padding: 14, border: `1px solid ${C.border}`, textAlign: "center", color: C.textDim, fontSize: 10, minHeight: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>{label}: Need 2+ entries</div>;
  const vals = data.map(d => d[dataKey]).filter(v => v != null && !isNaN(v));
  if (vals.length < 2) return null;
  const mn = Math.min(...vals), mx = Math.max(...vals), rng = mx - mn || 1, w = 300, pX = 30, pY = 18;
  const pts = vals.map((v, i) => ({ x: pX + (i / (vals.length - 1)) * (w - pX * 2), y: pY + (1 - (v - mn) / rng) * (h - pY * 2.5), v }));
  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const trend = vals[vals.length - 1] - vals[0]; const td = trend < -.01 ? "\u2193" : trend > .01 ? "\u2191" : "\u2192";
  const tc = dataKey === "weight" ? (trend < 0 ? C.green : C.red) : (trend > 0 ? C.green : C.orange);
  return (
    <div style={{ background: C.surface, borderRadius: 10, padding: "12px 14px", border: `1px solid ${C.border}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
        <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: C.textDim }}>{label}</span>
        <span style={{ fontSize: 10, fontWeight: 700, color: tc }}>{td} {Math.abs(trend).toFixed(1)}{unit}</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto", maxHeight: 150 }}>
        <defs><linearGradient id={`g-${dataKey}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".2" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        {[0, .5, 1].map(p => { const yy = pY + p * (h - pY * 2.5); return <line key={p} x1={pX} y1={yy} x2={w - pX} y2={yy} stroke={C.border} strokeDasharray="3,3" /> })}
        <path d={`${pathD} L${pts[pts.length - 1].x},${h - pY} L${pts[0].x},${h - pY} Z`} fill={`url(#g-${dataKey})`} />
        <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r="4" fill={C.bg} stroke={color} strokeWidth="2" /><text x={p.x} y={p.y - 10} textAnchor="middle" fill={C.text} fontSize="8" fontWeight="700">{p.v}</text><text x={p.x} y={h - 3} textAnchor="middle" fill={C.textDim} fontSize="7">{data[i]?.label || ""}</text></g>)}
      </svg>
    </div>
  );
});
