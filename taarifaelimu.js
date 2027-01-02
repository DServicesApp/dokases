<!doctype html>
<html lang="sw">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DOKASES - Taarifa</title>
<style>
:root{--bg:#f3f6f5;--card:#fff;--ink:#14322e;--line:#b9c7c3;--main:#0f6b5c;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0f1c1a;--card:#172825;--ink:#e8f1ef;--line:#3b544e;--main:#2c8f7d;color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,sans-serif}
header{background:var(--main);color:#fff;padding:16px;border-bottom:5px solid #f2b134}
header a{color:#fff}
main{max-width:700px;margin:auto;padding:4px 12px 16px}
label{display:block;margin-top:8px}
input,select,textarea,button{width:100%;padding:9px 4px;font:inherit;border-radius:7px;border:1px solid var(--line);background:var(--card);color:var(--ink)}
button{background:var(--main);color:#fff;font-weight:600;margin-top:14px}
.filters{display:flex;gap:6px}.filters label{flex:1 1 0;min-width:0;font-size:12px}
#report{background:var(--card);border-radius:7px;padding:10px;margin-top:10px}
h2,h3{margin:6px 0;text-align:center;font-size:16px}h3{font-size:14px}
table{width:100%;border-collapse:collapse;font-size:12px;margin-top:8px}
th,td{border:1px solid var(--line);padding:4px;text-align:left;overflow-wrap:anywhere}
.sign label{display:flex;gap:8px;align-items:center}.sign input{flex:1;border:0;border-bottom:1px solid var(--line);border-radius:0}
[hidden]{display:none!important}
@media print{
  :root{--card:#fff;--ink:#000;--line:#777;color-scheme:light}
  body{background:#fff}header,#msg,.filters,#print{display:none!important}
  textarea{border:1px solid #777}
  @page{size:A4;margin:12mm}
}
</style>
<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#0f6b5c">
<script>if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");</script>
</head>
<body>
<header><strong>DOKASES · Taarifa</strong> · <a href="tuition.html">Tuition</a></header>
<main>
<p id="msg" role="status">Inapakia…</p>
<div id="app" hidden>
  <div class="filters">
    <label>Mwaka<select id="year"></select></label>
    <label>Mwezi<select id="month"></select></label>
    <label>Aina<select id="kind"><option>Muhtasari</option><option>Usajili</option><option>Fedha</option><option>Ada ya mwanafunzi</option><option>Tathmini</option></select></label>
  </div>
  <label id="whoBox" hidden>Mwanafunzi<select id="who"></select></label>
  <div id="report">
    <h2>DOKASE EDUCATION SERVICES<br>TUITION</h2>
    <h3 id="title"></h3>
    <div id="body"></div>
    <div id="notes" hidden>
      <label>Mafanikio<textarea rows="3"></textarea></label>
      <label>Changamoto<textarea rows="3"></textarea></label>
      <label>Mapendekezo<textarea rows="3"></textarea></label>
    </div>
    <div class="sign">
      <p id="issued"></p>
      <label>Sahihi:<input readonly></label>
      <label>Jina:<input id="signName"></label>
      <label>Cheo:<input id="signRole"></label>
    </div>
  </div>
  <button type="button" id="print">Pakua</button>
</div>
</main>
<script src="nav.js"></script>
<script type="module">
const base = "https://www.gstatic.com/firebasejs/12.0.0/firebase-";
const { initializeApp } = await import(base + "app.js");
const { getAuth, onAuthStateChanged } = await import(base + "auth.js");
const { initializeFirestore, persistentLocalCache, doc, getDoc, collection, onSnapshot } = await import(base + "firestore.js");
const { hesabu, somaTarehe } = await import("./ada.js?v=3");
const app = initializeApp({
  apiKey: "AIzaSyAjYO0VH4HW-KzVI9ey45fw7tjF-Xxpyf0",
  authDomain: "dokases-f8d9c.firebaseapp.com",
  projectId: "dokases-f8d9c",
  appId: "1:120519532505:web:ac4e0566029c49d70b43c8"
});
const auth = getAuth(app);
const db = initializeFirestore(app, { localCache: persistentLocalCache() });
const $ = id => document.getElementById(id);
const say = t => $("msg").textContent = t;
const el = (tag, text = "") => Object.assign(document.createElement(tag), { textContent: text });
const fail = e => say("Imeshindikana: " + (e.code || e.message));
const num = n => Number(n || 0).toLocaleString("en-US");
const MONTHS = ["Januari","Februari","Machi","Aprili","Mei","Juni","Julai","Agosti","Septemba","Oktoba","Novemba","Desemba"];
const data = { students: [], enrollments: [], payments: [], expenses: [], attendance: [] };
const pad = n => String(n).padStart(2, "0");
const now = new Date();

// thamani: mwezi wa kwanza-idadi ya miezi
$("month").append(new Option("Yote", "1-12"), ...MONTHS.map((m, i) => new Option(m, `${i + 1}-1`)),
  ...[1, 2, 3, 4].map(q => new Option("Robo " + q, `${q * 3 - 2}-3`)), new Option("Nusu 1", "1-6"), new Option("Nusu 2", "7-6"));
$("month").value = `${now.getMonth() + 1}-1`;
$("year").append(new Option("Yote", ""), new Option(now.getFullYear()));
$("year").value = String(now.getFullYear());

function period() {
  const y = Number($("year").value);
  if (!y) return { from: "0000-00", to: "9999-99", all: true };
  const [start, len] = $("month").value.split("-").map(Number);
  return { y, start, len, from: `${y}-${pad(start)}`, to: `${y}-${pad(start + len - 1)}` };
}
function previous(p) {
  const d = new Date(p.y, p.start - 1 - p.len, 1), y = d.getFullYear(), start = d.getMonth() + 1;
  return { y, start, len: p.len, from: `${y}-${pad(start)}`, to: `${y}-${pad(start + p.len - 1)}` };
}
const within = (p, date) => { const ym = String(date || "").slice(0, 7); return ym >= p.from && ym <= p.to; };
const regDate = e => {
  const d = somaTarehe(e.tareheYaUsajiliAwali) || e.tareheYaUsajili?.toDate?.();
  return d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}` : "";
};
const student = id => data.students.find(s => s.id === id) || {};
const name = id => [student(id).jinaLaKwanza, student(id).jinaLaKati, student(id).jinaLaMwisho].filter(Boolean).join(" ");
// mwaka mzima unahesabu wote wa mwaka huo wa masomo
const registered = p => data.enrollments.filter(e => p.all || (p.len === 12 ? Number(e.mwakaWaMasomo) === p.y : within(p, regDate(e))));
const people = list => [...new Set(list.map(e => e.studentId))];
const valid = (list, p) => list.filter(x => x.hali === "SAWA" && within(p, x.tarehe));
const sum = list => list.reduce((t, x) => t + Number(x.kiasi || 0), 0);
function groups(list, key) {
  const map = new Map();
  for (const x of list) map.set(key(x), (map.get(key(x)) || 0) + Number(x.kiasi || 0));
  return [...map];
}
const LABEL = { ADA: "Ada", FOMU: "Fomu", SARE: "Sare", MENGINE: "Mingine", NYINGINE: "Malipo mengine" };
function table(head, rows) {
  const t = el("table");
  const row = (cells, tag) => { const tr = el("tr"); tr.append(...cells.map(c => el(tag, String(c)))); return tr; };
  t.append(row(head, "th"), ...rows.map(r => row(r, "td")));
  return t;
}
const text = t => Object.assign(el("p", t), { style: "font-weight:700;margin:8px 0 0" });
const debts = () => hesabu(data.enrollments, data.payments).reduce((t, x) => t + x.deni, 0);

function registration(p) {
  const ids = people(registered(p));
  const count = (list, j) => list.filter(id => student(id).jinsi === j).length;
  return text(`Usajili: ${ids.length} · KE: ${count(ids, "KE")} · ME: ${count(ids, "ME")}`);
}
function money(p) {
  const pays = valid(data.payments, p), costs = valid(data.expenses, p);
  const a = groups(pays, x => LABEL[x.aina] || x.aina), b = groups(costs, x => x.aina);
  const rows = Array.from({ length: Math.max(a.length, b.length) }, (_, i) =>
    [a[i]?.[0] || "", a[i] ? num(a[i][1]) : "", b[i]?.[0] || "", b[i] ? num(b[i][1]) : ""]);
  rows.push(["Jumla", num(sum(pays)), "Jumla", num(sum(costs))]);
  return [table(["Mapato", "Kiasi", "Matumizi", "Kiasi"], rows), text("Salio: TSh " + num(sum(pays) - sum(costs)))];
}
function classes(p) {
  const list = registered(p);
  const rows = [...new Set(list.map(e => e.darasa))].sort().map(c => {
    const here = list.filter(e => e.darasa === c), ids = people(here);
    return [c, ids.filter(id => student(id).jinsi === "KE").length, ids.filter(id => student(id).jinsi === "ME").length, ids.length,
      people(here.filter(e => e.hali !== "ACTIVE")).length];
  });
  return table(["Darasa", "KE", "ME", "Jumla", "Walioacha"], rows);
}
function fees(p) {
  const id = $("who").value;
  if (!id) return [el("p", "Chagua mwanafunzi.")];
  const pays = valid(data.payments, p).filter(x => x.studentId === id).sort((a, b) => a.tarehe.localeCompare(b.tarehe));
  const debt = hesabu(data.enrollments, data.payments).find(x => x.studentId === id)?.deni;
  return [text(name(id)), table(["Tarehe", "Malipo", "Kiasi"], pays.map(x => [x.tarehe.split("-").reverse().join("/"), `${LABEL[x.aina] || x.aina} ${x.kipindi || ""}`, num(x.kiasi)])),
    text("Jumla: TSh " + num(sum(pays))), text(debt === undefined ? "Si Active sasa" : "Deni hadi leo: TSh " + num(debt))];
}
function review(p) {
  const values = q => {
    const days = data.attendance.filter(r => within(q, r.tarehe)).flatMap(r => Object.values(r.hali || {}));
    const came = days.filter(h => h === "YUPO" || h === "AMECHELEWA").length;
    const pays = sum(valid(data.payments, q)), costs = sum(valid(data.expenses, q));
    return [people(registered(q)).length, days.length ? Math.round(came / days.length * 100) + "%" : "—", num(pays), num(costs), num(pays - costs)];
  };
  const a = values(p), b = p.all ? null : values(previous(p));
  return [table(["Kiashiria", "Kipindi hiki", "Kilichopita"], ["Usajili", "Mahudhurio", "Mapato", "Matumizi", "Salio"].map((k, i) => [k, a[i], b ? b[i] : "—"])),
    text("Madeni hadi leo: TSh " + num(debts()))];
}

function draw() {
  const p = period(), kind = $("kind").value;
  $("month").disabled = !!p.all;
  $("whoBox").hidden = kind !== "Ada ya mwanafunzi";
  $("notes").hidden = kind !== "Tathmini";
  const when = p.all ? "Miaka yote" : p.len === 12 ? "Mwaka " + p.y : p.len === 1 ? `${MONTHS[p.start - 1]} ${p.y}` : `${MONTHS[p.start - 1]} – ${MONTHS[p.start + p.len - 2]} ${p.y}`;
  $("title").textContent = `${kind === "Muhtasari" ? "Muhtasari" : "Taarifa: " + kind} · ${when}`;
  const parts = kind === "Usajili" ? [registration(p), classes(p)]
    : kind === "Fedha" ? [...money(p), text("Madeni hadi leo: TSh " + num(debts()))]
    : kind === "Ada ya mwanafunzi" ? fees(p)
    : kind === "Tathmini" ? review(p)
    : [registration(p), ...money(p)];
  $("body").replaceChildren(...parts);
}
function refresh() {
  const year = $("year").value, who = $("who").value;
  const years = [...new Set([String(now.getFullYear()), ...[...data.payments, ...data.expenses].map(x => String(x.tarehe).slice(0, 4)), ...data.enrollments.map(e => String(e.mwakaWaMasomo))])].sort();
  $("year").replaceChildren(new Option("Yote", ""), ...years.map(v => new Option(v)));
  $("year").value = year;
  $("who").replaceChildren(new Option("Chagua mwanafunzi", ""), ...data.students.map(s => new Option(name(s.id), s.id)).sort((a, b) => a.text.localeCompare(b.text)));
  $("who").value = who;
  draw();
}
["year", "month", "kind", "who"].forEach(id => $(id).onchange = draw);
$("print").onclick = () => {
  $("issued").textContent = "Imetolewa tarehe: " + new Date().toLocaleDateString("en-GB");
  window.print();
};
$("issued").textContent = "Imetolewa tarehe: " + now.toLocaleDateString("en-GB");

onAuthStateChanged(auth, async user => {
  if (!user) return location.replace("./");
  try {
    const me = (await getDoc(doc(db, "users", user.uid))).data();
    if (me.roleId !== "OWNER") return say("Taarifa zinaonekana kwa mmiliki tu.");
    $("signName").value = me.jina || "";
    $("app").hidden = false;
    say("");
    for (const key in data) onSnapshot(collection(db, key), s => { data[key] = s.docs.map(x => ({ id: x.id, ...x.data() })); refresh(); }, fail);
    draw();
  } catch (err) { fail(err); }
});
</script>
</body>
</html>
