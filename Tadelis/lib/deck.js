/* Tadelis study decks: shared engine
   - <section class="scr" id=".." data-part="2.1" data-t="title"> screens
   - beats: .b (and .step) revealed one by one; data-s="key" on a beat updates the stage
   - Deck.stage[sectionId] = (key, stageEl, section) => draws the figure for that key
   - keys: → / Space / ↓ next beat, ← / ↑ previous, Shift+→/← next/previous screen
   - URL: #i or #i.n (screen i with n beats shown); ?all shows every beat
*/
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const Deck = window.Deck = { stage: {}, $, $$ };
  window.onerror = (m, s, l) => { const e = $("#err"); if (e) { e.style.display = "block"; e.textContent = "JS error: " + m + " (line " + l + ")"; } };

  /* number formatting: −, ½ */
  /* bilingual: pages with a #lang button show .en or .id content; Deck.L(en,id) for HTML, Deck.T(en,id) for SVG text */
  Deck.lang = () => document.documentElement.dataset.lang === "id" ? "id" : "en";
  Deck.L = (en, id) => `<span class="en">${en}</span><span class="id">${id}</span>`;
  Deck.T = (en, id) => Deck.lang() === "id" ? id : en;
  const tT = s => (Deck.lang() === "id" && s.dataset.tId) || s.dataset.t;
  const pT = g => (Deck.lang() === "id" && g.pid) || g.p;
  Deck.fmt = (x, d = 2) => { if (typeof x === "string") return x; const v = Math.round(x * 10 ** d) / 10 ** d; return String(v).replace(/^-/, "−"); };

  /* ---------------- decision trees ---------------- */
  const P = (...k) => ({ t: "P", k }), N = (...k) => ({ t: "N", k });
  const e = (lab, n, o = {}) => ({ lab, n: (typeof n === "object" ? n : { pay: String(n) }), ...o });
  const V = (node, v) => (node.v = v, node);
  Object.assign(Deck, { P, N, e, V });
  Deck.tree = function (spec, o = {}) {
    spec = JSON.parse(JSON.stringify(spec));
    const dx = o.dx || 105, dy = o.dy || 32, x0 = o.x0 || 62;
    const leaves = n => n.k ? n.k.reduce((s, c) => s + leaves(c.n), 0) : 1;
    const depth = n => n.k ? 1 + Math.max(...n.k.map(c => depth(c.n))) : 0;
    const L = leaves(spec), D = depth(spec); let i = 0;
    (function pl(n, d) {
      if (!n.k) { n.x = x0 + D * dx; n.y = 24 + dy * (i++ + .5); return; }
      n.x = x0 + d * dx; n.k.forEach(c => pl(c.n, d + 1)); n.y = (n.k[0].n.y + n.k.at(-1).n.y) / 2;
    })(spec, 0);
    const W = x0 + D * dx + (o.leafW || 66), H = 24 + L * dy + 14;
    let s = "", nodes = "";
    (function dr(n, root) {
      if (n.k) n.k.forEach(c => {
        const ch = c.n, col = c.hl ? "var(--acc)" : c.dim || c.cut ? "var(--line)" : "var(--mut)";
        s += `<line x1="${n.x}" y1="${n.y}" x2="${ch.x}" y2="${ch.y}" style="stroke:${col};stroke-width:${c.hl ? 3.2 : 1.6}${c.dim || c.cut ? ";stroke-dasharray:5 4" : ""}"/>`;
        const t = Math.min(.6, dx * .6 / (ch.x - n.x)), mx = n.x + t * (ch.x - n.x), my = n.y + t * (ch.y - n.y);
        const isP = n.t === "P", fill = c.hl ? "var(--acc)" : isP ? "var(--p1)" : "var(--fg)";
        let lx = mx - 3, ly, anc = "end";
        if (Math.abs(ch.y - n.y) < 2) { lx = mx; ly = my - 6; anc = "middle"; } else if (ch.y < n.y) ly = my - 4; else ly = my + 13;
        s += `<text x="${lx}" y="${ly}" text-anchor="${anc}" style="fill:${fill};opacity:${c.dim || c.cut ? .5 : 1};paint-order:stroke;stroke:var(--card2);stroke-width:4px" font-size="12.5" font-weight="${isP || c.hl ? 700 : 400}">${c.lab}</text>`;
        if (c.sub) s += `<text x="${lx}" y="${Math.abs(ch.y - n.y) < 2 ? my + 15 : ly + (ch.y < n.y ? -13 : 13)}" text-anchor="${anc}" style="fill:var(--mut)" font-size="10.5">${c.sub}</text>`;
        if (c.cut) s += `<text x="${n.x + (ch.x - n.x) * .3}" y="${n.y + (ch.y - n.y) * .3 + 4}" text-anchor="middle" style="fill:var(--red)" font-size="14" font-weight="700">✗</text>`;
        dr(ch, false);
      });
      if (!n.k) { nodes += `<text x="${n.x + 6}" y="${n.y + 4.5}" style="fill:${n.hl ? "var(--acc)" : "var(--fg)"};opacity:${n.dim ? .45 : 1}" font-size="13" font-weight="${n.hl ? 700 : 400}">${n.pay}</text>`; return; }
      if (n.t === "P") {
        nodes += `<rect x="${n.x - 6}" y="${n.y - 6}" width="12" height="12" style="fill:var(--p1)"/>`;
        nodes += root ? `<text x="${n.x - 10}" y="${n.y + 4}" text-anchor="end" style="fill:var(--p1)" font-size="12.5" font-weight="700">Player</text>`
          : `<text x="${n.x}" y="${n.y - 10}" text-anchor="middle" style="fill:var(--p1)" font-size="10.5">Player</text>`;
      } else {
        nodes += `<circle cx="${n.x}" cy="${n.y}" r="9" style="fill:var(--card);stroke:var(--red);stroke-width:1.7"/><text x="${n.x}" y="${n.y + 4}" text-anchor="middle" style="fill:var(--red)" font-size="11" font-weight="700">N</text>`;
        if (root) nodes += `<text x="${n.x - 13}" y="${n.y + 4}" text-anchor="end" style="fill:var(--red)" font-size="11.5">Nature</text>`;
      }
      if (n.g) nodes += `<text x="${n.x}" y="${n.y - (n.t === "P" && !root ? 22 : 14)}" text-anchor="middle" style="fill:var(--pur)" font-size="10.5" font-weight="700">${n.g}</text>`;
      if (n.v) nodes += `<text x="${n.x + 4}" y="${n.y + 26}" text-anchor="end" style="fill:var(--grn);paint-order:stroke;stroke:var(--card2);stroke-width:5px" font-size="12" font-weight="700">${n.v}</text>`;
    })(spec, true);
    return `<svg class="tree" viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W * (o.scale || 1.45))}px" font-family="system-ui,sans-serif">${s}${nodes}</svg>`;
  };

  /* ---------------- function plots ---------------- */
  Deck.plot = function (o) {
    const W = o.w || 470, H = o.h || 260, m = { l: o.ml || 46, r: 16, t: 14, b: 38 };
    const X = x => m.l + (x - o.x[0]) / (o.x[1] - o.x[0]) * (W - m.l - m.r), Y = y => H - m.b - (y - o.y[0]) / (o.y[1] - o.y[0]) * (H - m.t - m.b);
    const cy = y => Math.max(o.y[0], Math.min(o.y[1], y));
    let s = "";
    (o.rect || []).forEach(r => s += `<rect x="${X(r.x0)}" y="${Y(r.y1)}" width="${Math.max(0, X(r.x1) - X(r.x0))}" height="${Math.max(0, Y(r.y0) - Y(r.y1))}" style="fill:${r.c};opacity:${r.op ?? .3}"/>`);
    (o.area || []).forEach(a => { let d = `M${X(a.a)},${Y(Math.max(o.y[0], 0))}`; for (let j = 0; j <= 120; j++) { const x = a.a + (a.b - a.a) * j / 120; d += `L${X(x).toFixed(1)},${Y(cy(a.fn(x))).toFixed(1)}`; } d += `L${X(a.b)},${Y(Math.max(o.y[0], 0))}Z`; s += `<path d="${d}" style="fill:${a.c};opacity:${a.op ?? .25}"/>`; });
    (o.bars || []).forEach(b => s += `<rect x="${X(b.x0)}" y="${Y(Math.max(b.y, 0))}" width="${Math.max(0, X(b.x1) - X(b.x0))}" height="${Math.abs(Y(b.y) - Y(0))}" style="fill:${b.c};opacity:${b.op ?? .85}"/>` + (b.lab ? `<text x="${(X(b.x0) + X(b.x1)) / 2}" y="${Y(Math.max(b.y, 0)) - 4}" text-anchor="middle" style="fill:var(--fg)" font-size="11">${b.lab}</text>` : ""));
    s += `<line x1="${m.l}" y1="${Y(Math.max(o.y[0], Math.min(0, o.y[1])))}" x2="${W - m.r}" y2="${Y(Math.max(o.y[0], Math.min(0, o.y[1])))}" style="stroke:var(--mut)"/><line x1="${X(Math.max(o.x[0], Math.min(0, o.x[1])))}" y1="${m.t}" x2="${X(Math.max(o.x[0], Math.min(0, o.x[1])))}" y2="${H - m.b}" style="stroke:var(--mut)"/>`;
    (o.tx || []).forEach(t => s += `<text x="${X(t)}" y="${H - m.b + 15}" style="fill:var(--mut)" font-size="11" text-anchor="middle">${o.txf ? o.txf(t) : Deck.fmt(t)}</text>`);
    (o.ty || []).forEach(t => s += `<text x="${X(Math.max(o.x[0], Math.min(0, o.x[1]))) - 6}" y="${Y(t) + 4}" style="fill:var(--mut)" font-size="11" text-anchor="end">${o.tyf ? o.tyf(t) : Deck.fmt(t)}</text>`);
    if (o.xl) s += `<text x="${(m.l + W - m.r) / 2}" y="${H - 5}" style="fill:var(--fg)" font-size="12" text-anchor="middle">${o.xl}</text>`;
    if (o.yl) s += `<text x="${X(Math.max(o.x[0], Math.min(0, o.x[1]))) + 6}" y="${m.t + 4}" style="fill:var(--fg)" font-size="12">${o.yl}</text>`;
    (o.hl || []).forEach(v => s += `<line x1="${m.l}" y1="${Y(v.y)}" x2="${W - m.r}" y2="${Y(v.y)}" style="stroke:${v.c};stroke-dasharray:4 4"/>` + (v.lab ? `<text x="${W - m.r - 2}" y="${Y(v.y) - 4}" text-anchor="end" style="fill:${v.c}" font-size="11.5">${v.lab}</text>` : ""));
    (o.vl || []).forEach(v => s += `<line x1="${X(v.x)}" y1="${m.t}" x2="${X(v.x)}" y2="${H - m.b}" style="stroke:${v.c};stroke-dasharray:4 4"/>` + (v.lab ? `<text x="${X(v.x) + (v.left ? -4 : 4)}" y="${m.t + 12 + (v.dy || 0)}" text-anchor="${v.left ? "end" : "start"}" style="fill:${v.c}" font-size="11.5">${v.lab}</text>` : ""));
    (o.f || []).forEach(c => { let d = "", pen = false; const a = c.a ?? o.x[0], b = c.b ?? o.x[1]; for (let j = 0; j <= 300; j++) { const x = a + (b - a) * j / 300, y = c.fn(x); if (!isFinite(y)) { pen = false; continue; } d += (pen ? "L" : "M") + X(x).toFixed(1) + "," + Y(cy(y)).toFixed(1); pen = true; } s += `<path d="${d}" style="fill:none;stroke:${c.c};stroke-width:${c.w || 2.6}${c.dash ? ";stroke-dasharray:" + c.dash : ""};opacity:${c.op ?? 1}"/>`; if (c.lab) { const lx = c.lx ?? b; s += `<text x="${X(lx) + (c.ldx ?? 4)}" y="${Y(cy(c.fn(lx))) + (c.ldy ?? -6)}" style="fill:${c.c}" font-size="12" font-weight="700" text-anchor="${c.anc || "end"}">${c.lab}</text>`; } });
    (o.segs || []).forEach(g => s += `<line x1="${X(g.x1)}" y1="${Y(g.y1)}" x2="${X(g.x2)}" y2="${Y(g.y2)}" style="stroke:${g.c};stroke-width:${g.w || 2}${g.dash ? ";stroke-dasharray:" + g.dash : ""}"/>`);
    (o.pts || []).forEach(p => s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.r || 5}" style="fill:${p.c};stroke:var(--bg);stroke-width:1.5"/>` + (p.lab ? `<text x="${X(p.x) + (p.dx ?? 8)}" y="${Y(p.y) + (p.dy ?? -8)}" style="fill:${p.c}" font-size="12" font-weight="700" text-anchor="${p.anc || "start"}">${p.lab}</text>` : ""));
    (o.txt || []).forEach(t => s += `<text x="${X(t.x)}" y="${Y(t.y)}" style="fill:${t.c || "var(--fg)"}" font-size="${t.size || 12}" font-weight="${t.b ? 700 : 400}" text-anchor="${t.anc || "middle"}">${t.t}</text>`);
    return `<svg class="plotsvg" viewBox="0 0 ${W} ${H}" font-family="system-ui,sans-serif">${s}</svg>`;
  };

  /* helpers for stage code */
  Deck.fig = (title, body, cap, now) => `<div class="fig">${title ? `<div class="ft${now ? " now" : ""}">${title}</div>` : ""}${body}${cap ? `<div class="figcap">${cap}</div>` : ""}</div>`;
  Deck.duo = (a, b) => `<div class="duo">${a}${b}</div>`;
  const DELIM = [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }];
  Deck.tex = el => { if (window.renderMathInElement && el) renderMathInElement(el, { delimiters: DELIM, throwOnError: false, ignoredClasses: ["tree", "plotsvg"] }); };

  /* ---------------- engine ---------------- */
  let S = [], cur = 0, timer = null;
  function stageFor(sec, force) {
    const st = $(".stage", sec), fn = Deck.stage[sec.id]; if (!st || !fn) return;
    let key = sec.dataset.s0 || null;
    for (let i = sec._n - 1; i >= 0; i--) if (sec._b[i].dataset.s) { key = sec._b[i].dataset.s; break; }
    if (key !== sec._key || force) { sec._key = key; fn(key, st, sec); Deck.tex(st); }
  }
  function setRev(sec, n, scroll) {
    n = Math.max(sec._b.length ? 1 : 0, Math.min(sec._b.length, n)); sec._n = n;
    sec._b.forEach((b, i) => { b.classList.toggle("on", i < n); b.classList.toggle("cur", i === n - 1); });
    if (sec._dots) sec._dots.innerHTML = `<span>${Deck.T("Step", "Langkah")} ${n} / ${sec._b.length}</span>` + sec._b.map((b, i) => `<i class="${i < n - 1 ? "on" : i === n - 1 ? "cur" : ""}" data-i="${i + 1}"></i>`).join("");
    stageFor(sec);
    if (scroll && sec._b[n - 1]) sec._b[n - 1].scrollIntoView({ block: "nearest", behavior: "smooth" });
    history.replaceState(null, "", location.search + "#" + cur + "." + n);
  }
  function timeline() {
    const sec = S[cur], parts = Deck.parts, pj = parts.indexOf(sec._part);
    $$("#tl .pt").forEach((b, j) => { b.classList.toggle("now", j === pj); b.classList.toggle("done", j < pj); });
    $("#tl .subs").innerHTML = sec._part.idx.map(i => `<button class="sc ${i === cur ? "now" : i < cur ? "done" : ""}" data-i="${i}">${tT(S[i])}</button>`).join("");
    $$("#tl .sc").forEach(b => b.onclick = () => show(+b.dataset.i, 1));
  }
  function show(i, n) {
    cur = Math.max(0, Math.min(S.length - 1, i));
    S.forEach((s, k) => s.classList.toggle("on", k === cur));
    const sec = S[cur]; $("#jump").value = cur; $("#cnt").textContent = `${Deck.T("screen", "layar")} ${cur + 1} / ${S.length}`;
    timeline(); sec.scrollTop = 0;
    setRev(sec, n === "all" ? sec._b.length : (n ?? 1), false);
    if (n !== "all" && n > 1) requestAnimationFrame(() => sec._b[sec._n - 1] && sec._b[sec._n - 1].scrollIntoView({ block: "center" }));
    requestAnimationFrame(() => stageFor(sec, true));
  }
  Deck.show = show;
  function next() { const sec = S[cur]; if (sec._n < sec._b.length) setRev(sec, sec._n + 1, true); else if (cur < S.length - 1) show(cur + 1, 1); else stop(); }
  function prev() { const sec = S[cur]; if (sec._n > 1) setRev(sec, sec._n - 1, true); else if (cur > 0) show(cur - 1, "all"); }
  function stop() { clearInterval(timer); timer = null; const b = $("#play"); if (b) { b.textContent = Deck.T("▶ auto-play", "▶ putar otomatis"); b.classList.remove("on"); } }
  Deck.next = next; Deck.prev = prev;

  Deck.init = function () {
    S = $$("section.scr"); Deck.S = S;
    const parts = Deck.parts = [];
    S.forEach((s, i) => { const p = s.dataset.part; let g = parts.find(x => x.p === p); if (!g) { g = { p, pid: s.dataset.partId, idx: [] }; parts.push(g); } g.idx.push(i); s._part = g;
      s._b = $$(".b, .step", s); s._n = 0; const r = $(".read", s);
      if (s._b.length) { const d = document.createElement("div"); d.className = "bdots"; const h2 = s.querySelector("h2"); if (r) r.prepend(d); else if (h2) h2.after(d); else s.prepend(d); s._dots = d;
        d.addEventListener("click", ev => { if (ev.target.dataset.i) setRev(s, +ev.target.dataset.i, true); }); }
      s._b.forEach((b, k) => b.addEventListener("click", ev => { if (ev.target.closest("button,input,a")) return; if (k + 1 !== s._n) setRev(s, k + 1, false); }));
    });
    const jump = $("#jump");
    const chrome = () => {
      $("#tl").innerHTML = `<div class="parts">${parts.map((g, j) => `<button class="pt" data-j="${j}"><i></i><span>${pT(g)}</span></button>`).join("")}</div><div class="subs"></div>`;
      $$("#tl .pt").forEach(b => b.onclick = () => show(parts[+b.dataset.j].idx[0], 1));
      jump.innerHTML = ""; S.forEach((s, i) => jump.add(new Option(`${i + 1}. ${tT(s)}`, i))); jump.value = cur;
    };
    const lb = $("#lang");
    if (lb) { const q = new URLSearchParams(location.search).get("lang"); let l = q; if (!l) try { l = localStorage.getItem("tadelis-lang"); } catch (e) { }
      document.documentElement.dataset.lang = l === "id" ? "id" : "en";
      const lab = () => { lb.innerHTML = Deck.lang() === "id" ? "<b>ID</b> · EN" : "<b>EN</b> · ID";
        [["prev", "◀ back", "◀ mundur"], ["next", "next ▶", "lanjut ▶"], ["allb", "show whole screen", "tampilkan semua"]].forEach(([i, e, d]) => { const b = $("#" + i); if (b) b.textContent = Deck.T(e, d); });
        const pl = $("#play"); if (pl && !timer) pl.textContent = Deck.T("▶ auto-play", "▶ putar otomatis"); const c = $("#cnt"); if (c && S[cur]) c.textContent = `${Deck.T("screen", "layar")} ${cur + 1} / ${S.length}`; };
      lab(); lb.onclick = () => { document.documentElement.dataset.lang = Deck.lang() === "id" ? "en" : "id"; try { localStorage.setItem("tadelis-lang", Deck.lang()); } catch (e) { } lab(); chrome(); timeline(); setRev(S[cur], S[cur]._n, false); stageFor(S[cur], true); }; }
    chrome(); jump.onchange = () => show(+jump.value, 1);
    $("#next").onclick = next; $("#prev").onclick = prev;
    $("#allb").onclick = () => setRev(S[cur], S[cur]._b.length, true);
    $("#play").onclick = () => { if (timer) return stop(); $("#play").textContent = Deck.T("❚❚ pause", "❚❚ jeda"); $("#play").classList.add("on"); timer = setInterval(next, +(document.body.dataset.pace || 3200)); };
    $("#theme").onclick = () => { const t = document.documentElement.dataset.theme === "light" ? "dark" : "light"; document.documentElement.dataset.theme = t; try { localStorage.setItem("tadelis-theme", t); } catch (e) { } };
    document.addEventListener("keydown", ev => {
      if (["INPUT", "SELECT", "TEXTAREA"].includes(ev.target.tagName)) return;
      if (ev.shiftKey && ev.key === "ArrowRight") { ev.preventDefault(); show(cur + 1, 1); }
      else if (ev.shiftKey && ev.key === "ArrowLeft") { ev.preventDefault(); show(cur - 1, 1); }
      else if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(ev.key)) { ev.preventDefault(); stop(); next(); }
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(ev.key)) { ev.preventDefault(); stop(); prev(); }
    });
    const go = () => {
      if (!window.renderMathInElement) return setTimeout(go, 40);
      renderMathInElement(document.body, { delimiters: DELIM, throwOnError: false, ignoredClasses: ["tree", "plotsvg", "stage"] });
      const h = location.hash.slice(1).split("."), all = location.search.includes("all"); if (all || location.search.includes("noanim")) document.body.classList.add("noanim");
      if (all) S.forEach(s => setRevQuiet(s, s._b.length));
      show(parseInt(h[0]) || 0, all ? "all" : (h[1] ? +h[1] : 1));
    };
    /* deferred KaTeX scripts are ready at DOMContentLoaded: render then, before the load event */
    if (window.renderMathInElement || document.readyState !== "loading") go(); else document.addEventListener("DOMContentLoaded", go);
  };
  function setRevQuiet(s, n) { s._n = n; s._b.forEach((b, i) => b.classList.toggle("on", i < n)); }
})();
