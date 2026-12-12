/* Chapter 2 stage figures & widgets. Each Deck.stage[id](key, el) redraws the right-hand stage. */
(function () {
  const { P, N, e, V, $, $$, fig, duo } = Deck, T = Deck.tree, PL = Deck.plot, f = Deck.fmt, St = Deck.stage;
  const tex = el => Deck.tex(el);

  /* ---------------- tree library ---------------- */
  const F11 = () => P(e("a", "eat Apple Jacks"), e("b", "eat Bran Flakes"));
  const F00 = () => P(e("g", "profit 10 or 0 ?"), e("s", "profit 10 or 0 ?"));
  const F10 = () => P(e("g", N(e("?", 10), e("?", 0))), e("s", N(e("?", 10), e("?", 0))));
  const FCER = () => P(e("a", N(e("1", "Apple Jacks"), e("0", { pay: "Bran Flakes", dim: 1 }, { dim: 1 }))), e("b", N(e("0", { pay: "Apple Jacks", dim: 1 }, { dim: 1 }), e("1", "Bran Flakes"))));
  function f21(o = {}) {
    const L = o.cond ? ["p(10|g)=0.75", "p(0|g)=0.25", "p(10|s)=0.5", "p(0|s)=0.5"] : ["0.75", "0.25", "0.5", "0.5"];
    const g = N(e(L[0], 10, { hl: o.hp }), e(L[1], 0)), s = N(e(L[2], 10, { hl: o.hp }), e(L[3], 0));
    if (o.vg) V(g, o.vg); if (o.vs) V(s, o.vs);
    return P(e("g", g, { hl: o.hg, dim: o.dg }), e("s", s, { hl: o.hs, dim: o.ds }));
  }
  function f23(o = {}) {
    const m1 = o.m1 ?? "−1";
    const g = N(e("0.75", { pay: "9", hl: o.hlLeaf }), e("0.25", { pay: m1, hl: o.hlLeaf || o.hlM })), s = N(e("0.5", 10), e("0.5", 0));
    if (o.vg) V(g, o.vg); if (o.vs) V(s, o.vs);
    return P(e("g", g, { hl: o.hg, dim: o.dg }), e("s", s, { hl: o.hs, dim: o.ds }));
  }
  function f22(o = {}) {
    const p = o.paths || [];
    const sNode = N(e("0.5", 10, { hl: o.hs }), e("0.5", 0, { hl: o.hs }));
    if (o.stage1) return P(e("g", N(e("0.625", "R&amp;D succeeds → ?", { sub: "" }), e("0.375", "R&amp;D fails → ?"))), e("s", sNode));
    const lf = (val, id, lab) => ({ pay: lab || String(val), hl: p.includes(id) });
    return P(
      e("g", N(
        e("0.625", N(e("0.9", lf(10, 1, o.l1), { hl: p.includes(1) }), e("0.1", lf(0, 3, o.l3), { hl: p.includes(3) })), { sub: "R&amp;D succeeds", hl: p.includes(1) || p.includes(3) }),
        e("0.375", N(e("0.5", lf(10, 2, o.l2), { hl: p.includes(2) }), e("0.5", lf(0, 4, o.l4), { hl: p.includes(4) })), { sub: "R&amp;D fails", hl: p.includes(2) || p.includes(4) })), { hl: p.length > 0 }),
      e("s", sNode, { hl: o.hs }));
  }
  function f24(o = {}) {
    const net = o.net, gN = N(e("0.25", net ? "22" : "32−10", { sub: "strong" }), e("0.5", net ? "6" : "16−10", { sub: "average" }), e("0.25", net ? "2" : "12−10", { sub: "weak" }));
    const dN = N(e("0.25", 12, { sub: "strong" }), e("0.5", 8, { sub: "average" }), e("0.25", 4, { sub: "weak" }));
    if (o.vg) V(gN, o.vg); if (o.vd) V(dN, o.vd);
    return P(e("Get MBA", gN, { hl: o.hg, dim: o.dg }), e("Don't", dN, { hl: o.hd, dim: o.dd }));
  }
  function f25(o = {}) {
    const S = P(e("m", V(N(e("0.9", 14), e("0.1", "−6")), o.vsm || ""), { hl: o.hsm, cut: o.csm }), e("d", V(N(e("0.9", 10), e("0.1", 0)), o.vsd || ""), { hl: o.hsd, cut: o.csd }));
    const Fl = P(e("m", V(N(e("0.5", 14), e("0.5", "−6")), o.vfm || ""), { hl: o.hfm, cut: o.cfm }), e("d", V(N(e("0.5", 10), e("0.5", 0)), o.vfd || ""), { hl: o.hfd, cut: o.cfd }));
    if (o.groups) { S.g = "Group 1"; Fl.g = "Group 1"; }
    if (o.vS) V(S, o.vS); if (o.vF) V(Fl, o.vF);
    const root = P(e("g", N(e("0.625", S, { sub: "R&amp;D succeeds" }), e("0.375", Fl, { sub: "R&amp;D fails" }))), e("s", N(e("0.5", 10), e("0.5", 0))));
    if (o.groups) root.g = "Group 2";
    return root;
  }
  function f26(o = {}) {
    const g = N(e("0.625", { pay: o.lab ? "12 (then m)" : "12", hl: 1 }, { sub: "R&amp;D succeeds" }), e("0.375", { pay: o.lab ? "5 (then d)" : "5", hl: 1 }, { sub: "R&amp;D fails" })), s = N(e("0.5", 10), e("0.5", 0));
    if (o.vg) V(g, o.vg); if (o.vs) V(s, o.vs);
    return P(e("g", g, { hl: o.hg }), e("s", s, { dim: o.ds }));
  }
  function f27(d) {
    const a = d === undefined ? "10δ − 1" : f(10 * d - 1), b = d === undefined ? "10δ" : f(10 * d);
    return P(e("g", N(e("0.75", { pay: a, hl: 1 }), e("0.25", "−1"))), e("s", N(e("0.5", { pay: b, hl: 1 }), e("0.5", 0))));
  }
  function f28(o = {}) {
    const st = o.st || {}, n = (k, a, b) => {
      const pick = st[k]; const node = P(e("MBA", { pay: String(a), hl: pick === "m" }, { hl: pick === "m", dim: pick === "d" }), e("Don't", { pay: String(b), hl: pick === "d" }, { hl: pick === "d", dim: pick === "m" }));
      return node;
    };
    const root = N(e("0.25", n("s", 22, 12), { sub: "strong" }), e("0.5", n("a", 6, 8), { sub: "average" }), e("0.25", n("w", 2, 4), { sub: "weak" }));
    if (o.v) V(root, o.v);
    return root;
  }
  const tr = (spec, o) => T(spec, o);

  /* ---------------- small helpers ---------------- */
  const bars = (rows) => rows.map(r => `<div class="pbar"><span>${r[0]}</span><div class="tr">${r[1].map(s => `<i style="width:${s[0] * 100}%;background:${s[1]}"></i>`).join("")}</div><b>${r[2]}</b></div>`).join("");
  const mapSvg = (L, R, E, h = 150) => {
    const y = (n, i) => 30 + (h - 50) * (n === 1 ? .5 : i / (n - 1));
    let s = `<text x="60" y="16" text-anchor="middle" style="fill:var(--p1)" font-size="12" font-weight="700">actions A</text><text x="300" y="16" text-anchor="middle" style="fill:var(--fg)" font-size="12" font-weight="700">outcomes X</text>`;
    E.forEach(([i, j, lab, c]) => { const y1 = y(L.length, i), y2 = y(R.length, j); s += `<line x1="92" y1="${y1}" x2="262" y2="${y2}" style="stroke:${c || "var(--mut)"};stroke-width:2"/><polygon points="262,${y2} 252,${y2 - 5} 252,${y2 + 5}" style="fill:${c || "var(--mut)"}"/>`; if (lab) s += `<text x="${177}" y="${(y1 + y2) / 2 - 4}" text-anchor="middle" style="fill:${c || "var(--mut)"}" font-size="12" font-weight="700">${lab}</text>`; });
    L.forEach((t, i) => s += `<rect x="28" y="${y(L.length, i) - 13}" width="64" height="26" rx="6" style="fill:var(--card);stroke:var(--p1)"/><text x="60" y="${y(L.length, i) + 4}" text-anchor="middle" style="fill:var(--p1)" font-size="12.5" font-weight="700">${t}</text>`);
    R.forEach((t, j) => s += `<rect x="264" y="${y(R.length, j) - 13}" width="76" height="26" rx="6" style="fill:var(--card);stroke:var(--line)"/><text x="302" y="${y(R.length, j) + 4}" text-anchor="middle" style="fill:var(--fg)" font-size="12.5">${t}</text>`);
    return `<svg viewBox="0 0 360 ${h}" style="max-width:480px" font-family="system-ui,sans-serif">${s}</svg>`;
  };
  const road = (now) => {
    const items = [["2.1", "Lotteries: actions → chances"], ["2.2", "Expected payoff: value a lottery"], ["2.3", "Rational choice: pick the max"], ["2.4", "Time: backward induction, discounting"], ["2.5", "Applications: info, consumption"], ["2.6", "Theory vs practice"]];
    return `<div class="flow">${items.map((it, i) => `<div class="${now === i ? "now" : ""}"><b>§${it[0]}</b><br>${it[1]}</div>${i < items.length - 1 ? "<span>→</span>" : ""}`).join("")}</div>`;
  };

  /* ================= Opening ================= */
  St["s-open"] = (k, el) => {
    if (k === "cereal") el.innerHTML = fig("Recall Ch. 1 · §1.1 the cereal problem", tr(F11(), { leafW: 120, dx: 120 }), "Each action → one sure outcome", true);
    else if (k === "rnd") el.innerHTML = duo(fig("Ch. 1: cereal", tr(F11(), { leafW: 120, dx: 90 })), fig("Ch. 2: R&amp;D manager", tr(F00(), { leafW: 130, dx: 90 }), "", true));
    else if (k === "both") el.innerHTML = duo(fig("Ch. 1: one arrow per action", mapSvg(["a", "b"], ["Apple Jacks", "Bran Flakes"], [[0, 0], [1, 1]])), fig("Ch. 2: every action can hit every outcome", mapSvg(["g", "s"], ["10", "0"], [[0, 0, "?", "var(--acc)"], [0, 1, "", "var(--acc)"], [1, 0, "", "var(--acc)"], [1, 1, "?", "var(--acc)"]]), "", true)) + fig("", tr(F10(), { leafW: 40 }), "<span class='tag t-me'>NOT IN BOOK</span> the same idea as a tree: who decides the '?'");
    else el.innerHTML = fig("Road map of Chapter 2", road(-1), "Each box is one section; the top timeline tracks it.", true);
  };

  /* ================= 2.1 ================= */
  St["s-21"] = (k, el) => {
    const ch1 = fig("Recall Ch. 1 (certainty)", mapSvg(["a", "b"], ["Apple Jacks", "Bran Flakes"], [[0, 0], [1, 1]]), "one-to-one");
    if (k === "A") el.innerHTML = fig("Step 1 · the actions", mapSvg(["g: go ahead", "s: status quo"], [], []), "A = {g, s}", true);
    else if (k === "X") el.innerHTML = fig("Step 2 · the outcomes", mapSvg(["g", "s"], ["profit 10", "profit 0"], []), "X = {0, 10}: but which arrow goes where?", true);
    else el.innerHTML = duo(ch1, fig("Ch. 2: R&amp;D (uncertainty)", mapSvg(["g", "s"], ["profit 10", "profit 0"], [[0, 0, "?", "var(--acc)"], [0, 1, "", "var(--acc)"], [1, 0, "", "var(--acc)"], [1, 1, "?", "var(--acc)"]]), "no one-to-one link: chance decides", true));
  };

  /* odds boxes, probability bars, spinners */
  const oddsBoxes = () => {
    const box = (c, t) => `<div style="flex:1;height:42px;border-radius:6px;background:${c};display:flex;align-items:center;justify-content:center;color:#111;font-weight:700;font-size:12px">${t}</div>`;
    return fig("Odds as equally likely chances", `<div style="font-size:13px;margin:2px 0">after <b class="p1" style="color:var(--p1)">g</b>: odds 3 to 1</div><div style="display:flex;gap:5px">${box("var(--grn)", "success")}${box("var(--grn)", "success")}${box("var(--grn)", "success")}${box("var(--red)", "fail")}</div><div style="font-size:13px;margin:8px 0 2px">after <b style="color:var(--p1)">s</b>: 50-50 (odds 1 to 1)</div><div style="display:flex;gap:5px;width:50%">${box("var(--grn)", "success")}${box("var(--red)", "fail")}</div>`, "3 of 4 boxes → 0.75 · 1 of 2 boxes → 0.5", true);
  };
  const probBars = () => fig("The two lotteries", bars([["after g", [[.75, "var(--grn)"], [.25, "var(--red)"]], "0.75 / 0.25"], ["after s", [[.5, "var(--grn)"], [.5, "var(--red)"]], "0.5 / 0.5"]]) + `<div class="figcap"><span style="color:var(--grn)">■</span> profit 10 &nbsp; <span style="color:var(--red)">■</span> profit 0</div>`, "", true);
  function spinners(el) {
    el.innerHTML = fig("Nature spins the wheel <span class='tag t-me'>NOT IN BOOK</span>", `<div class="duo" id="spw"></div><div class="ctrl"><button id="sp1">spin both once</button><button id="sp100">spin ×100 (fast)</button><button id="sp0">reset</button></div><div class="readout" id="spr"></div>`, "After many spins the share of 10s approaches 0.75 (g) and 0.5 (s).", true);
    const W = [{ n: "g", p: .75, c: [0, 0], deg: 0 }, { n: "s", p: .5, c: [0, 0], deg: 0 }];
    const wheel = (w, i) => {
      const a = w.p * 2 * Math.PI, x = 60 + 50 * Math.sin(a), y = 60 - 50 * Math.cos(a), big = w.p > .5 ? 1 : 0;
      return `<div style="text-align:center"><svg viewBox="0 0 120 120" style="max-width:150px"><circle cx="60" cy="60" r="50" style="fill:var(--red);opacity:.85"/><path d="M60,60 L60,10 A50,50 0 ${big} 1 ${x},${y} Z" style="fill:var(--grn);opacity:.9"/><g id="nd${i}" style="transform-origin:60px 60px;transform:rotate(${w.deg}deg);transition:transform 1.1s cubic-bezier(.2,.8,.2,1)"><line x1="60" y1="60" x2="60" y2="16" style="stroke:var(--fg);stroke-width:3"/><circle cx="60" cy="60" r="5" style="fill:var(--fg)"/></g></svg><div style="font-size:13px">after <b style="color:var(--p1)">${w.n}</b>: green = 10 (${w.p}), red = 0</div></div>`;
    };
    const draw = () => { $("#spw").innerHTML = W.map(wheel).join(""); out(); };
    const out = (last) => $("#spr").innerHTML = W.map(w => { const n = w.c[0] + w.c[1]; return `<b style="color:var(--p1)">${w.n}</b>: ${n} spins · 10 came up ${w.c[0]} times → share <b>${n ? (w.c[0] / n).toFixed(2) : "–"}</b> (true ${w.p})`; }).join("<br>") + (last ? `<br>last spin: g → <b>${last[0]}</b>, s → <b>${last[1]}</b>` : "");
    const spin = () => W.map(w => { const r = Math.random(); w.c[r < w.p ? 0 : 1]++; return r; });
    $("#sp1").onclick = () => { const r = spin(); W.forEach((w, i) => { w.deg += 720 + r[i] * 360 - (w.deg % 360); const nd = $("#nd" + i); if (nd) nd.style.transform = `rotate(${w.deg}deg)`; }); setTimeout(() => out(r.map((x, i) => x < W[i].p ? 10 : 0)), 1100); };
    $("#sp100").onclick = () => { for (let i = 0; i < 100; i++) spin(); out(); };
    $("#sp0").onclick = () => { W.forEach(w => { w.c = [0, 0]; }); out(); };
    draw();
  }
  St["s-211a"] = (k, el) => {
    if (k === "odds") el.innerHTML = oddsBoxes();
    else if (k === "bars") el.innerHTML = probBars();
    else if (k === "spin") spinners(el);
    else if (k === "t1") el.innerHTML = fig("Building Figure 2.1 · step 1: the player moves", tr(P(e("g", "→ then Nature …"), e("s", "→ then Nature …")), { leafW: 120, dx: 110 }), "square = the player's decision node", true);
    else el.innerHTML = fig("Figure 2.1 The R&amp;D decision problem (book p. 15 · PDF p. 22)", tr(f21(), { dx: 110 }), "circle N = Nature; branch numbers = probabilities given the action", true);
  };
  function lotteryBuilder(el) {
    el.innerHTML = fig("Try it: is this a lottery? <span class='tag t-me'>NOT IN BOOK</span>", `<div id="lbS"></div><div class="ctrl"><button id="lbN">normalize (scale to sum 1)</button><button id="lbR">R&amp;D after g</button></div><div class="readout" id="lbO"></div>`, "Drag the sliders; Definition 2.1 needs every p ≥ 0 and the sum = 1.", true);
    const p = [.5, .3, .2], xs = ["x₁ = 0", "x₂ = 10", "x₃ = 20"];
    const draw = () => {
      $("#lbS").innerHTML = p.map((v, i) => `<div class="ctrl"><span style="width:62px">${xs[i]}</span><input type="range" min="-0.2" max="1" step="0.05" value="${v}" data-i="${i}"><b>p = ${v.toFixed(2)}</b></div>`).join("");
      $$("#lbS input").forEach(s => s.oninput = () => { p[+s.dataset.i] = +s.value; draw(); });
      const sum = p.reduce((a, b) => a + b, 0), neg = p.some(v => v < -1e-9), ok = !neg && Math.abs(sum - 1) < 1e-6;
      $("#lbO").innerHTML = `sum = ${p.map(v => v.toFixed(2)).join(" + ")} = <b>${sum.toFixed(2)}</b><br>${neg ? "✗ a probability is negative" : "✓ all p ≥ 0"} · ${Math.abs(sum - 1) < 1e-6 ? "✓ sums to 1" : "✗ does not sum to 1"}<br>${ok ? "<b style='color:var(--grn)'>A valid simple lottery.</b>" : "<b style='color:var(--red)'>Not a lottery.</b>"}`;
    };
    $("#lbN").onclick = () => { for (let i = 0; i < 3; i++) p[i] = Math.max(0, p[i]); const s = p.reduce((a, b) => a + b, 0) || 1; for (let i = 0; i < 3; i++) p[i] = Math.round(p[i] / s * 100) / 100; draw(); };
    $("#lbR").onclick = () => { p[0] = .25; p[1] = .75; p[2] = 0; draw(); };
    draw();
  }
  St["s-211b"] = (k, el) => {
    if (k === "def") lotteryBuilder(el);
    else if (k === "chk") el.innerHTML = fig("Figure 2.1 with the checks", tr(f21({ vg: "0.75 + 0.25 = 1", vs: "0.5 + 0.5 = 1" }), { dx: 110, dy: 36 }), "each Nature node's probabilities add to 1", true);
    else if (k === "cond") el.innerHTML = fig("Figure 2.1 in conditional notation", tr(f21({ cond: 1 }), { dx: 150, leafW: 40 }), "p(x | a): the lottery depends on the action", true);
    else el.innerHTML = duo(fig("Cereal as a degenerate lottery", tr(FCER(), { dx: 72, leafW: 92 }), "probabilities 1 and 0 only", true), fig("Figure 2.1: a real lottery", tr(f21(), { dx: 80 })));
  };

  /* ================= 2.1.2 compound ================= */
  function collapseWidget(el) {
    el.innerHTML = fig("Collapse a compound lottery into a simple one", `<div class="ctrl">Pr(R&amp;D succeeds) q <input type="range" id="cq" min="0" max="1" step="0.005" value="0.625"><b id="cqv"></b></div><div class="ctrl">Pr(10 | R&amp;D succeeds) r <input type="range" id="cr" min="0" max="1" step="0.01" value="0.9"><b id="crv"></b></div><div class="ctrl"><button id="cbook">book values</button></div><div id="cdiag"></div><div class="readout" id="cout"></div>`, "<span class='tag t-me'>NOT IN BOOK</span> sliders; the 0.5 after an R&amp;D failure stays as in the book", true);
    const up = () => {
      const q = +$("#cq").value, r = +$("#cr").value, p10 = q * r + (1 - q) * .5;
      $("#cqv").textContent = q.toFixed(3); $("#crv").textContent = r.toFixed(2);
      const comp = P(e("g", N(e(f(q, 3), N(e(f(r), 10), e(f(1 - r), 0)), { sub: "succeeds" }), e(f(1 - q, 3), N(e("0.5", 10), e("0.5", 0)), { sub: "fails" }))));
      const simp = P(e("g", N(e(f(p10, 4), { pay: "10", hl: 1 }, { hl: 1 }), e(f(1 - p10, 4), { pay: "0", hl: 1 }))));
      $("#cdiag").innerHTML = duo(fig("compound (Fig 2.2 style)", tr(comp, { dx: 78, dy: 26, leafW: 26 })), fig("equivalent simple lottery", tr(simp, { dx: 95, leafW: 26 }), "", true));
      $("#cout").innerHTML = `Pr(10 | g) = q·r + (1−q)·0.5 = ${f(q, 3)}×${f(r)} + ${f(1 - q, 3)}×0.5 = <b>${p10.toFixed(4)}</b>`;
    };
    $("#cq").oninput = up; $("#cr").oninput = up; $("#cbook").onclick = () => { $("#cq").value = .625; $("#cr").value = .9; up(); };
    up();
  }
  St["s-212"] = (k, el) => {
    const o = { dx: 100, dy: 30 };
    if (k === "f21") el.innerHTML = fig("So far: Figure 2.1 (book p. 15)", tr(f21(), { dx: 110 }), "one round of chance after each action", true);
    else if (k === "f22a") el.innerHTML = fig("Building Figure 2.2 · stage 1 after g: does the R&amp;D work?", tr(f22({ stage1: 1 }), { dx: 110, leafW: 130 }), "", true);
    else if (k === "f22") el.innerHTML = fig("Figure 2.2 The modified R&amp;D decision problem (book p. 17 · PDF p. 24)", tr(f22(), o), "Nature moves twice after g, once after s", true);
    else if (k === "cmp") el.innerHTML = duo(fig("Figure 2.1", tr(f21({ hs: 1 }), { dx: 72 })), fig("Figure 2.2", tr(f22({ hs: 1 }), { dx: 68, dy: 26 }), "", true)) + `<div class="readout">The <b>s</b> branches (gold) are identical. What about g?</div>`;
    else if (k === "p1") el.innerHTML = fig("Path 1: R&amp;D succeeds, then 10", tr(f22({ paths: [1], l1: "10 · 0.625×0.9 = 0.5625" }), { ...o, leafW: 160 }), "", true);
    else if (k === "p2") el.innerHTML = fig("Path 2: R&amp;D fails, then 10", tr(f22({ paths: [2], l1: "10 · 0.5625", l2: "10 · 0.375×0.5 = 0.1875" }), { ...o, leafW: 160 }), "", true);
    else if (k === "p12") el.innerHTML = fig("Both paths to 10, added", tr(f22({ paths: [1, 2], l1: "10 · 0.5625", l2: "10 · 0.1875" }), { ...o, leafW: 120 }), "0.5625 + 0.1875 = 0.75 = Pr(10 | g), as in Fig 2.1", true);
    else if (k === "p0") el.innerHTML = fig("Both paths to 0", tr(f22({ paths: [3, 4], l3: "0 · 0.625×0.1 = 0.0625", l4: "0 · 0.375×0.5 = 0.1875" }), { ...o, leafW: 160 }), "0.0625 + 0.1875 = 0.25 ✓", true);
    else collapseWidget(el);
  };

  /* ================= 2.1.3 continuous ================= */
  function cdfWidget(el, mode) {
    el.innerHTML = fig(mode === "zero" ? "Why an exact weight has probability 0" : "The CDF F(x̂) = Pr{x ≤ x̂}", `<div class="ctrl">x̂ <input type="range" id="cx" min="0" max="25" step="0.5" value="${mode === "zero" ? 7 : 5}"><b id="cxv"></b></div>${mode === "zero" ? `<div class="ctrl">window ±w <input type="range" id="cw" min="0" max="5" step="0.05" value="2"><b id="cwv"></b></div>` : ""}<div id="cpl"></div><div class="readout" id="cro"></div>`, "<span class='tag t-me'>NOT IN BOOK</span> example: crop uniform on [0, 20] (the book's a = 10 case from §2.2.2)", true);
    const up = () => {
      const x = +$("#cx").value, F = Math.min(1, x / 20); $("#cxv").textContent = x;
      if (mode === "zero") {
        const w = +$("#cw").value; $("#cwv").textContent = w; const lo = Math.max(0, x - w), hi = Math.min(20, x + w), pr = Math.max(0, hi - lo) / 20;
        $("#cpl").innerHTML = PL({ x: [0, 25], y: [0, .08], tx: [0, 5, 10, 15, 20, 25], ty: [0, .05], xl: "crop x (pounds)", yl: "density f(x) = 1/20", f: [{ fn: t => t <= 20 ? .05 : 0, c: "var(--blu)" }], rect: [{ x0: lo, x1: hi, y0: 0, y1: .05, c: "var(--acc)", op: .55 }], vl: [{ x, c: "var(--acc)", lab: "x̂" }] });
        $("#cro").innerHTML = `Pr{${f(x - w)} ≤ x ≤ ${f(x + w)}} = width × height = ${f(hi - lo)} × 0.05 = <b>${pr.toFixed(4)}</b><br>Shrink w to 0: the shaded area (probability) vanishes.`;
      } else {
        $("#cpl").innerHTML = PL({ x: [0, 25], y: [0, 1.1], tx: [0, 5, 10, 15, 20, 25], ty: [0, .25, .5, .75, 1], xl: "crop x̂ (pounds)", yl: "F(x̂)", f: [{ fn: t => Math.min(1, t / 20), c: "var(--blu)" }], segs: [{ x1: x, y1: 0, x2: x, y2: F, c: "var(--acc)", dash: "4 3" }, { x1: 0, y1: F, x2: x, y2: F, c: "var(--acc)", dash: "4 3" }], pts: [{ x, y: F, c: "var(--acc)", lab: `F(${x}) = ${F.toFixed(3)}` }] });
        $("#cro").innerHTML = `Pr{x ≤ ${x}} = F(${x}) = ${x}/20 = <b>${F.toFixed(3)}</b> · Pr{x &gt; ${x}} = 1 − F = <b>${(1 - F).toFixed(3)}</b>`;
      }
    };
    $("#cx").oninput = up; if ($("#cw")) $("#cw").oninput = up; up();
  }
  St["s-213"] = (k, el) => {
    if (k === "garden") el.innerHTML = fig("The tomato problem", `<div class="flow"><div><b style="color:var(--p1)">your action</b><br>water a (gallons/day)</div><span>→</span><div><b style="color:var(--red)">Nature</b><br>temperatures, every day</div><span>→</span><div><b>outcome</b><br>crop x (pounds)</div></div>`, "two inputs: your watering and the weather", true);
    else if (k === "sets") {
      const nl = (lab, max, solid, dots, c) => { let s = `<line x1="40" y1="30" x2="340" y2="30" style="stroke:var(--line);stroke-width:2"/>`; if (solid) s += `<line x1="40" y1="30" x2="340" y2="30" style="stroke:${c};stroke-width:6;stroke-linecap:round"/>`; (dots || []).forEach(d => s += `<circle cx="${40 + 300 * d[0]}" cy="30" r="7" style="fill:${c}"/><text x="${40 + 300 * d[0]}" y="52" text-anchor="middle" style="fill:var(--fg)" font-size="12">${d[1]}</text>`); if (solid) s += `<text x="40" y="52" text-anchor="middle" style="fill:var(--fg)" font-size="12">0</text><text x="340" y="52" text-anchor="middle" style="fill:var(--fg)" font-size="12">${max}</text>`; return `<div style="font-size:13px">${lab}</div><svg viewBox="0 0 380 60" style="max-width:460px">${s}</svg>`; };
      el.innerHTML = fig("Finite vs continuous sets", nl("R&amp;D: A = {g, s} (two points)", 0, false, [[.25, "s"], [.75, "g"]], "var(--p1)") + nl("Tomatoes: A = [0, 50] (every point on the line)", 50, true, [], "var(--p1)") + nl("Tomatoes: X = [0, 100]", 100, true, [], "var(--grn)"), "", true);
    }
    else cdfWidget(el, k);
  };

  /* ================= 2.2 ================= */
  St["s-22"] = (k, el) => {
    if (k === "f21") el.innerHTML = fig("Figure 2.1 (book p. 15): each action = a lottery", tr(f21(), { dx: 110 }), "", true);
    else if (k === "f21hl") el.innerHTML = fig("Easy: same outcomes, g has the higher chance of 10", tr(f21({ hp: 1 }), { dx: 110 }), "0.75 &gt; 0.5 → choose g (if R&amp;D is free)", true);
    else if (k === "f23") el.innerHTML = duo(fig("Figure 2.1 (p. 15)", tr(f21(), { dx: 72 })), fig("Figure 2.3 The R&amp;D problem with costs (p. 19)", tr(f23({ hlLeaf: 1 }), { dx: 72 }), "gold = changed by the cost of 1", true));
    else el.innerHTML = fig("Which lottery would you take?", bars([["g", [[.75, "var(--grn)"], [.25, "var(--red)"]], "9 or −1"], ["s", [[.5, "var(--grn)"], [.5, "var(--red)"]], "10 or 0"]]) + `<div class="figcap">g: a good shot (0.75) at 9, some risk (0.25) of losing 1 · s: a coin toss between 10 and 0</div>`, "", true) + fig("Figure 2.3", tr(f23(), { dx: 100 }));
  };
  function simWidget(el) {
    el.innerHTML = fig("Play the lottery many times <span class='tag t-me'>NOT IN BOOK</span>", `<div class="ctrl"><button data-l="g" class="on">lottery g: 9 (0.75) / −1 (0.25)</button><button data-l="s">lottery s: 10 / 0 (0.5 each)</button></div><div class="ctrl"><button id="sm1">draw 1</button><button id="sm50">draw 50</button><button id="sm0">reset</button></div><div id="smp"></div><div class="readout" id="smo"></div>`, "The running average settles near the expected payoff: 6.5 for g, 5 for s.", true);
    let L = "g", hist = [];
    const draw1 = () => L === "g" ? (Math.random() < .75 ? 9 : -1) : (Math.random() < .5 ? 10 : 0);
    const up = () => {
      let s = 0; const avg = hist.map((v, i) => (s += v) / (i + 1)), n = hist.length, E = L === "g" ? 6.5 : 5, mx = Math.max(50, n);
      $("#smp").innerHTML = PL({ x: [0, mx], y: [-2, 11], tx: [0, mx / 2, mx].map(Math.round), ty: [0, 5, 10], xl: "number of draws", yl: "running average", hl: [{ y: E, c: "var(--grn)", lab: `expected payoff ${E}` }], f: n > 1 ? [{ fn: x => avg[Math.min(n - 1, Math.max(0, Math.round(x) - 1))], a: 1, b: n, c: "var(--acc)", w: 2 }] : [], pts: n ? [{ x: n, y: avg[n - 1], c: "var(--acc)" }] : [] });
      $("#smo").innerHTML = n ? `last draw: <b>${hist[n - 1]}</b> · ${n} draws · average = <b>${avg[n - 1].toFixed(2)}</b>` : "Press draw.";
    };
    $$("[data-l]", el).forEach(b => b.onclick = () => { $$("[data-l]", el).forEach(x => x.classList.toggle("on", x === b)); L = b.dataset.l; hist = []; up(); });
    $("#sm1").onclick = () => { hist.push(draw1()); up(); }; $("#sm50").onclick = () => { for (let i = 0; i < 50; i++) hist.push(draw1()); up(); }; $("#sm0").onclick = () => { hist = []; up(); };
    up();
  }
  function seesaw(items, lo, hi, title, cap, unit = "") {
    const X = v => 30 + (v - lo) / (hi - lo) * 380, E = items.reduce((s, it) => s + it[0] * it[1], 0);
    let s = `<line x1="20" y1="70" x2="420" y2="70" style="stroke:var(--mut);stroke-width:3"/>`;
    for (let t = Math.ceil(lo); t <= hi; t++) s += `<line x1="${X(t)}" y1="66" x2="${X(t)}" y2="74" style="stroke:var(--mut)"/>` + ((hi - lo <= 14 || t % 2 === 0) ? `<text x="${X(t)}" y="90" text-anchor="middle" style="fill:var(--mut)" font-size="10">${unit}${t}</text>` : "");
    items.forEach(([v, p, c]) => { if (p <= 0) return; const r = 6 + 26 * Math.sqrt(p); s += `<circle cx="${X(v)}" cy="${68 - r}" r="${r}" style="fill:${c};opacity:.85"/><text x="${X(v)}" y="${68 - r + 4}" text-anchor="middle" style="fill:#111" font-size="11" font-weight="700">${f(p, 3)}</text><text x="${X(v)}" y="${68 - 2 * r - 5}" text-anchor="middle" style="fill:var(--fg)" font-size="12" font-weight="700">${unit}${f(v)}</text>`; });
    s += `<polygon points="${X(E)},72 ${X(E) - 11},96 ${X(E) + 11},96" style="fill:var(--acc)"/><text x="${X(E)}" y="112" text-anchor="middle" style="fill:var(--acc)" font-size="12.5" font-weight="700">balance point = ${unit}${f(E, 3)}</text>`;
    return fig(title, `<svg viewBox="0 0 440 118" font-family="system-ui,sans-serif">${s}</svg>`, cap, true);
  }
  function balWidget(el) {
    el.innerHTML = `<div class="ctrl"><button data-b="g" class="on">lottery g (Fig 2.3)</button><button data-b="s">lottery s</button></div><div id="bw"></div>`;
    const draw = L => $("#bw").innerHTML = seesaw(L === "g" ? [[9, .75, "var(--grn)"], [-1, .25, "var(--red)"]] : [[10, .5, "var(--grn)"], [0, .5, "var(--red)"]], -2, 11, "Expected payoff = where the weights balance", "circle size = probability (the weight); the fulcrum sits at Σ p·u");
    $$("[data-b]", el).forEach(b => b.onclick = () => { $$("[data-b]", el).forEach(x => x.classList.toggle("on", x === b)); draw(b.dataset.b); }); draw("g");
  }
  St["s-221"] = (k, el) => {
    const o = { dx: 110, dy: 34 };
    if (k === "sim") simWidget(el);
    else if (k === "bal") balWidget(el);
    else if (k === "f23") el.innerHTML = fig("Figure 2.3, with u(x) = x", tr(f23(), o), "", true);
    else if (k === "g1") el.innerHTML = fig("Figure 2.3 · computing v(g)", tr(f23({ hg: 1 }), o), "0.75 × 9 + 0.25 × (−1)", true);
    else if (k === "g2") el.innerHTML = fig("Figure 2.3 · v(g) done", tr(f23({ hg: 1, vg: "v(g) = 6.5" }), o), "", true);
    else if (k === "s1") el.innerHTML = fig("Figure 2.3 · v(s) done", tr(f23({ hs: 1, vg: "v(g) = 6.5", vs: "v(s) = 5" }), o), "", true);
    else if (k === "cmp23") el.innerHTML = fig("Figure 2.3 · the rational choice", tr(f23({ hg: 1, ds: 1, vg: "6.5 ✓", vs: "5" }), o), "g has the higher expected payoff", true);
    else el.innerHTML = duo(fig("Figure 2.1: 7.5 vs 5", tr(f21({ hg: 1, ds: 1, vg: "7.5 ✓", vs: "5" }), { dx: 72, dy: 34 })), fig("Figure 2.3: 6.5 vs 5", tr(f23({ hg: 1, ds: 1, vg: "6.5 ✓", vs: "5" }), { dx: 72, dy: 34 }), "", true));
  };

  /* ================= 2.2.2 continuous ================= */
  const u18 = x => 18 * Math.sqrt(Math.max(0, x));
  function riemann(el) {
    el.innerHTML = fig("From a sum to an integral <span class='tag t-me'>NOT IN BOOK</span>", `<div class="ctrl">slices <input type="range" id="rn" min="1" max="40" value="4"><b id="rnv"></b></div><div id="rp"></div><div class="readout" id="ro"></div>`, "crop ~ U[0, 20] (a = 10), u(x) = 18√x. Each bar: u(slice midpoint) × probability of the slice.", true);
    const up = () => {
      const n = +$("#rn").value, w = 20 / n; $("#rnv").textContent = n; let sum = 0; const bs = [];
      for (let i = 0; i < n; i++) { const m = (i + .5) * w, pr = w / 20; sum += u18(m) * pr; bs.push({ x0: i * w, x1: (i + 1) * w, y: u18(m), c: "var(--blu)", op: .45 }); }
      $("#rp").innerHTML = PL({ x: [0, 20], y: [0, 90], tx: [0, 5, 10, 15, 20], ty: [0, 30, 60, 90], xl: "crop x", yl: "u(x) = 18√x", bars: bs, f: [{ fn: u18, c: "var(--acc)" }], hl: [{ y: 12 * Math.sqrt(20), c: "var(--grn)", lab: "exact 12√20 ≈ 53.67" }] });
      $("#ro").innerHTML = `Σ u(midpoint) × (slice width / 20) = <b>${sum.toFixed(3)}</b> &nbsp;→ integral = 12√20 = <b>53.666</b>`;
    };
    $("#rn").oninput = up; up();
  }
  function unifWidget(el, emph) {
    el.innerHTML = fig("Uniform crop on [0, 2a]: CDF and density", `<div class="ctrl">water a <input type="range" id="ua" min="1" max="50" step="1" value="10"><b id="uav"></b></div><div class="duo"><div id="uc"></div><div id="ud"></div></div><div class="readout" id="uo"></div>`, "", true);
    const up = () => {
      const a = +$("#ua").value; $("#uav").textContent = a + " gallons";
      $("#uc").innerHTML = fig("CDF F(x | a) = x / 2a", PL({ w: 300, h: 210, x: [0, 100], y: [0, 1.1], tx: [0, 50, 100], ty: [0, .5, 1], xl: "x", f: [{ fn: x => Math.min(1, x / (2 * a)), c: emph === "dens" ? "var(--mut)" : "var(--blu)" }], vl: [{ x: 2 * a, c: "var(--acc)", lab: "2a" }] }), "", emph !== "dens");
      $("#ud").innerHTML = fig("density f(x | a) = 1 / 2a", PL({ w: 300, h: 210, x: [0, 100], y: [0, .12], tx: [0, 50, 100], ty: [0, .05, .1], xl: "x", rect: [{ x0: 0, x1: 2 * a, y0: 0, y1: 1 / (2 * a), c: emph === "dens" ? "var(--acc)" : "var(--mut)", op: .5 }], f: [{ fn: x => x <= 2 * a ? 1 / (2 * a) : 0, c: emph === "dens" ? "var(--acc)" : "var(--mut)" }] }), "area of the rectangle = 1", emph === "dens");
      $("#uo").innerHTML = `a = ${a}: crop between 0 and <b>${2 * a}</b> lb · F(x) = x/${2 * a} · f = 1/${2 * a} = <b>${(1 / (2 * a)).toFixed(4)}</b>${a === 10 ? " (the book's example)" : ""}`;
    };
    $("#ua").oninput = up; up();
  }
  function areaWidget(el, a0) {
    el.innerHTML = fig("v(a) = average height of u over [0, 2a]", `<div class="ctrl">water a <input type="range" id="va" min="1" max="50" step="1" value="${a0}"><b id="vav"></b></div><div id="vp1"></div><div id="vp2"></div><div class="readout" id="vo"></div>`, "", true);
    const up = () => {
      const a = +$("#va").value, v = 12 * Math.sqrt(2 * a); $("#vav").textContent = a;
      $("#vp1").innerHTML = PL({ h: 220, x: [0, 100], y: [0, 190], tx: [0, 20, 40, 60, 80, 100], ty: [0, 60, 120, 180], xl: "crop x", yl: "u(x) = 18√x", area: [{ fn: u18, a: 0, b: 2 * a, c: "var(--blu)", op: .3 }], f: [{ fn: u18, c: "var(--blu)" }], segs: [{ x1: 0, y1: v, x2: 2 * a, y2: v, c: "var(--grn)", w: 3 }], txt: [{ x: a, y: v + 10, t: `v(a) = ${v.toFixed(1)}`, c: "var(--grn)", b: 1 }] });
      $("#vp2").innerHTML = PL({ h: 200, x: [0, 50], y: [0, 130], tx: [0, 10, 18, 30, 40, 50], ty: [0, 40, 80, 120], xl: "water a", yl: "v(a) = 12√(2a)", f: [{ fn: x => 12 * Math.sqrt(2 * x), c: "var(--grn)" }], pts: [{ x: a, y: v, c: "var(--acc)", lab: `(${a}, ${v.toFixed(1)})`, anc: a > 35 ? "end" : "start", dx: a > 35 ? -8 : 8, dy: 16 }] });
      $("#vo").innerHTML = `shaded area ÷ width 2a = (1/${2 * a})∫₀^${2 * a} 18√x dx = 12√${2 * a} = <b>${v.toFixed(2)}</b>`;
    };
    $("#va").oninput = up; up();
  }
  St["s-222"] = (k, el) => {
    if (k === "sum2int") riemann(el);
    else if (k === "unif" || k === "unif10" || k === "dens") unifWidget(el, k);
    else if (k === "u") el.innerHTML = fig("The chosen payoff u(x) = 18√x", PL({ x: [0, 100], y: [0, 190], tx: [0, 25, 50, 75, 100], ty: [0, 90, 180], xl: "crop x (pounds)", yl: "u(x)", f: [{ fn: u18, c: "var(--blu)" }], pts: [{ x: 25, y: 90, c: "var(--acc)", lab: "u(25) = 90" }, { x: 100, y: 180, c: "var(--acc)", lab: "u(100) = 180", anc: "end", dx: -8 }] }), "concave: 4× the tomatoes gives only 2× the payoff", true);
    else areaWidget(el, k === "va" ? 18 : 10);
  };

  /* ================= 2.2.3 ================= */
  function ladder() {
    const Y = v => 20 + (10 - v) * 9.5, out = [10, 9, 0, -1];
    let s = `<text x="90" y="12" text-anchor="middle" style="fill:var(--mut)" font-size="11.5">u(x) = x</text><text x="270" y="12" text-anchor="middle" style="fill:var(--mut)" font-size="11.5">modified u</text><line x1="90" y1="${Y(10)}" x2="90" y2="${Y(-8)}" style="stroke:var(--line);stroke-width:3"/><line x1="270" y1="${Y(10)}" x2="270" y2="${Y(-8)}" style="stroke:var(--line);stroke-width:3"/>`;
    const mod = { 10: 10, 9: 9, 0: 0, "-1": -8 };
    out.forEach((o, i) => { const c = o === -1 ? "var(--red)" : "var(--blu)"; s += `<circle cx="90" cy="${Y(o)}" r="6" style="fill:${c}"/><text x="78" y="${Y(o) + 4}" text-anchor="end" style="fill:var(--fg)" font-size="12">profit ${o}: ${o}</text><circle cx="270" cy="${Y(mod[o])}" r="6" style="fill:${c}"/><text x="282" y="${Y(mod[o]) + 4}" style="fill:var(--fg)" font-size="12">${mod[o]}</text><line x1="96" y1="${Y(o)}" x2="264" y2="${Y(mod[o])}" style="stroke:${c};stroke-dasharray:4 3;opacity:.6"/><text x="180" y="${(Y(o) + Y(mod[o])) / 2 - 3}" text-anchor="middle" style="fill:var(--mut)" font-size="10">rank ${i + 1}</text>`; });
    return `<svg viewBox="0 0 360 ${Y(-8) + 16}" style="max-width:420px" font-family="system-ui,sans-serif">${s}</svg>`;
  }
  function flipWidget(el) {
    el.innerHTML = fig("Slide u(−1): when does the choice flip?", `<div class="ctrl">u(−1) = y <input type="range" id="fy" min="-12" max="0" step="0.25" value="-8"><b id="fyv"></b><button id="fy1">y = −1</button><button id="fy8">y = −8</button></div><div id="fp"></div><div class="readout" id="fo"></div>`, "order stays 10 ≻ 9 ≻ 0 ≻ −1 for every y below 0", true);
    const up = () => {
      const y = +$("#fy").value, vg = 6.75 + .25 * y; $("#fyv").textContent = y;
      $("#fp").innerHTML = PL({ x: [-12, 0], y: [2, 7], tx: [-12, -10, -8, -7, -4, -2, -1, 0], ty: [2, 3, 4, 5, 6, 7], xl: "y = u(−1)", yl: "expected payoff", f: [{ fn: t => 6.75 + .25 * t, c: "var(--blu)", lab: "v(g)", lx: -11, anc: "start", ldy: -8 }, { fn: () => 5, c: "var(--p2)", lab: "v(s) = 5", lx: -.2 }], vl: [{ x: -7, c: "var(--red)", lab: "flip at −7", left: true }], pts: [{ x: y, y: vg, c: "var(--acc)", lab: vg.toFixed(2), dy: 18 }] });
      $("#fo").innerHTML = `v(g) = 0.75×9 + 0.25×(${y}) = <b>${vg.toFixed(2)}</b> vs v(s) = 5 → choose <b>${vg > 5 ? "g" : vg < 5 ? "s" : "either (tie)"}</b>`;
    };
    $("#fy").oninput = up; $("#fy1").onclick = () => { $("#fy").value = -1; up(); }; $("#fy8").onclick = () => { $("#fy").value = -8; up(); }; up();
  }
  St["s-223"] = (k, el) => {
    const o = { dx: 72, dy: 34 };
    if (k === "ch1") el.innerHTML = fig("Recall Ch. 1 §1.1.2: under certainty only the order matters", `<table><tr><th>profit</th><th class="c">u = x</th><th class="c">another u</th><th class="c">yet another</th></tr><tr><td>10</td><td class="c">10</td><td class="c">10</td><td class="c">4</td></tr><tr><td>9</td><td class="c">9</td><td class="c">9</td><td class="c">3</td></tr><tr><td>0</td><td class="c">0</td><td class="c">0</td><td class="c">2</td></tr><tr><td>−1</td><td class="c">−1</td><td class="c">−8</td><td class="c">1</td></tr></table>`, "<span class='tag t-me'>NOT IN BOOK</span> table: all three columns rank the outcomes the same way, so all are valid for sure outcomes", true);
    else if (k === "f23") el.innerHTML = fig("Figure 2.3 with u(x) = x (from §2.2.1)", tr(f23({ vg: "6.5", vs: "5", hg: 1 }), { dx: 100, dy: 34 }), "g chosen", true);
    else if (k === "rank") el.innerHTML = fig("Same order, stretched distance", ladder(), "only u(−1) moves: from −1 to −8, still the worst", true);
    else if (k === "two") el.innerHTML = duo(fig("u(−1) = −1", tr(f23({ vg: "6.5 ✓", vs: "5", hg: 1, ds: 1 }), o)), fig("u(−1) = −8", tr(f23({ m1: "−8", hlM: 1, vg: "4.75", vs: "5 ✓", hs: 1, dg: 1 }), o), "", true));
    else if (k === "slide") flipWidget(el);
    else el.innerHTML = fig("Ordinal vs cardinal", `<table><tr><th></th><th>ordinal (Ch. 1, certainty)</th><th>cardinal (Ch. 2, lotteries)</th></tr><tr><td>what matters</td><td>the ranking only</td><td>ranking <b>and</b> distances</td></tr><tr><td>change u(−1) from −1 to −8</td><td>no effect</td><td>can flip the choice</td></tr><tr><td>why</td><td>no averaging</td><td>payoffs are averaged with probability weights</td></tr></table>`, "", true);
  };

  /* ================= 2.2.4 risk ================= */
  function chordWidget(el, start) {
    el.innerHTML = fig("Sure $9 vs the gamble p′ (7/12 at $4, 5/12 at $16)", `<div class="ctrl"><button data-u="lin">u(x) = x (neutral)</button><button data-u="sqrt">u(x) = √x (averse)</button><button data-u="sq">u(x) = x² <span class='tag t-me'>NOT IN BOOK</span> (loving)</button></div><div id="chp"></div><div class="readout" id="cho"></div>`, "gold = the sure thing u(9) on the curve · green = the gamble's expected payoff, on the chord at x = 9", true);
    const U = { lin: [x => x, [0, 20], [0, 5, 10, 15, 20], "u(x) = x"], sqrt: [x => Math.sqrt(x), [0, 5], [0, 1, 2, 3, 4, 5], "u(x) = √x"], sq: [x => x * x, [0, 400], [0, 100, 200, 300, 400], "u(x) = x²"] };
    const draw = key => {
      $$("[data-u]", el).forEach(b => b.classList.toggle("on", b.dataset.u === key));
      const [u, yr, ty, nm] = U[key], Eu = 7 / 12 * u(4) + 5 / 12 * u(16), s9 = u(9);
      $("#chp").innerHTML = PL({ x: [0, 20], y: yr, tx: [0, 4, 9, 16, 20], ty, xl: "money x ($)", yl: nm, ml: 50, f: [{ fn: u, c: "var(--blu)" }], segs: [{ x1: 4, y1: u(4), x2: 16, y2: u(16), c: "var(--grn)", dash: "5 4" }, { x1: 9, y1: yr[0], x2: 9, y2: Math.max(Eu, s9), c: "var(--line)", dash: "3 3" }], pts: [{ x: 4, y: u(4), c: "var(--blu)", lab: `u(4) = ${f(u(4))}`, anc: "start", dy: -10 }, { x: 16, y: u(16), c: "var(--blu)", lab: `u(16) = ${f(u(16))}`, anc: "end", dx: -8 }, { x: 9, y: s9, c: "var(--acc)", lab: `u(9) = ${f(s9)}`, anc: "end", dx: -9, dy: s9 >= Eu ? -9 : 16 }, { x: 9, y: Eu, c: "var(--grn)", lab: `E[u] = ${f(Eu, 3)}`, dx: 9, dy: s9 >= Eu ? 16 : -9 }] });
      const rel = Math.abs(Eu - s9) < 1e-9 ? "=" : Eu < s9 ? "&lt;" : "&gt;";
      $("#cho").innerHTML = `7/12·${f(u(4))} + 5/12·${f(u(16))} = <b>${f(Eu, 3)}</b> ${rel} <b>${f(s9)}</b> = u(9) → <b>${rel === "=" ? "risk neutral" : rel === "&lt;" ? "risk averse: takes the sure $9" : "risk loving: takes the gamble"}</b>`;
    };
    $$("[data-u]", el).forEach(b => b.onclick = () => draw(b.dataset.u)); draw(start);
  }
  St["s-224"] = (k, el) => {
    if (k === "three") el.innerHTML = fig("Three money prizes", `<div class="flow"><div class="big">$4 <span class="mut">p₁</span></div><div class="big">$9 <span class="mut">p₂</span></div><div class="big">$16 <span class="mut">p₃</span></div></div><div class="readout">E[u(x) | p] = p₁u(4) + p₂u(9) + p₃u(16)</div>`, "", true);
    else if (k === "lots") el.innerHTML = duo(fig("p′ = (7/12, 0, 5/12)", PL({ w: 260, h: 200, x: [0, 20], y: [0, 1], tx: [4, 9, 16], ty: [0, .5, 1], bars: [{ x0: 3, x1: 5, y: 7 / 12, c: "var(--blu)", lab: "7/12" }, { x0: 15, x1: 17, y: 5 / 12, c: "var(--blu)", lab: "5/12" }], xl: "$" }), "a gamble", true), fig("p″ = (0, 1, 0)", PL({ w: 260, h: 200, x: [0, 20], y: [0, 1], tx: [4, 9, 16], ty: [0, .5, 1], bars: [{ x0: 8, x1: 10, y: 1, c: "var(--acc)", lab: "1" }], xl: "$" }), "$9 for sure", true));
    else if (k === "mean") el.innerHTML = seesaw([[4, 7 / 12, "var(--blu)"], [16, 5 / 12, "var(--blu)"]], 0, 20, "p′ balances exactly at $9", "same average money as the sure $9", "$");
    else chordWidget(el, k === "averse" ? "sqrt" : k === "loving" ? "sq" : "lin");
  };

  /* ================= 2.2.5 St Petersburg ================= */
  function coinGame(el) {
    el.innerHTML = fig("Play the St. Petersburg game <span class='tag t-me'>NOT IN BOOK</span>", `<div class="ctrl"><button id="cg1">play one game</button><button id="cg1k">play 1,000 games</button><button id="cg0">reset</button></div><div class="readout" id="cgo">Press play.</div><div id="cgp"></div>`, "The average prize keeps creeping up as rare huge wins appear: no stable average.", true);
    let games = [], seq = "";
    const one = () => { let k = 1, s = ""; while (Math.random() < .5) { k++; s += "H"; } s += "T"; return [2 ** (k - 1), s]; };
    const up = (last) => {
      const n = games.length, tot = games.reduce((a, b) => a + b, 0);
      $("#cgo").innerHTML = (last ? `tosses: <b style="letter-spacing:2px">${last[1]}</b> → prize <b>$${last[0]}</b><br>` : "") + (n ? `${n} games · average prize <b>$${(tot / n).toFixed(2)}</b> · biggest $${Math.max(...games)}` : "Press play.");
      if (n > 1) { let s = 0; const av = games.map((g, i) => (s += g) / (i + 1)); const mx = Math.max(...av) * 1.15; $("#cgp").innerHTML = PL({ h: 200, x: [1, n], y: [0, mx], tx: [1, Math.round(n / 2), n], ty: [0, mx / 2, mx].map(v => Math.round(v * 10) / 10), xl: "games played", yl: "running average prize ($)", f: [{ fn: x => av[Math.min(n - 1, Math.max(0, Math.round(x) - 1))], c: "var(--acc)", w: 1.8 }] }); }
    };
    $("#cg1").onclick = () => { const r = one(); games.push(r[0]); up(r); };
    $("#cg1k").onclick = () => { for (let i = 0; i < 1000; i++) games.push(one()[0]); up(); };
    $("#cg0").onclick = () => { games = []; $("#cgp").innerHTML = ""; up(); };
  }
  St["s-225"] = (k, el) => {
    if (k === "play") coinGame(el);
    else if (k === "table") el.innerHTML = fig("Every row contributes the same ½", `<table><tr><th class="c">k</th><th>tosses</th><th class="c">probability (½)^k</th><th class="c">prize 2^(k−1)</th><th class="c">prob × prize</th></tr>${[1, 2, 3, 4, 5, 6].map(k => `<tr><td class="c">${k}</td><td>${"H".repeat(k - 1)}T</td><td class="c">1/${2 ** k}</td><td class="c">$${2 ** (k - 1)}</td><td class="c"><b>½</b></td></tr>`).join("")}<tr><td class="c">…</td><td>…</td><td class="c">…</td><td class="c">…</td><td class="c"><b>½</b></td></tr></table>`, "", true);
    else if (k === "bars") { const K = 16, bs = [], cum = []; let s = 0; for (let j = 1; j <= K; j++) { bs.push({ x0: j - .4, x1: j + .4, y: .5, c: "var(--blu)" }); s += .5; cum.push(s); } el.innerHTML = fig("Contributions ½ each, total grows without end", PL({ x: [0, K + 1], y: [0, 9], tx: [1, 4, 8, 12, 16], ty: [0, 2, 4, 6, 8], xl: "k (toss of the first tail)", yl: "expected money so far", bars: bs, f: [{ fn: x => .5 * Math.max(0, Math.min(K, Math.floor(x))), a: 1, b: K + .99, c: "var(--acc)", lab: "running total → ∞", lx: 12, anc: "end", ldy: -14 }] }), "blue bars: (½)^k · 2^(k−1) = ½ · gold: the running sum", true); }
    else { const K = 16, bs = [], cum = []; let s = 0; for (let j = 1; j <= K; j++) { const c = .5 ** j * Math.sqrt(2 ** (j - 1)); s += c; cum.push(s); bs.push({ x0: j - .4, x1: j + .4, y: c, c: "var(--grn)" }); } el.innerHTML = fig("With u(x) = √x the sum converges <span class='tag t-me'>NOT IN BOOK</span>", PL({ x: [0, K + 1], y: [0, 2], tx: [1, 4, 8, 12, 16], ty: [0, .5, 1, 1.5, 2], xl: "k", yl: "expected payoff so far", bars: bs, f: [{ fn: x => cum[Math.max(0, Math.min(K - 1, Math.floor(x) - 1))], a: 1, b: K + .99, c: "var(--acc)" }], hl: [{ y: 1.7071, c: "var(--acc)", lab: "limit ≈ 1.71 → worth ≈ $2.91" }] }), "the terms shrink (by a factor 0.707 each), so the total stops growing", true); }
  };

  /* ================= 2.3 ================= */
  St["s-231"] = (k, el) => {
    const four = hl => `<ol style="margin:4px 0 4px 18px">${["all possible actions, A", "all possible outcomes, X", "exactly how each action affects which outcome will materialize", "his rational preferences (payoffs) over outcomes"].map((t, i) => `<li style="${i === 2 && hl ? "background:var(--hl);border-radius:4px;padding:0 4px" : ""}">${t}</li>`).join("")}</ol>`;
    if (k === "ch1") el.innerHTML = fig("Recall Ch. 1 §1.2: the player knows…", four(1), "item 3 needs an upgrade when outcomes are random", true);
    else if (k === "upg") el.innerHTML = fig("Assumption 3, upgraded", `<table><tr><th>Ch. 1 (certainty)</th><th>Ch. 2 (uncertainty)</th></tr><tr><td>knows which outcome each action produces</td><td>knows which <b>lottery</b> each action produces: every probability \\(p(x\\mid a)\\)</td></tr><tr><td>cereal: a → Apple Jacks</td><td>R&amp;D: g → (10 w.p. 0.75, 0 w.p. 0.25)</td></tr></table>`, "", true);
    else {
      el.innerHTML = fig("Definition 2.5 in a picture: pick the tallest bar", `<div class="ctrl"><button data-am="23" class="on">Figure 2.3</button><button data-am="21">Figure 2.1</button></div><div id="amp"></div>`, "", true);
      const draw = w => { const vg = w === "23" ? 6.5 : 7.5; $("#amp").innerHTML = PL({ h: 220, x: [0, 3], y: [0, 9], tx: [], ty: [0, 2, 4, 6, 8], yl: "expected payoff v(a)", bars: [{ x0: .5, x1: 1.3, y: vg, c: "var(--acc)", lab: `v(g) = ${vg}  ← a*` }, { x0: 1.7, x1: 2.5, y: 5, c: "var(--mut)", lab: "v(s) = 5" }], txt: [{ x: .9, y: -.6, t: "g" }, { x: 2.1, y: -.6, t: "s" }] }); $$("[data-am]", el).forEach(b => b.classList.toggle("on", b.dataset.am === w)); };
      $$("[data-am]", el).forEach(b => b.onclick = () => draw(b.dataset.am)); draw("23");
    }
  };
  function mbaCost(el) {
    el.innerHTML = fig("What if the MBA cost c instead of 10? <span class='tag t-me'>NOT IN BOOK</span>", `<div class="ctrl">cost c <input type="range" id="mc" min="0" max="16" step="0.5" value="10"><b id="mcv"></b></div><div id="mcp"></div><div class="readout" id="mco"></div>`, "", true);
    const up = () => { const c = +$("#mc").value, vg = 19 - c; $("#mcv").textContent = c;
      $("#mcp").innerHTML = PL({ h: 220, x: [0, 16], y: [0, 20], tx: [0, 4, 8, 10, 11, 16], ty: [0, 5, 8, 10, 15, 20], xl: "cost c", yl: "expected payoff", f: [{ fn: x => 19 - x, c: "var(--blu)", lab: "v(Get) = 19 − c", lx: 2, anc: "start", ldy: -8 }, { fn: () => 8, c: "var(--p2)", lab: "v(Don't) = 8", lx: 15.5, ldy: 16 }], vl: [{ x: 11, c: "var(--red)", lab: "c = 11" }], pts: [{ x: c, y: vg, c: "var(--acc)" }] });
      $("#mco").innerHTML = `v(Get) = 8 + 8 + 3 − ${c} = <b>${vg}</b> vs 8 → <b>${vg > 8 ? "get the MBA" : vg < 8 ? "don't" : "indifferent"}</b>`; };
    $("#mc").oninput = up; up();
  }
  St["s-232a"] = (k, el) => {
    const o = { dx: 130, dy: 40, leafW: 70 };
    if (k === "tbl") el.innerHTML = fig("The data", `<table><tr><th>labor market</th><th class="c">probability</th><th class="c">income with MBA</th><th class="c">income without</th></tr><tr><td>strong</td><td class="c">0.25</td><td class="c">32</td><td class="c">12</td></tr><tr><td>average</td><td class="c">0.5</td><td class="c">16</td><td class="c">8</td></tr><tr><td>weak</td><td class="c">0.25</td><td class="c">12</td><td class="c">4</td></tr></table><div class="readout">MBA cost: <b>10</b> (including two years of lost income)</div>`, "", true);
    else if (k === "t0") el.innerHTML = fig("Figure 2.4 The MBA degree decision problem (book p. 25 · PDF p. 32)", tr(f24(), o), "", true);
    else if (k === "t1") el.innerHTML = fig("Figure 2.4 with the subtractions done", tr(f24({ net: 1 }), o), "", true);
    else if (k === "g") el.innerHTML = fig("v(Get MBA)", tr(f24({ net: 1, hg: 1, vg: "v = 9" }), o), "0.25×22 + 0.5×6 + 0.25×2 = 9", true);
    else if (k === "d") el.innerHTML = fig("v(Don't)", tr(f24({ net: 1, hd: 1, vg: "v = 9", vd: "v = 8" }), o), "0.25×12 + 0.5×8 + 0.25×4 = 8", true);
    else if (k === "win") el.innerHTML = fig("Rational choice", tr(f24({ net: 1, hg: 1, dd: 1, vg: "9 ✓", vd: "8" }), o), "", true);
    else mbaCost(el);
  };
  const net = a => 12 * Math.sqrt(2 * a) - 2 * a;
  function slopeWidget(el, a0, showSlope) {
    el.innerHTML = fig("Net expected payoff 12√(2a) − 2a", `<div class="ctrl">water a <input type="range" id="sa" min="1" max="50" step="0.5" value="${a0}"><b id="sav"></b><button id="s18">a = 18</button></div><div id="sp"></div><div class="readout" id="so"></div>`, "gold line = tangent: its slope is the derivative 12/√(2a) − 2", true);
    const up = () => {
      const a = +$("#sa").value, v = net(a), m = 12 / Math.sqrt(2 * a) - 2; $("#sav").textContent = a;
      $("#sp").innerHTML = PL({ x: [0, 50], y: [-10, 130], tx: [0, 10, 18, 30, 40, 50], ty: [0, 36, 60, 100], xl: "water a (gallons)", f: [{ fn: x => 12 * Math.sqrt(2 * x), c: "var(--grn)", op: .55, w: 2, lab: "benefit", lx: 47, ldy: -8 }, { fn: x => 2 * x, c: "var(--red)", op: .55, w: 2, lab: "cost 2a", lx: 47, ldy: 16 }, { fn: net, c: "var(--blu)", lab: "net", lx: 47, ldy: -6 }].concat(showSlope ? [{ fn: x => v + m * (x - a), a: Math.max(0, a - 9), b: Math.min(50, a + 9), c: "var(--acc)", w: 2.4 }] : []), vl: [{ x: 18, c: "var(--mut)", lab: "18" }], pts: [{ x: a, y: v, c: "var(--acc)", lab: `net = ${v.toFixed(1)}`, dy: 18 }] });
      $("#so").innerHTML = `a = ${a}: net = 12√${2 * a} − ${2 * a} = <b>${v.toFixed(2)}</b> · slope = 12/√${2 * a} − 2 = <b>${m.toFixed(3)}</b> → ${Math.abs(m) < 1e-9 ? "<b>flat: the top!</b>" : m > 0 ? "still rising: add water" : "falling: too much water"}`;
    };
    $("#sa").oninput = up; $("#s18").onclick = () => { $("#sa").value = 18; up(); }; up();
  }
  St["s-232b"] = (k, el) => {
    if (k === "recall") el.innerHTML = fig("Recall §2.2.2: v(a) = 12√(2a) (water is free)", PL({ x: [0, 50], y: [0, 130], tx: [0, 10, 18, 30, 40, 50], ty: [0, 40, 80, 120], xl: "water a", yl: "v(a)", f: [{ fn: x => 12 * Math.sqrt(2 * x), c: "var(--grn)" }] }), "with free water: more is always better", true);
    else if (k === "bc") el.innerHTML = fig("Expected benefit vs water cost", PL({ x: [0, 50], y: [0, 130], tx: [0, 10, 18, 30, 40, 50], ty: [0, 36, 72, 100], xl: "water a", f: [{ fn: x => 12 * Math.sqrt(2 * x), c: "var(--grn)", lab: "benefit 12√(2a)", lx: 46 }, { fn: x => 2 * x, c: "var(--red)", lab: "cost 2a", lx: 46, ldy: 16 }] }), "the cost line keeps rising at 2 per gallon; the benefit curve flattens", true);
    else slopeWidget(el, k === "net" ? 8 : k === "slope" ? 8 : 18, k !== "net");
  };

  /* ================= 2.4 ================= */
  St["s-241"] = (k, el) => {
    const o = { dx: 84, dy: 26, leafW: 34 };
    const fs = (title, spec, cap, oo) => el.innerHTML = fig(title, tr(spec, oo || o), cap, true);
    if (k === "f22") fs("Starting point: Figure 2.2 (book p. 17)", f22(), "", { dx: 100, dy: 30 });
    else if (k === "f25") fs("Figure 2.5 The R&amp;D problem with a marketing phase (book p. 27 · PDF p. 34)", f25(), "a second decision (m or d) after Nature's first move");
    else if (k === "groups") fs("Grouping the decision nodes", f25({ groups: 1 }), "Group 1 = last decisions (solve first) · Group 2 = the first decision");
    else if (k === "sm") fs("Group 1, after R&amp;D success: value of m", f25({ hsm: 1, vsm: "12" }), "0.9×14 + 0.1×(−6) = 12");
    else if (k === "sd") fs("… value of d, then choose", f25({ hsm: 1, vsm: "12 ✓", vsd: "9", csd: 1, vS: "" }), "12 &gt; 9: choose m, cut d (✗)");
    else if (k === "fm") fs("Group 1, after R&amp;D failure: value of m", f25({ hsm: 1, vsm: "12 ✓", vsd: "9", csd: 1, hfm: 1, vfm: "4" }), "0.5×14 + 0.5×(−6) = 4");
    else if (k === "fd") fs("… value of d, then choose", f25({ hsm: 1, vsm: "12 ✓", vsd: "9", csd: 1, hfd: 1, vfm: "4", vfd: "5 ✓", cfm: 1 }), "5 &gt; 4: choose d, cut m (✗)");
    else if (k === "f26") el.innerHTML = fig("Figure 2.6 The marketing staged reduction (book p. 28 · PDF p. 35)", tr(f26({ lab: 1 }), { dx: 120, dy: 36, leafW: 90 }), "each Group 1 node replaced by its value", true) + fig("…folded from Figure 2.5", tr(f25({ hsm: 1, vsm: "12", csd: 1, hfd: 1, vfd: "5", cfm: 1 }), { dx: 70, dy: 22, leafW: 30 }));
    else if (k === "vg") fs("Solve the reduced tree", f26({ lab: 1, hg: 1, vg: "v(g) = 9.375" }), "0.625×12 + 0.375×5 = 9.375", { dx: 120, dy: 36, leafW: 90 });
    else fs("Backward induction done", f26({ lab: 1, hg: 1, ds: 1, vg: "9.375 ✓", vs: "5" }), "choose g; later m after success, d after failure", { dx: 120, dy: 36, leafW: 90 });
  };
  function growWidget(el, mode) {
    el.innerHTML = fig(mode === "pv" ? "Discounting: the same arrows, backwards" : "Compounding at interest r", `<div class="ctrl">interest r <input type="range" id="gr" min="0" max="0.2" step="0.005" value="0.02"><b id="grv"></b></div><div id="gp"></div><div class="readout" id="go"></div>`, "", true);
    const up = () => {
      const r = +$("#gr").value; $("#grv").textContent = (r * 100).toFixed(1) + "%"; const T = 10, bs = [];
      for (let t = 0; t <= T; t++) { const v = mode === "pv" ? 100 / (1 + r) ** t : 100 * (1 + r) ** t; bs.push({ x0: t - .35, x1: t + .35, y: v, c: t === 0 ? "var(--acc)" : "var(--blu)", lab: t <= 2 || t === T ? v.toFixed(2) : "" }); }
      const mx = mode === "pv" ? 110 : Math.max(130, 100 * (1 + r) ** T * 1.12);
      $("#gp").innerHTML = PL({ x: [-.6, T + .6], y: [0, mx], tx: [0, 1, 2, 5, 10], ty: [0, 50, 100], xl: mode === "pv" ? "years until $100 arrives (t)" : "years (t)", yl: mode === "pv" ? "worth today: 100 / (1+r)^t" : "100 × (1+r)^t", bars: bs });
      $("#go").innerHTML = mode === "pv" ? `$100 in 2 years is worth 100 / ${(1 + r).toFixed(3)}² = <b>$${(100 / (1 + r) ** 2).toFixed(2)}</b> today` : `$100 today → <b>$${(100 * (1 + r)).toFixed(2)}</b> in 1 year → <b>$${(100 * (1 + r) ** 2).toFixed(2)}</b> in 2 years`;
    };
    $("#gr").oninput = up; up();
  }
  function survWidget(el) {
    el.innerHTML = fig("Discounting as a survival chance", `<div class="ctrl">δ <input type="range" id="sd" min="0.05" max="1" step="0.05" value="0.9"><b id="sdv"></b></div><div id="stree"></div><div class="readout" id="so2"></div>`, "", true);
    const up = () => { const d = +$("#sd").value; $("#sdv").textContent = d.toFixed(2);
      $("#stree").innerHTML = tr(V(N(e(`δ = ${d.toFixed(2)}`, "alive: get x = 10", { sub: "" }), e(`1 − δ = ${(1 - d).toFixed(2)}`, "not: get 0")), `v = ${(10 * d).toFixed(2)}`), { dx: 160, leafW: 120, dy: 44 });
      $("#so2").innerHTML = `one period: δx = ${d.toFixed(2)} × 10 = <b>${(10 * d).toFixed(2)}</b> · three periods: δ³x = <b>${(10 * d ** 3).toFixed(2)}</b>`; };
    $("#sd").oninput = up; up();
  }
  function streamWidget(el) {
    el.innerHTML = fig("A stream of payoffs, weighted by δ^(t−1)", `<div class="ctrl">δ <input type="range" id="std" min="0" max="1" step="0.05" value="0.9"><b id="stdv"></b></div><div id="stp"></div><div class="readout" id="sto"></div>`, "<span class='tag t-me'>NOT IN BOOK</span> payments 10 in each of 5 periods, u(x) = x", true);
    const up = () => { const d = +$("#std").value; $("#stdv").textContent = d.toFixed(2); const bs = []; let s = 0;
      for (let t = 1; t <= 5; t++) { const w = 10 * d ** (t - 1); s += w; bs.push({ x0: t - .35, x1: t + .35, y: 10, c: "var(--line)", op: .6 }); bs.push({ x0: t - .35, x1: t + .35, y: w, c: "var(--blu)", lab: w.toFixed(2) }); }
      $("#stp").innerHTML = PL({ h: 220, x: [.4, 5.6], y: [0, 12], tx: [1, 2, 3, 4, 5], ty: [0, 5, 10], xl: "period t", yl: "δ^(t−1) × 10", bars: bs });
      $("#sto").innerHTML = `v = 10 + ${d.toFixed(2)}×10 + ${d.toFixed(2)}²×10 + … = <b>${s.toFixed(2)}</b> (undiscounted: 50)`; };
    $("#std").oninput = up; up();
  }
  St["s-242a"] = (k, el) => {
    if (k === "grow") growWidget(el, "grow");
    else if (k === "pv") growWidget(el, "pv");
    else if (k === "surv") survWidget(el);
    else streamWidget(el);
  };
  function deltaWidget(el, d0, cross) {
    el.innerHTML = fig("v(g) = 7.5δ − 1 vs v(s) = 5δ", `<div class="ctrl">δ <input type="range" id="dd" min="0" max="1" step="0.01" value="${d0}"><b id="ddv"></b><button id="d04">δ = 0.4</button></div><div id="dp"></div><div id="dt"></div><div class="readout" id="do"></div>`, "", true);
    const up = () => {
      const d = +$("#dd").value, vg = 7.5 * d - 1, vs = 5 * d; $("#ddv").textContent = d.toFixed(2);
      $("#dp").innerHTML = PL({ h: 220, x: [0, 1], y: [-1.2, 6.8], tx: [0, .2, .4, .6, .8, 1], ty: [-1, 0, 2, 4, 6], xl: "discount factor δ", f: [{ fn: x => 7.5 * x - 1, c: "var(--blu)", lab: "v(g)", lx: .97, ldy: -6 }, { fn: x => 5 * x, c: "var(--p2)", lab: "v(s)", lx: .97, ldy: 16 }], vl: cross ? [{ x: .4, c: "var(--red)", lab: "δ = 0.4", left: true }] : [], pts: [{ x: d, y: vg, c: "var(--blu)" }, { x: d, y: vs, c: "var(--p2)" }] });
      $("#dt").innerHTML = tr(f27(d), { dx: 100, leafW: 50, dy: 28, scale: 1.1 });
      $("#do").innerHTML = `δ = ${d.toFixed(2)}: v(g) = 7.5×${d.toFixed(2)} − 1 = <b>${vg.toFixed(2)}</b> · v(s) = 5×${d.toFixed(2)} = <b>${vs.toFixed(2)}</b> → <b>${Math.abs(vg - vs) < 1e-9 ? "indifferent" : vg > vs ? "go ahead (g)" : "status quo (s)"}</b>`;
    };
    $("#dd").oninput = up; $("#d04").onclick = () => { $("#dd").value = .4; up(); }; up();
  }
  St["s-242b"] = (k, el) => {
    if (k === "f27") el.innerHTML = fig("Figure 2.7 The R&amp;D decision problem with discounting (book p. 29 · PDF p. 36)", tr(f27(), { dx: 110, leafW: 80 }), "future payoffs × δ; the cost 1 is paid today", true);
    else deltaWidget(el, k === "vg" || k === "vs" ? .8 : k === "ineq" ? .6 : .3, k === "cross" || k === "ineq");
  };

  /* ================= 2.5 ================= */
  function priceWidget(el) {
    el.innerHTML = fig("Would you pay the oracle's price? <span class='tag t-me'>NOT IN BOOK</span>", `<div class="ctrl">price <input type="range" id="op" min="0" max="3" step="0.1" value="1"><b id="opv"></b></div><div id="opp"></div><div class="readout" id="opo"></div>`, "", true);
    const up = () => { const p = +$("#op").value; $("#opv").textContent = p.toFixed(1);
      $("#opp").innerHTML = PL({ h: 200, x: [0, 3], y: [0, 12], tx: [], ty: [0, 3, 6, 9, 12], yl: "expected payoff", bars: [{ x0: .3, x1: 1.3, y: 9, c: "var(--mut)", lab: "no oracle: 9" }, { x0: 1.7, x1: 2.7, y: 10.5 - p, c: 10.5 - p > 9 ? "var(--grn)" : "var(--red)", lab: `oracle: 10.5 − ${p.toFixed(1)} = ${(10.5 - p).toFixed(1)}` }] });
      $("#opo").innerHTML = `${p < 1.5 ? "Buy: the tip is worth more than it costs." : p > 1.5 ? "Don't buy: the price exceeds the value 1.5." : "Indifferent at exactly 1.5."}`; };
    $("#op").oninput = up; up();
  }
  St["s-251"] = (k, el) => {
    const o24 = { dx: 120, dy: 36, leafW: 40 }, o28 = { dx: 120, dy: 26, leafW: 30 };
    if (k === "f24") el.innerHTML = fig("Recall Figure 2.4 (§2.3.2): decide first, then Nature", tr(f24({ net: 1, hg: 1, vg: "9 ✓", vd: "8" }), o24), "", true);
    else if (k === "oracle") el.innerHTML = duo(fig("Figure 2.4: player, then Nature", tr(f24({ net: 1 }), { dx: 82, dy: 30, leafW: 22 })), fig("Figure 2.8: Nature (told by the oracle), then player", tr(f28(), { dx: 82, dy: 22, leafW: 22 }), "", true));
    else if (k === "st") el.innerHTML = fig("Figure 2.8 · strong market", tr(f28({ st: { s: "m" } }), o28), "22 &gt; 12: MBA (same as without the oracle)", true);
    else if (k === "av") el.innerHTML = fig("Figure 2.8 · average market", tr(f28({ st: { s: "m", a: "d" } }), o28), "6 &lt; 8: don't (a change)", true);
    else if (k === "wk" || k === "f28") el.innerHTML = fig("Figure 2.8 The MBA problem with the oracle's information (book p. 31 · PDF p. 38)", tr(f28({ st: { s: "m", a: "d", w: "d" } }), o28), "the choice now depends on the state", true);
    else if (k === "e28") el.innerHTML = fig("Figure 2.8 · expected payoff with the oracle", tr(f28({ st: { s: "m", a: "d", w: "d" }, v: "E = 10.5" }), o28), "0.25×22 + 0.5×8 + 0.25×4 = 10.5", true);
    else priceWidget(el);
  };
  function consWidget(el, mode) {
    el.innerHTML = fig(mode === "split" ? "Split K = 100 between today and tomorrow (u = ln)" : mode === "nums" ? "Optimal x* = K / (1 + δ) as δ changes" : "Equal marginal values: u′(x) = δu′(K − x)", `<div class="ctrl">δ <input type="range" id="cd" min="0.02" max="1" step="0.02" value="${mode === "nums" ? .5 : .5}"><b id="cdv"></b>${mode === "split" ? ` &nbsp; today x <input type="range" id="cxx" min="1" max="99" step="1" value="50"><b id="cxv"></b><button id="cbest">best x</button>` : ""}</div><div id="cbar"></div><div id="cpl2"></div><div class="readout" id="co"></div>`, "", true);
    const K = 100;
    const up = () => {
      const d = +$("#cd").value, xs = K / (1 + d); $("#cdv").textContent = d.toFixed(2);
      const x = mode === "split" ? +$("#cxx").value : xs; if ($("#cxv")) $("#cxv").textContent = x;
      $("#cbar").innerHTML = `<div class="pbar"><span>K = 100</span><div class="tr"><i style="width:${x}%;background:var(--blu)"></i><i style="width:${100 - x}%;background:var(--p2)"></i></div><b>${x.toFixed(1)} / ${(K - x).toFixed(1)}</b></div><div class="figcap"><span style="color:var(--blu)">■</span> today x &nbsp; <span style="color:var(--p2)">■</span> tomorrow K − x</div>`;
      if (mode === "split") {
        const W = t => Math.log(t) + d * Math.log(K - t);
        $("#cpl2").innerHTML = PL({ h: 210, x: [1, 99], y: [W(xs) - 3, W(xs) + .4], tx: [1, 25, 50, 75, 99], ty: [], xl: "today's consumption x", yl: "ln x + δ ln(100 − x)", f: [{ fn: W, c: "var(--blu)" }], vl: [{ x: xs, c: "var(--grn)", lab: `best x* = ${xs.toFixed(1)}` }], pts: [{ x, y: W(x), c: "var(--acc)" }] });
        $("#co").innerHTML = `utility = ln ${x} + ${d.toFixed(2)}·ln ${K - x} = <b>${W(x).toFixed(3)}</b> · best possible ${W(xs).toFixed(3)} at x* = ${xs.toFixed(1)}`;
      } else if (mode === "nums") {
        $("#cpl2").innerHTML = PL({ h: 210, x: [0, 1], y: [0, 105], tx: [0, .25, .5, .75, 1], ty: [0, 50, 100], xl: "δ", yl: "x* (today)", f: [{ fn: t => K / (1 + t), c: "var(--blu)", lab: "x* = 100/(1+δ)", lx: .95, ldy: -8 }, { fn: t => K * t / (1 + t), c: "var(--p2)", lab: "tomorrow", lx: .95, ldy: 16 }], pts: [{ x: d, y: xs, c: "var(--acc)", lab: xs.toFixed(1), dy: -8 }] });
        $("#co").innerHTML = `δ = ${d.toFixed(2)}: x* = 100 / ${(1 + d).toFixed(2)} = <b>${xs.toFixed(1)}</b> today, <b>${(K - xs).toFixed(1)}</b> tomorrow`;
      } else {
        $("#cpl2").innerHTML = PL({ h: 220, x: [1, 99], y: [0, .12], tx: [1, 25, 50, 75, 99], ty: [0, .05, .1], xl: "today's consumption x", yl: "marginal value", f: [{ fn: t => 1 / t, c: "var(--blu)", lab: "u′(x) = 1/x", lx: 12, anc: "start", ldy: -4 }, { fn: t => d / (K - t), c: "var(--p2)", lab: "δu′(K−x) = δ/(K−x)", lx: 97, ldy: -10 }], vl: [{ x: xs, c: "var(--grn)", lab: `cross at x* = ${xs.toFixed(1)}` }] });
        $("#co").innerHTML = `At x* = ${xs.toFixed(1)}: 1/x* = <b>${(1 / xs).toFixed(4)}</b> and δ/(K − x*) = <b>${(d / (K - xs)).toFixed(4)}</b>: equal.`;
      }
    };
    $("#cd").oninput = up; if ($("#cxx")) { $("#cxx").oninput = up; $("#cbest").onclick = () => { $("#cxx").value = Math.round(K / (1 + +$("#cd").value)); up(); }; } up();
  }
  St["s-252"] = (k, el) => {
    if (k === "split") consWidget(el, "split");
    else if (k === "nums" || k === "ln") consWidget(el, "nums");
    else consWidget(el, "mu");
  };

  /* ================= 2.6 framing ================= */
  const pick = {};
  St["s-26"] = (k, el) => {
    const card = (g) => fig(g === 1 ? "You are in group 1: choose" : "You are in group 2: choose", `<div class="choice">${(g === 1 ? [["A", "200 people will be saved."], ["B", "1/3 probability 600 saved, 2/3 probability nobody saved."]] : [["C", "400 people will die."], ["D", "1/3 probability nobody dies, 2/3 probability 600 die."]]).map(([l, t]) => `<button data-pk="${l}" class="${pick[g] === l ? "on" : ""}"><b>Program ${l}</b><br>${t}</button>`).join("")}</div>`, "600 people at risk", true);
    const res = (g) => { const d = g === 1 ? [["A", 72], ["B", 28]] : [["C", 22], ["D", 78]]; return fig(`Group ${g} results (Tversky &amp; Kahneman 1981)`, bars(d.map(([l, v]) => [`Program ${l}`, [[v / 100, l === "A" || l === "D" ? "var(--acc)" : "var(--mut)"]], v + "%"])) + (pick[g] ? `<div class="readout">You chose <b>${pick[g]}</b>.</div>` : ""), "", true); };
    const wire = (g) => $$("[data-pk]", el).forEach(b => b.onclick = () => { pick[g] = b.dataset.pk; St["s-26"](k, el); });
    if (k === "g1") { el.innerHTML = card(1); wire(1); }
    else if (k === "r1") { el.innerHTML = res(1); }
    else if (k === "g2") { el.innerHTML = res(1) + card(2); wire(2); }
    else if (k === "r2") { el.innerHTML = duo(res(1), res(2)); }
    else el.innerHTML = fig("Same programs, two frames", `<table><tr><th>"lives saved" frame</th><th></th><th>"deaths" frame</th></tr><tr><td><b>A</b>: 200 saved (sure)</td><td class="c">=</td><td><b>C</b>: 400 die (sure)</td></tr><tr><td><b>B</b>: 600 saved (1/3), 0 saved (2/3)</td><td class="c">=</td><td><b>D</b>: 0 die (1/3), 600 die (2/3)</td></tr><tr class="hl"><td>majority: A (72%)</td><td></td><td>majority: D (78%)</td></tr></table>`, "a preference reversal: the sure option wins in the gain frame, the gamble in the loss frame", true) + duo(res(1), res(2));
  };

  /* ================= 2.7 summary ================= */
  St["s-27"] = (k, el) => {
    const n = +k || 1, map = { 1: [0, "s-211a"], 2: [0, "s-212"], 3: [1, "s-221"], 4: [1, "s-223"], 5: [2, "s-231"], 6: [3, "s-241"], 7: [3, "s-242a"] }, [ri, sid] = map[n];
    const minis = {
      1: tr(f21(), { dx: 80 }), 2: tr(f22({ paths: [1, 2] }), { dx: 70, dy: 22 }), 3: tr(f23({ vg: "6.5", vs: "5", hg: 1 }), { dx: 80, dy: 32 }),
      4: tr(f23({ m1: "−8", hlM: 1, vg: "4.75", vs: "5", hs: 1 }), { dx: 80, dy: 32 }), 5: tr(f24({ net: 1, hg: 1, vg: "9 ✓", vd: "8" }), { dx: 100, dy: 32, leafW: 30 }),
      6: tr(f26({ lab: 1, hg: 1, vg: "9.375" }), { dx: 100, dy: 32, leafW: 90 }), 7: tr(f27(), { dx: 90, leafW: 70 })
    };
    el.innerHTML = fig("Where this sentence came from", road(ri), "", true) + fig("", minis[n], `<button id="gojump">go back to that screen ↩</button>`);
    $("#gojump").onclick = () => Deck.show(Deck.S.findIndex(s => s.id === sid), "all");
  };

  Deck.init();
})();
