import { EXERCISES, DAYS, PROGRAMS, CARDIO_TYPES, SKILLS, QUOTES, EQUIPMENT, GYM_PRESETS, RECOMMENDED, LOOKS } from "./data.js";
import { LOCK } from "./lock.js";

/* ================= Helpers ================= */
const KEY = "wrk.v1";
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const r5 = (n) => Math.max(5, Math.round(n / 5) * 5);
const fmtN = (n) => Math.round(n).toLocaleString();
const e1rm = (w, r) => (r <= 0 ? 0 : r === 1 ? w : w * (1 + r / 30));
const HEAVY = new Set(["squat", "deadlift", "bench", "ohp", "row", "front_squat", "rdl"]);

const svg = (p, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
const I = {
  train: svg('<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>'),
  history: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  progress: svg('<path d="M4 4v16h16"/><path d="M8 15l3.5-4 3 2.5L20 7"/>'),
  body: svg('<circle cx="12" cy="4.5" r="2.2"/><path d="M5 9l7-1.5L19 9M12 7.5v6.5M12 14l-3.5 7M12 14l3.5 7"/>'),
  skills: svg('<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12L13 2z"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="3"'),
  down: svg('<path d="M6 9l6 6 6-6"/>'),
  dots: svg('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', 'stroke-width="3"'),
};

/* ================= State ================= */
const defaults = () => ({
  v: 1,
  profile: { heightIn: null, weight: null, age: null, look: null, setup: false },
  days: 3,
  rot: 0,
  rest: { heavy: 150, light: 90 },
  workouts: [], cardio: [], body: [], skills: {}, custom: {},
  routines: [],
  schedule: { days: [0, 2, 4], time: "18:00", lead: 0, calAdded: false },
  equipment: EQUIPMENT.map((e) => e[0]),
  active: null,
  lastBackup: null, backupCounts: null, backupSnooze: 0,
});
let S = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v) return { ...defaults(), ...s, profile: { ...defaults().profile, ...s.profile }, rest: { ...defaults().rest, ...s.rest }, schedule: { ...defaults().schedule, ...s.schedule } };
  } catch (e) {}
  return defaults();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Storage is full. Export a backup in Settings."); }
}

const ui = { tab: "train", wkOpen: false, lift: null, bodyMetric: "weight", photos: [], swapIdx: null, pose: "Front", rest: null, pickFor: "workout", group: "All", showAllEx: false, edit: null };

const getEx = (id) => EXERCISES[id] || S.custom[id] || { name: id, muscle: "", kind: "weight", inc: 5, start: 20 };
const program = () => PROGRAMS[S.days] || PROGRAMS[3];
const nextDayKey = () => { const r = program().rotation; return r[S.rot % r.length]; };

/* ---- Equipment: what can I do at my gym? ---- */
const hasEq = (id) => (getEx(id).eq || []).every((k) => S.equipment.includes(k));
function resolveEx(id, seen = new Set()) {
  if (hasEq(id)) return id;
  seen.add(id);
  for (const a of getEx(id).alt || []) if (!seen.has(a) && hasEq(a)) return a;
  for (const a of getEx(id).alt || []) if (!seen.has(a)) { const r = resolveEx(a, seen); if (r) return r; }
  return null;
}
// Turns a routine's items into what you can actually do at your gym.
function resolveItems(items) {
  const out = [];
  for (const [id, sets, lo, hi] of items) {
    const r = resolveEx(id);
    if (!r || out.some((o) => o.id === r)) { if (!r) out.push({ id: null, orig: id }); continue; }
    const sameKind = getEx(r).kind === getEx(id).kind;
    const [dl, dh] = defaultRange(getEx(r).kind);
    out.push({ id: r, orig: r !== id ? id : null, sets, lo: sameKind ? lo : dl, hi: sameKind ? hi : dh });
  }
  return out;
}
const GROUPS = { All: null, Chest: /chest/i, Back: /back|rear|trap|lat/i, Shoulders: /shoulder|delt/i, Arms: /bicep|tricep|forearm/i, Legs: /leg|quad|ham|glute|calf|calves|power/i, Core: /abs|core|grip/i, Cardio: /condition/i };
const allRoutines = () => [...RECOMMENDED.map((r) => ({ ...r, rec: true })), ...S.routines];
const findRoutine = (id) => (id === "coach" ? (ui.coachPick ||= coachPick()) : null) || allRoutines().find((r) => r.id === id) || (DAYS[id] && { ...DAYS[id], id, day: true });

