// ─────────────────────────────────────────────────────────────────────────────
//  Dienstplaner WKK — Regeln
//
//  Every "this duty cannot follow that one" rule lives in this file, and
//  nothing here knows about React, colours or the screen. That is the point:
//  these functions can be checked automatically (see rules.test.mjs) instead
//  of by clicking through the app.
//
//  Anything that decides WHETHER a duty is allowed belongs here.
//  Anything that decides how it LOOKS belongs in App.jsx.
// ─────────────────────────────────────────────────────────────────────────────

// A CPU wish maps onto the shift it asks for, so one set of rules serves both.
export const CPU_WISH_SHIFT = { FD:"early", SD:"late", WD:"early" };

export function emptyCPU() { return { early: "", early2: "", late: "" }; }

// The INN2<->CPU rules live here alone, so the shift editor and the wish
// calendar can never drift apart. Früh 2 carries no cross-system rule, as before.
export function cpuCrossReason(doc, date, shift, inn2, cpuPlan = {}) {
  { // CPU Spät yesterday -> no CPU Früh today, the same rest rule the generator keeps
    const d0 = new Date(`${date}T00:00:00`);
    const pr = addDays(d0, -1);
    const prC = cpuPlan[isoDate(pr.getFullYear(), pr.getMonth(), pr.getDate())];
    if ((shift === "early" || shift === "early2") && prC && prC.late === doc)
      return "hatte gestern CPU-Spätdienst";
  }
  const day = inn2[date] || emptyA();
  const dt = new Date(`${date}T00:00:00`);
  if (shift === "early") {
    if (day.visit === doc) return "hat INN2-Visitendienst am selben Tag";
    if (day.day === doc)   return "hat INN2-Tagdienst am selben Tag";
    // CPU Früh + INN2 ND the same day stays allowed: Früh ends before ND starts.
  }
  if (shift === "late" && (day.visit === doc || day.day === doc || day.night === doc))
    return "hat INN2-Dienst am selben Tag";
  const p = addDays(dt, -1), pI = inn2[isoDate(p.getFullYear(), p.getMonth(), p.getDate())];
  if (shift === "early" && pI && pI.night === doc) return "hat INN2-Nachtdienst am Vortag";
  const n = addDays(dt, 1), nI = inn2[isoDate(n.getFullYear(), n.getMonth(), n.getDate())];
  if (shift === "late" && nI && (nI.visit === doc || nI.day === doc || nI.night === doc))
    return "hat INN2-Dienst am Folgetag";
  return "";
}

