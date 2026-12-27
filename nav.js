(function () {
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