/* ================= Dates ================= */
const dayStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const weekStart = (d) => { const x = dayStart(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const ymd = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
const fmtDate = (d, o = { weekday: "short", month: "short", day: "numeric" }) => new Date(d).toLocaleDateString(undefined, o);
const fmtDur = (sec) => { const m = Math.round(sec / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`; };
const clock = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
const fromInputDate = (v) => { const [y, m, d] = v.split("-").map(Number); const x = new Date(); x.setFullYear(y, m - 1, d); return x.toISOString(); };

/* ================= Training logic ================= */
function lastFor(id) {
  for (let i = S.workouts.length - 1; i >= 0; i--) {
    const e = S.workouts[i].exercises.find((x) => x.id === id);
    if (e && e.sets.length) return { date: S.workouts[i].date, sets: e.sets };
  }
  return null;
}
function setScore(kind, s) { return kind === "weight" ? e1rm(s.w, s.r) : s.r; }
function bestFor(id, extraSets = []) {
  const kind = getEx(id).kind; let best = 0, any = false;
  for (const w of S.workouts) for (const e of w.exercises) if (e.id === id) for (const s of e.sets) { any = true; best = Math.max(best, setScore(kind, s)); }
  for (const s of extraSets) { any = true; best = Math.max(best, setScore(kind, s)); }
  return any ? best : null;
}
function suggest(id, lo, hi) {
  const ex = getEx(id), last = lastFor(id);
  if (ex.kind === "time") {
    if (!last) return { w: "", note: `Hold ${lo}–${hi}s. Stop when form breaks.` };
    const b = Math.max(...last.sets.map((s) => s.r));
    return { w: "", note: b >= hi ? `You held ${b}s. Try a harder version or add time.` : `Last best: ${b}s. Beat it.` };
  }
  if (ex.kind === "bw") {
    if (!last) return { w: "", note: `Aim for ${lo}–${hi} clean reps. Use assistance if you can't get ${lo}.` };
    const add = Math.max(...last.sets.map((s) => s.w || 0));
    const all = last.sets.every((s) => s.r >= hi);
    if (all) { const go = add + (ex.inc || 5); return { w: String(go), up: true, go, keep: add, note: `You hit ${hi}+ reps on all ${last.sets.length} sets${add ? ` with +${add} lb` : ""}. Try +${go} lb this time, or slow the tempo.` }; }
    return { w: add ? String(add) : "", note: `Beat last time: ${last.sets.map((s) => s.r).join(", ")} reps` };
  }
  if (!last) {
    const bw = bodyWeightNow();
    if (ex.start < 5 && !bw) return { w: "", note: "Pick a weight where the last rep is hard but clean. I'll set your next weight from there." };
    const w = ex.start < 5 ? r5(ex.start * bw) : ex.start;
    return { w, note: `Start around ${w} lb. Pick a weight where the last rep is hard but clean.` };
  }
  const top = Math.max(...last.sets.map((s) => s.w));
  const all = last.sets.every((s) => s.w >= top && s.r >= hi);
  const reps = last.sets.map((s) => s.r).join(", "), n = last.sets.length;
  if (all) return { w: top + ex.inc, up: true, go: top + ex.inc, keep: top, note: `You hit ${hi} reps on all ${n} sets at ${top} lb. Try ${top + ex.inc} lb this time.` };
  const short = last.sets.every((s) => s.r < lo), down = top - ex.inc;
  if (short && down > 0) return { w: down, down: true, go: down, keep: top, note: `Last time was ${reps} at ${top} lb, under your ${lo}–${hi} range. Drop to ${down} lb and own every rep.` };
  return { w: top, note: `Stay at ${top} lb and beat last time: ${reps} reps.` };
}
function defaultRange(kind) { return kind === "time" ? [20, 45] : kind === "bw" ? [5, 12] : [8, 12]; }
function mkEx(id, sets, lo, hi) {
  if (lo == null) [lo, hi] = defaultRange(getEx(id).kind);
  return { id, lo, hi, sets: Array.from({ length: sets }, () => ({ w: "", r: "", done: false })) };
}
function volumeOf(w) {
  let v = 0; for (const e of w.exercises) if (getEx(e.id).kind === "weight") for (const s of e.sets) v += s.w * s.r; return v;
}
function weekCounts() {
  const m = new Map();
  for (const w of S.workouts) { const k = weekStart(w.date).getTime(); m.set(k, (m.get(k) || 0) + 1); }
  return m;
}
function weekStreak() {
  const m = weekCounts(); let n = 0; const ws = weekStart(new Date());
  if ((m.get(ws.getTime()) || 0) >= S.days) n++;
  ws.setDate(ws.getDate() - 7);
  while ((m.get(ws.getTime()) || 0) >= S.days) { n++; ws.setDate(ws.getDate() - 7); }
  return n;
}
function activityByDay() {
  const m = new Map();
  for (const w of S.workouts) m.set(ymd(w.date), 2);
  for (const c of S.cardio) { const k = ymd(c.date); if (!m.has(k)) m.set(k, 1); }
  return m;
}

/* ================= WRK Coach (on-device, reads your own data) ================= */
const MUSCLES = ["Chest", "Back", "Shoulders", "Arms", "Legs", "Core"];
// Weekly working-set targets, weighted toward the lean V-taper look (shoulders, back, abs).
const SET_TARGET = { Chest: 10, Back: 14, Shoulders: 14, Arms: 10, Legs: 10, Core: 10 };
const groupsOf = (id) => MUSCLES.filter((g) => GROUPS[g].test(getEx(id).muscle || ""));
const DAY = 864e5;
const PICKS = {
  Chest: ["incline_db", "bench", "dips", "cable_fly", "pushup"],
  Back: ["pullup", "row", "lat_pd", "cable_row", "chinup", "db_row"],
  Shoulders: ["lat_raise", "ohp", "db_shoulder", "face_pull", "rear_fly", "cable_lat"],
  Arms: ["incline_curl", "oh_ext", "hammer_curl", "tricep_pd", "curl", "db_curl"],
  Legs: ["squat", "rdl", "bulgarian", "front_squat", "leg_curl", "calf_raise"],
  Core: ["hlr", "dragon_flag", "ab_wheel", "lsit", "cable_crunch", "hollow_hold"],
};
// Strength standards as a multiple of body weight (estimated 1-rep max). Approximate, general.
const STANDARDS = [
  { id: "bench", name: "Bench Press", lv: [0.5, 0.75, 1.0, 1.5, 2.0] },
  { id: "squat", name: "Back Squat", lv: [0.75, 1.0, 1.5, 2.0, 2.5] },
  { id: "deadlift", name: "Deadlift", lv: [1.0, 1.25, 1.75, 2.5, 3.0] },
  { id: "ohp", name: "Overhead Press", lv: [0.35, 0.55, 0.75, 1.0, 1.25] },
  { id: "pullup", name: "Pull-ups", reps: true, lv: [1, 5, 10, 15, 20] },
  { id: "dips", name: "Dips", reps: true, lv: [3, 10, 20, 30, 40] },
];
const LEVELS = ["Beginner", "Novice", "Intermediate", "Advanced", "Elite"];

function bodyWeightNow() { const b = [...S.body].filter((x) => x.weight).sort((a, z) => a.date.localeCompare(z.date)); return b.at(-1)?.weight || S.profile.weight || null; }
const myLook = () => LOOKS.find((l) => l.id === S.profile.look) || null;
const recsForLook = () => { const l = myLook(); if (!l) return RECOMMENDED; const rank = (r) => { const i = l.recs.indexOf(r.id); return i < 0 ? 99 : i; }; return [...RECOMMENDED].sort((a, b) => rank(a) - rank(b)); };
const fmtRate = ([a, b]) => (a === 0 && b === 0 ? "Hold steady" : `${a > 0 ? "+" : a < 0 ? "−" : ""}${Math.abs(a)} to ${b > 0 ? "+" : b < 0 ? "−" : ""}${Math.abs(b)} lb/week`);
function lookPicker() {
  return `<div class="looks">${LOOKS.map((l) => `<button class="look ${S.profile.look === l.id ? "on" : ""}" data-a="pickLook" data-id="${l.id}"><b>${l.name}</b><span>${l.sub}</span></button>`).join("")}</div>`;
}
const hasStats = () => !!(S.profile.heightIn && bodyWeightNow());
function setsByGroup(days, end = Date.now()) {
  const out = Object.fromEntries(MUSCLES.map((g) => [g, 0])), start = end - days * DAY;
  for (const w of S.workouts) { const t = new Date(w.date).getTime(); if (t < start || t > end) continue;
    for (const e of w.exercises) for (const g of groupsOf(e.id)) out[g] += e.sets.length; }
  return out;
}
function lastTrained() {
  const out = {};
  for (const w of S.workouts) for (const e of w.exercises) for (const g of groupsOf(e.id)) out[g] = Math.max(out[g] || 0, new Date(w.date).getTime());
  return out;
}
// Best score per session for an exercise, oldest first
function sessionsFor(id) {
  const kind = getEx(id).kind;
  return S.workouts.filter((w) => w.exercises.some((e) => e.id === id)).map((w) => {
    const e = w.exercises.find((x) => x.id === id);
    return { t: new Date(w.date).getTime(), best: Math.max(...e.sets.map((s) => setScore(kind, s))), sets: e.sets };
  });
}
function bodySlope(days = 21) { // lb per week, least squares
  const pts = S.body.filter((b) => b.weight && Date.now() - new Date(b.date) < days * DAY).map((b) => [new Date(b.date).getTime() / (7 * DAY), b.weight]);
  if (pts.length < 3) return null;
  const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
  const num = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0), den = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
  return den ? num / den : null;
}
function waistChange(days = 28) {
  const w = S.body.filter((b) => b.waist).sort((a, z) => a.date.localeCompare(z.date)), recent = w.filter((b) => Date.now() - new Date(b.date) < days * DAY);
  return recent.length >= 2 ? recent.at(-1).waist - recent[0].waist : null;
}

function coachInsights() {
  const out = [], now = Date.now(), bw = bodyWeightNow(), h = S.profile.heightIn;
  const add = (tone, icon, title, text, prio) => out.push({ tone, icon, title, text, prio });
  if (!S.workouts.length) {
    if (!hasStats()) { add("tip", "eyes", "Want coaching for your body?", "Add your height and weight in Settings. I'll use them for starting weights, strength levels and lean targets.", 9); add("info", "victory", "First workout", "Start with the recommended day. I'll learn your strength from your first session and adjust every weight after that.", 8); return out; }
    const bmi = (703 * bw) / (h * h);
    const lk = myLook();
    add("info", "eyes", "Your build", `At ${Math.floor(h / 12)}'${h % 12}" and ${bw} lb (BMI ${bmi.toFixed(1)}) you're ${bmi < 20 ? "slim" : bmi < 24 ? "lean" : "solid"}. ${lk ? `Goal: ${lk.name}. ${lk.plan}` : "Pick a goal look in Settings or on the Body tab and I'll set your plan around it."}`, 9);
    add("info", "victory", "First workout", "Start with the recommended day. I'll learn your strength from your first session and adjust every weight after that.", 8);
    return out;
  }
  // Consistency
  const lastT = Math.max(...S.workouts.map((w) => new Date(w.date).getTime())), idle = Math.floor((now - lastT) / DAY);
  if (idle >= 4) add("warn", "shout", `${idle} days since your last workout`, "Momentum matters more than perfection. Even a 30-minute Coach's Pick today keeps your streak and strength.", 10);
  const last28 = S.workouts.filter((w) => now - new Date(w.date) < 28 * DAY).length, planned = S.days * 4, adh = Math.min(1, last28 / planned);
  if (S.workouts.length >= 4 && adh >= 0.9) add("good", "victory", "Elite consistency", `${last28} of ${planned} planned workouts in the last 4 weeks. This is what builds a physique.`, 4);
  else if (S.workouts.length >= 4 && adh < 0.6) add("warn", "shout", "Consistency is your #1 lever", `You've done ${last28} of ${planned} planned workouts in 4 weeks. If ${S.days} days is too many right now, drop to ${Math.max(3, S.days - 1)} in Settings. Showing up beats a perfect plan.`, 9);

  // Per-exercise: stalls, wins, load calibration
  const ids = [...new Set(S.workouts.flatMap((w) => w.exercises.map((e) => e.id)))];
  let stalls = 0;
  for (const id of ids) {
    const ex = getEx(id), ss = sessionsFor(id);
    if (ss.length >= 4) {
      const recentBest = Math.max(...ss.slice(-3).map((s) => s.best)), before = Math.max(...ss.slice(0, -3).map((s) => s.best));
      if (recentBest <= before) {
        if (++stalls > 2) continue; // don't bury you in stall notes
        const top = Math.max(...ss.at(-1).sets.map((s) => s.w)), down = r5(top * 0.9);
        const msg = ex.kind === "weight" && top && down < top ? `Deload: next time use ${down} lb (−10%) for 8–12 reps, then build back up. Sleep 7+ hours and eat enough protein.` : "Slow the lowering to 3 seconds and pause at the hardest point for 2 weeks, or try a harder variation.";
        add("warn", "focus", `${ex.name} has stalled`, `No new best in your last 3 sessions. ${msg}`, 7 - stalls * 0.1);
        continue;
      }
    }
    const recent = ss.filter((s) => now - s.t < 35 * DAY);
    if (recent.length >= 3 && ex.kind === "weight") {
      const gain = (recent.at(-1).best - recent[0].best) / recent[0].best;
      if (gain >= 0.05) add("good", "up", `${ex.name} up ${Math.round(gain * 100)}%`, `Estimated max went from ${fmtN(recent[0].best)} to ${fmtN(recent.at(-1).best)} lb in ${Math.round((recent.at(-1).t - recent[0].t) / DAY)} days.`, 3 + gain * 10);
    }
    // calibration from the last session vs its planned range (use program/routine range if known)
    const last = ss.at(-1); const plan = Object.values(DAYS).flatMap((d) => d.items).concat(RECOMMENDED.flatMap((r) => r.items), S.routines.flatMap((r) => r.items)).find((x) => x[0] === id);
    if (last && plan && ex.kind === "weight" && now - last.t < 10 * DAY) {
      const [, , lo, hi] = plan, first = last.sets[0];
      if (first && first.r >= hi + 4) add("tip", "up", `${ex.name} looks too light`, `You hit ${first.r} reps at ${first.w} lb, way above ${lo}–${hi}. Jump to ${r5(first.w * 1.1)} lb next time.`, 6);
      else if (last.sets.length >= 2 && last.sets.every((s) => s.r < lo)) add("tip", "down", `${ex.name} looks too heavy`, `Every set fell below ${lo} reps. Use ${r5(Math.max(...last.sets.map((s) => s.w)) * 0.9)} lb next time so you stay in the ${lo}–${hi} range where muscle grows best.`, 6);
    }
  }

  // Muscle balance (last 7 days) and push/pull ratio
  const sets = setsByGroup(7);
  const weakest = MUSCLES.map((g) => [g, sets[g] / SET_TARGET[g]]).sort((a, b) => a[1] - b[1]);
  if (S.workouts.some((w) => now - new Date(w.date) < 7 * DAY)) {
    const [g, ratio] = weakest[0];
    if (ratio < 0.5) add("tip", "scales", `${g} are under-trained`, `${sets[g]} sets this week vs ~${SET_TARGET[g]} for your goal.${g === "Shoulders" || g === "Back" ? " These build the V-taper, so they're a priority." : ""} Coach's Pick will focus on them.`, 8 - ratio);
    const push = sets.Chest + sets.Shoulders * 0.5, pull = sets.Back;
    if (push > 6 && pull < push * 0.8) add("tip", "scales", "More pulling", `You're doing more pushing (${Math.round(push)}) than pulling (${pull}) sets. Add rows or pull-ups for posture and a wider back.`, 5);
  }

  // Body trend, judged against the goal look's target rate
  const slope = bodySlope(), wc = waistChange(), lk = myLook(), [rLo, rHi] = lk ? lk.rate : [-0.25, 0.5], goal = lk ? `For ${lk.name.toLowerCase()}` : "For a lean build";
  if (!lk && S.profile.setup) add("tip", "eyes", "Pick your goal look", "Skinny, toned, fit, athletic, built or strong & thick. Set it in Settings or on the Body tab and I'll tune your targets and workouts to it.", 3);
  if (slope != null) {
    if (slope > rHi + 0.35) add("warn", "scales", "Gaining fast", `You're up ~${slope.toFixed(1)} lb/week. ${goal}, aim for ${fmtRate([rLo, rHi])}. Trim about 200 calories a day.`, 7);
    else if (slope < rLo - 0.5) add("warn", "scales", "Losing fast", `You're down ~${Math.abs(slope).toFixed(1)} lb/week. ${goal}, aim for ${fmtRate([rLo, rHi])}. Losing this fast risks muscle. Eat a bit more and keep protein around ${Math.round(bw)} g/day.`, 7);
    else if (lk && rLo > 0 && slope < rLo - 0.1) add("tip", "scales", "Eat a bit more", `You're at ~${slope.toFixed(1)} lb/week. ${goal}, aim for ${fmtRate([rLo, rHi])}. Add about 250 calories a day.`, 6);
    else if (wc != null && wc <= 0 && slope >= -0.25) add("good", "thumbs", "Perfect recomp", `Weight is steady${slope > 0 ? " to slightly up" : ""} while your waist is ${wc < 0 ? `down ${Math.abs(wc).toFixed(1)}"` : "holding"}. That means you're adding muscle without fat.`, 5);
  } else if (S.workouts.length >= 3 && S.body.filter((b) => b.weight).length < 3) add("info", "eyes2", "Log your weight", "Weigh in 2–3 times a week (and measure your waist weekly) so I can tell whether you're building muscle or fat.", 2);

  return out.sort((a, b) => b.prio - a.prio);
}

// Coach's Pick: builds a workout for the muscles that are most recovered and furthest behind this week.
function coachPick() {
  const now = Date.now(), sets = setsByGroup(7), last = lastTrained(), used = new Set(S.workouts.flatMap((w) => w.exercises.map((e) => e.id)));
  const scored = MUSCLES.map((g) => {
    const hrs = last[g] ? (now - last[g]) / 36e5 : 999, recovered = hrs >= 44;
    const deficit = Math.max(0, SET_TARGET[g] - sets[g]) / SET_TARGET[g];
    const emphasis = g === "Shoulders" || g === "Back" ? 1.25 : g === "Core" ? 1.1 : 1;
    return { g, hrs, recovered, score: (deficit + 0.15) * emphasis * (recovered ? 1 : 0.15) };
  }).sort((a, b) => b.score - a.score);
  const focus = scored.filter((x) => x.g !== "Core").slice(0, 3).map((x) => x.g);
  const items = [], reasons = [];
  for (const [i, g] of focus.entries()) {
    const n = i === 0 ? 3 : 2; let k = 0;
    // prefer exercises you already do (so progression works), then the physique order
    const order = [...PICKS[g]].sort((a, b) => (used.has(b) ? 1 : 0) - (used.has(a) ? 1 : 0) || PICKS[g].indexOf(a) - PICKS[g].indexOf(b));
    for (const cand of order) {
      if (k >= n) break; const id = resolveEx(cand); if (!id || items.some((x) => x[0] === id)) continue;
      const kind = getEx(id).kind, [lo, hi] = kind === "weight" ? (HEAVY.has(id) ? [6, 10] : [10, 15]) : defaultRange(kind);
      items.push([id, i === 0 && k === 0 ? 4 : 3, lo, hi]); k++;
    }
    const s = scored.find((x) => x.g === g);
    reasons.push(`${g}: ${sets[g]}/${SET_TARGET[g]} sets this week${s.hrs < 999 ? `, rested ${Math.round(s.hrs / 24)}d` : ", not trained yet"}`);
  }
  const core = scored.find((x) => x.g === "Core");
  if (core.recovered) for (const cand of PICKS.Core) { const id = resolveEx(cand); if (id && !items.some((x) => x[0] === id)) { const [lo, hi] = defaultRange(getEx(id).kind); items.push([id, 3, cand === "hlr" ? 8 : lo, cand === "hlr" ? 15 : hi]); break; } }
  return { id: "coach", name: `Coach's Pick: ${focus.join(" · ")}`, focus: focus.join(" · "), why: reasons.join(" · "), items, finisher: "Jump rope or bike: 8 × 20s hard / 40s easy", coach: true, mins: 45 + items.length * 2 };
}

// WRK Score: how well you're doing (last 2–4 weeks)
function wrkScore() {
  if (!S.workouts.length) return null;
  const now = Date.now();
  const last28 = S.workouts.filter((w) => now - new Date(w.date) < 28 * DAY).length;
  const cons = Math.min(1, last28 / (S.days * 4));
  const ids = [...new Set(S.workouts.flatMap((w) => w.exercises.map((e) => e.id)))];
  const gains = ids.map((id) => sessionsFor(id).filter((s) => now - s.t < 42 * DAY)).filter((ss) => ss.length >= 2).map((ss) => (ss.at(-1).best - ss[0].best) / Math.max(1, ss[0].best));
  const prog = gains.length ? Math.max(0, Math.min(1, (gains.reduce((a, b) => a + b, 0) / gains.length + 0.02) / 0.12)) : 0.5;
  const sets14 = setsByGroup(14), bal = MUSCLES.filter((g) => sets14[g] / 2 >= SET_TARGET[g] * 0.6).length / MUSCLES.length;
  let inRange = 0, total = 0;
  for (const w of S.workouts.filter((w) => now - new Date(w.date) < 14 * DAY)) for (const e of w.exercises) for (const s of e.sets) { total++; if (s.r >= (getEx(e.id).kind === "time" ? 10 : 5)) inRange++; }
  const effort = total ? inRange / total : 0;
  const parts = [
    { k: "Consistency", v: cons, w: 35, note: `${last28}/${S.days * 4} workouts in 4 weeks` },
    { k: "Progress", v: prog, w: 30, note: gains.length ? `avg ${(gains.reduce((a, b) => a + b, 0) / gains.length * 100).toFixed(1)}% stronger over 6 weeks` : "need 2+ sessions per lift" },
    { k: "Balance", v: bal, w: 20, note: `${Math.round(bal * 6)}/6 muscle groups on target` },
    { k: "Effort", v: effort, w: 15, note: `${Math.round(effort * 100)}% of sets were real working sets` },
  ];
  const score = Math.round(parts.reduce((a, p) => a + p.v * p.w, 0));
  const grade = score >= 90 ? ["S", "Locked in. Elite WRK."] : score >= 80 ? ["A", "Excellent. Keep stacking weeks."] : score >= 65 ? ["B", "Solid. Tighten up consistency."] : score >= 50 ? ["C", "Decent start. More weeks like your best one."] : ["D", "Time to put in WRK."];
  return { score, grade, parts };
}
function strengthLevels() {
  const bw = bodyWeightNow();
  return STANDARDS.map((st) => {
    const ss = sessionsFor(st.id); if (!ss.length) return { ...st, val: null };
    const val = st.reps ? Math.max(...ss.flatMap((s) => s.sets.map((x) => x.r))) : Math.max(...ss.map((s) => s.best));
    const ratio = st.reps ? val : val / bw;
    let li = -1; st.lv.forEach((t, i) => { if (ratio >= t) li = i; });
    const next = st.lv[li + 1], prev = li >= 0 ? st.lv[li] : 0;
    const pct = next ? Math.max(0, Math.min(1, (ratio - prev) / (next - prev))) : 1;
    const nextTxt = next ? (st.reps ? `${next} reps` : `${r5(next * bw)} lb`) : null;
    return { ...st, val, ratio, level: li >= 0 ? LEVELS[li] : "Starting out", next: li + 1 < LEVELS.length ? LEVELS[li + 1] : null, nextTxt, pct };
  });
}

/* ================= Schedule & reminders ================= */
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const BYDAY = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
const NUDGES = ["It's time to WRK", "Let's put in WRK", "Time to WRK out", "WRK o'clock. Let's go.", "Your WRK is waiting", "No excuses. Time to WRK.", "Be water. Then go put in WRK."];
const dowIdx = (d) => (new Date(d).getDay() + 6) % 7; // Mon = 0
const fmtTime = (t) => { const [h, m] = t.split(":").map(Number); const d = new Date(); d.setHours(h, m, 0, 0); return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); };
function nextSession(from = new Date()) {
  const [h, m] = S.schedule.time.split(":").map(Number);
  for (let i = 0; i < 8; i++) {
    const d = new Date(from); d.setDate(d.getDate() + i); d.setHours(h, m, 0, 0);
    if (S.schedule.days.includes(dowIdx(d)) && (i > 0 || d > from)) return d;
  }
  return null;
}
function buildICS() {
  const sc = S.schedule, [h, m] = sc.time.split(":").map(Number), pad = (n) => String(n).padStart(2, "0");
  const icsText = (t) => t.replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const now = new Date(), stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const url = location.origin + location.pathname;
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//WRK//Workout reminders//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:WRK"];
  [...sc.days].sort().forEach((dw, k) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); while (dowIdx(d) !== dw) d.setDate(d.getDate() + 1);
    const msg = NUDGES[k % NUDGES.length];
    L.push("BEGIN:VEVENT", `UID:wrk-${BYDAY[dw]}-${sc.time.replace(":", "")}@wrk`, `DTSTAMP:${stamp}`,
      `DTSTART:${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`, "DURATION:PT1H",
      `RRULE:FREQ=WEEKLY;BYDAY=${BYDAY[dw]}`, `SUMMARY:${icsText(msg)}`,
      `DESCRIPTION:${icsText("Open WRK and start today's workout.\n" + url)}`, `URL:${url}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsText(msg)}`, `TRIGGER:-PT${sc.lead}M`, "END:VALARM", "END:VEVENT");
  });
  L.push("END:VCALENDAR");
  return L.join("\r\n") + "\r\n";
}
function addToCalendar() {
  const blob = new Blob([buildICS()], { type: "text/calendar;charset=utf-8" }), url = URL.createObjectURL(blob);
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
    // iPhone: opening the .ics shows Apple's "Add All to Calendar" screen
    if (!window.open(url, "_blank")) location.href = url;
  } else {
    const a = document.createElement("a"); a.href = url; a.download = "WRK-reminders.ics"; a.click();
  }
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  S.schedule.calAdded = true; save();
}
function remindersSheet() {
  const sc = S.schedule;
  openSheet(`<h2>${ico("bell")} WRK reminders</h2>
    <div class="dim small" style="margin-bottom:12px">WRK adds a repeating event to your iPhone's Calendar for each workout day. You'll get an alert at ${sc.lead ? sc.lead + " min before " : ""}<b>${fmtTime(sc.time)}</b>, even when the app is closed and you have no signal.</div>
    <div class="list" style="margin-bottom:14px">${[...sc.days].sort().map((d, k) => `<div class="row"><span><b>${DOW[d]}</b> · ${fmtTime(sc.time)}</span><span class="small dim">${esc(NUDGES[k % NUDGES.length])}</span></div>`).join("")}</div>
    <button class="btn primary block" data-a="addCal">Add reminders to Calendar</button>
    <div class="small muted" style="margin-top:12px">On iPhone, tap <b>Add All</b> on the screen that opens. If nothing opens from the home-screen app, open WRK in Safari and tap this button there.<br><br>Changed your days or time? Delete the old WRK events in Calendar, then add them again.</div>`);
}

