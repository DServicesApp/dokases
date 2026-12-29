// Profile ya huduma zote; inapakiwa na nav.js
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