export function scheduleCPU(cpuDocs, avail, y, m, inn2Assignments, cpuWish = {}) {
  const stats = Object.fromEntries(cpuDocs.map(d => [d, {fd:0,sd:0,fw:0,total:0,daysWorked:new Set()}]));
  const asgn = {};
  const totalDocs = cpuDocs.length;

  for (let day = 1; day <= daysInMonth(y, m); day++) {
    const date = isoDate(y, m, day);
    const sp = isSpecial(y, m, day);
    const available = cpuDocs.filter(d => {
      const code = avail[d]?.[date];
      if (code === "U" || code === "kD") return false;
      if (cpuWish[d]?.[date] === "Frei") return false;   // asked not to work
      const inn2 = inn2Assignments[date];
      const curDt = new Date(`${date}T00:00:00`);
      if (inn2 && inn2.visit === d) return false;
      if (inn2 && inn2.day === d && sp) return false;
      if (inn2 && inn2.night === d) return false;
      const prev = addDays(curDt, -1);
      const prevDate = isoDate(prev.getFullYear(), prev.getMonth(), prev.getDate());
      const prevInn2 = inn2Assignments[prevDate];
      if (prevInn2 && prevInn2.night === d) return false;
      // CPU Spät yesterday → no CPU Früh today
      if (asgn[prevDate] && asgn[prevDate].late === d) return false;
      return true;
    });

    const prevDt = addDays(new Date(`${date}T00:00:00`), -1);
    const prevD = isoDate(prevDt.getFullYear(), prevDt.getMonth(), prevDt.getDate());

    // Deprioritize doctors who worked yesterday (rest days)
    const rested = available.filter(d => !stats[d]?.daysWorked.has(prevD));
    const tired = available.filter(d => stats[d]?.daysWorked.has(prevD));
    const pool = totalDocs >= 4 ? [...rested, ...tired] : available;

    // Whoever asked for this shift comes first; fairness decides the rest.
    const fairSort = (arr, key, want) => [...arr].sort((a, b) => {
      if (want) {
        const wa = cpuWish[a]?.[date] === want ? 0 : 1;
        const wb = cpuWish[b]?.[date] === want ? 0 : 1;
        if (wa !== wb) return wa - wb;
      }
      const va = stats[a]?.[key] || 0, vb = stats[b]?.[key] || 0;
      return va !== vb ? va - vb : Math.random() - 0.5;
    });

    if (sp) {
      const sorted = fairSort(pool, 'fw', 'WD');
      const early = sorted[0] || "";
      if (early && stats[early]) { stats[early].fw++; stats[early].total++; stats[early].daysWorked.add(date); }
      asgn[date] = { early, early2: "", late: "" };
    } else {
      // Priority 1: Früh 1 + Spät (mandatory)
      const sortedFd = fairSort(pool, 'fd', 'FD');
      const early = sortedFd[0] || "";
      if (early && stats[early]) { stats[early].fd++; stats[early].total++; stats[early].daysWorked.add(date); }

      const forLate = fairSort(pool.filter(d => d !== early), 'sd', 'SD');
      const late = forLate[0] || "";
      if (late && stats[late]) { stats[late].sd++; stats[late].total++; stats[late].daysWorked.add(date); }

      // Priority 3: Früh 2 only if ≥4 doctors
      let early2 = "";
      if (totalDocs >= 4) {
        const forFd2 = fairSort(pool.filter(d => d !== early && d !== late), 'fd', 'FD');
        early2 = forFd2[0] || "";
        if (early2 && stats[early2]) { stats[early2].fd++; stats[early2].total++; stats[early2].daysWorked.add(date); }
      }
      asgn[date] = { early, early2, late };
    }
  }
  return { assignments: asgn, stats };
}

// ─── Pure helpers ─────────────────────────────────────────────────────────────

export function daysInMonth(y, m)  { return new Date(y, m + 1, 0).getDate(); }
export function monthKey(y, m)     { return `${y}-${String(m+1).padStart(2,"0")}`; }
export function isoDate(y, m, d)   { return `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`; }
export function wdShort(y, m, d)   { return new Intl.DateTimeFormat("de-DE",{weekday:"short"}).format(new Date(y,m,d)); }
export function monthLong(y, m)    { return new Intl.DateTimeFormat("de-DE",{month:"long",year:"numeric"}).format(new Date(y,m,1)); }
export function addDays(date, n)   { const r=new Date(date); r.setDate(r.getDate()+n); return r; }
export function isPast(y, m, now)  { return y<now.getFullYear()||(y===now.getFullYear()&&m<now.getMonth()); }
// Collapses a list of ISO days into consecutive blocks, so "5,6,7,10" reads as
// two ranges rather than four separate days.
export function groupRanges(dates){
  const sorted=[...new Set(dates)].filter(Boolean).sort();
  const out=[];
  let start=null,prev=null;
  for(const d of sorted){
    if(start===null){start=d;prev=d;continue;}
    const p=new Date(prev+"T00:00:00");
    p.setDate(p.getDate()+1);
    const nextIso=isoDate(p.getFullYear(),p.getMonth(),p.getDate());
    if(d===nextIso){prev=d;}
    else{out.push([start,prev]);start=d;prev=d;}
  }
  if(start!==null)out.push([start,prev]);
  return out;
}
export function dayDelta(a,b){
  return Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/86400000);
}
export function daysBetween(a,b){
  return Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/86400000)+1;
}

// A single calendar day already in the past (local time), for vacation requests.
export function isPastDay(iso){
  const t=new Date(); t.setHours(0,0,0,0);
  return new Date(iso+"T00:00:00")<t;
}
export function isSat(y, m, d)    { return new Date(y,m,d).getDay()===6; }
export function isSun(y, m, d)    { return new Date(y,m,d).getDay()===0; }
export function isWknd(y, m, d)   { const w=new Date(y,m,d).getDay(); return w===0||w===6; }
export function blanksBefore(y,m) { const w=new Date(y,m,1).getDay(); return w===0?6:w-1; }

