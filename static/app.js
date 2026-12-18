(() => {
  "use strict";
  const CFG = JSON.parse(document.body.dataset.cfg);

  /* ---------- use the viewer's own location (from their device clock) ---------- */
  // "You" = whoever has the page open. Falls back to the configured place
  // if the browser can't tell us its time zone.
  try {
    const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (deviceTz) {
      CFG.her.tz = deviceTz;
      // "America/New_York" -> "New York"; "Asia/Bangkok" -> "Bangkok"
      CFG.her.label = deviceTz.split("/").pop().replace(/_/g, " ");
    }
  } catch (_) {}
  const herLabel = document.querySelector("#herLabel");
  if (herLabel) herLabel.textContent = "in " + CFG.her.label;
  const $ = (s, el = document) => el.querySelector(s);
  const KEY = "cat-clock:v1";

  /* ---------- saved settings (this device only) ---------- */
  let state = { cats: [], theme: "blush", hour12: true, front: false };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...state, ...JSON.parse(raw) };
  } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} };

  /* ---------- cats ---------- */
  const INK = "#4a3550";
  const CATS = [
    { id: "ginger",   fur: "#f7a65a", patch: "#e58a3c", belly: "#ffe5c9", eyes: "open",   stripes: true, extra: "bell" },
    { id: "cloud",    fur: "#ffffff", belly: "#f6eefa", eyes: "happy", extra: "bow" },
    { id: "smoky",    fur: "#a9b0c3", patch: "#8d95ab", belly: "#e4e7f0", eyes: "sleepy", stripes: true },
    { id: "midnight", fur: "#3f3858", belly: "#55496e", eyes: "open", eyeColor: "#ffd25e", extra: "scarf" },
    { id: "calico",   fur: "#ffffff", patch: "#f7a65a", patch2: "#5a5068", belly: "#fff7ee", eyes: "open", calico: true },
    { id: "biscuit",  fur: "#f4e3c8", points: "#7a5646", belly: "#fff3df", eyes: "open", eyeColor: "#6ec6ff", extra: "bell" },
  ];
  let uid = 0;

  function catSVG(s) {
    const u = "c" + (++uid);
    const earFill = s.points || s.fur;
    const pawFill = s.points || s.fur;
    const st = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`;

    let eyes;
    if (s.eyes === "happy") {
      eyes = `<path d="M44 52q5-8 10 0M66 52q5-8 10 0" stroke="#3a2e3f" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else if (s.eyes === "sleepy") {
      eyes = `<path d="M44 50q5 6 10 0M66 50q5 6 10 0" stroke="#3a2e3f" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else if (s.eyeColor) {
      const eye = (x) => `<ellipse cx="${x}" cy="50" rx="5.2" ry="5.6" fill="${s.eyeColor}" stroke="#3a2e3f" stroke-width="1.2"/><ellipse cx="${x}" cy="50" rx="1.8" ry="4.2" fill="#3a2e3f"/><circle cx="${x + 1.6}" cy="48" r="1.3" fill="#fff"/>`;
      eyes = eye(49) + eye(71);
    } else {
      const eye = (x) => `<ellipse cx="${x}" cy="50" rx="4" ry="5" fill="#3a2e3f"/><circle cx="${x + 1.3}" cy="48.2" r="1.5" fill="#fff"/>`;
      eyes = eye(49) + eye(71);
    }

    const neck =
      s.extra === "scarf"
        ? `<path d="M36 72q24 14 48 0l2 9q-26 14-52 0z" fill="#7dd3c0" ${st}/><path d="M72 82l4 17 9-3-3-15z" fill="#7dd3c0" ${st}/>`
        : s.extra === "bell"
        ? `<path d="M38 73q22 11 44 0" stroke="#ff6fa1" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="82" r="4.6" fill="#ffd25e" stroke="#c98f1e" stroke-width="1.4"/>`
        : "";
    const bow = s.extra === "bow"
      ? `<path d="M84 30l-12-8v16z M84 30l12-8v16z" fill="#ff6fa1" ${st}/><circle cx="84" cy="30" r="3.6" fill="#ff9db5"/>` : "";
    const stripes = s.stripes
      ? `<path d="M60 23v9M51 25l2 7M69 25l-2 7" stroke="${s.patch}" stroke-width="3.2" stroke-linecap="round"/>` : "";
    const mask = s.points ? `<ellipse cx="60" cy="59" rx="14" ry="9" fill="${s.points}" opacity=".7"/>` : "";
    const calicoBody = s.calico
      ? `<g clip-path="url(#${u}b)"><ellipse cx="86" cy="94" rx="14" ry="16" fill="${s.patch2}"/><ellipse cx="38" cy="100" rx="10" ry="10" fill="${s.patch}"/></g>` : "";
    const calicoHead = s.calico
      ? `<g clip-path="url(#${u}h)"><circle cx="40" cy="36" r="14" fill="${s.patch}"/><circle cx="82" cy="34" r="11" fill="${s.patch2}"/></g>` : "";

    return `<svg viewBox="0 0 120 120" role="img" aria-label="Cat sticker" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="${u}h"><ellipse cx="60" cy="48" rx="30" ry="26"/></clipPath>
    <clipPath id="${u}b"><ellipse cx="60" cy="90" rx="30" ry="26"/></clipPath>
  </defs>
  <path d="M90 102C118 100 118 66 100 62" stroke="${INK}" stroke-width="15" fill="none" stroke-linecap="round"/>
  <path d="M90 102C118 100 118 66 100 62" stroke="${s.points || s.fur}" stroke-width="10" fill="none" stroke-linecap="round"/>
  <ellipse cx="60" cy="90" rx="30" ry="26" fill="${s.fur}" ${st}/>
  <ellipse cx="60" cy="98" rx="15" ry="15" fill="${s.belly}"/>
  ${calicoBody}
  ${neck}
  <ellipse cx="47" cy="112" rx="9.5" ry="6" fill="${pawFill}" ${st}/>
  <ellipse cx="73" cy="112" rx="9.5" ry="6" fill="${pawFill}" ${st}/>
  <path d="M33 40L36 9L59 27z" fill="${earFill}" ${st}/>
  <path d="M87 40L84 9L61 27z" fill="${earFill}" ${st}/>
  <path d="M39 32L40 18L51 27z" fill="#ffb3c6"/>
  <path d="M81 32L80 18L69 27z" fill="#ffb3c6"/>
  <ellipse cx="60" cy="48" rx="30" ry="26" fill="${s.fur}" ${st}/>
  ${calicoHead}
  ${stripes}
  ${mask}
  ${eyes}
  <path d="M56.5 57h7l-3.5 4.2z" fill="#ff8fa8"/>
  <path d="M60 61.2q-3.5 4.6-8 2M60 61.2q3.5 4.6 8 2" stroke="#3a2e3f" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <circle cx="41" cy="60" r="5" fill="#ff9db5" opacity=".5"/>
  <circle cx="79" cy="60" r="5" fill="#ff9db5" opacity=".5"/>
  <path d="M33 56l-14-3M33 61l-14 3M87 56l14-3M87 61l14 3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  ${bow}
</svg>`;
  }

  /* ---------- clocks ---------- */
  const fmtCache = {};
  const fmt = (key, make) => (fmtCache[key] ||= make());

  function view(tz, now) {
    const t = fmt(`t|${tz}|${state.hour12}`, () => new Intl.DateTimeFormat("en-GB", {
      timeZone: tz, hour: state.hour12 ? "numeric" : "2-digit", minute: "2-digit",
      hourCycle: state.hour12 ? "h12" : "h23",
    }));
    const tp = Object.fromEntries(t.formatToParts(now).map((x) => [x.type, x.value]));
    const w = fmt(`w|${tz}`, () => new Intl.DateTimeFormat("en-GB", {
      timeZone: tz, year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", hourCycle: "h23",
    }));
    const wp = Object.fromEntries(w.formatToParts(now).map((x) => [x.type, x.value]));
    const hour = Number(wp.hour) % 24;
    const date = fmt(`d|${tz}`, () => new Intl.DateTimeFormat("en-GB", {
      timeZone: tz, weekday: "long", day: "numeric", month: "long",
    })).format(now);
    return {
      time: `${tp.hour}:${tp.minute}`,
      ampm: state.hour12 ? (tp.dayPeriod || "").toLowerCase() : "",
      hour, date,
      wall: Date.UTC(+wp.year, +wp.month - 1, +wp.day, hour, +wp.minute),
    };
  }

  const phaseOf = (h) => (h >= 6 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 20 ? "dusk" : "night");
  const greetOf = (h) =>
    h >= 5 && h < 12 ? "Good morning" : h >= 12 && h < 17 ? "Good afternoon" : h >= 17 && h < 21 ? "Good evening" : "Sleepy time";
  const awake = (h) => h >= 8 && h < 22;

  function paint(card, v) {
    $(".t", card).textContent = v.time;
    $(".ampm", card).textContent = v.ampm;
    $(".date", card).textContent = v.date;
    $(".greet", card).textContent = greetOf(v.hour);
    card.dataset.phase = phaseOf(v.hour);
  }

  function tick() {
    const now = new Date();
    const her = view(CFG.her.tz, now);
    const him = view(CFG.him.tz, now);
    paint($("#cardHer"), her);
    paint($("#cardHim"), him);

    const diff = (her.wall - him.wall) / 3.6e6;
    const n = Math.abs(diff);
    const nTxt = Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, "");
    $("#gapNum").textContent = n === 0 ? "0" : nTxt;
    $("#gapUnit").textContent = n === 1 ? "hour" : "hours";
    $("#gapText").textContent =
      n === 0 ? "Same time!" : `You’re ${diff > 0 ? "ahead of" : "behind"} ${CFG.him.label}`;

    let msg;
    if (awake(her.hour) && awake(him.hour)) msg = "\u00a0";
    else if (!awake(her.hour) && awake(him.hour)) msg = "It’s sleepy time for you";
    else if (awake(her.hour) && !awake(him.hour)) msg = `It’s night in ${CFG.him.label}, so ${CFG.yourName} is probably asleep`;
    else msg = "You should both be asleep right now";
    $("#status").textContent = msg;
  }

  /* ---------- cat stage ---------- */
  const stage = $("#stage");
  let editing = false;
  let selected = null;
  let drag = null;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const find = (id) => state.cats.find((c) => c.id === id);

  function place(el, c) {
    el.style.left = c.x + "%";
    el.style.top = c.y + "%";
    el.style.width = c.size + "px";
    el.style.setProperty("--flip", c.flip ? -1 : 1);
  }

  function renderCats(popId) {
    stage.innerHTML = "";
    for (const c of state.cats) {
      const style = CATS.find((s) => s.id === c.style) || CATS[0];
      const el = document.createElement("div");
      el.className = "cat" + (c.id === selected ? " selected" : "") + (c.id === popId ? " pop" : "");
      el.dataset.id = c.id;
      el.tabIndex = editing ? 0 : -1;
      el.innerHTML = `<div class="cat-inner">${catSVG(style)}</div>`;
      place(el, c);
      stage.appendChild(el);
    }
    syncActions();
  }

  function syncActions() {
    for (const id of ["smaller", "bigger", "flip", "remove"]) $("#" + id).disabled = !selected;
    $("#hint").textContent = selected
      ? "Drag to move. Use the buttons below to resize, flip or remove."
      : state.cats.length
      ? "Tap a cat to select it, or add another."
      : "Tap a cat to add it, then drag it where you like.";
  }

  function select(id) {
    selected = id;
    for (const el of stage.children) el.classList.toggle("selected", el.dataset.id === id);
    syncActions();
  }

  function addCat(styleId) {
    const c = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      style: styleId,
      x: 30 + Math.random() * 40,
      y: 22 + Math.random() * 30,
      size: 96,
      flip: Math.random() < 0.5,
    };
    state.cats.push(c);
    selected = c.id;
    save();
    renderCats(c.id);
  }

  stage.addEventListener("pointerdown", (e) => {
    if (!editing) return;
    const el = e.target.closest(".cat");
    if (!el) return select(null);
    e.preventDefault();
    const c = find(el.dataset.id);
    select(c.id);
    el.setPointerCapture(e.pointerId);
    const r = stage.getBoundingClientRect();
    drag = { id: c.id, el, dx: e.clientX - (c.x / 100) * r.width, dy: e.clientY - (c.y / 100) * r.height };
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const c = find(drag.id);
    const r = stage.getBoundingClientRect();
    c.x = clamp(((e.clientX - drag.dx) / r.width) * 100, 0, 100);
    c.y = clamp(((e.clientY - drag.dy) / r.height) * 100, 0, 100);
    place(drag.el, c);
  });
  const endDrag = () => { if (drag) { drag = null; save(); } };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  stage.addEventListener("keydown", (e) => {
    const c = selected && find(selected);
    if (!c) return;
    const step = e.shiftKey ? 5 : 1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      c.x = clamp(c.x + moves[e.key][0], 0, 100);
      c.y = clamp(c.y + moves[e.key][1], 0, 100);
      place(stage.querySelector(`[data-id="${c.id}"]`), c);
      save();
    } else if (e.key === "Delete" || e.key === "Backspace") {
      $("#remove").click();
    }
  });

  /* ---------- controls ---------- */
  function setEditing(on) {
    editing = on;
    document.body.classList.toggle("editing", on);
    $("#sheet").inert = !on;
    $("#decorate").setAttribute("aria-expanded", String(on));
    if (!on) selected = null;
    renderCats();
    if (on) $("#done").focus({ preventScroll: true });
    else $("#decorate").focus({ preventScroll: true });
  }
  $("#decorate").addEventListener("click", () => setEditing(true));
  $("#done").addEventListener("click", () => setEditing(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && editing) setEditing(false); });

  const withSelected = (fn) => () => {
    const c = selected && find(selected);
    if (!c) return;
    fn(c);
    save();
    renderCats();
  };
  $("#smaller").addEventListener("click", withSelected((c) => (c.size = Math.max(44, Math.round(c.size / 1.2)))));
  $("#bigger").addEventListener("click", withSelected((c) => (c.size = Math.min(280, Math.round(c.size * 1.2)))));
  $("#flip").addEventListener("click", withSelected((c) => (c.flip = !c.flip)));
  $("#remove").addEventListener("click", () => {
    state.cats = state.cats.filter((c) => c.id !== selected);
    selected = null;
    save();
    renderCats();
  });

  let clearTimer;
  $("#clear").addEventListener("click", (e) => {
    const b = e.currentTarget;
    if (b.dataset.armed) {
      state.cats = [];
      selected = null;
      save();
      renderCats();
      b.textContent = "Clear all cats";
      delete b.dataset.armed;
      clearTimeout(clearTimer);
    } else {
      b.dataset.armed = "1";
      b.textContent = "Tap again to clear";
      clearTimer = setTimeout(() => { b.textContent = "Clear all cats"; delete b.dataset.armed; }, 3000);
    }
  });

  // cat chips
  for (const s of CATS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.setAttribute("aria-label", `Add a ${s.id} cat`);
    b.innerHTML = catSVG(s);
    b.addEventListener("click", () => addCat(s.id));
    $("#catChips").appendChild(b);
  }

  // themes
  const THEMES = {
    blush: "linear-gradient(160deg,#ffe3ec,#ffd6c2 55%,#fff1d6)",
    lavender: "linear-gradient(160deg,#e8deff,#d5e7ff)",
    mint: "linear-gradient(160deg,#d8f5e6,#cfeff7)",
    sunny: "linear-gradient(160deg,#fff3c4,#ffe0e6)",
    night: "linear-gradient(160deg,#1e1b3f,#3b2e63)",
  };
  function applyTheme() {
    document.body.dataset.theme = THEMES[state.theme] ? state.theme : "blush";
    for (const b of $("#themeChips").children) b.setAttribute("aria-pressed", String(b.dataset.theme === state.theme));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = { blush: "#ffd6c2", lavender: "#e1e3ff", mint: "#d2f2ee", sunny: "#ffe9d2", night: "#2a2252" }[state.theme] || "#ffd6c2";
  }
  for (const [name, grad] of Object.entries(THEMES)) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "swatch";
    b.dataset.theme = name;
    b.style.background = grad;
    b.setAttribute("aria-label", `${name} background`);
    b.addEventListener("click", () => { state.theme = name; save(); applyTheme(); });
    $("#themeChips").appendChild(b);
  }

  // cats in front / behind
  $("#front").checked = !!state.front;
  document.body.classList.toggle("cats-front", !!state.front);
  $("#front").addEventListener("change", (e) => {
    state.front = e.target.checked;
    document.body.classList.toggle("cats-front", state.front);
    save();
  });

  // 12h / 24h
  function syncFmt() { $("#fmt").textContent = state.hour12 ? "12h" : "24h"; }
  $("#fmt").addEventListener("click", () => { state.hour12 = !state.hour12; save(); syncFmt(); tick(); });

  /* ---------- go ---------- */
  applyTheme();
  syncFmt();
  renderCats();
  tick();
  setInterval(tick, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
})();