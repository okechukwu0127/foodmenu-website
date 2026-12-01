// The blog's only JavaScript (~2 KB): cookie consent, videos that load on click,
// "Copy link", the search box and the contents list. Pages work without it.
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./blog.css";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

// ── Cookie consent (same choice and storage key as the main site) ─────────────
const CONSENT = "liberq-consent";
function applyConsent(choice) {
  const v = choice === "granted" ? "granted" : "denied";
  window.gtag?.("consent", "update", { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
  window.dataLayer?.push({ event: "consent_update", consent: v });
  if (v === "denied") {
    const host = location.hostname;
    const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
    document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => /^(_ga|_gid|_gat|_gcl)/.test(n))
      .forEach((n) => domains.forEach((d) => { document.cookie = `${n}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`; }));
  }
}
function cookieBanner() {
  if ($(".blog-cookie")) return;
  const box = document.createElement("div");
  box.className = "blog-cookie";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Cookie preferences");
  box.innerHTML =
    '<p>We use cookies to understand how people use our website and to measure our ads. Choose “Accept” to allow them or “Reject” to keep only the essentials. <a href="/privacy-policy">Privacy Policy</a></p>' +
    '<div class="blog-cookie-btns"><button type="button" class="blog-btn blog-btn--line blog-btn--sm" data-choice="denied">Reject</button><button type="button" class="blog-btn blog-btn--main blog-btn--sm" data-choice="granted">Accept</button></div>';
  box.addEventListener("click", (e) => {
    const choice = e.target.closest("[data-choice]")?.dataset.choice;
    if (!choice) return;
    store.set(CONSENT, choice);
    applyConsent(choice);
    box.remove();
  });
  document.body.append(box);
}
if (!store.get(CONSENT)) cookieBanner();
$("[data-cookie-settings]")?.addEventListener("click", cookieBanner);

// ── Header turns solid once you scroll ────────────────────────────────────────
const nav = $("[data-nav]");
if (nav) {
  const on = () => nav.classList.toggle("is-solid", scrollY > 24);
  on();
  addEventListener("scroll", on, { passive: true });
}
$$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });

// ── Videos: the player (and its cookies) only loads when someone presses play ──
document.addEventListener("click", (e) => {
  const play = e.target.closest(".blog-video-play");
  const box = play?.closest("[data-video]");
  if (!box) return;
  e.preventDefault();
  const id = encodeURIComponent(box.dataset.id);
  const src = box.dataset.video === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`
    : `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`;
  const frame = document.createElement("iframe");
  frame.src = src;
  frame.title = box.dataset.title || "Video";
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.allowFullscreen = true;
  box.replaceChildren(frame);
});

// ── Copy link ─────────────────────────────────────────────────────────────────
$$("[data-copy]").forEach((btn) => btn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(btn.dataset.copy);
    btn.classList.add("is-copied");
    btn.setAttribute("aria-label", "Link copied");
    btn.title = "Link copied";
    setTimeout(() => {
      btn.classList.remove("is-copied");
      btn.setAttribute("aria-label", "Copy link");
      btn.title = "Copy link";
    }, 1800);
  } catch { /* clipboard blocked: the share links still work */ }
}));

// ── Search: blog/search.json is fetched the first time someone uses the box ────
const form = $("[data-search]");
if (form) {
  const input = $("input", form);
  const list = $(".blog-search-results", form);
  let index = null;
  const load = async () => {
    if (index) return index;
    try {
      const res = await fetch("/blog/search.json", { cache: "no-cache" });
      index = res.ok ? await res.json() : [];
    } catch { index = []; }
    return index;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const render = async () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { list.hidden = true; return; }
    const words = q.split(/\s+/);
    const hits = (await load())
      .map((p) => {
        const title = p.t.toLowerCase();
        const text = `${title} ${p.s} ${p.g} ${p.x}`.toLowerCase();
        if (!words.every((w) => text.includes(w))) return null;
        return { p, score: words.filter((w) => title.includes(w)).length };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || b.p.d.localeCompare(a.p.d))
      .slice(0, 8);
    list.innerHTML = hits.length
      ? hits.map(({ p }) => `<li><a href="${esc(p.u)}"><strong>${esc(p.t)}</strong><span>${esc(p.s)}</span></a></li>`).join("")
      : '<li class="is-empty">No posts match that yet.</li>';
    list.hidden = false;
  };
  input.addEventListener("focus", load, { once: true });
  input.addEventListener("input", render);
  input.addEventListener("keydown", (e) => { if (e.key === "Escape") { list.hidden = true; input.blur(); } });
  form.addEventListener("submit", (e) => { e.preventDefault(); $("a", list)?.click(); });
  document.addEventListener("click", (e) => { if (!form.contains(e.target)) list.hidden = true; });
  const q = new URLSearchParams(location.search).get("q");
  if (q) { input.value = q; render(); }
}

// ── Contents list: highlights the section you're reading ──────────────────────
const toc = $(".blog-toc");
if (toc && "IntersectionObserver" in window) {
  const links = new Map($$("a", toc).map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const seen = new Set();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
    const current = [...links.keys()].find((id) => seen.has(id));
    if (current) links.forEach((a, id) => a.classList.toggle("is-on", id === current));
  }, { rootMargin: "-80px 0px -60% 0px" });
  links.forEach((_, id) => { const h = document.getElementById(id); if (h) io.observe(h); });
}
