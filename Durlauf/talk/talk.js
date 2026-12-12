/* Leimar talk: slide engine (fragments, footer, notes, theme, print) + interactive figures.
   Keys: → / Space / PageDown next · ← / PageUp back · Shift+→/← skip slide · Home/End · T theme · N speaker notes · F full screen.
   URL: #12 slide 12 · #12.3 slide 12 after 3 steps · ?all every step visible · ?noanim no transitions. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const T = window.T = { stage: {}, figs: {} };
  const P = new URLSearchParams(location.search), ALL = P.has("all");
  const fmt = (x, d = 2) => { const v = Math.round(x * 10 ** d) / 10 ** d; return String(v).replace(/^-/, "−"); };
  const f2 = x => fmt(x, 2), f3 = x => fmt(x, 3);
  const DELIM = [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }];
  const tex = el => { if (window.renderMathInElement && el) renderMathInElement(el, { delimiters: DELIM, throwOnError: false, trust: true, strict: false }); };
  T.tex = tex;
  const ID = document.documentElement.lang === "id", tr = (e, i) => ID ? i : e; T.tr = tr;

  /* ---------- drawing helpers (SVG viewBox units; figures scale ~1.5× on the slide) ---------- */
  const ILL = `<span class="badge ill">${tr("our illustration · not in the article", "ilustrasi kami · tidak ada di artikel")}</span>`;
  const svg = (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" font-family="Source Sans 3, Noto Sans, system-ui, sans-serif" font-size="16">${s}</svg>`;
  const txt = (x, y, t, c = "var(--fg)", o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anc || "middle"}" style="fill:${c};paint-order:stroke;stroke:var(--card);stroke-width:4px" font-size="${o.size || 16}" font-weight="${o.b ? 700 : 400}">${t}</text>`;
  const box = (x, y, w, h, t, c = "var(--line)", o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" style="fill:${o.fill || "var(--card)"};stroke:${c};stroke-width:${o.sw || 2.5}"/>` +
    String(t).split("|").map((l, k, a) => `<text x="${x + w / 2}" y="${y + h / 2 + 5.5 + (k - (a.length - 1) / 2) * 19}" text-anchor="middle" style="fill:var(--fg)" font-size="${o.size || 16}" font-weight="${o.b ? 700 : 400}">${l}</text>`).join("");
  const arr = (x1, y1, x2, y2, c = "var(--mut)", o = {}) => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 12 * Math.cos(a), hy = y2 - 12 * Math.sin(a), p = d => `${hx + 6.5 * Math.cos(a + d)},${hy + 6.5 * Math.sin(a + d)}`;
    return `<line x1="${x1}" y1="${y1}" x2="${hx}" y2="${hy}" style="stroke:${c};stroke-width:${o.w || 2.6}${o.dash ? ";stroke-dasharray:6 5" : ""}"/><polygon points="${x2},${y2} ${p(Math.PI / 2)} ${p(-Math.PI / 2)}" style="fill:${c}"/>`; };
  const curve = (x1, y1, x2, y2, bend, c, lab, o = {}) => { const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend, t = .92, ex = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, ey = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2;
    return `<path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" style="fill:none;stroke:${c};stroke-width:2.6"/>` + arr(ex, ey, x2, y2, c) + (lab ? txt((x1 + x2) / 2 - (y2 - y1) * bend / 2, (y1 + y2) / 2 + (x2 - x1) * bend / 2 + 5 + (o.dy || 0), lab, c, { size: o.size || 16, b: 1 }) : ""); };
  const fig = (title, body, cap) => `<div class="fig">${title ? `<div class="ft">${title}</div>` : ""}${body}${cap ? `<div class="cap">${cap}</div>` : ""}</div>`;
  const slider = (cl, lab, min, max, step, val, col) => `<div class="ctrl"><span class="lab"${col ? ` style="color:${col}"` : ""}>${lab}</span><input type="range" class="${cl}" min="${min}" max="${max}" step="${step}" value="${val}"><b class="val ${cl}v"></b></div>`;

  /* function plot: o.x, o.y ranges; f curves; pts; hl/vl lines; rect; segs; bars */
  const plot = o => {
    const W = o.w || 480, H = o.h || 250, m = { l: o.ml || 54, r: 18, t: 20, b: 50 };
    const X = x => m.l + (x - o.x[0]) / (o.x[1] - o.x[0]) * (W - m.l - m.r), Y = y => H - m.b - (y - o.y[0]) / (o.y[1] - o.y[0]) * (H - m.t - m.b);
    const cy = y => Math.max(o.y[0], Math.min(o.y[1], y)), x0 = X(Math.max(o.x[0], Math.min(0, o.x[1]))), y0 = Y(Math.max(o.y[0], Math.min(0, o.y[1])));
    let s = "";
    (o.rect || []).forEach(r => s += `<rect x="${X(r.x0)}" y="${Y(r.y1)}" width="${Math.max(0, X(r.x1) - X(r.x0))}" height="${Math.max(0, Y(r.y0) - Y(r.y1))}" style="fill:${r.c};opacity:${r.op ?? .2}"/>`);
    (o.bars || []).forEach(b => s += `<rect x="${X(b.x0)}" y="${Y(Math.max(b.y, 0))}" width="${Math.max(0, X(b.x1) - X(b.x0))}" height="${Math.abs(Y(b.y) - Y(0))}" style="fill:${b.c};opacity:.9"/>`);
    s += `<line x1="${m.l}" y1="${y0}" x2="${W - m.r}" y2="${y0}" style="stroke:var(--mut);stroke-width:1.4"/><line x1="${x0}" y1="${m.t}" x2="${x0}" y2="${H - m.b}" style="stroke:var(--mut);stroke-width:1.4"/>`;
    (o.tx || []).forEach(t => s += `<text x="${X(t)}" y="${H - m.b + 20}" style="fill:var(--mut)" font-size="15" text-anchor="middle">${fmt(t)}</text>`);
    (o.ty || []).forEach(t => s += `<text x="${x0 - 7}" y="${Y(t) + 5}" style="fill:var(--mut)" font-size="15" text-anchor="end">${fmt(t)}</text>`);
    if (o.xl) s += `<text x="${(m.l + W - m.r) / 2}" y="${H - 6}" style="fill:var(--fg)" font-size="17" text-anchor="middle">${o.xl}</text>`;
    if (o.yl) s += `<text x="${x0 + 8}" y="${m.t + 4}" style="fill:var(--fg)" font-size="17">${o.yl}</text>`;
    (o.hl || []).forEach(v => s += `<line x1="${m.l}" y1="${Y(v.y)}" x2="${W - m.r}" y2="${Y(v.y)}" style="stroke:${v.c};stroke-width:1.6;stroke-dasharray:6 5"/>` + (v.lab ? `<text x="${W - m.r - 2}" y="${Y(v.y) - 6}" text-anchor="end" style="fill:${v.c}" font-size="16" font-weight="700">${v.lab}</text>` : ""));
    (o.vl || []).forEach(v => s += `<line x1="${X(v.x)}" y1="${m.t}" x2="${X(v.x)}" y2="${H - m.b}" style="stroke:${v.c};stroke-width:1.6;stroke-dasharray:6 5"/>` + (v.lab ? `<text x="${X(v.x) + (v.left ? -6 : 6)}" y="${m.t + 16 + (v.dy || 0)}" text-anchor="${v.left ? "end" : "start"}" style="fill:${v.c}" font-size="16" font-weight="700">${v.lab}</text>` : ""));
    (o.f || []).forEach(c => { let d = "", pen = false; const a = c.a ?? o.x[0], b = c.b ?? o.x[1]; for (let j = 0; j <= 300; j++) { const x = a + (b - a) * j / 300, y = c.fn(x); if (!isFinite(y)) { pen = false; continue; } d += (pen ? "L" : "M") + X(x).toFixed(1) + "," + Y(cy(y)).toFixed(1); pen = true; }
      s += `<path d="${d}" style="fill:none;stroke:${c.c};stroke-width:${c.w || 3.4}${c.dash ? ";stroke-dasharray:" + c.dash : ""}"/>`;
      if (c.lab) { const lx = c.lx ?? b; s += `<text x="${X(lx) + (c.ldx ?? 4)}" y="${Y(cy(c.fn(lx))) + (c.ldy ?? -8)}" style="fill:${c.c};paint-order:stroke;stroke:var(--card);stroke-width:4px" font-size="17" font-weight="700" text-anchor="${c.anc || "end"}">${c.lab}</text>`; } });
    (o.segs || []).forEach(g => s += `<line x1="${X(g.x1)}" y1="${Y(g.y1)}" x2="${X(g.x2)}" y2="${Y(g.y2)}" style="stroke:${g.c};stroke-width:${g.w || 2.4}"/>`);
    (o.pts || []).forEach(p => s += `<circle cx="${X(p.x)}" cy="${Y(cy(p.y))}" r="${p.r || 7}" style="fill:${p.c};stroke:var(--card);stroke-width:2"/>` + (p.lab ? `<text x="${X(p.x) + (p.dx ?? 10)}" y="${Y(cy(p.y)) + (p.dy ?? -10)}" style="fill:${p.c};paint-order:stroke;stroke:var(--card);stroke-width:4px" font-size="17" font-weight="700" text-anchor="${p.anc || "start"}">${p.lab}</text>` : ""));
    return svg(W, H, s);
  };

  /* =================================================================== */
  /*                          SLIDE ENGINE                                */
  /* =================================================================== */
  const SECS = [["book", tr("The book", "Buku")], ["intro", tr("Introduction", "Pendahuluan")], ["rv", tr("Reproductive value", "Nilai reproduktif")], ["mix", tr("Mixed strategies?", "Strategi campuran?")], ["coop", tr("Cooperation", "Kerja sama")], ["sig", tr("Signalling", "Sinyal")], ["learn", tr("Learning", "Belajar")], ["end", tr("Wrap-up", "Penutup")]];
  let S = [], cur = -1, step = 0, lastKey = null;
  const fit = () => { const s = Math.min(innerWidth / 1600, innerHeight / 900); $("#deck").style.transform = `translate(-50%,-50%) scale(${s})`; };
  const stageKey = (sl, upto) => { let k = sl.dataset.k || "0"; $$(".f[data-k]", sl).forEach(f => { if (f._i <= upto) k = f.dataset.k; }); return k; };
  const drawStage = (sl, key) => { const stg = $(".stage", sl), fn = T.stage[sl.dataset.w]; if (!stg || !fn) return; try { fn(key, stg); } catch (e) { stg.innerHTML = `<pre style="font-size:14px">${e.stack}</pre>`; } tex(stg); };
  function show(n, st) {
    n = Math.max(0, Math.min(S.length - 1, n)); const sl = S[n];
    if (n !== cur) { if (cur >= 0) { S[cur].classList.remove("on"); const o = $(".stage", S[cur]); if (o && S[cur].dataset.w) o.innerHTML = ""; } sl.classList.add("on"); cur = n; lastKey = null; }
    const N = sl._n; step = ALL ? N : st === "end" ? N : Math.max(0, Math.min(N, st));
    $$(".f", sl).forEach(f => { f.classList.toggle("vis", f._i <= step); f.classList.toggle("cur", !ALL && f._i === step && step > 0); });
    if (sl.dataset.w) { const k = stageKey(sl, step); if (k !== lastKey) { lastKey = k; drawStage(sl, k); } }
    $("#bar").style.width = (100 * (n + 1) / S.length) + "%";
    const nt = $("aside.notes", sl); $("#notes").innerHTML = `<b>${tr("Speaker notes · slide", "Catatan pembicara · slide")} ${n + 1}</b><br>${nt ? nt.innerHTML : "—"}`;
    history.replaceState(null, "", location.pathname + location.search + "#" + (n + 1) + (step ? "." + step : ""));
  }
  const next = () => step < S[cur]._n ? show(cur, step + 1) : cur < S.length - 1 && show(cur + 1, 0);
  const prev = () => step > 0 ? show(cur, step - 1) : cur > 0 && show(cur - 1, "end");
  const theme = () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; try { localStorage.setItem("leimar-talk-theme", t); } catch (e) { } if (S[cur] && S[cur].dataset.w) drawStage(S[cur], lastKey); };
  T.init = function () {
    S = $$(".slide");
    if (P.has("noanim")) document.body.classList.add("noanim"); else document.body.classList.add("anim");
    S.forEach((sl, i) => { let k = 0; $$(".f", sl).forEach(f => { if (f.dataset.i) f._i = +f.dataset.i; else f._i = f.classList.contains("with") ? Math.max(k, 1) : ++k; }); sl._n = Math.max(0, ...$$(".f", sl).map(f => f._i));
      if (!sl.hasAttribute("data-nofoot")) sl.insertAdjacentHTML("beforeend", `<div class="foot"><div class="secs">${SECS.map(([c, t]) => `<span class="${c === sl.dataset.sec ? "cur" : ""}">${t}</span>`).join("")}</div><span class="ref">${sl.dataset.ref || ""}</span><span class="num">${i + 1} / ${S.length}</span></div>`); });
    $$("[data-fig]").forEach(el => { const fn = T.figs[el.dataset.fig]; if (fn) try { fn(el); } catch (e) { el.innerHTML = `<pre style="font-size:14px">${e.stack}</pre>`; } });
    tex(document.body);
    fit(); addEventListener("resize", fit);
    const h = (location.hash.slice(1) || "1").split("."); show((+h[0] || 1) - 1, +(h[1] || 0));
    document.addEventListener("keydown", e => {
      if (e.target.matches("input,select,textarea") && !["PageDown", "PageUp"].includes(e.key)) return;
      const k = e.key;
      if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown" || k === " ") { e.preventDefault(); e.shiftKey ? show(cur + 1, 0) : next(); }
      else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") { e.preventDefault(); e.shiftKey ? show(cur - 1, 0) : prev(); }
      else if (k === "Home") show(0, 0); else if (k === "End") show(S.length - 1, "end");
      else if (k === "t" || k === "T") theme();
      else if (k === "l" || k === "L") T.lang();
      else if (k === "n" || k === "N") document.body.classList.toggle("shownotes");
      else if (k === "f" || k === "F") { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); }
    });
    document.addEventListener("pointerup", e => { const b = e.target.closest("button,input[type=range]"); if (b) setTimeout(() => b.blur(), 0); });
    document.addEventListener("change", e => { if (e.target.matches("select")) e.target.blur(); });
    $("#help").innerHTML = `<button data-a="p">◀</button> <button data-a="n">▶</button> <button data-a="t">☀ / ☾</button> <button data-a="no">${tr("notes", "catatan")}</button> <button data-a="lg" title="English / Bahasa Indonesia">${ID ? "<b>ID</b> · EN" : "<b>EN</b> · ID"}</button> <button data-a="fs">⛶</button>`;
    $("#help").onclick = e => { const a = (e.target.closest("button") || {}).dataset?.a; if (a === "p") prev(); if (a === "n") next(); if (a === "t") theme(); if (a === "no") document.body.classList.toggle("shownotes"); if (a === "lg") T.lang(); if (a === "fs") { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } };
    addEventListener("beforeprint", () => { S.forEach(sl => { $$(".f", sl).forEach(f => f.classList.add("vis")); if (sl.dataset.w) drawStage(sl, stageKey(sl, 1e9)); }); });
    addEventListener("afterprint", () => { const c = cur; cur = -1; S.forEach(sl => { sl.classList.remove("on"); if (sl.dataset.w && sl !== S[c]) $(".stage", sl).innerHTML = ""; }); lastKey = null; show(c, step); });
  };
  T.lang = () => { location.href = (ID ? "index.html" : "index_id.html") + location.search + location.hash; };
  const go = () => T.init();
  if (window.renderMathInElement || document.readyState !== "loading") setTimeout(go, 0); else document.addEventListener("DOMContentLoaded", go);

  /* =================================================================== */
  /*                       CONTEXT: THE BOOK                              */
  /* =================================================================== */
  const BOOK = [["bargaining", "Serrano", 1, "bargaining"], ["behavioural economics and game theory", "Gul", 20, "behavioural econ & GT"], ["behavioural game theory", "Camerer", 29, "behavioural GT"], ["cheap talk", "Krishna & Morgan", 38, "cheap talk"], ["computer science and game theory", "Halpern", 48, "computer science & GT"], ["cooperation", "Bowles & Gintis", 66, "cooperation"],
    ["deterministic evolutionary dynamics", "Sandholm", 78, "deterministic evol. dyn.", 1], ["epistemic game theory: an overview", "Brandenburger", 87, "epistemic: overview"], ["epistemic game theory: beliefs and types", "Siniscalchi", 89, "epistemic: beliefs, types"], ["epistemic game theory: complete information", "Brandenburger", 97, "epistemic: complete"], ["epistemic game theory: incomplete information", "Heifetz", 114, "epistemic: incomplete"],
    ["game theory and biology", "Leimar", 119, "GAME THEORY & BIOLOGY", 2], ["games in coalitional form", "Kalai", 127, "coalitional form"], ["global games", "Morris", 144, "global games"], ["graphical games", "Kearns", 153, "graphical games"], ["incentive compatibility", "Ledyard", 158, "incentive compatibility"], ["large games (structural robustness)", "Kalai", 169, "large games"],
    ["learning and evolution in games: adaptive heuristics", "Young", 178, "L&E: adaptive heuristics", 1], ["learning and evolution in games: an overview", "Sandholm", 184, "L&E: overview", 1], ["learning and evolution in games: belief learning", "Nachbar", 191, "L&E: belief learning", 1], ["learning and evolution in games: ESS", "Cressman", 199, "L&E: ESS", 1],
    ["mechanism design", "Myerson", 207, "mechanism design"], ["mechanism design (new developments)", "Baliga & Sjöström", 223, "mech. design (new)"], ["mixed strategy equilibrium", "Walker & Wooders", 235, "mixed strategy eq."], ["Nash equilibrium, refinements of", "Govindan & Wilson", 240, "Nash refinements"], ["Nash programme", "Serrano", 256, "Nash programme"], ["non-cooperative games (equilibrium existence)", "Reny", 263, "equilibrium existence"],
    ["psychological games", "Dufwenberg", 272, "psychological games"], ["purification", "Morris", 279, "purification"], ["repeated games", "Kandori", 286, "repeated games"], ["reputation", "Cripps", 300, "reputation"], ["revelation principle", "Myerson", 312, "revelation principle"], ["Shapley value", "Hart", 319, "Shapley value"],
    ["stochastic adaptive dynamics", "Young", 325, "stochastic adaptive dyn.", 1], ["strategic and extensive form games", "Osborne", 333, "strategic & extensive"], ["strategy-proof allocation mechanisms", "Satterthwaite", 355, "strategy-proof mech."], ["supermodularity and supermodular games", "Vives", 361, "supermodular games"]];
  const CITED = [6, 17, 20, 23, 28];
  T.stage.shelf = (key, st) => {
    const per = (1330 - 17 * BOOK.length) / 371;
    st.innerHTML = `<div class="ctrl"><button data-m="all">whole book</button><button data-m="evo">evolution &amp; learning family</button><button data-m="cite">entries Leimar cites</button><span class="mut small">click any spine</span></div>
      <div class="shelf">${BOOK.map((b, i) => { const pg = (BOOK[i + 1] ? BOOK[i + 1][2] : 372) - b[2]; return `<div class="sp${b[4] === 2 ? " me" : b[4] ? " evo" : ""}" data-i="${i}" style="width:${17 + pg * per}px;height:${b[4] === 2 ? 300 : 236 + (i * 23) % 52}px"><i>${b[3]}</i></div>`; }).join("")}</div><div class="readout ro"></div>`;
    const MSG = { all: `<b>37 entries</b>, A to Z, 371 pages, all from <i>The New Palgrave Dictionary of Economics</i> (2nd ed., 2008). Leimar's 8 pages (pp. 119–126) sit between <b>Heifetz</b> (epistemic game theory: incomplete information, p. 114) and <b>Kalai</b> (games in coalitional form, p. 127).`,
      evo: `<span style="color:var(--teal)"><b>Teal</b></span>: the four "Learning and evolution in games" entries plus the two dynamics entries. They are the <b>theory</b> behind what Leimar applies to animals.`,
      cite: `<span class="good">Outlined</span>: Leimar's own "See also" list (p. 124): deterministic evolutionary dynamics (p. 78) · adaptive heuristics (p. 178) · ESS (p. 199) · mixed strategy equilibrium (p. 235) · purification (p. 279).` };
    const mode = m => { $$("[data-m]", st).forEach(b => b.classList.toggle("on", b.dataset.m === m));
      $$(".sp", st).forEach(s => { const i = +s.dataset.i, b = BOOK[i]; s.classList.toggle("cited", m === "cite" && CITED.includes(i)); s.classList.toggle("dim", (m === "evo" && !b[4]) || (m === "cite" && !CITED.includes(i) && b[4] !== 2)); });
      $(".ro", st).innerHTML = MSG[m]; };
    $$("[data-m]", st).forEach(b => b.onclick = () => mode(b.dataset.m));
    $$(".sp", st).forEach(s => s.onclick = () => { const i = +s.dataset.i, b = BOOK[i], end = (BOOK[i + 1] ? BOOK[i + 1][2] : 372) - 1;
      $(".ro", st).innerHTML = `<b>${b[0]}</b> · ${b[1]} · pp. ${b[2]}–${end}${b[4] === 2 ? " · <b>today's entry</b>" : CITED.includes(i) ? ` · <span class="good">cited by Leimar</span>` : b[4] ? ` · <span style="color:var(--teal)">same family</span>` : ""}`; });
    mode(key === "0" ? "all" : key);
  };

  T.figs.toc = el => {
    const see = [6, 17, 20, 23, 28];
    el.innerHTML = `<div class="toc">${BOOK.map((b, i) => `<div class="${b[4] === 2 ? "me" : see.includes(i) ? "see" : ""}"><span>${i + 1}. ${b[0]}</span><i>${b[2]}</i></div>`).join("")}</div>`;
  };
  T.figs.timeline = el => {
    const ev = [[1874, "Darwin: the sex-ratio puzzle", 0], [1884, "Düsing solves it", 0], [1930, "Fisher: reproductive value", 0], [1953, "Shaw & Mohler: first payoff function", 0], [1964, "Hamilton: kin selection", 0], [1971, "Trivers: reciprocal altruism", 0], [1973, "Maynard Smith & Price: the ESS", 0], [1973, "Spence: job-market signalling", 1], [1975, "Zahavi: handicap principle", 0], [1981, "Axelrod & Hamilton: tit for tat", 0], [1991, "Grafen: signals as handicaps", 0], [2005, "Hammerstein & Hagen: biology + economics", 1]];
    const X = y => 205 + (y - 1870) / 140 * 290; let s = `<line x1="20" y1="40" x2="500" y2="40" style="stroke:var(--mut);stroke-width:2.4"/>`;
    [1875, 1900, 1925, 1950, 1975, 2000].forEach(y => s += `<line x1="${X(y)}" y1="34" x2="${X(y)}" y2="46" style="stroke:var(--mut);stroke-width:2"/>` + txt(X(y), 26, y, "var(--mut)", { size: 14 }));
    ev.forEach(([y, t, e], i) => { const yy = 70 + i * 26; s += `<line x1="${X(y)}" y1="40" x2="${X(y)}" y2="${yy - 6}" style="stroke:var(--line);stroke-dasharray:2 3"/><circle cx="${X(y)}" cy="40" r="5" style="fill:${e ? "var(--acc)" : "var(--grn)"}"/>` + txt(X(y) + (y > 1900 ? -7 : 7), yy, `${y} ${t}`, e ? "var(--acc)" : "var(--fg)", { size: 16, anc: y > 1900 ? "end" : "start" }); });
    el.innerHTML = fig("Every dated idea in the article", svg(520, 380, s), `<span class="good">Green</span> = biology · <span class="acc">amber</span> = economics or joint work`);
  };

  /* =================================================================== */
  /*                          INTRODUCTION                                */
  /* =================================================================== */
  T.figs.loop = el => el.innerHTML = svg(520, 150, box(10, 45, 190, 64, tr("state of the population|(the mix of strategies)", "keadaan populasi|(campuran strategi)"), "var(--acc)") + box(320, 45, 190, 64, tr("payoff to|each strategy", "payoff untuk|tiap strategi"), "var(--grn)") + curve(200, 58, 320, 58, -.35, "var(--acc)", tr("sets", "menentukan"), { dy: -12 }) + curve(320, 96, 200, 96, -.35, "var(--grn)", tr("selection changes", "seleksi mengubah"), { dy: 16 }));

  T.figs.pop = el => {
    el.innerHTML = fig(tr("Two ways animals interact", "Dua cara hewan berinteraksi"), `<div class="ctrl"><button data-m="rm">${tr("random matching", "pasangan acak")}</button><button data-m="pf">${tr("playing the field", "melawan seluruh populasi")}</button><button class="re">↻ ${tr("redraw", "acak ulang")}</button></div><div class="pv"></div><div class="readout ro"></div>`, ILL);
    let m = "rm";
    const go = () => { $$("[data-m]", el).forEach(b => b.classList.toggle("on", b.dataset.m === m));
      const n = 20, P = [...Array(n)].map((_, i) => { const a = i / n * 2 * Math.PI; return [240 + 150 * Math.cos(a), 135 + 108 * Math.sin(a), Math.random() < .4 ? "B" : "A"]; });
      let s = "";
      if (m === "rm") { const idx = [...Array(n).keys()].sort(() => Math.random() - .5); for (let i = 0; i < n; i += 2) { const a = P[idx[i]], b = P[idx[i + 1]]; s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:var(--acc);stroke-width:2.4"/>`; } }
      else s += P.map(p => `<line x1="${p[0]}" y1="${p[1]}" x2="240" y2="135" style="stroke:var(--line);stroke-width:1.8"/>`).join("") + `<circle cx="240" cy="135" r="46" style="fill:var(--card);stroke:var(--acc);stroke-width:3"/>` + txt(240, 130, tr("population", "populasi"), "var(--acc)", { size: 15 }) + txt(240, 150, `${Math.round(P.filter(p => p[2] === "B").length / n * 100)}% B`, "var(--acc)", { size: 16, b: 1 });
      s += P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="14" style="fill:${p[2] === "B" ? "var(--p2)" : "var(--p1)"}"/>` + `<text x="${p[0]}" y="${p[1] + 5.5}" text-anchor="middle" font-size="15" font-weight="700" style="fill:#fff">${p[2]}</text>`).join("");
      $(".pv", el).innerHTML = svg(480, 270, s);
      $(".ro", el).innerHTML = m === "rm" ? tr(`<b>Random matching:</b> each animal meets <b>one</b> random opponent. My payoff depends on whom I met.`, `<b>Pasangan acak:</b> tiap hewan bertemu <b>satu</b> lawan acak. Payoff saya bergantung pada siapa yang saya temui.`) : tr(`<b>Playing the field:</b> my payoff depends on a <b>population average</b>, e.g. the share of males.`, `<b>Melawan seluruh populasi:</b> payoff saya bergantung pada <b>rata-rata populasi</b>, mis. porsi jantan.`); };
    $$("[data-m]", el).forEach(b => b.onclick = () => { m = b.dataset.m; go(); }); $(".re", el).onclick = go; go();
  };

  T.figs.sex = el => {
    el.innerHTML = fig(tr("The rarer sex pays", "Jenis kelamin yang langka lebih untung"), `${slider("m", tr("share of males", "porsi jantan"), .1, .9, .01, .3, "var(--mal)")}<div class="bars"></div><div class="readout ro"></div>`, `${tr("Grandchildren per son vs per daughter", "Cucu per anak jantan vs per anak betina")} = \\(N_f/N_m\\) · ${ILL}`);
    const go = () => { const m = +$(".m", el).value, r = (1 - m) / m; $(".mv", el).textContent = `${Math.round(m * 100)} : ${Math.round((1 - m) * 100)}`;
      const sc = 90, L = v => Math.min(330, sc * v);
      $(".bars", el).innerHTML = svg(480, 150, `<rect x="130" y="20" width="${L(r)}" height="44" rx="6" style="fill:var(--mal)"/>` + txt(120, 49, tr("one son", "1 anak jantan"), "var(--mal)", { anc: "end", b: 1, size: 18 }) + txt(140 + L(r), 49, f2(r), "var(--fg)", { anc: "start", b: 1, size: 18 }) +
        `<rect x="130" y="84" width="${L(1)}" height="44" rx="6" style="fill:var(--fem)"/>` + txt(120, 113, tr("one daughter", "1 anak betina"), "var(--fem)", { anc: "end", b: 1, size: 18 }) + txt(140 + L(1), 113, "1", "var(--fg)", { anc: "start", b: 1, size: 18 }) + `<line x1="${130 + sc}" y1="10" x2="${130 + sc}" y2="140" style="stroke:var(--mut);stroke-dasharray:5 5;stroke-width:2"/>`);
      $(".ro", el).innerHTML = Math.abs(m - .5) < .005 ? tr(`<b>50 : 50</b>: sons and daughters are worth the same. No mother gains by changing.`, `<b>50 : 50</b>: anak jantan dan betina sama nilainya. Tak ada induk yang untung dengan berubah.`) : m < .5 ? tr(`Males are rare: a son brings <b>${f2(r)}×</b> the grandchildren of a daughter → mothers who make <span class="km">more sons</span> spread.`, `Jantan langka: anak jantan memberi <b>${f2(r)}×</b> cucu dari anak betina → induk yang membuat <span class="km">lebih banyak jantan</span> menyebar.`) : tr(`Females are rare: a daughter is worth <b>${f2(1 / r)}×</b> a son → mothers who make <span class="kf">more daughters</span> spread.`, `Betina langka: anak betina bernilai <b>${f2(1 / r)}×</b> anak jantan → induk yang membuat <span class="kf">lebih banyak betina</span> menyebar.`); };
    $(".m", el).oninput = go; go();
  };

  /* =================================================================== */
  /*                       REPRODUCTIVE VALUE                             */
  /* =================================================================== */
  const Bm = (xp, x) => [[(1 - xp) / (2 * (1 - x)), (1 - x) / (2 * x)], [xp / (2 * (1 - x)), .5]];
  const lam = (xp, x) => { const [[a, c], [d, e]] = Bm(xp, x), Tr = a + e, D = a * e - c * d; return (Tr + Math.sqrt(Tr * Tr - 4 * D)) / 2; };
  const Vp = (xp, x) => .5 * (1 - xp) / (1 - x) + .5 * xp / x;
  const mat = (M, o = {}) => `<table class="t" style="font-size:24px;width:auto"><tr><th></th><th class="c kf">${tr("from a female", "dari 1 betina")}</th><th class="c km">${tr("from a male", "dari 1 jantan")}</th></tr>${M.map((r, i) => `<tr><th class="${i ? "km" : "kf"}">${i ? tr("to males", "ke jantan") : tr("to females", "ke betina")}</th>${r.map((v, j) => `<td class="c" style="${(o.hl || []).some(h => h[0] === i && h[1] === j) ? "background:var(--hl);outline:3px solid var(--acc)" : ""}">${typeof v === "number" ? f3(v) : v}</td>`).join("")}</tr>`).join("")}</table>`;

  const lifeCycle = (lab, hl = []) => { const C = (k, base) => hl.includes(k) ? "var(--acc)" : base;
    return svg(480, 250, `<circle cx="120" cy="125" r="52" style="fill:var(--card);stroke:var(--fem);stroke-width:4"/>` + txt(120, 131, tr("females", "betina"), "var(--fem)", { b: 1, size: 19 }) +
      `<circle cx="360" cy="125" r="52" style="fill:var(--card);stroke:var(--mal);stroke-width:4"/>` + txt(360, 131, tr("males", "jantan"), "var(--mal)", { b: 1, size: 19 }) +
      `<path d="M92,82 C50,10 190,10 148,82" style="fill:none;stroke:${C("ff", "var(--fem)")};stroke-width:2.8"/>` + arr(155, 68, 148, 82, C("ff", "var(--fem)")) + txt(120, 24, lab.ff, C("ff", "var(--fem)"), { b: 1, size: 18 }) +
      `<path d="M332,168 C290,240 430,240 388,168" style="fill:none;stroke:${C("mm", "var(--mal)")};stroke-width:2.8"/>` + arr(395, 182, 388, 168, C("mm", "var(--mal)")) + txt(360, 240, lab.mm, C("mm", "var(--mal)"), { b: 1, size: 18 }) +
      curve(172, 106, 308, 106, -.28, C("mf", "var(--fem)"), lab.mf, { size: 18, dy: -4 }) + curve(308, 146, 172, 146, -.28, C("fm", "var(--mal)"), lab.fm, { size: 18, dy: 8 })); };
  T.figs.cycle = el => el.innerHTML = fig(tr("Two classes, four arrows", "Dua kelas, empat panah"), lifeCycle({ ff: tr("a_ff: daughters of a female", "a_ff: anak betina"), mm: tr("a_mm: sons of a male", "a_mm: anak jantan"), mf: "a_mf", fm: "a_fm" }) + `<div class="readout">${tr("Arrow \\(a_{ij}\\): what <b>one</b> individual in class \\(j\\) contributes to class \\(i\\) per time step. <b>Column = from, row = to.</b>", "Panah \\(a_{ij}\\): sumbangan <b>satu</b> individu kelas \\(j\\) ke kelas \\(i\\) per langkah waktu. <b>Kolom = dari, baris = ke.</b>")}</div>`);

  T.figs.iter = el => {
    const A = [[.4, .8], [.6, .3]]; let hist = [[100, 50]], timer = null;
    el.innerHTML = fig(tr("Iterate \\(n(t+1)=A\\,n(t)\\) with made-up numbers", "Ulangi \\(n(t+1)=A\\,n(t)\\) dengan angka karangan"), `<div class="ctrl"><button class="pl">${tr("▶ play", "▶ putar")}</button><button class="st">${tr("one step", "satu langkah")}</button><button class="rs">${tr("reset", "ulang")}</button><span class="small mut">\\(A=\\begin{pmatrix}0.4&0.8\\\\0.6&0.3\\end{pmatrix}\\), ${tr("start", "awal")} (100, 50)</span></div><div class="pp"></div><div class="readout ro"></div>`, `<span class="kf">■</span> ${tr("females", "betina")} <span class="km">■</span> ${tr("males", "jantan")} · ${ILL}`);
    const draw = () => { const t = hist.length - 1, c = hist[t], p = hist[Math.max(0, t - 1)], tot = c[0] + c[1], g = t ? tot / (p[0] + p[1]) : NaN, ymax = Math.max(...hist.map(h => Math.max(h[0], h[1]))) * 1.15, xm = Math.max(12, t);
      $(".pp", el).innerHTML = plot({ x: [-1.6, xm + .6], y: [0, ymax], h: 230, tx: [...Array(xm + 1).keys()].filter(i => i % 2 === 0), ty: [0, Math.round(ymax / 2), Math.round(ymax)], xl: tr("time step t", "langkah waktu t"), bars: hist.flatMap((h, i) => [{ x0: i - .4, x1: i, y: h[0], c: "var(--fem)" }, { x0: i, x1: i + .4, y: h[1], c: "var(--mal)" }]) });
      $(".ro", el).innerHTML = `t = <b>${t}</b> · ${tr("share female", "porsi betina")} <b>${f3(c[0] / tot)}</b>${t ? ` · ${tr("total grew", "total tumbuh")} <b>×${f3(g)}</b>` : ""}<br><span class="mut">${tr("Long run: share female → <b>0.554</b>, growth factor → <b>λ = 1.045</b>", "Jangka panjang: porsi betina → <b>0.554</b>, faktor pertumbuhan → <b>λ = 1.045</b>")}</span>`; };
    const step = () => { const c = hist.at(-1); hist.push([A[0][0] * c[0] + A[0][1] * c[1], A[1][0] * c[0] + A[1][1] * c[1]]); };
    $(".st", el).onclick = () => { step(); draw(); };
    $(".rs", el).onclick = () => { clearInterval(timer); hist = [[100, 50]]; draw(); };
    $(".pl", el).onclick = () => { clearInterval(timer); hist = [[100, 50]]; draw(); timer = setInterval(() => { if (hist.length > 12) return clearInterval(timer); step(); draw(); }, 550); };
    for (let i = 0; i < 12; i++) step(); draw();
  };

  T.figs.model = el => {
    el.innerHTML = fig(tr("The sex-ratio matrix at a chosen \\(x\\)", "Matriks rasio kelamin untuk \\(x\\) pilihanmu"), `${slider("x", tr("\\(x\\) = Pr(son)", "\\(x\\) = Pr(jantan)"), .05, .95, .01, .3)}<div class="mt"></div><div class="readout ro"></div>`, tr("Move \\(x\\): every entry, \\(b\\), \\(q\\) and the check \\(Bw=w\\) update.", "Geser \\(x\\): semua entri, \\(b\\), \\(q\\) dan cek \\(Bw=w\\) ikut berubah."));
    const go = () => { const x = +$(".x", el).value, A = Bm(x, x), w = [1 - x, x], Bw = [A[0][0] * w[0] + A[0][1] * w[1], A[1][0] * w[0] + A[1][1] * w[1]]; $(".xv", el).textContent = f2(x);
      $(".mt", el).innerHTML = mat(A);
      $(".ro", el).innerHTML = `\\(b=${f3(1 / (1 - x))}\\), \\(q=${f3((1 - x) / x)}\\) · \\(w=(${f2(w[0])},\\,${f2(w[1])})\\)<br>\\(Bw=(${f3(Bw[0])},\\,${f3(Bw[1])})=w\\) ✓ ${tr("eigenvalue 1: the population stays the same size", "nilai eigen 1: ukuran populasi tetap")}`;
      tex($(".ro", el)); };
    $(".x", el).oninput = go; go();
  };

  const EV = tr("▶ evolve: many small mutations", "▶ evolusi: banyak mutasi kecil");
  T.figs.inv = el => {
    el.innerHTML = fig(tr("Does the mutant invade? Is \\(\\lambda(x',x)>1\\)?", "Apakah mutan menginvasi? Apakah \\(\\lambda(x',x)>1\\)?"), `${slider("x", tr("residents \\(x\\)", "residen \\(x\\)"), .05, .95, .01, .3)}${slider("xp", tr("mutant \\(x'\\)", "mutan \\(x'\\)"), 0, 1, .01, .45, "var(--acc)")}<div class="ctrl"><button class="ev">${EV}</button></div><div class="pp"></div><div class="readout ro"></div>`, tr(`Curve: \\(\\lambda\\) for every possible mutant. Shaded: mutants that invade. Evolve = repeatedly try a nearby mutant, keep it if \\(\\lambda>1\\).`, `Kurva: \\(\\lambda\\) untuk setiap mutan. Arsiran: mutan yang menginvasi. Evolusi = berulang kali coba mutan di dekatnya, simpan jika \\(\\lambda>1\\).`));
    let timer = null, path = [];
    const go = () => { const x = +$(".x", el).value, xp = +$(".xp", el).value, L = lam(xp, x); $(".xv", el).textContent = f2(x); $(".xpv", el).textContent = f2(xp);
      $(".pp", el).innerHTML = plot({ x: [0, 1], y: [.8, 1.25], h: 235, tx: [0, .25, .5, .75, 1], ty: [.8, 1, 1.2], xl: tr("mutant strategy x′", "strategi mutan x′"), yl: "λ(x′, x)", f: [{ fn: z => lam(z, x), c: "var(--acc)" }], hl: [{ y: 1, c: "var(--mut)", lab: "λ = 1" }],
        rect: Math.abs(x - .5) < .005 ? [] : [{ x0: x < .5 ? x : 0, x1: x < .5 ? 1 : x, y0: 1, y1: 1.25, c: "var(--grn)", op: .16 }], vl: [{ x, c: "var(--fg)", lab: tr("residents", "residen"), dy: 150, left: x > .6 }],
        pts: [{ x: xp, y: L, c: L > 1 + 1e-9 ? "var(--grn)" : "var(--red)", lab: `λ = ${fmt(L, 3)}`, anc: xp > .7 ? "end" : "start", dx: xp > .7 ? -10 : 10 }].concat(path.map(p => ({ x: p, y: .82, r: 3.5, c: "var(--acc)" }))) });
      $(".ro", el).innerHTML = `λ = <b>${fmt(L, 4)}</b>: ${L > 1 + 1e-9 ? `<span class='good'>${tr("the mutant spreads", "mutan menyebar")}</span>` : L < 1 - 1e-9 ? `<span class='bad'>${tr("the mutant dies out", "mutan punah")}</span>` : tr("neutral", "netral")}${Math.abs(x - .5) < .02 ? tr(" · at x = 0.5 nothing can invade", " · di x = 0.5 tak ada yang bisa menginvasi") : ""}`; };
    $(".x", el).oninput = () => { path = []; go(); }; $(".xp", el).oninput = go;
    $(".ev", el).onclick = () => { if (timer) { clearInterval(timer); timer = null; $(".ev", el).textContent = EV; return; } $(".ev", el).textContent = tr("❚❚ stop", "❚❚ berhenti"); path = []; let n = 0;
      timer = setInterval(() => { let x = +$(".x", el).value; const xp = Math.min(.99, Math.max(.01, x + (Math.random() - .5) * .07)); if (lam(xp, x) > 1) x = xp; path.push(x); $(".x", el).value = x; $(".xp", el).value = xp; go();
        if (++n > 90 || !el.isConnected) { clearInterval(timer); timer = null; const b = $(".ev", el); if (b) b.textContent = tr("▶ evolve again", "▶ evolusi lagi"); } }, 90); };
    go();
  };

  T.figs.poly = el => {
    el.innerHTML = fig(tr("Why \\(p(1)<0\\) means \\(\\lambda>1\\)", "Mengapa \\(p(1)<0\\) berarti \\(\\lambda>1\\)"), `${slider("x", tr("residents \\(x\\)", "residen \\(x\\)"), .05, .95, .01, .3)}${slider("xp", tr("mutant \\(x'\\)", "mutan \\(x'\\)"), 0, 1, .01, .45, "var(--acc)")}<div class="pp"></div><div class="readout ro"></div>`, tr("The parabola \\(p(\\lambda)\\) opens upwards. If it is below zero at \\(\\lambda=1\\), its larger root lies to the right of 1.", "Parabola \\(p(\\lambda)\\) terbuka ke atas. Jika di bawah nol pada \\(\\lambda=1\\), akar besarnya ada di kanan 1."));
    const go = () => { const x = +$(".x", el).value, xp = +$(".xp", el).value, a = (1 - xp) / (2 * (1 - x)), cd = xp / (4 * x), p = l => l * l - (a + .5) * l + (a / 2 - cd), L = lam(xp, x), V = Vp(xp, x);
      $(".xv", el).textContent = f2(x); $(".xpv", el).textContent = f2(xp);
      $(".pp", el).innerHTML = plot({ x: [-.6, 1.6], y: [-.45, .8], h: 230, tx: [-.5, 0, .5, 1, 1.5], ty: [-.4, 0, .4, .8], xl: "λ", yl: "p(λ)", f: [{ fn: p, c: "var(--blu)" }], vl: [{ x: 1, c: "var(--mut)", lab: "λ = 1", dy: 0 }],
        pts: [{ x: 1, y: p(1), c: p(1) < -1e-9 ? "var(--grn)" : "var(--red)", lab: `p(1) = ${fmt(p(1), 3)}`, anc: "end", dx: -12, dy: p(1) < 0 ? 22 : -12 }, { x: L, y: 0, c: "var(--acc)", lab: `λ = ${fmt(L, 3)}`, dy: -14, dx: 8 }] });
      $(".ro", el).innerHTML = `\\(V=${fmt(V, 3)}\\), ${tr("so", "jadi")} \\(p(1)=\\tfrac12(1-V)=${fmt(p(1), 3)}\\) → ${L > 1 + 1e-9 ? `<span class='good'>λ > 1: ${tr("invades", "menginvasi")}</span>` : L < 1 - 1e-9 ? `<span class='bad'>λ < 1: ${tr("dies out", "punah")}</span>` : "λ = 1"}`; tex($(".ro", el)); };
    $$("input", el).forEach(i => i.oninput = go); go();
  };

  T.figs.map = el => {
    const N = 40, cs = 8.5, ox = 52, oy = 12; let s = "";
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + .5) / N, xp = 1 - (j + .5) / N, inv = (xp - x) * (1 - 2 * x) > 1e-9, book = (xp > x && x < .5) || (xp < x && xp > .5);
      s += `<rect x="${ox + i * cs}" y="${oy + j * cs}" width="${cs + .3}" height="${cs + .3}" style="fill:${inv ? (book ? "var(--grn)" : "var(--red)") : "var(--card2)"};opacity:${inv ? (book ? .55 : .75) : 1}"/>`; }
    const E = N * cs; s += `<rect x="${ox}" y="${oy}" width="${E}" height="${E}" style="fill:none;stroke:var(--mut);stroke-width:1.5"/><line x1="${ox}" y1="${oy + E}" x2="${ox + E}" y2="${oy}" style="stroke:var(--fg);stroke-width:1.5;stroke-dasharray:5 4"/>`;
    [0, .5, 1].forEach(v => { s += txt(ox + v * E, oy + E + 20, v, "var(--mut)", { size: 15 }) + txt(ox - 8, oy + (1 - v) * E + 5, v, "var(--mut)", { size: 15, anc: "end" }); });
    s += txt(ox + E / 2, oy + E + 42, tr("residents x", "residen x"), "var(--fg)", { size: 17 }) + `<text x="16" y="${oy + E / 2}" transform="rotate(-90 16 ${oy + E / 2})" text-anchor="middle" style="fill:var(--acc)" font-size="17">${tr("mutant x′", "mutan x′")}</text>`;
    s += `<circle cx="${ox + .7 * E}" cy="${oy + .6 * E}" r="6" style="fill:var(--fg)"/>` + txt(ox + .7 * E + 10, oy + .6 * E + 24, "(0.7, 0.4)", "var(--fg)", { size: 17, anc: "start", b: 1 });
    el.innerHTML = fig(tr("Where mutants invade", "Di mana mutan menginvasi"), `<div style="display:flex;gap:18px;align-items:center"><div style="flex:1.6">${svg(ox + E + 16, oy + E + 52, s)}</div><div style="flex:1;font-size:21px;line-height:1.35"><p style="margin:0 0 10px"><span style="color:var(--grn)">■</span> ${tr("invades, and the printed sentence says so", "menginvasi, dan kalimat di buku menyebutnya")}</p><p style="margin:0 0 10px"><span style="color:var(--red)">■</span> ${tr("invades, but the printed \"if \\(x'>0.5\\)\" misses it", "menginvasi, tapi \"jika \\(x'>0.5\\)\" di buku melewatkannya")}</p><p style="margin:0">${tr("blank: the mutant dies out", "kosong: mutan punah")}</p></div></div>`, tr(`True rule: \\((x'-x)(1-2x)>0\\). With "\\(x>0.5\\)" in place of "\\(x'>0.5\\)", both coloured areas are covered.`, `Aturan yang benar: \\((x'-x)(1-2x)>0\\). Dengan "\\(x>0.5\\)" menggantikan "\\(x'>0.5\\)", kedua area berwarna tercakup.`));
  };

  T.stage.rv = (k, st) => {
    if (k === "V") {
      st.innerHTML = fig(tr("A mother's payoff \\(V(x',x)\\)", "Payoff seekor induk \\(V(x',x)\\)"), `${slider("x", tr("residents \\(x\\)", "residen \\(x\\)"), .1, .9, .01, .3)}<div class="pp"></div><div class="readout ro"></div>`, tr("A straight line in her own choice \\(x'\\). She gains (\\(V>1\\)) by moving towards the rarer sex.", "Garis lurus dalam pilihannya sendiri \\(x'\\). Ia untung (\\(V>1\\)) dengan bergeser ke jenis kelamin yang langka."));
      const go = () => { const x = +$(".x", st).value; $(".xv", st).textContent = f2(x); const flat = Math.abs(x - .5) < .005;
        $(".pp", st).innerHTML = plot({ x: [0, 1], y: [.4, 1.8], h: 240, tx: [0, .5, 1], ty: [.5, 1, 1.5], xl: tr("x′ = her own share of sons", "x′ = porsi jantan miliknya sendiri"), yl: "V(x′, x)", f: [{ fn: z => Vp(z, x), c: "var(--acc)" }], hl: [{ y: 1, c: "var(--mut)", lab: "V = 1" }],
          pts: [{ x, y: 1, c: "var(--fg)", lab: "x′ = x", dy: 26 }].concat(flat ? [] : [{ x: x < .5 ? 1 : 0, y: Vp(x < .5 ? 1 : 0, x), c: "var(--grn)", lab: tr("best reply", "respons terbaik"), anc: x < .5 ? "end" : "start", dx: x < .5 ? -12 : 12 }]) });
        $(".ro", st).innerHTML = flat ? tr("At \\(x=0.5\\) the line is <b>flat</b>: every choice gives \\(V=1\\). Nobody can do better → <b>equilibrium</b>.", "Di \\(x=0.5\\) garisnya <b>datar</b>: semua pilihan memberi \\(V=1\\). Tak ada yang bisa lebih baik → <b>ekuilibrium</b>.") : tr(`All daughters: \\(V=${f3(Vp(0, x))}\\) · all sons: \\(V=${f3(Vp(1, x))}\\). Best reply: <b>all ${x < .5 ? "sons" : "daughters"}</b>.`, `Semua betina: \\(V=${f3(Vp(0, x))}\\) · semua jantan: \\(V=${f3(Vp(1, x))}\\). Respons terbaik: <b>semua ${x < .5 ? "jantan" : "betina"}</b>.`); tex($(".ro", st)); };
      $(".x", st).oninput = go; go();
    } else {
      st.innerHTML = fig(tr("What one daughter and one son are worth", "Nilai satu anak betina dan satu anak jantan"), `${slider("x", tr("sex ratio \\(x\\)", "rasio kelamin \\(x\\)"), .05, .95, .01, .25)}<div class="pp"></div><div class="readout ro"></div>`, tr("\\(v_f=\\frac{1}{2(1-x)}\\) (pink) and \\(v_m=\\frac{1}{2x}\\) (blue)", "\\(v_f=\\frac{1}{2(1-x)}\\) (merah muda) dan \\(v_m=\\frac{1}{2x}\\) (biru)"));
      const go = () => { const x = +$(".x", st).value; $(".xv", st).textContent = f2(x);
        $(".pp", st).innerHTML = plot({ x: [0, 1], y: [0, 4], h: 240, tx: [0, .25, .5, .75, 1], ty: [0, 1, 2, 3, 4], xl: tr("x = share of sons", "x = porsi jantan"), f: [{ fn: z => .5 / (1 - z), c: "var(--fem)", a: .02, b: .88, lab: tr("daughter", "betina"), lx: .86 }, { fn: z => .5 / z, c: "var(--mal)", a: .12, b: .98, lab: tr("son", "jantan"), lx: .13, anc: "start", ldx: 10 }], vl: [{ x, c: "var(--fg)" }],
          pts: [{ x, y: .5 / (1 - x), c: "var(--fem)", lab: f2(.5 / (1 - x)), dx: 12, dy: x > .5 ? -12 : 22 }, { x, y: .5 / x, c: "var(--mal)", lab: f2(.5 / x), dx: 12 }] });
        $(".ro", st).innerHTML = Math.abs(x - .5) < .005 ? tr("At \\(x=0.5\\) both are worth exactly 1.", "Di \\(x=0.5\\) keduanya bernilai tepat 1.") : tr(`At \\(x=${f2(x)}\\) a ${x < .5 ? "son" : "daughter"} is worth <b>${f2(x < .5 ? (1 - x) / x : x / (1 - x))}×</b> a ${x < .5 ? "daughter" : "son"}: the rarer sex is worth more.`, `Di \\(x=${f2(x)}\\) anak ${x < .5 ? "jantan" : "betina"} bernilai <b>${f2(x < .5 ? (1 - x) / x : x / (1 - x))}×</b> anak ${x < .5 ? "betina" : "jantan"}: jenis kelamin yang langka lebih bernilai.`); tex($(".ro", st)); };
      $(".x", st).oninput = go; go();
    }
  };

  T.figs.fluct = el => {
    el.innerHTML = fig(tr("Steady, cycling, chaotic", "Stabil, siklus, kacau"), `<div class="ctrl"><button data-r="2.8">${tr("steady", "stabil")}</button><button data-r="3.3">${tr("cycle", "siklus")}</button><button data-r="3.9">${tr("chaos", "kacau")}</button></div><div class="pp"></div><div class="readout ro"></div>`, `${tr("Toy model", "Model mainan")} \\(N_{t+1}=rN_t(1-N_t)\\) (${tr("logistic map", "peta logistik")}) · ${ILL}`);
    const go = r => { let N = .2; const pts = []; for (let t = 0; t <= 40; t++) { pts.push({ x: t, y: N, r: 4, c: "var(--acc)" }); N = r * N * (1 - N); }
      $$("[data-r]", el).forEach(b => b.classList.toggle("on", +b.dataset.r === r));
      $(".pp", el).innerHTML = plot({ x: [0, 40], y: [0, 1], h: 220, tx: [0, 10, 20, 30, 40], ty: [0, .5, 1], xl: tr("generation", "generasi"), yl: tr("population size", "ukuran populasi"), segs: pts.slice(1).map((p, i) => ({ x1: pts[i].x, y1: pts[i].y, x2: p.x, y2: p.y, c: "var(--acc)", w: 1.6 })), pts });
      $(".ro", el).innerHTML = r < 3 ? tr("Settles down: one stationary state, so reproductive value works.", "Menetap: satu keadaan stasioner, jadi nilai reproduktif bisa dipakai.") : r < 3.5 ? tr("Alternates forever: no single stationary state.", "Bergantian terus: tak ada satu keadaan stasioner.") : tr("Irregular forever: you have to simulate the dynamics.", "Tak beraturan terus: dinamikanya harus disimulasikan."); };
    $$("[data-r]", el).forEach(b => b.onclick = () => go(+b.dataset.r)); go(2.8);
  };

  /* =================================================================== */
  /*                     MIXED STRATEGIES · COOPERATION                    */
  /* =================================================================== */
  T.stage.fish = (k, st) => {
    st.innerHTML = fig(tr("Same mix of males, three possible causes", "Campuran jantan sama, tiga kemungkinan penyebab"), `<div class="ctrl"><button data-m="mix">${tr("mixed strategy", "strategi campuran")}</button><button data-m="poly">${tr("genetic types", "tipe genetik")}</button><button data-m="cond">${tr("conditional", "bersyarat")}</button><button class="re">↻</button></div><div class="pv"></div><div class="readout ro"></div>`, `<span style="color:var(--p2)">■</span> jack (${tr("small, matures early", "kecil, cepat dewasa")}) · <span style="color:var(--p1)">■</span> hooknose (${tr("large fighter", "besar, petarung")}), ${tr("as in coho salmon", "seperti salmon coho")} · ${ILL}`);
    let m = k === "0" ? "mix" : k;
    const go = () => { $$("[data-m]", st).forEach(b => b.classList.toggle("on", b.dataset.m === m)); let s = "";
      for (let i = 0; i < 24; i++) { const cx = 50 + (i % 6) * 78, cy = 36 + Math.floor(i / 6) * 62, g = Math.random(), geno = Math.random() < .35, jack = m === "mix" ? Math.random() < .35 : m === "poly" ? geno : g > .62, rx = 24 * (jack ? .65 : 1);
        s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .45}" style="fill:${jack ? "var(--p2)" : "var(--p1)"};stroke:${m === "poly" && geno ? "var(--fg)" : "none"};stroke-width:2.5"/><polygon points="${cx - rx},${cy} ${cx - rx - 10},${cy - 8} ${cx - rx - 10},${cy + 8}" style="fill:${jack ? "var(--p2)" : "var(--p1)"}"/>`;
        s += txt(cx, cy + 27, m === "mix" ? "🎲" : m === "poly" ? (geno ? tr("gene J", "gen J") : tr("gene H", "gen H")) : `${tr("growth", "tumbuh")} ${Math.round(g * 10)}`, "var(--mut)", { size: 14 }); }
      $(".pv", st).innerHTML = svg(480, 260, s);
      $(".ro", st).innerHTML = m === "mix" ? tr(`<b>Mixed strategy:</b> same genes; each fish "rolls a die". <span class="bad">No confirmed case in nature.</span>`, `<b>Strategi campuran:</b> gen sama; tiap ikan "melempar dadu". <span class="bad">Belum ada kasus terkonfirmasi di alam.</span>`) : m === "poly" ? tr(`<b>Genetic types:</b> the gene decides (outlined = gene J). <span class="acc">Some cases known.</span>`, `<b>Tipe genetik:</b> gen yang menentukan (bergaris tepi = gen J). <span class="acc">Ada beberapa kasus.</span>`) : tr(`<b>Conditional:</b> fast juvenile growth → jack (in this sketch). <span class="good">Common in nature.</span>`, `<b>Bersyarat:</b> tumbuh cepat saat muda → jack (di sketsa ini). <span class="good">Umum di alam.</span>`); };
    $$("[data-m]", st).forEach(b => b.onclick = () => { m = b.dataset.m; go(); }); $(".re", st).onclick = go; go();
  };

  T.figs.levels = el => { const L = ID ? ["gen", "kromosom", "sel", "organisme", "masyarakat hewan"] : ["genes", "chromosomes", "cells", "organisms", "animal societies"]; let s = "";
    L.forEach((l, i) => { const k = 4 - i, p = k * 34, q = k * 34; s += `<rect x="${12 + p}" y="${8 + q}" width="${456 - 2 * p}" height="${330 - 2 * q}" rx="16" style="fill:${i === 0 ? "var(--hl)" : "none"};stroke:${i === 0 ? "var(--acc)" : "var(--line)"};stroke-width:2.5"/>` + txt(240, 32 + q, l, i === 0 ? "var(--acc)" : "var(--fg)", { size: 19, b: i === 0 }); });
    el.innerHTML = fig(tr("Cooperation at every level of organization", "Kerja sama di setiap tingkat organisasi"), svg(480, 345, s), tr("Innermost box: the extreme case, thousands of genes in one organism.", "Kotak terdalam: kasus ekstrem, ribuan gen dalam satu organisme.")); };

  const PDP = { CC: [3, 3], CD: [0, 5], DC: [5, 0], DD: [1, 1] };
  const STRAT = { TFT: (me, op) => op.length ? op.at(-1) : "C", ALLD: () => "D", ALLC: () => "C", GRIM: (me, op) => op.includes("D") ? "D" : "C", RANDOM: () => Math.random() < .5 ? "C" : "D" };
  T.figs.ipd = el => {
    el.innerHTML = fig(tr("Repeated Prisoner's Dilemma, 10 rounds", "Prisoner's Dilemma berulang, 10 ronde"), `<div class="ctrl">A <select class="sa">${Object.keys(STRAT).map(s => `<option ${s === "TFT" ? "selected" : ""}>${s}</option>`).join("")}</select> vs B <select class="sb">${Object.keys(STRAT).map(s => `<option ${s === "ALLD" ? "selected" : ""}>${s}</option>`).join("")}</select><button class="pl1">${tr("▶ play", "▶ main")}</button></div><div class="seq"></div><div class="readout ro"></div><div class="tour"></div>`, `${tr("Per round: both C → 3 each · both D → 1 each · D against C → 5 vs 0", "Per ronde: dua-duanya C → masing-masing 3 · dua-duanya D → masing-masing 1 · D lawan C → 5 vs 0")} · ${ILL}`);
    const play = (a, b, R = 10) => { const ha = [], hb = []; let sa = 0, sb = 0; for (let r = 0; r < R; r++) { const x = STRAT[a](ha, hb), y = STRAT[b](hb, ha); ha.push(x); hb.push(y); const p = PDP[x + y]; sa += p[0]; sb += p[1]; } return { ha, hb, sa, sb }; };
    let timer;
    const go = () => { clearInterval(timer); const a = $(".sa", el).value, b = $(".sb", el).value, r = play(a, b); let shown = 0;
      const sq = (h, n) => h.map((m, i) => `<span style="display:inline-block;width:36px;height:36px;margin:2px;border-radius:7px;text-align:center;line-height:36px;font-size:20px;font-weight:800;color:#fff;background:${m === "C" ? "var(--grn)" : "var(--red)"};opacity:${i < n ? 1 : .08}">${m}</span>`).join("");
      const draw = () => { $(".seq", el).innerHTML = `<div><b style="display:inline-block;width:150px">A: ${a}</b>${sq(r.ha, shown)}</div><div><b style="display:inline-block;width:150px">B: ${b}</b>${sq(r.hb, shown)}</div>`;
        $(".ro", el).innerHTML = shown < 10 ? `${tr("round", "ronde")} ${shown}…` : `${tr("Totals", "Total")}: <b>${a} ${r.sa}</b> · <b>${b} ${r.sb}</b>`; };
      draw(); timer = setInterval(() => { shown++; draw(); if (shown >= 10 || !el.isConnected) clearInterval(timer); }, 160);
      const K = ["TFT", "ALLD", "ALLC", "GRIM"];
      $(".tour", el).innerHTML = `<table class="t" style="font-size:21px"><tr><th>${tr("row's total vs", "total baris vs")}</th>${K.map(c => `<th class="c">${c}</th>`).join("")}<th class="c">${tr("sum", "jumlah")}</th></tr>${K.map(rw => { const v = K.map(c => play(rw, c).sa); return `<tr><td><b>${rw}</b></td>${v.map(x => `<td class="c">${x}</td>`).join("")}<td class="c"><b>${v.reduce((s, x) => s + x, 0)}</b></td></tr>`; }).join("")}</table>`; };
    $(".pl1", el).onclick = go; $$("select", el).forEach(s => s.onchange = go); go();
  };

  /* =================================================================== */
  /*                        SIGNALLING · LEARNING                          */
  /* =================================================================== */
  T.figs.hand = el => {
    el.innerHTML = fig(tr("When is a signal honest?", "Kapan sinyal itu jujur?"), `${slider("B", tr("benefit of being chosen \\(B\\)", "manfaat dipilih \\(B\\)"), 1, 10, .5, 6)}${slider("cH", tr("cost per unit, <b>high</b> quality \\(c_H\\)", "biaya per unit, kualitas <b>tinggi</b> \\(c_H\\)"), .2, 3, .1, .8, "var(--grn)")}${slider("cL", tr("cost per unit, <b>low</b> quality \\(c_L\\)", "biaya per unit, kualitas <b>rendah</b> \\(c_L\\)"), .2, 3, .1, 2, "var(--red)")}<div class="pp"></div><div class="readout ro"></div>`, `${tr("Net gain from a signal of size", "Untung bersih dari sinyal berukuran")} \\(s\\): \\(B-c\\,s\\) · ${tr("shaded = honest sizes", "arsiran = ukuran jujur")} · ${ILL}`);
    const go = () => { const B = +$(".B", el).value, cH = +$(".cH", el).value, cL = +$(".cL", el).value; ["B", "cH", "cL"].forEach(c => $(`.${c}v`, el).textContent = f2(+$("." + c, el).value));
      const lo = B / cL, hi = B / cH, ok = cL > cH;
      $(".pp", el).innerHTML = plot({ x: [0, 12], y: [-8, 10], h: tr(230, 200), tx: [0, 2, 4, 6, 8, 10, 12], ty: [-5, 0, 5, 10], xl: tr("signal size s (e.g. eye-stalk length)", "ukuran sinyal s (mis. panjang tangkai mata)"), yl: tr("net gain", "untung bersih"), f: [{ fn: s => B - cH * s, c: "var(--grn)", lab: tr("high quality", "kualitas tinggi"), lx: 1.2, ldy: -12, anc: "start" }, { fn: s => B - cL * s, c: "var(--red)", lab: tr("low quality", "kual. rendah"), lx: 9, ldy: -10, anc: "start" }], rect: ok ? [{ x0: lo, x1: Math.min(12, hi), y0: -8, y1: 10, c: "var(--acc)", op: .17 }] : [] });
      $(".ro", el).innerHTML = ok ? tr(`Honest sizes: \\(${f2(lo)}&lt;s&lt;${f2(hi)}\\). Worth it for high quality, not for low quality.`, `Ukuran jujur: \\(${f2(lo)}&lt;s&lt;${f2(hi)}\\). Layak bagi kualitas tinggi, tidak bagi kualitas rendah.`) : tr(`\\(c_L\\le c_H\\): the signal is no harder for weak males, so <b>no honest signal exists</b>.`, `\\(c_L\\le c_H\\): sinyal tidak lebih berat bagi jantan lemah, jadi <b>tidak ada sinyal jujur</b>.`); tex($(".ro", el)); };
    $$("input", el).forEach(x => x.oninput = go); go();
  };

  T.figs.fly = el => {
    el.innerHTML = fig(tr("Stalk-eyed fly", "Lalat bermata tangkai"), `${slider("e", tr("eye span", "jarak mata"), 1, 3, .1, 2)}<div class="fv"></div><div class="readout ro"></div>`, `${tr("Sketch", "Sketsa")} · ${ILL}`);
    const go = () => { const e = +$(".e", el).value, L = 52 * e; $(".ev", el).textContent = f2(e);
      $(".fv", el).innerHTML = svg(480, 190, `<ellipse cx="240" cy="140" rx="26" ry="46" style="fill:var(--mut)"/><circle cx="240" cy="92" r="17" style="fill:var(--mut)"/><line x1="240" y1="90" x2="${240 - L}" y2="${84 - L * .15}" style="stroke:var(--mut);stroke-width:5"/><line x1="240" y1="90" x2="${240 + L}" y2="${84 - L * .15}" style="stroke:var(--mut);stroke-width:5"/><circle cx="${240 - L}" cy="${84 - L * .15}" r="10" style="fill:var(--red)"/><circle cx="${240 + L}" cy="${84 - L * .15}" r="10" style="fill:var(--red)"/>`);
      $(".ro", el).innerHTML = e > 2.2 ? tr("<b>Attractive to females</b>, but a real burden to carry.", "<b>Menarik bagi betina</b>, tapi berat untuk dibawa.") : e < 1.6 ? tr("Cheap to carry, but females pass him by.", "Ringan dibawa, tapi betina melewatinya.") : tr("In between.", "Di tengah-tengah."); };
    $(".e", el).oninput = go; go();
  };
  T.figs.varloop = el => el.innerHTML = fig(tr("Why choosiness doesn't use up the variation", "Mengapa memilih tidak menghabiskan variasi"), svg(480, 250, box(150, 6, 180, 58, tr("females prefer|long eye stalks", "betina memilih|tangkai mata panjang"), "var(--fem)") + box(282, 140, 195, 58, tr("differences between|males shrink", "perbedaan antar|jantan menyusut"), "var(--mut)") + box(3, 140, 205, 58, tr("mutations in many genes|restore differences", "mutasi di banyak gen|memulihkan perbedaan"), "var(--acc)") +
    curve(330, 50, 390, 138, -.2, "var(--fem)", "") + curve(282, 182, 208, 182, .3, "var(--mut)", "") + curve(92, 138, 150, 50, -.2, "var(--acc)", "") + txt(240, 240, tr("→ choosing keeps paying: ornament + preference persist", "→ memilih tetap menguntungkan: ornamen + preferensi bertahan"), "var(--fg)", { size: 16, b: 1 })), "Leimar, p. 124");

  T.figs.psPic = el => { let s = ""; const pr = [[60, 70], [170, 48], [92, 170], [205, 160]], sc = [[340, 80], [372, 170], [440, 120]];
    s += `<circle cx="138" cy="112" r="17" style="fill:var(--grn)"/>` + txt(138, 148, tr("food patch", "sumber makanan"), "var(--grn)", { size: 15, b: 1 });
    pr.forEach(([x, y]) => s += `<circle cx="${x}" cy="${y}" r="13" style="fill:var(--p1)"/><line x1="${x}" y1="${y + 13}" x2="${x}" y2="${y + 24}" style="stroke:var(--p1);stroke-width:3"/>`);
    sc.forEach(([x, y]) => s += `<circle cx="${x}" cy="${y}" r="13" style="fill:var(--p2)"/>` + arr(x - 15, y, 160, 112, "var(--p2)", { dash: 1 }));
    s += txt(130, 22, tr("producers: head down, searching", "produser: menunduk, mencari"), "var(--p1)", { b: 1, size: 16 }) + txt(476, 40, tr("scroungers: head up, watching", "pemulung: tegak, mengamati"), "var(--p2)", { b: 1, size: 16, anc: "end" });
    el.innerHTML = svg(480, 210, s); };

  T.figs.ps = el => {
    el.innerHTML = fig(tr("Payoffs depend on how many scrounge", "Payoff bergantung pada berapa banyak yang memulung"), `${slider("a", tr("finder's share \\(a\\)", "bagian penemu \\(a\\)"), 0, .8, .02, .3)}${slider("G", tr("group size \\(G\\)", "ukuran kelompok \\(G\\)"), 2, 20, 1, 10)}<div class="pp"></div><div class="readout ro"></div>`, `${tr("Food intake per unit time (units of \\(\\lambda F\\)), model of Vickery et al. (1991)", "Asupan makanan per satuan waktu (satuan \\(\\lambda F\\)), model Vickery dkk. (1991)")} · ${ILL}`);
    const go = () => { const a = +$(".a", el).value, G = +$(".G", el).value; $(".av", el).textContent = f2(a); $(".Gv", el).textContent = G;
      const Pf = p => a + (1 - a) / (1 + p * G), Sc = p => (1 - p) * G * (1 - a) / (1 + p * G), ps = 1 - a - 1 / G, inn = ps > 0 && ps < 1;
      $(".pp", el).innerHTML = plot({ x: [0, 1], y: [0, 4], h: 240, tx: [0, .25, .5, .75, 1], ty: [0, 1, 2, 3, 4], xl: tr("share of scroungers p", "porsi pemulung p"), yl: tr("intake", "asupan"), f: [{ fn: Pf, c: "var(--p1)", lab: tr("producer", "produser"), lx: .97, ldy: -12 }, { fn: Sc, c: "var(--p2)", lab: tr("scrounger", "pemulung"), lx: .1, anc: "start", ldx: 12 }], vl: inn ? [{ x: ps, c: "var(--grn)", lab: `p* = ${f2(ps)}`, dy: 120 }] : [], pts: inn ? [{ x: ps, y: Pf(ps), c: "var(--grn)" }] : [] });
      $(".ro", el).innerHTML = inn ? tr(`Left of \\(p^*=${f2(ps)}\\): scrounging pays more. Right of it: producing pays more. So the group is pulled to \\(p^*\\).`, `Kiri dari \\(p^*=${f2(ps)}\\): memulung lebih untung. Di kanannya: memproduksi lebih untung. Jadi kelompok tertarik ke \\(p^*\\).`) : tr(`Here producing always pays more: nobody scrounges.`, `Di sini memproduksi selalu lebih untung: tak ada yang memulung.`); tex($(".ro", el)); };
    $$("input", el).forEach(x => x.oninput = go); go();
  };

  T.figs.learn = el => {
    el.innerHTML = fig(tr("A flock learning over 30 days", "Sekawanan burung belajar selama 30 hari"), `<div class="ctrl"><button class="go">${tr("▶ run 30 days", "▶ jalankan 30 hari")}</button><button class="rs">${tr("new flock", "kawanan baru")}</button></div>${slider("a", tr("finder's share \\(a\\)", "bagian penemu \\(a\\)"), 0, .7, .02, .3)}<div class="pp"></div><div class="readout ro"></div>`, `${tr("Each of 10 birds nudges its chance of scrounging towards whichever option paid more that day (our rule: the real rule is unknown)", "Tiap dari 10 burung menggeser peluang memulungnya ke pilihan yang lebih untung hari itu (aturan kami: aturan aslinya tidak diketahui)")} · ${ILL}`);
    const G = 10; let probs, hist, timer;
    const reset = () => { probs = [...Array(G)].map(() => Math.random()); hist = [probs.reduce((s, p) => s + p, 0) / G]; };
    const draw = () => { const a = +$(".a", el).value, ps = Math.max(0, 1 - a - 1 / G); $(".av", el).textContent = f2(a);
      $(".pp", el).innerHTML = plot({ x: [0, 30], y: [0, 1], h: 230, tx: [0, 10, 20, 30], ty: [0, .5, 1], xl: tr("day", "hari"), yl: tr("share scrounging", "porsi memulung"), hl: [{ y: ps, c: "var(--grn)", lab: `${tr("equilibrium", "ekuilibrium")} p* = ${f2(ps)}` }], segs: hist.slice(1).map((h, i) => ({ x1: i, y1: hist[i], x2: i + 1, y2: h, c: "var(--acc)", w: 3 })), pts: hist.map((h, i) => ({ x: i, y: h, c: "var(--acc)", r: 4.5 })) });
      $(".ro", el).innerHTML = tr(`Day ${hist.length - 1}: share scrounging <b>${f2(hist.at(-1))}</b>. Real spice finches got there in a few days (Mottley &amp; Giraldeau 2000).`, `Hari ${hist.length - 1}: porsi memulung <b>${f2(hist.at(-1))}</b>. Burung pipit rempah sungguhan mencapainya dalam beberapa hari (Mottley &amp; Giraldeau 2000).`); };
    const day = () => { const a = +$(".a", el).value, p = probs.filter(q => Math.random() < q).length / G, Pf = a + (1 - a) / (1 + p * G), Sc = (1 - p) * G * (1 - a) / (1 + p * G);
      probs = probs.map(q => Math.min(1, Math.max(0, q + (Sc > Pf ? .04 : -.04)))); hist.push(probs.reduce((s, q) => s + q, 0) / G); };
    $(".go", el).onclick = () => { clearInterval(timer); reset(); draw(); timer = setInterval(() => { if (!el.isConnected || hist.length > 30) return clearInterval(timer); day(); draw(); }, 120); };
    $(".rs", el).onclick = () => { clearInterval(timer); reset(); draw(); }; $(".a", el).oninput = () => { clearInterval(timer); reset(); draw(); };
    reset(); for (let i = 0; i < 30; i++) day(); draw();
  };
})();
