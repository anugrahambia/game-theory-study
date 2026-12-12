/* Chapter 6 stage figures & widgets (bilingual). */
(function () {
  const { $, $$ } = Deck, St = Deck.stage, K = Kit, T = K.T, F = K.F, fig = K.fig, PL = K.plot, ME = K.ME;
  const f2 = K.f2, f3 = K.f3;
  const FR = x => { const c = [[0, "0"], [1, "1"], [.5, "½"], [1 / 3, "⅓"], [2 / 3, "⅔"], [1 / 6, "1/6"], [5 / 6, "5/6"], [3 / 7, "3/7"], [4 / 7, "4/7"], [.25, "¼"], [.75, "¾"]].find(([v]) => Math.abs(v - x) < 1e-9); return c ? c[1] : f3(x); };

  /* ---------- games ---------- */
  const MP = () => ({ R: ["H", "T"], C: ["H", "T"], P: [[[1, -1], [-1, 1]], [[-1, 1], [1, -1]]] });
  const RPS = () => ({ R: ["R", "P", "S"], C: ["R", "P", "S"], P: [[[0, 0], [-1, 1], [1, -1]], [[1, -1], [0, 0], [-1, 1]], [[-1, 1], [1, -1], [0, 0]]] });
  const MD = () => ({ R: ["M", "D"], C: ["C", "R"], P: [[[0, 0], [3, 5]], [[4, 4], [0, 3]]] });
  const G63 = () => ({ R: ["U", "M", "D"], C: ["L", "C", "R"], P: [[[5, 1], [1, 4], [1, 0]], [[3, 2], [0, 0], [3, 5]], [[4, 3], [4, 4], [0, 3]]] });
  const BOS = () => ({ R: ["O", "F"], C: ["O", "F"], r: "Alex", c: "Chris", P: [[[2, 1], [0, 0]], [[0, 0], [1, 2]]] });

  /* ---------- 2×2 mixed solver: p = prob of row 0, q = prob of col 0 ---------- */
  function solve22(g) {
    const a = (i, j) => g.P[i][j][0], b = (i, j) => g.P[i][j][1];
    const dq = a(0, 0) - a(0, 1) - a(1, 0) + a(1, 1), dp = b(0, 0) - b(1, 0) - b(0, 1) + b(1, 1);
    const q = dq ? (a(1, 1) - a(0, 1)) / dq : NaN, p = dp ? (b(1, 1) - b(1, 0)) / dp : NaN;
    const v1 = (i, q) => q * a(i, 0) + (1 - q) * a(i, 1), v2 = (j, p) => p * b(0, j) + (1 - p) * b(1, j);
    const BR1 = q => { const d = v1(0, q) - v1(1, q); return Math.abs(d) < 1e-9 ? null : d > 0 ? 1 : 0; };
    const BR2 = p => { const d = v2(0, p) - v2(1, p); return Math.abs(d) < 1e-9 ? null : d > 0 ? 1 : 0; };
    return { p, q, v1, v2, BR1, BR2 };
  }
  /* best-response picture in the (q, p) square: x = q (player 2), y = p (player 1) */
  function brSquare(g, o = {}) {
    const s = solve22(g), W = 330, H = 330, m = 40, X = q => m + q * (W - 2 * m), Y = p => H - m - p * (H - 2 * m);
    let path1 = "", path2 = "";
    const qs = isFinite(s.q) && s.q > 0 && s.q < 1 ? s.q : null, ps = isFinite(s.p) && s.p > 0 && s.p < 1 ? s.p : null;
    /* BR1(q): p as function of q */
    const seg = (pts, c, w, dash) => `<polyline points="${pts.map(([q, p]) => `${X(q)},${Y(p)}`).join(" ")}" style="fill:none;stroke:${c};stroke-width:${w};${dash ? "stroke-dasharray:" + dash : ""}"/>`;
    if (qs !== null) { const lo = s.BR1(qs / 2), hi = s.BR1((1 + qs) / 2); path1 = seg([[0, lo], [qs, lo], [qs, hi], [1, hi]], "var(--p1)", 4); }
    else { const v = s.BR1(.5); path1 = seg([[0, v], [1, v]], "var(--p1)", 4); }
    if (ps !== null) { const lo = s.BR2(ps / 2), hi = s.BR2((1 + ps) / 2); path2 = seg([[lo, 0], [lo, ps], [hi, ps], [hi, 1]], "var(--p2)", 4, "8 5"); }
    else { const v = s.BR2(.5); path2 = seg([[v, 0], [v, 1]], "var(--p2)", 4, "8 5"); }
    const eq = [];
    [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([q, p]) => { if ((s.BR1(q) === p) && (s.BR2(p) === q)) eq.push([q, p]); });
    if (qs !== null && ps !== null) eq.push([qs, ps]);
    const r1 = g.R[0], c1 = g.C[0];
    const svgS = K.svg(W, H, `<rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}" style="fill:none;stroke:var(--line)"/>` + path1 + path2 +
      eq.map(([q, p]) => `<circle cx="${X(q)}" cy="${Y(p)}" r="8" style="fill:var(--grn);stroke:var(--bg);stroke-width:2"/>`).join("") +
      K.txt(W / 2, H - 8, `q = Pr(${c1})`, "var(--p2)") + `<text x="12" y="${H / 2}" transform="rotate(-90 12 ${H / 2})" text-anchor="middle" style="fill:var(--p1)" font-size="13">p = Pr(${r1})</text>` +
      K.txt(m, H - m + 16, "0", "var(--mut)", { size: 11 }) + K.txt(W - m, H - m + 16, "1", "var(--mut)", { size: 11 }) + K.txt(m - 10, m + 4, "1", "var(--mut)", { size: 11 }) +
      (qs !== null ? K.txt(X(qs), H - m + 16, FR(qs), "var(--p2)", { size: 12, b: 1 }) : "") + (ps !== null ? K.txt(m - 14, Y(ps) + 4, FR(ps), "var(--p1)", { size: 12, b: 1 }) : "") + (o.extra ? o.extra(X, Y) : ""), 430);
    return { svg: svgS, eq, s, X, Y };
  }

  /* ======================= Start ======================= */
  St["s-open"] = (k, st) => {
    if (k === "rps") { K.devFig(st, T("Rock-paper-scissors", "Batu-gunting-kertas"), RPS(), [0, 0]); }
    else { const bm = K.devFig(st, "Matching Pennies", MP(), [0, 0]); if (k === "fix") requestAnimationFrame(() => { bm.clear(); bm.lines(); K.say(bm, T("Underlines and overlines never meet in one cell → no pure Nash equilibrium.", "Garis bawah dan garis atas tak pernah bertemu di satu sel → tak ada ekuilibrium Nash murni.")); }); }
  };

  /* ======================= 6.1 ======================= */
  function simplex(st, o) {
    let w = o.w || [.5, .5, 0];
    const L = o.labels || ["R", "P", "S"], A = [230, 30], B = [60, 300], C = [400, 300];
    st.innerHTML = fig(o.title, `<div class="pl" style="cursor:crosshair"></div>` + K.slider("w0", L[0], 0, 1, .01, w[0], "var(--p1)") + K.slider("w1", L[1], 0, 1, .01, w[1], "var(--p2)") + `<div class="readout o"></div>`, o.cap || T("Click inside the triangle, or use the sliders. The third probability is whatever is left.", "Klik di dalam segitiga, atau pakai slider. Peluang ketiga adalah sisanya."), true);
    const pt = w => [w[0] * A[0] + w[1] * B[0] + w[2] * C[0], w[0] * A[1] + w[1] * B[1] + w[2] * C[1]];
    const draw = () => {
      const [x, y] = pt(w), sup = L.filter((_, i) => w[i] > 1e-9);
      $(".pl", st).innerHTML = K.svg(460, 330, `<polygon points="${A} ${B} ${C}" style="fill:var(--hl);stroke:var(--acc);stroke-width:2"/>` +
        K.txt(A[0], A[1] - 10, `${L[0]} (1, 0, 0)`, "var(--fg)", { b: 1 }) + K.txt(B[0] - 4, B[1] + 20, `${L[1]} (0, 1, 0)`, "var(--fg)", { b: 1 }) + K.txt(C[0] + 4, C[1] + 20, `${L[2]} (0, 0, 1)`, "var(--fg)", { b: 1 }) +
        (o.center ? `<circle cx="${(A[0] + B[0] + C[0]) / 3}" cy="${(A[1] + B[1] + C[1]) / 3}" r="5" style="fill:var(--grn)"/>` : "") +
        `<circle cx="${x}" cy="${y}" r="9" style="fill:var(--p1);stroke:var(--bg);stroke-width:2"/>`, 520);
      $(".w0v", st).textContent = f2(w[0]); $(".w1v", st).textContent = f2(w[1]);
      $(".o", st).innerHTML = `σ = (${w.map(f2).join(", ")}) · ${T("sum", "jumlah")} = ${f2(w[0] + w[1] + w[2])} · <b>support</b> = {${sup.join(", ")}}` + (o.extra ? "<br>" + o.extra(w) : "");
      const svg = $("svg", $(".pl", st));
      svg.onclick = ev => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, px = (ev.clientX - r.left) / r.width * vb.width, py = (ev.clientY - r.top) / r.height * vb.height;
        const det = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); let l0 = ((B[1] - C[1]) * (px - C[0]) + (C[0] - B[0]) * (py - C[1])) / det, l1 = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (py - C[1])) / det;
        l0 = Math.max(0, l0); l1 = Math.max(0, l1); const s = l0 + l1; if (s > 1) { l0 /= s; l1 /= s; } set([+l0.toFixed(2), +l1.toFixed(2)]); };
    };
    const set = ([a, b]) => { a = Math.min(1, a); b = Math.min(1 - a, b); w = [a, b, +(1 - a - b).toFixed(2)]; $(".w0", st).value = a; $(".w1", st).value = b; draw(); };
    $(".w0", st).oninput = e => set([+e.target.value, w[1]]); $(".w1", st).oninput = e => set([w[0], +e.target.value]); draw();
  }
  St["s-m1"] = (k, st) => {
    if (k === "why") st.innerHTML = fig(T("Pure vs mixed", "Murni vs campuran"), K.cards([`<b>${T("pure", "murni")}</b><br>${T("“I play Heads.”", "“Saya main Heads.”")}`, `<b>${T("mixed", "campuran")}</b><br>${T("“I flip a coin: Heads with prob. ½.”", "“Saya lempar koin: Heads dengan peluang ½.”")}`, T("more <b>actions</b> to choose from", "lebih banyak <b>tindakan</b> untuk dipilih"), T("more <b>beliefs</b> about others: uncertainty, like Chapter 2", "lebih banyak <b>keyakinan</b> tentang orang lain: ketidakpastian, seperti Bab 2")], [1, 3]), "", true);
    else if (k === "supp") simplex(st, { title: T("The simplex of rock-paper-scissors", "Simpleks batu-gunting-kertas"), w: [.5, .5, 0] });
    else {
      let p = .5;
      st.innerHTML = fig(T("Matching Pennies: one number is enough", "Matching Pennies: satu angka cukup"), `<div class="pl"></div>` + K.slider("pp", "p = σ(H)", 0, 1, .01, p, "var(--p1)") + `<div class="readout o"></div>`, T("The simplex of {H, T} is just the segment [0, 1].", "Simpleks dari {H, T} hanyalah ruas [0, 1]."), true);
      const draw = () => { $(".pl", st).innerHTML = PL({ x: [0, 3], y: [0, 1.1], w: 380, h: 200, ty: [0, .5, 1], tx: [], bars: [{ x0: .4, x1: 1.3, y: p, c: "var(--p1)", lab: `H: ${f2(p)}` }, { x0: 1.7, x1: 2.6, y: 1 - p, c: "var(--p2)", lab: `T: ${f2(1 - p)}` }] });
        $(".ppv", st).textContent = f2(p); $(".o", st).innerHTML = `σ = (${f2(p)}, ${f2(1 - p)}) · ${f2(p)} + ${f2(1 - p)} = 1 ✓` + (p === 1 || p === 0 ? ` · ${T("degenerate = pure strategy", "degenerasi = strategi murni")}` : ""); };
      $(".pp", st).oninput = e => { p = +e.target.value; draw(); }; draw();
    }
  };

  St["s-m2"] = (k, st) => {
    let lo = 30, hi = 50, x = 40;
    st.innerHTML = fig(T("Figure 6.1: uniform on [a, b]", "Gambar 6.1: seragam di [a, b]"), `<div class="pl"></div><div class="pl2"></div>` + K.slider("xa", "a", 0, 90, 1, lo) + K.slider("xb", "b", 10, 100, 1, hi) + K.slider("xx", "x", 0, 100, .5, x, "var(--acc)") + `<div class="readout o"></div>`,
      T("Top: density f (height 1/(b−a)). The shaded area left of x equals F(x), shown below.", "Atas: densitas f (tinggi 1/(b−a)). Luas berarsir di kiri x sama dengan F(x), ditunjukkan di bawah."), true);
    const draw = () => {
      if (hi <= lo) hi = lo + 1; const h = 1 / (hi - lo), Fx = x <= lo ? 0 : x >= hi ? 1 : (x - lo) * h;
      $(".pl", st).innerHTML = PL({ x: [0, 100], y: [0, h * 1.35], w: 430, h: 160, xl: "s", yl: "f(s)", tx: [0, lo, hi, 100], ty: [h], tyf: () => `1/${hi - lo}`, rect: [{ x0: lo, x1: Math.min(Math.max(x, lo), hi), y0: 0, y1: h, c: "var(--acc)", op: .45 }], segs: [{ x1: 0, y1: 0, x2: lo, y2: 0, c: "var(--p1)", w: 3 }, { x1: lo, y1: h, x2: hi, y2: h, c: "var(--p1)", w: 3 }, { x1: hi, y1: 0, x2: 100, y2: 0, c: "var(--p1)", w: 3 }], vl: [{ x, c: "var(--acc)", lab: "x" }] });
      $(".pl2", st).innerHTML = PL({ x: [0, 100], y: [0, 1.15], w: 430, h: 160, xl: "s", yl: "F(s)", tx: [0, lo, hi, 100], ty: [0, .5, 1], f: [{ fn: s => s <= lo ? 0 : s >= hi ? 1 : (s - lo) * h, c: "var(--teal)" }], pts: [{ x, y: Fx, c: "var(--acc)", lab: `F(${F(x)}) = ${f3(Fx)}` }] });
      $(".xav", st).textContent = lo; $(".xbv", st).textContent = hi; $(".xxv", st).textContent = F(x);
      $(".o", st).innerHTML = `${T("area", "luas")} = ${T("width × height", "lebar × tinggi")} = (${F(Math.min(Math.max(x, lo), hi))} − ${lo}) × 1/${hi - lo} = <b>${f3(Fx)}</b> = Pr{s ≤ ${F(x)}}`;
    };
    [["xa", v => lo = v], ["xb", v => hi = v], ["xx", v => x = v]].forEach(([c, s]) => $("." + c, st).oninput = e => { s(+e.target.value); draw(); }); draw();
  };

  St["s-m3"] = (k, st) => {
    if (k === "bel") return simplex(st, { title: T("A belief of player 1 = a point in player 2's simplex", "Keyakinan pemain 1 = satu titik di simpleks pemain 2"), w: [1 / 3, 1 / 3, 1 / 3], cap: T("Same triangle as player 2's mixtures: beliefs and mixtures live in the same set.", "Segitiga yang sama dengan campuran pemain 2: keyakinan dan campuran ada di himpunan yang sama.") });
    const g = RPS();
    simplex(st, { title: T("Player 1's expected payoffs against a belief", "Payoff harapan pemain 1 terhadap suatu keyakinan"), w: [.5, .5, 0], cap: T("Point = player 2's mixture (= player 1's belief).", "Titik = campuran pemain 2 (= keyakinan pemain 1)."),
      extra: w => { const v = g.R.map((r, i) => w.reduce((s, x, j) => s + x * g.P[i][j][0], 0)), m = Math.max(...v);
        return g.R.map((r, i) => `v₁(${r}) = ${w.map((x, j) => `${f2(x)}×(${F(g.P[i][j][0])})`).join(" + ")} = <b style="color:${Math.abs(v[i] - m) < 1e-9 ? "var(--grn)" : "var(--fg)"}">${f2(v[i])}</b>`).join("<br>") + `<br>BR₁ = {${g.R.filter((_, i) => Math.abs(v[i] - m) < 1e-9).join(", ")}}`; } });
  };

  St["s-m4"] = (k, st) => {
    let s1 = .4;
    st.innerHTML = fig(T("Player 1 bids s₁ against a uniform bid on [0, 1]", "Pemain 1 menawar s₁ melawan tawaran seragam di [0, 1]"), `<div class="pl"></div><div class="pl2"></div>` + K.slider("sb", "s₁", 0, 1.5, .01, s1, "var(--p1)") + `<div class="readout o"></div>`,
      T("Top: player 2's density. Green = chance I win (s₂ < s₁), red = chance I lose.", "Atas: densitas pemain 2. Hijau = peluang saya menang (s₂ < s₁), merah = peluang saya kalah."), true);
    const draw = () => {
      const w = Math.min(s1, 1), win = w, lose = 1 - w, ev = s1 >= 1 ? 1 - s1 : win * (1 - s1) + lose * (-s1);
      $(".pl", st).innerHTML = PL({ x: [0, 1.5], y: [0, 1.4], w: 430, h: 150, xl: "s₂", yl: "f₂", tx: [0, w, 1, 1.5].map(x => +x.toFixed(2)), ty: [1], rect: [{ x0: 0, x1: w, y0: 0, y1: 1, c: "var(--grn)", op: .45 }, { x0: w, x1: 1, y0: 0, y1: 1, c: "var(--red)", op: .35 }], segs: [{ x1: 0, y1: 1, x2: 1, y2: 1, c: "var(--p2)", w: 3 }, { x1: 1, y1: 0, x2: 1.5, y2: 0, c: "var(--p2)", w: 3 }], vl: [{ x: s1, c: "var(--p1)", lab: "s₁" }] });
      $(".pl2", st).innerHTML = PL({ x: [0, 1.5], y: [-.6, .4], w: 430, h: 150, xl: "s₁", yl: "E[v₁]", tx: [0, 1, 1.5], ty: [-.5, 0], f: [{ fn: x => x < 1 ? 0 : 1 - x, c: "var(--p1)", w: 3 }], pts: [{ x: s1, y: ev, c: "var(--acc)" }] });
      $(".sbv", st).textContent = f2(s1);
      $(".o", st).innerHTML = s1 >= 1 ? `${T("win for sure", "pasti menang")}: 1 − ${f2(s1)} = <b>${f2(1 - s1)}</b> ${s1 > 1 ? T("(overpaying)", "(membayar terlalu mahal)") : ""}` :
        `${T("win", "menang")}: F₂(s₁) × (1 − s₁) = ${f2(win)} × ${f2(1 - s1)} = <span style="color:var(--grn)">+${f3(win * (1 - s1))}</span><br>${T("lose", "kalah")}: (1 − F₂(s₁)) × (−s₁) = ${f2(lose)} × (−${f2(s1)}) = <span style="color:var(--red)">−${f3(lose * s1)}</span><br>${T("total", "total")} = <b>${f3(ev)}</b>`;
    };
    $(".sb", st).oninput = e => { s1 = +e.target.value; draw(); }; draw();
  };

  /* ======================= 6.2 ======================= */
  St["s-q1"] = (k, st) => {
    let q = .7;
    st.innerHTML = fig(T("Why a mix is only optimal when you are indifferent", "Mengapa campuran hanya optimal jika kamu merasa sama saja") + " " + ME, `<div class="pl"></div>` + K.slider("qq", T("player 2's q = Pr(H)", "q pemain 2 = Pr(H)"), 0, 1, .01, q, "var(--p2)") + `<div class="readout o"></div>`,
      T("Line = player 1's expected payoff from mixing with probability p (Matching Pennies). It is flat only at q = ½.", "Garis = payoff harapan pemain 1 dari mencampur dengan peluang p (Matching Pennies). Hanya datar di q = ½."), true);
    const draw = () => { const vH = 2 * q - 1, vT = 1 - 2 * q, v = p => p * vH + (1 - p) * vT;
      $(".pl", st).innerHTML = PL({ x: [0, 1], y: [-1.1, 1.1], w: 420, h: 240, xl: T("p (player 1's mix)", "p (campuran pemain 1)"), yl: "v₁", tx: [0, .5, 1], ty: [-1, 0, 1], f: [{ fn: v, c: "var(--p1)", w: 3 }], pts: [{ x: 0, y: vT, c: "var(--p1)", lab: `T: ${f2(vT)}`, dx: 8 }, { x: 1, y: vH, c: "var(--p1)", lab: `H: ${f2(vH)}`, anc: "end", dx: -8 }] });
      $(".qqv", st).textContent = f2(q);
      $(".o", st).innerHTML = Math.abs(vH - vT) < 1e-9 ? T("Flat: every p gives the same payoff → mixing is a best response ✓", "Datar: setiap p memberi payoff sama → mencampur adalah respons terbaik ✓") : `${T("Tilted: the best p is", "Miring: p terbaik adalah")} <b>${vH > vT ? "1 (H)" : "0 (T)"}</b>. ${T("Any real mix wastes payoff.", "Campuran apa pun membuang payoff.")}`; };
    $(".qq", st).oninput = e => { q = +e.target.value; draw(); }; draw();
  };

  St["s-q2"] = (k, st) => {
    if (k === "pq" || k === "v1" || k === "br1") {
      let q = .3;
      st.innerHTML = fig(T("Figure 6.2: player 1's payoffs vs q", "Gambar 6.2: payoff pemain 1 vs q"), `<div class="pl"></div>` + K.slider("qa", "q", 0, 1, .01, q, "var(--p2)") + `<div class="readout o"></div>`, T("Thick = upper envelope: the best player 1 can do.", "Tebal = selubung atas: hasil terbaik pemain 1."), true);
      const draw = () => { const vH = 2 * q - 1, vT = 1 - 2 * q;
        $(".pl", st).innerHTML = PL({ x: [0, 1], y: [-1.1, 1.1], w: 420, h: 250, xl: "q", yl: "v₁", tx: [0, .5, 1], ty: [-1, 0, 1], f: [{ fn: x => Math.max(2 * x - 1, 1 - 2 * x), c: "var(--acc)", w: 8, op: .35 }, { fn: x => 2 * x - 1, c: "var(--p1)", lab: "v₁(H, q) = 2q − 1", lx: 1 }, { fn: x => 1 - 2 * x, c: "var(--red)", lab: "v₁(T, q) = 1 − 2q", lx: 1, ldy: 16 }], vl: [{ x: .5, c: "var(--mut)", lab: "½" }], pts: [{ x: q, y: vH, c: "var(--p1)" }, { x: q, y: vT, c: "var(--red)" }] });
        $(".qav", st).textContent = f2(q);
        $(".o", st).innerHTML = `H: 2(${f2(q)}) − 1 = ${f2(vH)} · T: 1 − 2(${f2(q)}) = ${f2(vT)} → BR₁ = ${vH > vT ? "<b>H</b> (p = 1)" : vH < vT ? "<b>T</b> (p = 0)" : T("<b>any p</b>", "<b>p apa saja</b>")}`; };
      $(".qa", st).oninput = e => { q = +e.target.value; draw(); }; draw();
    } else {
      const R = brSquare(MP(), {});
      st.innerHTML = fig(T("Figures 6.3: both best responses in Matching Pennies", "Gambar 6.3: kedua respons terbaik di Matching Pennies"), R.svg + `<div class="readout"><span class="k1">${T("solid", "utuh")} = BR₁(q)</span> · <span class="k2">${T("dashed", "putus-putus")} = BR₂(p)</span> · ${T("crossing", "titik potong")}: <b>(p, q) = (½, ½)</b></div>`, k === "soccer" ? T("Penalty kicks: kicker and goalie should each be unpredictable.", "Tendangan penalti: penendang dan kiper sebaiknya tak bisa ditebak.") : "", true);
    }
  };

  St["s-q3"] = (k, st) => {
    if (k === "plan" || k === "c1" || k === "c2") return K.devFig(st, T("Rock-paper-scissors", "Batu-gunting-kertas"), RPS(), k === "c1" ? [0, 1] : [0, 0]);
    const g = RPS();
    simplex(st, { title: T("Player i's mix → player j's payoffs", "Campuran pemain i → payoff pemain j"), w: [.5, .3, .2], center: 1, cap: T("Find the point where all three of j's payoffs are equal (green dot).", "Cari titik di mana ketiga payoff j sama (titik hijau)."),
      extra: w => { const v = g.C.map((c, j) => w.reduce((s, x, i) => s + x * g.P[i][j][1], 0)), eq = Math.max(...v) - Math.min(...v) < 1e-6;
        return g.C.map((c, j) => `v<sub>j</sub>(${c}) = <b>${f2(v[j])}</b>`).join(" · ") + (eq ? ` → <b style="color:var(--grn)">${T("all equal: j is willing to mix ✓", "semua sama: j mau mengacak ✓")}</b>` : ""); } });
  };

  St["s-q4"] = (k, st) => {
    if (k === "pure") return K.devFig(st, T("Game of §6.2.3", "Permainan §6.2.3"), MD(), [0, 1]);
    const g = MD();
    st.innerHTML = fig(T("Figure 6.4 with an editor", "Gambar 6.4 dengan editor") + (k === "three" ? " " + ME : ""), `<div class="h"></div>` + (k === "three" ? K.slider("ea", T("player 1's payoff at (D, C)", "payoff pemain 1 di (D, C)"), 1, 9, 1, 4, "var(--p1)") + K.slider("eb", T("player 2's payoff at (M, R)", "payoff pemain 2 di (M, R)"), 4, 9, 1, 5, "var(--p2)") : "") + `<div class="pl"></div><div class="readout o"></div>`, "", true);
    const draw = () => {
      $(".h", st).innerHTML = ""; const bm = K.BM($(".h", st), g); bm.lines(); bm.mark(0, 1, "ok"); bm.mark(1, 0, "ok");
      const R = brSquare(g); $(".pl", st).innerHTML = R.svg;
      $(".o", st).innerHTML = `q* = ${FR(R.s.q)} ${T("(from player 1's payoffs)", "(dari payoff pemain 1)")} · p* = ${FR(R.s.p)} ${T("(from player 2's payoffs)", "(dari payoff pemain 2)")}<br>${T("Equilibria (green)", "Ekuilibrium (hijau)")}: ${R.eq.map(([q, p]) => `(p, q) = (${FR(p)}, ${FR(q)})`).join(" · ")}`;
      if ($(".eav", st)) { $(".eav", st).textContent = g.P[1][0][0]; $(".ebv", st).textContent = g.P[0][1][1]; }
    };
    if (k === "three") { $(".ea", st).oninput = e => { g.P[1][0][0] = +e.target.value; draw(); }; $(".eb", st).oninput = e => { g.P[0][1][1] = +e.target.value; draw(); }; }
    draw();
  };

  /* ======================= 6.3 ======================= */
  St["s-r1"] = (k, st) => {
    const g = G63();
    if (k === "def" || k === "none") { const bm = K.mxFig(st, T("Game of §6.3", "Permainan §6.3"), g); K.say(bm, T("Try comparing any two pure strategies: each wins somewhere. Pure IESDS removes nothing.", "Coba bandingkan dua strategi murni mana pun: masing-masing menang di suatu tempat. IESDS murni tak membuang apa pun.")); return; }
    if (k === "fact") { st.innerHTML = fig(T("Two ways to remove a strategy", "Dua cara membuang strategi"), K.cards([T("<b>IESDS</b>: something (maybe a mix) beats it everywhere", "<b>IESDS</b>: sesuatu (mungkin campuran) mengalahkannya di mana-mana"), T("<b>Rationalizability</b>: no belief makes it best", "<b>Rasionalisasi</b>: tak ada keyakinan yang membuatnya terbaik"), T("dominated ⇒ never best (always)", "terdominasi ⇒ tak pernah terbaik (selalu)"), T("never best ⇒ dominated (2 players, Prop. 6.2)", "tak pernah terbaik ⇒ terdominasi (2 pemain, Prop. 6.2)")], "all"), "", true); return; }
    const step2 = k === "u";
    let a = .5;
    st.innerHTML = fig(step2 ? T("Step 2: mix M and D against U", "Langkah 2: campur M dan D melawan U") : T("Step 1: mix C and R against L", "Langkah 1: campur C dan R melawan L"), `<div class="h"></div>` + K.slider("al", step2 ? T("weight on M", "bobot pada M") : T("weight on C", "bobot pada C"), 0, 1, .01, a, step2 ? "var(--p1)" : "var(--p2)") + `<div class="readout o"></div>`, T("Find all weights that work: the mix must win in every line.", "Cari semua bobot yang berhasil: campuran harus menang di setiap baris/kolom."), true);
    const bm = K.BM($(".h", st), g); if (step2) bm.goneCol(0);
    const draw = () => {
      $(".alv", st).textContent = f2(a); let rows, ok;
      if (!step2) { rows = g.R.map((r, i) => [r, a * g.P[i][1][1] + (1 - a) * g.P[i][2][1], g.P[i][0][1]]); }
      else { rows = [1, 2].map(j => [g.C[j], a * g.P[1][j][0] + (1 - a) * g.P[2][j][0], g.P[0][j][0]]); }
      ok = rows.every(r => r[1] > r[2] + 1e-9);
      $(".o", st).innerHTML = `<table class="cmp"><tr><th>${step2 ? T("vs column", "vs kolom") : T("vs row", "vs baris")}</th><th>${T("mix", "campuran")}</th><th>${step2 ? "U" : "L"}</th><th></th></tr>` + rows.map(r => `<tr><td>${r[0]}</td><td>${f2(r[1])}</td><td>${F(r[2])}</td><td class="${r[1] > r[2] + 1e-9 ? "y" : "n"}">${r[1] > r[2] + 1e-9 ? "✓" : "✗"}</td></tr>`).join("") + `</table>` +
        `<b style="color:${ok ? "var(--grn)" : "var(--red)"}">${ok ? T(`this mix strictly dominates ${step2 ? "U" : "L"} → remove it`, `campuran ini mendominasi ketat ${step2 ? "U" : "L"} → buang`) : T("not dominating with this weight", "tidak mendominasi dengan bobot ini")}</b>` +
        `<br><small class="mut">${step2 ? T("works for weights on M in (1/3, 3/4)", "berhasil untuk bobot M di (1/3, 3/4)") : T("works for weights on C in (1/4, 3/5)", "berhasil untuk bobot C di (1/4, 3/5)")}</small>`;
    };
    $(".al", st).oninput = e => { a = +e.target.value; draw(); }; draw();
  };

  /* ======================= 6.4 ======================= */
  St["s-x1"] = (k, st) => {
    let f0 = .8, f1 = .2, bend = 0, jump = k === "jump";
    st.innerHTML = fig(T("Figure 6.5: look for f(x) = x", "Gambar 6.5: cari f(x) = x"), `<div class="pl"></div>` + K.slider("a0", "f(0)", 0, 1, .01, f0) + K.slider("a1", "f(1)", 0, 1, .01, f1) + K.slider("bd", T("wiggle", "lekukan"), -1, 1, .05, bend) + `<div class="ctrl"><label><input type="checkbox" class="jp" ${jump ? "checked" : ""}> ${T("make it jump at x = 0.5", "buat melompat di x = 0,5")}</label></div><div class="readout o"></div>`, T("Green dots = fixed points (where the curve meets the dashed 45° line).", "Titik hijau = titik tetap (di mana kurva bertemu garis 45° putus-putus)."), true);
    const draw = () => {
      const cl = y => Math.max(0, Math.min(1, y));
      const fc = x => cl(f0 + (f1 - f0) * x + bend * Math.sin(Math.PI * x) * .45);
      const fn = jump ? (x => x < .5 ? .85 - .4 * x : .35 - .3 * (x - .5)) : fc;
      const fx = []; for (let i = 0; i <= 2000; i++) { const x = i / 2000, d = fn(x) - x, x2 = (i + 1) / 2000, d2 = fn(x2) - x2; if (Math.abs(d) < 1e-4 || (i < 2000 && d * d2 < 0 && Math.abs(d - d2) < .05)) { if (!fx.length || x - fx[fx.length - 1] > .02) fx.push(x); } }
      $(".pl", st).innerHTML = PL({ x: [0, 1], y: [0, 1], w: 360, h: 320, xl: "x", yl: "f(x)", tx: [0, .5, 1], ty: [0, .5, 1], f: [{ fn: x => x, c: "var(--mut)", dash: "5 4", w: 1.5 }].concat(jump ? [{ fn, a: 0, b: .499, c: "var(--p1)", w: 3 }, { fn, a: .501, b: 1, c: "var(--p1)", w: 3 }] : [{ fn, c: "var(--p1)", w: 3 }]), pts: fx.map(x => ({ x, y: x, c: "var(--grn)", r: 7, lab: `x* ≈ ${f2(x)}` })) });
      ["a0", "a1", "bd"].forEach((c, i) => $("." + c + "v", st).textContent = f2([f0, f1, bend][i]));
      $(".o", st).innerHTML = fx.length ? `${T("fixed point(s)", "titik tetap")}: ${fx.map(f2).join(", ")}` + (jump ? "" : ` ✓ ${T("(continuous → always at least one)", "(kontinu → selalu paling tidak satu)")}`) : `<b style="color:var(--red)">${T("no fixed point: the jump skipped over the 45° line", "tidak ada titik tetap: lompatannya melewati garis 45°")}</b>`;
    };
    [["a0", v => f0 = v], ["a1", v => f1 = v], ["bd", v => bend = v]].forEach(([c, s]) => $("." + c, st).oninput = e => { s(+e.target.value); draw(); });
    $(".jp", st).onchange = e => { jump = e.target.checked; if (jump) { f0 = .8; f1 = .2; bend = 0; ["a0", "a1", "bd"].forEach((c, i) => $("." + c, st).value = [f0, f1, bend][i]); } draw(); }; draw();
  };

  St["s-x2"] = (k, st) => {
    const g = MD(); let sel = k === "fix" || k === "fact" ? [3 / 7, 1 / 6] : [.2, .7];
    st.innerHTML = fig(T("Figure 6.6: where does BR send a point?", "Gambar 6.6: ke mana BR mengirim sebuah titik?"), `<div class="pl" style="cursor:crosshair"></div><div class="ctrl">${[[0, 1], [1, 0], [3 / 7, 1 / 6], [.2, .7], [.8, .4]].map(([q, p]) => `<button data-q="${q}" data-p="${p}">(${FR(q)}, ${FR(p)})</button>`).join("")}</div><div class="readout o"></div>`, T("Click anywhere in the square. Orange point = (q, p); green = its image BR(q, p).", "Klik di mana saja di persegi. Titik oranye = (q, p); hijau = bayangannya BR(q, p)."), true);
    const draw = () => {
      const s = solve22(g), [q, p] = sel, b2 = s.BR2(p), b1 = s.BR1(q);
      const R = brSquare(g, { extra: (X, Y) => {
        const qs = b2 === null ? [0, 1] : [b2, b2], ps = b1 === null ? [0, 1] : [b1, b1];
        const img = `<rect x="${X(qs[0]) - 4}" y="${Y(ps[1]) - 4}" width="${X(qs[1]) - X(qs[0]) + 8}" height="${Y(ps[0]) - Y(ps[1]) + 8}" rx="6" style="fill:var(--ok);stroke:var(--grn);stroke-width:2.5;opacity:.85"/>`;
        return img + (b1 !== null && b2 !== null ? K.arr(X(q), Y(p), X(b2), Y(b1), "var(--grn)", { w: 2.5 }) : "") + `<circle cx="${X(q)}" cy="${Y(p)}" r="7" style="fill:var(--acc);stroke:var(--bg);stroke-width:2"/>`; } });
      $(".pl", st).innerHTML = R.svg;
      const fixed = (b2 === null || Math.abs(b2 - q) < 1e-9) && (b1 === null || Math.abs(b1 - p) < 1e-9);
      $(".o", st).innerHTML = `BR(${FR(q)}, ${FR(p)}) = (BR₂(${FR(p)}), BR₁(${FR(q)})) = (${b2 === null ? "[0, 1]" : b2}, ${b1 === null ? "[0, 1]" : b1})` + (fixed ? ` → <b style="color:var(--grn)">${T("contains the point itself: fixed point = Nash equilibrium", "memuat titik itu sendiri: titik tetap = ekuilibrium Nash")}</b>` : ` → ${T("moved away: not an equilibrium", "berpindah: bukan ekuilibrium")}`);
      const svg = $("svg", $(".pl", st));
      svg.onclick = ev => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, px = (ev.clientX - r.left) / r.width * vb.width, py = (ev.clientY - r.top) / r.height * vb.height;
        const qq = (px - 40) / 250, pp = (330 - 40 - py) / 250; if (qq < 0 || qq > 1 || pp < 0 || pp > 1) return; sel = [+qq.toFixed(2), +pp.toFixed(2)]; draw(); };
    };
    $$("[data-q]", st).forEach(b => b.onclick = () => { sel = [+b.dataset.q, +b.dataset.p]; draw(); }); draw();
  };

  St["s-x3"] = (k, st) => {
    if (k === "convex" || k === "thm") {
      st.innerHTML = fig(T("Convex or not?", "Cembung atau tidak?"), K.svg(460, 200,
        `<ellipse cx="110" cy="95" rx="80" ry="55" style="fill:var(--ok);stroke:var(--grn);stroke-width:2"/>` + `<line x1="60" y1="80" x2="160" y2="115" style="stroke:var(--fg);stroke-width:2"/><circle cx="60" cy="80" r="4" style="fill:var(--fg)"/><circle cx="160" cy="115" r="4" style="fill:var(--fg)"/>` + K.txt(110, 180, T("convex ✓", "cembung ✓"), "var(--grn)", { b: 1 }) +
        `<path d="M260,40 L440,40 L440,150 L390,150 L390,80 L310,80 L310,150 L260,150 Z" style="fill:var(--hl);stroke:var(--red);stroke-width:2"/>` + `<line x1="285" y1="125" x2="415" y2="125" style="stroke:var(--red);stroke-width:2;stroke-dasharray:5 4"/><circle cx="285" cy="125" r="4" style="fill:var(--fg)"/><circle cx="415" cy="125" r="4" style="fill:var(--fg)"/>` + K.txt(350, 180, T("not convex: the segment leaves the set", "tidak cembung: ruas keluar dari himpunan"), "var(--red)", { b: 1 })),
        T("Kakutani needs X convex, and each C(x) convex (an interval, not two separate pieces).", "Kakutani butuh X cembung, dan tiap C(x) cembung (sebuah interval, bukan dua potongan terpisah)."), true);
    } else if (k === "closed") {
      st.innerHTML = fig(T("(0, 1] is not closed", "(0, 1] tidak tertutup"), PL({ x: [-.1, 1.1], y: [0, 1], w: 430, h: 120, tx: [0, .25, .5, 1], ty: [], segs: [{ x1: 0, y1: .5, x2: 1, y2: .5, c: "var(--p1)", w: 4 }], pts: [{ x: 0, y: .5, c: "var(--card2)", r: 7, lab: T("0 missing", "0 tidak ada"), dy: -14, anc: "middle", dx: 0 }, { x: 1, y: .5, c: "var(--p1)", r: 7 }].concat([1, 1 / 2, 1 / 3, 1 / 4, 1 / 5, 1 / 6, 1 / 8, 1 / 12].map(v => ({ x: v, y: .5, c: "var(--acc)", r: 4 }))) }), T("1, ½, ⅓, ¼, … all lie in (0, 1] but approach 0, which is not in it.", "1, ½, ⅓, ¼, … semua di (0, 1] tapi mendekati 0, yang tidak termasuk."), true);
    } else if (k === "graph") {
      const band = (dash, t) => fig(t, PL({ x: [0, 1], y: [0, 1], w: 260, h: 220, xl: "x", yl: "C(x)", tx: [0, 1], ty: [.25, .75], rect: [{ x0: 0, x1: 1, y0: .25, y1: .75, c: "var(--teal)", op: .3 }], segs: [{ x1: 0, y1: .25, x2: 1, y2: .25, c: "var(--teal)", w: 3, dash }, { x1: 0, y1: .75, x2: 1, y2: .75, c: "var(--teal)", w: 3, dash }] }), "");
      st.innerHTML = K.duo(band(null, T("[¼, ¾]: closed graph ✓ (Fig. 6.7)", "[¼, ¾]: grafik tertutup ✓ (Gbr. 6.7)")), band("6 5", T("(¼, ¾): not closed ✗", "(¼, ¾): tidak tertutup ✗")));
    } else {
      const y = t => `<td class="y">${t}</td>`;
      st.innerHTML = fig(T("Kakutani's checklist for any 2×2 game", "Daftar periksa Kakutani untuk permainan 2×2"), `<table class="cmp"><tr><th>${T("condition", "syarat")}</th><th>${T("why it holds", "mengapa terpenuhi")}</th><th></th></tr>
        <tr><td>1 · X = [0,1]²</td><td>${T("a filled square", "persegi penuh")}</td>${y("✓")}</tr><tr><td>2 · BR ${T("non-empty", "tidak kosong")}</td><td>${T("continuous payoff on a compact set has a max", "payoff kontinu di himpunan kompak punya maksimum")}</td>${y("✓")}</tr>
        <tr><td>3 · BR ${T("convex", "cembung")}</td><td>${T("Prop. 6.1: indifferent → any mix is fine", "Prop. 6.1: sama saja → campuran apa pun boleh")}</td>${y("✓")}</tr><tr><td>4 · ${T("closed graph", "grafik tertutup")}</td><td>${T("payoffs are linear, limits keep ≥", "payoff linear, limit menjaga ≥")}</td>${y("✓")}</tr></table>`, T("All four hold → a fixed point exists → a Nash equilibrium exists.", "Keempatnya terpenuhi → titik tetap ada → ekuilibrium Nash ada."), true);
    }
  };

  /* ======================= Wrap-up ======================= */
  St["s-sum"] = (k, st) => {
    st.innerHTML = fig(T("The indifference recipe (2×2)", "Resep sama-saja (2×2)"), K.cards([
      T("① Let p = Pr(row 1), q = Pr(column 1).", "① Misalkan p = Pr(baris 1), q = Pr(kolom 1)."),
      T("② Player 1's payoff from each row, as a function of q. Set equal → q*.", "② Payoff pemain 1 dari tiap baris, sebagai fungsi q. Samakan → q*."),
      T("③ Player 2's payoff from each column, as a function of p. Set equal → p*.", "③ Payoff pemain 2 dari tiap kolom, sebagai fungsi p. Samakan → p*."),
      T("④ Check 0 &lt; p*, q* &lt; 1. Also list the pure equilibria.", "④ Cek 0 &lt; p*, q* &lt; 1. Juga daftar ekuilibrium murni.")], k === "5" ? "all" : [], 1), "", true);
  };

  St["s-ex"] = (k, st) => {
    const g = BOS(), R = brSquare(g);
    const bm = K.mxFig(st, T("Exercise 6.1: Battle of the Sexes", "Latihan 6.1: Battle of the Sexes"), g);
    st.insertAdjacentHTML("beforeend", fig(T("Best responses: p = Pr(Alex → O), q = Pr(Chris → O)", "Respons terbaik: p = Pr(Alex → O), q = Pr(Chris → O)"), R.svg + `<div class="readout">${T("Three crossings", "Tiga titik potong")}: ${R.eq.map(([q, p]) => `(p, q) = (${FR(p)}, ${FR(q)})`).join(" · ")}</div>`, ""));
    bm.lines(); bm.mark(0, 0, "ok"); bm.mark(1, 1, "ok");
  };

  Deck.init();
})();