/* ================= Photos (IndexedDB) ================= */
const idb = (() => {
  let p;
  const open = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open("wrk", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("photos", { keyPath: "id" });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction("photos", mode); const req = fn(t.objectStore("photos")); t.oncomplete = () => res(req && req.result); t.onerror = () => rej(t.error); }); };
  return { all: () => tx("readonly", (s) => s.getAll()), put: (o) => tx("readwrite", (s) => s.put(o)), del: (id) => tx("readwrite", (s) => s.delete(id)), clear: () => tx("readwrite", (s) => s.clear()) };
})();
async function loadPhotos() {
  try {
    ui.photos.forEach((p) => URL.revokeObjectURL(p.url));
    const all = await idb.all();
    ui.photos = all.sort((a, b) => a.date.localeCompare(b.date)).map((p) => ({ ...p, url: URL.createObjectURL(p.blob) }));
  } catch (e) { ui.photos = []; }
  if (ui.tab === "body") render();
}
/* ================= Backups ================= */
const blobToData = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
const dataToBlob = async (d) => (await fetch(d)).blob();
const hasData = () => S.workouts.length + S.cardio.length + S.body.length > 0;
const daysSince = (iso) => (iso ? Math.floor((Date.now() - new Date(iso)) / DAY) : null);
// Anything logged since the last backup?
const entryCounts = () => ({ w: S.workouts.length, other: S.cardio.length + S.body.length });
function newSinceBackup() {
  const now = entryCounts(), was = S.backupCounts || { w: 0, other: 0 };
  return { w: Math.max(0, now.w - was.w), other: Math.max(0, now.other - was.other) };
}
// Show the nudge when it's been 7+ days (or never) and there's new stuff to protect.
function backupDue() {
  if (!hasData() || (S.backupSnooze && Date.now() < S.backupSnooze)) return false;
  const n = newSinceBackup(); if (!n.w && !n.other) return false;
  const since = daysSince(S.lastBackup);
  return since == null ? S.workouts.length >= 2 || n.other >= 3 : since >= 7;
}
function backupLabel() {
  const d = daysSince(S.lastBackup);
  return d == null ? "Never backed up" : d === 0 ? "Backed up today" : d === 1 ? "Backed up yesterday" : `Last backup ${d} days ago`;
}
function backupCard() {
  if (!backupDue()) return "";
  const n = newSinceBackup(), what = [n.w && `${n.w} workout${n.w > 1 ? "s" : ""}`, n.other && `${n.other} other entr${n.other > 1 ? "ies" : "y"}`].filter(Boolean).join(" and ");
  return `<div class="card backup-card"><div class="card-head" style="margin-bottom:6px"><h2>${ico("shout")} Back up your WRK</h2></div>
    <div class="small dim">${backupLabel()}. Not saved anywhere else yet: ${what}. If your phone is lost or WRK gets deleted, they're gone.</div>
    <div class="row-btns" style="margin-top:12px"><button class="btn sm" data-a="snoozeBackup">Later</button><button class="btn sm primary" style="flex:2" data-a="export">Back up now</button></div></div>`;
}
async function buildBackup() {
  let photos = [];
  try { photos = await Promise.all((await idb.all()).map(async (p) => ({ id: p.id, date: p.date, pose: p.pose, data: await blobToData(p.blob) }))); } catch (e) {}
  return { ...S, active: null, backupSnooze: 0, exportedAt: new Date().toISOString(), photos };
}
function markBackedUp() { S.lastBackup = new Date().toISOString(); S.backupCounts = entryCounts(); S.backupSnooze = 0; save(); render(); }

async function compress(file) {
  const url = URL.createObjectURL(file);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const sc = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
  return new Promise((res) => c.toBlob(res, "image/jpeg", 0.82));
}

/* ================= Charts ================= */
const charts = {};
function niceScale(min, max) {
  if (min === max) { min -= 1; max += 1; }
  const raw = (max - min) / 3, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  return [Math.floor(min / step) * step, Math.ceil(max / step) * step, step];
}
const W = 340, H = 170, PL = 38, PR = 12, PT = 14, PB = 24;
function axes(y0, y1, step, Y, fmt) {
  let g = "";
  for (let v = y0; v <= y1 + step / 1000; v += step) g += `<g class="grid"><line x1="${PL}" x2="${W - PR}" y1="${Y(v)}" y2="${Y(v)}"/></g><g class="axis"><text x="${PL - 6}" y="${Y(v) + 3}" text-anchor="end">${fmt(v)}</text></g>`;
  return g;
}
function lineChart(id, pts, fmtTip, fmtAxis = (v) => fmtN(v)) {
  if (pts.length < 2) return `<div class="chart-empty">${pts.length ? "Log one more to see a trend line." : "No data yet."}</div>`;
  const xs = pts.map((p) => p.t), ys = pts.map((p) => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x0 === x1) x1 = x0 + 1;
  const [y0, y1, step] = niceScale(Math.min(...ys), Math.max(...ys));
  const X = (t) => PL + ((t - x0) / (x1 - x0)) * (W - PL - PR);
  const Y = (v) => PT + (1 - (v - y0) / (y1 - y0)) * (H - PT - PB);
  const P = pts.map((p) => ({ x: X(p.t), y: Y(p.y), tip: fmtTip(p) }));
  charts[id] = P;
  const d = P.map((p, i) => (i ? "L" : "M") + p.x.toFixed(1) + "," + p.y.toFixed(1)).join("");
  const dots = P.length <= 40 ? P.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="4" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>`).join("") : "";
  return `<div class="chart" data-chart="${id}"><svg viewBox="0 0 ${W} ${H}">${axes(y0, y1, step, Y, fmtAxis)}
    <g class="axis"><text x="${PL}" y="${H - 6}">${fmtDate(x0, { month: "short", day: "numeric" })}</text><text x="${W - PR}" y="${H - 6}" text-anchor="end">${fmtDate(x1, { month: "short", day: "numeric" })}</text></g>
    <line class="cross" x1="0" x2="0" y1="${PT}" y2="${H - PB}" stroke="var(--ink-3)" stroke-dasharray="3 3" visibility="hidden"/>
    <path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${dots}
    <circle class="focus" r="6" fill="var(--accent)" stroke="var(--surface)" stroke-width="2" visibility="hidden"/>
    </svg><div class="tip hidden"></div></div>`;
}
function barChart(id, bars, fmtTip, fmtAxis = (v) => fmtN(v)) {
  if (!bars.some((b) => b.y > 0)) return `<div class="chart-empty">No data yet.</div>`;
  const [y0, y1, step] = niceScale(0, Math.max(...bars.map((b) => b.y)));
  const Y = (v) => PT + (1 - (v - y0) / (y1 - y0)) * (H - PT - PB);
  const slot = (W - PL - PR) / bars.length, bw = Math.min(28, slot * 0.62), base = Y(0);
  let marks = "", labels = ""; const P = [];
  bars.forEach((b, i) => {
    const x = PL + i * slot + (slot - bw) / 2, top = Y(b.y), h = base - top, r = Math.min(4, h, bw / 2);
    if (h > 0) marks += `<path d="M${x},${base}V${top + r}Q${x},${top} ${x + r},${top}H${x + bw - r}Q${x + bw},${top} ${x + bw},${top + r}V${base}Z" fill="${i === bars.length - 1 ? "var(--accent)" : "#8a7406"}"/>`;
    if (i % 2 === (bars.length - 1) % 2) labels += `<text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle">${esc(b.label)}</text>`;
    P.push({ x: x + bw / 2, y: top, tip: fmtTip(b) });
  });
  charts[id] = P;
  return `<div class="chart" data-chart="${id}"><svg viewBox="0 0 ${W} ${H}">${axes(y0, y1, step, Y, fmtAxis)}<g class="axis">${labels}</g>
    <line class="cross" x1="0" x2="0" y1="${PT}" y2="${H - PB}" stroke="var(--ink-3)" stroke-dasharray="3 3" visibility="hidden"/>${marks}
    <circle class="focus" r="0" visibility="hidden"/></svg><div class="tip hidden"></div></div>`;
}
function chartPointer(e) {
  const el = e.target.closest(".chart"); if (!el) return;
  const P = charts[el.dataset.chart]; if (!P) return;
  const sv = $("svg", el), rect = sv.getBoundingClientRect(), k = rect.width / W;
  const px = (e.clientX - rect.left) / k;
  let best = P[0]; for (const p of P) if (Math.abs(p.x - px) < Math.abs(best.x - px)) best = p;
  const tip = $(".tip", el); tip.textContent = best.tip; tip.classList.remove("hidden");
  tip.style.left = best.x * k + "px"; tip.style.top = best.y * k + "px";
  const cr = $(".cross", el); cr.setAttribute("x1", best.x); cr.setAttribute("x2", best.x); cr.setAttribute("visibility", "visible");
  const f = $(".focus", el); f.setAttribute("cx", best.x); f.setAttribute("cy", best.y); f.setAttribute("visibility", "visible");
}

/* ================= UI plumbing ================= */
const ico = (name, cls = "ico") => `<img class="${cls}" src="icons/ui/${name}.png" alt="">`;
let toastT;
function toast(msg, icon) {
  const t = $("#toast"); t.innerHTML = (icon ? ico(icon) + " " : "") + esc(msg); t.classList.remove("hidden");
  t.style.animation = "none"; t.offsetHeight; t.style.animation = "";
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.add("hidden"), 2600);
}
function openSheet(html) { $("#sheet").innerHTML = `<div class="sheet-wrap" data-a="sheetBg"><div class="sheet"><div class="grab"></div>${html}</div></div>`; }
function closeSheet() { $("#sheet").innerHTML = ""; }
const val = (id) => $("#" + id)?.value ?? "";
const num = (id) => { const v = parseFloat(val(id)); return isNaN(v) ? null : v; };

