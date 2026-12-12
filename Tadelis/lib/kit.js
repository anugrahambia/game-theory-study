/* Shared toolkit for Tadelis Ch4+ decks and the math primer (needs deck.js first).
   Kit.BM(host, g): clickable bi-matrix. g = { R: row labels, C: col labels, P: [[ [u1,u2], ... ]], r, c (player names), sm }
   Kit.L(en,id) bilingual HTML · Kit.T(en,id) current-language text (use in SVG) */
(function () {
  const { $, $$ } = Deck;
  const K = window.Kit = {};
  K.L = Deck.L; K.T = Deck.T;
  K.F = x => typeof x === "string" ? x : Deck.fmt(x).replace(/^(−?)0\.5$/, "$1½");
  K.f2 = x => Deck.fmt(x, 2); K.f3 = x => Deck.fmt(x, 3);
  K.tag = (c, t) => `<span class="tag ${c}">${t || ""}</span>`;
  K.ME = `<span class="tag t-me"></span>`;
  K.svg = (w, h, s, mw) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${mw || Math.round(w * 1.3)}px" font-family="system-ui,sans-serif" font-size="13">${s}</svg>`;
  K.txt = (x, y, t, c = "var(--fg)", o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anc || "middle"}" style="fill:${c};paint-order:stroke;stroke:var(--card2);stroke-width:3px" font-size="${o.size || 13}" font-weight="${o.b ? 700 : 400}">${t}</text>`;
  K.box = (x, y, w, h, t, c = "var(--line)", o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:${o.fill || "var(--card)"};stroke:${c};stroke-width:${o.sw || 2}${o.dash ? ";stroke-dasharray:5 4" : ""}"/>` +
    String(t).split("|").map((l, k, a) => `<text x="${x + w / 2}" y="${y + h / 2 + 4.5 + (k - (a.length - 1) / 2) * 15}" text-anchor="middle" style="fill:${o.tc || "var(--fg)"}" font-size="${o.size || 13}" font-weight="${o.b ? 700 : 400}">${l}</text>`).join("");
  K.arr = (x1, y1, x2, y2, c = "var(--mut)", o = {}) => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 10 * Math.cos(a), hy = y2 - 10 * Math.sin(a), p = d => `${hx + 5.5 * Math.cos(a + d)},${hy + 5.5 * Math.sin(a + d)}`;
    return `<line x1="${x1}" y1="${y1}" x2="${hx}" y2="${hy}" style="stroke:${c};stroke-width:${o.w || 2.2}${o.dash ? ";stroke-dasharray:5 4" : ""}"/><polygon points="${x2},${y2} ${p(Math.PI / 2)} ${p(-Math.PI / 2)}" style="fill:${c}"/>`; };
  K.slider = (cl, lab, min, max, step, val, col) => `<div class="ctrl"><span style="min-width:150px${col ? ";color:" + col : ""}">${lab}</span><input type="range" class="${cl}" min="${min}" max="${max}" step="${step}" value="${val}"><b class="${cl}v" style="min-width:52px"></b></div>`;
  K.cards = (items, now, cols) => `<div class="cards" style="grid-template-columns:repeat(${cols || 2},1fr)">${items.map((x, i) => `<div class="${now === "all" || (now || []).includes(i) ? "now" : ""}">${x}</div>`).join("")}</div>`;
  K.fig = Deck.fig; K.duo = Deck.duo; K.plot = Deck.plot; K.tex = Deck.tex;

  /* ---------- bi-matrix ---------- */
  const CL = ["k1", "k2", "k3"];
  K.BM = function (host, g) {
    const cls = g.cls || CL, wrap = document.createElement("div"); wrap.className = "bm";
    const n1 = g.r || K.T("Player 1", "Pemain 1"), n2 = g.c || K.T("Player 2", "Pemain 2");
    let t = `<table class="mx${g.sm ? " sm" : ""}"><tr><td></td><td></td><th colspan="${g.C.length}" class="cp">${n2}</th></tr><tr><td></td><td></td>${g.C.map((c, j) => `<th class="cl" data-j="${j}">${c}</th>`).join("")}</tr>`;
    g.R.forEach((r, i) => { t += `<tr>${i === 0 ? `<th rowspan="${g.R.length}" class="rp">${n1}</th>` : ""}<th class="rl" data-i="${i}">${r}</th>` + g.C.map((c, j) => `<td class="c" data-i="${i}" data-j="${j}"></td>`).join("") + "</tr>"; });
    wrap.innerHTML = t + `</table><svg class="ov"></svg>`; host.appendChild(wrap);
    const ov = $("svg.ov", wrap);
    const api = {
      wrap, g, n1, n2,
      cell: (i, j) => $(`td.c[data-i="${i}"][data-j="${j}"]`, wrap),
      fill() { g.R.forEach((r, i) => g.C.forEach((c, j) => { const v = g.P[i][j]; api.cell(i, j).innerHTML = v.map((x, k) => `<span class="${cls[k]}">${K.F(x)}</span>`).join(", "); })); return api; },
      clear() { $$("td.c", wrap).forEach(x => { x.classList.remove("hl", "ok", "dim", "band1", "bad"); $$("span", x).forEach(s => s.classList.remove("e", "faded", "ul", "ol")); }); $$("th", wrap).forEach(x => x.classList.remove("band", "gone")); ov.innerHTML = ""; return api; },
      mark(i, j, ...c) { api.cell(i, j).classList.add(...c); return api; },
      emph(i, j, k, c = "e") { const s = api.cell(i, j).children[k]; if (s) s.classList.add(c); return api; },
      row(i, ...c) { g.C.forEach((_, j) => api.cell(i, j).classList.add(...c)); return api; },
      col(j, ...c) { g.R.forEach((_, i) => api.cell(i, j).classList.add(...c)); return api; },
      goneRow(i) { api.row(i, "dim"); $(`th.rl[data-i="${i}"]`, wrap).classList.add("gone"); return api; },
      goneCol(j) { api.col(j, "dim"); $(`th.cl[data-j="${j}"]`, wrap).classList.add("gone"); return api; },
      band(type, idx) { if (type === "col") { api.col(idx, "band1"); $(`th.cl[data-j="${idx}"]`, wrap).classList.add("band"); } else { api.row(idx, "band1"); $(`th.rl[data-i="${idx}"]`, wrap).classList.add("band"); } return api; },
      /* underline player-1 best replies in each column, overline player-2 best replies in each row (Tadelis §5.1.1) */
      lines(o = {}) { const R = g.R.length, C = g.C.length;
        if (o.p1 !== false) for (let j = 0; j < C; j++) { const m = Math.max(...g.P.map(r => r[j][0])); for (let i = 0; i < R; i++) if (Math.abs(g.P[i][j][0] - m) < 1e-9) api.emph(i, j, 0, "ul"); }
        if (o.p2 !== false) for (let i = 0; i < R; i++) { const m = Math.max(...g.P[i].map(c => c[1])); for (let j = 0; j < C; j++) if (Math.abs(g.P[i][j][1] - m) < 1e-9) api.emph(i, j, 1, "ol"); }
        return api; },
      nash() { const out = []; g.R.forEach((_, i) => g.C.forEach((_, j) => { const a = g.P[i][j]; if (g.P.every(r => r[j][0] <= a[0] + 1e-9) && g.P[i].every(c => c[1] <= a[1] + 1e-9)) out.push([i, j]); })); return out; },
      arrow(a, b, color) {
        const W = wrap.getBoundingClientRect(); if (!W.width) return api;
        const r1 = api.cell(...a).getBoundingClientRect(), r2 = api.cell(...b).getBoundingClientRect();
        let x1 = r1.left + r1.width / 2 - W.left, y1 = r1.top + r1.height / 2 - W.top, x2 = r2.left + r2.width / 2 - W.left, y2 = r2.top + r2.height / 2 - W.top;
        if (a[1] === b[1]) { x1 -= r1.width * .34; x2 = x1; const s = Math.sign(y2 - y1); y1 += s * r1.height * .28; y2 -= s * r2.height * .28; }
        else { y1 += r1.height * .33; y2 = y1; const s = Math.sign(x2 - x1); x1 += s * r1.width * .3; x2 -= s * r2.width * .3; }
        ov.setAttribute("width", W.width); ov.setAttribute("height", W.height); ov.innerHTML += K.arr(x1, y1, x2, y2, color, { w: 3.2 }); return api; },
      onClick(fn) { $$("td.c", wrap).forEach(x => x.onclick = () => fn(+x.dataset.i, +x.dataset.j)); return api; },
      onRow(fn) { $$("th.rl", wrap).forEach(x => { x.style.cursor = "pointer"; x.onclick = () => fn(+x.dataset.i); }); return api; },
      onCol(fn) { $$("th.cl", wrap).forEach(x => { x.style.cursor = "pointer"; x.onclick = () => fn(+x.dataset.j); }); return api; },
    };
    return api.fill();
  };
  K.mxFig = (st, title, g, cap) => { st.innerHTML = K.fig(title, `<div class="h"></div><div class="readout o" style="display:none"></div>`, cap, true); const bm = K.BM($(".h", st), g); bm.out = $(".o", st); return bm; };
  K.say = (bm, html) => { bm.out.style.display = "block"; bm.out.innerHTML = html; Deck.tex(bm.out); };

  /* compare two rows (player 1) or two columns (player 2) cell by cell */
  K.compare = (g, who, a, b) => {
    const n = who === 1 ? g.C.length : g.R.length, k = who === 1 ? 0 : 1, rows = [];
    let allGt = true, allGe = true;
    for (let t = 0; t < n; t++) { const va = who === 1 ? g.P[a][t][k] : g.P[t][a][k], vb = who === 1 ? g.P[b][t][k] : g.P[t][b][k]; if (!(va > vb)) allGt = false; if (!(va >= vb)) allGe = false; rows.push([who === 1 ? g.C[t] : g.R[t], va, vb]); }
    return { rows, allGt, allGe };
  };

  /* click-a-cell deviation test (Nash check), bilingual */
  K.dev = (bm, i, j) => {
    const { P, R, C } = bm.g; bm.clear(); bm.mark(i, j, "hl");
    let b1 = i; P.forEach((row, k) => { if (row[j][0] > P[b1][j][0] + 1e-9) b1 = k; });
    let b2 = j; P[i].forEach((c, k) => { if (c[1] > P[i][b2][1] + 1e-9) b2 = k; });
    const m = [];
    if (b1 !== i) { bm.arrow([i, j], [b1, j], "var(--p1)"); m.push(`<span class="k1">${bm.n1}</span> ${K.T("would switch to", "akan pindah ke")} <b>${R[b1]}</b> (${K.F(P[b1][j][0])} &gt; ${K.F(P[i][j][0])}).`); }
    else m.push(`<span class="k1">${bm.n1}</span> ${K.T("can't do better than", "tak bisa lebih baik dari")} ${K.F(P[i][j][0])} ✓`);
    if (b2 !== j) { bm.arrow([i, j], [i, b2], "var(--p2)"); m.push(`<span class="k2">${bm.n2}</span> ${K.T("would switch to", "akan pindah ke")} <b>${C[b2]}</b> (${K.F(P[i][b2][1])} &gt; ${K.F(P[i][j][1])}).`); }
    else m.push(`<span class="k2">${bm.n2}</span> ${K.T("can't do better than", "tak bisa lebih baik dari")} ${K.F(P[i][j][1])} ✓`);
    const ok = b1 === i && b2 === j; if (ok) bm.mark(i, j, "ok");
    K.say(bm, `<b>(${R[i]}, ${C[j]})</b>: ` + m.join("<br>") + "<br>" + (ok ? `<b style="color:var(--grn)">✓ ${K.T("Nash equilibrium: nobody regrets", "ekuilibrium Nash: tak ada yang menyesal")}</b>` : `<b style="color:var(--red)">✗ ${K.T("not a Nash equilibrium", "bukan ekuilibrium Nash")}</b>`));
    return ok;
  };
  K.devFig = (st, title, g, start, cap) => { const bm = K.mxFig(st, title, g, cap || K.T("Click any cell: arrows show who would switch.", "Klik sel mana pun: panah menunjukkan siapa yang ingin pindah.")); bm.onClick((i, j) => K.dev(bm, i, j)); if (start) { K.dev(bm, ...start); requestAnimationFrame(() => K.dev(bm, ...start)); } return bm; };
})();
