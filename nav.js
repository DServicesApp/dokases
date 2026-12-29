// mstari mmoja wa vitufe, katikati, rangi kwa maana
window.actionRow = function (buttons) {
  const colors = { hariri: "#1f6fb2", futa: "#b3261e", kosa: "#b26a00", zima: "#b26a00", washa: "#1e7d3a", ujumbe: "#0f6b5c" };
  const row = document.createElement("div");
  row.style.cssText = "display:flex;justify-content:center;gap:8px;margin-top:8px";
  for (const [label, kind, run] of buttons) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.style.cssText = "width:auto;flex:0 1 auto;margin:0;padding:8px 14px;background:" + colors[kind];
    b.onclick = run;
    row.append(b);
  }
  return row;
};
(function () {
  if (location.pathname.endsWith("usaidizi.html")) return;
  const owner = localStorage.getItem("role") === "OWNER";
  const items = [["nyumbani.html", "Nyumbani"], ["tuition.html", "Wanafunzi"], ["mahudhurio.html", "Mahudhurio"],
    ["malipo.html", "Malipo", 1], ["matumizi.html", "Matumizi", 1], ["ratiba.html", "Ratiba"], ["watumishi.html?eneo=TUITION", "Watumishi", 1]];
  const page = location.pathname.split("/").pop();
  const header = document.querySelector("header");
  header.style.textAlign = "center";
  header.style.padding = "12px 8px";
  const title = document.createElement("a");
  title.href = "./";
  title.textContent = "\u2039 ELIMU - TUITION";
  title.style.cssText = "display:block;color:#fff;font-weight:700;text-decoration:none;font-size:1.15rem";
  const menu = document.createElement("div");
  menu.style.cssText = "display:flex;gap:6px;overflow-x:auto;margin-top:10px;white-space:nowrap";
  for (const [href, label, onlyOwner] of items) {
    if (onlyOwner && !owner) continue;
    const a = document.createElement("a");
    a.href = href;
    a.textContent = label;
    const here = href.split("?")[0] === page;
    a.style.cssText = "padding:8px 12px;border-radius:20px;text-decoration:none;" + (here ? "background:#f2b134;color:#14322e;font-weight:700" : "color:#fff;border:1px solid #ffffff66");
    menu.append(a);
    if (here) setTimeout(() => menu.scrollLeft = a.offsetLeft - 80);
  }
  header.replaceChildren(title, menu);
})();

// Profile (K) ya huduma zote, pamoja na Usaidizi
(async function () {
const base = "https://www.gstatic.com/firebasejs/12.0.0/firebase-";
const { getApps, getApp } = await import(base + "app.js");
const { getAuth, onAuthStateChanged, signOut, EmailAuthProvider, reauthenticateWithCredential, updatePassword } = await import(base + "auth.js");
const { getFirestore, doc, getDoc } = await import(base + "firestore.js");
while (!getApps().length) await new Promise(r => setTimeout(r, 50));
const auth = getAuth(getApp());
const make = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };
document.head.append(make(`<style>
header{position:relative;padding-right:64px}
#me{position:absolute;top:8px;right:10px;width:36px;height:36px;margin:0;padding:0;border-radius:50%;background:#fff;color:#0f6b5c}
#prof{position:fixed;inset:0;background:#0009;z-index:20;padding:16px;overflow:auto}
#prof form{position:relative;max-width:380px;margin:40px auto;background:var(--card);border-radius:12px;padding:16px}
#px{position:absolute;top:6px;right:6px;width:40px;margin:0;padding:6px}
#toka{display:block;width:140px;margin:14px auto 0;background:#b3261e}
</style>`));
function profile(user, me) {
  const k = make(`<button type="button" id="me" aria-label="Profile"></button>`);
  k.textContent = (me.jina || user.email || "?")[0].toUpperCase();
  const place = () => { const head = document.querySelector("header") || document.body; if (!head.contains(k)) head.append(k); };
  place();
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  k.onclick = () => {
    const box = make(`<div id="prof"><form><button type="button" id="px" aria-label="Funga">X</button>
<strong></strong><div></div>
<label>Nenosiri la sasa<input type="password" name="old" autocomplete="current-password" required></label>
<label>Nenosiri jipya<input type="password" name="a" autocomplete="new-password" minlength="6" required></label>
<label>Rudia jipya<input type="password" name="b" autocomplete="new-password" required></label>
<p role="status"></p><button>Hifadhi</button><button type="button" id="toka">Toka</button></form></div>`);
    const form = box.firstChild, status = form.querySelector("p");
    form.querySelector("strong").textContent = me.jina || user.email;
    form.querySelector("strong").nextElementSibling.textContent = me.roleId || "";
    document.body.append(box);
    box.querySelector("#px").onclick = () => box.remove();
    box.querySelector("#toka").onclick = async () => { await signOut(auth); location.replace("./"); };
    form.onsubmit = async e => {
      e.preventDefault();
      const { old, a, b } = form.elements;
      if (a.value !== b.value) return status.textContent = "Nenosiri jipya halifanani.";
      if (!navigator.onLine) return status.textContent = "Kubadili nenosiri kunahitaji mtandao.";
      try {
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, old.value));
        await updatePassword(user, a.value);
        form.reset();
        status.textContent = "Nenosiri limebadilishwa.";
      } catch (err) {
        status.textContent = /credential|password/.test(err.code) ? "Nenosiri la sasa si sahihi." : "Imeshindikana: " + err.code;
      }
    };
  };
}

