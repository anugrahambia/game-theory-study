/* Leimar explainer (EN: index.html, ID: index_id.html): stage figures. Uses ../Tadelis/lib/deck.js + kit.js.
   Language comes from <html data-lang>; T(en, id) picks the string. The EN·ID button switches file, keeping #screen.step. */
(function () {
  const { $, $$ } = Deck, St = Deck.stage, K = Kit, fig = K.fig, PL = K.plot, svg = K.svg, txt = K.txt, box = K.box, arr = K.arr;
  const ID = document.documentElement.dataset.lang === "id", T = (e, i) => ID ? i : e;
  const f2 = x => Deck.fmt(x, 2), f3 = x => Deck.fmt(x, 3), f4 = x => Deck.fmt(x, 4);
  const ME = `<span class="tag t-me"></span>`;
  let timers = [];
  const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; };
  const stopAll = () => { timers.forEach(clearInterval); timers = []; };
  const S = (id, fn) => St[id] = (k, st, sec) => { stopAll(); fn(k, st, sec); };
  const mk = (st, title, body, cap) => { st.innerHTML = fig(title, body, cap, true); };
  const out = (el, html) => { el.innerHTML = html; K.tex(el); };
  const sv = (st, cl, v, d = 2) => { const e = $("." + cl + "v", st); if (e) e.textContent = Deck.fmt(v, d); };
  const good = s => `<b style="color:var(--grn)">${s}</b>`, bad = s => `<b style="color:var(--red)">${s}</b>`;

  /* ---------- sex-ratio model ---------- */
  const Bm = (xp, x) => [[(1 - xp) / (2 * (1 - x)), (1 - x) / (2 * x)], [xp / (2 * (1 - x)), .5]];
  const eig = M => { const [[a, b], [c, d]] = M, Tr = a + d, D = a * d - b * c, r = Math.sqrt(Math.max(0, Tr * Tr - 4 * D)); return [(Tr + r) / 2, (Tr - r) / 2]; };
  const lam = (xp, x) => eig(Bm(xp, x))[0];
  const Vp = (xp, x) => .5 * (1 - xp) / (1 - x) + .5 * xp / x;
  const matT = (M, o = {}) => `<table class="mat"><tr><th></th><th class="c kf">${T("from a female", "dari betina")}</th><th class="c km">${T("from a male", "dari jantan")}</th></tr>${M.map((r, i) => `<tr><th class="${i ? "km" : "kf"}">${i ? T("to males", "ke jantan") : T("to females", "ke betina")}</th>${r.map((v, j) => `<td class="${(o.hi || []).includes(j) ? "hi" : ""}">${typeof v === "string" ? v : f3(v)}</td>`).join("")}</tr>`).join("")}</table>`;
  const FEM = T("females", "betina"), MAL = T("males", "jantan");

  /* ===== 0: chapter map ===== */
  S("e0", (k, st) => {
    const P = ID ? [["① Pendahuluan", "hlm. 119–120", "mengapa biologi butuh teori permainan; rasio kelamin"], ["② Payoff, nilai reproduktif, dinamika", "hlm. 120–121", "MATEMATIKA INTI: matriks, nilai eigen, invasi mutan"], ["③ Strategi campuran di alam?", "hlm. 122", "dadu, gen, atau informasi"], ["④ Evolusi kerja sama", "hlm. 122–123", "gen dalam tubuh, tit for tat, bukti"], ["⑤ Evolusi sinyal", "hlm. 123–124", "prinsip handicap, lalat bermata tangkai"], ["⑥ Belajar", "hlm. 124", "produser–pemulung, burung pipit"]]
      : [["① Introduction", "pp. 119–120", "why biology needs game theory; the sex ratio"], ["② Payoffs, reproductive value, dynamics", "pp. 120–121", "THE CORE MATH: matrices, eigenvalues, mutant invasion"], ["③ Are there mixed strategies in nature?", "p. 122", "dice, genes, or information"], ["④ Evolution of cooperation", "pp. 122–123", "genes in a body, tit for tat, evidence"], ["⑤ Evolution of signalling", "pp. 123–124", "handicap principle, stalk-eyed flies"], ["⑥ Learning", "p. 124", "producer–scrounger, spice finches"]];
    let s = ""; P.forEach((p, i) => { const y = 14 + i * 62, hi = i === 1; s += box(20, y, 440, 50, "", hi ? "var(--acc)" : "var(--line)", { fill: hi ? "var(--hl)" : "var(--card)" }) + txt(34, y + 21, p[0], hi ? "var(--acc)" : "var(--fg)", { anc: "start", b: 1, size: 14 }) + txt(446, y + 21, p[1], "var(--mut)", { anc: "end", size: 12 }) + txt(34, y + 39, p[2], "var(--mut)", { anc: "start", size: 12 }); if (i < 5) s += arr(240, y + 50, 240, y + 62, "var(--mut)", { w: 1.6 }); });
    mk(st, T("Map of the article: six sections", "Peta artikel: enam bagian"), svg(480, 390, s, 560), T("Entry 12 of 37 in Durlauf &amp; Blume (2010), pp. 119–126. Section ② carries the heavy math: screens 5–14.", "Entri ke-12 dari 37 di buku Durlauf &amp; Blume (2010), hlm. 119–126. Bagian ② paling berat secara matematika; layar 5–14."));
  });

  /* ===== 1: application areas / Hawk–Dove ESS ===== */
  S("e1", (k, st) => {
    if (k === "map") return mk(st, T("Three big application areas", "Tiga bidang penerapan besar"), K.cards(ID ? [`<b>Perkelahian hewan</b><br>Maynard Smith &amp; Price (1973)<br>→ lahirnya konsep <b>ESS</b>`, `<b>Kerja sama</b><br>Trivers (1971)<br>→ bagian ④`, `<b>Sinyal</b><br>Grafen (1991)<br>jantan memberi tahu kualitasnya → bagian ⑤`, `<b>Ekonomi ↔ biologi</b><br>bertukar ide sejak 1970-an<br>(Hammerstein &amp; Hagen 2005)`]
      : [`<b>Animal fighting</b><br>Maynard Smith &amp; Price (1973)<br>→ birth of the <b>ESS</b> concept`, `<b>Cooperation</b><br>Trivers (1971)<br>→ section ④`, `<b>Signalling</b><br>Grafen (1991)<br>males advertise their quality → section ⑤`, `<b>Economics ↔ biology</b><br>trading ideas since the 1970s<br>(Hammerstein &amp; Hagen 2005)`], "all", 2));
    const HW = T("Hawk", "Elang"), DV = T("Dove", "Merpati");
    mk(st, T("Hawk–Dove: a mixed ESS ", "Elang–Merpati: ESS campuran ") + ME, K.slider("sv", T("prize V", "hadiah V"), 1, 10, .5, 2, "var(--grn)") + K.slider("sc", T("injury cost C", "biaya luka C"), 1, 12, .5, 4, "var(--red)") + K.slider("sp", T("share of Hawks p", "porsi Elang p"), 0, 1, .01, .3, "var(--acc)") + `<div class="pl"></div><div class="readout o"></div>`, T("Red line: Hawk payoff. Blue line: Dove payoff. The higher one spreads; arrows show where p moves.", "Garis merah: payoff Elang. Garis biru: payoff Merpati. Yang lebih tinggi menyebar; panah = arah perubahan p."));
    const go = () => {
      const V = +$(".sv", st).value, C = +$(".sc", st).value, p = +$(".sp", st).value, uE = q => q * (V - C) / 2 + (1 - q) * V, uM = q => (1 - q) * V / 2, ps = Math.min(1, V / C);
      sv(st, "sv", V, 1); sv(st, "sc", C, 1); sv(st, "sp", p);
      const lo = Math.min(uE(1), 0) - .5, hi = V + .5;
      $(".pl", st).innerHTML = PL({ x: [0, 1], y: [lo, hi], h: 240, tx: [0, .25, .5, .75, 1], ty: [Math.ceil(lo), 0, Math.floor(hi)], xl: T("share of Hawks p", "porsi Elang p"), yl: "payoff", f: [{ fn: uE, c: "var(--red)", lab: HW, lx: .05, anc: "start" }, { fn: uM, c: "var(--blu)", lab: DV, lx: .95 }], vl: [{ x: ps, c: "var(--grn)", lab: `p* = ${f2(ps)}`, left: ps > .7 }], pts: [{ x: p, y: uE(p), c: "var(--red)" }, { x: p, y: uM(p), c: "var(--blu)" }] });
      const d = uE(p) - uM(p);
      out($(".o", st), `\\(u(${T("H", "E")})=${f2(uE(p))}\\), \\(u(${T("D", "M")})=${f2(uM(p))}\\) → ${Math.abs(d) < .02 ? good(T("equal: nobody gains by switching (ESS)", "sama: tidak ada yang untung pindah (ESS)")) : d > 0 ? T("Hawks do better → p rises →", "Elang lebih untung → p naik →") : T("Doves do better → ← p falls", "Merpati lebih untung → ← p turun")}${V >= C ? T("<br>V ≥ C: Hawk always wins, the ESS is all Hawks.", "<br>V ≥ C: Elang selalu menang, ESS = semua Elang.") : ""}`);
    };
    $$("input", st).forEach(i => i.oninput = go); go();
  });

  /* ===== 2: strategies / random matching / playing the field ===== */
  S("e2", (k, st) => {
    if (k === "tab" || !k) return mk(st, T("Dictionary: economics ↔ biology", "Kamus ekonomi ↔ biologi"), ID
      ? `<table><tr><th>ekonomi (Tadelis)</th><th>biologi (Leimar)</th></tr><tr><td>pemain</td><td>individu (sebenarnya: gennya)</td></tr><tr><td>strategi</td><td>pola perilaku, aturan, atau strategi riwayat hidup (jantan/betina, bersayap/tidak)</td></tr><tr><td>payoff / utilitas</td><td>fitness Darwinian: sumbangan ke generasi berikutnya</td></tr><tr><td>pilihan rasional</td><td>seleksi alam (atau belajar, bagian ⑥)</td></tr><tr><td>ekuilibrium Nash</td><td>ESS / ekuilibrium evolusi</td></tr></table>`
      : `<table><tr><th>economics (Tadelis)</th><th>biology (Leimar)</th></tr><tr><td>player</td><td>individual (really: its genes)</td></tr><tr><td>strategy</td><td>behaviour pattern, rule, or life-history strategy (male/female, winged/wingless)</td></tr><tr><td>payoff / utility</td><td>Darwinian fitness: contribution to the next generation</td></tr><tr><td>rational choice</td><td>natural selection (or learning, section ⑥)</td></tr><tr><td>Nash equilibrium</td><td>ESS / evolutionary equilibrium</td></tr></table>`, T("Animals do not calculate; genes that produce higher payoffs become more common.", "Hewan tidak menghitung; gen yang menghasilkan payoff lebih tinggi menjadi lebih banyak."));
    if (k === "pf") {
      let s = ""; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI, x = 150 + 105 * Math.cos(a), y = 120 + 85 * Math.sin(a); s += `<circle cx="${x}" cy="${y}" r="9" style="fill:${i % 3 ? "var(--fem)" : "var(--mal)"}"/>` + arr(x, y, 150 + 40 * Math.cos(a), 120 + 32 * Math.sin(a), "var(--line)", { w: 1.2 }); }
      s += box(100, 98, 100, 44, T("population|average", "rata-rata|populasi"), "var(--acc)", { size: 12 }) + arr(210, 120, 300, 120, "var(--acc)") + box(305, 92, 160, 56, T("payoff of a son|depends on the|share of males", "payoff anak jantan|bergantung pada|porsi jantan"), "var(--acc)", { size: 12 });
      return mk(st, T("Playing the field", "Melawan seluruh populasi"), svg(480, 240, s, 560), T("No particular opponent: everyone feeds into one average, and that average sets the payoff.", "Tidak ada lawan tertentu: setiap individu menyumbang ke satu angka rata-rata, dan angka itu menentukan payoff."));
    }
    mk(st, T("Random matching: expected payoff = weighted average", "Pasangan acak: payoff harapan = rata-rata berbobot"), K.slider("sp", T("share of Hawks p", "porsi Elang p"), 0, 1, .05, .3, "var(--acc)") + `<div class="ctrl"><button class="re">↻ ${T("redraw pairs", "acak ulang pasangan")}</button></div><div class="pop"></div><div class="readout o"></div>`, T("V = 2, C = 4. Red = Hawk, blue = Dove. Lines = who meets whom this round.", "V = 2, C = 4. Merah = Elang, biru = Merpati. Garis = siapa bertemu siapa ronde ini."));
    const H = T("H", "E"), Dv = T("D", "M");
    const draw = () => {
      const p = +$(".sp", st).value, n = 20, h = Math.round(p * n), ids = [...Array(n).keys()].sort(() => Math.random() - .5); sv(st, "sp", p);
      let s = ""; const pos = i => [40 + (i % 10) * 44, 30 + Math.floor(i / 10) * 70];
      for (let j = 0; j < n; j += 2) { const [x1, y1] = pos(ids[j]), [x2, y2] = pos(ids[j + 1]); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--line);stroke-width:1.5"/>`; }
      for (let i = 0; i < n; i++) { const [x, y] = pos(i); s += `<circle cx="${x}" cy="${y}" r="11" style="fill:${i < h ? "var(--red)" : "var(--blu)"}"/>` + txt(x, y + 4, i < h ? H : Dv, "#fff", { size: 11, b: 1 }); }
      $(".pop", st).innerHTML = svg(470, 130, s, 520);
      const uE = p * -1 + (1 - p) * 2, uM = (1 - p) * 1;
      out($(".o", st), `\\(u(${H})=${f2(p)}\\cdot(-1)+${f2(1 - p)}\\cdot2=${f2(uE)}\\)<br>\\(u(${Dv})=${f2(p)}\\cdot0+${f2(1 - p)}\\cdot1=${f2(uM)}\\) → ${Math.abs(uE - uM) < .01 ? good(T("equal (p = V/C = 0.5)", "sama (p = V/C = 0.5)")) : uE > uM ? T("Hawks spread", "Elang menyebar") : T("Doves spread", "Merpati menyebar")}`);
    };
    $(".sp", st).oninput = draw; $(".re", st).onclick = draw; draw();
  });

  /* ===== 3: feedback loop / sex ratio ===== */
  S("e3", (k, st) => {
    if (k === "loop" || !k) {
      const s = box(170, 10, 150, 44, T("strategies|(mix in the population)", "strategi|(campuran di populasi)"), "var(--acc)", { size: 12 }) + box(330, 110, 140, 44, T("state of population|(e.g. share of males)", "keadaan populasi|(mis. porsi jantan)"), "var(--blu)", { size: 12 }) + box(170, 210, 150, 44, T("payoff of each|strategy", "payoff tiap|strategi"), "var(--grn)", { size: 12 }) + box(10, 110, 140, 44, T("natural selection", "seleksi alam"), "var(--pur)", { size: 12 }) +
        arr(320, 40, 390, 108, "var(--mut)") + arr(390, 156, 322, 228, "var(--mut)") + arr(170, 232, 82, 156, "var(--mut)") + arr(82, 108, 168, 34, "var(--mut)") + txt(245, 140, T("feedback loop", "lingkaran umpan balik"), "var(--acc)", { b: 1 });
      return mk(st, T("Why game theory is needed", "Mengapa butuh teori permainan"), svg(480, 264, s, 560), T("If payoffs did not depend on the population, the right-hand arrow would vanish and the problem would be plain optimisation.", "Jika payoff tidak bergantung pada populasi, panah kanan hilang dan soalnya jadi optimasi biasa."));
    }
    mk(st, T("The rarer sex pays", "Jenis kelamin yang langka lebih untung"), K.slider("sm", T("share of males", "porsi jantan"), .05, .95, .01, .2, "var(--mal)") + `<div class="pl"></div><div class="readout o"></div>`, T("100 adults, 300 offspring. Each offspring is counted once through its mother and once through its father.", "100 dewasa, 300 anak. Setiap anak dihitung sekali lewat ibunya dan sekali lewat ayahnya."));
    const go = () => {
      const m = +$(".sm", st).value, Nm = 100 * m, Nf = 100 - Nm, pm = 300 / Nm, pf = 300 / Nf; sv(st, "sm", m);
      $(".pl", st).innerHTML = PL({ x: [0, 2], y: [0, Math.max(8, Math.min(30, Math.max(pm, pf) + 1))], h: 220, tx: [], ty: [0, 5, 10, 15, 20, 25, 30], yl: T("offspring per individual", "anak per individu"), bars: [{ x0: .2, x1: .8, y: pf, c: "var(--fem)", lab: `${FEM}: ${f2(pf)}` }, { x0: 1.2, x1: 1.8, y: pm, c: "var(--mal)", lab: `${MAL}: ${f2(pm)}` }] });
      out($(".o", st), `\\(N_f=${f2(Nf)}\\), \\(N_m=${f2(Nm)}\\). ${T("A son is worth", "Anak jantan bernilai")} \\(N_f/N_m=${f2(Nf / Nm)}\\)× ${T("a daughter", "anak betina")} → ${Math.abs(m - .5) < .006 ? good(T("50 : 50, both worth the same", "50 : 50, keduanya sama nilainya")) : m < .5 ? T("mothers making <span class='km'>more sons</span> win", "induk yang melahirkan <span class='km'>lebih banyak jantan</span> menang") : T("mothers making <span class='kf'>more daughters</span> win", "induk yang melahirkan <span class='kf'>lebih banyak betina</span> menang")}`);
    };
    $(".sm", st).oninput = go; go();
  });

  /* ===== 4: life cycle / iteration ===== */
  const A0 = [[.4, .8], [.6, .3]];
  const cycleSVG = () => svg(480, 210, `<circle cx="120" cy="110" r="44" style="fill:var(--card);stroke:var(--fem);stroke-width:3"/><circle cx="360" cy="110" r="44" style="fill:var(--card);stroke:var(--mal);stroke-width:3"/>` + txt(120, 115, FEM, "var(--fem)", { b: 1, size: 15 }) + txt(360, 115, MAL, "var(--mal)", { b: 1, size: 15 }) +
      `<path d="M165,95 Q240,55 315,95" style="fill:none;stroke:var(--fem);stroke-width:2.2"/>` + arr(305, 90, 316, 96, "var(--fem)") + txt(240, 62, T("a_mf (female → male)", "a_mf (betina → jantan)"), "var(--fem)", { size: 12 }) +
      `<path d="M315,127 Q240,167 165,127" style="fill:none;stroke:var(--mal);stroke-width:2.2"/>` + arr(176, 132, 164, 126, "var(--mal)") + txt(240, 168, T("a_fm (male → female)", "a_fm (jantan → betina)"), "var(--mal)", { size: 12 }) +
      `<path d="M95,72 C70,20 170,20 145,72" style="fill:none;stroke:var(--fem);stroke-width:2.2"/>` + arr(150, 62, 145, 72, "var(--fem)") + txt(120, 22, "a_ff", "var(--fem)", { size: 12 }) +
      `<path d="M335,148 C310,200 410,200 385,148" style="fill:none;stroke:var(--mal);stroke-width:2.2"/>` + arr(330, 158, 335, 148, "var(--mal)") + txt(360, 204, "a_mm", "var(--mal)", { size: 12 }), 560);
  const iterW = (st, M, title, cap) => {
    mk(st, title, `<div class="ctrl"><button class="pl0">${T("▶ play", "▶ putar")}</button><button class="st0">${T("one step", "satu langkah")}</button><button class="rs0">${T("reset", "ulang")}</button></div><div class="pp"></div><div class="readout o"></div>`, cap);
    let t = 0, n = [[100, 50]], tm = null;
    const draw = () => {
      const Tm = Math.max(12, n.length - 1), mx = Math.max(...n.flat()) * 1.1, bars = [];
      n.forEach((v, i) => { bars.push({ x0: i - .38, x1: i, y: v[0], c: "var(--fem)" }, { x0: i, x1: i + .38, y: v[1], c: "var(--mal)" }); });
      $(".pp", st).innerHTML = PL({ x: [-.6, Tm + .6], y: [0, mx], h: 210, tx: [...Array(Tm + 1).keys()].filter(i => i % 2 === 0), ty: [0, Math.round(mx / 2), Math.round(mx)], xl: T("time step t", "langkah waktu t"), bars });
      const c = n[t], g = t ? (c[0] + c[1]) / (n[t - 1][0] + n[t - 1][1]) : null;
      out($(".o", st), `t = <b>${t}</b>: \\(n=(${f2(c[0])},\\ ${f2(c[1])})\\) · ${T("share female", "porsi betina")} <b>${f3(c[0] / (c[0] + c[1]))}</b>${g ? ` · total ×<b>${f3(g)}</b>` : ""}`);
    };
    const step = () => { const c = n[t]; n.push([M[0][0] * c[0] + M[0][1] * c[1], M[1][0] * c[0] + M[1][1] * c[1]]); t++; draw(); if (t >= 14 && tm) { clearInterval(tm); tm = null; } };
    $(".st0", st).onclick = () => { if (t < 14) step(); };
    $(".rs0", st).onclick = () => { t = 0; n = [[100, 50]]; draw(); };
    $(".pl0", st).onclick = () => { if (tm) return; if (t >= 14) { t = 0; n = [[100, 50]]; } tm = every(step, 450); };
    draw();
  };
  S("e4", (k, st) => {
    if (k === "cyc" || !k) return mk(st, T("Two classes, four arrows", "Dua kelas, empat panah"), cycleSVG() + `<div class="readout">${T("Arrow \\(a_{ij}\\): what <b>one</b> individual of class \\(j\\) contributes to class \\(i\\) per step. <b>Column = from, row = to.</b>", "Panah \\(a_{ij}\\): sumbangan <b>satu</b> individu kelas \\(j\\) ke kelas \\(i\\) per langkah. <b>Kolom = dari, baris = ke.</b>")}<br>\\(A=\\begin{pmatrix}a_{ff}&amp;a_{fm}\\\\a_{mf}&amp;a_{mm}\\end{pmatrix}\\)</div>`);
    iterW(st, A0, T("Iterate \\(n(t+1)=A\\,n(t)\\) with \\(A=\\begin{pmatrix}0.4&0.8\\\\0.6&0.3\\end{pmatrix}\\) ", "Ulangi \\(n(t+1)=A\\,n(t)\\) dengan \\(A=\\begin{pmatrix}0.4&0.8\\\\0.6&0.3\\end{pmatrix}\\) ") + ME, `<span class="kf">■</span> ${FEM} <span class="km">■</span> ${MAL} · ${T("start", "awal")} (100, 50)`);
  });

  /* ===== 5: eigenvalues ===== */
  S("e5", (k, st) => {
    mk(st, T("Eigenvalues of a matrix you choose", "Nilai eigen dari matriks pilihanmu"), K.slider("a", T("a₁₁ (female→female)", "a₁₁ (betina→betina)"), 0, 1, .05, .4, "var(--fem)") + K.slider("b", T("a₁₂ (male→female)", "a₁₂ (jantan→betina)"), 0, 1.5, .05, .8, "var(--fem)") + K.slider("c", T("a₂₁ (female→male)", "a₂₁ (betina→jantan)"), 0, 1.5, .05, .6, "var(--mal)") + K.slider("d", T("a₂₂ (male→male)", "a₂₂ (jantan→jantan)"), 0, 1, .05, .3, "var(--mal)") + `<div class="pl"></div><div class="readout o"></div>`, k === "poly" ? T("Parabola p(λ) = λ² − trace·λ + det. Orange dot = leading eigenvalue.", "Parabola p(λ) = λ² − trace·λ + det. Titik oranye = nilai eigen utama.") : T("Dots: share of females at each step (from (100, 50)). Dashed line: the share given by the eigenvector w.", "Titik: porsi betina tiap langkah (dari (100, 50)). Garis putus-putus: porsi menurut vektor eigen w."));
    const go = () => {
      const a = +$(".a", st).value, b = +$(".b", st).value, c = +$(".c", st).value, d = +$(".d", st).value; ["a", "b", "c", "d"].forEach(z => sv(st, z, +$("." + z, st).value));
      const [l1, l2] = eig([[a, b], [c, d]]), wf = b > 1e-9 ? b / (b + (l1 - a)) : (Math.abs(l1 - a) < 1e-9 ? 1 : 0), Tr = a + d, De = a * d - b * c;
      if (k === "poly") {
        const p = l => l * l - Tr * l + De;
        $(".pl", st).innerHTML = PL({ x: [-1.2, 2.2], y: [-1.2, 3], h: 230, tx: [-1, 0, 1, 2], ty: [-1, 0, 1, 2, 3], xl: "λ", yl: "p(λ)", f: [{ fn: p, c: "var(--blu)" }], vl: [{ x: 1, c: "var(--mut)", lab: "λ = 1" }], pts: [{ x: l1, y: 0, c: "var(--acc)", lab: `λ₁ = ${f3(l1)}` }, { x: l2, y: 0, c: "var(--mut)", r: 4, lab: `λ₂ = ${f3(l2)}`, dy: 18 }] });
      } else {
        let n = [100, 50], pts = []; for (let t = 0; t <= 15; t++) { pts.push({ x: t, y: n[0] / (n[0] + n[1]), c: "var(--fem)", r: 4 }); n = [a * n[0] + b * n[1], c * n[0] + d * n[1]]; }
        $(".pl", st).innerHTML = PL({ x: [0, 15], y: [0, 1], h: 210, tx: [0, 5, 10, 15], ty: [0, .5, 1], xl: T("step t", "langkah t"), yl: T("share female", "porsi betina"), hl: [{ y: wf, c: "var(--acc)", lab: `w: ${f3(wf)}` }], pts });
      }
      out($(".o", st), `trace \\(=${f2(Tr)}\\), det \\(=${f3(De)}\\) → \\(\\lambda_1=${f3(l1)}\\), \\(\\lambda_2=${f3(l2)}\\)<br>${T("long-run share female", "porsi betina jangka panjang")} \\(=${f3(wf)}\\) · ${T("population", "populasi")} ${l1 > 1.0005 ? T("<b>grows</b>", "<b>tumbuh</b>") : l1 < .9995 ? T("<b>shrinks</b>", "<b>menyusut</b>") : T("<b>stationary</b>", "<b>diam</b>")}`);
    };
    $$("input", st).forEach(i => i.oninput = go); go();
  });

  /* ===== 6: the sex-ratio matrix ===== */
  S("e6", (k, st) => {
    mk(st, T("Matrix A for the x you choose", "Matriks A untuk x pilihanmu"), K.slider("x", T("x = Pr(son)", "x = Pr(anak jantan)"), .05, .95, .01, .3, "var(--mal)") + `<div class="mt"></div><div class="readout o"></div>`, T("Uses b = 1/(1−x) and q = (1−x)/x (derived on the next screen). The column being discussed is highlighted.", "Memakai b = 1/(1−x) dan q = (1−x)/x (diturunkan di layar berikut). Kolom yang sedang dibahas disorot."));
    const go = () => {
      const x = +$(".x", st).value, b = 1 / (1 - x), q = (1 - x) / x; sv(st, "x", x);
      const M = [[.5 * (1 - x) * b, .5 * (1 - x) * b * q], [.5 * x * b, .5 * x * b * q]], hi = { hi: k === "f" ? [0] : k === "m" ? [1] : [] };
      $(".mt", st).innerHTML = matT([["\\(0.5(1-x)b\\)", "\\(0.5(1-x)bq\\)"], ["\\(0.5xb\\)", "\\(0.5xbq\\)"]], hi) + matT(M, hi);
      K.tex($(".mt", st));
      out($(".o", st), T(`\\(b=${f3(b)}\\) offspring per female, \\(bq=${f3(b * q)}\\) per male.<br>Female column: \\(${f3(b)}\\) offspring, \\(${f2(1 - x)}\\) daughters and \\(${f2(x)}\\) sons, times ½.`, `\\(b=${f3(b)}\\) anak per betina, \\(bq=${f3(b * q)}\\) anak per jantan.<br>Kolom betina: \\(${f3(b)}\\) anak, \\(${f2(1 - x)}\\) betina dan \\(${f2(x)}\\) jantan, dikali ½.`));
    };
    $(".x", st).oninput = go; go();
  });

  /* ===== 7: q, b and B(x,x) w = w ===== */
  S("e7", (k, st) => {
    mk(st, T("Check: \\(B(x,x)\\,w=w\\)", "Cek: \\(B(x,x)\\,w=w\\)"), K.slider("x", T("x = Pr(son)", "x = Pr(anak jantan)"), .05, .95, .01, .3, "var(--mal)") + `<div class="mt"></div><div class="readout o"></div>`, T("For every x the resident population is stationary: λ = 1 and its composition is w = (1−x, x).", "Untuk setiap x, populasi residen diam: λ = 1 dan komposisinya w = (1−x, x)."));
    const go = () => {
      const x = +$(".x", st).value, q = (1 - x) / x, b = 1 / (1 - x), B = Bm(x, x), w = [1 - x, x], Bw = [B[0][0] * w[0] + B[0][1] * w[1], B[1][0] * w[0] + B[1][1] * w[1]]; sv(st, "x", x);
      $(".mt", st).innerHTML = matT(B);
      out($(".o", st), `\\(q=\\frac{1-x}{x}=${f3(q)}\\) · \\(b=\\frac{1}{1-x}=${f3(b)}\\)<br>\\(w=(${f2(w[0])},\\ ${f2(w[1])})\\) · \\(Bw=(${f3(Bw[0])},\\ ${f3(Bw[1])})\\) ✓<br>${T("eigenvalues", "nilai eigen")}: \\(${f3(eig(B)[0])}\\) ${T("and", "dan")} \\(${f3(eig(B)[1])}\\)`);
    };
    $(".x", st).oninput = go; go();
  });

  /* ===== 8: resident vs mutant matrix ===== */
  S("e8", (k, st) => {
    mk(st, T("Resident \\(B(x,x)\\) vs mutant \\(B(x',x)\\)", "Residen \\(B(x,x)\\) vs mutan \\(B(x',x)\\)"), K.slider("x", T("residents x", "residen x"), .05, .95, .01, .3, "var(--fg)") + K.slider("xp", T("mutant x′", "mutan x′"), 0, 1, .01, .45, "var(--acc)") + `<div class="mt"></div><div class="readout o"></div>`, T("Only the female column (highlighted) differs.", "Hanya kolom betina (disorot) yang berbeda."));
    const go = () => {
      const x = +$(".x", st).value, xp = +$(".xp", st).value; sv(st, "x", x); sv(st, "xp", xp);
      const L = lam(xp, x);
      $(".mt", st).innerHTML = `<div class="duo"><div><b>${T("resident", "residen")}</b>${matT(Bm(x, x))}</div><div><b style="color:var(--acc)">${T("mutant", "mutan")}</b>${matT(Bm(xp, x), { hi: [0] })}</div></div>`;
      out($(".o", st), `λ ${T("resident", "residen")} = <b>1</b> · λ ${T("mutant", "mutan")} = <b>${f4(L)}</b> → ${L > 1 + 1e-9 ? good(T("the mutant grows (invades)", "mutan tumbuh (menginvasi)")) : L < 1 - 1e-9 ? bad(T("the mutant dies out", "mutan punah")) : T("neutral", "netral")}`);
    };
    $$("input", st).forEach(i => i.oninput = go); go();
  });

  /* ===== 9: p(λ) parabola ===== */
  S("e9", (k, st) => {
    mk(st, T("Why \\(p(1)&lt;0\\) means \\(\\lambda&gt;1\\)", "Mengapa \\(p(1)&lt;0\\) berarti \\(\\lambda&gt;1\\)"), K.slider("x", T("residents x", "residen x"), .05, .95, .01, .3, "var(--fg)") + K.slider("xp", T("mutant x′", "mutan x′"), 0, 1, .01, .45, "var(--acc)") + `<div class="pl"></div><div class="readout o"></div>`, T("The parabola opens upwards. If it is below zero at λ = 1, its larger root lies to the right of 1.", "Parabola terbuka ke atas. Jika di bawah nol pada λ = 1, akar terbesarnya ada di kanan 1."));
    const go = () => {
      const x = +$(".x", st).value, xp = +$(".xp", st).value, a = (1 - xp) / (2 * (1 - x)), cd = xp / (4 * x), p = l => l * l - (a + .5) * l + (a / 2 - cd), L = lam(xp, x), V = Vp(xp, x); sv(st, "x", x); sv(st, "xp", xp);
      $(".pl", st).innerHTML = PL({ x: [-.6, 1.8], y: [-.5, 1.6], h: 240, tx: [-.5, 0, .5, 1, 1.5], ty: [-.4, 0, .4, .8, 1.2, 1.6], xl: "λ", yl: "p(λ)", f: [{ fn: p, c: "var(--blu)" }], vl: [{ x: 1, c: "var(--mut)", lab: "λ = 1" }], pts: [{ x: 1, y: p(1), c: p(1) < -1e-9 ? "var(--grn)" : "var(--red)", lab: `p(1) = ${f3(p(1))}`, dx: 8, dy: p(1) < 0 ? 18 : -10 }, { x: Math.min(1.8, L), y: 0, c: "var(--acc)", lab: `λ = ${f3(L)}`, dy: -12 }] });
      out($(".o", st), `\\(a=${f3(a)}\\), \\(2cd=${f3(2 * cd)}\\), \\(V=a+2cd=${f3(V)}\\)<br>\\(p(1)=\\tfrac12(1-V)=${f3(p(1))}\\) → ${L > 1 + 1e-9 ? good(T("λ > 1: invades", "λ > 1: menginvasi")) : L < 1 - 1e-9 ? bad(T("λ < 1: dies out", "λ < 1: punah")) : T("λ = 1: neutral", "λ = 1: netral")}`);
    };
    $$("input", st).forEach(i => i.oninput = go); go();
  });

  /* ===== 10: invasion curve, evolution, PIP ===== */
  S("e10", (k, st) => {
    if (k === "pip") {
      const N = 40, cell = 7, o = 40; let s = "";
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + .5) / N, xp = (j + .5) / N, inv = (xp - x) * (1 - 2 * x) > 0, book = inv && ((x < .5 && xp > x) || (xp < x && xp > .5)); if (inv) s += `<rect x="${o + i * cell}" y="${o + (N - 1 - j) * cell}" width="${cell}" height="${cell}" style="fill:${book ? "var(--grn)" : "var(--red)"};opacity:${book ? .55 : .75}"/>`; }
      const lg = (y, t, c = "var(--fg)") => txt(370, y, t, c, { anc: "start", size: 12 });
      s += `<rect x="${o}" y="${o}" width="${N * cell}" height="${N * cell}" style="fill:none;stroke:var(--mut)"/><line x1="${o}" y1="${o + N * cell}" x2="${o + N * cell}" y2="${o}" style="stroke:var(--mut);stroke-dasharray:4 3"/><line x1="${o + N * cell / 2}" y1="${o}" x2="${o + N * cell / 2}" y2="${o + N * cell}" style="stroke:var(--acc);stroke-width:2"/>` +
        txt(o + N * cell / 2, o + N * cell + 22, T("residents x", "residen x"), "var(--fg)") + txt(o, o + N * cell + 14, "0", "var(--mut)", { size: 11 }) + txt(o + N * cell, o + N * cell + 14, "1", "var(--mut)", { size: 11 }) + txt(o + N * cell / 2, o + N * cell + 36, "0.5", "var(--acc)", { size: 11 }) + `<text x="14" y="${o + N * cell / 2}" transform="rotate(-90 14 ${o + N * cell / 2})" text-anchor="middle" style="fill:var(--fg)" font-size="13">${T("mutant x′", "mutan x′")}</text>` +
        `<rect x="350" y="70" width="14" height="14" style="fill:var(--grn);opacity:.55"/>` + lg(82, T("invades, and the", "menginvasi; kalimat")) + lg(98, T("book says so", "buku menyebutnya")) + `<rect x="350" y="122" width="14" height="14" style="fill:var(--red);opacity:.75"/>` + lg(134, T("invades, but the", "menginvasi, tapi")) + lg(150, T("printed \"if x′ > 0.5\"", "\"jika x′ > 0.5\"")) + lg(166, T("misses it", "melewatkannya")) + lg(200, T("blank: mutant dies out", "kosong: mutan punah"), "var(--mut)") + lg(230, T("orange line x = 0.5:", "garis oranye x = 0.5:"), "var(--acc)") + lg(246, T("no invaders", "tak ada penginvasi"), "var(--acc)");
      return mk(st, T("Invasion map: each cell = a pair (residents x, mutant x′)", "Peta invasi: setiap sel = pasangan (residen x, mutan x′)"), svg(500, 370, s, 600), T("Dashed diagonal: x′ = x. Red cells = cases the printed sentence misses (misprint).", "Diagonal putus-putus: x′ = x. Sel merah = kasus yang terlewat oleh kalimat buku (salah cetak)."));
    }
    const EV = T("▶ evolve: many small mutations", "▶ evolusi: banyak mutasi kecil");
    mk(st, T("Does the mutant invade? \\(\\lambda(x',x)\\) for every mutant", "Apakah mutan menginvasi? \\(\\lambda(x',x)\\) untuk setiap mutan"), K.slider("x", T("residents x", "residen x"), .05, .95, .01, .3, "var(--fg)") + K.slider("xp", T("mutant x′", "mutan x′"), 0, 1, .01, .45, "var(--acc)") + `<div class="ctrl"><button class="ev">${EV}</button></div><div class="pl"></div><div class="readout o"></div>`, T("Green shading: mutants that invade. Evolve = repeatedly try a nearby mutant, keep it if λ > 1. Orange dots at the bottom = the residents' path.", "Arsiran hijau: mutan yang menginvasi. Evolusi = berulang kali coba mutan di dekatnya, simpan jika λ > 1. Titik oranye di bawah = jejak residen."));
    let path = [], tm = null;
    const go = () => {
      const x = +$(".x", st).value, xp = +$(".xp", st).value, L = lam(xp, x); sv(st, "x", x); sv(st, "xp", xp);
      $(".pl", st).innerHTML = PL({ x: [0, 1], y: [.8, 1.25], h: 235, tx: [0, .25, .5, .75, 1], ty: [.8, 1, 1.2], xl: T("mutant strategy x′", "strategi mutan x′"), yl: "λ(x′, x)", f: [{ fn: z => lam(z, x), c: "var(--acc)" }], hl: [{ y: 1, c: "var(--mut)", lab: "λ = 1" }], rect: Math.abs(x - .5) < .005 ? [] : [{ x0: x < .5 ? x : 0, x1: x < .5 ? 1 : x, y0: 1, y1: 1.25, c: "var(--grn)", op: .16 }], vl: [{ x, c: "var(--fg)", lab: T("residents", "residen"), dy: 150, left: x > .6 }], pts: [{ x: xp, y: Math.min(1.25, L), c: L > 1 + 1e-9 ? "var(--grn)" : "var(--red)", lab: `λ = ${f3(L)}`, dx: xp > .7 ? -70 : 8 }].concat(path.map(p => ({ x: p, y: .82, r: 3, c: "var(--acc)" }))) });
      out($(".o", st), `\\((x'-x)(1-2x)=(${f2(xp - x)})(${f2(1 - 2 * x)})=${f3((xp - x) * (1 - 2 * x))}\\) → λ = <b>${f4(L)}</b>: ${L > 1 + 1e-9 ? good(T("the mutant spreads", "mutan menyebar")) : L < 1 - 1e-9 ? bad(T("the mutant dies out", "mutan punah")) : T("neutral", "netral")}${Math.abs(x - .5) < .02 ? T(" · at x ≈ 0.5 nothing can invade", " · di x ≈ 0.5 tak ada yang bisa menginvasi") : ""}`);
    };
    $(".x", st).oninput = () => { path = []; go(); }; $(".xp", st).oninput = go;
    $(".ev", st).onclick = () => {
      if (tm) { clearInterval(tm); tm = null; $(".ev", st).textContent = EV; return; }
      $(".ev", st).textContent = T("❚❚ stop", "❚❚ berhenti"); path = []; let n = 0;
      tm = every(() => { let x = +$(".x", st).value; const xp = Math.min(.99, Math.max(.01, x + (Math.random() - .5) * .07)); if (lam(xp, x) > 1) x = xp; path.push(x); $(".x", st).value = x; $(".xp", st).value = xp; go(); if (++n > 90) { clearInterval(tm); tm = null; $(".ev", st).textContent = T("▶ evolve again", "▶ evolusi lagi"); } }, 90);
    };
    go();
  });

  /* ===== 11: reproductive value ===== */
  S("e11", (k, st) => {
    mk(st, T("Reproductive value \\(v=\\tfrac12\\bigl(\\tfrac1{1-x},\\tfrac1x\\bigr)\\)", "Nilai reproduktif \\(v=\\tfrac12\\bigl(\\tfrac1{1-x},\\tfrac1x\\bigr)\\)"), K.slider("x", T("x = share of males", "x = porsi jantan"), .05, .95, .01, .3, "var(--mal)") + `<div class="pl"></div><div class="readout o"></div>`, T("Bars = value of one individual. The rarer sex is worth more; at x = 0.5 both equal 1.", "Batang = nilai satu individu. Yang langka lebih berharga; di x = 0.5 keduanya 1."));
    const go = () => {
      const x = +$(".x", st).value, vf = .5 / (1 - x), vm = .5 / x, B = Bm(x, x), vB = [vf * B[0][0] + vm * B[1][0], vf * B[0][1] + vm * B[1][1]]; sv(st, "x", x);
      $(".pl", st).innerHTML = PL({ x: [0, 2], y: [0, 5.5], h: 220, tx: [], ty: [0, 1, 2, 3, 4, 5], yl: T("value per individual", "nilai per individu"), hl: [{ y: 1, c: "var(--mut)", lab: "1" }], bars: [{ x0: .2, x1: .8, y: Math.min(5.5, vf), c: "var(--fem)", lab: `v_f = ${f3(vf)}` }, { x0: 1.2, x1: 1.8, y: Math.min(5.5, vm), c: "var(--mal)", lab: `v_m = ${f3(vm)}` }] });
      out($(".o", st), `\\(vB=(${f3(vB[0])},\\ ${f3(vB[1])})=v\\) ✓ · \\(v\\cdot w=${f3(vf * (1 - x) + vm * x)}\\) ✓<br>${T("one male is worth", "seekor jantan bernilai")} \\(v_m/v_f=${f2(vm / vf)}\\)× ${T("one female (= \\(q\\))", "seekor betina (= \\(q\\))")}`);
    };
    $(".x", st).oninput = go; go();
  });

  /* ===== 12: V(x', x) ===== */
  S("e12", (k, st) => {
    mk(st, T("A mother's payoff \\(V(x',x)\\)", "Payoff seekor induk \\(V(x',x)\\)"), K.slider("x", T("residents x", "residen x"), .05, .95, .01, .3, "var(--fg)") + `<div class="pl"></div><div class="readout o"></div>`, T("V is linear in x′. Its slope (1−2x)/(2x(1−x)) tells which way selection pushes.", "V linear dalam x′. Kemiringannya (1−2x)/(2x(1−x)) menentukan ke mana seleksi mendorong."));
    const go = () => {
      const x = +$(".x", st).value, V = z => Vp(z, x), sl = (1 - 2 * x) / (2 * x * (1 - x)), br = Math.abs(x - .5) < .006 ? null : x < .5 ? 1 : 0; sv(st, "x", x);
      $(".pl", st).innerHTML = PL({ x: [0, 1], y: [0, 2.6], h: 230, tx: [0, .25, .5, .75, 1], ty: [0, .5, 1, 1.5, 2, 2.5], xl: T("x′ = her own share of sons", "x′ = porsi jantan miliknya sendiri"), yl: "V(x′, x)", f: [{ fn: V, c: "var(--acc)" }], hl: [{ y: 1, c: "var(--mut)", lab: "V = 1" }], pts: [{ x, y: 1, c: "var(--fg)", lab: "x′ = x", dy: 18 }].concat(br === null ? [] : [{ x: br, y: V(br), c: "var(--grn)", lab: T("best response", "respons terbaik"), dx: br ? -100 : 8 }]) });
      out($(".o", st), `${T("all daughters", "semua betina")}: \\(V(0,x)=${f3(V(0))}\\) · ${T("all sons", "semua jantan")}: \\(V(1,x)=${f3(V(1))}\\)<br>\\(\\partial V/\\partial x'=${f3(sl)}\\) → ${br === null ? good(T("0: indifferent, equilibrium", "0: indiferen, ekuilibrium")) : br ? T("selection pushes towards <span class='km'>more sons</span>", "seleksi mendorong ke <span class='km'>lebih banyak jantan</span>") : T("selection pushes towards <span class='kf'>more daughters</span>", "seleksi mendorong ke <span class='kf'>lebih banyak betina</span>")}`);
    };
    $(".x", st).oninput = go; go();
  });

  /* ===== 13: stable / cycle / chaos, adaptive dynamics ===== */
  S("e13", (k, st) => {
    if (k === "ad") {
      const curves = [.05, .15, .3, .7, .85, .95].map(x0 => ({ fn: (() => { const xs = [x0]; for (let i = 1; i <= 400; i++) { const x = xs[i - 1]; xs.push(Math.min(.999, Math.max(.001, x + .01 * (1 - 2 * x) / (4 * x * (1 - x))))); } return t => xs[Math.min(400, Math.round(t * 10))]; })(), c: x0 < .5 ? "var(--mal)" : "var(--fem)", w: 2 }));
      return mk(st, T("Adaptive dynamics: ", "Adaptive dynamics: ") + "\\(\\dot x\\propto\\partial\\lambda/\\partial x'\\) " + ME, `<div class="pl">${PL({ x: [0, 40], y: [0, 1], h: 240, tx: [0, 10, 20, 30, 40], ty: [0, .25, .5, .75, 1], xl: T("evolutionary time", "waktu evolusi"), yl: T("x (share of sons)", "x (porsi jantan)"), f: curves, hl: [{ y: .5, c: "var(--acc)", lab: "x = 0.5" }] })}</div>`, T("Six different starting points; all head to 0.5. The slope of mutant fitness becomes the 'speed' of the trait.", "Enam titik awal yang berbeda; semuanya menuju 0.5. Kemiringan fitness mutan menjadi 'kecepatan' sifat."));
    }
    const R = [["stable", "stabil", 2.8], ["cycle", "siklus", 3.2], ["chaos", "kacau", 3.9]];
    let mode = 0;
    mk(st, T("Stable, cycle, chaos ", "Stabil, siklus, kacau ") + ME, `<div class="ctrl">${R.map((m, i) => `<button data-m="${i}">${T(m[0], m[1])}</button>`).join("")}</div><div class="pl"></div><div class="readout o"></div>`, T("N(t+1) = r·N(t)·(1 − N(t)), from N(0) = 0.1. Only to show what the three words mean.", "N(t+1) = r·N(t)·(1 − N(t)), dari N(0) = 0.1. Hanya untuk menunjukkan arti tiga kata itu."));
    const go = () => {
      const r = R[mode][2]; let N = .1, pts = []; for (let t = 0; t <= 40; t++) { pts.push({ x: t, y: N, c: "var(--acc)", r: 3 }); N = r * N * (1 - N); }
      $$("button[data-m]", st).forEach(b => b.classList.toggle("on", +b.dataset.m === mode));
      $(".pl", st).innerHTML = PL({ x: [0, 40], y: [0, 1], h: 220, tx: [0, 10, 20, 30, 40], ty: [0, .5, 1], xl: T("generation", "generasi"), yl: T("population size", "ukuran populasi"), pts, segs: pts.slice(1).map((p, i) => ({ x1: pts[i].x, y1: pts[i].y, x2: p.x, y2: p.y, c: "var(--line)", w: 1 })) });
      out($(".o", st), [T("Settles at one state → there is one stationary matrix, so reproductive value can be used.", "Menetap di satu keadaan → ada satu matriks stasioner, jadi nilai reproduktif bisa dipakai."), T("Jumps between two sizes → there is no single stationary state.", "Melompat di antara dua ukuran → tak ada satu keadaan stasioner."), T("Never repeats → reproductive value cannot be defined the same way; explicit dynamics are needed.", "Tak pernah berulang → nilai reproduktif tak bisa didefinisikan dengan cara yang sama; perlu dinamika eksplisit.")][mode]);
    };
    $$("button[data-m]", st).forEach(b => b.onclick = () => { mode = +b.dataset.m; go(); }); go();
  });

  /* ===== 14: mixed / polymorphism / conditional; purification ===== */
  S("e14", (k, st) => {
    if (k === "pur") {
      mk(st, T("Purification: a threshold replaces the dice", "Purifikasi: ambang menggantikan dadu"), K.slider("sh", T("desired share of jacks", "porsi jack yang diinginkan"), .05, .95, .01, .3, "var(--p2)") + `<div class="pl"></div><div class="readout o"></div>`, T("Growth rate g uniform on [0, 1] (density = 1). Shaded area = probability of becoming a jack.", "Laju tumbuh g seragam di [0, 1] (kepadatan = 1). Luas arsiran = peluang menjadi jack."));
      const go = () => { const sh = +$(".sh", st).value, t = 1 - sh; sv(st, "sh", sh);
        $(".pl", st).innerHTML = PL({ x: [0, 1], y: [0, 1.4], h: 220, tx: [0, .25, .5, .75, 1], ty: [0, 1], xl: T("juvenile growth rate g", "laju tumbuh juvenil g"), yl: T("density", "kepadatan"), rect: [{ x0: t, x1: 1, y0: 0, y1: 1, c: "var(--p2)", op: .4 }], f: [{ fn: () => 1, c: "var(--fg)", w: 2 }], vl: [{ x: t, c: "var(--p2)", lab: `${T("threshold", "ambang")} t = ${f2(t)}`, left: t > .6 }], txt: [{ x: (t + 1) / 2, y: .5, t: "jack", c: "var(--fg)", b: 1 }, { x: t / 2, y: .5, t: "hooknose", c: "var(--fg)", b: 1 }] });
        out($(".o", st), T(`Rule: become a jack if \\(g&gt;${f2(t)}\\). \\(\\Pr(g&gt;t)=1-t=${f2(sh)}\\). Each individual plays a <b>pure</b> strategy; the mix comes from differences in information.`, `Aturan: jadi jack jika \\(g&gt;${f2(t)}\\). \\(\\Pr(g&gt;t)=1-t=${f2(sh)}\\). Tiap individu memakai strategi <b>murni</b>; campurannya muncul dari perbedaan informasi.`)); };
      $(".sh", st).oninput = go; return go();
    }
    let mode = k === "cond" ? 2 : k === "gen" ? 1 : 0;
    mk(st, T("Same population, three possible causes ", "Populasi yang sama, tiga kemungkinan penyebab ") + ME, `<div class="ctrl"><button data-m="0">${T("mixed strategy", "strategi campuran")}</button><button data-m="1">${T("genetic polymorphism", "polimorfisme genetik")}</button><button data-m="2">${T("conditional strategy", "strategi bersyarat")}</button><button class="re">↻</button></div><div class="pl"></div><div class="readout o"></div>`, T("Orange = jack (small), blue = hooknose (large). Label under each fish = what decided it.", "Oranye = jack (kecil), biru = hooknose (besar). Label di bawah tiap ikan = apa yang menentukan."));
    const go = () => {
      $$("button[data-m]", st).forEach(b => b.classList.toggle("on", +b.dataset.m === mode));
      let s = ""; for (let i = 0; i < 24; i++) { const x = 40 + (i % 6) * 72, y = 30 + Math.floor(i / 6) * 58, g = Math.random(), gene = Math.random() < .3, die = Math.random() < .3;
        const jack = mode === 0 ? die : mode === 1 ? gene : g > .7, lab = mode === 0 ? (die ? "🎲 jack" : T("🎲 large", "🎲 besar")) : mode === 1 ? (gene ? T("gene J", "gen J") : T("gene H", "gen H")) : `${T("growth", "tumbuh")} ${Math.round(g * 10)}`, r = jack ? 9 : 14;
        s += `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r * .8}" style="fill:${jack ? "var(--p2)" : "var(--blu)"}"/><polygon points="${x - r * 1.6},${y} ${x - r * 2.4},${y - r * .7} ${x - r * 2.4},${y + r * .7}" style="fill:${jack ? "var(--p2)" : "var(--blu)"}"/>` + txt(x, y + 26, lab, "var(--mut)", { size: 10.5 }); }
      $(".pl", st).innerHTML = svg(470, 250, s, 540);
      out($(".o", st), [T("<b>Mixed strategy</b>: every fish rolls a die (probability 0.3). Evidence in nature: <b style='color:var(--red)'>no confirmed case yet</b>.", "<b>Strategi campuran</b>: setiap ikan melempar dadu (peluang 0.3). Bukti di alam: <b style='color:var(--red)'>belum ada kasus terkonfirmasi</b>."), T("<b>Genetic polymorphism</b>: gene J → jack, gene H → hooknose, each a pure strategy. Evidence: <b style='color:var(--acc)'>some cases</b>.", "<b>Polimorfisme genetik</b>: gen J → jack, gen H → hooknose, masing-masing strategi murni. Bukti: <b style='color:var(--acc)'>ada beberapa kasus</b>."), T("<b>Conditional strategy</b>: fast juvenile growth (&gt; 7) → jack (in this sketch). Evidence: <b style='color:var(--grn)'>common</b> (Gross 1996).", "<b>Strategi bersyarat</b>: tumbuh cepat (&gt; 7) saat muda → jack (dalam sketsa ini). Bukti: <b style='color:var(--grn)'>umum</b> (Gross 1996).")][mode]);
    };
    $$("button[data-m]", st).forEach(b => b.onclick = () => { mode = +b.dataset.m; go(); }); $(".re", st).onclick = go; go();
  });

  /* ===== 15: levels / Hamilton ===== */
  S("e15", (k, st) => {
    if (k !== "ham") {
      const L = ID ? ["masyarakat hewan", "organisme", "sel", "kromosom", "gen"] : ["animal societies", "organisms", "cells", "chromosomes", "genes"]; let s = "";
      L.forEach((l, i) => { const p = i * 26; s += `<rect x="${20 + p}" y="${10 + p * .8}" width="${440 - 2 * p}" height="${250 - 1.6 * p}" rx="12" style="fill:${i === 4 ? "var(--hl)" : "none"};stroke:${i === 4 ? "var(--acc)" : "var(--line)"};stroke-width:2"/>` + txt(240, 30 + p * .8, l, i === 4 ? "var(--acc)" : "var(--fg)", { b: i === 4, size: 14 }); });
      return mk(st, T("Cooperation at every level of organisation", "Kerja sama di setiap tingkat organisasi"), svg(480, 270, s, 560), T("Innermost box = the extreme case: thousands of genes working for one organism. The glue: division of labour and a shared fate.", "Kotak terdalam = kasus ekstrem: ribuan gen bekerja untuk satu organisme. Perekatnya: pembagian kerja dan nasib bersama."));
    }
    mk(st, T("Hamilton's rule: help if \\(rB&gt;C\\) ", "Aturan Hamilton: bantu jika \\(rB&gt;C\\) ") + ME, `<div class="ctrl">${T("relative", "kerabat")}: <button data-r=".5">${T("sibling/child (½)", "saudara/anak (½)")}</button><button data-r=".25">${T("grandchild/nephew (¼)", "cucu/keponakan (¼)")}</button><button data-r=".125">${T("cousin (⅛)", "sepupu (⅛)")}</button><button data-r="0">${T("non-relative (0)", "bukan kerabat (0)")}</button></div>` + K.slider("sb", T("benefit B", "manfaat B"), 0, 10, .5, 3, "var(--grn)") + K.slider("sc", T("cost C", "biaya C"), 0, 5, .25, 1, "var(--red)") + `<div class="pl"></div><div class="readout o"></div>`, T("Green bar = benefit that 'returns' to the helper's gene (r·B). Red bar = its cost.", "Batang hijau = manfaat yang 'kembali' ke gen penolong (r·B). Batang merah = biayanya."));
    let r = .5;
    const go = () => { const B = +$(".sb", st).value, C = +$(".sc", st).value; sv(st, "sb", B, 1); sv(st, "sc", C);
      $$("button[data-r]", st).forEach(b => b.classList.toggle("on", +b.dataset.r === r));
      $(".pl", st).innerHTML = PL({ x: [0, 2], y: [0, 6], h: 190, tx: [], ty: [0, 2, 4, 6], bars: [{ x0: .2, x1: .8, y: Math.min(6, r * B), c: "var(--grn)", lab: `rB = ${f2(r * B)}` }, { x0: 1.2, x1: 1.8, y: C, c: "var(--red)", lab: `C = ${f2(C)}` }] });
      out($(".o", st), `\\(rB=${f2(r)}\\cdot${f2(B)}=${f2(r * B)}\\) ${r * B > C ? "&gt;" : "≤"} \\(C=${f2(C)}\\) → ${r * B > C ? good(T("the 'helping' gene spreads", "gen 'menolong' menyebar")) : bad(T("not worth it", "tidak menguntungkan"))}`); };
    $$("button[data-r]", st).forEach(b => b.onclick = () => { r = +b.dataset.r; go(); }); $$("input", st).forEach(i => i.oninput = go); go();
  });

  /* ===== 16: PD / TFT vs ALLD ===== */
  S("e16", (k, st) => {
    if (k === "pd" || !k) return mk(st, T("Prisoner's Dilemma (standard numbers)", "Prisoner's Dilemma (angka standar)"), `<table class="mat" style="font-size:16px"><tr><th></th><th class="c">${T("you", "kamu")}: C</th><th class="c">${T("you", "kamu")}: D</th></tr><tr><th>${T("me", "aku")}: C</th><td>R = 3, 3</td><td>S = 0, T = 5</td></tr><tr><th>${T("me", "aku")}: D</th><td class="hi">T = 5, S = 0</td><td class="hi">P = 1, 1</td></tr></table><div class="readout">${T("Payoffs: (me, you). Row D is better in <b>both</b> columns: 5 &gt; 3 and 1 &gt; 0. So D strictly dominates; the outcome is (D, D) = (1, 1), although (C, C) = (3, 3).", "Payoff: (aku, kamu). Baris D lebih baik di <b>kedua</b> kolom: 5 &gt; 3 dan 1 &gt; 0. Jadi D dominan ketat, hasilnya (D, D) = (1, 1), padahal (C, C) = (3, 3).")}</div>`, T("T > R > P > S: Temptation, Reward, Punishment, Sucker. Axelrod's standard numbers, not in the article.", "T > R > P > S: Temptation, Reward, Punishment, Sucker. Angka standar Axelrod, tidak ada di artikel."));
    mk(st, T("When does TFT resist ALLD? ", "Kapan TFT tahan terhadap ALLD? ") + ME, K.slider("T", T("T (temptation)", "T (godaan)"), 3.5, 8, .5, 5, "var(--red)") + K.slider("R", T("R (cooperation)", "R (kerja sama)"), 1.5, 3.4, .1, 3, "var(--grn)") + K.slider("P", T("P (mutual defection)", "P (saling khianat)"), 0, 1.4, .1, 1, "var(--mut)") + `<div class="pl"></div><div class="readout o"></div>`, T("Expected total payoff against TFT, as a function of the probability δ of another round.", "Payoff total harapan melawan TFT, sebagai fungsi peluang ronde berikutnya δ."));
    const go = () => { const Tt = +$(".T", st).value, R = +$(".R", st).value, P = +$(".P", st).value; ["T", "R", "P"].forEach(z => sv(st, z, +$("." + z, st).value, 1));
      const d0 = (Tt - R) / (Tt - P), uT = d => R / (1 - d), uA = d => Tt + d * P / (1 - d);
      $(".pl", st).innerHTML = PL({ x: [0, .9], y: [0, 30], h: 230, tx: [0, .2, .4, .6, .8], ty: [0, 10, 20, 30], xl: T("δ = probability of another round", "δ = peluang ada ronde berikutnya"), yl: T("total payoff", "payoff total"), f: [{ fn: uT, c: "var(--grn)", lab: "TFT vs TFT", lx: .85 }, { fn: uA, c: "var(--red)", lab: "ALLD vs TFT", lx: .85, ldy: 16 }], vl: [{ x: d0, c: "var(--acc)", lab: `δ* = ${f2(d0)}`, left: d0 > .6 }] });
      out($(".o", st), `\\(\\delta^*=\\frac{T-R}{T-P}=\\frac{${f2(Tt)}-${f2(R)}}{${f2(Tt)}-${f2(P)}}=${f3(d0)}\\). ${T("Right of the orange line, TFT ≥ ALLD: defectors cannot invade.", "Di kanan garis oranye, TFT ≥ ALLD: pengkhianat tidak bisa menyusup.")}`); };
    $$("input", st).forEach(i => i.oninput = go); go();
  });

  /* ===== 17: evidence ===== */
  S("e17", (k, st) => {
    const now = { ev: [0, 1], r1: [0], r2: [1], ok: [2, 3, 4, 5] }[k] || "all";
    mk(st, T("Evidence for the explanations of cooperation", "Bukti untuk berbagai penjelasan kerja sama"), K.cards(ID ? [`<b style="color:var(--red)">✗ Alasan 1</b><br>interaksi nyata tidak berbentuk permainan berulang yang rapi`, `<b style="color:var(--red)">✗ Alasan 2</b><br>TFT butuh mekanisme perilaku yang tidak mungkin berevolusi`, `<b style="color:var(--grn)">✓ Seleksi kerabat</b><br>Hamilton 1964: dukungan empiris kuat`, `<b style="color:var(--grn)">✓ Manfaat langsung</b><br>penolong sendiri untung`, `<b style="color:var(--grn)">✓ Pembagian kerja &amp; pertukaran</b><br>bahan utama kerja sama antarorganisme`, `<b style="color:var(--grn)">✓ Pasar biologis</b><br>Noë &amp; Hammerstein 1994: pilih pasangan, penawaran &amp; permintaan`]
      : [`<b style="color:var(--red)">✗ Reason 1</b><br>real interactions are not tidy repeated games`, `<b style="color:var(--red)">✗ Reason 2</b><br>TFT needs a behavioural mechanism unlikely to evolve`, `<b style="color:var(--grn)">✓ Kin selection</b><br>Hamilton 1964: strong empirical support`, `<b style="color:var(--grn)">✓ Direct benefits</b><br>the helper itself gains`, `<b style="color:var(--grn)">✓ Division of labour &amp; trade</b><br>key ingredients between organisms`, `<b style="color:var(--grn)">✓ Biological markets</b><br>Noë &amp; Hammerstein 1994: partner choice, supply &amp; demand`], now, 2), T("Top: why direct reciprocity (TFT) failed (Hammerstein 2003). Bottom: what the evidence supports.", "Atas: mengapa timbal balik langsung (TFT) gagal (Hammerstein 2003). Bawah: yang didukung bukti."));
  });

  /* ===== 18: handicap ===== */
  S("e18", (k, st) => {
    if (k === "h" || !k) return mk(st, T("Two routes to the same idea", "Dua jalur ke ide yang sama"), K.cards(ID ? [`<b>Ekonomi</b><br>Spence 1973, 1974<br>pendidikan sebagai sinyal produktivitas (matematis)`, `<b>Biologi</b><br>Zahavi 1975<br>prinsip handicap (tanpa matematika) → kontroversial`, `<b>Grafen 1991</b><br>bukti teori permainan untuk handicap → diterima`, `<b>Pelajaran</b><br>ahli biologi bisa untung jika membaca ekonomi`]
      : [`<b>Economics</b><br>Spence 1973, 1974<br>education as a signal of productivity (mathematical)`, `<b>Biology</b><br>Zahavi 1975<br>handicap principle (no math) → controversial`, `<b>Grafen 1991</b><br>game-theoretic proof of the handicap → accepted`, `<b>Lesson</b><br>biologists could gain from reading economics`], "all", 2));
    mk(st, T("When is a signal honest?", "Kapan sinyal itu jujur?"), K.slider("B", T("benefit of being chosen B", "manfaat dipilih B"), 1, 10, .5, 6, "var(--fg)") + K.slider("cH", T("cost/unit, high quality c_H", "biaya/unit, kualitas tinggi c_H"), .2, 3, .1, .8, "var(--grn)") + K.slider("cL", T("cost/unit, low quality c_L", "biaya/unit, kualitas rendah c_L"), .2, 3, .1, 2, "var(--red)") + `<div class="pl"></div><div class="readout o"></div>`, T("Net gain from a signal of size s: B − c·s. Shaded = honest sizes. ", "Untung bersih dari sinyal berukuran s: B − c·s. Arsiran = ukuran jujur. ") + ME);
    const go = () => { const B = +$(".B", st).value, cH = +$(".cH", st).value, cL = +$(".cL", st).value, lo = B / cL, hi = B / cH, ok = cL > cH; sv(st, "B", B, 1); sv(st, "cH", cH, 1); sv(st, "cL", cL, 1);
      $(".pl", st).innerHTML = PL({ x: [0, 12], y: [-8, 10], h: 220, tx: [0, 2, 4, 6, 8, 10, 12], ty: [-5, 0, 5, 10], xl: T("signal size s (e.g. eye-stalk length)", "ukuran sinyal s (mis. panjang tangkai mata)"), yl: T("net gain", "untung bersih"), f: [{ fn: s => B - cH * s, c: "var(--grn)", lab: T("high quality", "kualitas tinggi"), lx: 1.2, anc: "start", ldy: -10 }, { fn: s => B - cL * s, c: "var(--red)", lab: T("low quality", "kual. rendah"), lx: Math.min(11, lo + 1), anc: "start", ldy: 14 }], rect: ok ? [{ x0: lo, x1: Math.min(12, hi), y0: -8, y1: 10, c: "var(--acc)", op: .15 }] : [] });
      out($(".o", st), ok ? T(`Honest sizes: \\(${f2(lo)}&lt;s\\le${f2(hi)}\\). Worth it for high quality, not for low quality.`, `Ukuran jujur: \\(${f2(lo)}&lt;s\\le${f2(hi)}\\). Layak bagi kualitas tinggi, tidak bagi kualitas rendah.`) : `\\(c_L\\le c_H\\): ${T("the signal is no harder for weak males, so", "sinyal tidak lebih berat bagi yang lemah, jadi")} ${bad(T("no honest signal exists", "tidak ada sinyal jujur"))}.`); };
    $$("input", st).forEach(i => i.oninput = go); go();
  });

  /* ===== 19: stalk-eyed flies / variation ===== */
  S("e19", (k, st) => {
    if (k === "var") {
      mk(st, T("Choice removes variation, mutation adds it back ", "Pilihan membuang variasi, mutasi menambahkannya ") + ME, K.slider("k", T("strength of choice k", "kekuatan pilihan k"), .05, .9, .05, .3, "var(--red)") + K.slider("mu", T("mutation μ", "mutasi μ"), 0, .5, .02, .1, "var(--grn)") + `<div class="pl"></div><div class="readout o"></div>`, T("σ²(t+1) = (1 − k)·σ²(t) + μ, starting from σ² = 1.", "σ²(t+1) = (1 − k)·σ²(t) + μ, mulai dari σ² = 1."));
      const go = () => { const kk = +$(".k", st).value, mu = +$(".mu", st).value; sv(st, "k", kk); sv(st, "mu", mu); let v = 1, pts = []; for (let t = 0; t <= 30; t++) { pts.push({ x: t, y: v, c: "var(--acc)", r: 3 }); v = (1 - kk) * v + mu; }
        $(".pl", st).innerHTML = PL({ x: [0, 30], y: [0, 1.6], h: 220, tx: [0, 10, 20, 30], ty: [0, .5, 1, 1.5], xl: T("generation", "generasi"), yl: T("genetic variation σ²", "variasi genetik σ²"), pts, hl: [{ y: Math.min(1.6, mu / kk), c: "var(--grn)", lab: `σ²* = μ/k = ${f2(mu / kk)}` }] });
        out($(".o", st), mu > 0 ? T(`Variation settles at \\(\\mu/k=${f2(mu / kk)}&gt;0\\): there is always a better male to choose.`, `Variasi menetap di \\(\\mu/k=${f2(mu / kk)}&gt;0\\): selalu ada jantan yang lebih baik untuk dipilih.`) : T(`Without mutation (\\(\\mu=0\\)) variation runs out, and choosing becomes pointless.`, `Tanpa mutasi (\\(\\mu=0\\)) variasi habis, dan memilih jadi tak berguna.`)); };
      $$("input", st).forEach(i => i.oninput = go); return go();
    }
    mk(st, T("Stalk-eyed fly", "Lalat bermata tangkai"), K.slider("e", T("eye span", "jarak mata"), .5, 3, .1, 2, "var(--acc)") + `<div class="pl"></div><div class="readout o"></div>`, T("My sketch, not a figure from the article.", "Sketsa saya, bukan gambar dari artikel."));
    const go = () => { const e = +$(".e", st).value, L = 52 * e; sv(st, "e", e, 1);
      $(".pl", st).innerHTML = svg(480, 210, `<ellipse cx="240" cy="150" rx="24" ry="44" style="fill:var(--mut)"/><circle cx="240" cy="98" r="15" style="fill:var(--mut)"/><line x1="240" y1="96" x2="${240 - L}" y2="${80 - e * 6}" style="stroke:var(--mut);stroke-width:4"/><line x1="240" y1="96" x2="${240 + L}" y2="${80 - e * 6}" style="stroke:var(--mut);stroke-width:4"/><circle cx="${240 - L}" cy="${80 - e * 6}" r="10" style="fill:var(--red)"/><circle cx="${240 + L}" cy="${80 - e * 6}" r="10" style="fill:var(--red)"/>`, 540);
      out($(".o", st), e > 2.3 ? T("Long stalks: <b>attractive to females</b>, but heavy to carry. Only well-fed males with good genes can afford them.", "Tangkai panjang: <b>menarik bagi betina</b>, tapi berat dibawa. Hanya jantan bergizi baik dan bergen baik yang mampu.") : e < 1.2 ? T("Short stalks: cheap to carry, but <b>ignored by females</b>.", "Tangkai pendek: murah dibawa, tapi <b>diabaikan betina</b>.") : T("In between.", "Di tengah-tengah.")); };
    $(".e", st).oninput = go; go();
  });

  /* ===== 20: producer–scrounger ===== */
  S("e20", (k, st) => {
    if (k === "ps" || !k) {
      let s = txt(130, 22, T("producers: head down, searching", "produser: menunduk, mencari"), "var(--p1)", { b: 1, size: 13 }) + txt(470, 40, T("scroungers: head up, watching", "pemulung: tegak, mengamati"), "var(--p2)", { b: 1, size: 13, anc: "end" }) + `<circle cx="220" cy="130" r="13" style="fill:var(--grn)"/>` + txt(220, 160, T("food patch", "sumber makanan"), "var(--grn)", { b: 1, size: 12 });
      [[90, 80], [160, 60], [100, 175], [190, 185]].forEach(([x, y]) => s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 18}" style="stroke:var(--p1);stroke-width:3"/><circle cx="${x}" cy="${y}" r="10" style="fill:var(--p1)"/>`);
      [[360, 80], [420, 125], [380, 175]].forEach(([x, y]) => s += arr(x - 10, y, 238, 130, "var(--p2)", { dash: 1, w: 1.8 }) + `<circle cx="${x}" cy="${y}" r="10" style="fill:var(--p2)"/>`);
      return mk(st, T("Two roles that cannot be played at once", "Dua peran yang tidak bisa dijalankan bersamaan"), svg(480, 210, s, 540), T("Head position shows the role (Coolen et al. 2001). Scroungers join food found by producers.", "Posisi kepala menunjukkan perannya (Coolen dkk. 2001). Pemulung bergabung ke makanan yang ditemukan produser."));
    }
    mk(st, T("Payoffs depend on how many scrounge", "Payoff bergantung pada berapa banyak yang memulung"), K.slider("a", T("finder's share a", "bagian penemu a"), 0, .8, .05, .3, "var(--p1)") + K.slider("G", T("group size G", "ukuran kelompok G"), 2, 30, 1, 10, "var(--fg)") + `<div class="pl"></div><div class="readout o"></div>`, T("Standard model (average intake per round), not printed in the article.", "Model standar (rata-rata asupan per ronde), tidak dicetak di artikel."));
    const go = () => { const a = +$(".a", st).value, G = +$(".G", st).value, uP = p => a + (1 - a) / (1 + p * G), uS = p => (1 - p) * G * (1 - a) / (1 + p * G), ps = 1 - a - 1 / G; sv(st, "a", a); sv(st, "G", G, 0);
      $(".pl", st).innerHTML = PL({ x: [0, 1], y: [0, 4], h: 230, tx: [0, .25, .5, .75, 1], ty: [0, 1, 2, 3, 4], xl: T("share of scroungers p", "porsi pemulung p"), yl: T("intake", "asupan"), f: [{ fn: uS, c: "var(--p2)", lab: T("scrounger", "pemulung"), lx: .08, anc: "start" }, { fn: uP, c: "var(--p1)", lab: T("producer", "produser"), lx: .97 }], vl: ps > 0 ? [{ x: ps, c: "var(--grn)", lab: `p* = ${f2(ps)}`, left: ps > .7 }] : [] });
      out($(".o", st), ps > 0 ? `\\(p^*=1-a-\\tfrac1G=1-${f2(a)}-${f3(1 / G)}=${f2(ps)}\\). ${T("Left: scrounging pays more. Right: producing pays more.", "Kiri: memulung lebih untung. Kanan: memproduksi lebih untung.")}` : `\\(1-a-\\tfrac1G\\le0\\): ${T("producing always pays more; nobody scrounges.", "memproduksi selalu lebih untung, tak ada yang memulung.")}`); };
    $$("input", st).forEach(i => i.oninput = go); go();
  });

  /* ===== 21: learning simulation ===== */
  S("e21", (k, st) => {
    mk(st, T("A flock learning over 30 days ", "Sekawanan burung belajar selama 30 hari ") + ME, `<div class="ctrl"><button class="run">${T("▶ run 30 days", "▶ jalankan 30 hari")}</button><button class="nw">${T("new flock", "kawanan baru")}</button></div>` + K.slider("a", T("finder's share a", "bagian penemu a"), 0, .7, .05, .3, "var(--p1)") + `<div class="pl"></div><div class="readout o"></div>`, T("G = 10 birds. Each day every bird leans toward the option that gave it more food the day before.", "G = 10 burung. Setiap hari tiap burung condong ke pilihan yang memberinya asupan lebih tinggi kemarin."));
    const G = 10; let q, days, tm = null;
    const reset = () => { q = Array.from({ length: G }, () => Math.random() * .3); days = []; };
    const day = () => { const a = +$(".a", st).value, sc = q.map(v => Math.random() < v), p = sc.filter(Boolean).length / G, uP = a + (1 - a) / (1 + p * G), uS = (1 - p) * G * (1 - a) / (1 + p * G);
      q = q.map(v => Math.min(.98, Math.max(.02, v + .06 * (uS - uP) + (Math.random() - .5) * .04))); days.push(p); };
    const draw = () => { const a = +$(".a", st).value, ps = 1 - a - 1 / G; sv(st, "a", a);
      $(".pl", st).innerHTML = PL({ x: [0, 30], y: [0, 1], h: 220, tx: [0, 10, 20, 30], ty: [0, .5, 1], xl: T("day", "hari"), yl: T("share scrounging", "porsi memulung"), hl: [{ y: Math.max(0, ps), c: "var(--grn)", lab: `${T("equilibrium", "ekuilibrium")} p* = ${f2(ps)}` }], pts: days.map((p, i) => ({ x: i + 1, y: p, c: "var(--acc)", r: 3.5 })) });
      const last = days.slice(-5), avg = last.length ? last.reduce((s, v) => s + v, 0) / last.length : null;
      out($(".o", st), days.length ? T(`Day ${days.length}: average of the last 5 days <b>${f2(avg)}</b> (equilibrium ${f2(ps)}).`, `Hari ${days.length}: rata-rata 5 hari terakhir <b>${f2(avg)}</b> (ekuilibrium ${f2(ps)}).`) : T("Press ▶. The flock starts with few scroungers.", "Tekan ▶. Kawanan mulai dengan sedikit pemulung.")); };
    $(".run", st).onclick = () => { if (tm) return; reset(); tm = every(() => { day(); draw(); if (days.length >= 30) { clearInterval(tm); tm = null; } }, 120); };
    $(".nw", st).onclick = () => { if (tm) { clearInterval(tm); tm = null; } reset(); draw(); };
    $(".a", st).oninput = () => { if (!tm) { reset(); draw(); } };
    reset(); draw();
  });

  /* ===== 22: summary chain ===== */
  S("e22", (k, st) => {
    const B = [[T("payoff = fitness,|depends on the population", "payoff = fitness,|bergantung pada populasi"), "var(--acc)"], ["n(t+1) = A n(t)", "var(--blu)"], [T("stationary residents:|B(x,x), λ = 1", "residen diam:|B(x,x), λ = 1"), "var(--blu)"], [T("mutant B(x′,x):|λ > 1 ⇔ V > 1", "mutan B(x′,x):|λ > 1 ⇔ V > 1"), "var(--blu)"], ["(x′−x)(1−2x) > 0|→ x = 0.5", "var(--grn)"], [T("v → V(x′,x):|reproductive value = utility", "v → V(x′,x):|nilai reproduktif = utilitas"), "var(--pur)"]];
    let s = ""; B.forEach(([t, c], i) => { const y = 10 + i * 58; s += box(90, y, 300, 46, t, c, { size: 12.5 }); if (i < 5) s += arr(240, y + 46, 240, y + 58, "var(--mut)", { w: 1.6 }); });
    s += txt(240, 372, T("then applied in ③ mixed · ④ cooperation · ⑤ signalling · ⑥ learning", "lalu dipakai di ③ campuran · ④ kerja sama · ⑤ sinyal · ⑥ belajar"), "var(--mut)", { size: 12 });
    mk(st, T("Chain of logic in sections ①–②", "Rantai logika bagian ①–②"), svg(480, 385, s, 560));
  });

  /* language switch: go to the other file, keep ?query and #screen.step */
  const sw = () => { location.href = (ID ? "index.html" : "index_id.html") + location.search + location.hash; };
  const lb = $("#lng"); if (lb) { lb.innerHTML = ID ? "<b>ID</b> · EN" : "<b>EN</b> · ID"; lb.onclick = sw; }
  document.addEventListener("keydown", ev => { if ((ev.key === "l" || ev.key === "L") && !["INPUT", "SELECT", "TEXTAREA"].includes(ev.target.tagName)) sw(); });

  Deck.init();
})();
