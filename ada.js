// // Hesabu ya ada: kuanzia tarehe ya kwanza ya usajili, kwa wanafunzi ACTIVE tu
const startOf = e => {
  const s = String(e.tareheYaUsajiliAwali || "");
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(m[1], m[2] - 1, m[3]);
  m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
  if (m) return new Date(m[3], m[2] - 1, m[1]);
  const d = e.tareheYaUsajili?.toDate?.() || new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};
// tarehe 29-31: mwezi usio nayo unatumia siku ya mwisho
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n,
  Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()));

export function hesabu(enrols, pays, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const byStudent = new Map();
  for (const e of enrols) byStudent.set(e.studentId, [...(byStudent.get(e.studentId) || []), e]);
  const out = [];
  for (const [studentId, list] of byStudent) {
    list.sort((a, b) => a.mwakaWaMasomo - b.mwakaWaMasomo);
    const last = list.at(-1);
    if (last.hali !== "ACTIVE") continue;
    const anchor = new Date(Math.min(...list.map(startOf)));
    let due = 0, paid = 0, next = null;
    for (const e of list) {
      const ada = Number(e.ada);
      if (!ada) continue;
      paid += pays.filter(p => p.enrollmentId === e.id && p.aina === "ADA" && p.hali === "SAWA")
        .reduce((s, p) => s + Number(p.kiasi || 0), 0);
      const step = e.mpangoWaMalipo === "MWAKA" ? 12 : 1;
      for (let k = 0; k < 600; k += step) {
        const d = addMonths(anchor, k), y = Number(e.mwakaWaMasomo);
        if (d.getFullYear() > y) break;
        if (d.getFullYear() < y) continue;
        if (d < today) due += ada;
        else { if (!next && Math.round((d - today) / 864e5) <= 3) next = { date: d, ada }; break; }
      }
    }
    out.push({ studentId, e: last, deni: Math.max(0, due - paid), karibu: next && paid < due + next.ada ? next.date : null });
  }
  return out;
}
 ya ada: kuanzia tarehe ya kwanza ya usajili, kwa wanafunzi ACTIVE tu
const startOf = e => {
  const s = String(e.tareheYaUsajiliAwali || "");
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(m[1], m[2] - 1, m[3]);
  m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
  if (m) return new Date(m[3], m[2] - 1, m[1]);
  const d = e.tareheYaUsajili?.toDate?.() || new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};
// tarehe 29-31: mwezi usio nayo unatumia siku ya mwisho
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n,
  Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()));

export function hesabu(enrols, pays, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const byStudent = new Map();
  for (const e of enrols) byStudent.set(e.studentId, [...(byStudent.get(e.studentId) || []), e]);
  const out = [];
  for (const [studentId, list] of byStudent) {
    list.sort((a, b) => a.mwakaWaMasomo - b.mwakaWaMasomo);
    const last = list.at(-1);
    if (last.hali !== "ACTIVE") continue;
    const anchor = new Date(Math.min(...list.map(startOf)));
    let due = 0, paid = 0, next = null;
    for (const e of list) {
      const ada = Number(e.ada);
      if (!ada) continue;
      paid += pays.filter(p => p.enrollmentId === e.id && p.aina === "ADA" && p.hali === "SAWA")
        .reduce((s, p) => s + Number(p.kiasi || 0), 0);
      const step = e.mpangoWaMalipo === "MWAKA" ? 12 : 1;
      for (let k = 0; k < 600; k += step) {
        const d = addMonths(anchor, k), y = Number(e.mwakaWaMasomo);
        if (d.getFullYear() > y) break;
        if (d.getFullYear() < y) continue;
        if (d < today) due += ada;
        else { if (!next && Math.round((d - today) / 864e5) <= 3) next = { date: d, ada }; break; }
      }
    }
    out.push({ studentId, e: last, deni: Math.max(0, due - paid), karibu: next && paid < due + next.ada ? next.date : null });
  }
  return out;
}
