import React, { useMemo, useState, useEffect } from "react";
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Download, Flag, LogOut, Repeat2, X, Moon, Sun, Stethoscope, LayoutGrid, User, Settings, Save, KeyRound } from "lucide-react";
import {
  CPU_WISH_SHIFT,
  addDays,
  adjacentShift,
  blanksBefore,
  cpuCrossReason,
  daysBetween,
  daysInMonth,
  dayDelta,
  doctorNames,
  emptyA,
  emptyCPU,
  groupRanges,
  hasDoc,
  hdConflict,
  holidaysRLP,
  initAvail,
  isPast,
  isPastDay,
  isSat,
  isSpecial,
  isSun,
  isWknd,
  isoDate,
  monthKey,
  monthLong,
  sameDayKind,
  schedule,
  scheduleCPU,
  votes,
  wdShort,
} from "./rules";

// Monochrome, so the tab bar carries no colour of its own.
const HeartActivity = ({size=24, ...rest}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...rest}><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>;
// A case reads at 14px where the lucide palm turns to a blob.
const UrlaubIcon = ({size=24, ...rest}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...rest}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></svg>;
const Plus = ({size=24, ...rest}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...rest}><path d="M5 12h14"/><path d="M12 5v14"/></svg>;

const PauseIcon = ({size=24, ...rest}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>;
const TrashIcon = ({size=24, ...rest}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...rest}><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 6"/></svg>;
const PlayIcon = ({size=24, ...rest}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}><path d="M7 4.5v15a1 1 0 0 0 1.5.87l12-7.5a1 1 0 0 0 0-1.74l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>;

// ─── Doctor roster ────────────────────────────────────────────────────────────

const doctorsSeed = [
  { name: "Al Hourani",    email: "alhourani",     password: "1234", role: "doctor" },
  { name: "Antepara",      email: "antepara",      password: "1234", role: "doctor" },
  { name: "Archvadze",     email: "archvadze",     password: "1234", role: "doctor" },
  { name: "Asatiani",      email: "asatiani",      password: "1234", role: "doctor" },
  { name: "Basaric",      email: "basaric",       password: "1234", role: "doctor" },
  { name: "Dangadze",      email: "dangadze",      password: "1234", role: "doctor" },
  { name: "El Harchali",   email: "elharchali",    password: "1234", role: "doctor" },
  { name: "Hamzeh",        email: "hamzeh",        password: "1234", role: "doctor" },
  { name: "Höfgen",        email: "hoefgen",       password: "1234", role: "doctor" },
  { name: "Hushi",         email: "hushi",         password: "1234", role: "doctor" },
  { name: "Ibrahim",       email: "ibrahim",       password: "1234", role: "doctor" },
  { name: "Klein",         email: "klein",         password: "1234", role: "doctor" },
  { name: "Mamulaishvili", email: "mamulaishvili", password: "1234", role: "doctor" },
  { name: "Moussa",        email: "moussa",        password: "1234", role: "doctor" },
  { name: "Naigambi",      email: "naigambi",      password: "1234", role: "doctor" },
  { name: "Natchkebia",    email: "natchkebia",    password: "1234", role: "doctor" },
  { name: "Nguyen",        email: "nguyen",        password: "1234", role: "doctor" },
  { name: "Niño",          email: "nino",          password: "1234", role: "doctor" },
  { name: "Osipova",       email: "osipova",       password: "1234", role: "doctor" },
  { name: "Rahal",         email: "rahal",         password: "1234", role: "doctor" },
  { name: "Razouk",        email: "razouk",        password: "1234", role: "doctor" },
  { name: "Reichling",     email: "reichling",     password: "1234", role: "doctor" },
  { name: "Schönbeck",     email: "schoenboeck",   password: "1234", role: "doctor" },
  { name: "Shenavai",      email: "shenavai",      password: "1234", role: "doctor" },
  { name: "Admin",         email: "admin",         password: "1234", role: "admin"  },
];

// ─── Codes ───────────────────────────────────────────────────────────────────

const CODES = {
  "":  { label: "Verfügbar",              bg: "#f8fafc", text: "#475569", border: "#e2e8f0", active: "#e2e8f0" },
  Vd:  { label: "Visitendienst",          bg: "#fff7ed", text: "#9a3412", border: "#fed7aa", active: "#f97316" },
  DW:  { label: "Dienstwunsch (Wochentag)", bg: "#eff6ff", text: "#1e40af", border: "#bfdbfe", active: "#3b82f6" },
  TW:  { label: "Tagdienstwunsch (WE)",   bg: "#f0f9ff", text: "#0c4a6e", border: "#bae6fd", active: "#0284c7" },
  NW:  { label: "Nachtdienstwunsch (WE)", bg: "#f5f3ff", text: "#4c1d95", border: "#ddd6fe", active: "#7c3aed" },
  DT:  { label: "Wochenende Tagdienst",   bg: "#f0f9ff", text: "#0c4a6e", border: "#bae6fd", active: "#0284c7" },
  DN:  { label: "Wochenende Nachtdienst", bg: "#f5f3ff", text: "#4c1d95", border: "#ddd6fe", active: "#7c3aed" },
  U:   { label: "Urlaub / Überstunden",   bg: "#fdf4ff", text: "#6b21a8", border: "#e9d5ff", active: "#9333ea" },
  kD:  { label: "Dienst unerwünscht",     bg: "#fff1f2", text: "#9f1239", border: "#fecdd3", active: "#e11d48" },
};

// CPU wishes. FD and SD mirror the two real CPU shifts; Frei is the CPU
// counterpart of kD. Colours follow the CPU calendar's blue-grey ramp.
const CPU_CODES = {
  "":   { label: "Verfügbar",          bg: "#f8fafc", text: "#475569", border: "#e2e8f0", active: "#e2e8f0" },
  FD:   { label: "Frühdienstwunsch",   bg: "#eef3f8", text: "#2d5e8a", border: "#cfdeee", active: "#2d5e8a" },
  SD:   { label: "Spätdienstwunsch",   bg: "#dfe6ed", text: "#243b53", border: "#9fb3c8", active: "#243b53" },
  WD:   { label: "Wochenenddienst",    bg: "#eef3f8", text: "#2d5e8a", border: "#cfdeee", active: "#2d5e8a" },
  HD:   { label: "Hausdienstwunsch (INN2)", bg: "#ecfeff", text: "#155e75", border: "#a5f3fc", active: "#06b6d4" },
  Frei: { label: "Dienst unerwünscht", bg: "#fff1f2", text: "#9f1239", border: "#fecdd3", active: "#e11d48" },
};

// ─── CPU (Chest Pain Unit) ──────────────────────────────────────────────────

// Rotations take a doctor off night-shift planning for the month.
const ROTATION_KINDS = ["CPU","Intensiv","ZNA"]; // mutually exclusive
// Short labels keep the matrix narrow; the menu and tooltips spell them out.
const ROTATION_SHORT = { CPU:"CPU", Intensiv:"ICU", ZNA:"ZNA", Pause:"Pause" };
// The + looks the same for every doctor; the badge beside the name is the only
// status marker. Pause alone tints it, because a paused row has no other cue.
const MENU_PILL = {display:"inline-flex",alignItems:"center",gap:5,height:22,borderRadius:6,
  cursor:"pointer",fontSize:10,fontWeight:600,letterSpacing:".01em",padding:"0 9px",
  fontFamily:"inherit",whiteSpace:"nowrap",transition:"background .12s,border-color .12s"};
const MENU_TINT = {
  rotation:{bg:"#f1f6fc",bd:"#dbe8f6",fg:"#2d5e8a",hv:"#e4eff9"},
  pause:   {bg:"#fdf6ee",bd:"#f3e2cd",fg:"#9a5b24",hv:"#f9ecdc"},
  resume:  {bg:"#f0fbf3",bd:"#d2efdb",fg:"#15803d",hv:"#e0f6e7"},
  remove:  {bg:"#fdf3f3",bd:"#f7d9d9",fg:"#c53030",hv:"#fbe6e6"},
};
const PLUS_STYLE = {
  base:   {bg:"#f0f9ff",fg:"#0284c7",bd:"#bae6fd"},
  paused: {bg:"#fff7ed",fg:"#c2410c",bd:"#fed7aa"},
};
// CPU, ICU and ZNA are one family: the hue tells them apart, the tone does not.
// Each pair below was solved to the same measured luminance (bg .900, fg .076,
// ~7.5:1 contrast), so no badge reads louder than its neighbours.
const ROTATION_STYLE = {
  CPU:     {bg:"#f0f4f9",fg:"#36506d",bd:"#d5e0ec"},   // blue   (hue 212)
  Intensiv:{bg:"#eaf6f7",fg:"#265558",bd:"#c5e4e7"},   // teal   (hue 184)
  ZNA:     {bg:"#f7f4e9",fg:"#5a4d25",bd:"#e7dec5"},   // yellow (hue 45)
  Pause:   {bg:"#fff7ed",fg:"#c2410c",bd:"#fed7aa"},
};

const URLAUB_TOTAL = 31; // days per year
// The Urlaubskarte is issued per calendar year: it always prints that year and
// the leave approved within it, whichever month the doctor is viewing.
// Bump this one line when the next year's cards go out.
const URLAUBSKARTE_JAHR = 2027;
const EMPTY_DAYS = []; // stable identity, so an empty selection never re-renders
// Staffing pressure per day: calm at 1-2, warning at 3-4, critical from 5.
const URLAUB_MAX_PARALLEL = 5; // 5 or more away on one day is critical
function urlaubLoadStyle(n){
  if(!n)        return {background:"#fff",      color:"#d1d5db"};
  if(n===1)     return {background:"#f0fdf4",   color:"#15803d"};
  if(n===2)     return {background:"#dcfce7",   color:"#15803d"};
  if(n===3)     return {background:"#fef9c3",   color:"#a16207"};
  if(n===4)     return {background:"#fde047",   color:"#713f12"};
  return             {background:"#dc2626",   color:"#fff"};      // 5+
}
const MONTH_NAMES = Array.from({length:12},(_,i)=>
  new Intl.DateTimeFormat("de-DE",{month:"long"}).format(new Date(2020,i,1)));
// Preview stores nothing: requests live only in the open page.
const USE_CLOUD = false;
const cpuDoctors_INIT = ["Asatiani", "Brenzel", "Nguyen", "Osipova", "Rahal"];

// ─── Styles ───────────────────────────────────────────────────────────────────

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
  :root{color-scheme:light}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Inter',sans-serif;background:#f6f7f9;color:#121826;-webkit-font-smoothing:antialiased}
  /* Every form control states its own colours, so no OS theme can hide text. */
  input,select,textarea,option{color:#121826;background-color:#fff}
  option{color:#121826}
  .app{min-height:100vh;background:#f6f7f9;max-width:100vw;overflow-x:hidden}

  /* Login */
  .lw{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0a0a0a}
  .lc{background:#fff;border-radius:16px;padding:36px;width:100%;max-width:380px}
  .ll{width:48px;height:48px;background:#121826;border-radius:12px;display:flex;align-items:center;justify-content:center;margin:0 auto 18px}
  .ll svg{color:#fff}
  .lt{font-size:22px;font-weight:600;text-align:center;color:#121826;letter-spacing:-.03em}
  .ls{font-size:13px;color:#6b7280;text-align:center;margin:4px 0 24px}
  .fl{display:block;font-size:11px;font-weight:500;color:#6b7280;margin-bottom:5px;text-transform:uppercase;letter-spacing:.06em}
  .fi{width:100%;padding:10px 13px;border:1px solid #e5e7eb;border-radius:8px;font-size:14px;font-family:inherit;outline:none;background:#fafafa;color:#121826;transition:border-color .15s}
  .fi:focus{border-color:#121826;background:#fff}
  .fm{margin-bottom:12px}
  .lbtn{width:100%;padding:11px;background:#121826;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:500;font-family:inherit;cursor:pointer;letter-spacing:.01em;transition:background .15s,transform .1s;margin-top:4px}
  .lbtn:hover{background:#1e2a3d}
  .lbtn:active{transform:scale(.98)}
  .lerr{background:#fef2f2;color:#dc2626;border-radius:7px;padding:9px 12px;font-size:13px;margin-bottom:10px}
  .lhint{background:#f9fafb;border:1px solid #f3f4f6;border-radius:8px;padding:11px 13px;font-size:11px;color:#6b7280;margin-top:12px;line-height:1.9;font-family:'JetBrains Mono',monospace}

  /* Nav */
  .nav{background:#121826;color:#fff;padding:0 20px;display:flex;align-items:center;justify-content:space-between;height:54px;position:sticky;top:0;z-index:100}
  .nav-center{font-size:15px;font-weight:600;color:#fff;letter-spacing:.01em;position:absolute;left:50%;transform:translateX(-50%);pointer-events:none}
  .nb{display:flex;align-items:center;gap:10px}
  .nl{width:30px;height:30px;background:#374151;border-radius:7px;display:flex;align-items:center;justify-content:center}
  .nt{font-size:15px;font-weight:600;letter-spacing:-.02em}
  .nr{display:flex;align-items:center;gap:6px}
  .nu{font-size:12px;color:#9ca3af;padding:0 6px}
  .nbadge{font-size:11px;padding:3px 9px;background:#1e2a3d;color:#9ca3af;border-radius:20px;border:1px solid #374151}
  .nbadge.ok{background:rgba(20,83,45,.25);color:#4ade80;border-color:#166534}
  .navbtn{display:flex;align-items:center;gap:6px;background:#1e2a3d;border:1px solid #374151;color:#d1d5db;padding:6px 12px;border-radius:7px;font-size:12px;font-weight:500;font-family:inherit;cursor:pointer;transition:background .12s,color .12s;white-space:nowrap}
  .navbtn:hover{background:#374151;color:#fff}
  .navbtn svg{flex-shrink:0}

  /* Month bar */
  .mb{background:#fff;border-bottom:1px solid #f3f4f6;padding:10px 20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
  .mbt{font-size:20px;font-weight:600;color:#121826;letter-spacing:-.03em}
  .mac{display:flex;align-items:center;gap:6px}

  /* Buttons */
  .btn{display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:7px;font-size:12px;font-weight:500;font-family:inherit;cursor:pointer;transition:all .12s;border:1px solid transparent;white-space:nowrap}
  .bn{background:#121826;color:#fff;border-color:#121826}
  .bn:hover{background:#1e2a3d}
  .bn:disabled{opacity:.4;cursor:not-allowed}
  .bg{background:#fff;border-color:#e5e7eb;color:#374151}
  .bg:hover{background:#f9fafb;border-color:#d1d5db}
  .bsm{padding:5px 10px;font-size:11px}
  /* The one action on a calendar card, so it carries weight the plain .bg buttons don't. */
  .dlbtn{display:inline-flex;align-items:center;gap:7px;background:#243b53;color:#fff;border:1px solid #243b53;padding:7px 14px;border-radius:8px;font-size:12px;font-weight:600;font-family:inherit;letter-spacing:.01em;cursor:pointer;white-space:nowrap;box-shadow:0 1px 2px rgba(36,59,83,.18);transition:background .14s,box-shadow .14s,transform .14s}
  .dlbtn:hover{background:#334e68;box-shadow:0 3px 8px rgba(36,59,83,.26);transform:translateY(-1px)}
  .dlbtn:active{transform:translateY(0);box-shadow:0 1px 2px rgba(36,59,83,.2)}
  .dlbtn svg{flex-shrink:0;opacity:.92}
  /* Title row: name, hairline, month. The month is read as often as the name, so it is sized like it. */
  .cal-h{display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap}
  .cal-t{font-size:15px;font-weight:700;letter-spacing:-.01em}
  .cal-sep{width:1px;height:15px;background:#dde3ea;flex-shrink:0}
  .cal-m{font-size:14px;font-weight:600;color:#334e68;letter-spacing:-.01em}
  /* Section heading: name, hairline, month — one shape for every section. */
  .sec-h{display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap}
  .sec-t{font-size:16px;font-weight:700;letter-spacing:-.01em;display:flex;align-items:center;gap:9px}
  .sec-sep{width:1px;height:17px;background:#dde3ea;flex-shrink:0}
  .sec-m{font-size:15px;font-weight:600;color:#334e68;letter-spacing:-.01em}
  .bgreen{background:#f0fdf4;color:#166534;border-color:#bbf7d0}
  .bgreen:hover{background:#dcfce7}
  .bred{background:#fef2f2;color:#dc2626;border-color:#fecaca}
  .bred:hover{background:#fee2e2}
  .bpurple{background:#f5f3ff;color:#5b21b6;border-color:#ddd6fe}
  .bpurple:hover{background:#ede9fe}

  /* Toast */
  .toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#121826;color:#fff;padding:10px 20px;border-radius:30px;font-size:13px;font-weight:500;z-index:999;display:flex;align-items:center;gap:8px;pointer-events:none}

  /* Tabs */
  .tbar{background:#fff;padding:0 20px;border-bottom:1px solid #eceff3;display:flex;gap:2px}
  /* One weight at every state: a 500->700 jump reflows the label and the row
     twitches on each click. The indicator carries the state instead. */
  .tab{position:relative;padding:12px 16px 13px;font-size:13px;font-weight:600;color:#6b7280;cursor:pointer;background:none;border:none;font-family:inherit;display:flex;align-items:center;gap:7px;letter-spacing:-.005em;border-radius:8px 8px 0 0;transition:color .15s ease,background .15s ease}
  .tab svg{color:#9aa3af;transition:color .15s ease}
  .tab:hover{color:#243b53;background:#fbfcfd}
  .tab:hover svg{color:#64748b}
  /* The underline is drawn, not a border, so it can grow from the centre and
     sit flush on the bar's hairline without nudging the text. */
  .tab::after{content:"";position:absolute;left:12px;right:12px;bottom:-1px;height:2px;border-radius:2px 2px 0 0;background:#243b53;transform:scaleX(0);transition:transform .2s cubic-bezier(.4,0,.2,1)}
  .tab.on{color:#121826;background:#f2f6f9}
  .tab.on svg{color:#243b53}
  .tab.on::after{transform:scaleX(1)}
  .tab:focus-visible{outline:2px solid #2d5e8a;outline-offset:-3px}
  /* Inline, so it can never overlap the tab's rounded corner. */
  .tbadge{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 5px;background:#dc2626;color:#fff;font-size:10px;font-weight:700;border-radius:9px;line-height:1;letter-spacing:0}

  /* Content */
  .cnt{padding:18px 20px;max-width:1400px;margin:0 auto}

  /* Calendar grid */
  .ch{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-bottom:3px}
  .cwd{text-align:center;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#fff;padding:6px 0;background:#121826;border-radius:5px}
  .cwd .wd-full{display:inline}
  .cwd .wd-short{display:none}
  .cgrid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}

  /* Calendar cells — weekday default */
  .cc{background:#f4f5f7;border:1px solid #eaecf0;border-radius:10px;padding:0;min-height:116px;display:flex;flex-direction:column;overflow:visible;position:relative}
  /* Grey bar at the top for weekend/holiday fills whole header area */
  .cc-head{padding:7px 9px 5px;display:flex;align-items:center;justify-content:space-between}
  .cc-body{padding:0 9px 8px;display:flex;flex-direction:column;gap:3px;flex:1}
  .cc.wknd .cc-head{background:#dde0ed}
  .cc.wknd{background:#eceef7;border-color:#d5d9ee}
  .cc.tod{border-color:#121826;box-shadow:0 0 0 1px #121826}
  .cc.mine{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb}
  .cc.flagged{border-color:#f97316}
  .dn{font-size:12px;font-weight:600;color:#121826;display:flex;align-items:center;justify-content:space-between;width:100%}
  .tdot{width:5px;height:5px;background:#121826;border-radius:50%;flex-shrink:0}
  .mchip{font-size:8px;font-weight:600;color:#2563eb;background:#dbeafe;border-radius:20px;padding:1px 5px}
  .htag{font-size:8px;font-weight:600;color:#243b53;background:#dfe6ed;border-radius:3px;padding:2px 5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-bottom:1px}

  /* Shift pills */
  .sp{border-radius:6px;padding:3px 6px;font-size:10px;font-weight:500;display:flex;align-items:center;gap:3px;line-height:1.3}
  .sp .sl{font-size:8px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;opacity:.65;flex-shrink:0}
  .sp .sn{font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  /* Both Frühdienste on one line. Each name takes only the width it needs
     (flex:0 1 auto) rather than half the row, so a long surname beside a short
     one still fits; they shrink only when the pair genuinely overflows. */
  .sp2{padding:3px 4px;gap:2px}
  .sp2 .sn{flex:0 1 auto;min-width:0}
  .sp2 .spsep{flex-shrink:0;opacity:.4;font-weight:600}
  .pairfb{display:none}   /* narrow-screen fallback for a paired day */
  .svd{background:#fff7ed;color:#9a3412;border:1px solid #fed7aa}
  .std{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
  .snd{background:#f5f3ff;color:#5b21b6;border:1px solid #ddd6fe}
  .ol{opacity:.4;font-style:italic}
  .dtxt{font-size:8px;color:#9ca3af;margin-top:1px}
  .fbanner{background:#fff7ed;border-radius:5px;padding:2px 6px;font-size:8px;font-weight:600;color:#c2410c;display:flex;align-items:center;gap:3px;margin-top:1px}
  .rcbtn{margin-top:auto;padding:4px;background:#f9fafb;color:#374151;border:1px solid #e5e7eb;border-radius:6px;font-size:8px;font-weight:500;font-family:inherit;cursor:pointer;width:100%;transition:background .1s;margin:4px 9px 8px;width:calc(100% - 18px)}
  .rcbtn:hover{background:#f3f4f6}
  .rcbtn.rca{background:#fef2f2;color:#991b1b;border-color:#fecaca}
  .sickbtn{padding:4px;background:#fef2f2;color:#dc2626;border:1px solid #fecaca;border-radius:6px;font-size:8px;font-weight:600;cursor:pointer;width:calc(100% - 18px);margin:2px 9px 8px;transition:background .1s;font-family:inherit}
  .sickbtn:hover{background:#fee2e2}
  .sickbanner{background:#fef2f2;border:1px solid #fecaca;border-radius:5px;padding:3px 6px;font-size:8px;font-weight:600;color:#dc2626;display:flex;align-items:center;gap:3px}
  .cc.sick{border-color:#ef4444 !important;box-shadow:0 0 0 1.5px #ef4444 !important}
  .sickcard{background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:11px 13px}
  .sickcard.covered{background:#f0fdf4;border-color:#bbf7d0}
  .ban{border-radius:8px;padding:11px 14px;font-size:13px;margin-bottom:14px;display:flex;align-items:center;gap:8px;border:1px solid}
  .banb{background:#eff6ff;color:#1d4ed8;border-color:#bfdbfe}
  .bang{background:#f0fdf4;color:#166534;border-color:#bbf7d0}
  .bana{background:#f0f4f8;color:#243b53;border-color:#c8d6e5}

  /* Votes */
  .vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:7px}
  .vc{background:#fff;border:1px solid #f3f4f6;border-radius:9px;padding:9px}
  .vd{font-size:11px;font-weight:600;color:#121826;margin-bottom:5px}
  .vs{width:100%;padding:5px 7px;border:1px solid #e5e7eb;border-radius:6px;font-size:11px;font-family:inherit;outline:none;cursor:pointer;color:#121826;background:#fff}
  .vs:focus{border-color:#121826}

  /* Admin cards */
  .sc{background:#fff;border:1px solid #f3f4f6;border-radius:12px;padding:18px;margin-bottom:14px}
  .stit{font-size:14px;font-weight:600;color:#121826;margin-bottom:3px;display:flex;align-items:center;gap:7px}
  .ssub{font-size:12px;color:#6b7280;margin-bottom:14px}
  .aarow{display:flex;flex-wrap:wrap;gap:7px}

  /* Admin cal cells */
  .acc{background:#fff;border:1px solid #f3f4f6;border-radius:8px;padding:7px;min-height:152px;display:flex;flex-direction:column;gap:4px}
  .acc.sel{border-color:#121826;box-shadow:0 0 0 1px #121826}
  .sblk{border-radius:6px;padding:5px 7px}
  .svdb{background:#fff7ed}
  .stdb{background:#eff6ff}
  .sndb{background:#f5f3ff}
  .sbh{display:flex;align-items:center;justify-content:space-between;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px}
  .sbh.v{color:#c2410c}
  .sbh.t{color:#1d4ed8}
  .sbh.n{color:#5b21b6}
  .ssel{width:100%;padding:3px 5px;border:1px solid #e5e7eb;border-radius:4px;font-size:10px;font-family:inherit;background:#fff;color:#121826;cursor:pointer}
  /* Früh 1 and Früh 2 on one line. min-width:0 lets the selects shrink inside
     the flex row instead of forcing the day cell wider. */
  .rmv{background:none;border:none;cursor:pointer;opacity:.45;color:inherit;display:flex;align-items:center;padding:0;transition:all .12s}
  .rmv:hover{opacity:1;color:#dc2626}
  .rmv:hover{opacity:1}
  .swpbtn{margin-top:auto;padding:6px 10px;background:#fff;border:1px solid #dfe3e8;border-radius:7px;font-size:10px;font-weight:600;letter-spacing:.01em;font-family:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;color:#4a5a6a;transition:background .12s,border-color .12s,color .12s}
  .swpbtn:hover{background:#f4f7fa;border-color:#c8d6e5;color:#243b53}
  /* armed: this is the day being moved */
  .swpbtn.arm{background:#243b53;border-color:#243b53;color:#fff}
  .swpbtn.arm:hover{background:#31506e;border-color:#31506e}
  /* every other day is now a drop target */
  .swpbtn.tgt{background:#f0f4f8;border-color:#9fb3c8;color:#243b53}
  .swpbtn.tgt:hover{background:#dfe6ed;border-color:#7a93ab}
  /* a day of the other kind cannot take this shift */
  .swpbtn.off{background:#fafbfc;border-color:#edf0f3;color:#c2c8d0;cursor:not-allowed}
  .swpbtn.off:hover{background:#fafbfc;border-color:#edf0f3;color:#c2c8d0}
  .avdbtn{padding:4px 7px;background:#fff7ed;border:1px dashed #fed7aa;border-radius:5px;font-size:9px;font-weight:500;font-family:inherit;cursor:pointer;color:#c2410c;width:100%;text-align:center}

  /* Matrix */
  .mxw{overflow:auto;border-radius:8px;border:1px solid #f3f4f6}
  .mxt{border-collapse:collapse;width:100%;font-size:10px;white-space:nowrap}
  .mxt th,.mxt td{border:1px solid #f3f4f6;padding:3px 5px}
  .mxt thead th{background:#f9fafb;font-weight:600;text-align:center;color:#6b7280;position:sticky;top:0}
  .mxt thead th:first-child{text-align:left;min-width:105px}
  .mxt tbody td:first-child{background:#fff;position:sticky;left:0;font-weight:500;z-index:1}
  .mxs{display:inline-block;width:34px;padding:2px;border-radius:3px;font-size:10px;text-align:center;font-family:'JetBrains Mono',monospace}

  /* Doctor checks */
  .dcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:5px}
  .dc{display:flex;align-items:center;gap:7px;background:#f9fafb;border-radius:7px;padding:7px 9px;font-size:12px;cursor:pointer}
  .dc input{accent-color:#121826}

  /* Add doctor */
  .adr{display:flex;gap:7px;flex-wrap:wrap}
  .adr input{flex:1;min-width:150px;padding:8px 12px;border:1px solid #e5e7eb;border-radius:7px;font-size:13px;font-family:inherit;outline:none}
  .adr input:focus{border-color:#121826}

  /* Trade */
  .tlist{display:flex;flex-direction:column;gap:7px;margin-top:14px}
  .tcard{background:#f0f4f8;border:1px solid #c8d6e5;border-radius:8px;padding:11px 13px}
  .tcard.ok{background:#f0fdf4;border-color:#bbf7d0}

  /* Legend */
  .leg{display:flex;flex-wrap:wrap;gap:5px}
  .li{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:20px;font-size:11px;font-weight:500;border:1px solid}

  /* Urlaub section */
  .urlaub-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;margin-bottom:16px}
  .urlaub-card{background:#fff;border:1px solid #f3f4f6;border-radius:10px;padding:14px}
  .urlaub-months{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
  .urlaub-month-pill{padding:3px 10px;border-radius:20px;font-size:11px;font-weight:500;cursor:pointer;border:1px solid #e5e7eb;background:#f9fafb;color:#374151;font-family:inherit;transition:all .12s}
  .urlaub-month-pill:hover{border-color:#121826;color:#121826}
  .urlaub-month-pill.uactive{background:#121826;color:#fff;border-color:#121826}
  .urlaub-day-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:8px}
  .urlaub-day{padding:5px 0;text-align:center;font-size:11px;border-radius:5px;cursor:pointer;font-weight:500;color:#374151;background:#f9fafb;border:1px solid #f3f4f6;transition:all .1s}
  .urlaub-day:hover{background:#e5e7eb}
  .urlaub-day.usel{background:#6b21a8;color:#fff;border-color:#6b21a8}
  .urlaub-day.uwknd{background:#f0f0fa;color:#94a3b8}
  .urlaub-day.uwknd.usel{background:#6b21a8;color:#fff}
  .urlaub-day.blank{background:transparent;border-color:transparent;cursor:default}
  .urlaub-summary{background:#fdf4ff;border:1px solid #e9d5ff;border-radius:8px;padding:12px 14px;font-size:13px;color:#6b21a8;display:flex;align-items:center;gap:8px;margin-top:10px}

  /* PDF signature area */
  .sig-area{border:1px dashed #d1d5db;border-radius:8px;padding:18px 14px;text-align:center;color:#9ca3af;font-size:12px;min-height:60px;margin-top:8px}

  ::-webkit-scrollbar{width:4px;height:4px}
  ::-webkit-scrollbar-track{background:transparent}
  ::-webkit-scrollbar-thumb{background:#d1d5db;border-radius:10px}

  /* Approval animation */
  @keyframes slide-down{0%{transform:translateY(-100%);opacity:0}20%{transform:translateY(0);opacity:1}80%{transform:translateY(0);opacity:1}100%{transform:translateY(-100%);opacity:0}}
  .approve-bar{position:fixed;top:0;left:0;right:0;background:#121826;color:#fff;padding:16px 24px;text-align:center;font-size:15px;font-weight:600;z-index:300;animation:slide-down 3s ease-in-out forwards;display:flex;align-items:center;justify-content:center;gap:10px;letter-spacing:.01em}
  @keyframes swap-pulse{0%{box-shadow:0 0 0 0 rgba(22,163,74,.5)}50%{box-shadow:0 0 0 6px rgba(22,163,74,.15)}100%{box-shadow:0 0 0 0 rgba(22,163,74,0)}}
  .swap-flash{animation:swap-pulse .8s ease-in-out 2;border-color:#16a34a !important}
  @keyframes spin{to{transform:rotate(360deg)}}
  .cpu-spinner{width:16px;height:16px;border:2px solid #c8d6e5;border-top-color:#334e68;border-radius:50%;animation:spin .6s linear infinite;display:inline-block}

  /* ── Mobile responsive ── */
  @media(max-width:768px){
    .nav{height:auto;padding:8px 12px;flex-wrap:wrap;gap:6px}
    .nav-center{display:none}
    .nb{gap:6px}
    .nt{font-size:13px}
    .nr{flex-wrap:wrap;gap:4px;justify-content:flex-end}
    .nu{font-size:11px;padding:0 3px}
    .nbadge{font-size:10px;padding:2px 7px}
    .navbtn{padding:5px 8px;font-size:11px;gap:4px}
    .dlbtn{padding:6px 11px;font-size:11px;gap:5px}
    .cal-t{font-size:14px}
    .sec-t{font-size:14px}
    .sec-m{font-size:13px}
    .cal-m{font-size:13px}

    .mb{padding:8px 12px}
    .mbt{font-size:17px}
    .mac{gap:4px}
    .mac .btn{padding:6px 10px;font-size:11px}

    .tbar{padding:0 12px;overflow-x:auto}
    .tab{padding:9px 12px;font-size:12px;gap:4px;white-space:nowrap}
    .tab::after{left:8px;right:8px}

    .cnt{padding:10px;overflow-x:hidden}

    /* User calendar */
    .ch{gap:1px;margin-bottom:1px}
    .cwd{font-size:8px;padding:4px 0;letter-spacing:.04em;border-radius:3px}
    .cwd .wd-full{display:none}
    .cwd .wd-short{display:inline}
    .cgrid{gap:1px}
    .cc{min-height:72px;border-radius:6px;overflow:hidden}
    .cc-head{padding:3px 4px 1px}
    .cc-body{padding:0 3px 3px;gap:1px}
    .dn{font-size:10px}
    .mchip{font-size:6px;padding:1px 4px}
    .htag{font-size:6px;padding:1px 3px}
    .sp{padding:1px 2px;font-size:7px;gap:1px;border-radius:3px}
    /* A cell here is ~50px wide at a 7px font: two names on one line become
       "M… | A…". Below this width the pair gives way to the two original rows,
       which is what this calendar showed before pairing existed. */
    .sp2{display:none}
    .pairfb{display:flex}
    .sp .sn{font-size:7px;overflow:hidden;text-overflow:ellipsis}
    .sp svg{width:6px;height:6px}
    .fbanner{font-size:6px;padding:1px 3px}
    .sickbanner{font-size:6px;padding:1px 3px}
    .rcbtn{font-size:7px;padding:3px;margin:2px 3px 3px;width:calc(100% - 6px)}
    .sickbtn{font-size:7px;padding:3px;margin:2px 3px 3px !important;width:calc(100% - 6px) !important}
    .dtxt{font-size:6px}

    /* Admin calendar — compact for mobile */
    .acc{min-height:80px;padding:3px;gap:1px;border-radius:5px;overflow:hidden}
    .acc strong{font-size:9px !important}
    .acc strong span{font-size:7px !important}
    .sblk{padding:2px 3px;border-radius:3px}
    .sbh{font-size:6px;margin-bottom:1px}
    .sbh span{font-size:6px !important}
    .sbh svg{width:6px;height:6px}
    .ssel{font-size:7px;padding:2px 2px;border-radius:3px;max-width:100%;overflow:hidden;text-overflow:ellipsis}
    .rmv svg{width:6px;height:6px}
    .swpbtn{font-size:7px;padding:2px 4px;gap:2px;border-radius:3px}
    .swpbtn svg{width:7px;height:7px}
    .avdbtn{font-size:7px;padding:3px 4px}

    /* Admin action buttons */
    .aarow{gap:5px;flex-direction:column}
    .aarow button{font-size:12px !important;padding:8px 12px !important;width:100%;justify-content:center;border-radius:7px !important}

    .sc{padding:10px;border-radius:10px;margin-bottom:10px}
    .sec{padding:10px;border-radius:10px;margin-bottom:10px}
    .stit{font-size:13px}
    .ssub{font-size:11px}
    .sec-t{font-size:13px}
    .sec-s{font-size:11px}

    .vgrid{grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:5px}
    .vc{padding:7px}
    .vd{font-size:10px}
    .vs{font-size:10px;padding:4px 6px}

    .wgrid{gap:2px}
    .wcell{padding:4px;min-height:40px;gap:1px}
    .wcell .wday{font-size:10px}
    .wcell .wwd{font-size:7px}
    .wcell .wcode{font-size:8px;padding:1px 4px}
    .code-btns{gap:3px}
    .code-btn{font-size:10px;padding:3px 8px}

    .urlaub-day-grid{gap:1px}
    .urlaub-day{font-size:10px;padding:4px 0}

    .dcs{grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:4px}
    .dc{padding:6px 8px;font-size:11px}
    .adr{gap:5px}
    .adr input{padding:7px 10px;font-size:12px;min-width:120px}

    .leg{gap:4px}
    .li{font-size:10px;padding:3px 7px}
    .li svg{width:8px;height:8px}

    .tlist{gap:5px}
    .tcard,.sickcard{padding:9px 11px;font-size:12px}

    .mxw{font-size:9px}
    .mxt th,.mxt td{padding:2px 3px}
    .mxs{width:28px;font-size:9px}

    .toast{font-size:12px;padding:8px 16px;bottom:16px}
  }

  @media(max-width:380px){
    .nav{padding:6px 8px}
    .navbtn{padding:4px 6px;font-size:10px}
    .dlbtn{padding:5px 9px;font-size:10px}
    .cal-t{font-size:13px}
    .sec-t{font-size:13px}
    .sec-m{font-size:12px}
    .cal-m{font-size:12px}
    .cc{min-height:58px}
    .cc-head{padding:2px 3px 1px}
    .cc-body{padding:0 3px 2px}
    .sp{padding:1px 2px;font-size:6px}
    .mchip{display:none}
    .cwd{font-size:7px;padding:3px 0}
    .acc{min-height:64px;padding:2px;gap:1px}
    .sblk{padding:1px 2px}
    .ssel{font-size:6px;padding:1px 2px}
    .sbh{font-size:5px}
    .sbh span{font-size:5px !important}
    .swpbtn{font-size:6px;padding:2px 3px}
  }
`;

// ─── Component ────────────────────────────────────────────────────────────────

export default function App() {
  const today = new Date();
  const [users, setUsers]             = useState(doctorsSeed);
  const doctors                        = useMemo(()=>doctorNames(users),[users]);
  const [currentUser, setCurrentUser] = useState(null);
  const [email, setEmail]             = useState("");
  const [password, setPassword]       = useState("");
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName]   = useState("");
  const [regPw2, setRegPw2]           = useState("");
  const [loginError, setLoginError]   = useState("");
  const [loginMode, setLoginMode]     = useState("login");
  const [view, setView]               = useState("calendar");
  const [year, setYear]               = useState(today.getFullYear());
  const [month, setMonth]             = useState(today.getMonth());
  const [avail, setAvail]             = useState(()=>initAvail(today.getFullYear(),today.getMonth(),doctorNames(doctorsSeed)));
  const [approvedM, setApprovedM]     = useState({});
  const [genByM, setGenByM]           = useState({});
  const [newDocName, setNewDocName]   = useState("");
  const [newDocEmail, setNewDocEmail] = useState("");
  const [moveFrom, setMoveFrom]       = useState(null);
  const [trades, setTrades]           = useState([]);
  // Krankmeldungen: [{id, monthKey, date, shift, from, status:"open"|"covered", coveredBy}]
  const [sickReports, setSickReports] = useState([]);
  const [toast, setToast]             = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [planGenerated, setPlanGenerated] = useState({});
  const [conflictInfo, setConflictInfo] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(null);
  // Rotations are per month: a doctor on Intensiv/ZNA/Pause in December is
  // back in the pool in January unless set again.
  // CPU shift wishes, kept apart from `avail` so FD/SD never leak into the
  // INN2 matrix or its scheduler. Urlaub still comes from `avail`, shared.
  const [cpuAvail, setCpuAvail] = useState({});
  const [hdMode, setHdMode] = useState(false);   // picking Hausdienst days
  function updateCpuCode(doc,date,code){
    if(!isAdmin&&currentUser?.name!==doc) return;
    if(cpuApprovedM[key]&&!isAdmin){showToast("CPU-Plan ist bereits freigegeben.");return;}
    if(code){
      // Urlaub beats a shift wish, and the INN2 rules apply to the wish too:
      // no Frühdienst after an INN2 night, no Spätdienst alongside INN2.
      // A day already spoken for by Urlaub cannot also carry a wish.
      const uSt=urlaubState(doc,date);
      if(uSt){showToast(uSt==="approved"?"Genehmigter Urlaub an diesem Tag."
        :"An diesem Tag ist bereits Urlaub eingetragen — Urlaub zuerst entfernen.");return;}
      // The HD rules themselves live in rules.js; only their wording lives here.
      const hdC=hdConflict(cpuAvail[doc],date,code);
      if(hdC){
        showToast(
          hdC.kind==="hd-consecutive" ? `Zwei Hausdienste dürfen nicht aufeinander folgen — ${fmtDate(hdC.date)} ist bereits HD.`
          : hdC.kind==="hd-next-day-busy" ? `Nach einem Hausdienst muss der Folgetag frei sein — ${hdC.code} am ${fmtDate(hdC.date)} zuerst entfernen.`
          : `Nach dem Hausdienst am ${fmtDate(hdC.date)} muss dieser Tag frei bleiben.`);
        return;
      }
      const shift=CPU_WISH_SHIFT[code];   // HD has none: it asks for an INN2 duty
      if(shift){
        const reason=cpuCrossReason(doc,date,shift,genByM[key]||assignments,cpuGenByM[key]||{});
        if(reason){showToast(`${doc} ${reason} — ${code} nicht möglich.`);return;}
      }
    }
    setCpuAvail(o=>({...o,[doc]:{...(o[doc]||{}),[date]:code}}));
  }

  // Standing ICU rotations. The early stamp makes them hold in every month;
  // the admin ends one from the matrix like any other rotation.
  const [rotations, setRotations] = useState({
    "Al Hourani":    {type:"Intensiv",from:"2000-01"},
    "Mamulaishvili": {type:"Intensiv",from:"2000-01"},
    "Razouk":        {type:"Intensiv",from:"2000-01"},
  });   // { "Klein": { type:"ZNA", from:"2026-12" } }
  const [cpuMenu, setCpuMenu]     = useState(null); // CPU matrix: doctor whose menu is open
  const [cpuSub, setCpuSub]       = useState(false); // CPU matrix: showing the rotation kinds
  const [cpuConfirm, setCpuConfirm] = useState(null); // CPU matrix: confirming removal from CPU
  const [rotMenu, setRotMenu]     = useState(null); // doctor whose menu is open
  const [rotSub, setRotSub]       = useState(false); // showing the rotation kinds
  const [removedUndo, setRemovedUndo] = useState(null);
  const [tradePickerReq, setTradePickerReq] = useState(null);
  const [tradePickerShifts, setTradePickerShifts] = useState([]);
  const [shiftAction, setShiftAction] = useState(null);
  // Dienst abgeben: [{id, monthKey, date, shift, from, status, takenBy}]
  const [giveaways, setGiveaways] = useState([]);
  // CPU state
  const [cpuGenByM, setCpuGenByM] = useState({});
  const [cpuApprovedM, setCpuApprovedM] = useState({});
  const [cpuSick, setCpuSick] = useState([]);
  const [cpuTrades, setCpuTrades] = useState([]);
  const [cpuDoctors, setCpuDoctors] = useState(cpuDoctors_INIT);
  const [newCpuDoc, setNewCpuDoc] = useState("");
  const [cpuLoading, setCpuLoading] = useState(false);
  const [inn2Loading, setInn2Loading] = useState(false);
  const [swapFlash, setSwapFlash] = useState([]); // {date, shift}
  const [showPwChange, setShowPwChange] = useState(false);
  const [pwOld, setPwOld]             = useState("");
  const [pwNew, setPwNew]             = useState("");
  const [pwNew2, setPwNew2]           = useState("");
  // Urlaub: { doctorName: ["2026-01-05", ...] }
  // Preview keeps nothing between visits: always start empty.
  const [urlaubDays, setUrlaubDays]   = useState({});
  // Urlaub picker state
  const [urlaubPickYear, setUrlaubPickYear]   = useState(today.getFullYear());
  const [urlaubPickMonth, setUrlaubPickMonth] = useState(today.getMonth());
  // Days clicked but not yet submitted, kept PER DOCTOR. A single shared array
  // leaked one doctor's unsubmitted picks onto the next person to log in.
  const [urlaubSelMap, setUrlaubSelMap] = useState({});
  const urlaubSel = (currentUser&&urlaubSelMap[currentUser.name])||EMPTY_DAYS;
  function setUrlaubSel(updater){
    if(!currentUser)return;
    const name=currentUser.name;
    setUrlaubSelMap(prev=>{
      const cur=prev[name]||EMPTY_DAYS;
      const next=typeof updater==="function"?updater(cur):updater;
      return{...prev,[name]:next};
    });
  }
  const [urlaubFrom, setUrlaubFrom] = useState("");
  const [urlaubTo, setUrlaubTo]     = useState("");
  // Urlaub requests: [{id, doctor, from, to, days:[], status:"pending"|"approved"|"rejected", note:""}]
  const [urlaubRequests, setUrlaubRequests] = useState([]);
  // Requests belonging to doctors who have since been removed must not keep
  // appearing for approval or counting towards the notification badge.
  const activeRequests = useMemo(
    ()=>urlaubRequests.filter(r=>r&&doctors.includes(r.doctor)),[urlaubRequests,doctors]);
  const [adminUrlaubYear, setAdminUrlaubYear] = useState(today.getFullYear());
  const [adminUrlaubMonth, setAdminUrlaubMonth] = useState(today.getMonth());
  // Admin Urlaub assign state
  const yearChoices = useMemo(()=>{
    const base=new Date().getFullYear();
    return [base-1,base,base+1,base+2];
  },[]);
  const [urlaubDetailDoc, setUrlaubDetailDoc] = useState(null); // name shown in the year overview

  const key       = monthKey(year,month);
  // Runs on in every later month too; monthKey is YYYY-MM, so it compares as text.
  const rotationOf = (doc)=>{const r=rotations[doc];return r&&key>=r.from?r.type:"";};
  function setRotation(doc,type){
    setRotations(prev=>{
      const next={...prev};
      if(type)next[doc]={type,from:key}; else delete next[doc];
      return next;
    });
    showToast(type?(type==="Pause"?`${doc}: Pause`:`${doc}: ${type} Rotation`):`${doc}: Rotation beendet`);
  }
  const isAdmin   = currentUser?.role==="admin";
  const approved  = Boolean(approvedM[key]);
  const pastMonth = isPast(year,month,today);
  const days      = useMemo(()=>Array.from({length:daysInMonth(year,month)},(_,i)=>i+1),[year,month]);
  const assignments = genByM[key] || {};
  const monthTitle  = monthLong(year,month);
  const holidays    = useMemo(()=>holidaysRLP(year),[year]);
  const todayStr    = isoDate(today.getFullYear(),today.getMonth(),today.getDate());

  // Persist vacation data to localStorage (fallback / offline copy)
    
  // ── Shared cloud storage (Claude artifact db) ───────────────────────────
  // localStorage is per-browser, so a doctor on one computer can never reach
  // the admin on another. When the db capability is available we use it as the
  // shared source of truth; otherwise we silently fall back to localStorage.
  const [cloudDb, setCloudDb]       = useState(null);
  useEffect(()=>{
    // window.claude is injected asynchronously — it is NOT there on first
    // render. Poll for it before giving up, otherwise we wrongly conclude
    // that shared storage is unavailable and fall back to this browser only.
    if(!USE_CLOUD)return; // cloud sync disabled
    let alive=true,tries=0;
    const tick=async()=>{
      if(!alive)return;
      const c=(typeof window!=="undefined")?window.claude:null;
      if(c&&typeof c.use==="function"){
        let d=null;
        try{ d=await c.use("db"); }catch(e){ d=null; }
        if(!alive)return;
        setCloudDb(d||null);
        return;
      }
      if(++tries>60){ if(alive) return; } // ~18s
      setTimeout(tick,300);
    };
    tick();
    return()=>{alive=false;};
  },[]);

  // Subscribe to shared vacation data
  useEffect(()=>{
    if(!cloudDb)return;
    let offA=null,offB=null;
    try{
      offA=cloudDb.collection("urlaubRequests").onSnapshot(snap=>{
        const rows=snap.docs.map(d=>d.data()).filter(r=>r&&r.id);
        // MERGE, never replace: an empty or lagging snapshot must not wipe a
        // request that was just submitted locally and has not synced yet.
        setUrlaubRequests(prev=>{
          const byId=new Map();
          (prev||[]).forEach(r=>{if(r&&r.id)byId.set(String(r.id),r);});
          rows.forEach(r=>byId.set(String(r.id),r));
          return[...byId.values()].sort((a,b)=>(a.id||0)-(b.id||0));
        });
      });
    }catch(e){}
    try{
      offB=cloudDb.collection("urlaubDays").onSnapshot(snap=>{
        const map={};
        snap.docs.forEach(d=>{const v=d.data();if(v&&v.doctor)map[v.doctor]=v.days||[];});
        setUrlaubDays(prev=>({...prev,...map})); // merge, never replace
      });
    }catch(e){}
    return()=>{try{offA&&offA();}catch(e){} try{offB&&offB();}catch(e){}};
  },[cloudDb]);

  const docId=(s)=>String(s).replace(/[^A-Za-z0-9]/g,"_");
  // .set() returns a Promise — a rejection never reaches a try/catch, so it
  // has to be caught on the promise or the failure is silent.
  function cloudPut(path,id,value){
    if(!cloudDb)return;
    try{
      const p=cloudDb.collection(path).doc(String(id)).set(value);
      if(p&&typeof p.catch==="function")p.catch(()=>{}); // sync is best-effort
    }catch(e){ /* sync is best-effort */ }
  }
  function cloudPutRequest(req){ if(req)cloudPut("urlaubRequests",req.id,req); }
  function cloudPutDays(doctor,daysList){ if(doctor)cloudPut("urlaubDays",docId(doctor),{doctor,days:daysList}); }



  // Vacation balance helper
  function urlaubUsed(doc, yr){
    return (urlaubDays[doc]||[]).filter(d=>{const dt=new Date(d+"T00:00:00");return dt.getFullYear()===yr;}).length;
  }
  function urlaubPending(doc, yr){
    return urlaubRequests.filter(r=>r.status==="pending"&&r.doctor===doc&&Array.isArray(r.days)&&r.days.some(d=>new Date(d+"T00:00:00").getFullYear()===yr))
      .reduce((sum,r)=>sum+(r.days||[]).filter(d=>new Date(d+"T00:00:00").getFullYear()===yr).length,0);
  }
  function urlaubRemaining(doc, yr){ return URLAUB_TOTAL - urlaubUsed(doc,yr); }
  const blanks      = blanksBefore(year,month);
  const cpuAssignments = cpuGenByM[key] || {};
  // A CPU plan exists for this month once Generieren has filled it.
  const cpuGenerated = Object.keys(cpuAssignments).length > 0;
  const cpuApproved = Boolean(cpuApprovedM[key]);

  // Next month for wishes when current is approved
  const nextMDate   = new Date(year,month+1,1);
  const nextY       = nextMDate.getFullYear();
  const nextM       = nextMDate.getMonth();
  const nextMTitle  = monthLong(nextY,nextM);
  const nextMDays   = useMemo(()=>Array.from({length:daysInMonth(nextY,nextM)},(_,i)=>i+1),[nextY,nextM]);
  const nextMBlanks = blanksBefore(nextY,nextM);
  const nextMKey    = monthKey(nextY,nextM);
  const nextMApproved = Boolean(approvedM[nextMKey]);

  // Sync availability for new months / new doctors
  useEffect(()=>{
    setAvail(prev=>{
      let updated={...prev}; let changed=false;
      doctors.forEach(doc=>{
        if(!updated[doc]){updated={...updated,[doc]:{}};changed=true;}
        // Current month
        days.forEach(d=>{
          const date=isoDate(year,month,d);
          if(!(date in updated[doc])){updated={...updated,[doc]:{...updated[doc],[date]:""}}; changed=true;}
        });
        // Next month (for wishes when current is approved)
        nextMDays.forEach(d=>{
          const date=isoDate(nextY,nextM,d);
          if(!(date in updated[doc])){updated={...updated,[doc]:{...updated[doc],[date]:""}}; changed=true;}
        });
      });
      const myUrlaub = urlaubDays[currentUser?.name]||[];
      if(currentUser&&!isAdmin){
        [...days.map(d=>isoDate(year,month,d)),...nextMDays.map(d=>isoDate(nextY,nextM,d))].forEach(date=>{
          if(myUrlaub.includes(date)&&updated[currentUser.name]?.[date]!=="U"){
            updated={...updated,[currentUser.name]:{...updated[currentUser.name],[date]:"U"}};changed=true;
          }
        });
      }
      return changed?updated:prev;
    });
  },[year,month,days,doctors,urlaubDays,currentUser,isAdmin,nextY,nextM,nextMDays]);

  function showToast(msg,duration=2400){setToast(msg);setTimeout(()=>setToast(null),duration);}
  function showSuccess(msg){setToast(msg);setTimeout(()=>setToast(null),4000);}

  function login(){
    const input=email.trim().toLowerCase();
    const user=users.find(u=>
      (u.email.toLowerCase()===input || u.name.toLowerCase()===input) && u.password===password
    );
    if(!user){setLoginError("Falsche Anmeldedaten. Versuchen Sie z.B. admin / 1234");return;}
    const effective = user.role==="removed"?{...user,role:"doctor"}:user;
    setCurrentUser(effective);setLoginError("");setView(effective.role==="admin"?"admin":"calendar");setLoginMode("login");
  }
  function register(){
    const e=email.trim().toLowerCase(),p=password,fn=regFirstName.trim(),ln=regLastName.trim();
    if(!fn||!ln){setLoginError("Vor- und Nachname erforderlich");return;}
    if(/\d/.test(fn)||/\d/.test(ln)){setLoginError("Name darf keine Zahlen enthalten");return;}
    if(!e){setLoginError("Benutzername erforderlich");return;}
    if(!p||p.length<4){setLoginError("Passwort (min. 4 Zeichen) erforderlich");return;}
    if(p!==regPw2){setLoginError("Passwörter stimmen nicht überein");return;}
    if(users.some(u=>u.email.toLowerCase()===e)){setLoginError("E-Mail bereits registriert");return;}
    const name=ln;
    const newUser={name,firstName:fn,email:e,password:p,role:"doctor",createdAt:Date.now()};
    const next=[...users,newUser];
    setUsers(next);
    setCurrentUser(newUser);setLoginError("");setView("calendar");setLoginMode("login");
    setRegFirstName("");setRegLastName("");setRegPw2("");
  }
  function forgotPw(){
    const user=users.find(u=>u.email.toLowerCase()===email.trim().toLowerCase());
    if(!user){setLoginError("E-Mail nicht gefunden");return;}
    showToast("Passwort: "+user.password);setLoginMode("login");setLoginError("");
  }
  function changePassword(){
    if(!pwOld||!pwNew||!pwNew2){showToast("Alle Felder ausfüllen");return;}
    if(currentUser.password!==pwOld){showToast("Aktuelles Passwort ist falsch");return;}
    if(pwNew.length<4){showToast("Neues Passwort: min. 4 Zeichen");return;}
    if(pwNew!==pwNew2){showToast("Neue Passwörter stimmen nicht überein");return;}
    setUsers(o=>o.map(u=>u.email===currentUser.email?{...u,password:pwNew}:u));
    setCurrentUser({...currentUser,password:pwNew});
    setPwOld("");setPwNew("");setPwNew2("");setShowPwChange(false);
    showToast("Passwort geändert ✓");
  }
  function logout(){setCurrentUser(null);setView("calendar");setShowPwChange(false);}

  function changeMonth(offset){const n=new Date(year,month+offset,1);setYear(n.getFullYear());setMonth(n.getMonth());setMoveFrom(null);}

  function updateCode(doc,date,code){
    if(!isAdmin&&currentUser?.name!==doc) return;
    const [dy,dm]=date.split("-").map(Number);
    const dateMonthKey=monthKey(dy,dm-1);
    if(Boolean(approvedM[dateMonthKey])&&!isAdmin) return;
    // "U" in Meine Wünsche is the same thing as picking the day in the Urlaub
    // tab, so the two views stay in step in both directions.
    if(!isAdmin&&doc===currentUser.name){
      const granted=(urlaubDays[doc]||[]).includes(date);
      const pending=urlaubRequests.some(r=>r.status==="pending"&&r.doctor===doc&&Array.isArray(r.days)&&r.days.includes(date));
      // Approved leave is the admin's to change. Without this a doctor could
      // put a shift wish on their own approved day: the card still read
      // GENEHMIGT while availability silently became DW, so the scheduler
      // could roster them on leave they had been granted.
      if(granted){showToast("Genehmigter Urlaub — Änderung nur über den Admin");return;}
      if(code==="U"){
        if(isPastDay(date)){showToast("Vergangene Tage können nicht beantragt werden");return;}
        if(pending){withdrawUrlaubDay(doc,date);return;}
        setUrlaubSel(prev=>prev.filter(d=>d!==date));
        requestUrlaubDay(doc,date);
        return;   // availability stays untouched until the admin approves
      }
      if(pending)withdrawUrlaubDay(doc,date);
      setUrlaubSel(prev=>prev.filter(d=>d!==date));
    }
    // Block consecutive shift wishes — allow U, kD on any day
    if(code&&code!=="U"&&code!=="kD"&&!isAdmin){
      const dt=new Date(`${date}T00:00:00`);
      const prev=addDays(dt,-1);const next=addDays(dt,1);
      const prevDate=isoDate(prev.getFullYear(),prev.getMonth(),prev.getDate());
      const nextDate=isoDate(next.getFullYear(),next.getMonth(),next.getDate());
      const prevCode=avail[doc]?.[prevDate]||"";
      const nextCode=avail[doc]?.[nextDate]||"";
      const shiftCodes=["DW","TW","NW"];
      // Rule: after night shift (NW or DW) next day is blocked
      // After day shift (TW) next day is allowed
      if(shiftCodes.includes(prevCode)){
        const prevIsNight=(prevCode==="NW"||prevCode==="DW");
        if(prevIsNight){showToast("Nach Nachtdienst ist der Folgetag gesperrt.");return;}
      }
      if(shiftCodes.includes(nextCode)){
        const curIsNight=(code==="NW"||code==="DW");
        if(curIsNight){showToast("Nach Nachtdienst ist der Folgetag gesperrt.");return;}
      }
    }
    setAvail(o=>({...o,[doc]:{...(o[doc]||{}),[date]:code}}));
  }

  // Toggle a single day as Urlaub for current user
  // Clicking a day in the doctor's Urlaubskalender must REQUEST the day, not
  // grant it. It used to write straight into urlaubDays, which self-approved
  // the vacation and left the admin with nothing to confirm.
  function toggleUrlaubDay(date){
    const name=currentUser.name;
    if(isAdmin){ // admin keeps direct control
      setUrlaubDays(prev=>{
        const cur=prev[name]||[];
        const next=cur.includes(date)?cur.filter(d=>d!==date):[...cur,date];
        return{...prev,[name]:next};
      });
      return;
    }
    if(isPastDay(date)){showToast("Vergangene Tage können nicht beantragt werden");return;}
    const already=(urlaubDays[name]||[]).includes(date);
    const pending=urlaubRequests.some(r=>r.status==="pending"&&r.doctor===name&&Array.isArray(r.days)&&r.days.includes(date));
    if(already){showToast("Dieser Tag ist bereits genehmigt");return;}
    if(pending){showToast("Dieser Tag ist bereits beantragt");return;}
    setUrlaubSel(prev=>prev.includes(date)?prev.filter(d=>d!==date):[...prev,date]);
  }

  // One shared notion of a day's vacation state, used by the Urlaub tab and
  // by Meine Wünsche so the two always agree.
  function urlaubState(doc,date){
    if((urlaubDays[doc]||[]).includes(date))return "approved";
    if(urlaubRequests.some(r=>r.status==="pending"&&r.doctor===doc&&Array.isArray(r.days)&&r.days.includes(date)))return "pending";
    if(doc===currentUser?.name&&urlaubSel.includes(date))return "selected";
    return "";
  }

  // Von/Bis and the calendar now feed the SAME selection, so both are one
  // request flow instead of two parallel ones.
  function addRangeToSelection(){
    if(!urlaubFrom||!urlaubTo){showToast("Von- und Bis-Datum eingeben");return;}
    const start=new Date(urlaubFrom+"T00:00:00"),end=new Date(urlaubTo+"T00:00:00");
    if(start>end){showToast("Von muss vor Bis liegen");return;}
    const name=currentUser.name;
    const granted=urlaubDays[name]||[];
    const add=[];
    const cur=new Date(start);
    while(cur<=end){
      const d=isoDate(cur.getFullYear(),cur.getMonth(),cur.getDate());
      const pend=urlaubRequests.some(r=>r.status==="pending"&&r.doctor===name&&Array.isArray(r.days)&&r.days.includes(d));
      if(!granted.includes(d)&&!pend&&!isPastDay(d))add.push(d);
      cur.setDate(cur.getDate()+1);
    }
    if(!add.length){showToast("Diese Tage sind bereits beantragt oder genehmigt");return;}
    setUrlaubSel(prev=>[...new Set([...prev,...add])]);
    setUrlaubFrom("");setUrlaubTo("");
    showToast(add.length+" Tag(e) übernommen");
  }

  // CPU, Intensiv and ZNA are one slot: choosing one drops the others. Pause
  // is separate, so a CPU doctor can still be paused.
  function setRotationKind(doc,kind){
    const inCpu=cpuDoctors.includes(doc);
    if(kind==="CPU"){
      if(inCpu){
        setCpuDoctors(prev=>prev.filter(x=>x!==doc));
        showToast(`${doc}: CPU-Rotation beendet`);
      }else{
        setCpuDoctors(prev=>[...prev,doc].sort((a,b)=>a.localeCompare(b)));
        const r=rotations[doc];
        if(r&&(r.type==="Intensiv"||r.type==="ZNA")){
          setRotations(prev=>{const n={...prev};delete n[doc];return n;});
        }
        showToast(`${doc}: CPU-Rotation`);
      }
      return;
    }
    const on=rotationOf(doc)===kind;
    if(!on&&inCpu)setCpuDoctors(prev=>prev.filter(x=>x!==doc));
    setRotation(doc,on?null:kind);
  }

  // Picking "U" in Meine Wünsche files a request straight away, so the admin
  // is notified. Days touching an existing pending request join it instead of
  // creating a second one, so a week off is one entry to approve, not seven.
  function requestUrlaubDay(doc,date){
    const target=urlaubRequests.find(r=>r.status==="pending"&&r.doctor===doc&&
      Array.isArray(r.days)&&r.days.some(d=>Math.abs(dayDelta(d,date))<=1));
    if(target){
      const days=[...new Set([...target.days,date])].sort();
      const upd={...target,days,from:days[0],to:days[days.length-1]};
      setUrlaubRequests(prev=>prev.map(r=>r.id===target.id?upd:r));
      cloudPutRequest(upd);
    }else{
      const req={id:Date.now(),doctor:doc,from:date,to:date,days:[date],status:"pending",note:""};
      setUrlaubRequests(prev=>[...prev,req]);
      cloudPutRequest(req);
    }
    showToast("Urlaub beantragt: "+fmtDate(date));
  }
  function withdrawUrlaubDay(doc,date){
    const target=urlaubRequests.find(r=>r.status==="pending"&&r.doctor===doc&&
      Array.isArray(r.days)&&r.days.includes(date));
    if(!target)return;
    const days=target.days.filter(d=>d!==date);
    if(!days.length){
      setUrlaubRequests(prev=>prev.filter(r=>r.id!==target.id));
    }else{
      const upd={...target,days,from:days[0],to:days[days.length-1]};
      setUrlaubRequests(prev=>prev.map(r=>r.id===target.id?upd:r));
      cloudPutRequest(upd);
    }
    showToast("Urlaubsantrag zurückgezogen: "+fmtDate(date));
  }

  // Turns the clicked days into ONE pending request the admin can confirm.
  function submitUrlaubSelection(){
    if(!urlaubSel.length){showToast("Keine Tage ausgewählt");return;}
    const daysArr=[...urlaubSel].sort();
    const req={id:Date.now(),doctor:currentUser.name,from:daysArr[0],to:daysArr[daysArr.length-1],
               days:daysArr,status:"pending",note:""};
    setUrlaubRequests(prev=>[...prev,req]);
    cloudPutRequest(req);
    setUrlaubSel([]);
    showToast("Urlaubsantrag eingereicht ("+daysArr.length+" Tage)");
  }



  // Admin approves vacation request
  function approveUrlaub(reqId){
    const req=urlaubRequests.find(r=>r.id===reqId);
    if(!req)return;
    // Apply days to urlaubDays and avail
    setUrlaubDays(ud=>{
      const existing=ud[req.doctor]||[];
      return{...ud,[req.doctor]:[...new Set([...existing,...req.days])]};
    });
    setAvail(av=>{
      const updated={...av,[req.doctor]:{...(av[req.doctor]||{})}};
      req.days.forEach(d=>{updated[req.doctor][d]="U";});
      return updated;
    });
    setUrlaubRequests(prev=>prev.map(r=>r.id===reqId?{...r,status:"approved"}:r));
    cloudPutRequest({...req,status:"approved"});
    cloudPutDays(req.doctor,[...new Set([...(urlaubDays[req.doctor]||[]),...req.days])]);
    {
      const yr=new Date(req.from+"T00:00:00").getFullYear();
      const restAfter=urlaubRemaining(req.doctor,yr)-req.days.length;
      showToast(restAfter<0
        ? req.doctor+": genehmigt — Urlaubskonto überzogen ("+restAfter+" Tage)"
        : req.doctor+": Urlaub genehmigt ("+req.days.length+" Tage, Rest "+restAfter+")");
    }
  }

  // Admin rejects vacation request
  function rejectUrlaub(reqId){
    const req=urlaubRequests.find(r=>r.id===reqId);
    setUrlaubRequests(prev=>prev.map(r=>r.id===reqId?{...r,status:"rejected"}:r));
    if(req)cloudPutRequest({...req,status:"rejected"});
    showToast("Urlaubsantrag abgelehnt");
  }


  // Admin removes a single vacation day
  function adminRemoveUrlaubDay(doc,date){
    setUrlaubDays(prev=>{
      const cur=prev[doc]||[];
      const next=cur.filter(d=>d!==date);
      cloudPutDays(doc,next);
      return{...prev,[doc]:next};
    });
    setAvail(prev=>({...prev,[doc]:{...(prev[doc]||{}),[date]:""}}));
    // Keep the approved record in step with what is actually granted, so the
    // Verlauf never claims a day the doctor no longer has.
    setUrlaubRequests(prev=>prev.flatMap(r=>{
      if(r.status!=="approved"||r.doctor!==doc||!Array.isArray(r.days)||!r.days.includes(date))return[r];
      const days=r.days.filter(d=>d!==date);
      if(days.length===0)return[];
      const upd={...r,days,from:days[0],to:days[days.length-1]};
      cloudPutRequest(upd);
      return[upd];
    }));
  }

  function generatePlan(){
    if(pastMonth){showToast("Vergangene Monate können nicht generiert werden.");return;}
    setInn2Loading(true);
    setTimeout(()=>{
      // Automatic planning skips anyone on rotation (Intensiv, ZNA, Pause) and
      // every CPU doctor. They can still be assigned by hand, and can still
      // take over or swap shifts — this only governs Generieren.
      // CPU doctors are not in the pool by default, but an HD on a given day
      // lets them in for that day — see pick()'s optIn filter.
      const optIn=new Set(cpuDoctors.filter(d=>doctors.includes(d)&&!rotationOf(d)));
      const inn2Docs=doctors.filter(d=>!rotationOf(d)&&(!cpuDoctors.includes(d)||optIn.has(d)));
      const shuffled=[...inn2Docs].sort(()=>Math.random()-.5);
      setGenByM(o=>({...o,[key]:schedule(shuffled,avail,year,month,optIn,cpuAvail).assignments}));
      setApprovedM(o=>({...o,[key]:false}));
      setPlanGenerated(o=>({...o,[key]:true}));
      setConflictInfo([]);
      setInn2Loading(false);
      setView("admin");
    },100);
  }

  function updateAssignment(date,shift,doc){
    const cur=genByM[key]||assignments;
    if(doc&&avail[doc]?.[date]==="U"){showToast(`${doc} hat Urlaub an diesem Tag.`);return;}
    if(doc&&avail[doc]?.[date]==="kD"){showToast(`${doc}: Dienst unerwünscht.`);return;}
    // Block same-day duplicate
    if(doc){
      const existing=cur[date]||emptyA();
      const otherShifts=Object.entries(existing).filter(([s,d2])=>s!==shift&&d2===doc);
      if(otherShifts.length){showToast(`${doc} hat bereits einen anderen Dienst an diesem Tag.`);return;}
    }
    // Block CPU doctors from INN2 based on specific shift combinations
    if(doc&&cpuDoctors.includes(doc)){
      const cpuCur=cpuGenByM[key]||{};
      const cpuDay=cpuCur[date]||emptyCPU();
      const dt=new Date(`${date}T00:00:00`);
      const sp=isSpecial(year,month,dt.getDate());
      // Same day rules:
      // CPU Spät + INN2 weekday: BLOCK
      if(cpuDay.late===doc){showToast(`${doc} hat CPU-Spätdienst am selben Tag.`);return;}
      // CPU Früh + INN2 TD on weekend: BLOCK
      if((cpuDay.early===doc||cpuDay.early2===doc)&&sp&&shift==="day"){showToast(`${doc} hat CPU-Frühdienst — kein Tagdienst am Wochenende.`);return;}
      // CPU Früh weekday + INN2 weekday: ALLOW (Früh ends before ND starts)
      // CPU Früh weekend + INN2 ND weekend: ALLOW
      // CPU Früh + INN2 Vd: BLOCK (Vd is full day)
      if((cpuDay.early===doc||cpuDay.early2===doc)&&shift==="visit"){showToast(`${doc} hat CPU-Frühdienst — kein Visitendienst.`);return;}
      // Previous day: INN2 ND yesterday → no CPU Früh today (checked in CPU side)
      // Next day: check if INN2 ND today would block CPU Früh tomorrow
      const nextD=addDays(dt,1);const nextDate=isoDate(nextD.getFullYear(),nextD.getMonth(),nextD.getDate());
      const cpuNext=cpuCur[nextDate]||emptyCPU();
      if(shift==="night"&&cpuNext.early===doc){showToast(`${doc} hat CPU-Frühdienst am Folgetag.`);return;}
    }
    setGenByM(o=>({...o,[key]:{...cur,[date]:{...(cur[date]||emptyA()),[shift]:doc}}}));
    setApprovedM(o=>({...o,[key]:false}));
    setPlanGenerated(o=>({...o,[key]:true}));
    setConflictInfo([]);
  }

  function findConflicts(plan){
    const conflicts=[];
    const addedIds=new Set();
    Object.keys(plan).forEach(date=>{
      const a=plan[date]||emptyA();
      // Same-day duplicate
      const assigned=[a.visit,a.day,a.night].filter(Boolean);
      const seen={};
      assigned.forEach(doc=>{seen[doc]=(seen[doc]||0)+1;});
      Object.entries(seen).forEach(([doc,count])=>{
        if(count>1){const id=`dup-${doc}-${date}`;if(!addedIds.has(id)){addedIds.add(id);conflicts.push({type:"duplicate",doc,date,dates:[date],msg:`${doc} hat mehrere Dienste am ${date}`});}}
      });
      // Adjacent shifts — mark BOTH days
      [a.visit,a.day,a.night].filter(Boolean).forEach(doc=>{
        if(adjacentShift(plan,date,doc)){
          const cur=new Date(`${date}T00:00:00`);
          [[addDays(cur,-1)],[addDays(cur,1)]].forEach(([adj])=>{
            const adjDate=isoDate(adj.getFullYear(),adj.getMonth(),adj.getDate());
            if(hasDoc(plan[adjDate],doc)){
              const pair=[date,adjDate].sort().join("+");
              const id=`adj-${doc}-${pair}`;
              if(!addedIds.has(id)){
                addedIds.add(id);
                conflicts.push({type:"adjacent",doc,date,dates:[date,adjDate],msg:`${doc}: aufeinanderfolgende Dienste ${date} / ${adjDate}`});
              }
            }
          });
        }
      });
    });
    return conflicts;
  }

  function approvePlan(){
    if(approved){showToast("Dienstplan ist bereits freigegeben.");return;}
    // Check if plan has been generated
    if(!planGenerated[key]&&!Object.keys(assignments).length){
      showToast("Bitte zuerst Generieren drücken.");return;
    }
    // Check for too many empty shifts (>10%)
    let totalSlots=0,emptySlots=0;
    days.forEach(d=>{
      const date=isoDate(year,month,d);
      const a=assignments[date]||emptyA();
      const sp=isSpecial(year,month,d);
      // Night shift always required
      totalSlots++;if(!a.night)emptySlots++;
      if(sp){
        // Day shift required on special days
        totalSlots++;if(!a.day)emptySlots++;
      }
    });
    if(totalSlots>0&&(emptySlots/totalSlots)>0.1){
      showToast(`Zu viele offene Dienste (${emptySlots}/${totalSlots}). Bitte Generieren oder manuell zuweisen.`);return;
    }
    const conflicts=findConflicts(assignments);
    if(conflicts.length){
      setConflictInfo(conflicts);
      showToast("Freigabe blockiert — siehe markierte Fehler");
      return;
    }
    setConflictInfo([]);
    setGenByM(o=>({...o,[key]:assignments}));
    setApprovedM(o=>({...o,[key]:true}));
    setPlanGenerated(o=>({...o,[key]:false}));
    setShowConfetti(true);
    setTimeout(()=>setShowConfetti(false),3500);
    showSuccess("🎉 Dienstplan freigegeben!");
  }

  function swapDates(targetDate){
    if(moveFrom===targetDate){setMoveFrom(null);return;}   // click again to cancel
    if(!moveFrom){setMoveFrom(targetDate);return;}
    if(!sameDayKind(moveFrom,targetDate)){
      showToast("Tausch nur zwischen gleichartigen Tagen — Werktag mit Werktag, Wochenende/Feiertag mit Wochenende/Feiertag.");
      setMoveFrom(null);return;
    }
    const cur=genByM[key]||assignments;
    const next={...cur,[moveFrom]:cur[targetDate]||emptyA(),[targetDate]:cur[moveFrom]||emptyA()};
    if(findConflicts(next).length){showToast("Tausch blockiert: Konflikt erkannt.");setMoveFrom(null);return;}
    setGenByM(o=>({...o,[key]:next}));
    setMoveFrom(null);
    setApprovedM(o=>({...o,[key]:false}));
  }

  function requestTrade(date,shift){
    const aDoc=assignments[date]?.[shift];
    const id=`${key}-${date}-${shift}-${aDoc||"open"}`;
    if(trades.some(r=>r.id===id&&r.status==="open"))return;
    setTrades([...trades,{id,monthKey:key,date,shift,from:aDoc||currentUser.name,status:"open",offers:[]}]);
  }

  function offerTrade(req){
    if(isAdmin||req.from===currentUser.name)return;
    const cur=genByM[key]||assignments;
    const myShifts=[];
    // Only offer same shift type: visit<->visit, day/night<->day/night
    const reqIsVisit=req.shift==="visit";
    Object.keys(cur).forEach(d=>{
      if(d<todayStr)return;
      const a=cur[d];if(!a)return;
      if(reqIsVisit){
        // Visitendienst can only be traded for Visitendienst
        if(a.visit===currentUser.name) myShifts.push({date:d,shift:"visit",label:`Vd ${fmtDate(d)}`});
      } else {
        // Day/night shifts can trade with each other but NOT with Vd
        if(a.day===currentUser.name) myShifts.push({date:d,shift:"day",label:`TD ${fmtDate(d)}`});
        if(a.night===currentUser.name) myShifts.push({date:d,shift:"night",label:`ND ${fmtDate(d)}`});
      }
    });
    if(!myShifts.length){showToast(reqIsVisit?"Keine Visitendienste zum Tausch.":"Keine passenden Dienste zum Tausch.");return;}
    // Always show picker so doctor chooses
    setTradePickerReq(req);
    setTradePickerShifts(myShifts.map(s=>({...s,selected:false})));
  }

  function submitTradeOffers(req,shifts){
    setTrades(prev=>prev.map(r=>{
      if(r.id!==req.id)return r;
      const newOffers=[...(r.offers||[])];
      shifts.forEach(s=>{
        const oid=`${req.id}-${currentUser.name}-${s.date}-${s.shift}`;
        if(!newOffers.some(o=>o.id===oid)){
          newOffers.push({id:oid,doctor:currentUser.name,date:s.date,shift:s.shift});
        }
      });
      return{...r,offers:newOffers};
    }));
    setTradePickerReq(null);
    setTradePickerShifts([]);
    showToast(shifts.length>1?`${shifts.length} Dienste angeboten`:"Tauschangebot gesendet");
  }

  // Format date as DD.MM
  function fmtDate(d){return d.slice(8,10)+"."+d.slice(5,7);}
  // A request can have gaps once a day is withdrawn, so show the real blocks
  // rather than a span that covers days no longer asked for.
  function fmtRequestDays(r){
    const days=Array.isArray(r.days)?r.days:[];
    if(!days.length)return `${fmtDate(r.from)} — ${fmtDate(r.to)}`;
    return groupRanges(days).map(([a,b])=>a===b?fmtDate(a):`${fmtDate(a)} — ${fmtDate(b)}`).join(" · ");
  }

  // Check if user would have adjacent shifts after taking a date
  // Check adjacency, optionally excluding dates that are being swapped
  // Does this doctor already work this very day? wouldHaveAdjacent only looks at
  // the day before and after, so without these a doctor could pick up a second
  // shift on a day they are already on duty.
  function cpuHasShiftOn(doc,date,ignoreShift){
    const c=(cpuGenByM[key]||{})[date];
    if(!c)return false;
    return ["early","early2","late"].some(s=>s!==ignoreShift&&c[s]===doc);
  }
  function inn2HasShiftOn(doc,date){
    const cur=genByM[key]||assignments;
    return hasDoc(cur[date],doc);
  }

  function wouldHaveAdjacent(doc,date,excludeDates=[]){
    const cur=genByM[key]||assignments;
    const dt=new Date(`${date}T00:00:00`);
    return[-1,1].some(o=>{
      const adj=addDays(dt,o);
      const adjD=isoDate(adj.getFullYear(),adj.getMonth(),adj.getDate());
      if(excludeDates.includes(adjD))return false; // this date is being swapped, ignore
      return hasDoc(cur[adjD],doc);
    });
  }

  function acceptOffer(req,offer){
    if(isAdmin||req.from!==currentUser.name)return;
    // Check adjacent shifts AFTER swap — exclude both swap dates from check
    const swapDates=[req.date,offer.date];
    if(wouldHaveAdjacent(offer.doctor,req.date,swapDates)){showToast(`${offer.doctor} hat einen Dienst am Vor-/Folgetag.`);return;}
    if(wouldHaveAdjacent(req.from,offer.date,swapDates)){showToast(`${req.from} hat einen Dienst am Vor-/Folgetag.`);return;}
    const cur=genByM[key]||assignments;
    setGenByM(o=>({...o,[key]:{...cur,[req.date]:{...cur[req.date],[req.shift]:offer.doctor},[offer.date]:{...cur[offer.date],[offer.shift]:req.from}}}));
    setTrades(trades.map(r=>r.id===req.id?{...r,status:"accepted",acceptedOffer:offer}:r));
    setSwapFlash([req.date,offer.date]);
    setTimeout(()=>setSwapFlash([]),2000);
    showSuccess(`🎉 Dienst erfolgreich getauscht mit ${offer.doctor}`);
  }

  function reportSick(date,shift){
    const doc=assignments[date]?.[shift];
    if(!doc)return;
    const id=`sick-${key}-${date}-${shift}-${doc}`;
    if(sickReports.some(r=>r.id===id&&(r.status==="open"||r.status==="covered")))return;
    setSickReports(prev=>[...prev,{id,monthKey:key,date,shift,from:doc,status:"open",coveredBy:null}]);
    showToast("Krankmeldung eingereicht");
  }

  function coverSick(report){
    if(report.from===currentUser.name||isAdmin)return;
    if(inn2HasShiftOn(currentUser.name,report.date)||cpuHasShiftOn(currentUser.name,report.date)){
      showToast("Sie haben an diesem Tag bereits einen Dienst.");return;}
    if(wouldHaveAdjacent(currentUser.name,report.date)){showToast("Sie haben bereits einen Dienst am Vor-/Folgetag.");return;}
    const cur=genByM[key]||assignments;
    setGenByM(o=>({...o,[key]:{...cur,[report.date]:{...cur[report.date],[report.shift]:currentUser.name}}}));
    setSickReports(sickReports.map(r=>r.id===report.id?{...r,status:"covered",coveredBy:currentUser.name}:r));
    showSuccess(`🎉 Danke! Sie übernehmen den Dienst von ${report.from}`);
  }

  function uncoverSick(report){
    if(report.coveredBy!==currentUser.name)return;
    const cur=genByM[key]||assignments;
    setGenByM(o=>({...o,[key]:{...cur,[report.date]:{...cur[report.date],[report.shift]:report.from}}}));
    setSickReports(sickReports.map(r=>r.id===report.id?{...r,status:"open",coveredBy:null}:r));
    showToast("Übernahme zurückgezogen");
  }

  function giveAwayShift(date,shift){
    const doc=assignments[date]?.[shift];
    if(!doc)return;
    const id=`give-${key}-${date}-${shift}-${doc}`;
    if(giveaways.some(g=>g.id===id&&g.status==="open"))return;
    setGiveaways(prev=>[...prev,{id,monthKey:key,date,shift,from:doc,status:"open",takenBy:null}]);
    showToast("Dienst zur Abgabe freigegeben");
  }

  function takeGiveaway(g){
    if(g.from===currentUser.name||isAdmin)return;
    if(inn2HasShiftOn(currentUser.name,g.date)||cpuHasShiftOn(currentUser.name,g.date)){
      showToast("Sie haben an diesem Tag bereits einen Dienst.");return;}
    if(wouldHaveAdjacent(currentUser.name,g.date)){showToast("Sie haben bereits einen Dienst am Vor-/Folgetag.");return;}
    const cur=genByM[key]||assignments;
    setGenByM(o=>({...o,[key]:{...cur,[g.date]:{...cur[g.date],[g.shift]:currentUser.name}}}));
    setGiveaways(giveaways.map(r=>r.id===g.id?{...r,status:"taken",takenBy:currentUser.name}:r));
    showSuccess(`🎉 Dienst von ${g.from} übernommen`);
  }

  function withdrawGiveaway(g){
    setGiveaways(giveaways.filter(r=>r.id!==g.id));
    showToast("Abgabe zurückgezogen");
  }

  // ── CPU functions ─────────────────────────────────────────────────────────
  function generateCPU(){
    if(pastMonth){showToast("Vergangene Monate nicht generierbar.");return;}
    setCpuLoading(true);
    setTimeout(()=>{
      // A CPU doctor on Pause is left out of automatic CPU planning.
      const activeCPU=cpuDoctors.filter(d=>doctors.includes(d)&&!rotationOf(d));
      const inn2=genByM[key]||assignments;
      const result=scheduleCPU(activeCPU,avail,year,month,inn2,cpuAvail);
      setCpuGenByM(o=>({...o,[key]:result.assignments}));
      setCpuApprovedM(o=>({...o,[key]:false}));
      setCpuLoading(false);
      showToast("CPU-Dienstplan generiert");
    },100);
  }

  function updateCPUAssignment(date,shift,doc){
    const cur=cpuGenByM[key]||{};
    if(doc){
      const inn2=genByM[key]||assignments;
      const reason=cpuCrossReason(doc,date,shift,inn2,cur);
      if(reason){showToast(`${doc} ${reason}.`);return;}
      // Block if U or kD
      const code=avail[doc]?.[date];
      if(code==="U"){showToast(`${doc} hat Urlaub.`);return;}
      if(code==="kD"){showToast(`${doc}: Dienst unerwünscht.`);return;}
      // Block same-day duplicate in CPU
      const existing=cur[date]||emptyCPU();
      if(shift==="early"&&(existing.late===doc||existing.early2===doc)){showToast(`${doc} hat bereits einen anderen CPU-Dienst.`);return;}
      if(shift==="early2"&&(existing.early===doc||existing.late===doc)){showToast(`${doc} hat bereits einen anderen CPU-Dienst.`);return;}
      if(shift==="late"&&(existing.early===doc||existing.early2===doc)){showToast(`${doc} hat bereits einen anderen CPU-Dienst.`);return;}
    }
    setCpuGenByM(o=>({...o,[key]:{...cur,[date]:{...(cur[date]||emptyCPU()),[shift]:doc}}}));
    setCpuApprovedM(o=>({...o,[key]:false}));
  }

  function approveCPU(){
    if(cpuApproved){showToast("CPU-Plan ist bereits freigegeben.");return;}
    let empty=0,total=0;
    days.forEach(d=>{
      const date=isoDate(year,month,d);const sp=isSpecial(year,month,d);const c=cpuAssignments[date]||emptyCPU();
      total++;if(!c.early)empty++;
      if(!sp){total++;if(!c.late)empty++;}
    });
    if(total>0&&(empty/total)>0.1){showToast(`CPU: Zu viele offene Dienste (${empty}/${total}).`);return;}
    setCpuGenByM(o=>({...o,[key]:cpuAssignments}));
    setCpuApprovedM(o=>({...o,[key]:true}));
    setShowConfetti(true);setTimeout(()=>setShowConfetti(false),3500);
    showSuccess("🎉 CPU-Dienstplan freigegeben!");
  }

  function cpuReportSick(date,shift){
    const c=cpuAssignments[date];const doc=c?.[shift];if(!doc)return;
    const id=`cpusick-${key}-${date}-${shift}-${doc}`;
    if(cpuSick.some(r=>r.id===id&&r.status==="open"))return;
    setCpuSick(prev=>[...prev,{id,monthKey:key,date,shift,from:doc,status:"open",coveredBy:null}]);
    showToast("CPU-Krankmeldung eingereicht");
  }

  function cpuCoverSick(report){
    if(report.from===currentUser.name)return;
    if(!cpuDoctors.includes(currentUser.name)){showToast("Nur CPU-Ärzte können CPU-Dienste übernehmen.");return;}
    const cur=cpuGenByM[key]||{};
    if(cpuHasShiftOn(currentUser.name,report.date,report.shift)){
      showToast("Sie haben bereits einen CPU-Dienst an diesem Tag.");return;}
    if(inn2HasShiftOn(currentUser.name,report.date)){
      showToast("Sie haben bereits einen INN2-Dienst an diesem Tag.");return;}
    setCpuGenByM(o=>({...o,[key]:{...cur,[report.date]:{...cur[report.date],[report.shift]:currentUser.name}}}));
    setCpuSick(cpuSick.map(r=>r.id===report.id?{...r,status:"covered",coveredBy:currentUser.name}:r));
    showSuccess(`🎉 CPU-Dienst von ${report.from} übernommen`);
  }

  function cpuRequestTrade(date,shift){
    const c=cpuAssignments[date];const doc=c?.[shift];if(!doc)return;
    const id=`cputrade-${key}-${date}-${shift}-${doc}`;
    if(cpuTrades.some(r=>r.id===id&&r.status==="open"))return;
    setCpuTrades(prev=>[...prev,{id,monthKey:key,date,shift,from:doc,status:"open",offers:[]}]);
    showToast("CPU-Tauschanfrage gesendet");
  }

  function cpuOfferTrade(req){
    if(req.from===currentUser.name||!cpuDoctors.includes(currentUser.name))return;
    const cpuCur=cpuGenByM[key]||{};
    const myShifts=[];
    Object.keys(cpuCur).forEach(d=>{
      if(d<todayStr)return;
      const c=cpuCur[d];if(!c)return;
      if(c.early===currentUser.name) myShifts.push({date:d,shift:"early",label:`Früh ${fmtDate(d)}`});
      if(c.early2===currentUser.name) myShifts.push({date:d,shift:"early2",label:`Früh ${fmtDate(d)}`});
      if(c.late===currentUser.name) myShifts.push({date:d,shift:"late",label:`Spät ${fmtDate(d)}`});
    });
    if(!myShifts.length){showToast("Keine CPU-Dienste zum Tausch.");return;}
    // Always show picker so doctor chooses
    setTradePickerReq({...req,isCpu:true});
    setTradePickerShifts(myShifts.map(s=>({...s,selected:false})));
  }

  function cpuAcceptOffer(req,offer){
    if(req.from!==currentUser.name)return;
    const cpuCur=cpuGenByM[key]||{};
    // Check: can't have both Früh and Spät on same day after swap
    const reqDateCpu=cpuCur[req.date]||emptyCPU();
    const offerDateCpu=cpuCur[offer.date]||emptyCPU();
    // After swap: offer.doctor gets req's shift on req.date, req.from gets offer's shift on offer.date
    if(cpuHasShiftOn(offer.doctor,req.date,req.shift)||inn2HasShiftOn(offer.doctor,req.date)){
      showToast(`${offer.doctor} hat an diesem Tag bereits einen Dienst.`);return;}
    if(cpuHasShiftOn(req.from,offer.date,offer.shift)||inn2HasShiftOn(req.from,offer.date)){
      showToast(`${req.from} hat an diesem Tag bereits einen Dienst.`);return;}
    setCpuGenByM(o=>({...o,[key]:{
      ...cpuCur,
      [req.date]:{...reqDateCpu,[req.shift]:offer.doctor},
      [offer.date]:{...offerDateCpu,[offer.shift]:req.from}
    }}));
    setCpuTrades(cpuTrades.map(r=>r.id===req.id?{...r,status:"accepted"}:r));
    setSwapFlash([req.date,offer.date]);
    setTimeout(()=>setSwapFlash([]),2000);
    showSuccess(`🎉 CPU-Dienst getauscht mit ${offer.doctor}`);
  }

  function addDoctor(){
    const name=newDocName.trim(),mail=newDocEmail.trim().toLowerCase();
    if(!name||!mail)return;
    // Check if this is a removed doctor being re-added
    const removed=users.find(u=>u.name===name&&u.role==="removed");
    if(removed){
      setUsers(o=>o.map(u=>u.name===name?{...u,role:"doctor"}:u));
      setNewDocName("");setNewDocEmail("");showToast(`${name} wiederhergestellt`);
      return;
    }
    if(doctors.includes(name)||users.some(u=>u.email===mail))return;
    const next=[...users,{name,email:mail,password:"1234",role:"doctor"}]
      .sort((a,b)=>{if(a.role!==b.role)return a.role==="doctor"?-1:1;return a.name.localeCompare(b.name,"de",{sensitivity:"base"});});
    setUsers(next);
    setAvail(o=>({...o,[name]:Object.fromEntries(days.map(d=>[isoDate(year,month,d),""]))}));
    setNewDocName("");setNewDocEmail("");showToast(`${name} hinzugefügt`);
  }

  function removeDoctor(doc){
    // Save data for undo
    const savedAvail=avail[doc]?{...avail[doc]}:null;
    setUsers(o=>o.map(u=>u.name===doc?{...u,role:"removed"}:u));
    setAvail(o=>{const n={...o};delete n[doc];return n;});
    setConfirmDelete(null);
    // Show undo notification (auto-dismiss after 8s)
    const timer=setTimeout(()=>setRemovedUndo(null),8000);
    setRemovedUndo({name:doc,savedAvail,timer});
  }

  function undoRemoveDoctor(){
    if(!removedUndo)return;
    const{name,savedAvail,timer}=removedUndo;
    clearTimeout(timer);
    setUsers(o=>o.map(u=>u.name===name?{...u,role:"doctor"}:u));
    if(savedAvail)setAvail(o=>({...o,[name]:savedAvail}));
    setRemovedUndo(null);
    showToast(`${name} wiederhergestellt`);
  }

  // An unreleased month is all "offen", which is not a plan anyone can post on
  // a wall. Print the most recent released month instead and say so.
  function monthToPrint(flags,label){
    if(flags[key]) return key;
    const ks=Object.keys(flags).filter(k=>flags[k]).sort();
    if(!ks.length){showToast(`Noch kein freigegebener ${label} vorhanden.`);return "";}
    const past=ks.filter(k=>k<=key);
    const use=past.length?past[past.length-1]:ks[ks.length-1];
    const [uy,um]=use.split("-").map(Number);
    showToast(`${monthTitle} ist noch nicht freigegeben — zeige ${MONTH_NAMES[um-1]} ${uy}.`);
    return use;
  }

  function exportPlan(){
    const pk=monthToPrint(approvedM,"Dienstplan"); if(!pk) return;
    const [py,pmN]=pk.split("-").map(Number); const pm=pmN-1;
    const pTitle=`${MONTH_NAMES[pm]} ${py}`;
    const pDays=Array.from({length:daysInMonth(py,pm)},(_,i)=>i+1);
    const pAsg=genByM[pk]||{};
    const hols=holidaysRLP(py);
    const bl=blanksBefore(py,pm);
    const calCells=pDays.map(d=>{
      const date=isoDate(py,pm,d);const sp=isSpecial(py,pm,d);const st=isSat(py,pm,d);const hol=hols[date];const a=pAsg[date]||emptyA();
      const bg=sp?"#e8eaef":"#f4f5f7";
      let inner=`<div style="font-size:13px;font-weight:700;margin-bottom:4px">${d}</div>`;
      if(hol) inner+=`<div style="font-size:8px;background:#dfe6ed;color:#243b53;border-radius:3px;padding:1px 4px;margin-bottom:3px">${hol}</div>`;
      if(sp&&(st||a.visit)) inner+=`<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:5px;padding:3px 6px;font-size:10px;font-weight:600;color:#9a3412;margin-bottom:2px">${a.visit||"offen"}</div>`;
      if(sp) inner+=`<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:5px;padding:3px 6px;font-size:10px;font-weight:600;color:#1e40af;margin-bottom:2px">${a.day||"offen"}</div>`;
      inner+=`<div style="background:#f5f3ff;border:1px solid #ddd6fe;border-radius:5px;padding:3px 6px;font-size:10px;font-weight:600;color:#5b21b6">${a.night||"offen"}</div>`;
      return`<div style="background:${bg};border:1px solid #dfe2e8;border-radius:8px;padding:8px;min-height:90px">${inner}</div>`;
    });
    const blanksHtml=Array.from({length:bl}).map(()=>'<div></div>').join("");
    const wdHeaders=["Mo","Di","Mi","Do","Fr","Sa","So"].map(w=>`<div style="text-align:center;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#fff;padding:6px;background:#121826;border-radius:4px">${w}</div>`).join("");
    const printHtml='<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><title>Dienstplan '+pTitle+'</title><style>body{font-family:Arial,sans-serif;max-width:1000px;margin:20px auto;color:#111}h1{font-size:22px;font-weight:700;margin-bottom:6px}.grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.footer{font-size:10px;color:#9ca3af;margin-top:16px;text-align:center}@media print{body{margin:8px}@page{size:landscape;margin:8mm}}</style></head><body><h1>'+pTitle+'</h1><p style="color:#6b7280;font-size:13px;margin-bottom:14px">Westpfalz Klinikum Kaiserslautern - INN2 - Dienstplan</p><div class="grid">'+wdHeaders+'</div><div class="grid" style="margin-top:4px">'+blanksHtml+calCells.join("")+'</div><div class="footer">Westpfalz-Klinikum Kaiserslautern · Dienstplaner</div></body></html>';
    const w=window.open("","_blank");
    if(w){w.document.write(printHtml);w.document.close();setTimeout(()=>w.print(),500);}
    else showToast("Popup-Blocker — bitte erlauben.");
  }

  // The CPU month as a printable sheet — the counterpart to exportPlan, for
  // the admin and for the CPU doctors themselves.
  function exportCpuPlan(){
    const pk=monthToPrint(cpuApprovedM,"CPU-Dienstplan"); if(!pk) return;
    const [py,pmN]=pk.split("-").map(Number); const pm=pmN-1;
    const pTitle=`${MONTH_NAMES[pm]} ${py}`;
    const pDays=Array.from({length:daysInMonth(py,pm)},(_,i)=>i+1);
    const hols=holidaysRLP(py);
    const bl=blanksBefore(py,pm);
    const row=(label,who,bg,bd,fg)=>`<div style="background:${bg};border:1px solid ${bd};border-radius:5px;padding:3px 6px;font-size:10px;font-weight:600;color:${fg};margin-bottom:2px"><span style="opacity:.6;font-weight:500">${label}</span> ${who}</div>`;
    const cells=pDays.map(d=>{
      const date=isoDate(py,pm,d);
      const c=(cpuGenByM[pk]||{})[date]||emptyCPU();
      const hol=hols[date];
      let inner=`<div style="font-size:13px;font-weight:700;margin-bottom:4px">${d} <span style="font-size:9px;color:#9ca3af;font-weight:400">${wdShort(py,pm,d)}</span></div>`;
      if(hol) inner+=`<div style="font-size:8px;background:#dfe6ed;color:#243b53;border-radius:3px;padding:1px 4px;margin-bottom:3px">${hol}</div>`;
      // Same ramp as the on-screen CPU calendar: Früh 1 lightest, Spät deepest.
      // A shift nobody is on prints nothing rather than "offen".
      if(c.early)  inner+=row("Früh 1",c.early, "#f0f4f8","#c8d6e5","#334e68");
      if(c.early2) inner+=row("Früh 2",c.early2,"#e8eef4","#c8d6e5","#334e68");
      if(c.late)   inner+=row("Spät",  c.late,  "#dfe6ed","#9fb3c8","#243b53");
      return`<div style="background:#f4f5f7;border:1px solid #dfe2e8;border-radius:8px;padding:8px;min-height:90px">${inner}</div>`;
    });
    const blanksHtml=Array.from({length:bl}).map(()=>'<div></div>').join("");
    const wd=["Mo","Di","Mi","Do","Fr","Sa","So"].map(w=>`<div style="text-align:center;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#fff;padding:6px;background:#121826;border-radius:4px">${w}</div>`).join("");
    const html='<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><title>CPU-Dienstplan '+pTitle+'</title><style>body{font-family:Arial,sans-serif;max-width:1000px;margin:20px auto;color:#111}h1{font-size:22px;font-weight:700;margin-bottom:6px}.grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.footer{font-size:10px;color:#9ca3af;margin-top:16px;text-align:center}@media print{body{margin:8px}@page{size:landscape;margin:8mm}}</style></head><body><h1>'+pTitle+'</h1><p style="color:#6b7280;font-size:13px;margin-bottom:14px">Westpfalz-Klinikum Kaiserslautern - Chest Pain Unit - Dienstplan</p><div class="grid">'+wd+'</div><div class="grid" style="margin-top:4px">'+blanksHtml+cells.join("")+'</div><div class="footer">Westpfalz-Klinikum Kaiserslautern · Dienstplaner</div></body></html>';
    const w=window.open("","_blank");
    if(w){w.document.write(html);w.document.close();setTimeout(()=>w.print(),500);}
    else showToast("Popup-Blocker — bitte erlauben.");
  }


  // Export Urlaubstage as a printable HTML with name + signature field
  // Urlaubskarte: the paper form the hospital uses, filled with the doctor's
  // approved leave for the year they are viewing. No personnel numbers — the
  // card carries the name, the entitlement and the dates, nothing else.
  function exportUrlaub(){
    const name=currentUser.name;
    const yr=URLAUBSKARTE_JAHR;
    const mine=(urlaubDays[name]||[]).filter(d=>d.startsWith(yr+"-")).sort();
    if(mine.length===0){showToast(`Kein genehmigter Urlaub für ${yr}.`);return;}

    const de=iso=>{const [y,m,d]=iso.split("-");return `${d}.${m}.${y}`;};
    // Approved days collapse into blocks; each block becomes one line of the card.
    let rest=URLAUB_TOTAL;
    const filled=groupRanges(mine).map(([from,to])=>{
      const tage=daysBetween(from,to);
      rest-=tage;
      return {from:de(from),to:de(to),art:"U",tage,rest};
    });

    const TOTAL_ROWS=14;
    const cell='border:1px solid #111;padding:6px 5px;height:21px;font-size:11px';
    const body=Array.from({length:TOTAL_ROWS}).map((_,i)=>{
      const r=filled[i];
      const c=(v,align)=>`<td style="${cell};text-align:${align||"left"}">${v===undefined?"":v}</td>`;
      return `<tr>${c(r&&r.from)}${c(r&&r.to)}${c(r&&r.art,"center")}${c(r&&r.tage,"center")}${c("")}${c("")}${c("")}${c("")}${c("")}${c(r&&r.rest,"center")}</tr>`;
    }).join("");

    const head=(t,n,w)=>`<th style="border:1px solid #111;padding:5px 4px;font-size:10px;font-weight:600;vertical-align:top;${w?"width:"+w:""}">${t}<div style="font-weight:400;color:#444;margin-top:10px">${n}</div></th>`;

    const rules=["Diese Urlaubskarte gilt für das Jahr "+yr+".",
      "Der gewünschte Urlaub (U), die gewünschte Dienstbefreiung (D), oder Abfeiern (A) wird in die Spalten 1 bis 4 eingetragen. In Spalte 5 wird der Antrag mit Handzeichen unterschrieben.",
      "Zur Abzeichnung und Genehmigung (Spalten 6 bis 8) wird die Karte den zuständigen Vorgesetzten vorgelegt.",
      "Kann der Urlaub nicht wie beantragt genehmigt werden, so wird nach vorheriger Rücksprache die Zeit in den Spalten 1, 2 und 4 abgeändert.",
      "nach Genehmigung und Eintragung in die Urlaubskartei (Spalten 7 bis 9) wird die Karte der antragstellenden Person zurückgegeben."]
      .map(t=>`<li style="margin-bottom:5px">${t}</li>`).join("");

    const html=`<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><title>Urlaubskarte ${yr} — ${name}</title>
<style>
  body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:0;padding:18px}
  .sheet{max-width:860px;margin:0 auto;border:2px solid #111;padding:14px 16px 20px}
  h1{font-size:21px;font-weight:700;text-align:center;margin:2px 0 14px}
  table{width:100%;border-collapse:collapse}
  .meta td{border:1px solid #111;padding:6px 8px;font-size:11px}
  .meta .lbl{font-weight:700;width:110px}
  .note{font-size:10px;margin:6px 0 16px;padding-left:40px}
  h2{font-size:13px;font-weight:700;margin:4px 0 8px}
  ol{font-size:11px;padding-left:18px;margin:0}
  .sig{border:1px solid #111;border-top:none;height:70px}
  .sighd{border:1px solid #111;padding:6px 8px;font-size:11px;display:flex;gap:120px;font-weight:600}
  @media print{body{padding:0}@page{size:A4 portrait;margin:10mm}}
</style></head><body><div class="sheet">
  <h1>Urlaubskarte</h1>
  <table class="meta" style="margin-bottom:12px">
    <tr><td class="lbl">Name</td><td colspan="3" style="font-size:13px;font-weight:600">${name}</td></tr>
    <tr><td class="lbl">Urlaub</td><td style="font-weight:600">${URLAUB_TOTAL},0</td>
        <td class="lbl">Zusatzurlaub</td><td></td></tr>
    <tr><td class="lbl">Rest Vorjahr</td><td></td>
        <td class="lbl">Gesamtanspruch</td><td></td></tr>
  </table>
  <table>
    <thead><tr>
      ${head("Vom",1,"11%")}${head("Bis",2,"11%")}${head("U* A* D*",3,"7%")}${head("Tage",4,"6%")}
      ${head("Handzeichen d. Bediensteten",5)}${head("gesehen",6)}${head("Vertretung durch",7)}
      ${head("genehmigt",8)}${head("Url.-Kte. ergänzt",9)}${head("Resturlaub lfd.",10)}
    </tr></thead>
    <tbody>
      ${body}
      <tr><td style="${cell}"></td><td style="${cell};font-size:10px">Arbeitszeitverk.</td>
      ${Array.from({length:8}).map(()=>`<td style="${cell}"></td>`).join("")}</tr>
    </tbody>
  </table>
  <div class="note">* Gründe für beantragte Dienstbefreiung vermerken</div>
  <h2>Urlaubskarte ${yr}</h2>
  <ol>${rules}</ol>
  <div style="margin-top:18px">
    <div class="sighd"><span>Datum</span><span>Gründe für beantragte Dienstbefreiung</span></div>
    <div class="sig"></div>
  </div>
</div></body></html>`;

    const w=window.open("","_blank");
    if(w){w.document.write(html);w.document.close();}
    else{
      const url=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));
      const a=document.createElement("a");a.href=url;a.download=`urlaubskarte-${yr}-${name.replace(/\s+/g,"-").toLowerCase()}.html`;a.click();URL.revokeObjectURL(url);
    }
    showToast(`Urlaubskarte ${yr} erstellt`);
  }

  // ── Urlaub picker helpers ───────────────────────────────────────────────────
  const urlaubPickDays  = useMemo(()=>Array.from({length:daysInMonth(urlaubPickYear,urlaubPickMonth)},(_,i)=>i+1),[urlaubPickYear,urlaubPickMonth]);
  const urlaubPickBlanks= blanksBefore(urlaubPickYear,urlaubPickMonth);
  const myUrlaubDays    = urlaubDays[currentUser?.name]||[];

  // ── Login ──────────────────────────────────────────────────────────────────
  if(!currentUser) return(
    <div className="app">
      <style>{css}</style>
      <div className="lw">
        <div className="lc">
          <div className="ll"><Stethoscope size={20}/></div>
          <div className="lt">{loginMode==="register"?"Registrieren":"Dienstplaner WKK"}</div>
          <div style={{marginBottom:16}}/>
          {loginMode==="register"&&<>
            <div className="fm"><label className="fl">Vorname</label><input className="fi" value={regFirstName} onChange={e=>setRegFirstName(e.target.value)}/></div>
            <div className="fm"><label className="fl">Nachname</label><input className="fi" value={regLastName} onChange={e=>setRegLastName(e.target.value)}/></div>
          </>}
          <div className="fm"><label className="fl">Benutzername</label><input className="fi" type="text" autoComplete="off" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(loginMode==="login"?login():loginMode==="register"?register():forgotPw())}/></div>
          {loginMode!=="forgot"&&<div className="fm"><label className="fl">Passwort</label><input className="fi" type="password" autoComplete="off" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(loginMode==="login"?login():register())}/></div>}
          {loginMode==="register"&&<div className="fm"><label className="fl">Passwort wiederholen</label><input className="fi" type="password" value={regPw2} onChange={e=>setRegPw2(e.target.value)} onKeyDown={e=>e.key==="Enter"&&register()}/></div>}
          {loginError&&<div className="lerr">{loginError}</div>}
          {loginMode==="login"&&<button className="lbtn" onClick={login}>Anmelden</button>}
          {loginMode==="register"&&<button className="lbtn" onClick={register}>Konto erstellen</button>}
          {loginMode==="forgot"&&<button className="lbtn" onClick={forgotPw}>Passwort anfordern</button>}
          <div style={{display:"flex",gap:12,marginTop:14,justifyContent:"center"}}>
            {loginMode!=="login"&&<button style={{background:"none",border:"none",color:"#6366f1",fontSize:12,cursor:"pointer",fontFamily:"inherit",padding:0}} onClick={()=>{setLoginMode("login");setLoginError("")}}>&#8592; Zur&uuml;ck</button>}
            {loginMode==="login"&&<button style={{background:"none",border:"none",color:"#6366f1",fontSize:12,cursor:"pointer",fontFamily:"inherit",padding:0}} onClick={()=>{setLoginMode("register");setLoginError("")}}>Registrieren</button>}
            {loginMode==="login"&&<button style={{background:"none",border:"none",color:"#9ca3af",fontSize:12,cursor:"pointer",fontFamily:"inherit",padding:0}} onClick={()=>{setLoginMode("forgot");setLoginError("")}}>Passwort vergessen?</button>}
          </div>
        </div>
      </div>
    </div>
  );

  // ── Main App ───────────────────────────────────────────────────────────────
  return(
    <div className="app">
      <style>{css}</style>
      {toast&&<div className="toast" style={toast.startsWith("🎉")?{background:"#166534",fontSize:14,padding:"12px 24px"}:{}}><CheckCircle2 size={14}/>{toast}</div>}

      {showPwChange&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.4)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>setShowPwChange(false)}>
          <div style={{background:"#fff",borderRadius:14,padding:28,width:"100%",maxWidth:360,boxShadow:"0 20px 60px rgba(0,0,0,.15)"}} onClick={e=>e.stopPropagation()}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
              <div style={{fontSize:16,fontWeight:600}}>Passwort ändern</div>
              <button style={{background:"none",border:"none",cursor:"pointer",color:"#9ca3af",display:"flex"}} onClick={()=>setShowPwChange(false)}><X size={18}/></button>
            </div>
            <div className="fm"><label className="fl">Aktuelles Passwort</label><input className="fi" type="password" value={pwOld} onChange={e=>setPwOld(e.target.value)}/></div>
            <div className="fm"><label className="fl">Neues Passwort</label><input className="fi" type="password" value={pwNew} onChange={e=>setPwNew(e.target.value)}/></div>
            <div className="fm"><label className="fl">Neues Passwort wiederholen</label><input className="fi" type="password" value={pwNew2} onChange={e=>setPwNew2(e.target.value)} onKeyDown={e=>e.key==="Enter"&&changePassword()}/></div>
            <button className="lbtn" style={{marginTop:8}} onClick={changePassword}>Passwort speichern</button>
          </div>
        </div>
      )}

      {/* All vacation for one doctor across the selected year */}
      {urlaubDetailDoc&&(()=>{
        const doc=urlaubDetailDoc, yr=adminUrlaubYear;
        const inYear=(d)=>typeof d==="string"&&d.startsWith(String(yr));
        const approved=(urlaubDays[doc]||[]).filter(inYear);
        const pendReqs=activeRequests.filter(r=>r.doctor===doc&&r.status==="pending"&&(r.days||[]).some(inYear));
        const used=urlaubUsed(doc,yr), pend=urlaubPending(doc,yr), rest=urlaubRemaining(doc,yr);
        const ranges=groupRanges(approved);
        const byMonth=Array.from({length:12},(_,m)=>
          approved.filter(d=>Number(d.slice(5,7))===m+1).length);
        const jumpTo=(iso)=>{const [y,m]=iso.split("-").map(Number);setAdminUrlaubYear(y);setAdminUrlaubMonth(m-1);setUrlaubDetailDoc(null);};
        const Stat=({label,value,color})=>(
          <div style={{flex:1,minWidth:70,background:"#faf5ff",border:"1px solid #ede9fe",borderRadius:8,padding:"8px 10px"}}>
            <div style={{fontSize:10,color:"#8b5cf6",fontWeight:600,marginBottom:2}}>{label}</div>
            <div style={{fontSize:18,fontWeight:700,color}}>{value}</div>
          </div>
        );
        return(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.4)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={()=>setUrlaubDetailDoc(null)}>
          <div style={{background:"#fff",borderRadius:14,padding:24,width:"100%",maxWidth:520,maxHeight:"85vh",overflowY:"auto",boxShadow:"0 20px 60px rgba(0,0,0,.15)"}} onClick={e=>e.stopPropagation()}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div style={{fontSize:16,fontWeight:700,color:"#4c1d95",display:"flex",alignItems:"center",gap:7}}><UrlaubIcon size={17}/>{doc} — {yr}</div>
              <button style={{background:"none",border:"none",cursor:"pointer",color:"#9ca3af",display:"flex"}} onClick={()=>setUrlaubDetailDoc(null)}><X size={18}/></button>
            </div>

            <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
              <Stat label="Anspruch" value={URLAUB_TOTAL} color="#6b7280"/>
              <Stat label="Genommen" value={used} color="#166534"/>
              <Stat label="Ausstehend" value={pend} color="#92400e"/>
              <Stat label="Rest" value={rest} color={rest<=5?"#dc2626":rest<=10?"#d97706":"#6b21a8"}/>
            </div>

            <div style={{fontSize:11,fontWeight:700,color:"#6b21a8",marginBottom:5}}>Verteilung über das Jahr</div>
            <div style={{display:"flex",gap:3,marginBottom:16}}>
              {byMonth.map((n,m)=>(
                <div key={m} onClick={()=>{setAdminUrlaubYear(yr);setAdminUrlaubMonth(m);setUrlaubDetailDoc(null);}}
                  title={`${MONTH_NAMES[m]}: ${n} Tag(e)`}
                  style={{flex:1,cursor:"pointer",textAlign:"center"}}>
                  <div style={{height:34,display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
                    <div style={{width:"100%",height:Math.max(3,Math.round(n/Math.max(1,...byMonth)*34)),
                      background:n?"#9333ea":"#f1f1f4",borderRadius:"3px 3px 0 0"}}/>
                  </div>
                  <div style={{fontSize:7,color:n?"#6b21a8":"#c4c4cc",fontWeight:n?700:400,marginTop:2}}>{MONTH_NAMES[m].slice(0,3)}</div>
                </div>
              ))}
            </div>

            <div style={{fontSize:11,fontWeight:700,color:"#166534",marginBottom:5}}>Genehmigt ({approved.length} Tage)</div>
            {ranges.length===0
              ? <div style={{fontSize:12,color:"#9ca3af",marginBottom:14}}>Kein genehmigter Urlaub in {yr}.</div>
              : <div style={{marginBottom:14}}>{ranges.map(([a,b])=>(
                  <div key={a} onClick={()=>jumpTo(a)} title="Zu diesem Monat springen"
                    style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:7,padding:"6px 10px",marginBottom:4,cursor:"pointer"}}>
                    <span style={{fontSize:12,fontWeight:600,color:"#166534"}}>{a===b?fmtDate(a):`${fmtDate(a)} — ${fmtDate(b)}`}</span>
                    <span style={{fontSize:11,color:"#15803d"}}>{daysBetween(a,b)} Tag(e)</span>
                  </div>
                ))}</div>}

            {pendReqs.length>0&&(<>
              <div style={{fontSize:11,fontWeight:700,color:"#92400e",marginBottom:5}}>Offene Anträge</div>
              {pendReqs.map(r=>(
                <div key={r.id} onClick={()=>jumpTo(r.from)} title="Zu diesem Monat springen"
                  style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,background:"#fffbeb",border:"1px solid #fde68a",borderRadius:7,padding:"6px 10px",marginBottom:4,cursor:"pointer"}}>
                  <span style={{fontSize:12,fontWeight:600,color:"#92400e"}}>{fmtRequestDays(r)}</span>
                  <span style={{fontSize:11,color:"#b45309"}}>{(r.days||[]).length} Tag(e)</span>
                </div>
              ))}
            </>)}
          </div>
        </div>
        );
      })()}

      {showConfetti&&(
        <div className="approve-bar"><CheckCircle2 size={20}/>Dienstplan freigegeben</div>
      )}

      {tradePickerReq&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.35)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>{setTradePickerReq(null);setTradePickerShifts([]);}}>
          <div style={{background:"#fff",borderRadius:12,padding:20,width:"100%",maxWidth:340,boxShadow:"0 16px 48px rgba(0,0,0,.12)"}} onClick={e=>e.stopPropagation()}>
            <div style={{fontSize:14,fontWeight:600,marginBottom:4}}>Tausch anbieten</div>
            <div style={{fontSize:12,color:"#6b7280",marginBottom:14}}>an <strong>{tradePickerReq.from}</strong> · {tradePickerReq.date}</div>

            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              {tradePickerShifts.map(s=>{
                const icons={visit:Stethoscope,day:Sun,night:Moon,early:Sun,early2:Sun,late:Moon};
                const names={visit:"Vd",day:"TD",night:"ND",early:"Früh",early2:"Früh",late:"Spät"};
                const Icon=icons[s.shift]||Sun;
                return(
                  <label key={s.date+s.shift} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",background:s.selected?"#f0f9ff":"#fafafa",border:"1.5px solid "+(s.selected?"#121826":"#e5e7eb"),borderRadius:8,cursor:"pointer",transition:"all .12s"}}>
                    <Icon size={14} style={{color:"#6b7280",flexShrink:0}}/>
                    <div style={{flex:1}}>
                      <span style={{fontSize:13,fontWeight:500}}>{names[s.shift]}</span>
                      <span style={{fontSize:11,color:"#9ca3af",marginLeft:6}}>{s.date.slice(5)}</span>
                    </div>
                    <input type="checkbox" checked={!!s.selected} onChange={()=>setTradePickerShifts(prev=>prev.map(p=>p.date===s.date&&p.shift===s.shift?{...p,selected:!p.selected}:p))} style={{accentColor:"#121826",width:16,height:16}}/>
                  </label>
                );
              })}
            </div>

            <div style={{display:"flex",gap:8,marginTop:14}}>
              <button onClick={()=>{setTradePickerReq(null);setTradePickerShifts([]);}} style={{flex:1,padding:"8px 0",background:"#f4f5f7",border:"1px solid #e5e7eb",borderRadius:7,fontSize:12,fontWeight:500,cursor:"pointer",fontFamily:"inherit",color:"#6b7280"}}>Abbrechen</button>
              <button onClick={()=>{const sel=tradePickerShifts.filter(s=>s.selected);if(!sel.length){showToast("Mindestens einen Dienst wählen.");return;}if(tradePickerReq.isCpu){setCpuTrades(prev=>prev.map(r=>{if(r.id!==tradePickerReq.id)return r;const no=[...(r.offers||[])];sel.forEach(s=>{const oid=`${r.id}-${currentUser.name}-${s.date}-${s.shift}`;if(!no.some(o=>o.id===oid))no.push({id:oid,doctor:currentUser.name,date:s.date,shift:s.shift});});return{...r,offers:no};}));setTradePickerReq(null);setTradePickerShifts([]);showToast(sel.length+" CPU-Dienst(e) angeboten");}else{submitTradeOffers(tradePickerReq,sel);}}} style={{flex:1,padding:"8px 0",background:"#121826",border:"none",borderRadius:7,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#fff",transition:"background .12s"}} onMouseEnter={e=>e.currentTarget.style.background="#1e2a3d"} onMouseLeave={e=>e.currentTarget.style.background="#121826"}>
                Anbieten ({tradePickerShifts.filter(s=>s.selected).length})
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="nav">
        <div className="nb">
          <div className="nl"><Stethoscope size={15} color="#fff"/></div>
          <span className="nt">Dienstplaner WKK</span>
        </div>
        <div className="nav-center" style={{fontSize:17,fontWeight:700}}>{currentUser.name}</div>
        <div className="nr">
          <button className="navbtn" onClick={()=>setShowPwChange(true)}><KeyRound size={13}/>Passwort</button>
          <button className="navbtn" onClick={logout}><LogOut size={13}/>Abmelden</button>
        </div>
      </nav>

      <div className="mb" style={{justifyContent:"center",gap:12}}>
        <button className="btn bg" onClick={()=>changeMonth(-1)}><ChevronLeft size={13}/></button>
        <button className="btn bg" onClick={()=>{setYear(today.getFullYear());setMonth(today.getMonth());}}>Heute</button>
        <div className="mbt" style={{minWidth:180,textAlign:"center"}}>{monthTitle}</div>
        <button className="btn bg" onClick={()=>changeMonth(1)}><ChevronRight size={13}/></button>
      </div>

      <div className="tbar">
        <button className={`tab ${view==="calendar"?"on":""}`} onClick={()=>setView("calendar")}><LayoutGrid size={14}/>Kalender</button>
        {!isAdmin&&<button className={`tab ${view==="wishes"?"on":""}`} onClick={()=>setView("wishes")}><User size={14}/>Meine Wünsche</button>}
        {!isAdmin&&<button className={`tab ${view==="urlaub"?"on":""}`} onClick={()=>setView("urlaub")}><UrlaubIcon size={14}/>Urlaub</button>}
        {isAdmin&&<button className={`tab ${view==="admin"?"on":""}`} onClick={()=>setView("admin")}><Stethoscope size={14}/>Hausdienst</button>}
        {isAdmin&&<button className={`tab ${view==="admincpu"?"on":""}`} onClick={()=>setView("admincpu")}><HeartActivity size={14}/>CPU</button>}
        {isAdmin&&<button className={`tab ${view==="urlaub"?"on":""}`} onClick={()=>setView("urlaub")} ><UrlaubIcon size={14}/>Urlaub{(()=>{const c=new Set(activeRequests.filter(r=>r.status==="pending").map(r=>r.doctor+"|"+(r.from||"").slice(0,7))).size;return c>0?<span className="tbadge">{c}</span>:null;})()}</button>}
      </div>

      <div className="cnt">

        {/* ── Calendar ── */}
        {view==="calendar"&&(
          <div>
            {!approved&&!isAdmin&&<div className="ban banb"><CalendarDays size={14}/>Noch nicht freigegeben — Wünsche unter "Meine Wünsche & Urlaub" eintragen.</div>}
            {approved&&!isAdmin&&(
              <div style={{background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:10,padding:"10px 16px",marginBottom:14,display:"flex",alignItems:"center",gap:8}}>
                <CheckCircle2 size={16} color="#16a34a"/>
                <span style={{fontSize:13,fontWeight:600,color:"#166534"}}>Dienstplan freigegeben</span>
              </div>
            )}
            {approved&&isAdmin&&(
              <div className="ban bang" style={{justifyContent:"space-between"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}><CheckCircle2 size={14}/>Dienstplan freigegeben.</div>
                <button className="btn bg bsm" onClick={()=>{setApprovedM(o=>({...o,[key]:false}));setPlanGenerated(o=>({...o,[key]:true}));setView("admin");}}>Bearbeiten</button>
              </div>
            )}

            {/* Alerts */}
            {(()=>{
              const weekStart=new Date(today);weekStart.setDate(today.getDate()-(today.getDay()||7)+1);
              const weekEnd=addDays(weekStart,6);
              const weekTrades=trades.filter(r=>{if(r.status!=="open"||r.monthKey!==key)return false;const rd=new Date(r.date+"T00:00:00");return rd>=weekStart&&rd<=weekEnd;});
              const weekSick=sickReports.filter(r=>{if(r.status!=="open")return false;const rd=new Date(r.date+"T00:00:00");return rd>=weekStart&&rd<=weekEnd;});
              return(<>
                {weekSick.length>0&&(
                  <div style={{background:"#fef2f2",border:"1.5px solid #fecaca",borderRadius:10,padding:"12px 16px",marginBottom:10,display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:28,height:28,borderRadius:"50%",background:"#dc2626",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><X size={14} color="#fff"/></div>
                    <div>
                      <div style={{fontSize:13,fontWeight:600,color:"#991b1b"}}>Krankmeldung</div>
                      <div style={{fontSize:12,color:"#dc2626",marginTop:1}}>{weekSick.map(r=>r.from+" ("+r.date.slice(5)+")").join(" · ")}</div>
                    </div>
                  </div>
                )}
                {weekTrades.length>0&&(
                  <div style={{background:"#f0f4f8",border:"1.5px solid #c8d6e5",borderRadius:10,padding:"12px 16px",marginBottom:10,display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:28,height:28,borderRadius:"50%",background:"#486581",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Flag size={14} color="#fff"/></div>
                    <div>
                      <div style={{fontSize:13,fontWeight:600,color:"#243b53"}}>Tauschanfrage</div>
                      <div style={{fontSize:12,color:"#334e68",marginTop:1}}>{weekTrades.map(r=>r.from+" ("+r.date.slice(5)+")").join(" · ")}</div>
                    </div>
                  </div>
                )}
              </>);
            })()}

            {/* The download belongs beside the thing it prints, not in the global header. */}
            <div className="cal-h">
              <Stethoscope size={16} style={{color:"#121826",flexShrink:0}}/>
              <span className="cal-t">INN2 Dienstplan</span>
              <span className="cal-sep"/>
              <span className="cal-m">{monthTitle}</span>
              <button className="dlbtn" onClick={exportPlan} style={{marginLeft:"auto"}}><Download size={14}/>Kalender herunterladen</button>
            </div>

            <div className="ch">{[["Montag","Mo"],["Dienstag","Di"],["Mittwoch","Mi"],["Donnerstag","Do"],["Freitag","Fr"],["Samstag","Sa"],["Sonntag","So"]].map(([f,s])=><div key={s} className="cwd"><span className="wd-full">{f}</span><span className="wd-short">{s}</span></div>)}</div>
            <div className="cgrid" onClick={(e)=>{if(!e.target.closest('[data-action-popup]'))setShiftAction(null);}}>
              {Array.from({length:blanks}).map((_,i)=><div key={`bl${i}`}/>)}
              {days.map(day=>{
                const date=isoDate(year,month,day);
                const a=assignments[date]||emptyA();
                const special=isSpecial(year,month,day);
                const sat=isSat(year,month,day);
                const holiday=holidays[date];
                const mine=[a.visit,a.day,a.night].includes(currentUser.name);
                const isToday=date===todayStr;
                const req=trades.find(r=>r.status==="open"&&r.monthKey===key&&r.date===date);
                const sickOpen=sickReports.find(r=>r.status==="open"&&r.monthKey===key&&r.date===date);
                const sickCovered=sickReports.find(r=>r.status==="covered"&&r.monthKey===key&&r.date===date);
                const mySick=sickOpen&&sickOpen.from===currentUser.name;
                const otherSick=sickOpen&&sickOpen.from!==currentUser.name;
                const giveOpen=giveaways.find(g=>g.status==="open"&&g.monthKey===key&&g.date===date);
                const myGive=giveOpen&&giveOpen.from===currentUser.name;
                const desireList=(!approved&&!isAdmin)?[...votes(avail,date,"DW"),...votes(avail,date,"DT"),...votes(avail,date,"DN")]:[];
                let cls="cc";
                if(special)cls+=" wknd";
                if(isToday)cls+=" tod";
                if(mine&&!mySick)cls+=" mine";
                if(req)cls+=" flagged";
                if(sickOpen)cls+=" sick";
                if(swapFlash.includes(date))cls+=" swap-flash";
                const myShift=a.visit===currentUser.name?"visit":a.day===currentUser.name?"day":a.night===currentUser.name?"night":null;
                return(
                  <div key={date} className={cls}>
                    <div className="cc-head">
                      <div className="dn">
                        <span>{day}{req&&<Flag size={9} style={{marginLeft:3,color:"#f97316",verticalAlign:"middle"}}/>}</span>
                        <div style={{display:"flex",alignItems:"center",gap:3}}>
                          {mine&&!mySick&&<span className="mchip">Mein Dienst</span>}
                          {isToday&&<span style={{fontSize:8,fontWeight:700,color:"#fff",background:"#121826",borderRadius:20,padding:"1px 6px",letterSpacing:".03em"}}>Heute</span>}
                        </div>
                      </div>
                    </div>
                    <div className="cc-body">
                      {holiday&&<div className="htag">{holiday}</div>}
                      {req&&<div className="fbanner"><Flag size={8}/>{req.from} bittet um Tausch</div>}
                      {sickCovered&&<div style={{background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:5,padding:"3px 6px",fontSize:8,fontWeight:600,color:"#166534",display:"flex",alignItems:"center",gap:3}}><CheckCircle2 size={8}/>{sickCovered.coveredBy} übernimmt</div>}
                      {giveOpen&&!myGive&&<div style={{background:"#eff6ff",border:"1px solid #bfdbfe",borderRadius:5,padding:"3px 6px",fontSize:8,fontWeight:600,color:"#1e40af",display:"flex",alignItems:"center",gap:3}}><LogOut size={8}/>{giveOpen.from} gibt ab</div>}
                      {!approved&&!isAdmin&&desireList.length>0&&<div className="dtxt">{desireList.slice(0,3).join(", ")}{desireList.length>3?` +${desireList.length-3}`:""}</div>}
                      {(isAdmin||approved)&&special&&(sat||a.visit)&&(
                        <div className={`sp svd ${sickOpen&&sickOpen.shift==="visit"&&sickOpen.from!==currentUser.name?" sp-sick":""}`} style={sickOpen&&sickOpen.shift==="visit"?{background:"#fef2f2",borderColor:"#fecaca",color:"#dc2626"}:{}}>
                          <Stethoscope size={8} style={{opacity:.6,flexShrink:0}}/>
                          <span className="sn">{a.visit||"offen"}{sickOpen&&sickOpen.shift==="visit"&&<span style={{marginLeft:3,fontSize:7,fontWeight:700}}>KRANK</span>}</span>
                        </div>
                      )}
                      {(isAdmin||approved)&&special&&(
                        <div className={`sp std`} style={sickOpen&&sickOpen.shift==="day"?{background:"#fef2f2",borderColor:"#fecaca",color:"#dc2626"}:{}}>
                          <Sun size={8} style={{opacity:.6,flexShrink:0}}/>
                          <span className="sn">{a.day||"offen"}{sickOpen&&sickOpen.shift==="day"&&<span style={{marginLeft:3,fontSize:7,fontWeight:700}}>KRANK</span>}</span>
                        </div>
                      )}
                      {(isAdmin||approved)&&(
                        <div className={`sp snd`} style={sickOpen&&sickOpen.shift==="night"?{background:"#fef2f2",borderColor:"#fecaca",color:"#dc2626"}:{}}>
                          <Moon size={8} style={{opacity:.6,flexShrink:0}}/>
                          <span className="sn">{a.night||"offen"}{sickOpen&&sickOpen.shift==="night"&&<span style={{marginLeft:3,fontSize:7,fontWeight:700}}>KRANK</span>}</span>
                        </div>
                      )}
                    </div>
                    {/* Active request/giveaway inline withdraw */}
                    {!isAdmin&&approved&&mine&&req&&req.from===currentUser.name&&date>=todayStr&&!mySick&&!myGive&&(
                      <div style={{padding:"2px 9px 6px",marginTop:"auto"}}>
                        <button style={{width:"100%",padding:"4px 6px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:5,fontSize:8,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#991b1b",display:"flex",alignItems:"center",justifyContent:"center",gap:3}}
                          onClick={()=>setTrades(trades.filter(r=>r.id!==req.id))}><X size={8}/>Tausch zurückziehen</button>
                      </div>
                    )}
                    {myGive&&date>=todayStr&&(
                      <div style={{padding:"2px 9px 6px",marginTop:"auto"}}>
                        <button style={{width:"100%",padding:"4px 6px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:5,fontSize:8,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#991b1b",display:"flex",alignItems:"center",justifyContent:"center",gap:3}}
                          onClick={()=>withdrawGiveaway(giveOpen)}><X size={8}/>Abgabe zurückziehen</button>
                      </div>
                    )}
                    {/* Other user: take giveaway */}
                    {!isAdmin&&approved&&giveOpen&&!myGive&&date>=todayStr&&(
                      <div style={{padding:"2px 9px 6px",marginTop:"auto"}}>
                        <button style={{width:"100%",padding:"4px 6px",background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:5,fontSize:8,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#166534"}}
                          onClick={()=>takeGiveaway(giveOpen)}>Dienst übernehmen</button>
                      </div>
                    )}
                    {/* Main action button — only when no active request/give/sick */}
                    {!isAdmin&&approved&&mine&&!mySick&&!myGive&&!(req&&req.from===currentUser.name)&&date>=todayStr&&(
                      <div style={{padding:"2px 9px 6px",marginTop:"auto"}}>
                        <button style={{width:"100%",padding:"5px 8px",background:"#121826",border:"none",borderRadius:5,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:4,transition:"all .12s",color:"#fff",fontSize:8,fontWeight:600,letterSpacing:".02em"}}
                          onClick={(e)=>{e.stopPropagation();setShiftAction(shiftAction?.date===date?null:{date,shift:myShift});}}
                          onMouseEnter={e=>e.currentTarget.style.background="#1e2a3d"}
                          onMouseLeave={e=>e.currentTarget.style.background="#121826"}>
                          <Settings size={11}/>Aktionen
                        </button>
                      </div>
                    )}
                    {/* Popup menu */}
                    {shiftAction&&shiftAction.date===date&&mine&&!mySick&&!myGive&&(
                      <div data-action-popup="true" style={{position:"absolute",bottom:4,left:4,right:4,background:"#fff",border:"1.5px solid #121826",borderRadius:8,padding:5,boxShadow:"0 8px 24px rgba(0,0,0,.15)",zIndex:10,display:"flex",flexDirection:"column",gap:3}}>
                        <button style={{padding:"7px 10px",background:"#f8fafc",border:"none",borderRadius:6,fontSize:9,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#243b53",display:"flex",alignItems:"center",gap:5,transition:"background .1s"}}
                          onClick={()=>{requestTrade(date,myShift);setShiftAction(null);}}
                          onMouseEnter={e=>e.currentTarget.style.background="#f0f4f8"}
                          onMouseLeave={e=>e.currentTarget.style.background="#f8fafc"}>
                          <Repeat2 size={10}/>Tausch anfragen
                        </button>
                        <button style={{padding:"7px 10px",background:"#f8fafc",border:"none",borderRadius:6,fontSize:9,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#dc2626",display:"flex",alignItems:"center",gap:5,transition:"background .1s"}}
                          onClick={()=>{reportSick(date,myShift);setShiftAction(null);}}
                          onMouseEnter={e=>e.currentTarget.style.background="#fef2f2"}
                          onMouseLeave={e=>e.currentTarget.style.background="#f8fafc"}>
                          <X size={10}/>Krankmeldung
                        </button>
                        <button style={{padding:"7px 10px",background:"#f8fafc",border:"none",borderRadius:6,fontSize:9,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#1e40af",display:"flex",alignItems:"center",gap:5,transition:"background .1s"}}
                          onClick={()=>{giveAwayShift(date,myShift);setShiftAction(null);}}
                          onMouseEnter={e=>e.currentTarget.style.background="#eff6ff"}
                          onMouseLeave={e=>e.currentTarget.style.background="#f8fafc"}>
                          <LogOut size={10}/>Dienst abgeben
                        </button>
                      </div>
                    )}
                    {/* Sick withdraw */}
                    {!isAdmin&&approved&&mySick&&date>=todayStr&&(
                      <div style={{padding:"2px 9px 6px",marginTop:"auto"}}>
                        <button style={{width:"100%",padding:"4px 6px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:5,fontSize:8,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#991b1b",display:"flex",alignItems:"center",justifyContent:"center",gap:3}}
                          onClick={()=>setSickReports(sickReports.filter(r=>r.id!==sickOpen.id))}><X size={8}/>Krankmeldung zurückziehen</button>
                      </div>
                    )}
                    {/* Other user: cover sick */}
                    {!isAdmin&&approved&&otherSick&&date>=todayStr&&(
                      <div style={{padding:"2px 9px 6px",marginTop:"auto"}}>
                        <button style={{width:"100%",padding:"4px 6px",background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:5,fontSize:8,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#166534"}}
                          onClick={()=>coverSick(sickOpen)}>Dienst übernehmen</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {trades.filter(r=>r.status==="open"&&r.monthKey===key&&(r.from===currentUser.name||!isAdmin)).length>0&&(
              <div className="tlist">
                <div style={{display:"flex",alignItems:"center",gap:8,marginTop:6,marginBottom:2}}>
                  <span style={{width:3,height:13,borderRadius:2,background:"#243b53",flexShrink:0}}/>
                  <span style={{fontSize:13,fontWeight:700,letterSpacing:"-.01em",color:"#121826"}}>Offene Tauschanfragen</span>
                  <span style={{fontSize:10,fontWeight:700,color:"#334e68",background:"#f0f4f8",border:"1px solid #c8d6e5",borderRadius:999,padding:"1px 8px"}}>
                    {trades.filter(r=>r.status==="open"&&r.monthKey===key).length}
                  </span>
                </div>
                {trades.filter(r=>r.status==="open"&&r.monthKey===key).map(req=>{
                  const isRequester=req.from===currentUser.name;
                  return(
                  <div key={req.id} className="tcard">
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
                      <span style={{fontSize:13,display:"flex",alignItems:"center",gap:7,flexWrap:"wrap"}}>
                        <strong>{req.from}</strong>
                        <span style={{fontSize:10,fontWeight:700,letterSpacing:".02em",color:"#243b53",background:"#f0f4f8",border:"1px solid #c8d6e5",borderRadius:4,padding:"1px 6px"}}>
                          {req.shift==="visit"?"Vd":req.shift==="day"?"TD":"ND"}
                        </span>
                        <span style={{color:"#4a5a6a"}}>{fmtDate(req.date)}</span>
                      </span>
                      {!isAdmin&&!isRequester&&(
                        <button style={{padding:"7px 15px",background:"#243b53",color:"#fff",border:"none",borderRadius:7,fontSize:11,fontWeight:600,letterSpacing:".01em",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6,transition:"background .12s"}}
                          onClick={()=>offerTrade(req)}
                          onMouseEnter={e=>e.currentTarget.style.background="#31506e"}
                          onMouseLeave={e=>e.currentTarget.style.background="#243b53"}>
                          <Repeat2 size={11}/>Tausch anbieten
                        </button>
                      )}
                    </div>
                    {isRequester&&(req.offers||[]).length>0&&(
                      <div style={{marginTop:8,borderTop:"1px solid #c8d6e5",paddingTop:8}}>
                        <div style={{fontSize:10,fontWeight:600,color:"#243b53",marginBottom:5}}>Angebotene Dienste — wählen Sie:</div>
                        {(req.offers||[]).map(o=>(
                          <div key={o.id} style={{padding:"6px 8px",background:"#fff",borderRadius:6,display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12,marginBottom:4,border:"1px solid #f3f4f6"}}>
                            <div style={{display:"flex",alignItems:"center",gap:6}}>
                              {o.shift==="visit"&&<Stethoscope size={12} style={{color:"#9a3412"}}/>}
                              {o.shift==="day"&&<Sun size={12} style={{color:"#1e40af"}}/>}
                              {o.shift==="night"&&<Moon size={12} style={{color:"#5b21b6"}}/>}
                              <span><strong>{o.doctor}</strong> · {o.shift==="visit"?"Vd":o.shift==="day"?"TD":"ND"} am {fmtDate(o.date)}</span>
                            </div>
                            <button style={{padding:"4px 10px",background:"#121826",color:"#fff",border:"none",borderRadius:5,fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"background .12s"}}
                              onClick={()=>acceptOffer(req,o)}
                              onMouseEnter={e=>e.currentTarget.style.background="#1e2a3d"}
                              onMouseLeave={e=>e.currentTarget.style.background="#121826"}>Annehmen</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  );
                })}
              </div>
            )}

            {sickReports.filter(r=>r.monthKey===key).length>0&&(
              <div className="tlist">
                <div style={{fontSize:13,fontWeight:600,marginTop:6}}>Krankmeldungen</div>
                {sickReports.filter(r=>r.monthKey===key).map(r=>(
                  <div key={r.id} className={`sickcard ${r.status==="covered"?"covered":""}`}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
                      <span style={{fontSize:13}}>
                        <strong>{r.from}</strong> · {r.shift==="visit"?"Vd":r.shift==="day"?"TD":"ND"} am {fmtDate(r.date)}
                        {r.status==="covered"&&<span style={{color:"#166534",marginLeft:6}}> → <strong>{r.coveredBy}</strong></span>}
                      </span>
                      {!isAdmin&&r.status==="open"&&r.from!==currentUser.name&&(
                        <button style={{padding:"6px 14px",background:"#166534",color:"#fff",border:"none",borderRadius:6,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:5,transition:"background .12s"}}
                          onClick={()=>coverSick(r)}
                          onMouseEnter={e=>e.currentTarget.style.background="#15803d"}
                          onMouseLeave={e=>e.currentTarget.style.background="#166534"}>
                          <CheckCircle2 size={11}/>Dienst übernehmen
                        </button>
                      )}
                      {r.status==="covered"&&r.coveredBy===currentUser.name&&(
                        <button className="btn bg bsm" style={{color:"#dc2626",borderColor:"#fecaca"}} onClick={()=>uncoverSick(r)}><X size={10}/>Rückgängig</button>
                      )}
                      {r.status==="open"&&<span style={{fontSize:11,fontWeight:600,color:"#dc2626",background:"#fef2f2",padding:"2px 8px",borderRadius:20}}>Offen</span>}
                      {r.status==="covered"&&<span style={{fontSize:11,fontWeight:600,color:"#166534",background:"#dcfce7",padding:"2px 8px",borderRadius:20}}>Übernommen</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="sc" style={{marginTop:14}}>
              <div className="leg">
                {Object.entries(CODES).filter(([c])=>c&&c!=="DT"&&c!=="DN").map(([code,info])=>(
                  <span key={code} className="li" style={{background:info.bg,color:info.text,borderColor:info.border}}>
                    {code==="Vd"&&<Stethoscope size={10}/>}
                    {(code==="TW")&&<Sun size={10}/>}
                    {(code==="NW")&&<Moon size={10}/>}
                    <strong>{code}</strong> {info.label}
                  </span>
                ))}
              </div>
            </div>

            {/* ── CPU Calendar (separate) ── */}
            {(cpuDoctors.includes(currentUser.name)||isAdmin)&&!cpuApproved&&(
              <div className="cal-h" style={{marginTop:14}}>
                <span className="cal-t" style={{color:"#334e68"}}>🫀 Chest Pain Unit (CPU)</span>
                <span className="cal-sep"/>
                <span className="cal-m">{monthTitle}</span>
                <span style={{fontSize:10,color:"#9ca3af",background:"#f4f5f7",padding:"2px 8px",borderRadius:20,fontWeight:600}}>noch nicht freigegeben</span>
                <button className="dlbtn" onClick={exportCpuPlan} style={{marginLeft:"auto"}}><Download size={14}/>CPU-Kalender herunterladen</button>
              </div>
            )}
            {(cpuDoctors.includes(currentUser.name)||isAdmin)&&cpuApproved&&(
              <div className="sc" style={{marginTop:14,borderLeft:"3px solid #486581"}}>
                <div className="cal-h">
                  <span className="cal-t" style={{color:"#334e68"}}>🫀 Chest Pain Unit (CPU)</span>
                  <span className="cal-sep"/>
                  <span className="cal-m">{monthTitle}</span>
                  {(isAdmin||cpuDoctors.includes(currentUser.name))&&<button className="dlbtn" onClick={exportCpuPlan} style={{marginLeft:"auto"}}><Download size={14}/>CPU-Kalender herunterladen</button>}
                </div>
                <div className="ch">{[["Montag","Mo"],["Dienstag","Di"],["Mittwoch","Mi"],["Donnerstag","Do"],["Freitag","Fr"],["Samstag","Sa"],["Sonntag","So"]].map(([f,s])=><div key={"cpu"+s} className="cwd"><span className="wd-full">{f}</span><span className="wd-short">{s}</span></div>)}</div>
                <div className="cgrid">
                  {Array.from({length:blanks}).map((_,i)=><div key={`cpubl${i}`}/>)}
                  {days.map(day=>{
                    const date=isoDate(year,month,day);
                    const c=cpuAssignments[date]||emptyCPU();
                    const sp=isSpecial(year,month,day);
                    const hol=holidays[date];
                    const myCpuHere=c.early===currentUser.name?"early":c.early2===currentUser.name?"early2":c.late===currentUser.name?"late":null;
                    const cpuSickHere=cpuSick.find(r=>r.status==="open"&&r.monthKey===key&&r.date===date);
                    const myCpuSick=cpuSickHere&&cpuSickHere.from===currentUser.name;
                    // An open trade request flags that exact shift, so other
                    // doctors spot it on the calendar without opening anything.
                    const cpuTradeOn=(sh)=>cpuTrades.some(r=>r.status==="open"&&r.date===date&&r.shift===sh);
                    const isToday=date===todayStr;
                    let cls="cc";
                    if(sp)cls+=" wknd";
                    if(isToday)cls+=" tod";
                    if(myCpuHere&&!myCpuSick)cls+=" mine";
                    if(cpuSickHere)cls+=" sick";
                    if(swapFlash.includes(date))cls+=" swap-flash";
                    return(
                      <div key={date} className={cls} style={{position:"relative"}}>
                        <div className="cc-head"><div className="dn"><span>{day}</span>
                          <div style={{display:"flex",alignItems:"center",gap:3}}>
                            {myCpuHere&&!myCpuSick&&<span className="mchip" style={{background:"#f0f4f8",color:"#243b53",border:"1px solid #c8d6e5"}}>CPU</span>}
                            {isToday&&<span style={{fontSize:8,fontWeight:700,color:"#fff",background:"#243b53",borderRadius:20,padding:"1px 6px"}}>Heute</span>}
                          </div>
                        </div></div>
                        <div className="cc-body">
                          {hol&&<div className="htag">{hol}</div>}
                          {cpuSickHere&&!myCpuSick&&<div style={{background:"#fef2f2",border:"1px solid #fecaca",borderRadius:4,padding:"2px 5px",fontSize:8,fontWeight:700,color:"#dc2626",marginBottom:2}}>{cpuSickHere.from}: Krank</div>}
                          {/* Released plans are read-only, so two names fit on one line where two
                              dropdowns did not. A shift flagged KRANK or TAUSCH keeps its own row,
                              because that highlight colours the whole row and belongs to one shift. */}
                          {(()=>{
                            const flagged=cpuTradeOn("early")||cpuTradeOn("early2")||
                              (cpuSickHere&&(cpuSickHere.shift==="early"||cpuSickHere.shift==="early2"));
                            if(c.early&&c.early2&&!flagged) return(<>
                              <div className="sp sp2" style={{background:"#f0f4f8",color:"#334e68",border:"1px solid #c8d6e5"}}>
                                <Sun size={8} style={{opacity:.7,flexShrink:0}}/>
                                <span className="sn" title={c.early}>{c.early}</span>
                                <span className="spsep">|</span>
                                <span className="sn" title={c.early2}>{c.early2}</span>
                              </div>
                              <div className="sp pairfb" style={{background:"#f0f4f8",color:"#334e68",border:"1px solid #c8d6e5"}}>
                                <Sun size={8} style={{opacity:.7,flexShrink:0}}/><span className="sn">{c.early}</span></div>
                              <div className="sp pairfb" style={{background:"#e8eef4",color:"#334e68",border:"1px solid #c8d6e5"}}>
                                <Sun size={8} style={{opacity:.7,flexShrink:0}}/><span className="sn">{c.early2}</span></div>
                            </>);
                            return(<>
                              {c.early&&(()=>{const tr=cpuTradeOn("early");return(<div className="sp" style={tr?{background:"#fff7ed",color:"#9a3412",border:"1.5px solid #fb923c"}:{background:"#f0f4f8",color:"#334e68",border:"1px solid #c8d6e5"}}><Sun size={8} style={{opacity:.7,flexShrink:0}}/><span className="sn">{c.early}{cpuSickHere&&cpuSickHere.shift==="early"&&<span style={{marginLeft:3,fontSize:7,fontWeight:700,color:"#dc2626"}}>KRANK</span>}{tr&&<span style={{marginLeft:3,fontSize:7,fontWeight:700,color:"#ea580c"}}>TAUSCH</span>}</span></div>);})()}
                              {c.early2&&(()=>{const tr=cpuTradeOn("early2");return(<div className="sp" style={tr?{background:"#fff7ed",color:"#9a3412",border:"1.5px solid #fb923c"}:{background:"#e8eef4",color:"#334e68",border:"1px solid #c8d6e5"}}><Sun size={8} style={{opacity:.7,flexShrink:0}}/><span className="sn">{c.early2}{cpuSickHere&&cpuSickHere.shift==="early2"&&<span style={{marginLeft:3,fontSize:7,fontWeight:700,color:"#dc2626"}}>KRANK</span>}{tr&&<span style={{marginLeft:3,fontSize:7,fontWeight:700,color:"#ea580c"}}>TAUSCH</span>}</span></div>);})()}
                            </>);
                          })()}
                          {!sp&&c.late&&(()=>{const tr=cpuTradeOn("late");return(<div className="sp" style={tr?{background:"#fff7ed",color:"#9a3412",border:"1.5px solid #fb923c"}:{background:"#dfe6ed",color:"#243b53",border:"1px solid #9fb3c8"}}><Moon size={8} style={{opacity:.7,flexShrink:0}}/><span className="sn">{c.late}{cpuSickHere&&cpuSickHere.shift==="late"&&<span style={{marginLeft:3,fontSize:7,fontWeight:700,color:"#dc2626"}}>KRANK</span>}{tr&&<span style={{marginLeft:3,fontSize:7,fontWeight:700,color:"#ea580c"}}>TAUSCH</span>}</span></div>);})()}
                        </div>
                        {myCpuHere&&!myCpuSick&&date>=todayStr&&!cpuTrades.some(r=>r.status==="open"&&r.date===date&&r.from===currentUser.name)&&(
                          <div style={{padding:"2px 9px 6px",marginTop:"auto"}}>
                            <button style={{width:"100%",padding:"5px 8px",background:"#334e68",border:"none",borderRadius:5,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:4,color:"#fff",fontSize:8,fontWeight:600}} onClick={(e)=>{e.stopPropagation();setShiftAction(shiftAction?.date===date&&shiftAction?.cpu?null:{date,shift:myCpuHere,cpu:true});}}><Settings size={10}/>Aktionen</button>
                          </div>
                        )}
                        {/* CPU trade withdraw */}
                        {cpuTrades.some(r=>r.status==="open"&&r.date===date&&r.from===currentUser.name)&&date>=todayStr&&(
                          <div style={{padding:"2px 9px 6px",marginTop:"auto"}}><button style={{width:"100%",padding:"4px 6px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:5,fontSize:8,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#991b1b",display:"flex",alignItems:"center",justifyContent:"center",gap:3}} onClick={()=>setCpuTrades(cpuTrades.filter(r=>!(r.date===date&&r.from===currentUser.name)))}><X size={8}/>Tausch zurückziehen</button></div>
                        )}
                        {/* CPU trade offer button for other CPU doctors */}
                        {cpuTrades.some(r=>r.status==="open"&&r.date===date&&r.from!==currentUser.name)&&cpuDoctors.includes(currentUser.name)&&!cpuTrades.some(r=>r.date===date&&r.from===currentUser.name)&&date>=todayStr&&(
                          <div style={{padding:"2px 9px 6px",marginTop:"auto"}}><button style={{width:"100%",padding:"4px 6px",background:"#f0f4f8",border:"1px solid #c8d6e5",borderRadius:5,fontSize:8,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#334e68"}} onClick={()=>{const req=cpuTrades.find(r=>r.status==="open"&&r.date===date&&r.from!==currentUser.name);if(req)cpuOfferTrade(req);}}>Tausch anbieten</button></div>
                        )}
                        {/* CPU trade request banner */}
                        {cpuTrades.some(r=>r.status==="open"&&r.date===date)&&(
                          <div style={{margin:"2px 9px",background:"#f0f4f8",border:"1px solid #c8d6e5",borderRadius:4,padding:"2px 5px",fontSize:7,fontWeight:600,color:"#334e68"}}><Flag size={7}/> {cpuTrades.find(r=>r.status==="open"&&r.date===date)?.from}: Tausch</div>
                        )}
                        {myCpuSick&&date>=todayStr&&(
                          <div style={{padding:"2px 9px 6px",marginTop:"auto"}}><button style={{width:"100%",padding:"4px 6px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:5,fontSize:8,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#991b1b",display:"flex",alignItems:"center",justifyContent:"center",gap:3}} onClick={()=>setCpuSick(cpuSick.filter(r=>r.id!==cpuSickHere.id))}><X size={8}/>Zurückziehen</button></div>
                        )}
                        {cpuSickHere&&!myCpuSick&&cpuDoctors.includes(currentUser.name)&&date>=todayStr&&(
                          <div style={{padding:"2px 9px 6px",marginTop:"auto"}}><button style={{width:"100%",padding:"4px 6px",background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:5,fontSize:8,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#166534"}} onClick={()=>cpuCoverSick(cpuSickHere)}>Dienst übernehmen</button></div>
                        )}
                        {shiftAction&&shiftAction.date===date&&shiftAction.cpu&&(
                          <div data-action-popup="true" style={{position:"absolute",bottom:4,left:4,right:4,background:"#fff",border:"1.5px solid #334e68",borderRadius:8,padding:5,boxShadow:"0 8px 24px rgba(0,0,0,.15)",zIndex:10,display:"flex",flexDirection:"column",gap:3}}>
                            <button style={{padding:"7px 10px",background:"#f0f4f8",border:"none",borderRadius:6,fontSize:9,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#243b53",display:"flex",alignItems:"center",gap:5}} onClick={()=>{cpuRequestTrade(date,myCpuHere);setShiftAction(null);}}><Repeat2 size={10}/>Tausch anfragen</button>
                            <button style={{padding:"7px 10px",background:"#f0f4f8",border:"none",borderRadius:6,fontSize:9,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#dc2626",display:"flex",alignItems:"center",gap:5}} onClick={()=>{cpuReportSick(date,myCpuHere);setShiftAction(null);}}><X size={10}/>Krankmeldung</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* CPU Trade list */}
                {cpuTrades.filter(r=>r.status==="open"&&r.monthKey===key).length>0&&(
                  <div style={{marginTop:12}}>
                    <div style={{fontSize:13,fontWeight:600,color:"#334e68",marginBottom:6}}>CPU-Tauschanfragen</div>
                    {cpuTrades.filter(r=>r.status==="open"&&r.monthKey===key).map(req=>{
                      const isReq=req.from===currentUser.name;
                      return(
                        <div key={req.id} style={{background:"#f0f4f8",border:"1px solid #c8d6e5",borderRadius:8,padding:"10px 12px",marginBottom:6}}>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:6}}>
                            <span style={{fontSize:12}}><strong>{req.from}</strong> · {req.shift==="early"?"Früh":"Spät"} am {fmtDate(req.date)}</span>
                            {!isReq&&cpuDoctors.includes(currentUser.name)&&(
                              <button style={{padding:"5px 12px",background:"#334e68",color:"#fff",border:"none",borderRadius:5,fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}} onClick={()=>cpuOfferTrade(req)}>Tausch anbieten</button>
                            )}
                          </div>
                          {isReq&&(req.offers||[]).length>0&&(
                            <div style={{marginTop:6,borderTop:"1px solid #c8d6e5",paddingTop:6}}>
                              <div style={{fontSize:10,fontWeight:600,color:"#243b53",marginBottom:4}}>Angebotene Dienste:</div>
                              {(req.offers||[]).map(o=>(
                                <div key={o.id} style={{padding:"5px 8px",background:"#fff",borderRadius:5,display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:11,marginBottom:3,border:"1px solid #dfe6ed"}}>
                                  <span><strong>{o.doctor}</strong> · {o.shift==="early"?"Früh":"Spät"} am {fmtDate(o.date)}</span>
                                  <button style={{padding:"3px 8px",background:"#334e68",color:"#fff",border:"none",borderRadius:4,fontSize:9,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}} onClick={()=>cpuAcceptOffer(req,o)}>Annehmen</button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* CPU Monatsübersicht for user */}
                <div style={{marginTop:12,overflowX:"auto"}}>
                  <div style={{fontSize:12,fontWeight:600,color:"#334e68",marginBottom:6}}>CPU Monatsübersicht</div>
                  <table style={{borderCollapse:"collapse",fontSize:10,whiteSpace:"nowrap"}}>
                    <thead>
                      <tr>
                        <th style={{padding:"4px 8px",textAlign:"left",fontWeight:600,color:"#243b53",borderBottom:"2px solid #c8d6e5",position:"sticky",left:0,background:"#fff",zIndex:1}}>Arzt</th>
                        {days.map(d=>{
                          const sp=isSpecial(year,month,d);
                          return <th key={d} style={{padding:"4px 3px",textAlign:"center",fontWeight:sp?700:500,color:sp?"#334e68":"#9ca3af",borderBottom:"2px solid #c8d6e5",background:sp?"#f0f4f8":"#fff",minWidth:26}}><div style={{fontSize:7}}>{wdShort(year,month,d)}</div>{d}</th>;
                        })}
                        <th style={{padding:"4px 6px",textAlign:"center",fontWeight:700,color:"#121826",borderBottom:"2px solid #c8d6e5"}}>Std</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cpuDoctors.filter(d=>doctors.includes(d)).map(doc=>{
                        let fd=0,sd=0,fw=0;
                        Object.entries(cpuAssignments).forEach(([date,c])=>{
                          const dt=new Date(date+"T00:00:00");
                          const sp=isSpecial(dt.getFullYear(),dt.getMonth(),dt.getDate());
                          if(c.early===doc||c.early2===doc){if(sp)fw++;else fd++;}
                          if(c.late===doc)sd++;
                        });
                        const hours=fd*8+sd*8+fw*11.75;
                        return(
                          <tr key={doc} style={{borderBottom:"1px solid #e8eef4",fontWeight:doc===currentUser.name?600:400}}>
                            <td style={{padding:"4px 8px",fontWeight:doc===currentUser.name?700:500,borderBottom:"1px solid #e8eef4",position:"sticky",left:0,background:doc===currentUser.name?"#f0f4f8":"#fff",zIndex:1}}>{doc}</td>
                            {days.map(d=>{
                              const date=isoDate(year,month,d);
                              const c=cpuAssignments[date]||emptyCPU();
                              const sp=isSpecial(year,month,d);
                              const inn2Day=(genByM[key]||{})[date]||emptyA();
                              const hasND=inn2Day.night===doc;
                              const hasTD=inn2Day.day===doc&&sp;
                              let label="";let bg="#fff";let color="#e5e7eb";
                              if(c.early===doc||c.early2===doc){label=sp?"FW":"F";bg="#f0f4f8";color="#334e68";}
                              else if(c.late===doc){label="S";bg="#dfe6ed";color="#243b53";}
                              else if(hasND){label="ND";bg="#f5f3ff";color="#5b21b6";}
                              else if(hasTD){label="TD";bg="#eff6ff";color="#1e40af";}
                              return <td key={d} style={{padding:"3px 2px",textAlign:"center",fontWeight:label?700:400,fontSize:9,background:sp&&!label?"#f8f9fb":bg,color,border:"1px solid #f0f0f0"}}>{label||"–"}</td>;
                            })}
                            <td style={{padding:"4px 6px",textAlign:"center",fontWeight:700,fontSize:10,color:"#121826"}}>{hours?hours.toFixed(hours%1?2:0):""}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div style={{marginTop:4,fontSize:9,color:"#9ca3af"}}>F = Früh 8h · S = Spät 8h · FW = WE/Feiertag 11,75h · <span style={{color:"#7c3aed"}}>ND</span> / <span style={{color:"#1e40af"}}>TD</span> = Hausdienst</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Meine Wünsche & Urlaub ── */}
        {view==="wishes"&&!isAdmin&&(
          <div>
            {approved?(
              <div>
                <div className="ban bang" style={{marginBottom:16}}>
                  <CheckCircle2 size={14}/>
                  <div><strong>{monthTitle}</strong> ist freigegeben. Ihre Dienste sehen Sie im Kalender. Wünsche unten für <strong>{nextMTitle}</strong>.</div>
                </div>

                {nextMApproved?(
                  <div className="ban bang" style={{marginBottom:0}}><CheckCircle2 size={14}/>{nextMTitle} ist ebenfalls freigegeben.</div>
                ):(
                  <div>
                    <div className="sec">
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                        <div className="sec-t"><CalendarDays size={14}/>INN2 Dienstwünsche — {nextMTitle}</div>
                        <button className="btn bn" onClick={()=>showToast("Wünsche gespeichert")}><Save size={13}/>Speichern</button>
                      </div>
                      <div style={{display:"flex",flexWrap:"wrap",gap:6,alignItems:"center",marginBottom:8,fontSize:11,color:"#9ca3af"}}><span>Wochentage:</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.DW.bg,color:CODES.DW.active,border:"1px solid "+CODES.DW.border}}>DW</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.U.bg,color:CODES.U.active,border:"1px solid "+CODES.U.border}}>U</span>
                    <span style={{color:"#d1d5db"}}>·</span>
                    <span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CPU_CODES.HD.bg,color:CPU_CODES.HD.active,border:"1px solid "+CPU_CODES.HD.border}}>HW</span>
                    <span>über + : INN2-Hausdienst</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.kD.bg,color:CODES.kD.active,border:"1px solid "+CODES.kD.border}}>kD</span><span style={{color:"#d1d5db"}}>·</span><span>WE/Feiertag:</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.TW.bg,color:CODES.TW.active,border:"1px solid "+CODES.TW.border}}>TW</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.NW.bg,color:CODES.NW.active,border:"1px solid "+CODES.NW.border}}>NW</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.U.bg,color:CODES.U.active,border:"1px solid "+CODES.U.border}}>U</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.kD.bg,color:CODES.kD.active,border:"1px solid "+CODES.kD.border}}>kD</span></div>

                      <div className="ch">{["Mo","Di","Mi","Do","Fr","Sa","So"].map(w=><div key={w} className="cwd">{w}</div>)}</div>
                      <div className="cgrid">
                        {Array.from({length:nextMBlanks}).map((_,i)=><div key={`nwb${i}`}/>)}
                        {nextMDays.map(day=>{
                          const date=isoDate(nextY,nextM,day);
                          const uState=urlaubState(currentUser.name,date); // "approved" | "pending" | "selected" | ""
                          const code=(avail[currentUser.name]?.[date]||"")||(uState?"U":"");
                          const info=CODES[code]||CODES[""];
                          const spec=isSpecial(nextY,nextM,day);
                          const codesForDay=spec?["TW","NW","U","kD"]:["DW","U","kD"];
                          const uTint=uState==="approved"?{background:"#f3e8ff",border:"1.5px solid #c084fc"}
                                     :uState==="pending"?{background:"#fef3c7",border:"1.5px solid #fde68a"}
                                     :uState==="selected"?{background:"#dbeafe",border:"1.5px solid #93c5fd"}:null;
                          return(
                            <div key={date} style={{background:code?info.bg:"#f4f5f7",border:"1.5px solid "+(code?info.border:"#eaecf0"),borderRadius:8,padding:"6px 3px",display:"flex",flexDirection:"column",alignItems:"center",gap:3,minHeight:72,...(uTint||{})}}>
                              <div style={{fontSize:13,fontWeight:700,color:code?info.text:"#121826"}}>{day}</div>
                              {uState&&<div style={{fontSize:7,fontWeight:700,letterSpacing:".04em",color:uState==="approved"?"#6b21a8":uState==="pending"?"#92400e":"#1e40af"}}>
                                {uState==="approved"?"GENEHMIGT":uState==="pending"?"OFFEN":"AUSGEWÄHLT"}
                              </div>}
                              <div style={{display:"flex",flexWrap:"wrap",gap:3,justifyContent:"center",marginTop:"auto"}}>
                                {codesForDay.map(c=>{
                                  const ci=CODES[c];const active=code===c;
                                  return(
                                    <button key={c} onClick={()=>updateCode(currentUser.name,date,active?"":c)}
                                      style={{padding:"6px 10px",borderRadius:6,fontSize:10,fontWeight:700,cursor:"pointer",border:"1.5px solid "+(active?ci.active:ci.border),background:active?ci.active:"#fff",color:active?"#fff":"#aaa",fontFamily:"inherit",lineHeight:1.2,transition:"all .1s",minHeight:28}}>
                                      {c}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ):pastMonth?(
              <div className="ban bana"><CalendarDays size={14}/>Vergangener Monat — Abstimmung geschlossen.</div>
            ):(
              <div>
                {/* CPU-Dienstwünsche — only for doctors on the CPU roster */}
                {cpuDoctors.includes(currentUser.name)&&<div className="sec" style={{marginTop:14}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                    <div className="sec-t">🫀 CPU-Dienstwünsche</div>
                    <div style={{display:"flex",gap:6,alignItems:"center"}}>
                      <button className="btn" onClick={()=>setHdMode(v=>!v)}
                        style={{background:hdMode?CPU_CODES.HD.active:CPU_CODES.HD.bg,color:hdMode?"#fff":CPU_CODES.HD.text,
                          border:"1px solid "+(hdMode?CPU_CODES.HD.active:CPU_CODES.HD.border),fontWeight:600}}>
                        {hdMode?"Fertig":"Hausdienstwunsch"}
                      </button>
                      <button className="btn bn" onClick={()=>showToast("CPU-Wünsche gespeichert")}><Save size={13}/>Speichern</button>
                    </div>
                  </div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:6,alignItems:"center",marginBottom:8,fontSize:11,color:"#9ca3af"}}>
                    <span>Wochentage:</span>
                    {["FD","SD","WD","HD","Frei"].map(c=><span key={c} style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CPU_CODES[c].bg,color:CPU_CODES[c].active,border:"1px solid "+CPU_CODES[c].border}}>{c}</span>)}
                    <span style={{color:"#d1d5db"}}>·</span><span>WE/Feiertag:</span>
                    <span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CPU_CODES.WD.bg,color:CPU_CODES.WD.active,border:"1px solid "+CPU_CODES.WD.border}}>WD</span>
                    <span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.U.bg,color:CODES.U.active,border:"1px solid "+CODES.U.border}}>U</span>
                  </div>
                  <div className="ch">{["Mo","Di","Mi","Do","Fr","Sa","So"].map(w=><div key={w} className="cwd">{w}</div>)}</div>
                  <div className="cgrid">
                    {Array.from({length:blanks}).map((_,i)=><div key={`cpb${i}`}/>)}
                    {days.map(day=>{
                      const date=isoDate(year,month,day);
                      const ccode=cpuAvail[currentUser.name]?.[date]||"";
                      const cinfo=CPU_CODES[ccode]||CPU_CODES[""];
                      const cspec=isSpecial(year,month,day);
                      const cu=urlaubState(currentUser.name,date);
                      // Spät only runs on weekdays, so it cannot be wished at a weekend.
                      const cpuCodesForDay=cspec?["WD","Frei","U"]:["FD","SD","Frei","U"];
                      return(
                        <div key={date} style={{background:ccode?cinfo.bg:"#f4f5f7",border:"1.5px solid "+(ccode?cinfo.border:"#eaecf0"),borderRadius:8,padding:"6px 3px",display:"flex",flexDirection:"column",alignItems:"center",gap:3,minHeight:72,...(cu==="approved"?{background:"#f3e8ff",border:"1.5px solid #c084fc"}:cu==="pending"?{background:"#fef3c7",border:"1.5px solid #fde68a"}:cu==="selected"?{background:"#dbeafe",border:"1.5px solid #93c5fd"}:{})}}>
                          <div style={{fontSize:13,fontWeight:700,color:ccode?cinfo.text:"#121826"}}>{day}</div>
                          {cu&&<div style={{fontSize:7,fontWeight:700,letterSpacing:".04em",color:cu==="approved"?"#6b21a8":cu==="pending"?"#92400e":"#1e40af"}}>
                            {cu==="approved"?"GENEHMIGT":cu==="pending"?"OFFEN":"AUSGEWÄHLT"}
                          </div>}
                          <div style={{display:"flex",flexWrap:"wrap",gap:3,justifyContent:"center",marginTop:"auto"}}>
                              {cpuCodesForDay.map(c=>{
                                const ci=c==="U"?CODES.U:CPU_CODES[c];
                                const on=c==="U"?(cu==="pending"||cu==="selected"):ccode===c;
                                return(
                                  <button key={c} title={ci.label}
                                    onClick={()=>c==="U"?(ccode==="HD"?showToast("Hausdienst und Urlaub am selben Tag sind nicht möglich."):updateCode(currentUser.name,date,on?"":"U")):updateCpuCode(currentUser.name,date,on?"":c)}
                                    style={{padding:"6px 7px",borderRadius:6,fontSize:10,fontWeight:700,cursor:"pointer",border:"1.5px solid "+(on?ci.active:ci.border),background:on?ci.active:"#fff",color:on?"#fff":"#aaa",fontFamily:"inherit",lineHeight:1.2,transition:"all .1s",minHeight:28}}>
                                    {c}
                                  </button>
                                );
                              })}
                              {(hdMode||ccode==="HD")&&(()=>{const hi=CPU_CODES.HD;const on=ccode==="HD";return(
                                <button title={hi.label} onClick={()=>updateCpuCode(currentUser.name,date,on?"":"HD")}
                                  style={{padding:"6px 7px",borderRadius:6,fontSize:10,fontWeight:700,cursor:"pointer",border:"1.5px solid "+(on?hi.active:hi.border),background:on?hi.active:"#fff",color:on?"#fff":"#aaa",fontFamily:"inherit",lineHeight:1.2,minHeight:28}}>
                                  HD
                                </button>);})()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>}

                {/* Dienstwünsche — CPU doctors use their own calendar instead */}
                {!cpuDoctors.includes(currentUser.name)&&<div className="sec">
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                    <div className="sec-t"><CalendarDays size={14}/>INN2 Dienstwünsche</div>
                    <button className="btn bn" onClick={()=>showToast("Wünsche gespeichert")}><Save size={13}/>Speichern</button>
                  </div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:6,alignItems:"center",marginBottom:8,fontSize:11,color:"#9ca3af"}}><span>Wochentage:</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.DW.bg,color:CODES.DW.active,border:"1px solid "+CODES.DW.border}}>DW</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.U.bg,color:CODES.U.active,border:"1px solid "+CODES.U.border}}>U</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.kD.bg,color:CODES.kD.active,border:"1px solid "+CODES.kD.border}}>kD</span><span style={{color:"#d1d5db"}}>·</span><span>WE/Feiertag:</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.TW.bg,color:CODES.TW.active,border:"1px solid "+CODES.TW.border}}>TW</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.NW.bg,color:CODES.NW.active,border:"1px solid "+CODES.NW.border}}>NW</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.U.bg,color:CODES.U.active,border:"1px solid "+CODES.U.border}}>U</span><span style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CODES.kD.bg,color:CODES.kD.active,border:"1px solid "+CODES.kD.border}}>kD</span></div>

                  <div className="ch">{["Mo","Di","Mi","Do","Fr","Sa","So"].map(w=><div key={w} className="cwd">{w}</div>)}</div>
                  <div className="cgrid">
                    {Array.from({length:blanks}).map((_,i)=><div key={`wb${i}`}/>)}
                    {days.map(day=>{
                      const date=isoDate(year,month,day);
                      const uState=urlaubState(currentUser.name,date);
                      const code=(avail[currentUser.name]?.[date]||"")||(uState?"U":"");
                      const info=CODES[code]||CODES[""];
                      const spec=isSpecial(year,month,day);
                      const codesForDay=spec?["TW","NW","U","kD"]:["DW","U","kD"];
                      const uTint=uState==="approved"?{background:"#f3e8ff",border:"1.5px solid #c084fc"}
                                 :uState==="pending"?{background:"#fef3c7",border:"1.5px solid #fde68a"}
                                 :uState==="selected"?{background:"#dbeafe",border:"1.5px solid #93c5fd"}:null;
                      return(
                        <div key={date} style={{background:code?info.bg:"#f4f5f7",border:"1.5px solid "+(code?info.border:"#eaecf0"),borderRadius:8,padding:"6px 3px",display:"flex",flexDirection:"column",alignItems:"center",gap:3,minHeight:72,...(uTint||{})}}>
                          <div style={{fontSize:13,fontWeight:700,color:code?info.text:"#121826"}}>{day}</div>
                          {uState&&<div style={{fontSize:7,fontWeight:700,letterSpacing:".04em",color:uState==="approved"?"#6b21a8":uState==="pending"?"#92400e":"#1e40af"}}>
                            {uState==="approved"?"GENEHMIGT":uState==="pending"?"OFFEN":"AUSGEWÄHLT"}
                          </div>}
                          <div style={{display:"flex",flexWrap:"wrap",gap:3,justifyContent:"center",marginTop:"auto"}}>
                            {codesForDay.map(c=>{
                              const ci=CODES[c];const active=code===c;
                              return(
                                <button key={c} onClick={()=>updateCode(currentUser.name,date,active?"":c)}
                                  style={{padding:"6px 10px",borderRadius:6,fontSize:10,fontWeight:700,cursor:"pointer",border:"1.5px solid "+(active?ci.active:ci.border),background:active?ci.active:"#fff",color:active?"#fff":"#aaa",fontFamily:"inherit",lineHeight:1.2,transition:"all .1s",minHeight:28}}>
                                  {c}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>}

                {/* Abkürzungen */}
                <div className="sc" style={{marginTop:14}}>
                  <div style={{fontSize:12,fontWeight:600,marginBottom:6}}>Abkürzungen</div>
                  <div className="leg">
                    {/* CPU doctors plan from the CPU calendar, so they get its codes;
                        everyone else gets the INN2 ones. */}
                    {cpuDoctors.includes(currentUser.name)
                      ?<>
                        {["FD","SD","WD","HD","Frei"].map(code=>{const info=CPU_CODES[code];return(
                          <span key={code} className="li" style={{background:info.bg,color:info.text,borderColor:info.border}}>
                            <strong>{code}</strong> {info.label}
                          </span>
                        );})}
                        <span className="li" style={{background:CODES.U.bg,color:CODES.U.text,borderColor:CODES.U.border}}>
                          <strong>U</strong> {CODES.U.label}
                        </span>
                      </>
                      :Object.entries(CODES).filter(([c])=>c&&c!=="DT"&&c!=="DN").map(([code,info])=>(
                        <span key={code} className="li" style={{background:info.bg,color:info.text,borderColor:info.border}}>
                          {code==="Vd"&&<Stethoscope size={10}/>}
                          {code==="TW"&&<Sun size={10}/>}
                          {code==="NW"&&<Moon size={10}/>}
                          <strong>{code}</strong> {info.label}
                        </span>
                      ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* ── Urlaub Tab ── */}
        {view==="urlaub"&&currentUser&&(
          <div>
            {/* ── Doctor view ── */}
            {!isAdmin&&(<div>
            {/* Resturlaub balance card */}
            {(()=>{
              const yr=urlaubPickYear;
              const used=urlaubUsed(currentUser.name,yr);
              const pending=urlaubPending(currentUser.name,yr);
              const remaining=urlaubRemaining(currentUser.name,yr);
              const pct=Math.round((used/URLAUB_TOTAL)*100);
              return(
                <div style={{background:"linear-gradient(135deg,#f5f3ff 0%,#ede9fe 100%)",border:"1.5px solid #ddd6fe",borderRadius:12,padding:"16px 20px",marginBottom:16}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10,flexWrap:"wrap",gap:8}}>
                    <div style={{fontSize:15,fontWeight:700,color:"#4c1d95",display:"flex",alignItems:"center",gap:6}}><UrlaubIcon size={16}/>Resturlaub {yr}</div>
                    <button className="btn bpurple bsm" onClick={exportUrlaub}><Download size={12}/>Urlaubskarte</button>
                  </div>
                  <div style={{display:"flex",gap:16,flexWrap:"wrap",marginBottom:10}}>
                    <div style={{textAlign:"center"}}>
                      <div style={{fontSize:28,fontWeight:800,color:"#6b21a8"}}>{remaining}</div>
                      <div style={{fontSize:10,color:"#7c3aed",fontWeight:600}}>Verbleibend</div>
                    </div>
                    <div style={{textAlign:"center"}}>
                      <div style={{fontSize:28,fontWeight:800,color:"#9333ea"}}>{used}</div>
                      <div style={{fontSize:10,color:"#7c3aed",fontWeight:600}}>Genommen</div>
                    </div>
                    {pending>0&&<div style={{textAlign:"center"}}>
                      <div style={{fontSize:28,fontWeight:800,color:"#d97706"}}>{pending}</div>
                      <div style={{fontSize:10,color:"#b45309",fontWeight:600}}>Ausstehend</div>
                    </div>}
                    <div style={{textAlign:"center"}}>
                      <div style={{fontSize:28,fontWeight:800,color:"#c4b5fd"}}>{URLAUB_TOTAL}</div>
                      <div style={{fontSize:10,color:"#7c3aed",fontWeight:600}}>Gesamt</div>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div style={{background:"#e9d5ff",borderRadius:6,height:8,overflow:"hidden"}}>
                    <div style={{width:pct+"%",height:"100%",background:"linear-gradient(90deg,#9333ea,#7c3aed)",borderRadius:6,transition:"width .3s"}}/>
                  </div>
                  <div style={{fontSize:10,color:"#7c3aed",marginTop:3,textAlign:"right"}}>{pct}% verbraucht</div>
                </div>
              );
            })()}

            {/* My requests with status */}
            <div className="sc">
              <div style={{fontSize:14,fontWeight:700,color:"#4c1d95",marginBottom:8}}>Meine Anträge</div>
              {urlaubRequests.filter(r=>r.doctor===currentUser.name).length===0&&(
                <div style={{fontSize:12,color:"#9ca3af",padding:"12px 0"}}>Noch keine Urlaubsanträge gestellt.</div>
              )}
              {urlaubRequests.filter(r=>r.doctor===currentUser.name).slice().reverse().map(r=>{
                const statusConf={
                  pending:{bg:"#fef3c7",color:"#92400e",border:"#fde68a",label:"Ausstehend",icon:"⏳"},
                  approved:{bg:"#dcfce7",color:"#166534",border:"#86efac",label:"Genehmigt",icon:"✓"},
                  rejected:{bg:"#fef2f2",color:"#991b1b",border:"#fecaca",label:"Abgelehnt",icon:"✗"}
                }[r.status];
                return(
                  <div key={r.id} style={{background:statusConf.bg,border:"1.5px solid "+statusConf.border,borderRadius:10,padding:"10px 14px",marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
                    <div>
                      <div style={{fontSize:13,fontWeight:600,color:statusConf.color}}>{fmtRequestDays(r)}</div>
                      <div style={{fontSize:11,color:statusConf.color,opacity:.8}}>{(r.days||[]).length} Tage</div>
                    </div>
                    <span style={{fontSize:12,fontWeight:700,color:statusConf.color,display:"flex",alignItems:"center",gap:4}}>
                      {statusConf.icon} {statusConf.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Calendar picker */}
            <div className="sc">
              <div style={{fontSize:14,fontWeight:700,color:"#4c1d95",marginBottom:8}}>Urlaub beantragen</div>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12,flexWrap:"wrap",background:"#faf5ff",border:"1px solid #e9d5ff",borderRadius:8,padding:10}}>
                <label style={{fontSize:12,fontWeight:500,color:"#6b21a8"}}>Von</label>
                <input type="date" value={urlaubFrom} onChange={e=>setUrlaubFrom(e.target.value)} style={{padding:"5px 8px",border:"1px solid #e9d5ff",borderRadius:5,fontSize:12,fontFamily:"inherit",outline:"none",background:"#fff"}}/>
                <label style={{fontSize:12,fontWeight:500,color:"#6b21a8"}}>Bis</label>
                <input type="date" value={urlaubTo} onChange={e=>setUrlaubTo(e.target.value)} style={{padding:"5px 8px",border:"1px solid #e9d5ff",borderRadius:5,fontSize:12,fontFamily:"inherit",outline:"none",background:"#fff"}}/>
                <button onClick={addRangeToSelection} style={{padding:"6px 16px",borderRadius:7,fontSize:12,fontWeight:600,cursor:"pointer",border:"none",background:"#7c3aed",color:"#fff",fontFamily:"inherit"}}>Zeitraum übernehmen</button>
                <span style={{fontSize:11,color:"#9333ea"}}>oder Tage unten anklicken</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10,flexWrap:"wrap"}}>
                <button className="btn bg bsm" onClick={()=>{const n=new Date(urlaubPickYear,urlaubPickMonth-1,1);setUrlaubPickYear(n.getFullYear());setUrlaubPickMonth(n.getMonth());}}><ChevronLeft size={12}/></button>
                <span style={{fontSize:14,fontWeight:600,minWidth:130,textAlign:"center"}}>{monthLong(urlaubPickYear,urlaubPickMonth)}</span>
                <button className="btn bg bsm" onClick={()=>{const n=new Date(urlaubPickYear,urlaubPickMonth+1,1);setUrlaubPickYear(n.getFullYear());setUrlaubPickMonth(n.getMonth());}}><ChevronRight size={12}/></button>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:4}}>
                {["Mo","Di","Mi","Do","Fr","Sa","So"].map(w=><div key={w} style={{textAlign:"center",fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em",color:"#fff",padding:"4px 0",background:"#121826",borderRadius:3}}>{w}</div>)}
              </div>
              <div className="urlaub-day-grid">
                {Array.from({length:urlaubPickBlanks}).map((_,i)=><div key={`ub2${i}`} className="urlaub-day blank"/>)}
                {urlaubPickDays.map(day=>{
                  const date=isoDate(urlaubPickYear,urlaubPickMonth,day);
                  const isWk=isWknd(urlaubPickYear,urlaubPickMonth,day);
                  const sel=myUrlaubDays.includes(date);
                  const st=urlaubState(currentUser.name,date);
                  const isPend=st==="pending";
                  const isPicked=st==="selected";
                  const past=isPastDay(date)&&!sel&&!isPend&&!isPicked;
                  const cellStyle=isPicked
                    ?{background:"#2563eb",border:"1.5px solid #1d4ed8",color:"#fff",fontWeight:700}
                    :(isPend&&!sel?{background:"#fef3c7",border:"1.5px solid #fde68a",color:"#92400e",fontWeight:700}
                    :(past?{opacity:.35,cursor:"not-allowed"}:{}));
                  return(
                    <div key={date}
                      className={`urlaub-day ${isWk?"uwknd":""} ${sel?"usel":""}`}
                      style={cellStyle}
                      onClick={()=>toggleUrlaubDay(date)}
                      title={sel?"Genehmigt":isPend?"Ausstehend":isPicked?"Ausgewählt — unten beantragen":"Klicken zum Auswählen"}>
                      {day}
                    </div>
                  );
                })}
              </div>
              {urlaubSel.length>0&&(
                <div style={{marginTop:10,display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",background:"#eff6ff",border:"1px solid #bfdbfe",borderRadius:8,padding:"10px 12px"}}>
                  <span style={{fontSize:12,color:"#1e40af",fontWeight:600}}>{urlaubSel.length} Tag(e) ausgewählt</span>
                  <button className="btn bn bsm" style={{marginLeft:"auto"}} onClick={submitUrlaubSelection}>Jetzt beantragen</button>
                  <button className="btn bg bsm" onClick={()=>setUrlaubSel([])}>Auswahl löschen</button>
                </div>
              )}
              <div style={{display:"flex",gap:12,fontSize:10,marginTop:6,flexWrap:"wrap"}}>
                <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:10,height:10,borderRadius:2,background:"#2563eb",display:"inline-block"}}/> <span style={{color:"#1e40af"}}>Ausgewählt</span></span>
                <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:10,height:10,borderRadius:2,background:"#9333ea",display:"inline-block"}}/> <span style={{color:"#6b21a8"}}>Genehmigt</span></span>
                <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:10,height:10,borderRadius:2,background:"#fef3c7",border:"1px solid #fde68a",display:"inline-block"}}/> <span style={{color:"#92400e"}}>Ausstehend</span></span>
                <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:10,height:10,borderRadius:2,background:"#f0f4f8",border:"1px solid #c8d6e5",display:"inline-block"}}/> <span style={{color:"#9ca3af"}}>Frei</span></span>
              </div>
            </div>
            </div>)}

            {/* ── Admin Urlaub view ── */}
            {isAdmin&&(<div>
            <div className="sc">
              <div style={{fontSize:16,fontWeight:700,color:"#6b21a8",display:"flex",alignItems:"center",gap:8,letterSpacing:"-.01em",marginBottom:8}}>
                <UrlaubIcon size={16}/>Urlaubsplanung
              </div>

              {/* Pending requests — always rendered, so an empty list is visible
                  instead of the whole box silently disappearing. */}
              {(()=>{
                const pend=activeRequests.filter(r=>r.status==="pending");
                return(
                <div style={{background:pend.length?"#fffbeb":"#f8fafc",border:pend.length?"1.5px solid #fde68a":"1.5px dashed #cbd5e1",borderRadius:10,padding:"10px 14px",marginBottom:12}}>
                  <div style={{fontSize:12,fontWeight:700,color:pend.length?"#92400e":"#475569",marginBottom:6,display:"flex",alignItems:"center",gap:8}}>
                    Offene Urlaubsanträge{pend.length>0?` (${pend.length})`:""}

                  </div>
                  {pend.length===0&&(
                    <div style={{fontSize:11,color:"#64748b",lineHeight:1.7}}>
                      Keine offenen Anträge.
                    </div>
                  )}
                  {pend.map(r=>{
                    const rDays=Array.isArray(r.days)?r.days:[];
                    const rest=urlaubRemaining(r.doctor,new Date(r.from+"T00:00:00").getFullYear());
                    return(
                    <div key={r.id} style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,fontSize:12,background:"#fff",border:"1px solid #fde68a",borderRadius:8,padding:"8px 12px",flexWrap:"wrap"}}>
                      <span style={{fontWeight:700,color:"#78350f",minWidth:90}}>{r.doctor}</span>
                      <span style={{color:"#92400e"}}>{fmtRequestDays(r)}</span>
                      <span style={{color:"#b45309",fontSize:11}}>({rDays.length} Tage)</span>
                      <span style={{fontSize:10,color:rest<rDays.length?"#dc2626":"#6b21a8",fontWeight:600}}>Rest: {rest}</span>
                      <div style={{display:"flex",gap:4,marginLeft:"auto"}}>
                        <button onClick={()=>approveUrlaub(r.id)} style={{background:"#dcfce7",border:"1px solid #86efac",borderRadius:6,padding:"4px 12px",fontSize:11,fontWeight:600,color:"#166534",cursor:"pointer",fontFamily:"inherit",transition:"background .1s"}} onMouseEnter={e=>e.currentTarget.style.background="#bbf7d0"} onMouseLeave={e=>e.currentTarget.style.background="#dcfce7"}>✓ Genehmigen</button>
                        <button onClick={()=>rejectUrlaub(r.id)} style={{background:"#fef2f2",border:"1px solid #fecaca",borderRadius:6,padding:"4px 12px",fontSize:11,fontWeight:600,color:"#991b1b",cursor:"pointer",fontFamily:"inherit",transition:"background .1s"}} onMouseEnter={e=>e.currentTarget.style.background="#fecaca"} onMouseLeave={e=>e.currentTarget.style.background="#fef2f2"}>✗ Ablehnen</button>
                      </div>
                    </div>
                  );})}
                </div>
                );
              })()}

              {/* Month picker, directly above the calendar it controls */}
              <div style={{display:"flex",alignItems:"center",gap:4,margin:"4px 0 12px",flexWrap:"wrap"}}>
  <button className="btn bg bsm" title="Voriger Monat" onClick={()=>{if(adminUrlaubMonth===0){setAdminUrlaubMonth(11);setAdminUrlaubYear(y=>y-1);}else setAdminUrlaubMonth(m=>m-1);}}><ChevronLeft size={12}/></button>
  <select value={adminUrlaubMonth} onChange={e=>setAdminUrlaubMonth(Number(e.target.value))}
  style={{padding:"5px 8px",border:"1px solid #e9d5ff",borderRadius:6,fontSize:12,fontFamily:"inherit",background:"#fff",cursor:"pointer",fontWeight:600,color:"#4c1d95"}}>
  {MONTH_NAMES.map((nm,i)=><option key={nm} value={i}>{nm}</option>)}
  </select>
  <select value={adminUrlaubYear} onChange={e=>setAdminUrlaubYear(Number(e.target.value))}
  style={{padding:"5px 8px",border:"1px solid #e9d5ff",borderRadius:6,fontSize:12,fontFamily:"inherit",background:"#fff",cursor:"pointer",fontWeight:600,color:"#4c1d95"}}>
  {yearChoices.map(y=><option key={y} value={y}>{y}</option>)}
  </select>
  <button className="btn bg bsm" title="Nächster Monat" onClick={()=>{if(adminUrlaubMonth===11){setAdminUrlaubMonth(0);setAdminUrlaubYear(y=>y+1);}else setAdminUrlaubMonth(m=>m+1);}}><ChevronRight size={12}/></button>
  <button className="btn bg bsm" onClick={()=>{setAdminUrlaubYear(today.getFullYear());setAdminUrlaubMonth(today.getMonth());}}>Heute</button>
              </div>

              {/* Single month grid */}
              {(()=>{
                const mo=adminUrlaubMonth;const yr=adminUrlaubYear;
                const mDays=daysInMonth(yr,mo);
                const allDocs=doctors;
                // How many doctors are away on each day of this month
                const perDay=Array.from({length:mDays},(_,i)=>{
                  const date=isoDate(yr,mo,i+1);
                  return allDocs.filter(doc=>(urlaubDays[doc]||[]).includes(date)).length;
                });
                const heavy=perDay.map((n,i)=>({day:i+1,n})).filter(x=>x.n>=URLAUB_MAX_PARALLEL);
                return(
                  <div style={{overflowX:"auto"}}>
                    {heavy.length>0&&(
                      <div style={{background:"#fef2f2",border:"1.5px solid #fecaca",borderRadius:10,padding:"10px 14px",marginBottom:10}}>
                        <div style={{fontSize:12,fontWeight:700,color:"#991b1b",marginBottom:4}}>
                          ⚠ Engpass: an {heavy.length} Tag(en) sind {URLAUB_MAX_PARALLEL} oder mehr Ärzte im Urlaub
                        </div>
                        <div style={{fontSize:11,color:"#b91c1c",lineHeight:1.7}}>
                          {heavy.map(x=>`${String(x.day).padStart(2,"0")}.${String(mo+1).padStart(2,"0")}. (${x.n})`).join(" · ")}
                        </div>
                      </div>
                    )}
                    <table style={{borderCollapse:"collapse",fontSize:9,whiteSpace:"nowrap",width:"100%"}}>
                      <thead>
                        <tr>
                          <th style={{padding:"3px 6px",textAlign:"left",fontWeight:600,color:"#243b53",borderBottom:"1.5px solid #e9d5ff",position:"sticky",left:0,background:"#fff",zIndex:1,minWidth:85}}>Arzt</th>
                          {Array.from({length:mDays},(_,i)=>i+1).map(d=>{
                            const sp=isSpecial(yr,mo,d);
                            const over=perDay[d-1]>=URLAUB_MAX_PARALLEL;
                            return <th key={d} title={over?`${perDay[d-1]} Ärzte im Urlaub`:undefined} style={{padding:"2px 1px",textAlign:"center",fontWeight:(sp||over)?700:400,color:over?"#991b1b":(sp?"#6b21a8":"#9ca3af"),borderBottom:"1.5px solid #e9d5ff",background:over?"#fee2e2":(sp?"#faf5ff":"#fff"),minWidth:18,fontSize:8}}><div style={{fontSize:7,color:"#b0b0b0"}}>{wdShort(yr,mo,d)}</div>{d}</th>;
                          })}
                          <th title="Urlaubstage in diesem Monat" style={{padding:"3px 4px",textAlign:"center",fontWeight:700,color:"#6b21a8",borderBottom:"1.5px solid #e9d5ff",minWidth:26,borderLeft:"2px solid #e9d5ff"}}>∑</th>
                          <th title="Anspruch pro Jahr" style={{padding:"3px 4px",textAlign:"center",fontWeight:600,color:"#9ca3af",borderBottom:"1.5px solid #e9d5ff",minWidth:26}}>Ans</th>
                          <th title="Genommen (Jahr)" style={{padding:"3px 4px",textAlign:"center",fontWeight:600,color:"#166534",borderBottom:"1.5px solid #e9d5ff",minWidth:26}}>Gen</th>
                          <th title="Ausstehend (Jahr)" style={{padding:"3px 4px",textAlign:"center",fontWeight:600,color:"#92400e",borderBottom:"1.5px solid #e9d5ff",minWidth:26}}>Off</th>
                          <th title="Resturlaub (Jahr)" style={{padding:"3px 4px",textAlign:"center",fontWeight:700,color:"#6b21a8",borderBottom:"1.5px solid #e9d5ff",minWidth:30}}>Rest</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allDocs.map(doc=>{
                          let count=0;
                          return(
                            <tr key={doc}>
                              <td onClick={()=>setUrlaubDetailDoc(doc)}
                                title={`Alle Urlaube von ${doc} im Jahr ${adminUrlaubYear} anzeigen`}
                                style={{padding:"2px 6px",fontWeight:500,borderBottom:"1px solid #f5f0ff",position:"sticky",left:0,background:"#fff",zIndex:1,fontSize:10,cursor:"pointer",color:"#4c1d95",textDecoration:"underline",textDecorationColor:"#ddd6fe",textUnderlineOffset:2}}>{doc}</td>
                              {Array.from({length:mDays},(_,i)=>i+1).map(d=>{
                                const date=isoDate(yr,mo,d);
                                const isU=(urlaubDays[doc]||[]).includes(date);
                                const isPending=urlaubRequests.some(r=>r.status==="pending"&&r.doctor===doc&&Array.isArray(r.days)&&r.days.includes(date));
                                if(isU)count++;
                                const sp=isSpecial(yr,mo,d);
                                return(
                                  <td key={d}
                                    onClick={()=>{if(isU)adminRemoveUrlaubDay(doc,date);}}
                                    style={{
                                      padding:"2px 0",textAlign:"center",cursor:isU?"pointer":"default",
                                      background:isU?"#9333ea":isPending?"#fde68a":sp?"#faf5ff":"#fff",
                                      color:isU?"#fff":isPending?"#78350f":"transparent",
                                      fontWeight:700,fontSize:7,
                                      border:"1px solid "+(isU?"#7c3aed":isPending?"#f59e0b":"#f0ecf9"),
                                      transition:"all .1s"
                                    }}
                                    title={isU?doc+" — Urlaub (klicken zum Entfernen)":isPending?doc+" — Antrag offen":doc+" — kein Urlaub"}
                                  >{isU?"U":isPending?"?":""}</td>
                                );
                              })}
                              <td style={{padding:"2px 4px",textAlign:"center",fontWeight:700,color:count?"#6b21a8":"#d4d4d8",fontSize:10,borderBottom:"1px solid #f5f0ff",borderLeft:"2px solid #e9d5ff"}}>{count||"–"}</td>
                              {(()=>{const yrS=adminUrlaubYear,used=urlaubUsed(doc,yrS),pendY=urlaubPending(doc,yrS),rest=urlaubRemaining(doc,yrS);return(<>
                                <td style={{padding:"2px 4px",textAlign:"center",color:"#9ca3af",fontSize:10,borderBottom:"1px solid #f5f0ff"}}>{URLAUB_TOTAL}</td>
                                <td style={{padding:"2px 4px",textAlign:"center",fontWeight:600,color:used?"#166534":"#d4d4d8",fontSize:10,borderBottom:"1px solid #f5f0ff"}}>{used||"–"}</td>
                                <td style={{padding:"2px 4px",textAlign:"center",fontWeight:600,color:pendY?"#92400e":"#d4d4d8",fontSize:10,borderBottom:"1px solid #f5f0ff"}}>{pendY||"–"}</td>
                                <td style={{padding:"2px 4px",textAlign:"center",fontWeight:700,fontSize:10,borderBottom:"1px solid #f5f0ff",color:rest<=5?"#dc2626":rest<=10?"#d97706":"#6b21a8"}}>{rest}</td>
                              </>);})()}
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td style={{padding:"3px 6px",fontWeight:700,fontSize:9,color:"#4c1d95",borderTop:"1.5px solid #e9d5ff",position:"sticky",left:0,background:"#fff",zIndex:1}}>Im Urlaub</td>
                          {perDay.map((n,i)=>{
                            const ls=urlaubLoadStyle(n);
                            return(
                              <td key={i} title={`${n} Ärzte im Urlaub am ${String(i+1).padStart(2,"0")}.${String(mo+1).padStart(2,"0")}.`}
                                style={{textAlign:"center",fontSize:9,fontWeight:n>=4?700:500,padding:"3px 1px",borderTop:"1.5px solid #e9d5ff",...ls}}>
                                {n||"·"}
                              </td>
                            );
                          })}
                          <td style={{borderTop:"1.5px solid #e9d5ff",borderLeft:"2px solid #e9d5ff"}}/>
                          <td style={{borderTop:"1.5px solid #e9d5ff"}}/>
                          <td style={{borderTop:"1.5px solid #e9d5ff"}}/>
                          <td style={{borderTop:"1.5px solid #e9d5ff"}}/>
                          <td style={{borderTop:"1.5px solid #e9d5ff"}}/>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                );
              })()}

              {/* Legend */}
              <div style={{display:"flex",gap:12,fontSize:10,color:"#6b21a8",marginTop:4,flexWrap:"wrap"}}>
                <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:12,height:12,borderRadius:2,background:"#9333ea",display:"inline-block"}}/> Genehmigt</span>
                <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:12,height:12,borderRadius:2,background:"#fde68a",border:"1px solid #f59e0b",display:"inline-block"}}/> Antrag offen</span>
                <span style={{fontSize:10,color:"#9ca3af"}}>Klicken zum Hinzufügen/Entfernen</span>
                <span style={{display:"flex",alignItems:"center",gap:3,marginLeft:8}}>
                  <span style={{fontSize:10,color:"#6b7280"}}>Auslastung:</span>
                  {[1,2,3,4,5].map(n=>{const ls=urlaubLoadStyle(n);return(
                    <span key={n} style={{...ls,border:"1px solid #e5e7eb",borderRadius:3,fontSize:9,fontWeight:700,width:16,height:16,display:"inline-flex",alignItems:"center",justifyContent:"center"}}>{n===5?"5+":n}</span>
                  );})}
                </span>
              </div>

              {/* Approved/Rejected history */}
              {activeRequests.filter(r=>r.status!=="pending").length>0&&(
                <div style={{marginTop:12}}>
                  <div style={{fontSize:11,fontWeight:600,color:"#6b21a8",marginBottom:4}}>Verlauf</div>
                  {activeRequests.filter(r=>r.status!=="pending").slice(-10).reverse().map(r=>(
                    <div key={r.id} style={{fontSize:11,color:r.status==="approved"?"#166534":"#991b1b",marginBottom:2,display:"flex",gap:6}}>
                      <span style={{fontWeight:600}}>{r.doctor}</span>
                      <span>{fmtRequestDays(r)}</span>
                      <span style={{fontWeight:600}}>{r.status==="approved"?"✓ Genehmigt":"✗ Abgelehnt"}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            </div>)}

          </div>
        )}

        {/* ── end Urlaub Tab ── */}

        {/* ── Admin ── */}
        {view==="admin"&&isAdmin&&(
          <div>
            <div className="sc">
              <div className="sec-h">
                <span className="sec-t" style={{color:"#121826"}}><Stethoscope size={18} strokeWidth={2}/>Hausdienst Planung &amp; Freigabe</span>
                <span className="sec-sep"/>
                <span className="sec-m">{monthTitle}</span>
              </div>
              {trades.filter(r=>r.monthKey===key).length>0&&(
                <div style={{marginBottom:12}}>
                  {trades.filter(r=>r.monthKey===key).map(r=>(
                    <div key={r.id} className={`tcard ${r.status==="accepted"?"ok":""}`} style={{marginBottom:5}}>
                      <span style={{fontSize:12}}><strong>{r.from}</strong> — {r.date}{r.status==="accepted"&&r.acceptedOffer?` → ${r.acceptedOffer.doctor} (${r.acceptedOffer.date})`:""}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="aarow">
                <button style={{display:"inline-flex",alignItems:"center",gap:6,padding:"7px 13px",borderRadius:7,fontSize:12,fontWeight:500,cursor:"pointer",border:"none",background:"#121826",color:"#fff",fontFamily:"inherit",transition:"all .15s"}} onClick={generatePlan} disabled={pastMonth||inn2Loading} onMouseEnter={e=>e.currentTarget.style.background="#1e2a3d"} onMouseLeave={e=>e.currentTarget.style.background="#121826"}>{inn2Loading?<><span className="cpu-spinner" style={{borderColor:"rgba(255,255,255,.3)",borderTopColor:"#fff"}}/>Generiere...</>:"Generieren"}</button>
                <button style={{display:"inline-flex",alignItems:"center",gap:8,padding:"10px 22px",borderRadius:8,fontSize:13,fontWeight:600,cursor:"pointer",border:"none",background:"#121826",color:"#fff",fontFamily:"inherit",letterSpacing:".01em",transition:"all .15s"}} onClick={approvePlan} onMouseEnter={e=>e.currentTarget.style.background="#1e2a3d"} onMouseLeave={e=>e.currentTarget.style.background="#121826"}><CheckCircle2 size={15}/>Dienstplan freigeben</button>
                {approved&&<button style={{display:"inline-flex",alignItems:"center",gap:6,padding:"7px 13px",borderRadius:7,fontSize:12,fontWeight:500,cursor:"pointer",border:"1.5px solid #fed7aa",background:"#fff7ed",color:"#c2410c",fontFamily:"inherit",transition:"all .12s"}} onClick={()=>{setApprovedM(o=>({...o,[key]:false}));setPlanGenerated(o=>({...o,[key]:true}));}}>Abstimmung re-öffnen</button>}
                {approved&&<span style={{fontSize:11,fontWeight:600,color:"#166534",background:"#dcfce7",padding:"4px 10px",borderRadius:20,display:"flex",alignItems:"center",gap:4}}><CheckCircle2 size={12}/>Freigegeben</span>}
              </div>
              {conflictInfo.length>0&&(
                <div style={{marginTop:12,background:"#fef2f2",border:"1.5px solid #fecaca",borderRadius:10,padding:"14px 16px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                    <div style={{fontSize:13,fontWeight:600,color:"#991b1b"}}>Konflikte gefunden — Freigabe blockiert</div>
                    <button style={{background:"#121826",color:"#fff",border:"none",borderRadius:6,padding:"5px 14px",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"background .12s"}} onClick={()=>setConflictInfo([])} onMouseEnter={e=>e.currentTarget.style.background="#1e2a3d"} onMouseLeave={e=>e.currentTarget.style.background="#121826"}>OK</button>
                  </div>
                  {conflictInfo.slice(0,8).map((c,i)=>(
                    <div key={i} style={{fontSize:12,color:"#dc2626",padding:"4px 0",borderTop:i?"1px solid #fecaca":"none",display:"flex",alignItems:"center",gap:6}}>
                      <span style={{width:6,height:6,borderRadius:"50%",background:"#ef4444",flexShrink:0}}/>
                      {c.msg}
                    </div>
                  ))}
                </div>
              )}
              {pastMonth&&<div style={{marginTop:8,fontSize:11,color:"#9ca3af"}}>Vergangene Monate können nicht neu generiert werden.</div>}
            </div>

            {/* Admin calendar */}
            <div className="sc">
              <div className="stit">{monthTitle}</div>
              <div className="ch">{[["Montag","Mo"],["Dienstag","Di"],["Mittwoch","Mi"],["Donnerstag","Do"],["Freitag","Fr"],["Samstag","Sa"],["Sonntag","So"]].map(([f,s])=><div key={s} className="cwd"><span className="wd-full">{f}</span><span className="wd-short">{s}</span></div>)}</div>
              <div className="cgrid" style={{gap:3}}>
                {Array.from({length:blanks}).map((_,i)=><div key={`abl${i}`}/>)}
                {days.map(day=>{
                  const date=isoDate(year,month,day);
                  const a=assignments[date]||emptyA();
                  const holiday=holidays[date];
                  const special=isSpecial(year,month,day);
                  const sun=isSun(year,month,day);
                  const cellConflict=conflictInfo.some(c=>(c.dates||[c.date]).includes(date));
                  return(
                    <div key={date} className={`acc ${moveFrom===date?"sel":""}`} style={cellConflict?{borderColor:"#ef4444",boxShadow:"0 0 0 1.5px #ef4444",background:"#fef2f2"}:{}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <strong style={{fontSize:11}}>{day} <span style={{fontSize:9,color:"#9ca3af",fontWeight:400}}>{wdShort(year,month,day)}</span></strong>
                      </div>
                      {holiday&&<div className="htag">{holiday}</div>}
                      {sickReports.some(r=>r.status==="open"&&r.monthKey===key&&r.date===date)&&(
                        <div style={{background:"#fef2f2",border:"1px solid #fecaca",borderRadius:4,padding:"2px 5px",fontSize:8,fontWeight:700,color:"#dc2626",marginBottom:2}}>
                          {sickReports.find(r=>r.status==="open"&&r.monthKey===key&&r.date===date).from}: KRANK
                        </div>
                      )}
                      {special&&!sun&&(
                        <div className="sblk svdb">
                          <div className="sbh v"><span>Vd</span><button className="rmv" onClick={()=>updateAssignment(date,"visit","")}><X size={9}/></button></div>
                          <select className="ssel" value={a.visit||""} onChange={e=>updateAssignment(date,"visit",e.target.value)}>
                            <option value="">offen</option>{doctors.map(d=><option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                      )}
                      {special&&sun&&(
                        <div className="sblk svdb">
                          <div className="sbh v"><span>Vd</span><button className="rmv" onClick={()=>updateAssignment(date,"visit","")}><X size={9}/></button></div>
                          <select className="ssel" value={a.visit||""} onChange={e=>updateAssignment(date,"visit",e.target.value)}>
                            <option value="">offen</option>{doctors.map(d=><option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                      )}
                      {special&&(
                        <div className="sblk stdb">
                          <div className="sbh t"><Sun size={9} style={{marginRight:2}}/><span>TD</span><button className="rmv" onClick={()=>updateAssignment(date,"day","")}><X size={9}/></button></div>
                          <select className="ssel" value={a.day||""} onChange={e=>updateAssignment(date,"day",e.target.value)}>
                            <option value="">offen</option>{doctors.map(d=><option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                      )}
                      <div className="sblk sndb">
                        <div className="sbh n"><Moon size={9} style={{marginRight:2}}/><span>ND</span><button className="rmv" onClick={()=>updateAssignment(date,"night","")}><X size={9}/></button></div>
                        <select className="ssel" value={a.night||""} onChange={e=>updateAssignment(date,"night",e.target.value)}>
                          <option value="">offen</option>{doctors.map(d=><option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                      {planGenerated[key]&&!approved&&(()=>{
                          const armed=moveFrom===date;
                          const fits=!moveFrom||armed||sameDayKind(moveFrom,date);
                          return(
                          <button className={`swpbtn ${armed?"arm":moveFrom?(fits?"tgt":"off"):""}`} disabled={!fits}
                            title={armed?"Verschieben abbrechen":!fits?"Nicht tauschbar — Werktag und Wochenende/Feiertag haben verschiedene Dienste":moveFrom?`Mit ${fmtDate(moveFrom)} tauschen`:"Diesen Tag verschieben"}
                            onClick={()=>fits&&swapDates(date)}>
                            {armed?<><X size={12}/>Abbrechen</>:<><Repeat2 size={12}/>{moveFrom?(fits?"Hier tauschen":"Nicht tauschbar"):"Verschieben"}</>}
                          </button>);
                      })()}
                    </div>
                  );
                })}
              </div>
            </div>



            {/* Matrix + Teilnehmer merged */}
            <div className="sc">
              <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:11,paddingBottom:10,borderBottom:"1px solid #f1f3f5",minHeight:34}}>
                <span style={{width:3,height:15,borderRadius:2,background:"#121826",flexShrink:0}}/>
                <span style={{fontSize:15,fontWeight:700,letterSpacing:"-.015em",color:"#121826"}}>Verfügbarkeitsmatrix</span>
                <span style={{fontSize:11,fontWeight:600,color:"#475569",background:"#f8fafc",border:"1px solid #e9eef4",borderRadius:999,padding:"3px 10px",letterSpacing:".01em",whiteSpace:"nowrap"}}>{monthTitle}</span>
                {(()=>{
                  // exactly the pool generatePlan uses, so the two can't drift apart
                  const frei=doctors.filter(d=>!rotationOf(d)&&!cpuDoctors.includes(d)).length;
                  return(
                  <span style={{marginLeft:"auto",textAlign:"right",lineHeight:1.3,whiteSpace:"nowrap"}}>
                    <span style={{display:"block",fontSize:11,fontWeight:500,color:"#9ca3af"}}>{doctors.length} Ärzte</span>
                    <span style={{display:"block",fontSize:11,fontWeight:700,color:frei?"#334e68":"#dc2626"}}
                      title="Für Dienste verfügbar — ohne Rotation (ICU, ZNA, CPU) und ohne Pause">
                      {frei} verfügbar
                    </span>
                  </span>);})()}
              </div>
              <div style={{display:"flex",flexWrap:"wrap",gap:10,marginBottom:10,fontSize:11,color:"#9ca3af",alignItems:"center"}}>
                <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:10,height:10,borderRadius:2,background:"#fef9c3",border:"1px solid #fde68a"}}/>Mehrere Wünsche</span>
                <span style={{fontSize:1,color:"#e5e7eb"}}>|</span>
                <span style={{padding:"2px 6px",borderRadius:3,fontSize:10,fontWeight:700,background:CODES.DW.bg,color:CODES.DW.text,border:`1px solid ${CODES.DW.border}`}}>DW</span>
                <span style={{padding:"2px 6px",borderRadius:3,fontSize:10,fontWeight:700,background:CODES.TW.bg,color:CODES.TW.text,border:`1px solid ${CODES.TW.border}`}}>TW</span>
                <span style={{padding:"2px 6px",borderRadius:3,fontSize:10,fontWeight:700,background:CODES.NW.bg,color:CODES.NW.text,border:`1px solid ${CODES.NW.border}`}}>NW</span>
                <span style={{padding:"2px 6px",borderRadius:3,fontSize:10,fontWeight:700,background:CODES.U.bg,color:CODES.U.text,border:`1px solid ${CODES.U.border}`}}>U</span>
                <span style={{padding:"2px 6px",borderRadius:3,fontSize:10,fontWeight:700,background:CODES.kD.bg,color:CODES.kD.text,border:`1px solid ${CODES.kD.border}`}}>kD</span>
              </div>
              <div className="mxw">
                <table className="mxt">
                  <thead><tr>
                    <th>Arzt</th>
                    {days.map(d=><th key={d}><div style={{fontSize:8,color:"#9ca3af"}}>{wdShort(year,month,d)}</div><div>{d}</div></th>)}
                  </tr></thead>
                  <tbody>{doctors.map(doc=>{const rot=rotationOf(doc);const paused=rot==="Pause";const ps=paused?PLUS_STYLE.paused:PLUS_STYLE.base;const pt=paused?MENU_TINT.resume:MENU_TINT.pause;return(
                    <tr key={doc}>
                      <td>
                        <div style={{display:"flex",alignItems:"center",gap:5}}>
                          <span style={{flex:1,fontSize:11,fontWeight:paused?400:600,color:paused?"#a1a1aa":"inherit",letterSpacing:".01em"}}>{doc}{cpuDoctors.includes(doc)&&<span style={{fontSize:8,fontWeight:700,color:ROTATION_STYLE.CPU.fg,background:ROTATION_STYLE.CPU.bg,border:`1px solid ${ROTATION_STYLE.CPU.bd}`,borderRadius:3,padding:"1px 5px",marginLeft:4}}>CPU</span>}{rot&&rot!=="Pause"&&(()=>{const st=ROTATION_STYLE[rot];return(<span title={`${doc}: ${rot} Rotation`} style={{fontSize:8,fontWeight:700,color:st.fg,background:st.bg,border:`1px solid ${st.bd}`,borderRadius:3,padding:"1px 5px",marginLeft:4}}>{ROTATION_SHORT[rot]||rot}</span>);})()}</span>
                          {rotMenu===doc?(
                            <div style={{display:"inline-flex",alignItems:"center",gap:2,background:"#fff",border:"1px solid #e5e7eb",borderRadius:9,padding:"4px 5px",boxShadow:"0 6px 18px rgba(16,24,40,.10)"}}>
                              {rotSub?(<>
                                <button title="Zurück" onClick={()=>setRotSub(false)} style={{...MENU_PILL,padding:"0 7px",background:"transparent",color:"#94a3b8",border:"1px solid transparent"}}
                                  onMouseEnter={e=>{e.currentTarget.style.background="#f1f5f9";e.currentTarget.style.color="#475569";}}
                                  onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="#94a3b8";}}>←</button>
                                {ROTATION_KINDS.map(k=>{const st=ROTATION_STYLE[k];
                                  const on=k==="CPU"?cpuDoctors.includes(doc):rot===k;return(
                                  <button key={k} title={on?`${k} aufheben`:`${k} zuweisen`}
                                    onClick={()=>{setRotationKind(doc,k);setRotMenu(null);setRotSub(false);}}
                                    style={{...MENU_PILL,background:on?st.fg:st.bg,color:on?"#fff":st.fg,border:`1px solid ${on?st.fg:st.bd}`}}>{k}</button>
                                );})}
                              </>):(<>
                                <button title="Rotation zuweisen" onClick={()=>setRotSub(true)}
                                  style={{...MENU_PILL,background:MENU_TINT.rotation.bg,color:MENU_TINT.rotation.fg,border:`1px solid ${MENU_TINT.rotation.bd}`}}
                                  onMouseEnter={e=>{e.currentTarget.style.background=MENU_TINT.rotation.hv;}}
                                  onMouseLeave={e=>{e.currentTarget.style.background=MENU_TINT.rotation.bg;}}><Repeat2 size={11}/>Rotation</button>
                                <button title={paused?"Pause beenden — wieder einplanen":"Pausieren"} onClick={()=>{setRotation(doc,paused?null:"Pause");setRotMenu(null);}}
                                  style={{...MENU_PILL,background:pt.bg,color:pt.fg,border:`1px solid ${pt.bd}`}}
                                  onMouseEnter={e=>{e.currentTarget.style.background=pt.hv;}}
                                  onMouseLeave={e=>{e.currentTarget.style.background=pt.bg;}}>{paused?<><PlayIcon size={9}/>Fortsetzen</>:<><PauseIcon size={8}/>Pause</>}</button>
                                <span style={{width:1,height:13,background:"#edf0f4",margin:"0 2px",flexShrink:0}}/>
                                <button title="Arzt entfernen" onClick={()=>{setRotMenu(null);setConfirmDelete(doc);}}
                                  style={{...MENU_PILL,background:MENU_TINT.remove.bg,color:MENU_TINT.remove.fg,border:`1px solid ${MENU_TINT.remove.bd}`}}
                                  onMouseEnter={e=>{e.currentTarget.style.background=MENU_TINT.remove.hv;}}
                                  onMouseLeave={e=>{e.currentTarget.style.background=MENU_TINT.remove.bg;}}><TrashIcon size={10}/>Entfernen</button>
                              </>)}
                              <span style={{width:1,height:13,background:"#edf0f4",margin:"0 2px",flexShrink:0}}/>
                              <button title="Abbrechen" onClick={()=>{setRotMenu(null);setRotSub(false);}} style={{width:20,height:20,background:"transparent",border:"none",borderRadius:5,cursor:"pointer",color:"#c2c8d0",display:"flex",alignItems:"center",justifyContent:"center",padding:0}}
                                onMouseEnter={e=>{e.currentTarget.style.color="#64748b";}} onMouseLeave={e=>{e.currentTarget.style.color="#c2c8d0";}}><X size={11}/></button>
                            </div>
                          ):confirmDelete===doc?(
                            <div style={{display:"inline-flex",alignItems:"center",gap:4,background:"#fff",border:"1px solid #fecaca",borderRadius:7,padding:"3px 4px",boxShadow:"0 2px 8px rgba(0,0,0,.07)"}}>
                              <button style={{height:20,background:"#dc2626",border:"1px solid #dc2626",borderRadius:5,cursor:"pointer",color:"#fff",fontSize:10,fontWeight:600,padding:"0 8px",fontFamily:"inherit",whiteSpace:"nowrap"}} onClick={()=>{removeDoctor(doc);setConfirmDelete(null);}}>Entfernen</button>
                              <button title="Abbrechen" onClick={()=>setConfirmDelete(null)} style={{width:20,height:20,background:"transparent",border:"none",borderRadius:5,cursor:"pointer",color:"#9ca3af",display:"flex",alignItems:"center",justifyContent:"center",padding:0}}><X size={11}/></button>
                            </div>
                          ):(
                            <button title={paused?"Pausiert — Menü öffnen":"Rotation, Pause oder Entfernen"} style={{width:18,height:18,background:ps.bg,border:`1px solid ${ps.bd}`,borderRadius:4,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",padding:0,flexShrink:0}} onClick={()=>{setRotSub(false);setRotMenu(doc);}}><Plus size={10} color={ps.fg}/></button>
                          )}
                        </div>
                      </td>
                      {days.map(day=>{
                        const date=isoDate(year,month,day);
                        // An HD is an INN2 wish made in the CPU calendar, so it belongs here too.
                        const hwHere=cpuAvail[doc]?.[date]==="HD"&&!avail[doc]?.[date];
                        const code=hwHere?"DW":(avail[doc]?.[date]||"");
                        const multi=["DW","TW","NW"].includes(code)&&votes(avail,date,code).length>1;
                        const info=hwHere?CODES.DW:(CODES[code]||CODES[""]);
                        return(
                          <td key={date} style={{padding:2}}>
                            <span style={{display:"block",textAlign:"center",fontSize:9,fontWeight:code?700:400,borderRadius:3,padding:"2px 1px",letterSpacing:".02em",background:multi?"#fef9c3":code?info.bg:"transparent",color:multi?"#854d0e":code?info.text:"#d1d5db",border:code?`1px solid ${multi?"#fde68a":info.border}`:"1px solid transparent"}}>{code||"–"}</span>
                          </td>
                        );
                      })}
                    </tr>
                  );})}</tbody>
                </table>
              </div>
              <div style={{display:"flex",gap:6,marginTop:12}}>
                <input placeholder="Arzt hinzufügen" value={newDocName} onChange={e=>setNewDocName(e.target.value)} style={{flex:1,padding:"6px 10px",border:"1px solid #e5e7eb",borderRadius:6,fontSize:12,fontFamily:"inherit"}} onKeyDown={e=>e.key==="Enter"&&addDoctor()}/>
                <input placeholder="Benutzername" value={newDocEmail} onChange={e=>setNewDocEmail(e.target.value)} style={{flex:1,padding:"6px 10px",border:"1px solid #e5e7eb",borderRadius:6,fontSize:12,fontFamily:"inherit"}} onKeyDown={e=>e.key==="Enter"&&addDoctor()}/>
                <button className="btn bn" onClick={addDoctor}>Hinzufügen</button>
              </div>
            </div>

            {/* Urlaubsüberschneidung */}
            {(()=>{
              const activeCPU=cpuDoctors.filter(d=>doctors.includes(d));
              const inn2Overlap={};const cpuOverlap={};
              days.forEach(d=>{
                const date=isoDate(year,month,d);
                const inn2Names=doctors.filter(doc=>!activeCPU.includes(doc)&&avail[doc]?.[date]==="U");
                const cpuNames=activeCPU.filter(doc=>avail[doc]?.[date]==="U");
                if(inn2Names.length>=5) inn2Overlap[date]=inn2Names;
                if(cpuNames.length>=2) cpuOverlap[date]=cpuNames;
              });
              if(!Object.keys(inn2Overlap).length&&!Object.keys(cpuOverlap).length)return null;
              return(
                <div style={{background:"#fdf4ff",border:"1.5px solid #e9d5ff",borderRadius:10,padding:"12px 16px",marginBottom:2,display:"flex",alignItems:"flex-start",gap:10}}>
                  <div style={{width:28,height:28,borderRadius:"50%",background:"#9333ea",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><UrlaubIcon size={14} color="#fff"/></div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:700,color:"#6b21a8",marginBottom:4}}>Urlaubsüberschneidung</div>
                    {Object.entries(inn2Overlap).map(([date,names])=>(
                      <div key={"i"+date} style={{fontSize:11,color:"#7c3aed",marginBottom:3}}>
                        <strong>{fmtDate(date)}:</strong> {names.length} INN2-Ärzte im Urlaub — <span style={{fontWeight:500}}>{names.join(", ")}</span>
                      </div>
                    ))}
                    {Object.entries(cpuOverlap).map(([date,names])=>(
                      <div key={"c"+date} style={{fontSize:11,color:"#7c3aed",marginBottom:3}}>
                        <strong>{fmtDate(date)}:</strong> {names.length} CPU-Ärzte im Urlaub — <span style={{fontWeight:500}}>{names.join(", ")}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Chest Pain Unit gets its own tab: separate roster, separate
            Generieren and Freigabe, and the INN2 matrix is 24x31 to scroll past. */}
        {view==="admincpu"&&isAdmin&&(
          <div>

            {/* ── CPU (Chest Pain Unit) ── */}
            <div className="sc">
              <div className="sec-h">
                <span className="sec-t" style={{color:"#334e68"}}>🫀 Chest Pain Unit</span>
                <span className="sec-sep"/>
                <span className="sec-m">{monthTitle}</span>
              </div>



              <div style={{display:"flex",flexWrap:"wrap",gap:7,marginBottom:14}}>
                <button className="btn bn" onClick={generateCPU} disabled={pastMonth||cpuLoading}>{cpuLoading?<><span className="cpu-spinner"/>Generiere...</>:"CPU Generieren"}</button>
                <button style={{display:"inline-flex",alignItems:"center",gap:8,padding:"10px 22px",borderRadius:8,fontSize:13,fontWeight:600,cursor:"pointer",border:"none",background:"#121826",color:"#fff",fontFamily:"inherit",transition:"all .15s"}} onClick={approveCPU} onMouseEnter={e=>e.currentTarget.style.background="#1e2a3d"} onMouseLeave={e=>e.currentTarget.style.background="#121826"}><CheckCircle2 size={15}/>CPU freigeben</button>
                {cpuApproved&&<button style={{display:"inline-flex",alignItems:"center",gap:6,padding:"7px 13px",borderRadius:7,fontSize:12,fontWeight:500,cursor:"pointer",border:"1.5px solid #fecdd3",background:"#fff1f2",color:"#9f1239",fontFamily:"inherit",transition:"all .12s"}} onClick={()=>setCpuApprovedM(o=>({...o,[key]:false}))}>Abstimmung re-öffnen</button>}
                {cpuApproved&&<span style={{fontSize:11,fontWeight:600,color:"#166534",background:"#dcfce7",padding:"4px 10px",borderRadius:20,display:"flex",alignItems:"center",gap:4}}><CheckCircle2 size={12}/>Freigegeben</span>}
              </div>

              {/* CPU Sick/Trade alerts */}
              {cpuSick.filter(r=>r.status==="open"&&r.monthKey===key).length>0&&(
                <div style={{background:"#fef2f2",border:"1px solid #fecaca",borderRadius:8,padding:"8px 12px",marginBottom:10,fontSize:12}}>
                  <strong style={{color:"#991b1b"}}>CPU-Krankmeldungen:</strong>{" "}
                  {cpuSick.filter(r=>r.status==="open"&&r.monthKey===key).map(r=>`${r.from} (${fmtDate(r.date)})`).join(" · ")}
                </div>
              )}

              <div className="ch">{["Mo","Di","Mi","Do","Fr","Sa","So"].map(w=><div key={w} className="cwd">{w}</div>)}</div>
              <div className="cgrid" style={{gap:3}}>
                {Array.from({length:blanks}).map((_,i)=><div key={`cpubl${i}`}/>)}
                {days.map(day=>{
                  const date=isoDate(year,month,day);
                  const c=cpuAssignments[date]||emptyCPU();
                  const sp=isSpecial(year,month,day);
                  const holiday=holidays[date];
                  const activeCPU=cpuDoctors.filter(d=>doctors.includes(d));
                  const cpuSickHere=cpuSick.find(r=>r.status==="open"&&r.monthKey===key&&r.date===date);
                  return(
                    <div key={date} className="acc" style={{minHeight:sp?100:120,borderColor:cpuSickHere?"#ef4444":""}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <strong style={{fontSize:11}}>{day} <span style={{fontSize:9,color:"#9ca3af",fontWeight:400}}>{wdShort(year,month,day)}</span></strong>
                      </div>
                      {holiday&&<div className="htag">{holiday}</div>}
                      {cpuSickHere&&<div style={{background:"#fef2f2",border:"1px solid #fecaca",borderRadius:4,padding:"1px 4px",fontSize:7,fontWeight:700,color:"#dc2626"}}>{cpuSickHere.from}: Krank</div>}
                      <div className="sblk" style={{background:"#f0f4f8",border:"1px solid #c8d6e5"}}>
                        <div className="sbh" style={{color:"#334e68"}}><span style={{display:"flex",alignItems:"center",gap:3}}><Sun size={9}/>Früh 1</span><button className="rmv" onClick={()=>updateCPUAssignment(date,"early","")}><X size={9}/></button></div>
                        <select className="ssel" value={c.early||""} onChange={e=>updateCPUAssignment(date,"early",e.target.value)}>
                          <option value="">offen</option>{activeCPU.map(d=><option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                      {/* Second Frühdienst - weekdays only */}
                      {!sp&&(c.early2?(
                        <div className="sblk" style={{background:"#e8eef4",border:"1px solid #c8d6e5"}}>
                          <div className="sbh" style={{color:"#334e68"}}><span style={{display:"flex",alignItems:"center",gap:3}}><Sun size={9}/>Früh 2</span><button className="rmv" onClick={()=>updateCPUAssignment(date,"early2","")}><X size={9}/></button></div>
                          <select className="ssel" value={c.early2||""} onChange={e=>updateCPUAssignment(date,"early2",e.target.value)}>
                            <option value="">offen</option>{activeCPU.map(d=><option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                      ):(
                        !sp&&<button style={{width:"100%",padding:"3px",background:"#f0f4f8",border:"1px dashed #c8d6e5",borderRadius:5,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:3,fontSize:8,fontWeight:500,color:"#9fb3c8",fontFamily:"inherit",transition:"all .12s"}} onClick={()=>updateCPUAssignment(date,"early2","offen")} onMouseEnter={e=>{e.currentTarget.style.borderColor="#334e68";e.currentTarget.style.color="#334e68";}} onMouseLeave={e=>{e.currentTarget.style.borderColor="#c8d6e5";e.currentTarget.style.color="#9fb3c8";}}>+ Früh 2</button>
                      ))}
                      {!sp&&(
                        <div className="sblk" style={{background:"#dfe6ed",border:"1px solid #9fb3c8"}}>
                          <div className="sbh" style={{color:"#243b53"}}><span style={{display:"flex",alignItems:"center",gap:3}}><Moon size={9}/>Spät</span><button className="rmv" onClick={()=>updateCPUAssignment(date,"late","")}><X size={9}/></button></div>
                          <select className="ssel" value={c.late||""} onChange={e=>updateCPUAssignment(date,"late",e.target.value)}>
                            <option value="">offen</option>{activeCPU.map(d=><option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            {/* The wishes sit under the plan and stay there after Generieren:
                the admin reads the plan above against what people asked for. */}
            <div className="sc">
              <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:11,paddingBottom:10,borderBottom:"1px solid #f1f3f5",minHeight:34}}>
                <span style={{width:3,height:15,borderRadius:2,background:"#243b53",flexShrink:0}}/>
                <span style={{fontSize:15,fontWeight:700,letterSpacing:"-.015em",color:"#121826"}}>CPU-Verfügbarkeitsmatrix</span>
                <span style={{fontSize:11,fontWeight:600,color:"#475569",background:"#f8fafc",border:"1px solid #e9eef4",borderRadius:999,padding:"3px 10px",letterSpacing:".01em",whiteSpace:"nowrap"}}>{monthTitle}</span>
                <span style={{marginLeft:"auto",fontSize:11,fontWeight:500,color:"#9ca3af",whiteSpace:"nowrap"}}>{cpuDoctors.filter(d=>doctors.includes(d)).length} CPU-Ärzte</span>
              </div>
              <div style={{display:"flex",flexWrap:"wrap",gap:6,alignItems:"center",marginBottom:8,fontSize:11,color:"#9ca3af"}}>
                {["FD","SD","Frei"].map(c=><span key={c} style={{padding:"2px 6px",borderRadius:4,fontSize:10,fontWeight:700,background:CPU_CODES[c].bg,color:CPU_CODES[c].active,border:"1px solid "+CPU_CODES[c].border}}>{c}</span>)}
              </div>
              <div style={{overflowX:"auto"}}>
                <table className="mxt cpumxt">
                  <thead><tr><th style={{textAlign:"left"}}>Arzt</th>
                    {days.map(d=><th key={d}>{d}</th>)}</tr></thead>
                  <tbody>{cpuDoctors.filter(d=>doctors.includes(d)).map(doc=>{const rot=rotationOf(doc);const paused=rot==="Pause";const ps=paused?PLUS_STYLE.paused:PLUS_STYLE.base;const pt=paused?MENU_TINT.resume:MENU_TINT.pause;return(
                    <tr key={doc}>
                      {/* Same affordance as the INN2 matrix: the name carries its own menu. */}
                      <td style={{textAlign:"left",whiteSpace:"nowrap"}}>
                        <div style={{display:"flex",alignItems:"center",gap:5}}>
                          <span style={{flex:1,fontSize:11,fontWeight:paused?400:600,color:paused?"#a1a1aa":"inherit",letterSpacing:".01em"}}>{doc}</span>
                          {cpuMenu===doc?(
                            <div style={{display:"inline-flex",alignItems:"center",gap:2,background:"#fff",border:"1px solid #e5e7eb",borderRadius:9,padding:"4px 5px",boxShadow:"0 4px 14px rgba(16,24,40,.10)"}}>
                              {cpuSub?(<>
                                <button title="Zurück" onClick={()=>setCpuSub(false)} style={{...MENU_PILL,padding:"0 7px",background:"transparent",color:"#94a3b8",border:"1px solid transparent"}}
                                  onMouseEnter={e=>{e.currentTarget.style.background="#f1f5f9";e.currentTarget.style.color="#475569";}}
                                  onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="#94a3b8";}}>←</button>
                                {ROTATION_KINDS.map(k=>{const st=ROTATION_STYLE[k];
                                  const on=k==="CPU"?cpuDoctors.includes(doc):rot===k;return(
                                  <button key={k} title={on?`${k} aufheben`:`${k} zuweisen`}
                                    onClick={()=>{setRotationKind(doc,k);setCpuMenu(null);setCpuSub(false);}}
                                    style={{...MENU_PILL,background:on?st.fg:st.bg,color:on?"#fff":st.fg,border:`1px solid ${on?st.fg:st.bd}`}}>{k}</button>
                                );})}
                              </>):(<>
                                <button title="Rotation zuweisen" onClick={()=>setCpuSub(true)}
                                  style={{...MENU_PILL,background:MENU_TINT.rotation.bg,color:MENU_TINT.rotation.fg,border:`1px solid ${MENU_TINT.rotation.bd}`}}
                                  onMouseEnter={e=>{e.currentTarget.style.background=MENU_TINT.rotation.hv;}}
                                  onMouseLeave={e=>{e.currentTarget.style.background=MENU_TINT.rotation.bg;}}><Repeat2 size={11}/>Rotation</button>
                                <button title={paused?"Pause beenden — wieder einplanen":"Pausieren"} onClick={()=>{setRotation(doc,paused?null:"Pause");setCpuMenu(null);}}
                                  style={{...MENU_PILL,background:pt.bg,color:pt.fg,border:`1px solid ${pt.bd}`}}
                                  onMouseEnter={e=>{e.currentTarget.style.background=pt.hv;}}
                                  onMouseLeave={e=>{e.currentTarget.style.background=pt.bg;}}>{paused?<><PlayIcon size={9}/>Fortsetzen</>:<><PauseIcon size={8}/>Pause</>}</button>
                                <span style={{width:1,height:13,background:"#edf0f4",margin:"0 2px",flexShrink:0}}/>
                                <button title="Aus der CPU entfernen" onClick={()=>{setCpuMenu(null);setCpuConfirm(doc);}}
                                  style={{...MENU_PILL,background:MENU_TINT.remove.bg,color:MENU_TINT.remove.fg,border:`1px solid ${MENU_TINT.remove.bd}`}}
                                  onMouseEnter={e=>{e.currentTarget.style.background=MENU_TINT.remove.hv;}}
                                  onMouseLeave={e=>{e.currentTarget.style.background=MENU_TINT.remove.bg;}}><TrashIcon size={10}/>Entfernen</button>
                              </>)}
                              <span style={{width:1,height:13,background:"#edf0f4",margin:"0 2px",flexShrink:0}}/>
                              <button title="Abbrechen" onClick={()=>{setCpuMenu(null);setCpuSub(false);}} style={{width:20,height:20,background:"transparent",border:"none",borderRadius:5,cursor:"pointer",color:"#c2c8d0",display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0}}
                                onMouseEnter={e=>{e.currentTarget.style.color="#64748b";}} onMouseLeave={e=>{e.currentTarget.style.color="#c2c8d0";}}><X size={11}/></button>
                            </div>
                          ):cpuConfirm===doc?(
                            <div style={{display:"inline-flex",alignItems:"center",gap:4,background:"#fff",border:"1px solid #fecaca",borderRadius:7,padding:"3px 4px"}}>
                              <button style={{height:20,background:"#dc2626",border:"1px solid #dc2626",borderRadius:5,cursor:"pointer",color:"#fff",fontSize:10,fontWeight:700,padding:"0 8px",fontFamily:"inherit"}}
                                onClick={()=>{setCpuDoctors(prev=>prev.filter(x=>x!==doc));setCpuConfirm(null);}}>Entfernen</button>
                              <button title="Abbrechen" onClick={()=>setCpuConfirm(null)} style={{width:20,height:20,background:"transparent",border:"none",borderRadius:5,cursor:"pointer",color:"#c2c8d0",display:"inline-flex",alignItems:"center",justifyContent:"center"}}><X size={11}/></button>
                            </div>
                          ):(
                            <button title={paused?"Pausiert — Menü öffnen":"Rotation, Pause oder Entfernen"} style={{width:18,height:18,background:ps.bg,border:`1px solid ${ps.bd}`,color:ps.fg,borderRadius:5,cursor:"pointer",display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0,padding:0}}
                              onClick={()=>{setCpuMenu(doc);setCpuSub(false);}}><Plus size={11}/></button>
                          )}
                        </div>
                      </td>
                      {days.map(d=>{
                        const date=isoDate(year,month,d);
                        const c=cpuAvail[doc]?.[date]||"";
                        const u=(urlaubDays[doc]||[]).includes(date);
                        const ci=CPU_CODES[c]||CPU_CODES[""];
                        return(
                          <td key={d} title={u?doc+" — Urlaub":c?doc+" — "+ci.label:doc+" — keine Angabe"}
                            style={{textAlign:"center",fontSize:9,fontWeight:700,padding:"2px 0",
                              background:u?"#9333ea":(c?ci.bg:"#fff"),color:u?"#fff":(c?ci.text:"#e5e7eb"),
                              border:"1px solid "+(u?"#9333ea":(c?ci.border:"#f1f3f5"))}}>
                            {u?"U":(c||"·")}
                          </td>
                        );
                      })}
                    </tr>
                  );})}</tbody>
                </table>
              </div>
              {cpuDoctors.filter(d=>doctors.includes(d)).length===0&&
                <div style={{fontSize:11,color:"#9ca3af",padding:"8px 2px"}}>Keine CPU-Ärzte zugewiesen.</div>}
              {/* The team is managed where the names are: add here, remove from the + beside a name. */}
              <div style={{display:"flex",gap:6,marginTop:12,paddingTop:12,borderTop:"1px solid #f1f3f5",maxWidth:380}}>
                <select value={newCpuDoc} onChange={e=>setNewCpuDoc(e.target.value)} style={{flex:1,padding:"6px 10px",border:"1px solid #e5e7eb",borderRadius:6,fontSize:12,fontFamily:"inherit",background:"#fff"}}>
                  <option value="">Arzt hinzufügen...</option>
                  {doctors.filter(d=>!cpuDoctors.includes(d)).map(d=><option key={d} value={d}>{d}</option>)}
                </select>
                <button className="btn bn bsm" onClick={()=>{if(newCpuDoc){setCpuDoctors(prev=>[...prev,newCpuDoc].sort((a,b)=>a.localeCompare(b)));setNewCpuDoc("");showToast(`${newCpuDoc} zu CPU hinzugefügt`);}}}>Hinzufügen</button>
              </div>
            </div>
            {/* CPU Monatsübersicht + Stunden — only once a plan has been generated */}
            {cpuGenerated&&<div className="sc">
              <div style={{fontSize:14,fontWeight:600,color:"#334e68",marginBottom:8}}>CPU Monatsübersicht — {monthTitle}</div>
              <div style={{overflowX:"auto"}}>
                <table style={{borderCollapse:"collapse",fontSize:10,whiteSpace:"nowrap"}}>
                  <thead>
                    <tr>
                      <th style={{padding:"4px 8px",textAlign:"left",fontWeight:600,color:"#243b53",borderBottom:"2px solid #c8d6e5",position:"sticky",left:0,background:"#fff",zIndex:1}}>Arzt</th>
                      {days.map(d=>{
                        const sp=isSpecial(year,month,d);
                        return <th key={d} style={{padding:"4px 3px",textAlign:"center",fontWeight:sp?700:500,color:sp?"#334e68":"#9ca3af",borderBottom:"2px solid #c8d6e5",background:sp?"#f0f4f8":"#fff",minWidth:26}}><div style={{fontSize:7}}>{wdShort(year,month,d)}</div>{d}</th>;
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {cpuDoctors.filter(d=>doctors.includes(d)).map(doc=>(
                      <tr key={doc}>
                        <td style={{padding:"4px 8px",fontWeight:500,borderBottom:"1px solid #e8eef4",position:"sticky",left:0,background:"#fff",zIndex:1}}>{doc}</td>
                        {days.map(d=>{
                          const date=isoDate(year,month,d);
                          const c=cpuAssignments[date]||emptyCPU();
                          const sp=isSpecial(year,month,d);
                          const inn2Day=(genByM[key]||{})[date]||emptyA();
                          // Check INN2 shifts for this CPU doctor
                          const hasND=inn2Day.night===doc;
                          const hasTD=inn2Day.day===doc&&sp;
                          let label="";let bg="#fff";let color="#e5e7eb";
                          if(c.early===doc||c.early2===doc){label=sp?"FW":"F";bg="#f0f4f8";color="#334e68";}
                          else if(c.late===doc){label="S";bg="#dfe6ed";color="#243b53";}
                          else if(hasND){label="ND";bg="#f5f3ff";color="#5b21b6";}
                          else if(hasTD){label="TD";bg="#eff6ff";color="#1e40af";}
                          return <td key={d} style={{padding:"3px 2px",textAlign:"center",fontWeight:label&&label!=="–"?700:400,fontSize:9,background:sp&&!label?"#f8f9fb":bg,color,border:"1px solid #f0f0f0"}}>{label||"–"}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Hours summary */}
              <div style={{marginTop:12}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                  <thead>
                    <tr style={{background:"#f0f4f8"}}>
                      <th style={{padding:"6px 12px",textAlign:"left",fontWeight:600,color:"#243b53",borderBottom:"2px solid #c8d6e5"}}>Arzt</th>
                      <th style={{padding:"6px 8px",textAlign:"center",fontWeight:600,color:"#334e68",borderBottom:"2px solid #c8d6e5"}}>FD</th>
                      <th style={{padding:"6px 8px",textAlign:"center",fontWeight:600,color:"#334e68",borderBottom:"2px solid #c8d6e5"}}>SD</th>
                      <th style={{padding:"6px 8px",textAlign:"center",fontWeight:600,color:"#334e68",borderBottom:"2px solid #c8d6e5"}}>WE/FT</th>
                      <th style={{padding:"6px 8px",textAlign:"center",fontWeight:600,color:"#334e68",borderBottom:"2px solid #c8d6e5"}}>Gesamt</th>
                      <th style={{padding:"6px 8px",textAlign:"center",fontWeight:700,color:"#121826",borderBottom:"2px solid #c8d6e5"}}>Stunden</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cpuDoctors.filter(d=>doctors.includes(d)).map(doc=>{
                      let fd=0,sd=0,fw=0;
                      Object.entries(cpuAssignments).forEach(([date,c])=>{
                        const dt=new Date(date+"T00:00:00");
                        const sp=isSpecial(dt.getFullYear(),dt.getMonth(),dt.getDate());
                        if(c.early===doc||c.early2===doc){if(sp)fw++;else fd++;}
                        if(c.late===doc)sd++;
                      });
                      const hours=fd*8+sd*8+fw*11.75;
                      const total=fd+sd+fw;
                      return(
                        <tr key={doc} style={{borderBottom:"1px solid #e8eef4"}}>
                          <td style={{padding:"6px 12px",fontWeight:500}}>{doc}</td>
                          <td style={{padding:"6px 8px",textAlign:"center"}}>{fd||"–"}</td>
                          <td style={{padding:"6px 8px",textAlign:"center",background:"#f8fafb"}}>{sd||"–"}</td>
                          <td style={{padding:"6px 8px",textAlign:"center"}}>{fw||"–"}</td>
                          <td style={{padding:"6px 8px",textAlign:"center",fontWeight:600,background:"#f8fafb"}}>{total||"–"}</td>
                          <td style={{padding:"6px 8px",textAlign:"center",fontWeight:700,color:"#121826"}}>{total?hours.toFixed(hours%1?2:0)+"h":"–"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div style={{marginTop:4,fontSize:10,color:"#9ca3af"}}>F = Früh 8h · S = Spät 8h · FW = WE/Feiertag 11,75h · <span style={{color:"#7c3aed"}}>ND</span> / <span style={{color:"#1e40af"}}>TD</span> = Hausdienst</div>
              </div>
            </div>}


          </div>
        )}

        {/* Undo remove notification */}
        {removedUndo&&(
          <div style={{position:"fixed",bottom:20,left:"50%",transform:"translateX(-50%)",background:"#121826",color:"#fff",padding:"10px 16px",borderRadius:10,fontSize:13,fontWeight:500,zIndex:250,display:"flex",alignItems:"center",gap:12,boxShadow:"0 8px 24px rgba(0,0,0,.2)"}}>
            <span>{removedUndo.name} entfernt</span>
            <button style={{background:"#fff",color:"#121826",border:"none",borderRadius:6,padding:"4px 12px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}} onClick={undoRemoveDoctor}>Rückgängig</button>
          </div>
        )}

      </div>
    </div>
  );
}
