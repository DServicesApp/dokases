// nav.js v3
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

// kipengele cha ukurasa uliopo
window.NAV_MODULE = location.pathname.includes("usaidizi") ? "USAIDIZI"
  : new URLSearchParams(location.search).get("eneo") || "TUITION";

(function () {
  if (NAV_MODULE !== "TUITION") return;
  const owner = localStorage.getItem("role") === "OWNER";
  const items = [["nyumbani.html", "Nyumbani"], ["tuition.html", "Wanafunzi"], ["mahudhurio.html", "Mahudhurio"],
    ["malipo.html", "Malipo", 1], ["matumizi.html", "Matumizi", 1], ["ratiba.html", "Ratiba"], ["taarifaelimu.html", "Taarifa", 1], ["watumishi.html?eneo=TUITION", "Watumishi", 1]];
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

// Profile na Taarifa (🔔) za huduma zote
(async function () {
  const base = "https://www.gstatic.com/firebasejs/12.0.0/firebase-";
  const { getApps, getApp } = await import(base + "app.js");
  const { getAuth, onAuthStateChanged, signOut, EmailAuthProvider, reauthenticateWithCredential, updatePassword } = await import(base + "auth.js");
  const { getFirestore, doc, getDoc, collection, onSnapshot } = await import(base + "firestore.js");
  while (!getApps().length) await new Promise(r => setTimeout(r, 50));
  const auth = getAuth(getApp());
  const module = NAV_MODULE;
  const make = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };
  const el = (tag, text = "", css = "") => { const n = document.createElement(tag); n.textContent = text; n.style.cssText = css; return n; };
  const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  const nice = s => s.split("-").reverse().join("/");

  document.head.append(make(`<style>
header{position:relative;padding-right:64px}
header>a:first-child{margin:0 88px 0 0;line-height:36px}
#me,#bell{position:absolute;top:8px;width:36px;height:36px;margin:0;padding:0;border:0;border-radius:50%}
#me{right:10px;background:#fff;color:#0f6b5c}
#bell{right:54px;background:none;font-size:20px}
#bell span{position:absolute;top:0;right:0;min-width:17px;border-radius:9px;background:#b3261e;color:#fff;font-size:11px;line-height:17px}
.over{position:fixed;inset:0;background:#0009;z-index:20;padding:16px;overflow:auto}
.sheet{position:relative;max-width:380px;margin:40px auto;background:var(--card);color:var(--ink);border-radius:12px;padding:16px}
.sheet .x{position:absolute;top:6px;right:6px;width:40px;margin:0;padding:6px}
#toka{display:block;width:140px;margin:14px auto 0;background:#b3261e}
</style>`));

  // kila kipengele: collections zake na namna ya kuhesabu taarifa
  const TAARIFA = {
    TUITION: async owner => {
      const { hesabu } = await import("./ada.js");
      return {
        cols: ["enrollments", "students", "attendance", ...(owner ? ["payments"] : [])],
        build: d => {
          const now = new Date(), today = iso(now), items = [];
          const enrols = d.enrollments || [], records = d.attendance || [];
          const name = id => { const s = (d.students || []).find(x => x.id === id) || {}; return ((s.jinaLaKwanza || "") + " " + (s.jinaLaMwisho || "")).trim(); };
          const active = enrols.filter(e => e.hali === "ACTIVE" && Number(e.mwakaWaMasomo) === now.getFullYear());
          if (now.getDay() !== 0) for (const darasa of new Set(active.map(e => e.darasa))) {
            if (!records.some(r => r.tarehe === today && r.darasa === darasa)) items.push(["Mahudhurio ya leo hayajawekwa: " + darasa, "mahudhurio.html"]);
          }
          const sorted = [...records].sort((a, b) => b.tarehe.localeCompare(a.tarehe));
          for (const e of active) {
            const last = sorted.map(r => r.hali?.[e.studentId]).filter(Boolean).slice(0, 3);
            if (last.length === 3 && last.every(h => h === "HAYUPO")) items.push([name(e.studentId) + " amekosa siku 3 mfululizo", "mahudhurio.html"]);
          }
          if (owner) {
            const fees = hesabu(enrols, d.payments || []);
            const owing = fees.filter(x => x.deni > 0);
            if (owing.length) items.push([`Wanafunzi ${owing.length} wana deni la ada`, "malipo.html"]);
            for (const x of fees.filter(x => x.karibu)) items.push([`Ada inakaribia: ${name(x.studentId)}, ${x.karibu.toLocaleDateString("en-GB")}`, "malipo.html"]);
          }
          return items;
        }
      };
    },
    USAIDIZI: async owner => ({
      cols: ["usaidiziMaombi"],
      build: d => {
        const limit = new Date();
        limit.setDate(limit.getDate() + 3);
        const today = iso(new Date()), soon = iso(limit), items = [];
        const done = r => ["IMEKAMILIKA", "IMEPOKELEWA"].includes(r.hali);
        const add = text => items.push([text, "usaidizi.html"]);
        const rows = d.usaidiziMaombi || [];
        for (const r of rows) if (r.hali === "ODA MPYA") add(`Oda mpya: ${r.namba} · ${r.mteja}`);
        for (const r of rows) if (!done(r) && r.mwisho && r.mwisho <= soon)
          add(`${r.mwisho < today ? "Tarehe imepita" : "Tarehe inakaribia"}: ${r.namba} · ${r.mteja}, ${nice(r.mwisho)}`);
        if (owner) for (const r of rows) {
          const deni = Number(r.gharama || 0) - (r.malipo || []).reduce((t, x) => t + Number(x.kiasi || 0), 0);
          if (done(r) && deni > 0) add(`Deni: ${r.namba} · ${r.mteja}, TSh ${deni.toLocaleString("en-US")}`);
        }
        return items;
      }
    })
  };

  function sheet(title, html) {
    const back = make(`<div class="over"><div class="sheet"><button type="button" class="x" aria-label="Funga">X</button><strong></strong>${html}</div></div>`);
    back.querySelector("strong").textContent = title;
    back.querySelector(".x").onclick = () => back.remove();
    document.body.append(back);
    return back;
  }

  function profile(user, me) {
    const k = make(`<button type="button" id="me" aria-label="Profile"></button>`);
    k.textContent = (me.jina || user.email || "?")[0].toUpperCase();
    k.onclick = () => {
      const box = sheet(me.jina || user.email, `<div></div><form>
<label>Nenosiri la sasa<input type="password" name="old" autocomplete="current-password" required></label>
<label>Nenosiri jipya<input type="password" name="a" autocomplete="new-password" minlength="6" required></label>
<label>Rudia jipya<input type="password" name="b" autocomplete="new-password" required></label>
<p role="status"></p><button>Hifadhi</button><button type="button" id="toka">Toka</button></form>`);
      const form = box.querySelector("form"), status = form.querySelector("p");
      form.previousElementSibling.textContent = me.roleId || "";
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
    document.querySelector("header").append(k);
  }

  async function bell(db, owner) {
    const button = make(`<button type="button" id="bell" aria-label="Taarifa">🔔<span hidden></span></button>`);
    const badge = button.querySelector("span");
    let items = [], problem = "", panel = null;
    const fill = () => {
      panel.replaceChildren(...items.map(([text, href]) => {
        const a = el("a", text, "display:block;color:inherit;text-decoration:none;padding:10px 0;border-top:1px solid var(--line)");
        a.href = href;
        return a;
      }));
      if (problem) panel.append(el("p", "Hitilafu: " + problem));
      else if (!items.length) panel.append(el("p", "Hakuna taarifa kwa sasa."));
    };
    const update = () => {
      badge.textContent = problem ? "!" : items.length > 99 ? "99+" : items.length;
      badge.hidden = !problem && !items.length;
      if (panel?.isConnected) fill();
    };
    const fail = e => { problem = e.code || e.message; update(); };
    button.onclick = () => { panel = sheet("Taarifa · " + module, "<div></div>").querySelector("strong").nextElementSibling; fill(); };
    // kengele inawekwa kwanza, hata data ikishindikana
    document.querySelector("header").append(button);
    try {
      const { cols, build } = await TAARIFA[module](owner);
      const data = {};
      for (const n of cols) onSnapshot(collection(db, n), s => {
        data[n] = s.docs.map(d => ({ id: d.id, ...d.data() }));
        try { items = build(data); update(); } catch (e) { fail(e); }
      }, fail);
    } catch (e) { fail(e); }
  }

  onAuthStateChanged(auth, async user => {
    if (!user || document.getElementById("me")) return;
    const db = getFirestore(getApp());
    const me = (await getDoc(doc(db, "users", user.uid))).data() || {};
    profile(user, me);
    if (!TAARIFA[module] || document.getElementById("bell")) return;
    const owner = me.roleId === "OWNER";
    if (!owner) {
      const perm = (await getDoc(doc(db, "permissions", me.roleId + "_" + module))).data() || {};
      if (!perm.ona) return;
    }
    bell(db, owner);
  });
})().catch(e => {
  const note = document.createElement("small");
  note.textContent = "nav.js: " + e.message;
  document.querySelector("header")?.append(note);
});