let audio;
function ensureAudio() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === "suspended") audio.resume(); } catch (e) {} }
function beep() {
  if (!audio) return;
  [0, 0.22, 0.44].forEach((t, i) => {
    const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = i === 2 ? 1320 : 880;
    g.gain.setValueAtTime(0.0001, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(0.3, audio.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t + 0.18);
    o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.2);
  });
  navigator.vibrate?.([200, 100, 200]);
}
let wakeLock;
async function keepAwake(on) {
  try {
    if (on && "wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => (wakeLock = null)); }
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) {}
}

/* ================= Views ================= */
const TITLES = { train: "Train", history: "History", progress: "Stats", body: "Body", skills: "Skills" };

function render() {
  $("#title").innerHTML = ui.tab === "train" ? `<img class="brand-img" src="icons/wrk-mark.png" alt="WRK">` : TITLES[ui.tab];
  $("#view").innerHTML = VIEWS[ui.tab]();
  document.querySelectorAll("nav.tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === ui.tab));
  renderActive();
}

function weekDots() {
  const ws = weekStart(new Date()), act = activityByDay(), today = ymd(new Date());
  return `<div class="week">${["M", "T", "W", "T", "F", "S", "S"].map((l, i) => {
    const d = new Date(ws); d.setDate(d.getDate() + i); const k = ymd(d), a = act.get(k);
    return `<div class="d"><div class="dot ${a === 2 ? "lift" : a === 1 ? "cardio" : S.schedule.days.includes(i) ? "plan" : ""} ${k === today ? "today" : ""}"></div>${l}</div>`;
  }).join("")}</div>`;
}

function scheduleCard() {
  const sc = S.schedule, now = new Date(), todayPlanned = sc.days.includes(dowIdx(now));
  const doneToday = S.workouts.some((w) => ymd(w.date) === ymd(now));
  const [h, m] = sc.time.split(":").map(Number), at = new Date(now); at.setHours(h, m, 0, 0);
  let line;
  if (todayPlanned && doneToday) line = `${ico("check")} Today's WRK is done. Recover well.`;
  else if (todayPlanned && now >= at) line = `<b style="color:var(--accent)">${esc(NUDGES[now.getDate() % NUDGES.length])}</b> You planned to train at ${fmtTime(sc.time)}.`;
  else if (todayPlanned) line = `Today is a WRK day. You're training at <b>${fmtTime(sc.time)}</b>.`;
  else { const n = nextSession(); line = `Rest day. Next WRK: <b>${n ? n.toLocaleDateString(undefined, { weekday: "long" }) + " at " + fmtTime(sc.time) : "-"}</b>.`; }
  return `<div class="card"><div class="card-head" style="margin-bottom:6px"><h2>Schedule</h2><span class="small muted">${[...sc.days].sort().map((d) => DOW[d]).join(" · ")}</span></div>
    <div class="dim">${line}</div>
    ${sc.calAdded ? `<div class="small muted" style="margin-top:8px">${ico("bell")} Reminders are in your Calendar. <button class="small" style="color:var(--accent);font-weight:700" data-a="remind">Re-add</button></div>`
      : `<button class="btn sm primary block" style="margin-top:12px" data-a="remind">${ico("bell")} Turn on workout reminders</button>`}</div>`;
}

function insightHTML(x) {
  return `<div class="insight ${x.tone}"><div class="ic">${ico(x.icon, "ico-lg")}</div><div><div class="it">${esc(x.title)}</div><div class="small dim">${esc(x.text)}</div></div></div>`;
}
function coachCard() {
  const ins = coachInsights().slice(0, 2);
  return `<div class="card coach"><div class="card-head" style="margin-bottom:2px"><h2>${ico("brain")} WRK Coach</h2><button class="small" style="color:var(--accent);font-weight:700" data-a="tab" data-tab="progress">All notes ›</button></div>
    ${ins.map(insightHTML).join("")}</div>`;
}
function scoreRing(v) {
  const r = 42, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 100 100" width="104" height="104" style="flex:none"><circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="9"/>
    <circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(c * v) / 100} ${c}" transform="rotate(-90 50 50)"/>
    <text x="50" y="57" text-anchor="middle" font-size="26" font-weight="800" fill="var(--ink)">${v}</text></svg>`;
}

const VIEWS = {
  train() {
    const prog = program(), key = nextDayKey(), day = DAYS[key], idx = prog.rotation.indexOf(key);
    const thisWeek = weekCounts().get(weekStart(new Date()).getTime()) || 0, streak = weekStreak();
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
    let hero;
    if (S.active) {
      hero = `<div class="card hero"><div class="eyebrow">In progress</div><div class="title">${esc(S.active.title)}</div>
        <div class="dim"><span class="clock num">${clock(Date.now() - S.active.startedAt)}</span> · ${S.active.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0)} sets done</div>
        <div class="row-btns" style="margin-top:14px"><button class="btn danger" data-a="cancelAsk">Cancel</button><button class="btn primary" style="flex:2" data-a="openWk">Resume workout</button></div></div>`;
    } else {
      const items = resolveItems(day.items).filter((x) => x.id);
      hero = `<div class="card hero"><div class="eyebrow">Recommended next · Day ${idx + 1} of ${prog.rotation.length}</div>
        <div class="title">${esc(day.name)}</div><div class="dim">${esc(day.focus)}</div>
        <div class="list" style="margin-top:10px">${items.slice(0, 3).map((x) => {
          const ex = getEx(x.id);
          return `<div class="row"><span>${esc(ex.name)}${x.orig ? `<br><span class="small muted">instead of ${esc(getEx(x.orig).name)}</span>` : ""}</span><span class="muted num small">${x.sets} × ${x.lo}–${x.hi}${ex.kind === "time" ? "s" : ""}</span></div>`;
        }).join("")}</div>
        <button class="small" style="color:var(--accent);font-weight:700;margin:8px 0 14px" data-a="showRoutine" data-id="${key}">${items.length > 3 ? `+ ${items.length - 3} more exercises · ` : ""}See full workout ›</button>
        <button class="btn primary block" data-a="start" data-r="${key}">Start workout</button></div>`;
    }
    const recCard = (r) => `<button class="card" style="text-align:left;width:100%" data-a="showRoutine" data-id="${r.id}">
        <div class="card-head" style="margin-bottom:4px"><h3>${esc(r.name)}</h3><span class="small muted num">~${r.mins} min</span></div>
        <span class="pill">${esc(r.tag)}</span><div class="small dim" style="margin-top:8px">${esc(r.why)}</div></button>`;
    return `
      ${ios && !standalone ? `<div class="card small"><b>Install WRK:</b> tap the Share button in Safari, then <b>Add to Home Screen</b>. It'll open full-screen like a normal app.</div>` : ""}
      ${hero}
      ${S.active ? "" : backupCard()}
      ${scheduleCard()}
      <div class="card"><div class="card-head"><h2>This week</h2><span class="pill ${thisWeek >= S.days ? "accent" : ""} num">${thisWeek} / ${S.days} lifts</span></div>
        ${weekDots()}
        <div class="small muted" style="margin-top:10px">${streak ? `${ico("bolt")} ${streak}-week streak of hitting your goal.` : `Hit ${S.days} lifts this week to start a streak.`} Dashed = planned · outlined = cardio.</div></div>
      ${coachCard()}
      <div class="card"><div class="card-head" style="margin-bottom:10px"><h2>More ways to train</h2></div>
        ${S.active ? "" : `<button class="btn block" style="justify-content:space-between;margin-bottom:8px" data-a="coachPick"><span>${ico("bolt")} Coach's Pick</span><span class="small muted">built from your week ›</span></button>
        <button class="btn block" style="justify-content:space-between;margin-bottom:8px" data-a="start"><span>Empty workout</span><span class="small muted">pick as you go ›</span></button>`}
        <button class="btn block" style="justify-content:space-between" data-a="cardioSheet"><span>+ Log cardio</span><span class="small muted">runs, rope, bike ›</span></button></div>

      <div class="card-head" style="margin:8px 2px 0"><h2>Your program</h2><span class="small muted">${esc(prog.name)}</span></div>
      <div class="card" style="padding:4px 16px"><div class="list">${prog.rotation.map((k, i) => `<button class="row" style="width:100%;text-align:left" data-a="showRoutine" data-id="${k}">
        <div><div style="font-weight:700">Day ${i + 1}: ${esc(DAYS[k].name)}</div><div class="small muted">${esc(DAYS[k].focus)}</div></div>${k === key ? '<span class="pill accent">Next</span>' : '<span class="muted">›</span>'}</button>`).join("")}</div></div>

      <div class="card-head" style="margin:8px 2px 0"><h2>My routines</h2><button class="btn sm primary" data-a="newRoutine">+ New</button></div>
      ${S.routines.length ? `<div class="card" style="padding:4px 16px"><div class="list">${S.routines.map((r) => `<button class="row" style="width:100%;text-align:left" data-a="showRoutine" data-id="${r.id}">
        <div><div style="font-weight:700">${esc(r.name)}</div><div class="small muted">${r.items.length} exercises · ${esc(r.items.slice(0, 3).map(([id]) => getEx(id).name).join(", "))}${r.items.length > 3 ? "…" : ""}</div></div><span class="muted">›</span></button>`).join("")}</div></div>`
        : `<div class="card small dim">Build your own workouts, or copy one of the recommended ones below and make it yours.</div>`}

      <div class="card-head" style="margin:8px 2px 0"><h2>Recommended for ${myLook() ? `the ${esc(myLook().name.toLowerCase())} look` : "your physique"}</h2>${myLook() ? "" : `<button class="small" style="color:var(--accent);font-weight:700" data-a="lookSheet">Pick a look ›</button>`}</div>
      ${recsForLook().map(recCard).join("")}
      <div class="muted small" style="text-align:center;padding:6px 0">“${esc(QUOTES[new Date().getDate() % QUOTES.length])}”</div>`;
  },

  history() {
    const items = [
      ...S.workouts.map((w) => ({ t: w.date, html: `<button class="row" style="width:100%;text-align:left" data-a="showWk" data-id="${w.id}"><div><div style="font-weight:700">${esc(w.title)}</div><div class="small muted">${fmtDate(w.date)} · ${fmtDur(w.dur)} · ${w.exercises.reduce((n, e) => n + e.sets.length, 0)} sets</div></div><div class="small dim num">${fmtN(volumeOf(w))} lb</div></button>` })),
      ...S.cardio.map((c) => ({ t: c.date, html: `<button class="row" style="width:100%;text-align:left" data-a="showCardio" data-id="${c.id}"><div><div style="font-weight:700">${esc(c.type)} <span class="pill">cardio</span></div><div class="small muted">${fmtDate(c.date)}${c.min ? ` · ${c.min} min` : ""}${c.dist ? ` · ${c.dist} mi` : ""}${c.rounds ? ` · ${c.rounds} rounds` : ""}</div></div><div class="small dim">${c.rpe ? "RPE " + c.rpe : ""}</div></button>` })),
    ].sort((a, b) => b.t.localeCompare(a.t));
    if (!items.length) return `<div class="empty">No workouts yet.<br>Your first one is waiting on the Train tab.</div>`;
    const groups = {};
    for (const it of items) { const k = fmtDate(it.t, { month: "long", year: "numeric" }); (groups[k] = groups[k] || []).push(it.html); }
    return Object.entries(groups).map(([k, v]) => `<div class="card"><div class="eyebrow" style="margin-bottom:4px">${k}</div><div class="list">${v.join("")}</div></div>`).join("");
  },

  progress() {
    const total = S.workouts.length, now = new Date();
    const month = S.workouts.filter((w) => { const d = new Date(w.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length;
    // heatmap: 16 weeks
    const act = activityByDay(), start = weekStart(now); start.setDate(start.getDate() - 15 * 7);
    let cells = ""; const today = dayStart(now).getTime();
    for (let i = 0; i < 16 * 7; i++) { const d = new Date(start); d.setDate(d.getDate() + i); const a = act.get(ymd(d)); cells += `<i class="${d.getTime() > today ? "fut" : a === 2 ? "l2" : a === 1 ? "l1" : ""}"></i>`; }
    // lifts
    const used = [...new Set(S.workouts.flatMap((w) => w.exercises.map((e) => e.id)))];
    const order = ["squat", "bench", "deadlift", "ohp", "pullup", "row", "dips"];
    used.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
    if (!ui.lift || !used.includes(ui.lift)) ui.lift = used[0] || null;
    let liftChart = `<div class="chart-empty">Finish a workout to see your lifts here.</div>`;
    if (ui.lift) {
      const ex = getEx(ui.lift);
      const pts = S.workouts.filter((w) => w.exercises.some((e) => e.id === ui.lift)).map((w) => {
        const e = w.exercises.find((x) => x.id === ui.lift);
        return { t: new Date(w.date).getTime(), y: Math.max(...e.sets.map((s) => setScore(ex.kind, s))) };
      });
      const unit = ex.kind === "weight" ? " lb est. 1RM" : ex.kind === "time" ? "s best hold" : " best reps";
      liftChart = lineChart("lift", pts, (p) => `${fmtN(p.y)}${unit} · ${fmtDate(p.t, { month: "short", day: "numeric" })}`);
    }
    // PRs
    const prs = used.map((id) => {
      const ex = getEx(id); let best = null;
      for (const w of S.workouts) for (const e of w.exercises) if (e.id === id) for (const s of e.sets) if (!best || setScore(ex.kind, s) > setScore(ex.kind, best)) best = s;
      const txt = ex.kind === "weight" ? `${best.w} × ${best.r}` : ex.kind === "time" ? `${best.r}s` : `${best.r} reps${best.w ? ` +${best.w}` : ""}`;
      const sub = ex.kind === "weight" ? `~${fmtN(e1rm(best.w, best.r))} lb 1RM` : "";
      return `<div class="row"><span>${esc(ex.name)}</span><span class="num" style="text-align:right"><b>${txt}</b><br><span class="small muted">${sub}</span></span></div>`;
    }).slice(0, 12);
    // weekly volume
    const bars = []; const ws = weekStart(now);
    for (let i = 7; i >= 0; i--) {
      const a = new Date(ws); a.setDate(a.getDate() - i * 7); const b = new Date(a); b.setDate(b.getDate() + 7);
      const v = S.workouts.filter((w) => { const d = new Date(w.date); return d >= a && d < b; }).reduce((n, w) => n + volumeOf(w), 0);
      bars.push({ label: fmtDate(a, { month: "numeric", day: "numeric" }), y: v, a });
    }
    return `
      ${(() => {
        const sc = wrkScore();
        if (!sc) return `<div class="card"><div class="eyebrow">WRK Score</div><div class="dim" style="margin-top:6px">Finish your first workout to get your score. It grades your consistency, strength progress, muscle balance and effort.</div></div>`;
        return `<div class="card"><div class="eyebrow">WRK Score · last 4 weeks</div>
          <div style="display:flex;align-items:center;gap:16px;margin:8px 0 6px">${scoreRing(sc.score)}<div><div style="font-size:34px;font-weight:900;color:var(--accent);line-height:1">${sc.grade[0]}</div><div class="dim">${sc.grade[1]}</div></div></div>
          ${sc.parts.map((p) => `<div style="margin-top:10px"><div style="display:flex;justify-content:space-between" class="small"><b>${p.k}</b><span class="muted num">${Math.round(p.v * p.w)}/${p.w}</span></div>
            <div class="bar" style="margin:4px 0 2px"><i style="width:${p.v * 100}%"></i></div><div class="small muted">${esc(p.note)}</div></div>`).join("")}</div>`;
      })()}
      <div class="card coach"><div class="card-head" style="margin-bottom:2px"><h2>${ico("brain")} Coach notes</h2></div>
        ${coachInsights().map(insightHTML).join("") || `<div class="small muted">Nothing to flag. Keep putting in WRK.</div>`}
        <button class="btn block" style="margin-top:10px" data-a="coachPick">${ico("bolt")} Coach's Pick for today</button></div>
      ${!bodyWeightNow() ? `<div class="card"><div class="card-head"><h2>Strength level</h2></div><div class="small dim">Log your body weight on the Body tab to see how your lifts stack up for your size.</div></div>` : `<div class="card"><div class="card-head"><h2>Strength level</h2><span class="small muted">at ${bodyWeightNow()} lb</span></div>
        <div class="list">${strengthLevels().map((x) => x.val == null
          ? `<div class="row"><span>${x.name}</span><span class="small muted">not logged yet</span></div>`
          : `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div style="display:flex;justify-content:space-between;align-items:baseline"><span>${x.name}</span><span><b>${x.level}</b> <span class="small muted num">${x.reps ? x.val + " reps" : "~" + fmtN(x.val) + " lb · " + x.ratio.toFixed(2) + "× BW"}</span></span></div>
            <div class="bar" style="margin:6px 0 3px"><i style="width:${x.pct * 100}%"></i></div>
            <div class="small muted">${x.next ? `${x.next} at ${x.nextTxt}${x.reps ? "" : " (est. max)"}` : "Top level. Legendary."}</div></div>`).join("")}</div>
        <div class="small muted" style="margin-top:8px">Rough standards for your body weight. Lifts use your estimated 1-rep max.</div></div>`}
      <div class="card"><div class="card-head"><h2>Muscle balance</h2><span class="small muted">sets this week</span></div>
        ${(() => { const st = setsByGroup(7); return MUSCLES.map((g) => { const t = SET_TARGET[g], v = st[g], max = t * 1.5;
          return `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between" class="small"><span>${g}</span><span class="num ${v >= t ? "" : "muted"}">${v} / ${t}${v >= t ? " " + ico("check") : ""}</span></div>
            <div class="bal"><i style="width:${Math.min(1, v / max) * 100}%"></i><b style="left:${(t / max) * 100}%"></b></div></div>`; }).join(""); })()}
        <div class="small muted" style="margin-top:8px">The line marks the weekly target for a lean V-taper. Shoulders and back are weighted highest.</div></div>
      <div class="grid3"><div class="stat"><div class="v num">${total}</div><div class="l">Workouts</div></div>
        <div class="stat"><div class="v num">${weekStreak()}</div><div class="l">Week streak</div></div>
        <div class="stat"><div class="v num">${month}</div><div class="l">This month</div></div></div>
      <div class="card"><div class="card-head"><h2>Consistency</h2><span class="small muted">last 16 weeks</span></div><div class="heat">${cells}</div>
        <div class="small muted" style="margin-top:8px">Bright = lifted · dim = cardio only</div></div>
      <div class="card"><div class="card-head"><h2>Strength</h2></div>
        ${used.length ? `<select id="liftPick" style="margin-bottom:10px">${used.map((id) => `<option value="${id}" ${id === ui.lift ? "selected" : ""}>${esc(getEx(id).name)}</option>`).join("")}</select>` : ""}
        ${liftChart}</div>
      <div class="card"><div class="card-head"><h2>Weekly volume</h2><span class="small muted">lb lifted</span></div>
        ${barChart("vol", bars, (b) => `${fmtN(b.y)} lb · week of ${fmtDate(b.a, { month: "short", day: "numeric" })}`, (v) => (v >= 1000 ? v / 1000 + "k" : v))}</div>
      <div class="card"><div class="card-head"><h2>Personal records</h2></div><div class="list">${prs.join("") || `<div class="muted small">No PRs yet. They'll show up here.</div>`}</div></div>`;
  },

  body() {
    const B = [...S.body].sort((a, b) => a.date.localeCompare(b.date));
    const ws = B.filter((b) => b.weight), wa = B.filter((b) => b.waist);
    const cur = ws.at(-1)?.weight ?? S.profile.weight ?? null, first = ws[0]?.weight ?? cur, waist = wa.at(-1)?.waist;
    const lk = myLook(), pr = lk ? lk.protein : [0.8, 1.0];
    const h = S.profile.heightIn, target = h && (!lk || lk.waist) ? Math.round(h * (lk ? lk.waist : 0.45) * 2) / 2 : null, ratio = waist && h ? waist / h : null;
    const protein = cur ? [Math.round(cur * pr[0]), Math.round(cur * pr[1])] : null;
    const diff = cur ? cur - first : 0;
    const metric = ui.bodyMetric;
    const pts = (metric === "weight" ? ws : wa).map((b) => ({ t: new Date(b.date).getTime(), y: b[metric] }));
    const unit = metric === "weight" ? "lb" : "in";
    const groups = {};
    for (const p of ui.photos) (groups[p.date.slice(0, 10)] = groups[p.date.slice(0, 10)] || []).push(p);
    return `
      <div class="grid2"><div class="stat"><div class="v num">${cur ?? "—"} <span class="small muted">lb</span></div><div class="l">Body weight ${ws.length > 1 ? `· ${diff >= 0 ? "+" : ""}${diff.toFixed(1)} since start` : ""}</div></div>
        <div class="stat"><div class="v num">${waist ?? "—"} <span class="small muted">in</span></div><div class="l">Waist ${ratio ? `· ${ratio.toFixed(2)} of height` : ""}</div></div></div>
      <button class="btn primary block" data-a="bodySheet">+ Log weigh-in</button>
      <div class="card"><div class="card-head"><h2>Trend</h2></div>
        <div class="seg" style="margin-bottom:12px"><button class="${metric === "weight" ? "on" : ""}" data-a="bodyMetric" data-m="weight">Weight</button><button class="${metric === "waist" ? "on" : ""}" data-a="bodyMetric" data-m="waist">Waist</button></div>
        ${lineChart("body", pts, (p) => `${p.y} ${unit} · ${fmtDate(p.t, { month: "short", day: "numeric" })}`, (v) => +v.toFixed(1))}</div>
      <div class="card"><div class="card-head" style="margin-bottom:4px"><div class="eyebrow">Your targets</div><button class="pill ${lk ? "accent" : ""}" style="padding:5px 11px" data-a="lookSheet">${lk ? `Goal: ${lk.name} ›` : "Choose your goal look ›"}</button></div>
        <div class="list" style="margin-top:6px">
          ${lk ? `<div class="row"><span>Weight change</span><b class="num">${fmtRate(lk.rate)}</b></div>` : ""}
          <div class="row"><span>Waist</span><b class="num">${lk && !lk.waist ? "No target" : target ? `≤ ${target}"` : "Add height in Settings"}</b></div>
          <div class="row"><span>Protein per day</span><b class="num">${protein ? `${protein[0]}–${protein[1]} g` : "Log your weight"}</b></div>
          <div class="row"><span>Weigh-ins</span><b>Same time, 2–3×/week</b></div></div>
        <div class="small dim" style="margin-top:8px">${lk ? `<b>${lk.name}:</b> ${lk.plan}` : !(cur && h) ? `Add your height in Settings and log your weight, and I'll tailor these targets to your body.`
          : (703 * cur) / (h * h) < 24 ? `At ${cur} lb and ${Math.floor(h / 12)}'${h % 12}" you're already fairly lean. The play is a slow <b>recomp</b>: keep weight within a few pounds while your lifts go up and your waist stays the same or shrinks. More muscle, same frame, sharper definition. Pick a goal look to get a plan built for it.`
          : `At ${cur} lb and ${Math.floor(h / 12)}'${h % 12}", the play is a slow <b>cut</b>: lose about 0.5–1 lb a week with high protein while your lifts hold or climb. Your waist coming down is the number that matters.`}</div></div>
      <div class="card"><div class="card-head"><h2>Progress photos</h2><button class="btn sm primary" data-a="photoSheet">+ Add</button></div>
        ${ui.photos.length >= 2 ? `<button class="btn sm block" style="margin-bottom:10px" data-a="compare">Compare first vs. latest</button>` : ""}
        ${ui.photos.length ? Object.entries(groups).reverse().map(([d, ps]) => `<div class="small muted" style="margin:6px 0">${fmtDate(d + "T12:00:00")}</div><div class="photos">${ps.map((p) => `<button class="ph" data-a="viewPhoto" data-id="${p.id}"><img src="${p.url}" alt=""><span>${esc(p.pose)}</span></button>`).join("")}</div>`).join("") : `<div class="small muted">Take front, side and back shots every 2–4 weeks in the same light. Photos stay on your phone only.</div>`}
</div>
      ${B.length ? `<div class="card"><div class="card-head"><h2>Log</h2></div><div class="list">${B.slice().reverse().slice(0, 30).map((b) => `<button class="row" style="width:100%;text-align:left" data-a="delBody" data-id="${b.id}"><span>${fmtDate(b.date)}</span><span class="num dim">${b.weight ? b.weight + " lb" : ""}${b.weight && b.waist ? " · " : ""}${b.waist ? b.waist + '"' : ""}</span></button>`).join("")}</div></div>` : ""}`;
  },

  skills() {
    return `<div class="small dim" style="padding:0 2px">Bodyweight control is what made Bruce Lee's physique look the way it did. Tap the highest step you can do right now. Work on the next one (outlined) at the end of your sessions.</div>` +
      SKILLS.map((sk) => {
        const lv = S.skills[sk.id] || 0;
        return `<div class="card"><div class="card-head"><h2>${esc(sk.name)}</h2><span class="pill ${lv === sk.rungs.length ? "accent" : ""} num">${lv} / ${sk.rungs.length}</span></div>
          <div class="bar"><i style="width:${(lv / sk.rungs.length) * 100}%"></i></div>
          <div class="ladder">${sk.rungs.map((r, i) => `<button class="rung ${i < lv ? "done" : ""} ${i === lv ? "next" : ""}" data-a="rung" data-s="${sk.id}" data-i="${i}"><span class="b">${i < lv ? I.check.replace("<svg", '<svg width="12" height="12"') : ""}</span>${esc(r)}</button>`).join("")}</div></div>`;
      }).join("");
  },
};