export function easter(year) {
  const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4;
  const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30;
  const i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,mn=Math.floor((a+11*h+22*l)/451);
  return new Date(year,Math.floor((h+l-7*mn+114)/31)-1,((h+l-7*mn+114)%31)+1);
}

export function holidaysRLP(year) {
  const e=easter(year); const map={};
  [[0,1,"Neujahr"],[4,1,"Tag der Arbeit"],[9,3,"Tag der Einheit"],[10,1,"Allerheiligen"],[11,25,"1. Weihnacht"],[11,26,"2. Weihnacht"]]
    .forEach(([m,d,n])=>{map[isoDate(year,m,d)]=n;});
  [[-2,"Karfreitag"],[1,"Ostermontag"],[39,"Himmelfahrt"],[50,"Pfingstmontag"],[60,"Fronleichnam"]]
    .forEach(([o,n])=>{const hd=addDays(e,o);map[isoDate(hd.getFullYear(),hd.getMonth(),hd.getDate())]=n;});
  return map;
}

export function isSpecial(y,m,d) { return isWknd(y,m,d)||Boolean(holidaysRLP(y)[isoDate(y,m,d)]); }
export function doctorNames(users) { return users.filter(u=>u.role==="doctor").map(u=>u.name).sort((a,b)=>a.localeCompare(b,"de",{sensitivity:"base"})); }

export function initAvail(y,m,doctors) {
  const data={};
  doctors.forEach(doc=>{data[doc]={};for(let d=1;d<=daysInMonth(y,m);d++)data[doc][isoDate(y,m,d)]="";});
  return data;
}

export function emptyA() { return {visit:"",day:"",night:""}; }
export function votes(avail,date,code) { return Object.entries(avail).filter(([,dd])=>dd&&dd[date]===code).map(([d])=>d).sort((a,b)=>a.localeCompare(b,"de",{sensitivity:"base"})); }
export function hasDoc(a,doc) { return Boolean(a&&(a.visit===doc||a.day===doc||a.night===doc)); }

export function adjacentShift(assignments,date,doc) {
  if(!doc) return false;
  const cur=new Date(`${date}T00:00:00`);
  const curA=assignments[date]||{visit:"",day:"",night:""};
  // Check each adjacent day
  return [[-1],[1]].some(([offset])=>{
    const adj=addDays(cur,offset);
    const adjDate=isoDate(adj.getFullYear(),adj.getMonth(),adj.getDate());
    const adjA=assignments[adjDate];
    if(!adjA||!hasDoc(adjA,doc)) return false;
    // Allow: TD on special day + ND on next workday (doc had day shift, sleeps overnight, works next night)
    if(offset===1){
      // Current day → next day: allow if current is only TD (day) and next is only ND (night)
      const curIsDay=curA.day===doc&&curA.night!==doc&&curA.visit!==doc;
      const nextIsNight=adjA.night===doc&&adjA.day!==doc&&adjA.visit!==doc;
      const curSpec=isSpecial(cur.getFullYear(),cur.getMonth(),cur.getDate());
      if(curIsDay&&nextIsNight&&curSpec) return false; // allowed
    }
    if(offset===-1){
      // Previous day → current day: allow if prev is only TD and current is only ND
      const prevIsDay=adjA.day===doc&&adjA.night!==doc&&adjA.visit!==doc;
      const curIsNight=curA.night===doc&&curA.day!==doc&&curA.visit!==doc;
      const prevSpec=isSpecial(adj.getFullYear(),adj.getMonth(),adj.getDate());
      if(prevIsDay&&curIsNight&&prevSpec) return false; // allowed
    }
    return true; // blocked
  });
}

export function blocked(avail,doc,date,y,m,d) {
  const code=avail[doc]?.[date];
  if(code==="U"||code==="kD") return true;
  // Block shift if next day is Urlaub (avoid working right before vacation)
  const cur=new Date(`${date}T00:00:00`);
  const nextDay=addDays(cur,1);
  if(avail[doc]?.[isoDate(nextDay.getFullYear(),nextDay.getMonth(),nextDay.getDate())]==="U") return true;
  if(!isSpecial(y,m,d)) return false;
  for(let o=-2;o<=2;o++){const c=addDays(cur,o);if(avail[doc]?.[isoDate(c.getFullYear(),c.getMonth(),c.getDate())]==="U")return true;}
  return false;
}

