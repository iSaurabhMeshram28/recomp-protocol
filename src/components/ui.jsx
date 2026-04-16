import { C, F } from "../theme";

export const Card = ({ children, style, onClick }) => (
  <div onClick={onClick} style={{ background: C.surface, borderRadius: 10, padding: 14, marginBottom: 10, border: `1px solid ${C.border}`, transition: "border-color .15s", ...style }}>{children}</div>
);

export const Title = ({ children }) => (
  <div style={{ fontSize: 10, fontWeight: 700, color: C.accent, marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>{children}</div>
);

export const Sec = ({ children }) => (
  <div style={{ fontSize: 9, fontWeight: 700, color: C.textMid, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
    <span>{children}</span><div style={{ flex: 1, height: 1, background: C.border }} />
  </div>
);

export const Tag = ({ color: c, children }) => (
  <span style={{ display: "inline-block", padding: "2px 7px", borderRadius: 4, fontSize: 8, fontWeight: 700, background: `${c}18`, color: c, marginRight: 3 }}>{children}</span>
);

export const Row = ({ children, style }) => (
  <div style={{ display: "flex", gap: 8, marginBottom: 8, ...style }}>{children}</div>
);

export const Bar = ({ value: v, max: m, color: c, h = 5 }) => (
  <div style={{ width: "100%", height: h, borderRadius: 3, background: "rgba(255,255,255,0.05)" }}>
    <div style={{ width: `${Math.min((v / m) * 100, 100)}%`, height: "100%", borderRadius: 3, background: c, transition: "width .4s" }} />
  </div>
);

export function Inp({ label, value, onChange, type = "number", placeholder, unit, step, style: st }) {
  return (
    <div style={{ flex: 1, minWidth: 0, ...st }}>
      {label && <label style={{ display: "block", fontSize: 8, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, color: C.textDim, marginBottom: 3 }}>{label}</label>}
      <div style={{ position: "relative" }}>
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} step={step || "any"}
          style={{ width: "100%", padding: "9px 10px", paddingRight: unit ? 32 : 10, background: C.surfaceHi, border: `1px solid ${C.borderHi}`, borderRadius: 6, color: C.text, fontSize: 13, fontFamily: F, outline: "none", boxSizing: "border-box", transition: "border-color .2s" }}
          onFocus={e => e.target.style.borderColor = C.accent} onBlur={e => e.target.style.borderColor = C.borderHi} />
        {unit && <span style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", fontSize: 9, color: C.textDim, pointerEvents: "none" }}>{unit}</span>}
      </div>
    </div>
  );
}

export function Sel({ label, value, onChange, options }) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      {label && <label style={{ display: "block", fontSize: 8, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, color: C.textDim, marginBottom: 3 }}>{label}</label>}
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ width: "100%", padding: "9px 10px", background: C.surfaceHi, border: `1px solid ${C.borderHi}`, borderRadius: 6, color: C.text, fontSize: 13, fontFamily: F, outline: "none", boxSizing: "border-box", appearance: "none", cursor: "pointer" }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function Btn({ children, primary, onClick, disabled, small, style: st }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ width: small ? "auto" : "100%", padding: small ? "7px 14px" : "11px", background: primary ? C.accent : "transparent", color: primary ? "#fff" : C.textDim, border: primary ? "none" : `1px solid ${C.borderHi}`, borderRadius: 7, fontSize: small ? 10 : 11, fontWeight: 700, fontFamily: F, cursor: disabled ? "not-allowed" : "pointer", letterSpacing: .4, textTransform: "uppercase", opacity: disabled ? .5 : 1, transition: ".15s", ...st }}>{children}</button>
  );
}