/* ================= Active workout ================= */
function renderActive() {
  const o = $("#overlay");
  if (!S.active || !ui.wkOpen) { o.classList.add("hidden"); o.innerHTML = ""; return; }
  const scroll = o.scrollTop; const a = S.active;
  o.classList.remove("hidden");
  o.innerHTML = `
    <div class="wk-head"><button class="icon-btn" data-a="minWk" aria-label="Minimize">${I.down}</button>
      <div style="flex:1;min-width:0"><div class="t">${esc(a.title)}</div><div class="clock num">${clock(Date.now() - a.startedAt)}</div></div>
      <button class="btn sm danger" data-a="cancelAsk">Cancel</button><button class="btn primary sm" data-a="finishAsk">Finish</button></div>
    <main style="padding-top:14px;padding-bottom:${ui.rest ? 90 : 24}px">
      ${a.exercises.map((e, i) => exCard(e, i)).join("")}
      <button class="btn block" data-a="addExSheet">+ Add exercise</button>
      ${a.finisher ? `<div class="card small"><div class="eyebrow">Finisher</div><div style="margin:4px 0 10px">${esc(a.finisher)}</div><button class="btn sm" data-a="cardioSheet" data-pre="finisher">Log it as cardio</button></div>` : ""}
      <button class="btn danger block" data-a="cancelAsk">Cancel workout</button>
    </main>`;
  o.scrollTop = scroll;
}
// The coach's suggestion, with the lifter's Go/Keep choice applied.
function pickSug(e) {
  const sug = suggest(e.id, e.lo, e.hi);
  if (sug.go != null && e.pick != null) sug.w = e.pick === sug.keep && getEx(e.id).kind === "bw" && !sug.keep ? "" : String(e.pick);
  return sug;
}
function coachNote(e, i, sug) {
  const icon = sug.up ? "up" : sug.down ? "down" : "brain";
  if (sug.go == null) return `<div class="ex-tip">${ico(icon)} ${esc(sug.note)}</div>`;
  const bw = getEx(e.id).kind === "bw", lbl = (v) => (bw ? (v ? `+${v} lb` : "bodyweight") : `${v} lb`);
  const chosen = e.pick ?? sug.go;
  return `<div class="ex-tip coach-tip">${ico(icon)} ${esc(sug.note)}
    <div class="pick"><button class="pill ${chosen === sug.go ? "accent" : ""}" data-a="pickW" data-i="${i}" data-v="${sug.go}">${sug.up ? "Go up" : "Drop"} to ${lbl(sug.go)}</button><button class="pill ${chosen === sug.keep ? "accent" : ""}" data-a="pickW" data-i="${i}" data-v="${sug.keep}">Keep ${lbl(sug.keep)}</button></div></div>`;
}
function exCard(e, i) {
  const ex = getEx(e.id), sug = pickSug(e), last = lastFor(e.id);
  const kind = ex.kind;
  const lastTxt = last ? last.sets.map((s) => (kind === "weight" ? `${s.w}×${s.r}` : kind === "time" ? `${s.r}s` : `${s.w ? "+" + s.w + "×" : ""}${s.r}`)).join(", ") : null;
  const wHead = kind === "weight" ? "lb" : kind === "bw" ? "+lb" : "", rHead = kind === "time" ? "sec" : "reps";
  return `<div class="ex">
    <div class="ex-top"><div><div class="ex-name">${esc(ex.name)}</div>
      <div class="ex-meta">${e.sets.length} × ${e.lo}–${e.hi}${kind === "time" ? "s" : ""} · ${esc(ex.muscle)}${lastTxt ? ` · Last: ${lastTxt}` : ""}</div></div>
      <button class="icon-btn" data-a="exMenu" data-i="${i}" aria-label="Exercise options">${I.dots}</button></div>
    ${coachNote(e, i, sug)}
    <div class="sets">
      <div class="set hdr"><span style="text-align:center">Set</span>${kind === "time" ? `<span style="grid-column:span 2;text-align:center">${rHead}</span>` : `<span style="text-align:center">${wHead}</span><span style="text-align:center">${rHead}</span>`}<span></span></div>
      ${e.sets.map((s, j) => {
        const prevR = last?.sets[j]?.r;
        const rPh = prevR ?? `${e.lo}–${e.hi}`;
        const wInput = kind === "time" ? "" : `<input class="num" inputmode="decimal" data-ex="${i}" data-set="${j}" data-f="w" value="${esc(s.w)}" placeholder="${esc(sug.w === "" ? (kind === "bw" ? "0" : "") : sug.w)}">`;
        return `<div class="set ${s.done ? "done" : ""}"><span class="n">${s.pr ? ico("victory") : j + 1}</span>${wInput}
          <input class="num" inputmode="numeric" data-ex="${i}" data-set="${j}" data-f="r" value="${esc(s.r)}" placeholder="${esc(rPh)}" ${kind === "time" ? 'style="grid-column:span 2"' : ""}>
          <button class="chk" data-a="check" data-ex="${i}" data-set="${j}" aria-label="Complete set">${I.check}</button></div>`;
      }).join("")}
    </div>
    <div class="ex-actions"><button class="btn sm" data-a="addSet" data-i="${i}">+ Set</button>${e.sets.length > 1 ? `<button class="btn sm" data-a="rmSet" data-i="${i}">− Set</button>` : ""}<button class="btn sm" data-a="cue" data-i="${i}">Form tip</button></div>
  </div>`;
}
function startWorkout(rid) {
  if (S.active) { ui.wkOpen = true; closeSheet(); render(); return toast("Finish or cancel your current workout first"); }
  const r = rid ? findRoutine(rid) : null;
  const items = r ? resolveItems(r.items).filter((x) => x.id) : [];
  S.active = { id: uid(), startedAt: Date.now(), dayKey: r?.day ? rid : null, routineId: r && !r.day ? rid : null, title: r ? r.name : "Workout", finisher: r?.finisher || "",
    exercises: items.map((x) => mkEx(x.id, x.sets, x.lo, x.hi)) };
  save(); ui.wkOpen = true; closeSheet(); render(); keepAwake(true);
  $("#overlay").scrollTop = 0;
  if (!r) { ui.pickFor = "workout"; ui.swapIdx = null; openAddEx(); }
}
function endWorkout() { S.active = null; ui.rest = null; ui.wkOpen = false; save(); keepAwake(false); render(); renderRest(); }
function startRest(id) {
  const sec = HEAVY.has(id) ? S.rest.heavy : S.rest.light;
  ui.rest = { end: Date.now() + sec * 1000 }; renderRest();
}
function renderRest() {
  const r = $("#rest");
  if (!ui.rest || !S.active) { r.classList.add("hidden"); return; }
  r.classList.remove("hidden");
  r.innerHTML = `<div><div class="small" style="opacity:.7">REST</div><div class="time num" id="restT">${clock(ui.rest.end - Date.now())}</div></div>
    <div class="btns"><button data-a="restAdj" data-d="-15">−15</button><button data-a="restAdj" data-d="15">+15</button><button data-a="restSkip">Skip</button></div>`;
}
function openAddEx() {
  const title = ui.pickFor === "routine" ? "Add to routine" : ui.swapIdx != null ? "Swap exercise" : "Add exercise";
  openSheet(`<h2>${title}</h2>
    <input id="exq" placeholder="Search exercises" autocomplete="off">
    <div style="display:flex;gap:6px;overflow-x:auto;margin:10px -2px 4px;padding:0 2px 4px">${Object.keys(GROUPS).map((g) => `<button class="pill ${ui.group === g ? "accent" : ""}" style="flex:none;padding:6px 12px" data-a="exGroup" data-g="${g}">${g}</button>`).join("")}</div>
    <div class="list search-results" id="exres">${exResults("")}</div>
    <div class="row-btns" style="margin-top:10px"><button class="btn sm" data-a="toggleAllEx">${ui.showAllEx ? "Only my gym's equipment" : "Show all exercises"}</button><button class="btn sm" data-a="newCustom">+ Custom</button></div>
    ${ui.pickFor === "routine" ? `<button class="btn block" style="margin-top:10px" data-a="backToEditor">Back to routine</button>` : ""}`);
}
function exResults(q) {
  q = q.trim().toLowerCase();
  const all = { ...EXERCISES, ...S.custom }, re = GROUPS[ui.group];
  const eqName = Object.fromEntries(EQUIPMENT);
  return Object.entries(all)
    .filter(([id, e]) => (!q || e.name.toLowerCase().includes(q) || (e.muscle || "").toLowerCase().includes(q)) && (!re || re.test(e.muscle || "")) && (ui.showAllEx || hasEq(id)))
    .sort((a, b) => a[1].name.localeCompare(b[1].name))
    .map(([id, e]) => {
      const ok = hasEq(id), need = (e.eq || []).filter((k) => !S.equipment.includes(k)).map((k) => eqName[k]).join(", ");
      return `<button class="row" style="width:100%;text-align:left;${ok ? "" : "opacity:.45"}" data-a="pickEx" data-id="${id}"><span>${esc(e.name)}${ok ? "" : `<br><span class="small muted">needs ${esc(need)}</span>`}</span><span class="small muted">${esc(e.muscle || "")}</span></button>`;
    }).join("") || `<div class="muted small" style="padding:10px 0">No match. Try "Show all exercises" or create a custom one.</div>`;
}

