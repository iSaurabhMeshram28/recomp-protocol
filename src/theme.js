/* ═══════════════ THEME ═══════════════ */
export const C = {
  bg:"#0a0a12",surface:"#101020",surfaceHi:"#171730",
  border:"rgba(255,255,255,0.055)",borderHi:"rgba(255,255,255,0.1)",
  text:"#e4e4ef",textDim:"rgba(255,255,255,0.38)",textMid:"rgba(255,255,255,0.58)",
  accent:"#635bff",accentDim:"rgba(99,91,255,0.1)",accentSolid:"rgba(99,91,255,0.25)",
  green:"#34d399",greenDim:"rgba(52,211,153,0.1)",
  orange:"#f59e0b",orangeDim:"rgba(245,158,11,0.1)",
  red:"#ef4444",redDim:"rgba(239,68,68,0.1)",
  pink:"#ec4899",violet:"#8b5cf6",yellow:"#facc15",
};

export const F = "'IBM Plex Mono','JetBrains Mono',monospace";

export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${C.bg};overflow-x:hidden}
input::placeholder,textarea::placeholder{color:rgba(255,255,255,0.2)}
select option{background:${C.bg};color:${C.text}}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:3px}
@keyframes fadeIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
@keyframes prFlash{0%{box-shadow:0 0 0 0 rgba(250,204,21,.5)}70%{box-shadow:0 0 0 12px rgba(250,204,21,0)}100%{box-shadow:0 0 0 0 rgba(250,204,21,0)}}
.rc-app{font-family:${F};background:${C.bg};color:${C.text};min-height:100vh;display:flex;flex-direction:column}
.rc-header{padding:14px 16px 10px;border-bottom:1px solid ${C.border}}
.rc-body{flex:1;display:flex;flex-direction:column;padding-bottom:56px}
.rc-page{padding:12px 14px 20px;flex:1;animation:slideUp .25s ease}
.rc-nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:${C.surface};border-top:1px solid ${C.border};z-index:50}
.rc-nav button{flex:1;padding:8px 2px 10px;text-align:center;font-size:8px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:${C.textDim};background:none;border:none;border-top:2px solid transparent;cursor:pointer;font-family:${F};transition:.2s}
.rc-nav button.active{color:${C.accent};border-top-color:${C.accent}}
.rc-nav button:hover{color:${C.text}}
.rc-sidebar{display:none}
@media(min-width:640px){.rc-page{padding:18px 24px 28px;max-width:720px;margin:0 auto;width:100%}.rc-header{padding:18px 24px 12px}.g2{grid-template-columns:1fr 1fr!important}.g3{grid-template-columns:1fr 1fr 1fr!important}.g4{grid-template-columns:repeat(4,1fr)!important}}
@media(min-width:960px){.rc-app{flex-direction:row}.rc-sidebar{display:flex;flex-direction:column;width:220px;min-width:220px;background:${C.surface};border-right:1px solid ${C.border};height:100vh;position:sticky;top:0;padding:20px 0}.rc-sb-brand{padding:0 18px 16px;border-bottom:1px solid ${C.border};margin-bottom:4px}.rc-sidebar button{display:flex;align-items:center;gap:10px;width:100%;padding:10px 18px;font-size:10px;font-weight:600;letter-spacing:.4px;color:${C.textDim};background:none;border:none;cursor:pointer;font-family:${F};text-align:left;transition:.15s;border-left:3px solid transparent}.rc-sidebar button:hover{color:${C.text};background:rgba(255,255,255,0.03)}.rc-sidebar button.active{color:${C.accent};background:${C.accentDim};border-left-color:${C.accent}}.rc-nav{display:none}.rc-body{flex:1;overflow-y:auto;height:100vh;padding-bottom:0}.rc-header{padding:20px 28px 14px}.rc-page{padding:20px 28px 36px;max-width:900px}.g2{grid-template-columns:1fr 1fr!important}.g3{grid-template-columns:1fr 1fr 1fr!important}}
@media(min-width:1200px){.rc-sidebar{width:250px;min-width:250px}.rc-page{max-width:1000px;padding:24px 36px 44px}}
`;