onAuthStateChanged(auth, async user => {
  if (!user || document.getElementById("me")) return;
  const me = (await getDoc(doc(getFirestore(getApp()), "users", user.uid))).data() || {};
  profile(user, me);
});
})();

// Arifa (🔔) za TUITION: zinahesabiwa kutoka data iliyopo, hazihifadhiwi
(async function () {
  if (location.pathname.endsWith("usaidizi.html")) return;
  const base = "https://www.gstatic.com/firebasejs/12.0.0/firebase-";
  const { getApps, getApp } = await import(base + "app.js");
  const { getAuth, onAuthStateChanged } = await import(base + "auth.js");
  const { getFirestore, doc, getDoc, collection, onSnapshot } = await import(base + "firestore.js");
  const { hesabu } = await import("./ada.js");
  while (!getApps().length) await new Promise(r => setTimeout(r, 50));
  const el = (tag, text = "", css = "") => { const n = document.createElement(tag); n.textContent = text; n.style.cssText = css; return n; };

  const bell = el("button", "🔔", "position:absolute;top:8px;right:54px;width:36px;height:36px;margin:0;padding:0;border:0;background:none;font-size:20px");
  bell.type = "button";
  bell.setAttribute("aria-label", "Arifa");
  const badge = el("span", "", "position:absolute;top:0;right:0;min-width:17px;border-radius:9px;background:#b3261e;color:#fff;font-size:11px;line-height:17px");
  bell.append(badge);
  badge.hidden = true;
  document.head.append(el("style", "header>a:first-child{margin:0 88px 0 0;line-height:36px}"));

  let enrols = [], students = [], records = [], pays = [], owner = false, items = [], panel = null;
  const name = id => { const s = students.find(x => x.id === id) || {}; return ((s.jinaLaKwanza || "") + " " + (s.jinaLaMwisho || "")).trim(); };

  function fill() {
    const list = panel;
    list.replaceChildren(...items.map(([text, href]) => {
      const a = el("a", text, "display:block;color:inherit;text-decoration:none;padding:10px 0;border-top:1px solid var(--line)");
      a.href = href;
      return a;
    }));
    if (!items.length) list.append(el("p", "Hakuna tarifa kwa sasa."));
  }
  function draw() {
    const now = new Date();
    const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
    const active = enrols.filter(e => e.hali === "ACTIVE" && Number(e.mwakaWaMasomo) === now.getFullYear());
    items = [];
    if (now.getDay() !== 0) {
      for (const darasa of new Set(active.map(e => e.darasa))) {
        if (!records.some(r => r.tarehe === today && r.darasa === darasa)) items.push(["Mahudhurio ya leo hayajawekwa: " + darasa, "mahudhurio.html"]);
      }
    }
    const sorted = [...records].sort((a, b) => b.tarehe.localeCompare(a.tarehe));
    for (const e of active) {
      const last = sorted.map(r => r.hali?.[e.studentId]).filter(Boolean).slice(0, 3);
      if (last.length === 3 && last.every(h => h === "HAYUPO")) items.push([name(e.studentId) + " amekosa siku 3 mfululizo", "mahudhurio.html"]);
    }
    if (owner) {
      const fees = hesabu(enrols, pays);
      const owing = fees.filter(x => x.deni > 0);
      if (owing.length) items.push([`Wanafunzi ${owing.length} wana deni la ada`, "malipo.html"]);
      for (const x of fees.filter(x => x.karibu)) items.push([`Ada inakaribia: ${name(x.studentId)}, ${x.karibu.toLocaleDateString("en-GB")}`, "malipo.html"]);
    }
    badge.textContent = items.length > 99 ? "99+" : items.length;
    badge.hidden = !items.length;
    if (panel) fill();
  }
  bell.onclick = () => {
    const back = el("div", "", "position:fixed;inset:0;background:#0009;z-index:20;padding:16px;overflow:auto");
    const card = el("div", "", "max-width:380px;margin:40px auto;background:var(--card);color:var(--ink);border-radius:12px;padding:16px");
    const x = el("button", "X", "float:right;width:40px;margin:0;padding:6px");
    x.type = "button";
    x.onclick = () => { back.remove(); panel = null; };
    panel = el("div", "", "clear:both");
    card.append(x, el("strong", "Arifa · TUITION"), panel);
    back.append(card);
    document.body.append(back);
    fill();
  };

  onAuthStateChanged(getAuth(getApp()), async user => {
    if (!user) return;
    const db = getFirestore(getApp());
    const me = (await getDoc(doc(db, "users", user.uid))).data() || {};
    const perm = (await getDoc(doc(db, "permissions", me.roleId + "_TUITION"))).data() || {};
    if (!perm.ona || bell.isConnected) return;
    owner = me.roleId === "OWNER";
    document.querySelector("header").append(bell);
    const listen = (n, use) => onSnapshot(collection(db, n), s => { use(s.docs.map(d => ({ id: d.id, ...d.data() }))); draw(); }, err => console.warn(n, err.code));
    listen("enrollments", r => enrols = r);
    listen("students", r => students = r);
    listen("attendance", r => records = r);
    if (owner) listen("payments", r => pays = r);
  });
})();