/* ---- Routine builder ---- */
function renderEditor() {
  const E = ui.edit;
  openSheet(`<h2>${E.id ? "Edit routine" : "New routine"}</h2>
    <div class="field"><label>Name</label><input id="rtName" value="${esc(E.name)}" placeholder="e.g. Monday Push"></div>
    ${E.items.length ? E.items.map(([id, sets, lo, hi], i) => { const ex = getEx(id); return `<div class="ex" style="background:var(--surface-2);margin-bottom:8px;padding:12px">
      <div class="ex-top"><div><b>${esc(ex.name)}</b>${hasEq(id) ? "" : `<div class="small muted">Not in your gym. Will be swapped when you start.</div>`}</div>
        <div style="display:flex;gap:4px;flex:none">${i > 0 ? `<button class="btn sm" data-a="edMove" data-i="${i}" data-d="-1">↑</button>` : ""}${i < E.items.length - 1 ? `<button class="btn sm" data-a="edMove" data-i="${i}" data-d="1">↓</button>` : ""}<button class="btn sm danger" data-a="edRemove" data-i="${i}">✕</button></div></div>
      <div class="grid3" style="margin-top:8px">
        <div class="field" style="margin:0"><label>Sets</label><input class="num" inputmode="numeric" data-ed="${i}" data-k="1" value="${sets}"></div>
        <div class="field" style="margin:0"><label>${ex.kind === "time" ? "Min sec" : "Min reps"}</label><input class="num" inputmode="numeric" data-ed="${i}" data-k="2" value="${lo}"></div>
        <div class="field" style="margin:0"><label>${ex.kind === "time" ? "Max sec" : "Max reps"}</label><input class="num" inputmode="numeric" data-ed="${i}" data-k="3" value="${hi}"></div></div></div>`; }).join("")
      : `<div class="small muted" style="margin-bottom:10px">No exercises yet.</div>`}
    <button class="btn block" data-a="edAdd">+ Add exercise</button>
    <div class="row-btns" style="margin-top:12px"><button class="btn" data-a="closeSheet">Cancel</button><button class="btn primary" data-a="saveRoutine">Save routine</button></div>`);
}
function finishWorkout() {
  const a = S.active;
  const exs = a.exercises.map((e) => ({ id: e.id, sets: e.sets.filter((s) => s.done).map((s) => ({ w: parseFloat(s.w) || 0, r: parseFloat(s.r) || 0, ...(s.pr ? { pr: true } : {}) })) })).filter((e) => e.sets.length);
  closeSheet();
  if (!exs.length) { endWorkout(); toast("No sets were checked off, so nothing was saved."); return; }
  ui.draft = { name: a.title === "Workout" ? "" : a.title, items: a.exercises.filter((e) => e.sets.some((s) => s.done)).map((e) => [e.id, e.sets.length, e.lo, e.hi]), finisher: a.finisher };
  const w = { id: a.id, date: new Date(a.startedAt).toISOString(), title: a.title, dayKey: a.dayKey, dur: Math.round((Date.now() - a.startedAt) / 1000), exercises: exs };
  S.workouts.push(w); S.workouts.sort((x, y) => x.date.localeCompare(y.date));
  if (a.dayKey) { const rot = program().rotation, i = rot.indexOf(a.dayKey); if (i >= 0) S.rot = (i + 1) % rot.length; }
  S.active = null; ui.rest = null; ui.wkOpen = false; save(); keepAwake(false); render(); renderRest();
  const prs = exs.flatMap((e) => e.sets.filter((s) => s.pr).map(() => getEx(e.id).name));
  const sets = exs.reduce((n, e) => n + e.sets.length, 0);
  openSheet(`<div style="text-align:center;padding:6px 0 4px"><div style="font-size:44px;font-weight:900;color:var(--accent);letter-spacing:-.04em">WRK put in.</div>
    <div class="dim">${esc(w.title)} · ${fmtDate(w.date)}</div></div>
    <div class="grid3" style="margin:16px 0"><div class="stat" style="background:var(--surface-2)"><div class="v num">${fmtDur(w.dur).replace(" min", "")}</div><div class="l">${w.dur < 3600 ? "minutes" : "time"}</div></div>
      <div class="stat" style="background:var(--surface-2)"><div class="v num">${sets}</div><div class="l">sets</div></div>
      <div class="stat" style="background:var(--surface-2)"><div class="v num">${(volumeOf(w) / 1000).toFixed(1)}k</div><div class="l">lb volume</div></div></div>
    ${prs.length ? `<div class="card" style="background:var(--surface-2);margin-bottom:14px"><b>${ico("victory")} ${prs.length} new PR${prs.length > 1 ? "s" : ""}</b><div class="small dim">${esc([...new Set(prs)].join(", "))}</div></div>` : ""}
    <div class="small muted" style="text-align:center;margin-bottom:14px">Weekly goal: ${weekCounts().get(weekStart(new Date()).getTime()) || 0} / ${S.days}</div>
    ${(!a.routineId || a.routineId === "coach") && !a.dayKey ? `<button class="btn block" style="margin-bottom:10px" data-a="saveAsRoutine">Save as a routine</button>` : ""}
    <button class="btn primary block" data-a="closeSheet">Done</button>`);
}

