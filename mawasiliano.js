// Kitufe cha Mawasiliano + kipazia; kinatumika kwenye kurasa zote
const WHATSAPP = "0716328888";
const NAMBA = ["0762524614", "0752423280"]; // Ujumbe na Piga
const intl = n => "+255" + n.slice(1);
const icon = d => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PIGA = '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>';
const UJUMBE = '<path d="M4 4h16v12H9l-5 4z"/>';
const WA = '<path d="M3 21l1.6-4.6A9 9 0 1 1 8 19.6z"/><path d="M9 8.5c0 4 2.500 6.5 6.500 6.5l.5-1.500-2-1-1 1c-1.500-.6-2.400-1.500-3-3l1-1-1-2z"/>';

document.head.insertAdjacentHTML("beforeend", `<style>
.mw{display:flex;gap:8px;align-items:center;justify-content:center}
#mwbox{width:100%;max-width:480px;margin:auto auto 0;border:0;border-radius:16px 16px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));background:var(--card);color:var(--ink)}
#mwbox::backdrop{background:#0009}
#mwbox .tatu{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#mwbox button,#mwbox a{display:flex;flex-direction:column;align-items:center;gap:4px;margin:0;padding:12px 4px;border:1px solid var(--line);border-radius:10px;background:none;color:var(--ink);font:inherit;text-decoration:none;width:100%}
#mwnamba a{margin-top:8px}
#mwbox #mwx{margin-top:12px;border:0}
</style>`);
document.body.insertAdjacentHTML("beforeend", `<dialog id="mwbox" aria-label="Mawasiliano">
<div class="tatu"><a data-k="wa" target="_blank" rel="noopener">${icon(WA)}WhatsApp</a>
<button type="button" data-k="sms">${icon(UJUMBE)}Ujumbe</button>
<button type="button" data-k="tel">${icon(PIGA)}Piga</button></div>
<div id="mwnamba"></div><button type="button" id="mwx">✕ Funga</button></dialog>`);

const box = document.getElementById("mwbox"), list = document.getElementById("mwnamba");
const salamu = () => window.dsNani ? "Habari, mimi ni " + window.dsNani + ". " : "";
for (const b of document.querySelectorAll("[data-mawasiliano]")) {
  b.classList.add("mw");
  b.innerHTML = icon(PIGA) + "Mawasiliano";
  b.onclick = () => {
    list.replaceChildren();
    box.querySelector('[data-k="wa"]').href = "https://wa.me/" + intl(WHATSAPP).slice(1) + "?text=" + encodeURIComponent(salamu());
    box.showModal();
  };
}
for (const k of ["sms", "tel"]) box.querySelector(`[data-k="${k}"]`).onclick = () =>
  list.replaceChildren(...NAMBA.map(n => Object.assign(document.createElement("a"), {
    textContent: (k === "sms" ? "Tuma ujumbe: " : "Piga: ") + n,
    href: k + ":" + intl(n) + (k === "sms" && salamu() ? "?body=" + encodeURIComponent(salamu()) : "")
  })));
document.getElementById("mwx").onclick = () => box.close();
box.onclick = e => { if (e.target === box) box.close(); };
