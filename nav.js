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