/* ================= Sheets ================= */
function cardioSheet(pre) {
  const t = pre ? (/rope/i.test(pre) ? "Jump rope" : /shadow/i.test(pre) ? "Shadowboxing" : /bag/i.test(pre) ? "Bag work" : /sprint/i.test(pre) ? "Sprints" : /bike/i.test(pre) ? "Bike" : /row/i.test(pre) ? "Rower" : "HIIT") : "Run";
  openSheet(`<h2>Log cardio</h2>
    <div class="field"><label>Type</label><select id="cType">${CARDIO_TYPES.map((c) => `<option ${c === t ? "selected" : ""}>${c}</option>`).join("")}</select></div>
    <div class="grid3"><div class="field"><label>Minutes</label><input id="cMin" inputmode="decimal"></div><div class="field"><label>Miles</label><input id="cDist" inputmode="decimal"></div><div class="field"><label>Rounds</label><input id="cRounds" inputmode="numeric"></div></div>
    <div class="field"><label>Effort: <span id="rpeV">7</span>/10</label><input id="cRpe" type="range" min="1" max="10" value="7" style="padding:0;background:none;border:0" oninput="document.getElementById('rpeV').textContent=this.value"></div>
    <div class="field"><label>Date</label><input id="cDate" type="date" value="${ymd(new Date())}"></div>
    <div class="field"><label>Notes</label><input id="cNotes" placeholder="${pre ? esc(pre) : "Optional"}"></div>
    <button class="btn primary block" data-a="saveCardio">Save</button>`);
}
function bodySheet() {
  const last = [...S.body].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  openSheet(`<h2>Log weigh-in</h2>
    <div class="grid2"><div class="field"><label>Weight (lb)</label><input id="bW" inputmode="decimal" placeholder="${last?.weight ?? S.profile.weight ?? ""}"></div>
    <div class="field"><label>Waist (in, at belly button)</label><input id="bWaist" inputmode="decimal" placeholder="${last?.waist ?? "e.g. 30"}"></div></div>
    <div class="field"><label>Date</label><input id="bDate" type="date" value="${ymd(new Date())}"></div>
    <button class="btn primary block" data-a="saveBody">Save</button>`);
}
function settingsSheet(first = false) {
  const p = S.profile;
  openSheet(`<h2>${first ? "Welcome to WRK" : "Settings"}</h2>
    ${first ? `<div class="dim small" style="margin-bottom:14px">A few quick things and you're in. You can change any of it later in Settings.</div>` : ""}
    <div class="eyebrow" style="margin-bottom:8px">${first ? "1 · " : ""}Workout days <span id="dayCount" style="text-transform:none;letter-spacing:0">(${S.schedule.days.length}/week)</span></div>
    <div class="seg" id="daysSeg" style="gap:3px">${DOW.map((d, i) => `<button class="${S.schedule.days.includes(i) ? "on" : ""}" style="font-size:13px" data-a="toggleDay" data-i="${i}">${d[0]}${d[1]}</button>`).join("")}</div>
    <div class="grid2" style="margin-top:12px"><div class="field"><label>About what time?</label><input id="sTime" type="time" value="${S.schedule.time}"></div>
      <div class="field"><label>Remind me</label><select id="sLead">${[[0, "At that time"], [15, "15 min before"], [30, "30 min before"], [60, "1 hour before"]].map(([v, l]) => `<option value="${v}" ${S.schedule.lead === v ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
    <div class="small dim" id="progNote" style="margin:0 0 16px"><b>${esc(program().name)}</b>: ${esc(program().note)}</div>
    ${first ? "" : `<button class="btn block" style="justify-content:space-between;margin-bottom:10px" data-a="remind"><span>${ico("bell")} Workout reminders</span><span class="muted small">${S.schedule.calAdded ? "On ›" : "Set up ›"}</span></button>`}
    ${first ? `<div class="eyebrow" style="margin-bottom:8px">2 · Where do you train?</div>
    <div id="gymPills" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">${Object.keys(GYM_PRESETS).map((g) => `<button class="pill ${[...GYM_PRESETS[g]].sort().join() === [...S.equipment].sort().join() ? "accent" : ""}" style="padding:6px 12px" data-a="gymPreset" data-p="${g}" data-first="1">${g}</button>`).join("")}</div>
    <div class="small muted" style="margin-bottom:16px">Workouts swap in exercises your gym can do. Fine-tune it later in Settings → My gym.</div>` : ""}
    ${first ? "" : `<button class="btn block" style="justify-content:space-between;margin-bottom:16px" data-a="gym"><span>${ico("thumbs2")} My gym equipment</span><span class="muted small">${S.equipment.length} of ${EQUIPMENT.length} ›</span></button>`}
    <div class="eyebrow" style="margin-bottom:${first ? 4 : 8}px">${first ? "3 · Your stats (optional)" : "You"}</div>
    ${first ? `<div class="small muted" style="margin-bottom:8px">Unlocks coaching for your body: starting weights, strength levels and lean targets.</div>` : ""}
    <div class="grid3"><div class="field"><label>Height ft</label><input id="sFt" inputmode="numeric" value="${p.heightIn ? Math.floor(p.heightIn / 12) : ""}"></div><div class="field"><label>in</label><input id="sIn" inputmode="numeric" value="${p.heightIn ? p.heightIn % 12 : ""}"></div><div class="field"><label>Age</label><input id="sAge" inputmode="numeric" value="${p.age ?? ""}"></div></div>
    <div class="field"><label>Body weight (lb)</label><input id="sW" inputmode="decimal" value="${p.weight ?? ""}"></div>
    <div class="eyebrow" style="margin:4px 0 4px">${first ? "4 · The look you're going for (optional)" : "Goal look"}</div>
    <div class="small muted" style="margin-bottom:8px">${first ? "Sets your weight targets, protein and recommended workouts. Not sure? Skip it and pick later in Settings or on the Body tab." : "Tap again to clear it."}</div>
    ${lookPicker()}
    ${first ? "" : `<div class="eyebrow" style="margin:6px 0 8px">Rest timer (seconds)</div>
    <div class="grid2"><div class="field"><label>Big lifts</label><input id="sRH" inputmode="numeric" value="${S.rest.heavy}"></div><div class="field"><label>Everything else</label><input id="sRL" inputmode="numeric" value="${S.rest.light}"></div></div>`}
    <button class="btn primary block" data-a="saveSettings" data-first="${first ? 1 : ""}">${first ? "Let's go" : "Save"}</button>
    ${first ? `<button class="btn sm block" style="margin-top:10px" data-a="import">New phone? Restore a backup</button>` : ""}
    ${first ? "" : `<div class="eyebrow" style="margin:22px 0 8px">Your data</div>
    <div class="small dim" style="margin-bottom:4px">${ico(S.lastBackup && daysSince(S.lastBackup) < 8 ? "check" : "shout")} <b>${backupLabel()}</b></div>
    <div class="small muted" style="margin-bottom:10px">Everything lives only on this phone. A backup is one file with your workouts, weigh-ins, skills, routines and photos. Tap <b>Save to Files</b> in the share menu and pick iCloud Drive so it's safe even if you lose your phone. WRK reminds you weekly.</div>
    <div class="row-btns"><button class="btn sm primary" data-a="export">Back up now</button><button class="btn sm" data-a="import">Restore backup</button></div>
    <button class="btn sm block" style="margin-top:10px" data-a="resetRot">Restart program at Day 1</button>
    <button class="btn sm danger block" style="margin-top:10px" data-a="wipe">Erase all data</button>
    <div class="small muted" style="text-align:center;margin-top:16px">WRK v1.0</div>`}`);
}

function readScheduleInputs() {
  if ($("#sTime")?.value) S.schedule.time = $("#sTime").value;
  if ($("#sLead")) S.schedule.lead = +$("#sLead").value;
  save();
}
function gymSheet() {
  const cur = [...S.equipment].sort().join();
  openSheet(`<h2>My gym</h2><div class="small dim" style="margin-bottom:12px">Tick what your gym has. Workouts automatically swap any exercise you can't do for the best alternative.</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">${Object.keys(GYM_PRESETS).map((p) => `<button class="pill ${[...GYM_PRESETS[p]].sort().join() === cur ? "accent" : ""}" style="padding:6px 12px" data-a="gymPreset" data-p="${p}">${p}</button>`).join("")}</div>
    ${EQUIPMENT.map(([k, label]) => { const on = S.equipment.includes(k); return `<button class="rung ${on ? "done" : ""}" style="margin-bottom:6px" data-a="toggleEq" data-k="${k}"><span class="b">${on ? I.check.replace("<svg", '<svg width="12" height="12"') : ""}</span>${label}</button>`; }).join("")}
    <button class="btn primary block" style="margin-top:10px" data-a="settings">Done</button>`);
}

/* ================= Actions ================= */
const A = {
  sheetBg: (b, e) => { if (e.target === b) closeSheet(); },
  closeSheet,
  tab: (b) => { ui.tab = b.dataset.tab; render(); scrollTo(0, 0); },
  settings: () => settingsSheet(),
  start: (b) => startWorkout(b.dataset.r),
  openWk: () => { ui.wkOpen = true; renderActive(); renderRest(); keepAwake(true); },
  minWk: () => { ui.wkOpen = false; render(); },
  pickLook: (b) => {
    S.profile.look = S.profile.look === b.dataset.id ? null : b.dataset.id; save(); render();
    b.parentElement.querySelectorAll(".look").forEach((x) => x.classList.toggle("on", x.dataset.id === S.profile.look));
    if (b.dataset.close && S.profile.look) { closeSheet(); toast(`Goal set: ${myLook().name}`, "check"); }
  },
  lookSheet: () => openSheet(`<h2>Your goal look</h2><div class="small dim" style="margin-bottom:12px">Pick the look you're going for. I'll set your weight targets, protein and recommended workouts around it. You can change it any time.</div>
    ${lookPicker().replaceAll('data-a="pickLook"', 'data-a="pickLook" data-close="1"')}
    ${S.profile.look ? `<button class="btn sm block" style="margin-top:10px" data-a="clearLook">Clear my goal</button>` : ""}`),
  clearLook: () => { S.profile.look = null; save(); closeSheet(); render(); toast("Goal cleared"); },
  pickW: (b) => {
    const e = S.active.exercises[+b.dataset.i], v = +b.dataset.v, prev = pickSug(e).w;
    e.pick = v;
    // Update sets you haven't done yet that still had the old suggestion typed in
    for (const st of e.sets) if (!st.done && st.w !== "" && String(st.w) === String(prev)) st.w = "";
    save(); renderActive();
  },
  check: (b) => {
    ensureAudio();
    const i = +b.dataset.ex, j = +b.dataset.set, e = S.active.exercises[i], s = e.sets[j], ex = getEx(e.id);
    if (s.done) { s.done = false; s.pr = false; save(); renderActive(); return; }
    const sug = pickSug(e), last = lastFor(e.id);
    if (s.w === "" && ex.kind === "weight" && sug.w !== "") s.w = String(sug.w);
    if (s.w === "" && ex.kind === "bw" && sug.w) s.w = String(sug.w);
    if (s.r === "") s.r = String(last?.sets[j]?.r ?? e.lo);
    if (ex.kind === "weight" && !(parseFloat(s.w) > 0)) { toast("Enter a weight first"); return; }
    if (!(parseFloat(s.r) > 0)) { toast("Enter reps first"); return; }
    s.done = true;
    const cur = { w: parseFloat(s.w) || 0, r: parseFloat(s.r) || 0 };
    const others = e.sets.filter((x, k) => k !== j && x.done).map((x) => ({ w: parseFloat(x.w) || 0, r: parseFloat(x.r) || 0 }));
    const prevBest = bestFor(e.id, others);
    s.pr = prevBest != null && lastFor(e.id) && setScore(ex.kind, cur) > prevBest;
    if (s.pr) toast(`New PR: ${ex.name}`, "victory");
    save(); startRest(e.id); renderActive();
  },
  addSet: (b) => { const e = S.active.exercises[+b.dataset.i]; const l = e.sets.at(-1); e.sets.push({ w: l?.w ?? "", r: "", done: false }); save(); renderActive(); },
  rmSet: (b) => { const e = S.active.exercises[+b.dataset.i]; if (e.sets.length > 1) e.sets.pop(); save(); renderActive(); },
  cue: (b) => { const ex = getEx(S.active.exercises[+b.dataset.i].id); toast(ex.cue || "Control the weight. Full range of motion."); },
  exMenu: (b) => {
    const i = +b.dataset.i, ex = getEx(S.active.exercises[i].id);
    openSheet(`<h2>${esc(ex.name)}</h2>${ex.cue ? `<div class="dim small" style="margin-bottom:12px">${esc(ex.cue)}</div>` : ""}
      <div class="list"><button class="row" data-a="swapEx" data-i="${i}">Swap for another exercise</button>
      ${i > 0 ? `<button class="row" data-a="moveEx" data-i="${i}" data-d="-1">Move up</button>` : ""}
      ${i < S.active.exercises.length - 1 ? `<button class="row" data-a="moveEx" data-i="${i}" data-d="1">Move down</button>` : ""}
      <button class="row" style="color:var(--bad)" data-a="rmEx" data-i="${i}">Remove exercise</button></div>`);
  },
  swapEx: (b) => { ui.swapIdx = +b.dataset.i; ui.pickFor = "workout"; openAddEx(); },
  moveEx: (b) => { const i = +b.dataset.i, d = +b.dataset.d, x = S.active.exercises; [x[i], x[i + d]] = [x[i + d], x[i]]; save(); closeSheet(); renderActive(); },
  rmEx: (b) => { S.active.exercises.splice(+b.dataset.i, 1); save(); closeSheet(); renderActive(); },
  addExSheet: () => { ui.swapIdx = null; ui.pickFor = "workout"; openAddEx(); },
  pickEx: (b) => {
    const id = b.dataset.id;
    if (ui.pickFor === "routine") { const [lo, hi] = defaultRange(getEx(id).kind); ui.edit.items.push([id, 3, lo, hi]); renderEditor(); return; }
    if (ui.swapIdx != null) { const old = S.active.exercises[ui.swapIdx]; const kindSame = getEx(old.id).kind === getEx(id).kind; S.active.exercises[ui.swapIdx] = kindSame ? mkEx(id, old.sets.length, old.lo, old.hi) : mkEx(id, old.sets.length); ui.swapIdx = null; }
    else S.active.exercises.push(mkEx(id, 3));
    save(); closeSheet(); renderActive();
  },
  newCustom: () => openSheet(`<h2>Custom exercise</h2>
    <div class="field"><label>Name</label><input id="cxName" placeholder="e.g. Landmine Press"></div>
    <div class="field"><label>Muscle</label><input id="cxMuscle" placeholder="e.g. Shoulders"></div>
    <div class="field"><label>Type</label><select id="cxKind"><option value="weight">Weight × reps</option><option value="bw">Bodyweight reps</option><option value="time">Timed hold</option></select></div>
    <button class="btn primary block" data-a="saveCustom">Add</button>`),
  saveCustom: () => {
    const name = val("cxName").trim(); if (!name) return toast("Give it a name");
    const id = "c_" + uid(); S.custom[id] = { name, muscle: val("cxMuscle").trim(), kind: val("cxKind"), inc: 5, start: 20 };
    save(); A.pickEx({ dataset: { id } });
  },
  finishAsk: () => {
    const a = S.active, done = a.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0), all = a.exercises.reduce((n, e) => n + e.sets.length, 0);
    openSheet(`<h2>Finish workout?</h2><div class="dim" style="margin-bottom:16px">${done} of ${all} sets checked off.${done < all ? " Unchecked sets won't be saved." : ""}</div>
      <button class="btn primary block" data-a="finish">Finish & save</button><button class="btn block" style="margin-top:10px" data-a="closeSheet">Keep going</button>`);
  },
  finish: finishWorkout,
  cancelAsk: () => openSheet(`<h2>Cancel workout?</h2><div class="dim" style="margin-bottom:16px">Nothing from this workout will be saved, and your program stays on the same day.</div>
    <button class="btn block" style="background:var(--bad);color:#fff" data-a="cancelWk">Yes, cancel workout</button><button class="btn block" style="margin-top:10px" data-a="closeSheet">Keep training</button>`),
  cancelWk: () => { closeSheet(); endWorkout(); toast("Workout cancelled"); },
  exGroup: (b) => { ui.group = b.dataset.g; document.querySelectorAll('[data-a="exGroup"]').forEach((x) => x.classList.toggle("accent", x === b)); $("#exres").innerHTML = exResults(val("exq")); },
  toggleAllEx: (b) => { ui.showAllEx = !ui.showAllEx; b.textContent = ui.showAllEx ? "Only my gym's equipment" : "Show all exercises"; $("#exres").innerHTML = exResults(val("exq")); },
  showRoutine: (b) => {
    const r = findRoutine(b.dataset.id), items = resolveItems(r.items), mine = S.routines.some((x) => x.id === r.id);
    openSheet(`<h2>${esc(r.name)}</h2>
      ${r.tag ? `<span class="pill">${esc(r.tag)}</span> <span class="small muted">~${r.mins} min</span>` : ""}
      <div class="small dim" style="margin:8px 0 4px">${esc(r.why || r.focus || "")}</div>
      <div class="list">${items.map((x) => x.id ? `<div class="row"><span>${esc(getEx(x.id).name)}${x.orig ? `<br><span class="small muted">swapped in for ${esc(getEx(x.orig).name)} (not in your gym)</span>` : ""}</span><span class="small muted num">${x.sets} × ${x.lo}–${x.hi}${getEx(x.id).kind === "time" ? "s" : ""}</span></div>`
        : `<div class="row"><span class="muted small">Skipped: ${esc(getEx(x.orig).name)}. Your gym has nothing that can replace it.</span></div>`).join("")}</div>
      ${r.finisher ? `<div class="small muted" style="margin:8px 0">Finisher: ${esc(r.finisher)}</div>` : ""}
      <button class="btn primary block" style="margin-top:10px" data-a="start" data-r="${r.id}" ${S.active ? "disabled style='opacity:.5;margin-top:10px'" : ""}>${S.active ? "Finish your current workout first" : "Start workout"}</button>
      <div class="row-btns" style="margin-top:10px">${mine ? `<button class="btn" data-a="editRoutine" data-id="${r.id}">Edit</button><button class="btn danger" data-a="deleteRoutine" data-id="${r.id}">Delete</button>`
        : `<button class="btn" data-a="copyRoutine" data-id="${r.id}">Copy & customize</button>`}</div>`);
  },
  coachPick: () => { ui.coachPick = coachPick(); if (!ui.coachPick.items.length) return toast("Nothing fits your gym setup. Check Settings → My gym."); A.showRoutine({ dataset: { id: "coach" } }); },
  newRoutine: () => { ui.edit = { id: null, name: "", items: [], finisher: "" }; renderEditor(); },
  editRoutine: (b) => { const r = S.routines.find((x) => x.id === b.dataset.id); ui.edit = { id: r.id, name: r.name, items: r.items.map((x) => [...x]), finisher: r.finisher || "" }; renderEditor(); },
  copyRoutine: (b) => { const r = findRoutine(b.dataset.id); ui.edit = { id: null, name: r.name + " (mine)", items: r.items.map((x) => [...x]), finisher: r.finisher || "" }; renderEditor(); },
  deleteRoutine: (b) => { if (!confirm("Delete this routine? Your past workouts stay in History.")) return; S.routines = S.routines.filter((x) => x.id !== b.dataset.id); save(); closeSheet(); render(); },
  saveAsRoutine: () => { ui.edit = { id: null, ...ui.draft }; renderEditor(); },
  edAdd: () => { ui.pickFor = "routine"; ui.swapIdx = null; openAddEx(); },
  backToEditor: () => renderEditor(),
  edMove: (b) => { const i = +b.dataset.i, d = +b.dataset.d, x = ui.edit.items; [x[i], x[i + d]] = [x[i + d], x[i]]; renderEditor(); },
  edRemove: (b) => { ui.edit.items.splice(+b.dataset.i, 1); renderEditor(); },
  saveRoutine: () => {
    const E = ui.edit; E.name = E.name.trim();
    if (!E.name) return toast("Give your routine a name");
    if (!E.items.length) return toast("Add at least one exercise");
    E.items = E.items.map(([id, s, lo, hi]) => { s = Math.max(1, Math.min(10, s || 3)); lo = Math.max(1, lo || 1); hi = Math.max(lo, hi || lo); return [id, s, lo, hi]; });
    const r = { id: E.id || "r_" + uid(), name: E.name, items: E.items, finisher: E.finisher || "" };
    const i = S.routines.findIndex((x) => x.id === r.id); if (i >= 0) S.routines[i] = r; else S.routines.push(r);
    save(); ui.edit = null; ui.pickFor = "workout"; closeSheet(); render(); toast("Routine saved");
  },
  gym: () => gymSheet(),
  toggleEq: (b) => { const k = b.dataset.k; S.equipment = S.equipment.includes(k) ? S.equipment.filter((x) => x !== k) : [...S.equipment, k]; save(); gymSheet(); render(); },
  gymPreset: (b) => {
    S.equipment = [...GYM_PRESETS[b.dataset.p]]; save(); render();
    if (b.dataset.first) b.parentElement.querySelectorAll(".pill").forEach((x) => x.classList.toggle("accent", x === b)); else gymSheet();
  },
  restAdj: (b) => { if (ui.rest) { ui.rest.end += +b.dataset.d * 1000; renderRest(); } },
  restSkip: () => { ui.rest = null; renderRest(); renderActive(); },
  cardioSheet: (b) => cardioSheet(b.dataset.pre === "finisher" ? S.active?.finisher : ""),
  saveCardio: () => {
    const min = num("cMin"), dist = num("cDist"), rounds = num("cRounds");
    if (!min && !dist && !rounds) return toast("Add minutes, miles or rounds");
    S.cardio.push({ id: uid(), date: fromInputDate(val("cDate")), type: val("cType"), min, dist, rounds, rpe: +val("cRpe"), notes: val("cNotes").trim() });
    save(); closeSheet(); render(); toast("Cardio logged", "thumbs2");
  },
  showCardio: (b) => {
    const c = S.cardio.find((x) => x.id === b.dataset.id);
    openSheet(`<h2>${esc(c.type)}</h2><div class="dim">${fmtDate(c.date)}</div><div class="list" style="margin:12px 0">
      ${c.min ? `<div class="row"><span>Time</span><b>${c.min} min</b></div>` : ""}${c.dist ? `<div class="row"><span>Distance</span><b>${c.dist} mi</b></div>` : ""}${c.rounds ? `<div class="row"><span>Rounds</span><b>${c.rounds}</b></div>` : ""}
      <div class="row"><span>Effort</span><b>${c.rpe}/10</b></div>${c.notes ? `<div class="row"><span class="dim">${esc(c.notes)}</span></div>` : ""}</div>
      <button class="btn danger block" data-a="delCardio" data-id="${c.id}">Delete</button>`);
  },
  delCardio: (b) => { if (!confirm("Delete this cardio session?")) return; S.cardio = S.cardio.filter((x) => x.id !== b.dataset.id); save(); closeSheet(); render(); },
  showWk: (b) => {
    const w = S.workouts.find((x) => x.id === b.dataset.id);
    openSheet(`<h2>${esc(w.title)}</h2><div class="dim">${fmtDate(w.date)} · ${fmtDur(w.dur)} · ${fmtN(volumeOf(w))} lb</div>
      ${w.exercises.map((e) => { const ex = getEx(e.id); return `<div style="margin-top:14px"><b>${esc(ex.name)}</b><div class="small dim num">${e.sets.map((s) => (s.pr ? ico("victory") + " " : "") + (ex.kind === "weight" ? `${s.w} × ${s.r}` : ex.kind === "time" ? `${s.r}s` : `${s.w ? "+" + s.w + " × " : ""}${s.r} reps`)).join(" · ")}</div></div>`; }).join("")}
      <button class="btn danger block" style="margin-top:20px" data-a="delWk" data-id="${w.id}">Delete workout</button>`);
  },
  delWk: (b) => { if (!confirm("Delete this workout? This can't be undone.")) return; S.workouts = S.workouts.filter((x) => x.id !== b.dataset.id); save(); closeSheet(); render(); },
  bodySheet,
  bodyMetric: (b) => { ui.bodyMetric = b.dataset.m; render(); },
  saveBody: () => {
    const weight = num("bW"), waist = num("bWaist");
    if (!weight && !waist) return toast("Enter weight or waist");
    S.body.push({ id: uid(), date: fromInputDate(val("bDate")), weight, waist }); save(); closeSheet(); render(); toast("Logged");
  },
  delBody: (b) => { if (!confirm("Delete this entry?")) return; S.body = S.body.filter((x) => x.id !== b.dataset.id); save(); render(); },
  photoSheet: () => openSheet(`<h2>Add progress photo</h2><div class="eyebrow" style="margin-bottom:8px">Pose</div>
    <div class="seg" style="margin-bottom:16px">${["Front", "Side", "Back"].map((p) => `<button class="${ui.pose === p ? "on" : ""}" data-a="pose" data-p="${p}">${p}</button>`).join("")}</div>
    <button class="btn primary block" data-a="pickPhoto">Take or choose photo</button>
    <div class="small muted" style="margin-top:10px">Same spot, same light, same time of day. Relaxed, then flexed.</div>`),
  pose: (b) => { ui.pose = b.dataset.p; document.querySelectorAll('[data-a="pose"]').forEach((x) => x.classList.toggle("on", x === b)); },
  pickPhoto: () => $("#photoIn").click(),
  viewPhoto: (b) => {
    const p = ui.photos.find((x) => x.id === b.dataset.id);
    openSheet(`<img src="${p.url}" style="width:100%;border-radius:12px;display:block" alt=""><div class="dim" style="margin:10px 0">${esc(p.pose)} · ${fmtDate(p.date)}</div><button class="btn danger block" data-a="delPhoto" data-id="${p.id}">Delete photo</button>`);
  },
  delPhoto: async (b) => { if (!confirm("Delete this photo?")) return; await idb.del(b.dataset.id); closeSheet(); loadPhotos(); },
  compare: () => {
    const pose = ui.photos.at(-1).pose, same = ui.photos.filter((p) => p.pose === pose);
    const a = same.length >= 2 ? same[0] : ui.photos[0], z = same.length >= 2 ? same.at(-1) : ui.photos.at(-1);
    const days = Math.round((new Date(z.date) - new Date(a.date)) / 864e5);
    openSheet(`<h2>${days} days of WRK</h2><div class="compare"><div><img src="${a.url}" alt=""><div class="small muted" style="margin-top:4px">${fmtDate(a.date)}</div></div><div><img src="${z.url}" alt=""><div class="small muted" style="margin-top:4px">${fmtDate(z.date)}</div></div></div>`);
  },
  rung: (b) => { const id = b.dataset.s, i = +b.dataset.i, lv = S.skills[id] || 0; S.skills[id] = lv === i + 1 ? i : i + 1; save(); render(); if (S.skills[id] > lv) toast("Unlocked: " + b.textContent.trim()); },
  toggleDay: (b) => {
    const i = +b.dataset.i, d = S.schedule.days;
    if (d.includes(i)) { if (d.length <= 3) return toast("Pick at least 3 days a week"); S.schedule.days = d.filter((x) => x !== i); }
    else { if (d.length >= 6) return toast("6 days max. Your body needs a rest day."); S.schedule.days = [...d, i].sort(); }
    if (S.days !== S.schedule.days.length) { S.days = S.schedule.days.length; S.rot = 0; }
    save(); b.classList.toggle("on");
    $("#dayCount").textContent = `(${S.days}/week)`;
    $("#progNote").innerHTML = `<b>${esc(program().name)}</b>: ${esc(program().note)}`;
    render();
  },
  remind: () => { readScheduleInputs(); remindersSheet(); },
  addCal: () => { addToCalendar(); closeSheet(); render(); toast("Opening Calendar…"); },
  saveSettings: (b) => {
    const ft = num("sFt"), inch = num("sIn"), age = num("sAge"), w = num("sW");
    if (ft) S.profile.heightIn = ft * 12 + (inch || 0);
    if (age) S.profile.age = age;
    if (w) S.profile.weight = w;
    if ($("#sRH")) { S.rest.heavy = num("sRH") || 150; S.rest.light = num("sRL") || 90; }
    readScheduleInputs();
    if (b.dataset.first) { S.profile.setup = true; if (!S.body.length && S.profile.weight) S.body.push({ id: uid(), date: new Date().toISOString(), weight: S.profile.weight, waist: null }); }
    save(); closeSheet(); render(); toast(b.dataset.first ? "You're set. Let's put in WRK." : "Saved");
  },
  resetRot: () => { S.rot = 0; save(); closeSheet(); render(); toast("Program restarted at Day 1"); },
  export: async () => {
    toast("Packing your backup…");
    const data = await buildBackup();
    const file = new File([JSON.stringify(data)], `wrk-backup-${ymd(new Date())}.json`, { type: "application/json" });
    const done = () => { markBackedUp(); toast(`Backup ready${data.photos.length ? ` (${data.photos.length} photo${data.photos.length > 1 ? "s" : ""})` : ""}`, "check"); };
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "WRK backup" }); return done(); }
      catch (e) { if (e.name === "AbortError") return toast("Backup not saved"); }
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    done();
  },
  snoozeBackup: () => { S.backupSnooze = Date.now() + 3 * DAY; save(); render(); toast("I'll remind you in 3 days"); },
  import: () => $("#importIn").click(),
  wipe: () => {
    if (!confirm("Erase ALL workouts, cardio, weigh-ins and skills from this phone? This can't be undone.")) return;
    if (!confirm("Really erase everything?")) return;
    localStorage.removeItem(KEY); S = defaults(); closeSheet(); render(); settingsSheet(true);
  },
};