export function pick(docs,avail,date,counts,pref,excl=[],assignments={},optIn=null,hw={}) {
  const ranked=docs
    .filter(d=>!excl.includes(d))
    // A CPU doctor is in the INN2 pool only on a day they marked HD.
    .filter(d=>!optIn||!optIn.has(d)||hw[d]?.[date]==="HD")
    .filter(d=>!adjacentShift(assignments,date,d))
    .filter(d=>{const p=new Date(`${date}T00:00:00`);return !blocked(avail,d,date,p.getFullYear(),p.getMonth(),p.getDate());})
    .map(d=>{const c=avail[d]?.[date]||"";let s=Math.random()*2+(counts[d]||0)*10;if(hw[d]?.[date]==="HD")s-=100;if(c===pref)s-=100;if(c==="DW")s-=40;if(c==="TW"&&pref==="DT")s-=100;if(c==="NW"&&pref==="DN")s-=100;if(c==="kD")s+=60;return{doc:d,s};})
    .sort((a,b)=>a.s-b.s);
  return ranked[0]?.doc||docs.find(d=>{if(excl.includes(d))return false;
    if(optIn&&optIn.has(d)&&hw[d]?.[date]!=="HD")return false;
    const p=new Date(`${date}T00:00:00`);return !blocked(avail,d,date,p.getFullYear(),p.getMonth(),p.getDate());})||"";
}

export function schedule(docs,avail,y,m,optIn=null,hw={}) {
  const counts=Object.fromEntries(docs.map(d=>[d,0]));
  const asgn={};let prevND=null;
  for(let day=1;day<=daysInMonth(y,m);day++){
    const date=isoDate(y,m,day);
    if(isSpecial(y,m,day)){
      const vd=isSat(y,m,day)?pick(docs,avail,date,counts,"Vd",[],asgn,optIn,hw):"";
      if(vd)counts[vd]=(counts[vd]||0)+1;
      const dd=pick(docs,avail,date,counts,"DT",[vd].filter(Boolean),asgn,optIn,hw);
      if(dd)counts[dd]=(counts[dd]||0)+1;
      const nd=pick(docs,avail,date,counts,"DN",[vd,dd,prevND].filter(Boolean),asgn,optIn,hw);
      if(nd)counts[nd]=(counts[nd]||0)+1;
      asgn[date]={visit:vd,day:dd,night:nd};prevND=nd;
    } else {
      const nd=pick(docs,avail,date,counts,"DW",[prevND].filter(Boolean),asgn,optIn,hw);
      if(nd)counts[nd]=(counts[nd]||0)+1;
      asgn[date]={visit:"",day:"",night:nd};prevND=nd;
    }
  }
  return{assignments:asgn,counts};
}

// ── Hausdienstwunsch (HD) ────────────────────────────────────────────────────
// A Hausdienst is an INN2 duty a CPU doctor volunteers for, so the day after it
// has to stay free and two of them can never sit side by side. Returns null when
// the wish is allowed, otherwise which rule it breaks and the day that clashes —
// the caller turns that into the message the doctor reads.
export const HD_SHIFT_WISHES = ["FD", "SD", "WD"];

export function hdConflict(mine, date, code) {
  const d0 = new Date(`${date}T00:00:00`);
  const prev = addDays(d0, -1), next = addDays(d0, 1);
  const pK = isoDate(prev.getFullYear(), prev.getMonth(), prev.getDate());
  const nK = isoDate(next.getFullYear(), next.getMonth(), next.getDate());
  const at = mine || {};
  if (code === "HD" && (at[pK] === "HD" || at[nK] === "HD"))
    return { kind: "hd-consecutive", date: at[pK] === "HD" ? pK : nK };
  if (code === "HD" && HD_SHIFT_WISHES.includes(at[nK]))
    return { kind: "hd-next-day-busy", date: nK, code: at[nK] };
  if (HD_SHIFT_WISHES.includes(code) && at[pK] === "HD")
    return { kind: "day-after-hd", date: pK };
  return null;
}

// ── Verschieben ──────────────────────────────────────────────────────────────
// A weekday card carries different duties from a weekend/holiday card, so
// exchanging the two silently drops shifts. Like may only swap with like.
export function sameDayKind(isoA, isoB) {
  const kind = (iso) => { const [y, m, d] = iso.split("-").map(Number); return isSpecial(y, m - 1, d); };
  return kind(isoA) === kind(isoB);
}
