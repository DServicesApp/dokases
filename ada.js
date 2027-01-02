// Kusoma tarehe: 2018-01-16, 16/01/2018 au 16 Jan 2018
const MIEZI = { jan: 0, feb: 1, mar: 2, mac: 2, apr: 3, may: 4, mei: 4, jun: 5, jul: 6, aug: 7, ago: 7, sep: 8, oct: 9, okt: 9, nov: 10, dec: 11, des: 11 };
export function somaTarehe(text) {
  const s = String(text || "").trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(m[1], m[2] - 1, m[3]);
  m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
  if (m) return new Date(m[3], m[2] - 1, m[1]);
  m = s.match(/^(\d{1,2})[\s\/.-]+([a-z]{3,})[\s\/.,-]+(\d{4})/i);
  const mwezi = m && MIEZI[m[2].slice(0, 3).toLowerCase()];
  return m && mwezi !== undefined ? new Date(m[3], mwezi, m[1]) : null;
}

// Hesabu ya ada (kila mwezi): kuanzia tarehe ya kwanza ya usajili, kwa wanafunzi ACTIVE tu
const startOf = e => {
  const old = somaTarehe(e.tareheYaUsajiliAwali);
  if (old) return old;
  const d = e.tareheYaUsajili?.toDate?.() || new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};
// tarehe 29-31: mwezi usio nayo unatumia siku ya mwisho
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n,
  Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()));

// Miezi yote ya ada ya mwanafunzi mmoja; malipo yanafuta mwezi wa zamani kwanza
export function ratibaYaAda(list, pays) {
  const rows = [...list].sort((a, b) => a.mwakaWaMasomo - b.mwakaWaMasomo);
  const anchor = new Date(Math.min(...rows.map(startOf)));
  const miezi = [];
  let pool = 0;
  for (const e of rows) {
    const paidFor = pays.filter(p => p.enrollmentId === e.id && p.aina === "ADA" && p.hali === "SAWA");
    if (e.mpangoWaMalipo === "MADA") {
      // kila mada ina bei yake na inadaiwa mara inapoongezwa
      for (const t of e.mada || []) {
        const paid = paidFor.filter(p => p.madaId === t.id).reduce((s, p) => s + Number(p.kiasi || 0), 0);
        pool += Math.max(0, paid - t.bei);
        miezi.push({ enrollmentId: e.id, date: somaTarehe(t.tarehe), ada: t.bei, madaId: t.id, jina: t.jina, paid: Math.min(paid, t.bei) });
      }
      pool += paidFor.filter(p => !(e.mada || []).some(t => t.id === p.madaId)).reduce((s, p) => s + Number(p.kiasi || 0), 0);
      continue;
    }
    const ada = Number(e.ada);
    if (!ada) continue;
    pool += paidFor.reduce((s, p) => s + Number(p.kiasi || 0), 0);
    for (let k = 0; k < 600; k++) {
      const d = addMonths(anchor, k), y = Number(e.mwakaWaMasomo);
      if (d.getFullYear() > y) break;
      if (d.getFullYear() === y) miezi.push({ enrollmentId: e.id, date: d, ada });
    }
  }
  for (const m of miezi) {
    const due = m.ada - (m.paid || 0), used = Math.min(pool, due);
    pool -= used;
    m.salio = due - used;
  }
  return miezi;
}

export function hesabu(enrols, pays, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const byStudent = new Map();
  for (const e of enrols) byStudent.set(e.studentId, [...(byStudent.get(e.studentId) || []), e]);
  const out = [];
  for (const [studentId, list] of byStudent) {
    list.sort((a, b) => a.mwakaWaMasomo - b.mwakaWaMasomo);
    const last = list.at(-1);
    if (last.hali !== "ACTIVE") continue;
    const miezi = ratibaYaAda(list, pays);
    const deni = miezi.filter(m => m.madaId || m.date < today).reduce((s, m) => s + m.salio, 0);
    const next = miezi.find(m => !m.madaId && m.date >= today);
    const karibu = next && next.salio > 0 && Math.round((next.date - today) / 864e5) <= 3 ? next.date : null;
    out.push({ studentId, e: last, deni, karibu });
  }
  return out;
}
