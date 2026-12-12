/* Math primer (Indonesian) — stage figures. Reuses ../Tadelis/lib/deck.js + kit.js */
(function () {
  const { $ } = Deck, St = Deck.stage, K = Kit, fig = K.fig, PL = K.plot, f2 = K.f2, f3 = K.f3;
  const N = x => f2(x).replace("−", "−");
  /* small helper: build a figure with a plot holder, sliders and a readout */
  const mk = (st, title, sliders, cap) => { st.innerHTML = fig(title, `<div class="pl"></div>` + sliders.join("") + `<div class="readout o"></div>`, cap, true); };
  const bind = (st, cl, fn) => { const el = $("." + cl, st); el.oninput = e => fn(+e.target.value); };
  const out = (st, html) => { const o = $(".o", st); o.innerHTML = html; K.tex(o); };

  /* §1 number line: multiplying by −1 reverses order */
  St.p1 = (k, st) => {
    let a = 3, b = 2;
    mk(st, "Garis bilangan: dikali −1 membalik urutan", [K.slider("sa", "a", -5, 5, 1, a, "var(--p1)"), K.slider("sb", "b", -5, 5, 1, b, "var(--p2)")], "Titik terang = a dan b; titik pudar = −a dan −b (cermin terhadap 0).");
    const draw = () => {
      const rel = (x, y) => x > y ? "&gt;" : x < y ? "&lt;" : "=";
      $(".pl", st).innerHTML = PL({ x: [-6, 6], y: [-1, 1], w: 440, h: 150, tx: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], ty: [],
        pts: [{ x: a, y: .35, c: "var(--p1)", lab: "a", dx: -4, dy: -10 }, { x: b, y: .35, c: "var(--p2)", lab: "b", dx: -4, dy: -10 }, { x: -a, y: -.35, c: "var(--p1)", lab: "−a", dx: -8, dy: 22, r: 4 }, { x: -b, y: -.35, c: "var(--p2)", lab: "−b", dx: -8, dy: 22, r: 4 }] });
      $(".sav", st).textContent = a; $(".sbv", st).textContent = b;
      out(st, `a ${rel(a, b)} b &nbsp;⇒&nbsp; −a ${rel(-a, -b)} −b` + (a !== b ? " &nbsp;(tanda berbalik)" : ""));
    };
    bind(st, "sa", v => { a = v; draw(); }); bind(st, "sb", v => { b = v; draw(); }); draw();
  };

  /* §2 straight line y = m x + c */
  St.p2 = (k, st) => {
    let m = k === "ex2" || k === "use" || k === "try" ? -.5 : -1, c = k === "ex2" || k === "use" || k === "try" ? 45 : 100;
    mk(st, "Garis lurus y = m·x + c", [K.slider("sm", "kemiringan m", -2, 2, .1, m, "var(--p1)"), K.slider("sc", "titik potong c", -20, 110, 1, c, "var(--p2)")], "Segitiga kecil: maju 10, naik 10·m.");
    const draw = () => {
      const f = x => m * x + c, x0 = 20;
      $(".pl", st).innerHTML = PL({ x: [0, 100], y: [-20, 110], w: 440, h: 270, tx: [0, 20, 40, 60, 80, 100], ty: [0, 50, 100], xl: "x", yl: "y",
        f: [{ fn: f, c: "var(--p1)", w: 3 }], pts: [{ x: 0, y: Math.max(-20, Math.min(110, c)), c: "var(--p2)", lab: `c = ${N(c)}` }],
        segs: [{ x1: x0, y1: f(x0), x2: x0 + 10, y2: f(x0), c: "var(--acc)", w: 2 }, { x1: x0 + 10, y1: f(x0), x2: x0 + 10, y2: f(x0 + 10), c: "var(--acc)", w: 2 }] });
      $(".smv", st).textContent = N(m); $(".scv", st).textContent = N(c);
      out(st, `\\(y=${N(m)}x+${N(c)}\\) · ${m < 0 ? "turun" : m > 0 ? "naik" : "datar"}; tiap x +1 → y ${m >= 0 ? "+" : ""}${N(m)}`);
    };
    bind(st, "sm", v => { m = v; draw(); }); bind(st, "sc", v => { c = v; draw(); }); draw();
  };

  /* §3 derivative: secant → tangent on v(q) = 90q − q² */
  St.p3 = (k, st) => {
    let q = 30, h = 20; const v = x => 90 * x - x * x, d = x => 90 - 2 * x, clip = y => y < 0 || y > 2200 ? NaN : y;
    mk(st, "Garis potong → garis singgung pada v(q) = 90q − q²", [K.slider("sq", "titik q", 0, 90, 1, q, "var(--p1)"), K.slider("sh", "jarak h", .5, 30, .5, h, "var(--red)")], "Merah: garis potong lewat q dan q+h. Oranye: garis singgung, kemiringan v′(q) = 90 − 2q.");
    const draw = () => {
      const sec = (v(q + h) - v(q)) / h;
      $(".pl", st).innerHTML = PL({ x: [0, 95], y: [0, 2200], w: 440, h: 270, tx: [0, 30, 45, 60, 90], ty: [0, 1000, 2000], xl: "q", yl: "v", ml: 50,
        f: [{ fn: v, c: "var(--p1)", w: 3 }, { fn: x => clip(v(q) + d(q) * (x - q)), c: "var(--acc)", w: 2 }, { fn: x => clip(v(q) + sec * (x - q)), c: "var(--red)", w: 2, dash: "6 4" }],
        pts: [{ x: q, y: v(q), c: "var(--acc)" }, { x: Math.min(95, q + h), y: v(q + h), c: "var(--red)", r: 4 }] });
      $(".sqv", st).textContent = q; $(".shv", st).textContent = N(h);
      out(st, `potong: \\(\\frac{v(q+h)-v(q)}{h}=${N(sec)}\\) &nbsp; singgung: \\(v'(${q})=90-2\\cdot${q}=${N(d(q))}\\)<br>selisihnya tepat \\(h=${N(h)}\\) → hilang saat \\(h\\to0\\). ${d(q) > 0 ? "Naik." : d(q) < 0 ? "Turun." : "<b>Puncak.</b>"}`);
    };
    bind(st, "sq", x => { q = x; draw(); }); bind(st, "sh", x => { h = x; draw(); }); draw();
  };

  /* §4 partial derivative: hill in q1 for a frozen q2 */
  St.p4 = (k, st) => {
    let q2 = 30; const v = (a, b) => 90 * a - a * a - a * b;
    mk(st, "Bekukan q₂, cari puncak di q₁", [K.slider("s2", "q₂ (dibekukan)", 0, 90, 1, q2, "var(--p2)")], "Untuk setiap q₂ yang dibekukan, kurva v₁(q₁) adalah bukit; puncaknya di q₁ = (90 − q₂)/2.");
    const draw = () => {
      const br = (90 - q2) / 2;
      $(".pl", st).innerHTML = PL({ x: [0, 90], y: [0, 2100], w: 440, h: 270, tx: [0, 30, 45, 60, 90], ty: [0, 1000, 2000], xl: "q₁", yl: "v₁", ml: 50,
        f: [{ fn: a => { const y = v(a, q2); return y < 0 ? NaN : y; }, c: "var(--p1)", w: 3 }], hl: [{ y: v(br, q2), c: "var(--acc)" }],
        pts: [{ x: br, y: v(br, q2), c: "var(--acc)", lab: `puncak q₁ = ${N(br)}` }] });
      $(".s2v", st).textContent = q2;
      out(st, `FOC: \\(90-2q_1-${q2}=0\\Rightarrow q_1=${N(br)}\\) &nbsp; SOC: \\(-2&lt;0\\) ✓`);
    };
    bind(st, "s2", x => { q2 = x; draw(); }); draw();
  };

  /* §5 chain rule: slope of ln(K − k1 − k2) */
  St.p5 = (k, st) => {
    let k1 = 3, k2 = 4; const K0 = 12;
    mk(st, "Aturan rantai: kemiringan ln(12 − k₁ − k₂)", [K.slider("s1", "k₁", 0, 7.5, .1, k1, "var(--p1)"), K.slider("s2", "k₂ (tetap)", 0, 8, .5, k2, "var(--p2)")], "Kurva turun makin curam saat udara bersih (12 − k₁ − k₂) hampir habis.");
    const draw = () => {
      const rest = K0 - k1 - k2, g = x => { const r = K0 - x - k2; return r > 0 ? Math.log(r) : NaN; }, sl = -1 / rest;
      $(".pl", st).innerHTML = PL({ x: [0, 12], y: [-3, 3], w: 440, h: 260, tx: [0, 2, 4, 6, 8, 10, 12], ty: [-2, 0, 2], xl: "k₁", yl: "ln(sisa)",
        f: [{ fn: g, c: "var(--p1)", w: 3 }].concat(rest > 0 ? [{ fn: x => g(k1) + sl * (x - k1), c: "var(--acc)", w: 2, a: Math.max(0, k1 - 2), b: Math.min(12, k1 + 2) }] : []),
        pts: rest > 0 ? [{ x: k1, y: g(k1), c: "var(--acc)" }] : [] });
      $(".s1v", st).textContent = N(k1); $(".s2v", st).textContent = N(k2);
      out(st, rest > 0 ? `\\(\\frac{1}{${N(rest)}}\\cdot(-1)=${f3(sl)}\\)` : "sisa ≤ 0: ln tidak terdefinisi");
    };
    bind(st, "s1", x => { k1 = x; draw(); }); bind(st, "s2", x => { k2 = x; draw(); }); draw();
  };

  /* §6 two best-response lines cross */
  St.p6 = (k, st) => {
    let a = 90;
    mk(st, "Dua garis, satu titik potong", [K.slider("sa", "a (90 di buku)", 30, 120, 1, a, "var(--acc)")], "Biru: q₁ = (a − q₂)/2. Oranye putus-putus: q₂ = (a − q₁)/2. Titik potong = solusi kedua persamaan.");
    const draw = () => {
      const s = a / 3;
      $(".pl", st).innerHTML = PL({ x: [0, 125], y: [0, 125], w: 380, h: 340, tx: [0, 30, 60, 90, 120], ty: [30, 60, 90, 120], xl: "q₁", yl: "q₂",
        segs: [{ x1: a / 2, y1: 0, x2: 0, y2: a, c: "var(--p1)", w: 3 }, { x1: 0, y1: a / 2, x2: a, y2: 0, c: "var(--p2)", w: 3, dash: "8 5" }],
        pts: [{ x: s, y: s, c: "var(--grn)", lab: `(${N(s)}, ${N(s)})`, r: 7 }] });
      $(".sav", st).textContent = a;
      out(st, `\\(q=\\frac{${a}-q}{2}\\Rightarrow 3q=${a}\\Rightarrow q=${N(s)}\\)`);
    };
    bind(st, "sa", x => { a = x; draw(); }); draw();
  };

  /* §7 sequence of bounds converging to 30 */
  St.p7 = (k, st) => {
    if (k === "ex2") {
      let n = 5;
      mk(st, "n/(n+1) → 1", [K.slider("sn", "n terbesar", 1, 60, 1, n, "var(--p1)")], "Titik makin dekat ke garis 1, tapi tidak pernah menyentuhnya.");
      const draw = () => { const pts = []; for (let i = 1; i <= n; i++) pts.push({ x: i, y: i / (i + 1), c: "var(--p1)", r: 3.5 });
        $(".pl", st).innerHTML = PL({ x: [0, 61], y: [0, 1.1], w: 440, h: 240, tx: [0, 10, 20, 30, 40, 50, 60], ty: [0, .5, 1], xl: "n", hl: [{ y: 1, c: "var(--grn)", lab: "limit 1" }], pts });
        $(".snv", st).textContent = n; out(st, `\\(\\frac{${n}}{${n + 1}}=${f3(n / (n + 1))}\\), jarak ke 1: \\(\\frac1{${n + 1}}=${f3(1 / (n + 1))}\\)`); };
      bind(st, "sn", x => { n = x; draw(); }); draw(); return;
    }
    let r = 3;
    mk(st, "Batas bawah dan atas Cournot (Tadelis Gbr. 4.2)", [K.slider("sr", "putaran", 0, 8, 1, r, "var(--acc)")], "Biru = batas bawah, oranye = batas atas. Keduanya menuju 30.");
    const draw = () => {
      let lo = 0, hi = 45; const L = [lo], H = [hi];
      for (let i = 1; i <= 8; i++) { const nl = (90 - hi) / 2, nh = (90 - lo) / 2; lo = nl; hi = nh; L.push(lo); H.push(hi); }
      const pts = []; for (let i = 0; i <= r; i++) { pts.push({ x: i, y: L[i], c: "var(--p1)", r: 4.5 }); pts.push({ x: i, y: H[i], c: "var(--p2)", r: 4.5 }); }
      $(".pl", st).innerHTML = PL({ x: [-.3, 8.5], y: [0, 50], w: 440, h: 260, tx: [0, 1, 2, 3, 4, 5, 6, 7, 8], ty: [0, 15, 30, 45], xl: "putaran k", hl: [{ y: 30, c: "var(--grn)", lab: "30" }], pts });
      $(".srv", st).textContent = r;
      out(st, `putaran ${r}: \\([${f3(L[r])},\\ ${f3(H[r])}]\\), lebar ${f3(H[r] - L[r])}`);
    };
    bind(st, "sr", x => { r = x; draw(); }); draw();
  };

  /* §8 ln graph, slope 1/x, comparison with log10 */
  St.p8 = (k, st) => {
    let x = k === "ex1" || k === "slip" ? 1.125 : 2;
    mk(st, "Grafik ln x (biru) dan log₁₀ x (ungu putus-putus)", [K.slider("sx", "x", .1, 8, .005, x, "var(--p1)")], "Garis oranye: garis singgung ln, kemiringannya 1/x. Coba x = 1,125 = 9/8.");
    const draw = () => {
      $(".pl", st).innerHTML = PL({ x: [0, 8], y: [-2.5, 2.5], w: 440, h: 270, tx: [1, 2, 3, 4, 5, 6, 7, 8], ty: [-2, -1, 0, 1, 2], xl: "x",
        f: [{ fn: t => t > 0 ? Math.log(t) : NaN, c: "var(--p1)", w: 3, lab: "ln x", lx: 7.6 }, { fn: t => t > 0 ? Math.log10(t) : NaN, c: "var(--pur)", w: 2, dash: "6 4", lab: "log₁₀ x", lx: 7.6, ldy: 16 },
          { fn: t => Math.log(x) + (t - x) / x, c: "var(--acc)", w: 2, a: Math.max(.05, x - 1.5), b: Math.min(8, x + 1.5) }],
        pts: [{ x: 1, y: 0, c: "var(--grn)", lab: "ln 1 = 0", dy: 18 }, { x, y: Math.log(x), c: "var(--acc)" }] });
      $(".sxv", st).textContent = f3(x);
      out(st, `\\(\\ln ${f3(x)}=${f3(Math.log(x))}\\), \\(\\log_{10} ${f3(x)}=${f3(Math.log10(x))}\\), kemiringan \\(1/x=${f3(1 / x)}\\)`);
    };
    bind(st, "sx", v => { x = v; draw(); }); draw();
  };

  /* §9 weighted average of 4 and 3 (Tadelis 6.3 example) */
  St.p9 = (k, st) => {
    let w = .5; const a = 4, b = 3;
    mk(st, "Rata-rata berbobot dari 4 (C) dan 3 (R)", [K.slider("sw", "bobot pada C", 0, 1, .01, w, "var(--p1)")], "Hasilnya selalu di antara 3 dan 4: rata-rata berbobot tidak bisa keluar dari rentang nilainya.");
    const draw = () => {
      const m = w * a + (1 - w) * b;
      $(".pl", st).innerHTML = PL({ x: [0, 3], y: [0, 4.6], w: 400, h: 230, tx: [], ty: [0, 1, 2, 3, 4],
        bars: [{ x0: .2, x1: .8, y: a, c: "var(--p1)", op: .3 + .6 * w, lab: `C = 4 (×${f2(w)})` }, { x0: 1.2, x1: 1.8, y: b, c: "var(--p2)", op: .3 + .6 * (1 - w), lab: `R = 3 (×${f2(1 - w)})` }, { x0: 2.2, x1: 2.8, y: m, c: "var(--grn)", lab: `rata-rata ${f2(m)}` }] });
      $(".swv", st).textContent = f2(w);
      out(st, `\\(${f2(w)}\\cdot4+${f2(1 - w)}\\cdot3=${f3(m)}\\)`);
    };
    bind(st, "sw", v => { w = v; draw(); }); draw();
  };

  /* §10 simulation: running average → expected value 2q − 1 */
  St.p10 = (k, st) => {
    let q = .7, seed = 1;
    st.innerHTML = fig("Simulasi: main H 400 kali melawan lawan yang main H dengan peluang q", `<div class="pl"></div>` + K.slider("sq", "q", 0, 1, .05, q, "var(--p2)") + `<div class="ctrl"><button class="re">acak ulang</button></div><div class="readout o"></div>`, "Garis biru = rata-rata payoff sejauh ini. Hijau = nilai harapan 2q − 1. Makin banyak percobaan, makin dekat.", true);
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const draw = () => {
      let s = 0; const avg = [];
      for (let i = 1; i <= 400; i++) { s += rnd() < q ? 1 : -1; avg.push(s / i); }
      $(".pl", st).innerHTML = PL({ x: [1, 400], y: [-1.1, 1.1], w: 440, h: 250, tx: [1, 100, 200, 300, 400], ty: [-1, 0, 1], xl: "percobaan", yl: "rata-rata",
        f: [{ fn: t => avg[Math.max(0, Math.min(399, Math.round(t) - 1))], c: "var(--p1)", w: 2 }], hl: [{ y: 2 * q - 1, c: "var(--grn)", lab: `E = ${f2(2 * q - 1)}` }] });
      $(".sqv", st).textContent = f2(q);
      out(st, `setelah 400: rata-rata ${f3(avg[399])} · nilai harapan \\(${f2(q)}\\cdot1+${f2(1 - q)}\\cdot(-1)=${f2(2 * q - 1)}\\)`);
    };
    bind(st, "sq", v => { q = v; draw(); }); $(".re", st).onclick = () => { seed = (seed * 7 + 13) % 2147483647 || 3; draw(); }; draw();
  };

  /* §11 Riemann rectangles → integral */
  St.p11 = (k, st) => {
    const C = { ex1: { f: x => x, a: 0, b: 1, ex: .5, nm: "x", y: [0, 1.1], tx: [0, .5, 1], ty: [0, .5, 1] }, ex2: { f: () => 1 / 20, a: 30, b: 50, ex: 1, nm: "1/20", y: [0, .07], tx: [30, 40, 50], ty: [0, .05] } };
    const c = C[k] || { f: x => 3 * x * x, a: 0, b: 2, ex: 8, nm: "3x²", y: [0, 12.5], tx: [0, 1, 2], ty: [0, 4, 8, 12] };
    let n = 4;
    mk(st, `Luas di bawah ${c.nm} dari ${c.a} ke ${c.b}`, [K.slider("sn", "banyak persegi panjang", 1, 60, 1, n, "var(--acc)")], "Persegi panjang (tinggi diambil di titik tengah) makin tipis → jumlah luasnya menuju integral.");
    const draw = () => {
      const w = (c.b - c.a) / n; let s = 0; const rect = [];
      for (let i = 0; i < n; i++) { const x0 = c.a + i * w, h = c.f(x0 + w / 2); s += h * w; rect.push({ x0, x1: x0 + w * .97, y0: 0, y1: h, c: "var(--acc)", op: .35 }); }
      const pad = (c.b - c.a) * .08;
      $(".pl", st).innerHTML = PL({ x: [c.a - pad, c.b + pad], y: c.y, w: 440, h: 260, tx: c.tx, ty: c.ty, xl: "x", rect, f: [{ fn: c.f, c: "var(--p1)", w: 3, a: c.a, b: c.b }] });
      $(".snv", st).textContent = n;
      out(st, `jumlah ${n} persegi: <b>${f3(s)}</b> &nbsp; integral tepat: <b>${f3(c.ex)}</b>`);
    };
    bind(st, "sn", v => { n = v; draw(); }); draw();
  };

  /* §12 PDF area vs CDF height; all-pay auction */
  St.p12 = (k, st) => {
    if (k === "ex2") {
      let s1 = .4;
      mk(st, "Lelang bayar-semua: lawan seragam di [0, 1]", [K.slider("ss", "tawaran saya s₁", 0, 1, .01, s1, "var(--p1)")], "Hijau = untung jika menang × peluang menang; merah = rugi jika kalah × peluang kalah. Selalu saling menghapus.");
      const draw = () => { const win = s1 * (1 - s1), lose = (1 - s1) * s1;
        $(".pl", st).innerHTML = PL({ x: [0, 3], y: [-.3, .3], w: 400, h: 230, tx: [], ty: [-.25, 0, .25], bars: [{ x0: .2, x1: .8, y: win, c: "var(--grn)", lab: `+${f3(win)}` }, { x0: 1.2, x1: 1.8, y: -lose, c: "var(--red)" }, { x0: 2.2, x1: 2.8, y: 0, c: "var(--acc)", lab: "total 0" }],
          txt: [{ x: 1.5, y: -lose - .04, t: `−${f3(lose)}`, c: "var(--red)" }] });
        $(".ssv", st).textContent = f2(s1);
        out(st, `\\(\\underbrace{${f2(s1)}}_{F(s_1)}(1-${f2(s1)})+\\underbrace{${f2(1 - s1)}}_{1-F(s_1)}(-${f2(s1)})=0\\)`); };
      bind(st, "ss", v => { s1 = v; draw(); }); draw(); return;
    }
    let a = 35, b = 45; const F = x => Math.max(0, Math.min(1, (x - 30) / 20));
    st.innerHTML = fig("Seragam di [30, 50]: luas di atas = tinggi di bawah", `<div class="pl"></div><div class="pl2"></div>` + K.slider("sa", "a", 25, 55, .5, a, "var(--p1)") + K.slider("sb", "b", 25, 55, .5, b, "var(--p2)") + `<div class="readout o"></div>`, "Atas: densitas f = 1/20, luas arsiran = peluang. Bawah: CDF F, peluang = F(b) − F(a).", true);
    const draw = () => {
      const lo = Math.min(a, b), hi = Math.max(a, b), f = x => x >= 30 && x <= 50 ? 1 / 20 : 0;
      $(".pl", st).innerHTML = PL({ x: [25, 55], y: [0, .07], w: 420, h: 170, tx: [30, 40, 50], ty: [0, .05], yl: "f", area: [{ a: lo, b: hi, fn: f, c: "var(--acc)", op: .45 }], f: [{ fn: f, c: "var(--p1)", w: 3 }] });
      $(".pl2", st).innerHTML = PL({ x: [25, 55], y: [0, 1.1], w: 420, h: 170, tx: [30, 40, 50], ty: [0, .5, 1], yl: "F", f: [{ fn: F, c: "var(--p2)", w: 3 }],
        segs: [{ x1: hi, y1: F(lo), x2: hi, y2: F(hi), c: "var(--acc)", w: 4 }], pts: [{ x: lo, y: F(lo), c: "var(--p1)", r: 4 }, { x: hi, y: F(hi), c: "var(--p2)", r: 4 }] });
      $(".sav", st).textContent = N(a); $(".sbv", st).textContent = N(b);
      out(st, `\\(\\Pr\\{${N(lo)}\\le X\\le${N(hi)}\\}=F(${N(hi)})-F(${N(lo)})=${f3(F(hi))}-${f3(F(lo))}=${f3(F(hi) - F(lo))}\\)`);
    };
    bind(st, "sa", v => { a = v; draw(); }); bind(st, "sb", v => { b = v; draw(); }); draw();
  };

  /* §13 matrix × vector stepper */
  St.p13 = (k, st) => {
    const A = [[1, 1], [.25, 1]]; let n = [4, 0], t = 0;
    st.innerHTML = fig("n(t+1) = A n(t) dengan A = [[1, 1], [0.25, 1]]", `<div class="o2"></div><div class="ctrl"><button class="go">langkah ▶</button><button class="rs">ulang</button></div><div class="readout o"></div>`, "Perhatikan kolom terakhir: rasio n₁/n₂ menuju 2 dan pertumbuhan menuju 1,5. Itu vektor eigen dan nilai eigen (§15).", true);
    const rows = [[0, 4, 0]];
    const draw = () => {
      $(".o2", st).innerHTML = `<table class="tbl" style="margin:auto"><tr><th>t</th><th>n₁</th><th>n₂</th><th>n₁/n₂</th><th>total(t)/total(t−1)</th></tr>` +
        rows.map((r, i) => `<tr><td>${r[0]}</td><td>${f3(r[1])}</td><td>${f3(r[2])}</td><td>${r[2] ? f3(r[1] / r[2]) : "—"}</td><td>${i ? f3((r[1] + r[2]) / (rows[i - 1][1] + rows[i - 1][2])) : "—"}</td></tr>`).join("") + `</table>`;
      const [a, b] = n, p = rows.length > 1 ? rows[rows.length - 2] : null;
      out(st, p ? `\\(\\begin{pmatrix}1&1\\\\0.25&1\\end{pmatrix}\\begin{pmatrix}${f3(p[1])}\\\\${f3(p[2])}\\end{pmatrix}=\\begin{pmatrix}1\\cdot${f3(p[1])}+1\\cdot${f3(p[2])}\\\\0.25\\cdot${f3(p[1])}+1\\cdot${f3(p[2])}\\end{pmatrix}=\\begin{pmatrix}${f3(a)}\\\\${f3(b)}\\end{pmatrix}\\)` : "Tekan “langkah”.");
    };
    $(".go", st).onclick = () => { if (rows.length > 9) return; n = [A[0][0] * n[0] + A[0][1] * n[1], A[1][0] * n[0] + A[1][1] * n[1]]; t++; rows.push([t, n[0], n[1]]); draw(); };
    $(".rs", st).onclick = () => { n = [4, 0]; t = 0; rows.length = 1; draw(); };
    if (k === "ex1" || k === "more" || k === "use" || k === "try") { $(".go", st).onclick(); $(".go", st).onclick(); }
    draw();
  };

  /* §14 cobweb diagram for a fixed point */
  St.p14 = (k, st) => {
    const C = k === "try" ? { f: x => .5 * x + .3, hi: 1, nm: "f(x) = 0.5x + 0.3", x0: .05, step: .01, tk: [0, .5, 1] } : { f: x => (90 - x) / 2, hi: 90, nm: "BR(q) = (90 − q)/2", x0: 80, step: 1, tk: [0, 30, 60, 90] };
    let x0 = C.x0;
    mk(st, `Diagram jaring laba-laba: ${C.nm}`, [K.slider("sx", "titik awal", 0, C.hi, C.step, x0, "var(--p1)")], "Naik/turun ke kurva (hitung f), lalu mendatar ke garis 45° (hasil jadi masukan baru). Spiral menuju titik potong = titik tetap.");
    const draw = () => {
      const segs = []; let x = x0;
      for (let i = 0; i < 10; i++) { const y = C.f(x); segs.push({ x1: x, y1: i ? x : 0, x2: x, y2: y, c: "var(--acc)", w: 1.6 }, { x1: x, y1: y, x2: y, y2: y, c: "var(--acc)", w: 1.6 }); x = y; }
      const fx = C.hi === 1 ? .6 : 30;
      $(".pl", st).innerHTML = PL({ x: [0, C.hi], y: [0, C.hi], w: 360, h: 340, tx: C.tk, ty: C.tk.slice(1), f: [{ fn: t => t, c: "var(--mut)", w: 1.5, dash: "5 4", lab: "y = x" }, { fn: C.f, c: "var(--p1)", w: 3 }], segs,
        pts: [{ x: fx, y: fx, c: "var(--grn)", r: 6, lab: `x* = ${fx}`, dy: -12 }] });
      $(".sxv", st).textContent = f2(x0);
      out(st, `setelah 10 iterasi: x = ${f3(x)} (titik tetap ${fx})`);
    };
    bind(st, "sx", v => { x0 = v; draw(); }); draw();
  };

  /* §15 power iteration: direction → eigenvector, growth → λ */
  St.p15 = (k, st) => {
    const MS = { a: { A: [[1, 1], [.25, 1]], nm: "[[1, 1], [0.25, 1]] (contoh)", l: 1.5 }, b: { A: [[.4, .8], [.6, .3]], nm: "[[0.4, 0.8], [0.6, 0.3]] (gaya Durlauf)", l: (0.7 + Math.sqrt(.49 + 1.44)) / 2 } };
    let which = "a", ang = 80, t = 6;
    st.innerHTML = fig("Ulangi A·n: arah menuju w, pertumbuhan menuju λ", `<div class="ctrl"><span style="min-width:150px">matriks</span><select class="sel"><option value="a">${MS.a.nm}</option><option value="b">${MS.b.nm}</option></select></div><div class="pl"></div>` +
      K.slider("sg", "arah awal (derajat)", 0, 90, 1, ang, "var(--p1)") + K.slider("st", "banyak langkah", 0, 12, 1, t, "var(--acc)") + `<div class="readout o"></div>`, "Setiap panah = n(t) yang dinormalkan (panjang 1). Garis hijau = arah vektor eigen dominan w.", true);
    const draw = () => {
      const { A, l } = MS[which]; let n = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)]; const segs = []; let g = NaN;
      for (let i = 0; i <= t; i++) { const L = Math.hypot(...n), u = [n[0] / L, n[1] / L]; segs.push({ x1: 0, y1: 0, x2: u[0], y2: u[1], c: i === t ? "var(--acc)" : "var(--p1)", w: i === t ? 3.5 : 1.2 });
        if (i < t) { const m = [A[0][0] * u[0] + A[0][1] * u[1], A[1][0] * u[0] + A[1][1] * u[1]]; g = (m[0] + m[1]) / (u[0] + u[1]); n = m; } }
      const w1 = A[0][1], w2 = l - A[0][0], Lw = Math.hypot(w1, w2), w = [w1 / Lw, w2 / Lw];
      segs.unshift({ x1: 0, y1: 0, x2: w[0] * 1.1, y2: w[1] * 1.1, c: "var(--grn)", w: 5 });
      $(".pl", st).innerHTML = PL({ x: [-.05, 1.15], y: [-.05, 1.15], w: 330, h: 320, tx: [0, .5, 1], ty: [.5, 1], xl: "n₁", yl: "n₂", segs });
      $(".sgv", st).textContent = ang + "°"; $(".stv", st).textContent = t;
      out(st, `λ dominan = <b>${f3(l)}</b> · \\(w\\propto(${f3(w[0] / (w[0] + w[1]))},\\ ${f3(w[1] / (w[0] + w[1]))})\\)` + (t ? ` · pertumbuhan langkah terakhir: ${f3(g)}` : ""));
    };
    $(".sel", st).onchange = e => { which = e.target.value; draw(); };
    bind(st, "sg", v => { ang = v; draw(); }); bind(st, "st", v => { t = v; draw(); });
    if (k === "use") { which = "b"; $(".sel", st).value = "b"; }
    draw();
  };

  /* §16 eigenvalue sensitivity: formula vs finite difference; Durlauf sign plot */
  St.p16 = (k, st) => {
    if (k === "use") {
      let x = .3;
      mk(st, "Durlauf hlm. 121: tanda dari (1 − 2x)/(x(1 − x))", [K.slider("sx", "rasio jantan x", .05, .95, .01, x, "var(--p1)")], "Positif: mutan dengan sedikit lebih banyak jantan untung. Negatif: sebaliknya. Nol hanya di x = ½: rasio jenis kelamin ESS.");
      const g = t => (1 - 2 * t) / (t * (1 - t));
      const draw = () => { $(".pl", st).innerHTML = PL({ x: [0, 1], y: [-10, 10], w: 440, h: 260, tx: [0, .25, .5, .75, 1], ty: [-10, -5, 0, 5, 10], xl: "x", f: [{ fn: g, c: "var(--p1)", w: 3, a: .091, b: .909 }], pts: [{ x: .5, y: 0, c: "var(--grn)", lab: "x = ½", dy: -12 }, { x, y: g(x), c: "var(--acc)" }] });
        $(".sxv", st).textContent = f2(x); out(st, `\\(\\frac{1-2(${f2(x)})}{${f2(x)}(1-${f2(x)})}=${f3(g(x))}\\) → ${g(x) > 1e-9 ? "menambah jantan menguntungkan" : g(x) < -1e-9 ? "menambah betina menguntungkan" : "tidak ada yang untung: ESS"}`); };
      bind(st, "sx", v => { x = v; draw(); }); draw(); return;
    }
    let x = 1;
    mk(st, "λ(x) untuk A(x) = [[1, x], [0.25, 1]]", [K.slider("sx", "x", .1, 4, .05, x, "var(--p1)")], "Kurva biru = λ dominan. Garis oranye = garis singgung dengan kemiringan dari rumus v(∂A)w / (v·w).");
    const lam = t => 1 + .5 * Math.sqrt(t);
    const draw = () => {
      const l = lam(x), w = [x, l - 1], v = [1, (l - 1) / .25], frm = (v[0] * w[1]) / (v[0] * w[0] + v[1] * w[1]), fd = (lam(x + 1e-5) - lam(x - 1e-5)) / 2e-5;
      $(".pl", st).innerHTML = PL({ x: [0, 4.2], y: [.8, 2.2], w: 440, h: 250, tx: [0, 1, 2, 3, 4], ty: [1, 1.5, 2], xl: "x", yl: "λ", f: [{ fn: lam, c: "var(--p1)", w: 3, a: 0 }, { fn: t => l + frm * (t - x), c: "var(--acc)", w: 2, a: Math.max(0, x - 1), b: Math.min(4.2, x + 1) }], pts: [{ x, y: l, c: "var(--acc)" }] });
      $(".sxv", st).textContent = f2(x);
      out(st, `\\(w=(${f3(w[0])},${f3(w[1])}),\\ v=(1,${f3(v[1])})\\)<br>rumus: \\(\\frac{v_1w_2}{v\\cdot w}=${f3(frm)}\\) · numerik: ${f3(fd)} ✓`);
    };
    bind(st, "sx", v => { x = v; draw(); }); draw();
  };

  Deck.init();
})();