/* ================= Wiring ================= */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const fn = A[b.dataset.a]; if (fn) fn(b, e);
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.f && S.active) {
    const s = S.active.exercises[+t.dataset.ex].sets[+t.dataset.set];
    s[t.dataset.f] = t.value.replace(/[^0-9.]/g, ""); save();
  } else if (t.id === "exq") $("#exres").innerHTML = exResults(t.value);
  else if (t.id === "rtName" && ui.edit) ui.edit.name = t.value;
  else if (t.dataset.ed != null && ui.edit) ui.edit.items[+t.dataset.ed][+t.dataset.k] = parseInt(t.value) || 0;
});
document.addEventListener("change", (e) => {
  if (e.target.id === "liftPick") { ui.lift = e.target.value; render(); }
});
document.addEventListener("pointerdown", chartPointer);
document.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "mouse") chartPointer(e); });

$("#photoIn").addEventListener("change", async (e) => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { const blob = await compress(f); await idb.put({ id: uid(), date: new Date().toISOString(), pose: ui.pose, blob }); closeSheet(); toast("Photo saved"); loadPhotos(); }
  catch (err) { toast("Couldn't read that photo"); }
});
$("#importIn").addEventListener("change", async (e) => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try {
    const d = JSON.parse(await f.text()); if (!d.v || !Array.isArray(d.workouts)) throw 0;
    const ph = Array.isArray(d.photos) ? d.photos : null;
    const when = d.exportedAt ? ` from ${fmtDate(d.exportedAt)}` : "";
    if (!confirm(`Replace everything on this phone with this backup${when}?\n\n${d.workouts.length} workouts${ph ? `, ${ph.length} photos` : ""}`)) return;
    const { photos, exportedAt, ...rest } = d;
    if (ph) { await idb.clear(); for (const p of ph) await idb.put({ id: p.id, date: p.date, pose: p.pose, blob: await dataToBlob(p.data) }); }
    S = { ...defaults(), ...rest, active: null, lastBackup: exportedAt || rest.lastBackup || null, backupSnooze: 0 };
    S.backupCounts = entryCounts(); S.profile.setup = true; save(); closeSheet(); render(); loadPhotos(); toast("Backup restored", "check");
  } catch (err) { toast("That doesn't look like a WRK backup"); }
});

setInterval(() => {
  if (S.active) document.querySelectorAll(".clock").forEach((c) => (c.textContent = clock(Date.now() - S.active.startedAt)));
  if (ui.rest) {
    const left = ui.rest.end - Date.now(), t = $("#restT");
    if (left <= 0) { ui.rest = null; renderRest(); renderActive(); beep(); toast("Rest's over. Next set."); }
    else if (t) t.textContent = clock(left);
  }
}, 250);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && S.active && ui.wkOpen) keepAwake(true); });

/* ================= Boot ================= */
if (S.schedule.days.length !== S.days) { if (S.schedule.days.length >= 3 && S.schedule.days.length <= 6) S.days = S.schedule.days.length; else S.schedule.days = [[0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5]][S.days - 3]; }
ui.wkOpen = !!S.active;
render(); renderRest(); loadPhotos();
const splash = $("#splash");
let splashGone = false;
// Ask the browser not to clear WRK's storage when space runs low.
navigator.storage?.persist?.().catch(() => {});
const afterUnlock = () => { if (!S.profile.setup) setTimeout(() => settingsSheet(true), 250); };
const hideSplash = () => { if (splashGone) return; splashGone = true; splash.classList.add("out"); if (isLocked()) showLock(); else afterUnlock(); };

/* ---- Passcode lock (stops casual use; your data never leaves the phone anyway) ---- */
const UNLOCK_KEY = "wrk.unlocked";
function isLocked() { return !!LOCK.hash && localStorage.getItem(UNLOCK_KEY) !== LOCK.hash; }
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
let lockFails = 0, lockUntil = 0;
function showLock() {
  const el = $("#lock"); el.classList.remove("hidden");
  const input = $("#lockIn"), msg = $("#lockMsg");
  setTimeout(() => input.focus(), 300);
  $("#lockForm").onsubmit = async (e) => {
    e.preventDefault();
    if (Date.now() < lockUntil) { msg.textContent = `Too many tries. Wait ${Math.ceil((lockUntil - Date.now()) / 1000)}s.`; return; }
    if ((await sha256(LOCK.salt + input.value)) === LOCK.hash) {
      localStorage.setItem(UNLOCK_KEY, LOCK.hash);
      el.classList.add("hidden"); input.value = ""; afterUnlock();
    } else {
      lockFails++; input.value = ""; el.querySelector(".lock-box").classList.remove("shake"); void el.offsetWidth; el.querySelector(".lock-box").classList.add("shake");
      if (lockFails >= 5) { lockUntil = Date.now() + 30000; lockFails = 0; msg.textContent = "Too many tries. Wait 30s."; }
      else msg.textContent = "Wrong passcode";
    }
  };
}
splash.addEventListener("click", hideSplash, { once: true });
setTimeout(hideSplash, 1700);
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
