/* ABCE Consultant LDA: language, theme, catalogue and quotation request. Content lives in content.js. */
(() => {
  "use strict";
  const D = window.ABCE, T = window.ABCE_TEXT, root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const slug = (s) => fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const icon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  let lang = root.lang === "en" ? "en" : "pt";
  const L = (pair) => pair[lang === "pt" ? 1 : 0];
  const U = (k, v = {}) => T.ui[lang][k].replace(/\{(\w+)\}/g, (_, x) => v[x]);

  /* ---------- Request state ---------- */
  const KEY = "abce-rfq-v2";
  let rfq = [];
  try {
    const saved = JSON.parse(store.get(KEY));
    if (Array.isArray(saved)) rfq = saved.filter((r) => r && r.id && Array.isArray(r.name) && Array.isArray(r.stream));
  } catch { /* ignore damaged data */ }
  const has = (id) => rfq.some((r) => r.id === id);

  /* ---------- Catalogue ---------- */
  const q = $("#q"), catalog = $("#catalog");
  const items = new Map();
  D.streams.forEach((s) => s.groups.forEach((g) => g.items.forEach((name) => {
    const id = `${s.id}:${slug(name[0])}`;
    items.set(id, { id, name, stream: s.short });
  })));
  const size = (s) => s.groups.reduce((n, g) => n + g.items.length, 0);
  let active = D.streams[0].id;

  function renderStreams() {
    const all = [{ id: "all", name: U("all"), n: items.size }, ...D.streams.map((s) => ({ id: s.id, name: L(s.short), n: size(s) }))];
    $("#streams").innerHTML = all.map((s) => `<button type="button" data-stream="${s.id}" aria-pressed="${s.id === active}">${esc(s.name)}<i>${s.n}</i></button>`).join("");
  }
  function mark(text, term) {
    const i = term ? fold(text).indexOf(term) : -1;
    return i < 0 ? esc(text) : `${esc(text.slice(0, i))}<mark>${esc(text.slice(i, i + term.length))}</mark>${esc(text.slice(i + term.length))}`;
  }
  const hit = (pair, term) => pair.some((x) => fold(x).includes(term));
  const state = (on) => (on ? `${icon("check")}${U("inRequest")}` : `${icon("plus")}${U("add")}`);

  function renderCatalog() {
    const term = fold(q.value.trim());
    let shown = 0;
    catalog.innerHTML = D.streams.filter((s) => term || active === "all" || s.id === active).map((s) => {
      const groups = s.groups.map((g) => {
        const whole = !term || hit(g.name, term) || hit(s.name, term);
        const list = g.items.filter((it) => whole || hit(it, term));
        shown += list.length;
        return !list.length ? "" : `<div class="group"><h4>${mark(L(g.name), term)}</h4>${L(g.note) ? `<p>${esc(L(g.note))}</p>` : ""}<ul>${list.map((it) => {
          const id = `${s.id}:${slug(it[0])}`;
          return `<li><button type="button" class="item" data-id="${id}" aria-pressed="${has(id)}"><span>${mark(L(it), term)}</span><em>${state(has(id))}</em></button></li>`;
        }).join("")}</ul></div>`;
      }).join("");
      const img = s.image && !term ? `<img src="assets/img/${s.image}-480.webp" width="180" height="108" loading="lazy" alt="${esc(L(s.imageAlt))}">` : "";
      return groups && `<article class="stream"><div class="stream-top"><div><h3>${mark(L(s.name), term)}</h3><p>${s.standards.map((x) => esc(L(x))).join(", ")}</p></div>${img}</div><div class="groups">${groups}</div></article>`;
    }).join("");
    $("#none").hidden = !(term && !shown);
    $$(".term").forEach((e) => { e.textContent = q.value.trim(); });
    $("#catStatus").textContent = term ? (shown ? U(shown === 1 ? "match1" : "matches", { n: shown }) : U("noMatches")) : "";
  }
  function search(term) {
    q.value = term;
    active = term.trim() ? "all" : D.streams[0].id;
    renderStreams(); renderCatalog();
  }
  $("#streams").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    active = b.dataset.stream; q.value = "";
    renderStreams(); renderCatalog();
    $(`#streams [data-stream="${active}"]`).focus();
  });
  let wait;
  q.addEventListener("input", () => { clearTimeout(wait); wait = setTimeout(() => search(q.value), 120); });
  catalog.addEventListener("click", (e) => {
    const b = e.target.closest(".item"); if (!b) return;
    has(b.dataset.id) ? remove(b.dataset.id) : add(items.get(b.dataset.id));
  });
  $("#addCustom").addEventListener("click", () => {
    const t = q.value.trim(); if (!t) return;
    const name = t[0].toUpperCase() + t.slice(1);
    add({ id: `custom:${slug(name) || Date.now()}`, name: [name, name], stream: [T.ui.en.special, T.ui.pt.special] });
    search(""); q.focus();
  });

  /* ---------- Hero search ---------- */
  function jump(term) { search(term); $("#products").scrollIntoView(); q.focus({ preventScroll: true }); }
  $("#find").addEventListener("submit", (e) => { e.preventDefault(); jump($("#findInput").value); });
  const suggestions = ["piping:flanges", "rigging:heavy-duty-shackles", "civil:bitumen", "electrical:high-voltage-cables"].map((id) => items.get(id));
  function renderTry() { $("#tryList").innerHTML = suggestions.map((s) => `<button type="button">${esc(L(s.name))}</button>`).join(""); }
  $("#tryList").addEventListener("click", (e) => { if (e.target.matches("button")) jump(e.target.textContent); });

  /* ---------- Request list ---------- */
  function add(item) {
    if (has(item.id)) return;
    rfq.push({ qty: "", ...item });
    update(U("added", { x: L(item.name) }));
  }
  function remove(id) {
    const before = [...rfq], it = rfq.find((r) => r.id === id);
    rfq = rfq.filter((r) => r.id !== id);
    update(U("removed", { x: L(it.name) }), before);
  }
  function update(msg, before) { store.set(KEY, JSON.stringify(rfq)); renderRequest(); toast(msg, before); }

  function renderRequest() {
    const n = rfq.length;
    $$("[data-count]").forEach((c) => { c.textContent = n; c.classList.toggle("zero", !n); });
    $$("[data-when]").forEach((e) => { e.hidden = (e.dataset.when === "full") !== n > 0; });
    $$("[data-rows]").forEach((box) => {
      box.innerHTML = rfq.map((r) => {
        const name = L(r.name);
        return `<div class="row" data-id="${esc(r.id)}"><b>${esc(name)}<small>${esc(L(r.stream))}</small></b><input value="${esc(r.qty)}" placeholder="${U("qty")}" aria-label="${esc(U("qtyFor", { x: name }))}" autocomplete="off"><button type="button" class="ico" aria-label="${esc(U("remove", { x: name }))}">${icon("x")}</button></div>`;
      }).join("");
    });
    $("#bar").hidden = !n;
    $$(".item", catalog).forEach((b) => {
      const on = has(b.dataset.id);
      if (String(on) === b.getAttribute("aria-pressed")) return;
      b.setAttribute("aria-pressed", on); $("em", b).innerHTML = state(on);
    });
  }
  $$("[data-rows]").forEach((box) => {
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const row = b.closest(".row"), i = [...box.children].indexOf(row);
      remove(row.dataset.id);
      // Keep keyboard focus in the list instead of dropping it to the top of the page.
      const next = box.children[Math.min(i, box.children.length - 1)];
      (next ? $("button", next) : box.closest("dialog") ? $("#panelX") : box.dataset.rows === "f" ? $("#notes") : q).focus({ preventScroll: true });
    });
    box.addEventListener("input", (e) => {
      const id = e.target.closest(".row").dataset.id;
      rfq.find((r) => r.id === id).qty = e.target.value;
      store.set(KEY, JSON.stringify(rfq));
      $$(".row").forEach((r) => { if (r.dataset.id === id && !r.contains(e.target)) $("input", r).value = e.target.value; });
    });
    // Enter in a quantity box must not submit the form.
    box.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) e.preventDefault(); });
  });
  $$("[data-clear]").forEach((b) => b.addEventListener("click", () => {
    const before = [...rfq]; rfq = []; panel.close(); update(U("cleared"), before);
  }));

  const panel = $("#panel");
  $("#bar").addEventListener("click", () => panel.showModal());
  $("#panelX").addEventListener("click", () => panel.close());
  $("#panelGo").addEventListener("click", () => panel.close());
  panel.addEventListener("click", (e) => { if (e.target === panel) panel.close(); });

  let toastTimer, undoTo;
  function toast(msg, before) {
    undoTo = before;
    $("#toast p").textContent = msg;
    $("#undo").textContent = U("undo"); $("#undo").hidden = !before;
    $("#toast").classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").classList.remove("on"), before ? 7000 : 3500);
  }
  $("#undo").addEventListener("click", () => {
    if (!undoTo) return;
    rfq = undoTo; undoTo = null;
    store.set(KEY, JSON.stringify(rfq)); renderRequest(); $("#toast").classList.remove("on");
  });

  /* ---------- Quotation form ---------- */
  const form = $("#rfq"), F = form.elements, val = (n) => F[n].value.trim();
  const checks = {
    name: () => !!val("name"),
    company: () => !!val("company"),
    email: () => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("email")),
    notes: () => rfq.length > 0 || !!val("notes"),
  };
  function show(n, ok) {
    ok ? F[n].removeAttribute("aria-invalid") : F[n].setAttribute("aria-invalid", "true");
    $(`#${n}-e`).hidden = ok;
  }
  function summary(bad) {
    $("#errs ul").innerHTML = bad.map((n) => `<li><a href="#${n}">${esc($(`#${n}-e`).textContent)}</a></li>`).join("");
    $("#errs").hidden = !bad.length;
  }
  Object.keys(checks).forEach((n) => {
    F[n].addEventListener("blur", () => { if (n !== "notes" && F[n].value) show(n, checks[n]()); });
    F[n].addEventListener("input", () => { if (checks[n]()) show(n, true); });
  });
  $("#errs").addEventListener("click", (e) => {
    const a = e.target.closest("a"); if (!a) return;
    e.preventDefault(); $(a.hash).focus();
  });
  function message() {
    const M = T.ui[lang].m, out = [M.title, ""];
    ["name", "company", "email", "phone", "site", "date"].forEach((n) => { if (val(n)) out.push(`${M[n]}: ${val(n)}`); });
    if (rfq.length) {
      out.push("", `${M.items}:`);
      rfq.forEach((r, i) => {
        const en = lang === "pt" && r.name[0] !== r.name[1] ? ` [${r.name[0]}]` : "";
        out.push(`${i + 1}. ${L(r.name)}${en}${r.qty ? ` | ${U("qty")}: ${r.qty}` : ""} (${L(r.stream)})`);
      });
    }
    if (val("notes")) out.push("", `${M.notes}:`, val("notes"));
    return out.join("\n");
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through */ }
    const t = document.createElement("textarea");
    t.value = text; t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch { /* unsupported */ }
    t.remove(); return ok;
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = Object.keys(checks).filter((n) => { const ok = checks[n](); show(n, ok); return !ok; });
    summary(bad);
    if (bad.length) { $("#errs").focus(); return; }
    const text = message(), via = e.submitter ? e.submitter.value : "email";
    if (via === "whatsapp") {
      window.open(`https://wa.me/${D.contact.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      toast(U("waOpen"));
    } else if (via === "copy") {
      toast(U(await copy(text) ? "copied" : "copyFail"));
    } else {
      location.href = `mailto:${D.contact.email}?subject=${encodeURIComponent(`${T.ui[lang].m.title}: ${val("company")}`)}&body=${encodeURIComponent(text)}`;
      toast(U("mailOpen"));
    }
  });

  /* ---------- Language, theme, navigation ---------- */
  function setLang(l) {
    lang = root.lang = l;
    const t = T[l];
    document.title = t["meta.title"];
    $("meta[name=description]").content = t["meta.desc"];
    $$("[data-i18n]").forEach((e) => { e.innerHTML = t[e.dataset.i18n]; });
    $$("[data-i18n-attr]").forEach((e) => { const [a, k] = e.dataset.i18nAttr.split(":"); e.setAttribute(a, t[k]); });
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === l));
    menu(false); renderStreams(); renderCatalog(); renderTry(); renderRequest();
    if (!$("#errs").hidden) summary(Object.keys(checks).filter((n) => !checks[n]()));
    root.classList.remove("swap");
  }
  $$("[data-lang]").forEach((b) => b.addEventListener("click", () => {
    store.set("abce-lang", b.dataset.lang);
    try { const u = new URL(location.href); u.searchParams.set("lang", b.dataset.lang); history.replaceState(null, "", u); } catch { /* file:// */ }
    setLang(b.dataset.lang);
  }));

  const themeBtn = $("#theme"), prefersDark = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : prefersDark.matches);
  const syncTheme = () => themeBtn.setAttribute("aria-pressed", isDark());
  themeBtn.addEventListener("click", () => { root.dataset.theme = isDark() ? "light" : "dark"; store.set("abce-theme", root.dataset.theme); syncTheme(); });
  prefersDark.addEventListener("change", syncTheme); syncTheme();

  const burger = $("#burger"), nav = $("#nav");
  function menu(open) {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", T[lang][open ? "nav.close" : "nav.menu"]);
    $("use", burger).setAttribute("href", open ? "#i-x" : "#i-menu");
  }
  burger.addEventListener("click", () => menu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { menu(false); burger.focus(); } });
  document.addEventListener("click", (e) => { if (!e.target.closest(".top")) menu(false); });

  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    const a = $(`#nav a[href="#${e.target.id}"]`);
    if (a) e.isIntersecting ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  }), { rootMargin: "-45% 0px -54% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));

  $("#clientList").innerHTML = D.clients.map((c) => `<li>${esc(c)}</li>`).join("");
  $("#year").textContent = new Date().getFullYear();
  F.date.min = new Date().toLocaleDateString("sv");
  setLang(lang);
})();
