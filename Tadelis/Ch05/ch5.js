/* Chapter 5 stage figures & widgets (bilingual). */
(function () {
  const { $, $$ } = Deck, St = Deck.stage, K = Kit, T = K.T, F = K.F, fig = K.fig, PL = K.plot, ME = K.ME;
  const f2 = K.f2, f3 = K.f3;

  /* ---------- games (book payoffs) ---------- */
  const PD = () => ({ R: ["M", "F"], C: ["M", "F"], P: [[[-2, -2], [-5, -1]], [[-1, -5], [-4, -4]]] });
  const G41 = () => ({ R: ["U", "M", "D"], C: ["L", "C", "R"], P: [[[4, 3], [5, 1], [6, 2]], [[2, 1], [8, 4], [3, 6]], [[3, 0], [9, 6], [2, 8]]] });
  const G511 = () => ({ R: ["U", "M", "D"], C: ["L", "C", "R"], P: [[[7, 7], [4, 2], [1, 8]], [[2, 4], [5, 5], [2, 3]], [[8, 1], [3, 2], [0, 0]]] });
  const BOS = () => ({ R: ["O", "F"], C: ["O", "F"], r: "Alex", c: "Chris", P: [[[2, 1], [0, 0]], [[0, 0], [1, 2]]] });
  const STAG = () => ({ R: ["S", "H"], C: ["S", "H"], P: [[[5, 5], [0, 3]], [[3, 0], [3, 3]]] });
  const GAMES = () => [["(5.1.1)", G511()], ["(4.1)", G41()], ["PD", PD()], ["BoS", BOS()], ["Stag Hunt", STAG()]];

  /* ======================= Start ======================= */
  St["s-open"] = (k, st) => {
    if (k === "recap") {
      const y = t => `<td class="y">${t}</td>`, n = t => `<td class="n">${t}</td>`;
      st.innerHTML = fig(T("Where Chapter 4 left us", "Posisi akhir Bab 4"), `<table class="cmp"><tr><th></th><th>PD</th><th>(4.1)</th><th>Cournot</th><th>BoS</th></tr>
        <tr><th>${T("dominance", "dominasi")}</th>${y("(F, F)")}${n("—")}${n("—")}${n("—")}</tr><tr><th>IESDS / ${T("rationaliz.", "rasionalisasi")}</th>${y("(F, F)")}${y("(U, L)")}${y("30, 30")}${n(T("anything", "apa saja"))}</tr>
        <tr><th>Nash</th><td>?</td><td>?</td><td>?</td><td>?</td></tr></table>`, T("The red cell is the motivation for this chapter.", "Sel merah adalah motivasi bab ini."), true);
    } else {
      const bm = K.mxFig(st, "Battle of the Sexes", BOS()); bm.mark(0, 1, k === "wrong" ? "bad" : "hl");
      if (k === "bos") K.say(bm, T("Alex thinks: <i>“Chris goes to O”</i> → best is O. Chris thinks: <i>“Alex goes to F”</i> → best is F. Result: <b>(O, F)</b>, payoffs (0, 0).", "Alex berpikir: <i>“Chris ke O”</i> → terbaik O. Chris berpikir: <i>“Alex ke F”</i> → terbaik F. Hasil: <b>(O, F)</b>, payoff (0, 0)."));
      else { requestAnimationFrame(() => { bm.arrow([0, 1], [1, 1], "var(--p1)"); bm.arrow([0, 1], [0, 0], "var(--p2)"); });
        K.say(bm, T("After seeing (O, F), <b>both regret</b>: Alex would switch to F, Chris to O. Their beliefs were wrong, so (O, F) is not stable.", "Setelah melihat (O, F), <b>keduanya menyesal</b>: Alex akan pindah ke F, Chris ke O. Keyakinan mereka salah, jadi (O, F) tidak stabil.")); }
    }
  };

  /* ======================= 5.1 ======================= */
  function gameSwitch(st, title, start, mode) {
    const G = GAMES(); let gi = start || 0, shown = mode !== "practice";
    st.innerHTML = fig(title, `<div class="ctrl gs"></div><div class="h"></div><div class="ctrl sb"></div><div class="readout o"></div>`, mode === "practice" ? T("Do Step 1 and Step 2 in your head, then reveal.", "Lakukan Langkah 1 dan 2 di kepala, lalu buka.") : T("Click any cell to test it.", "Klik sel mana pun untuk mengujinya."), true);
    const draw = () => {
      $(".gs", st).innerHTML = G.map(([n], i) => `<button data-g="${i}" class="${i === gi ? "on" : ""}">${n}</button>`).join("");
      $(".h", st).innerHTML = ""; const g = G[gi][1], bm = K.BM($(".h", st), g); bm.out = $(".o", st);
      const ne = bm.nash(), list = ne.map(([i, j]) => `(${g.R[i]}, ${g.C[j]})`).join(", ") || T("none", "tidak ada");
      if (mode === "practice") {
        $(".sb", st).innerHTML = `<button class="rv">${shown ? T("hide lines", "sembunyikan garis") : T("show lines", "tampilkan garis")}</button>`;
        if (shown) { bm.lines(); ne.forEach(c => bm.mark(...c, "ok")); bm.out.innerHTML = `${T("Both lines", "Kedua garis")} → Nash: <b>${list}</b>`; } else bm.out.innerHTML = T("Underline player 1's best in each column, overline player 2's best in each row…", "Garis bawah terbaik pemain 1 di tiap kolom, garis atas terbaik pemain 2 di tiap baris…");
        $(".rv", st).onclick = () => { shown = !shown; draw(); };
      } else { bm.onClick((i, j) => K.dev(bm, i, j)); bm.out.innerHTML = `${T("Pure Nash equilibria", "Ekuilibrium Nash murni")}: <b>${list}</b>`; }
      $$("[data-g]", st).forEach(b => b.onclick = () => { gi = +b.dataset.g; shown = mode !== "practice" ? true : false; draw(); });
    };
    draw();
  }
  St["s-n1"] = (k, st) => {
    if (k === "idea" || k === "def") K.devFig(st, T("Game (4.1): test cells for regret", "Permainan (4.1): uji sel untuk penyesalan"), G41(), k === "def" ? [1, 1] : [0, 0]);
    else if (k === "ex") gameSwitch(st, T("Nash in the games we know", "Nash di permainan yang sudah dikenal"), 1);
    else {
      st.innerHTML = fig(T("How the concepts nest", "Bagaimana konsep-konsep bersarang") + " " + ME, K.svg(460, 280,
        `<rect x="10" y="10" width="440" height="260" rx="14" style="fill:var(--card);stroke:var(--line);stroke-width:2"/>` + K.txt(230, 32, T("all strategy profiles", "semua profil strategi"), "var(--mut)") +
        `<rect x="45" y="48" width="370" height="205" rx="14" style="fill:var(--hl);stroke:var(--acc);stroke-width:2"/>` + K.txt(230, 70, T("survive IESDS = rationalizable (2 players)", "bertahan IESDS = dapat dirasionalisasi (2 pemain)"), "var(--acc)", { b: 1 }) +
        `<ellipse cx="230" cy="168" rx="125" ry="62" style="fill:var(--ok);stroke:var(--grn);stroke-width:2.5"/>` + K.txt(230, 160, T("Nash equilibria", "ekuilibrium Nash"), "var(--grn)", { b: 1, size: 15 }) + K.txt(230, 182, T("(always inside)", "(selalu di dalam)"), "var(--grn)", { size: 12 })),
        T("Prop 5.1: if the orange set has one profile, the green set is that same profile.", "Prop 5.1: jika himpunan oranye hanya berisi satu profil, himpunan hijau adalah profil yang sama."), true);
    }
  };

  St["s-n2"] = (k, st) => {
    if (k === "two") st.innerHTML = fig(T("The two requirements", "Dua syarat"), K.cards([`<b>①</b> ${T("best response to beliefs", "respons terbaik terhadap keyakinan")}<br><small class="mut">${T("= rationality (Ch. 4)", "= rasionalitas (Bab 4)")}</small>`, `<b>②</b> ${T("beliefs are <b>correct</b>", "keyakinan <b>benar</b>")}<br><small class="mut">${T("= the new, demanding part", "= bagian baru yang berat")}</small>`], [1]), "", true);
    else K.devFig(st, "Battle of the Sexes", BOS(), k === "infl" ? [0, 0] : [1, 1], T("Click each cell: only (O, O) and (F, F) survive the regret test.", "Klik tiap sel: hanya (O, O) dan (F, F) lolos uji penyesalan."));
  };

  St["s-n3"] = (k, st) => {
    if (k === "try") return gameSwitch(st, T("Practice the matrix trick", "Latihan trik matriks"), 0, "practice");
    const g = G511(), bm = K.mxFig(st, T("Game of §5.1.1", "Permainan §5.1.1"), g);
    if (k === "game") K.say(bm, T("Check: no row and no column is dominated. IESDS removes nothing.", "Cek: tak ada baris maupun kolom yang terdominasi. IESDS tidak membuang apa pun."));
    else if (k === "s1") { bm.lines({ p2: false }); K.say(bm, T("Column L: max of 7, 2, 8 is <b>8</b> (D). Column C: 4, 5, 3 → <b>5</b> (M). Column R: 1, 2, 0 → <b>2</b> (M).", "Kolom L: maks dari 7, 2, 8 adalah <b>8</b> (D). Kolom C: 4, 5, 3 → <b>5</b> (M). Kolom R: 1, 2, 0 → <b>2</b> (M).")); }
    else if (k === "s2") { bm.lines({ p1: false }); K.say(bm, T("Row U: 7, 2, 8 → <b>8</b> (R). Row M: 4, 5, 3 → <b>5</b> (C). Row D: 1, 2, 0 → <b>2</b> (C).", "Baris U: 7, 2, 8 → <b>8</b> (R). Baris M: 4, 5, 3 → <b>5</b> (C). Baris D: 1, 2, 0 → <b>2</b> (C).")); }
    else { bm.lines(); bm.mark(1, 1, "ok"); K.say(bm, T("Only <b>(M, C)</b> has both lines → the unique pure Nash equilibrium.", "Hanya <b>(M, C)</b> yang punya kedua garis → satu-satunya ekuilibrium Nash murni.")); }
  };

  St["s-n4"] = (k, st) => {
    if (k === "uniq") { const bm = K.mxFig(st, "Battle of the Sexes", BOS()); bm.lines(); bm.mark(0, 0, "ok"); bm.mark(1, 1, "ok"); K.say(bm, T("Two equilibria. Which one? The model can't say; norms or history might.", "Dua ekuilibrium. Yang mana? Model tak bisa menjawab; norma atau sejarah mungkin bisa.")); }
    else if (k === "exist") st.innerHTML = fig(T("Scorecard", "Rapor"), `<table class="cmp"><tr><th></th><th>${T("exists?", "ada?")}</th><th>${T("unique?", "tunggal?")}</th><th>${T("sharp?", "tajam?")}</th></tr><tr><th>${T("dominance", "dominasi")}</th><td class="n">${T("often not", "sering tidak")}</td><td class="y">✓</td><td class="y">✓</td></tr><tr><th>IESDS</th><td class="y">✓</td><td class="n">✗</td><td class="n">${T("weak", "lemah")}</td></tr><tr><th>Nash</th><td class="y">${T("usually", "biasanya")}</td><td class="n">✗</td><td class="y">${T("sharper", "lebih tajam")}</td></tr></table>`, T("Existence conditions: Section 6.4.", "Syarat keberadaan: Bagian 6.4."), true);
    else { const bm = K.mxFig(st, T("Prisoner's Dilemma", "Dilema Tahanan"), PD()); bm.mark(1, 1, "ok"); bm.mark(0, 0, "hl"); K.say(bm, T("Nash: (F, F) = (−4, −4). Yet (M, M) = (−2, −2) is better for both.", "Nash: (F, F) = (−4, −4). Padahal (M, M) = (−2, −2) lebih baik bagi keduanya.")); }
  };

  /* ======================= 5.2 ======================= */
  St["s-a1"] = (k, st) => {
    if (k !== "soc") K.devFig(st, "Stag Hunt", STAG(), k === "eq" ? [1, 1] : [0, 0]);
    else {
      let p = .5;
      st.innerHTML = fig(T("What if I'm unsure about my partner?", "Bagaimana jika saya ragu pada rekan?") + " " + ME, `<div class="pl"></div>` + K.slider("pp", T("chance partner hunts stag", "peluang rekan berburu rusa"), 0, 1, .01, p, "var(--p2)") + `<div class="readout o"></div>`, T("A preview of Chapter 6: with a belief p, compare expected payoffs.", "Cuplikan Bab 6: dengan keyakinan p, bandingkan payoff harapan."), true);
      const draw = () => {
        $(".pl", st).innerHTML = PL({ x: [0, 1], y: [0, 5.5], w: 420, h: 230, xl: "p", yl: T("expected payoff", "payoff harapan"), tx: [0, .6, 1], ty: [0, 3, 5], f: [{ fn: x => 5 * x, c: "var(--grn)", lab: "S: 5p", lx: .95 }, { fn: () => 3, c: "var(--red)", lab: "H: 3", lx: .2, ldy: -8 }], vl: [{ x: .6, c: "var(--acc)", lab: "p = 0.6" }], pts: [{ x: p, y: 5 * p, c: "var(--grn)" }, { x: p, y: 3, c: "var(--red)" }] });
        $(".ppv", st).textContent = f2(p);
        $(".o", st).innerHTML = `S: 5 × ${f2(p)} + 0 × ${f2(1 - p)} = <b>${f2(5 * p)}</b> · H: <b>3</b> → ${5 * p > 3 ? T("hunt the <b>stag</b> (trust)", "buru <b>rusa</b> (percaya)") : 5 * p < 3 ? T("hunt the <b>hare</b> (safe)", "buru <b>kelinci</b> (aman)") : T("indifferent", "sama saja")}`;
      };
      $(".pp", st).oninput = e => { p = +e.target.value; draw(); }; draw();
    }
  };

  const KK = 12; /* K used in my commons widgets (any K works; 12 gives round numbers) */
  St["s-a2"] = (k, st) => {
    if (k === "story") st.innerHTML = fig(T("Private benefit, shared cost", "Manfaat pribadi, biaya bersama"), K.cards([T("I add one more animal → <b>I</b> get all of its value", "Saya menambah satu ternak → <b>saya</b> mendapat seluruh nilainya"), T("The grass it eats → damage <b>shared by everyone</b>", "Rumput yang dimakan → kerusakan <b>ditanggung semua</b>"), T("Each herder ignores the cost to others", "Tiap penggembala mengabaikan biaya bagi orang lain"), T("→ too many animals, everyone loses", "→ terlalu banyak ternak, semua rugi")], "all"), "", true);
    else if (k === "model" || k === "ln") {
      let x0 = 2;
      st.innerHTML = fig(T("The ln curve and its slope", "Kurva ln dan kemiringannya"), `<div class="pl"></div>` + K.slider("xx", "x", .2, 10, .1, x0) + `<div class="readout o"></div>`, T("Slope of ln x at x is 1/x: steep for small x, flat for big x.", "Kemiringan ln x di x adalah 1/x: curam untuk x kecil, landai untuk x besar."), true);
      const draw = () => { const s = 1 / x0;
        $(".pl", st).innerHTML = PL({ x: [0, 10], y: [-2.5, 2.8], w: 430, h: 250, xl: "x", yl: "ln x", tx: [0, 1, 2, 5, 10], ty: [-2, 0, 1, 2], f: [{ fn: x => x > 0.05 ? Math.log(x) : NaN, c: "var(--teal)", lab: "ln x", lx: 9.5 }, { fn: x => Math.log(x0) + s * (x - x0), a: Math.max(.05, x0 - 2), b: Math.min(10, x0 + 2), c: "var(--acc)", dash: "6 4", w: 2 }], pts: [{ x: 1, y: 0, c: "var(--mut)", lab: "ln 1 = 0", dy: 16 }, { x: x0, y: Math.log(x0), c: "var(--acc)" }] });
        $(".xxv", st).textContent = F(x0); $(".o", st).innerHTML = `ln(${F(x0)}) = ${f3(Math.log(x0))} · ${T("slope", "kemiringan")} = 1/${F(x0)} = <b>${f3(s)}</b>`; };
      $(".xx", st).oninput = e => { x0 = +e.target.value; draw(); }; draw();
    } else if (k === "sys") brPlot(st, { K: KK, show: "br" });
    else {
      let k2 = 4;
      st.innerHTML = fig(T(`Player 1's payoff (K = ${KK})`, `Payoff pemain 1 (K = ${KK})`), `<div class="pl"></div><div class="pl2"></div>` + K.slider("kk", T("player 2 uses k₂", "pemain 2 memakai k₂"), 0, 11, .5, k2, "var(--p2)") + `<div class="readout o"></div>`, T("Top: payoff hill. Bottom: gain 1/k₁ (blue) vs loss 1/(K−k₁−k₂) (red). They cross at the top of the hill.", "Atas: bukit payoff. Bawah: manfaat 1/k₁ (biru) vs kerugian 1/(K−k₁−k₂) (merah). Keduanya berpotongan di puncak bukit."), true);
      const draw = () => { const R = KK - k2, b = R / 2, v = x => (x > 0 && x < R) ? Math.log(x) + Math.log(R - x) : NaN;
        $(".pl", st).innerHTML = PL({ x: [0, KK], y: [-3, 4], w: 430, h: 170, xl: "k₁", yl: "v₁", tx: [0, b, KK], ty: [0, 2, 4], f: [{ fn: v, c: "var(--p1)" }], vl: [{ x: b, c: "var(--grn)", lab: `k₁ = ${F(b)}` }] });
        $(".pl2", st).innerHTML = PL({ x: [0, KK], y: [0, 1.5], w: 430, h: 150, xl: "k₁", tx: [0, b, KK], ty: [0, .5, 1], f: [{ fn: x => x > 0 ? 1 / x : NaN, c: "var(--p1)", lab: "1/k₁", lx: 1, anc: "start", ldx: 8 }, { fn: x => x < R ? 1 / (R - x) : NaN, c: "var(--red)", lab: "1/(K−k₁−k₂)", lx: Math.max(1, R - 1.2), anc: "end", ldx: -8 }], pts: [{ x: b, y: 1 / b, c: "var(--grn)" }] });
        $(".kkv", st).textContent = F(k2); $(".o", st).innerHTML = `BR₁(${F(k2)}) = (${KK} − ${F(k2)})/2 = <b>${F(b)}</b>`; };
      $(".kk", st).oninput = e => { k2 = +e.target.value; draw(); }; draw();
    }
  };

  function brPlot(st, o) {
    const Kv = o.K, ne = Kv / 3, op = Kv / 4;
    const pts = [{ x: ne, y: ne, c: "var(--red)", lab: `Nash (K/3, K/3) = (${F(ne)}, ${F(ne)})`, dx: 8, dy: -8 }];
    if (o.show !== "br") pts.push({ x: op, y: op, c: "var(--grn)", lab: `${T("optimum", "optimum")} (K/4, K/4) = (${F(op)}, ${F(op)})`, anc: "start", dx: -20, dy: 22 });
    st.innerHTML = fig(T("Figure 5.1: best responses in the commons", "Gambar 5.1: respons terbaik di milik bersama") + ` (K = ${Kv})`, PL({ x: [0, Kv], y: [0, Kv], w: 420, h: 330, xl: "k₁", yl: "k₂", tx: [0, op, ne, Kv / 2, Kv], ty: [0, ne, Kv / 2, Kv], f: [{ fn: x => (Kv - x) / 2, c: "var(--p2)", lab: "BR₂(k₁)", lx: Kv * .9 }], segs: [{ x1: Kv / 2, y1: 0, x2: 0, y2: Kv, c: "var(--p1)", w: 2.6 }], txt: [{ x: Kv * .1, y: Kv * .93, t: "BR₁(k₂)", c: "var(--p1)", b: 1, anc: "start" }], pts }),
      o.show !== "br" ? T("Green = what a planner maximizing the sum would choose: less use, more clean air left.", "Hijau = pilihan perencana yang memaksimalkan jumlah: pemakaian lebih sedikit, udara bersih tersisa lebih banyak.") : T("The more j uses, the less i wants: downward-sloping lines.", "Makin banyak j memakai, makin sedikit yang diinginkan i: garis menurun."), true);
  }
  St["s-a3"] = (k, st) => {
    if (k === "ne") brPlot(st, { K: KK, show: "br" });
    else if (k === "world" || k === "hardin") brPlot(st, { K: KK });
    else {
      const ne = 2 * Math.log(KK / 3), op = Math.log(KK / 4) + Math.log(KK / 2);
      st.innerHTML = fig(T(`Each player's payoff (K = ${KK})`, `Payoff tiap pemain (K = ${KK})`), PL({ x: [0, 4], y: [0, 3.3], w: 400, h: 220, ty: [0, 1, 2, 3], bars: [{ x0: .5, x1: 1.5, y: ne, c: "var(--red)", lab: `Nash: 2 ln 4 = ${f3(ne)}` }, { x0: 2.5, x1: 3.5, y: op, c: "var(--grn)", lab: `opt: ln 3 + ln 6 = ${f3(op)}` }] }) +
        `<div class="readout">${T("difference", "selisih")} = ${f3(op)} − ${f3(ne)} = <b>${f3(op - ne)}</b> = ln(9/8) ✓ ${T("(the same for every K)", "(sama untuk setiap K)")}<br><small class="mut">log₁₀(9/8) = ${f3(Math.log10(9 / 8))} ${T("← the book's 0.051", "← angka 0,051 di buku")}</small></div>`, "", true);
    }
  };

  St["s-a4"] = (k, st) => {
    let a = 100, b = 1, c = 10;
    st.innerHTML = fig(T("Figure 5.2 with your own a, b, c", "Gambar 5.2 dengan a, b, c pilihanmu"), `<div class="pl"></div>` + K.slider("sa", "a", 40, 160, 1, a) + K.slider("sb", "b", .5, 3, .1, b) + K.slider("sc", "c", 0, 30, 1, c) + `<div class="readout o"></div>`, T("Book values: a = 100, b = 1, c = 10 → 30 each.", "Nilai buku: a = 100, b = 1, c = 10 → 30 masing-masing."), true);
    const draw = () => {
      const m = (a - c) / b, q = (a - c) / (3 * b), pr = a - 2 * b * q, pi = (pr - c) * q;
      $(".pl", st).innerHTML = PL({ x: [0, m * 1.05], y: [0, m * 1.05], w: 420, h: 300, xl: "q₁", yl: "q₂", tx: [0, q, m / 2, m].map(x => +x.toFixed(1)), ty: [0, q, m / 2, m].map(x => +x.toFixed(1)), f: [{ fn: x => (a - b * x - c) / (2 * b), a: 0, b: m, c: "var(--p2)", lab: "BR₂", lx: m * .9 }], segs: [{ x1: m / 2, y1: 0, x2: 0, y2: m, c: "var(--p1)", w: 2.6 }], txt: [{ x: m * .08, y: m * .95, t: "BR₁", c: "var(--p1)", b: 1, anc: "start" }], pts: [{ x: q, y: q, c: "var(--grn)", lab: `(${F(q)}, ${F(q)})` }] });
      ["a", "b", "c"].forEach(x => $(".s" + x + "v", st).textContent = F({ a, b, c }[x]));
      $(".o", st).innerHTML = `BR: \\(q_i=\\frac{${a}-${F(b)}q_j-${c}}{2\\cdot${F(b)}}\\) · Nash: \\(q^*=\\frac{${a}-${c}}{3\\cdot${F(b)}}=${F(q)}\\)<br>${T("price", "harga")} = ${F(pr)} · ${T("profit each", "laba masing-masing")} = ${F(pi)}`; K.tex($(".o", st));
    };
    [["sa", v => a = v], ["sb", v => b = v], ["sc", v => c = v]].forEach(([cl, set]) => $("." + cl, st).oninput = e => { set(+e.target.value); draw(); }); draw();
  };

  /* Bertrand: firm i's profit as a function of its own price, given p_j */
  const vB = (pi, pj, c = 10) => pi < pj - 1e-9 ? (100 - pi) * (pi - c) : Math.abs(pi - pj) < 1e-9 ? (100 - pi) * (pi - c) / 2 : 0;
  function bertProfit(st, o) {
    let pj = o.pj ?? 30;
    st.innerHTML = fig(o.title, `<div class="pl"></div>` + (o.mono ? "" : K.slider("pj", T("rival's price p_j", "harga lawan p_j"), 0, 70, .5, pj, "var(--p2)")) + `<div class="readout o"></div>`, o.cap || "", true);
    const draw = () => {
      const c = 10, hump = p => (100 - p) * (p - c);
      if (o.mono) { $(".pl", st).innerHTML = PL({ x: [0, 100], y: [-500, 2300], w: 430, h: 250, ml: 50, xl: "p", yl: "v", tx: [10, 55, 100], ty: [0, 1000, 2025], f: [{ fn: hump, c: "var(--p1)" }], pts: [{ x: 55, y: 2025, c: "var(--grn)", lab: "p = 55, v = 2025" }] }); $(".o", st).innerHTML = `(100 − 55)(55 − 10) = 45 × 45 = <b>2025</b>`; return; }
      const segs = [], f = [{ fn: hump, c: "var(--mut)", dash: "4 4", w: 1.5, a: 10, b: 100 }];
      if (pj > 10) f.push({ fn: hump, a: 10, b: Math.min(pj, 100), c: "var(--p1)", w: 3 });
      segs.push({ x1: pj, y1: 0, x2: 70, y2: 0, c: "var(--p1)", w: 3 });
      const br = pj > 55 ? T("55 (monopoly price)", "55 (harga monopoli)") : pj >= 10.02 ? `p_j − 0.01 = ${f2(pj - .01)}` : pj > 10 ? T("match p_j", "samakan p_j") : pj === 10 ? T("any price ≥ 10", "harga berapa pun ≥ 10") : T("any price above p_j (don't sell)", "harga berapa pun di atas p_j (jangan menjual)");
      $(".pl", st).innerHTML = PL({ x: [0, 70], y: [-300, 2300], w: 430, h: 250, ml: 50, xl: "p_i", yl: "v_i", tx: [0, 10, 55, 70], ty: [0, 1000, 2000], f, segs, vl: [{ x: pj, c: "var(--p2)", lab: "p_j", dy: 0 }], pts: pj > 10 ? [{ x: pj, y: vB(pj, pj), c: "var(--acc)", lab: T("tie: half", "seri: setengah"), dx: 8 }] : [] });
      $(".pjv", st).textContent = F(pj);
      $(".o", st).innerHTML = `${T("Blue = profit if I charge p_i: whole market below p_j, half at p_j (orange dot), nothing above.", "Biru = laba jika saya memasang p_i: seluruh pasar di bawah p_j, setengah di p_j (titik oranye), nol di atas.")}<br><b>BR</b>: ${br}`;
    };
    if (!o.mono) $(".pj", st).oninput = e => { pj = +e.target.value; draw(); }; draw();
  }
  St["s-a5"] = (k, st) => {
    if (k === "mono") bertProfit(st, { mono: 1, title: T("Monopoly benchmark", "Patokan monopoli") });
    else if (k === "under") {
      let pj = 20;
      st.innerHTML = fig(T("Undercut vs match", "Potong vs samakan"), `<div class="pl"></div>` + K.slider("pu", "p_j", 10.02, 56, .01, pj, "var(--p2)") + `<div class="readout o"></div>`, "", true);
      const D = p => 55.02 * p - .5 * p * p - 501.1001;
      const draw = () => { $(".pl", st).innerHTML = PL({ x: [10, 56], y: [-50, 1100], w: 430, h: 230, ml: 50, xl: "p_j", yl: "Δv", tx: [10, 20, 30, 40, 55], ty: [0, 500, 1000], f: [{ fn: D, c: "var(--grn)" }], pts: [{ x: pj, y: D(pj), c: "var(--acc)" }] });
        const u = (100 - (pj - .01)) * ((pj - .01) - 10), m = (100 - pj) * (pj - 10) / 2;
        $(".puv", st).textContent = f2(pj); $(".o", st).innerHTML = `${T("undercut", "potong")}: (${f2(100 - pj + .01)})(${f2(pj - 10.01)}) = ${f3(u)} · ${T("match", "samakan")}: ½(${f2(100 - pj)})(${f2(pj - 10)}) = ${f3(m)}<br>Δv = <b>${K.f3(u - m)}</b> ${u > m ? "&gt; 0 ✓" : ""}`; };
      $(".pu", st).oninput = e => { pj = +e.target.value; draw(); }; draw();
    } else bertProfit(st, { pj: k === "low" ? 10 : k === "set" || k === "cent" ? 30 : 60, title: T("Firm i's profit given the rival's price", "Laba perusahaan i jika harga lawan diketahui"), cap: T("Slide p_j through the regions: above 55, between 10 and 55, at 10.", "Geser p_j melewati tiap daerah: di atas 55, antara 10 dan 55, di 10.") });
  };

  St["s-a6"] = (k, st) => {
    if (k === "br" || k === "ne") {
      let eps = 1, timer = null;
      st.innerHTML = fig(T("The undercutting war", "Perang potong harga"), `<div class="pl"></div><div class="ctrl"><span>${T("price step ε", "langkah harga ε")}</span>${[5, 1, .5].map(e => `<button data-e="${e}" class="${e === eps ? "on" : ""}">${e}</button>`).join("")}<button class="go">▶ ${T("play", "mainkan")}</button></div><div class="readout o"></div>`, T("Each firm in turn best-responds to the other. (Big steps so you can see it; the book uses 1 cent.)", "Tiap perusahaan bergiliran memberi respons terbaik. (Langkah besar agar terlihat; buku memakai 1 sen.)"), true);
      const BR = (pj) => { if (pj > 55) return 55; if (pj >= 10 + 2 * eps - 1e-9) return +(pj - eps).toFixed(2); if (pj > 10 + 1e-9) return pj; return pj; };
      let hist = [];
      const draw = () => {
        const P = hist.map((h, i) => ({ x: i, y: h[0] })), Q = hist.map((h, i) => ({ x: i, y: h[1] })), n = Math.max(10, hist.length);
        $(".pl", st).innerHTML = PL({ x: [0, n], y: [0, 62], w: 430, h: 230, xl: T("turn", "giliran"), yl: T("price", "harga"), tx: [0, n], ty: [10, 55], hl: [{ y: 10, c: "var(--red)", lab: T("cost = 10", "biaya = 10") }], segs: P.slice(1).map((p, i) => ({ x1: P[i].x, y1: P[i].y, x2: p.x, y2: p.y, c: "var(--p1)", w: 2.5 })).concat(Q.slice(1).map((p, i) => ({ x1: Q[i].x, y1: Q[i].y, x2: p.x, y2: p.y, c: "var(--p2)", w: 2.5, dash: "5 3" }))) });
        const l = hist[hist.length - 1]; $(".o", st).innerHTML = l ? `${T("turn", "giliran")} ${hist.length - 1}: <span class="k1">p₁ = ${F(l[0])}</span>, <span class="k2">p₂ = ${F(l[1])}</span>` + (hist.length > 2 && hist[hist.length - 2][0] === l[0] && hist[hist.length - 2][1] === l[1] ? ` → ${T("<b>stuck: Nash equilibrium</b> (10 + ε each)", "<b>berhenti: ekuilibrium Nash</b> (10 + ε masing-masing)")}` : "") : "";
      };
      const run = () => { clearInterval(timer); hist = [[60, 60]]; draw(); let t = 0;
        timer = setInterval(() => { if (!st.isConnected) return clearInterval(timer); const [a, b] = hist[hist.length - 1]; const nx = t % 2 === 0 ? [BR(b), b] : [a, BR(a)]; hist.push(nx); t++; draw();
          if (hist.length > 3 && hist[hist.length - 1].join() === hist[hist.length - 3].join() || hist.length > 250) clearInterval(timer); }, eps >= 1 ? 250 : 40); };
      $$("[data-e]", st).forEach(b => b.onclick = () => { eps = +b.dataset.e; $$("[data-e]", st).forEach(x => x.classList.toggle("on", x === b)); run(); });
      $(".go", st).onclick = run; hist = [[60, 60]]; draw(); if (k === "ne") run();
    } else if (k === "trap") {
      st.innerHTML = fig(T("Test (p₁, p₂) = (12, 10)", "Uji (p₁, p₂) = (12, 10)"), K.cards([`<span class="k1">${T("Firm 1", "Perusahaan 1")}</span>: ${T("sells nothing (0). Any p₁ ≥ 10 gives 0 too → best response ✓", "tak menjual apa pun (0). Setiap p₁ ≥ 10 juga memberi 0 → respons terbaik ✓")}`, `<span class="k2">${T("Firm 2", "Perusahaan 2")}</span>: ${T("earns (90)(0) = 0. At 11.99 it would earn (88.01)(1.99) ≈ 175 → <b>not</b> a best response ✗", "mendapat (90)(0) = 0. Di 11,99 ia akan mendapat (88,01)(1,99) ≈ 175 → <b>bukan</b> respons terbaik ✗")}`], "all", 1) + `<div class="readout" style="border-left-color:var(--red)">${T("→ not a Nash equilibrium. Always check every player.", "→ bukan ekuilibrium Nash. Selalu periksa setiap pemain.")}</div>`, "", true);
    } else if (k === "cmp") {
      st.innerHTML = fig(T("Profit per firm", "Laba per perusahaan"), PL({ x: [0, 4], y: [0, 2300], w: 420, h: 240, ml: 50, ty: [0, 900, 2025], bars: [{ x0: .3, x1: 1.1, y: 2025, c: "var(--pur)", lab: T("monopoly 2025", "monopoli 2025") }, { x0: 1.6, x1: 2.4, y: 900, c: "var(--acc)", lab: "Cournot 900" }, { x0: 2.9, x1: 3.7, y: 8, c: "var(--red)", lab: "Bertrand ≈ 0.45" }] }), T("Same demand, same costs: only the choice variable differs.", "Permintaan sama, biaya sama: hanya variabel pilihannya yang berbeda."), true);
    } else {
      let e = .5;
      st.innerHTML = fig(T("Two equilibria merge as ε → 0", "Dua ekuilibrium menyatu saat ε → 0"), `<div class="pl"></div>` + K.slider("ee", "ε", .01, 2, .01, e) + `<div class="readout o"></div>`, "", true);
      const draw = () => { const v = .5 * (90 - e) * e;
        $(".pl", st).innerHTML = PL({ x: [9.5, 12.5], y: [0, 1], w: 430, h: 120, tx: [10, 11, 12], ty: [], pts: [{ x: 10, y: .5, c: "var(--grn)", lab: "(10, 10)", dy: -12, anc: "middle", dx: 0 }, { x: 10 + e, y: .5, c: "var(--acc)", lab: `(${f2(10 + e)}, ${f2(10 + e)})`, dy: 22, anc: "middle", dx: 0 }] });
        $(".eev", st).textContent = f2(e); $(".o", st).innerHTML = `${T("profit at 10 + ε", "laba di 10 + ε")} = ½(90 − ε)ε = ½(${f2(90 - e)})(${f2(e)}) = <b>${f3(v)}</b> → 0 ${T("as ε → 0", "saat ε → 0")}`; };
      $(".ee", st).oninput = ev => { e = +ev.target.value; draw(); }; draw();
    }
  };

  St["s-a7"] = (k, st) => {
    let p2 = 2;
    st.innerHTML = fig(T("Figure 5.3: firm 1's profit when firm 2 charges p₂", "Gambar 5.3: laba perusahaan 1 jika perusahaan 2 memasang p₂"), `<div class="pl"></div>` + K.slider("q2", "p₂", 1.5, 60, .5, p2, "var(--p2)") + `<div class="readout o"></div>`, T("Open circle = the value you can approach but never reach.", "Lingkaran kosong = nilai yang bisa didekati tapi tak pernah tercapai."), true);
    const draw = () => {
      const h = p => (100 - p) * (p - 1), X = Math.max(4, p2 * 1.6), top = Math.max(...[...Array(101).keys()].map(i => h(1 + (X - 1) * i / 100))) * 1.15;
      const mono = p2 > 50.5;
      $(".pl", st).innerHTML = PL({ x: [0, X], y: [0, top], w: 430, h: 250, ml: 54, xl: "p₁", yl: "v₁", tx: [1, p2, X].map(x => +x.toFixed(1)), ty: [0, Math.round(h(Math.min(p2, 50.5)))], f: [{ fn: h, a: 1, b: X, c: "var(--mut)", dash: "4 4", w: 1.4 }, { fn: h, a: 1, b: Math.min(p2, X), c: "var(--p1)", w: 3 }], segs: [{ x1: p2, y1: 0, x2: X, y2: 0, c: "var(--p1)", w: 3 }],
        pts: mono ? [{ x: 50.5, y: h(50.5), c: "var(--grn)", lab: T("monopoly 50.5", "monopoli 50,5") }] : [{ x: p2, y: h(p2), c: "var(--card2)", r: 6, lab: T("not reachable", "tak tercapai"), dx: -8, anc: "end" }, { x: p2, y: h(p2) / 2, c: "var(--acc)", lab: T("tie: half", "seri: setengah") }] });
      $(".q2v", st).textContent = F(p2);
      const seq = [.1, .01, .001].map(d => `${F(+(p2 - d).toFixed(3))} → ${f2(h(p2 - d))}`).join(" · ");
      $(".o", st).innerHTML = mono ? T("p₂ above 50.5: firm 1 just charges its monopoly price 50.5. A best response exists.", "p₂ di atas 50,5: perusahaan 1 cukup memasang harga monopolinya 50,5. Respons terbaik ada.") : `${seq} · ${T("at", "di")} ${F(p2)}: ${f2(h(p2) / 2)}<br>${T("Every price below p₂ is beaten by a closer one → <b>no best response</b>.", "Setiap harga di bawah p₂ dikalahkan harga yang lebih dekat → <b>tidak ada respons terbaik</b>.")}`;
    };
    $(".q2", st).oninput = e => { p2 = +e.target.value; draw(); }; draw();
  };

  St["s-a8"] = (k, st) => {
    const a = PL({ x: [0, 90], y: [0, 50], w: 300, h: 200, xl: "q_j", yl: "BR(q_j)", tx: [0, 90], ty: [0, 45], f: [{ fn: x => (90 - x) / 2, c: "var(--p1)", w: 3 }] });
    const b = PL({ x: [0, 70], y: [0, 70], w: 300, h: 200, xl: "p_j", yl: "BR(p_j)", tx: [10, 55], ty: [10, 55], f: [{ fn: x => x > 55 ? 55 : x > 10 ? x - .5 : NaN, c: "var(--p1)", w: 3 }, { fn: x => x, c: "var(--mut)", dash: "3 4", w: 1 }] });
    st.innerHTML = K.duo(fig(T("Cournot: substitutes ↘", "Cournot: substitusi ↘"), a, T("you produce more → I produce less", "kamu produksi lebih → saya kurang"), k === "sub"), fig(T("Bertrand: complements ↗", "Bertrand: komplemen ↗"), b, T("you charge more → I charge more", "kamu lebih mahal → saya juga"), k !== "sub"));
  };

  St["s-a9"] = (k, st) => {
    let a = [-15, 22], timer = null;
    st.innerHTML = fig(T("Figure 5.4: 101 voters on a line", "Gambar 5.4: 101 pemilih di satu garis"), `<div class="pl"></div>` + K.slider("h1", T("candidate 1", "kandidat 1"), -50, 50, 1, a[0], "var(--p1)") + K.slider("h2", T("candidate 2", "kandidat 2"), -50, 50, 1, a[1], "var(--p2)") + `<div class="ctrl"><button class="go">▶ ${T("best-response race", "lomba respons terbaik")}</button></div><div class="readout o"></div>`, T("Each voter picks the closer candidate (grey = equal distance, splits).", "Tiap pemilih memilih kandidat yang lebih dekat (abu-abu = sama jauh, dibagi)."), true);
    const draw = () => {
      let v1 = 0, v2 = 0; const dots = [];
      for (let x = -50; x <= 50; x++) { const d1 = Math.abs(x - a[0]), d2 = Math.abs(x - a[1]); const c = d1 < d2 ? "var(--p1)" : d2 < d1 ? "var(--p2)" : "var(--mut)"; if (d1 < d2) v1++; else if (d2 < d1) v2++; else { v1 += .5; v2 += .5; } dots.push(`<rect x="${20 + (x + 50) * 4.2}" y="40" width="3.2" height="22" style="fill:${c}"/>`); }
      const X = x => 20 + (x + 50) * 4.2 + 1.6;
      $(".pl", st).innerHTML = K.svg(460, 110, dots.join("") + `<line x1="20" y1="70" x2="445" y2="70" style="stroke:var(--mut)"/>` + [-50, 0, 50].map(t => K.txt(X(t), 86, t, "var(--mut)", { size: 11 })).join("") +
        `<polygon points="${X(a[0])},36 ${X(a[0]) - 6},24 ${X(a[0]) + 6},24" style="fill:var(--p1)"/>` + K.txt(X(a[0]), 18, "1", "var(--p1)", { b: 1 }) + `<polygon points="${X(a[1])},74 ${X(a[1]) - 6},88 ${X(a[1]) + 6},88" style="fill:var(--p2)"/>` + K.txt(X(a[1]), 104, "2", "var(--p2)", { b: 1 }), 600);
      $(".h1v", st).textContent = a[0]; $(".h2v", st).textContent = a[1];
      $(".o", st).innerHTML = `<span class="k1">${T("votes for 1", "suara untuk 1")}: ${F(v1)}</span> · <span class="k2">${T("votes for 2", "suara untuk 2")}: ${F(v2)}</span> → ${v1 > v2 ? T("<b>1 wins</b>", "<b>1 menang</b>") : v2 > v1 ? T("<b>2 wins</b>", "<b>2 menang</b>") : T("<b>tie</b>", "<b>seri</b>")}`;
    };
    $(".h1", st).oninput = e => { a[0] = +e.target.value; draw(); }; $(".h2", st).oninput = e => { a[1] = +e.target.value; draw(); };
    $(".go", st).onclick = () => { clearInterval(timer); let t = 0; timer = setInterval(() => { if (!st.isConnected) return clearInterval(timer); const i = t % 2, j = 1 - i, aj = a[j];
      a[i] = aj > 0 ? aj - 1 : aj < 0 ? aj + 1 : 0; $(".h" + (i + 1), st).value = a[i]; draw(); t++; if (a[0] === 0 && a[1] === 0) clearInterval(timer); }, 120); };
    if (k === "ne" || k === "mvt") { a = [0, 0]; $(".h1", st).value = 0; $(".h2", st).value = 0; }
    draw();
  };

  /* ======================= Wrap-up ======================= */
  St["s-sum"] = (k, st) => St["s-n1"]("prop", st);

  St["s-ex"] = (k, st) => {
    let n = 2;
    st.innerHTML = fig(T("Share of clean air used up", "Bagian udara bersih yang terpakai"), `<div class="pl"></div>` + K.slider("nn", "n", 1, 30, 1, n) + `<div class="readout o"></div>`, T("Red = Nash total n/(n+1); green = optimum, always 1/2.", "Merah = total Nash n/(n+1); hijau = optimum, selalu 1/2."), true);
    const draw = () => {
      const pts = [...Array(30).keys()].map(i => ({ x: i + 1, y: (i + 1) / (i + 2), c: i + 1 === n ? "var(--acc)" : "var(--red)", r: i + 1 === n ? 6 : 3.5 }));
      $(".pl", st).innerHTML = PL({ x: [0, 31], y: [0, 1.05], w: 430, h: 240, xl: "n", yl: T("share of K used", "bagian K terpakai"), tx: [1, 10, 20, 30], ty: [0, .5, 1], hl: [{ y: .5, c: "var(--grn)", lab: T("optimum 1/2", "optimum 1/2") }, { y: 1, c: "var(--mut)", lab: "K" }], pts });
      $(".nnv", st).textContent = n;
      $(".o", st).innerHTML = `n = ${n}: k<sup>NE</sup> = K/${n + 1}, ${T("total", "total")} = ${n}/${n + 1} = <b>${f3(n / (n + 1))}</b>·K · k* = K/${2 * n}, ${T("total", "total")} = <b>0.5</b>·K`;
    };
    $(".nn", st).oninput = e => { n = +e.target.value; draw(); }; draw();
  };

  Deck.init();
})();
