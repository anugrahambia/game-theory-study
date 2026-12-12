/* Chapter 4 stage figures & widgets (bilingual). Each Deck.stage[id](key, el) redraws the right-hand stage. */
(function () {
  const { $, $$ } = Deck, St = Deck.stage, K = Kit, T = K.T, F = K.F, fig = K.fig, PL = K.plot;
  const ME = K.ME, EX = K.tag("t-ex"), DER = K.tag("t-der");
  const clone = o => JSON.parse(JSON.stringify(o));

  /* ---------- games (book payoffs) ---------- */
  const PD = () => ({ R: ["M", "F"], C: ["M", "F"], P: [[[-2, -2], [-5, -1]], [[-1, -5], [-4, -4]]] });
  const ADV = () => ({ R: ["L", "M", "H"], C: ["L", "M", "H"], P: [[[6, 6], [2, 8], [0, 4]], [[8, 2], [4, 4], [1, 3]], [[4, 0], [3, 1], [2, 2]]] });
  const G41 = () => ({ R: ["U", "M", "D"], C: ["L", "C", "R"], P: [[[4, 3], [5, 1], [6, 2]], [[2, 1], [8, 4], [3, 6]], [[3, 0], [9, 6], [2, 8]]] });
  const TIE = () => ({ R: ["U", "M", "D"], C: ["L", "C", "R"], P: [[[3, 3], [5, 1], [6, 2]], [[4, 1], [8, 4], [3, 6]], [[4, 0], [9, 6], [6, 8]]] });
  const E45 = () => ({ R: ["U", "M", "D"], C: ["L", "C", "R"], P: [[[6, 8], [2, 6], [8, 2]], [[8, 2], [4, 4], [9, 5]], [[8, 10], [4, 6], [6, 7]]] });
  const BOS = () => ({ R: ["O", "F"], C: ["O", "F"], r: "Alex", c: "Chris", P: [[[2, 1], [0, 0]], [[0, 0], [1, 2]]] });

  /* ---------- dominance comparator: pick a player and two strategies ---------- */
  function verdict(g, who, a, b) {
    const name = s => `<b>${s}</b>`, A = who === 1 ? g.R : g.C;
    const ab = K.compare(g, who, a, b), ba = K.compare(g, who, b, a);
    const some = r => r.rows.some(x => x[1] > x[2]);
    if (ab.allGt) return [`${name(A[a])} ${T("strictly dominates", "mendominasi ketat")} ${name(A[b])} ✓`, "var(--grn)", ab];
    if (ba.allGt) return [`${name(A[b])} ${T("strictly dominates", "mendominasi ketat")} ${name(A[a])} ✓`, "var(--grn)", ab];
    if (ab.allGe && some(ab)) return [`${name(A[a])} ${T("only <i>weakly</i> dominates", "hanya mendominasi <i>lemah</i>")} ${name(A[b])} (${T("a tie somewhere", "ada seri")})`, "var(--acc)", ab];
    if (ba.allGe && some(ba)) return [`${name(A[b])} ${T("only <i>weakly</i> dominates", "hanya mendominasi <i>lemah</i>")} ${name(A[a])} (${T("a tie somewhere", "ada seri")})`, "var(--acc)", ab];
    return [T("Neither dominates: each wins somewhere.", "Tidak ada yang mendominasi: masing-masing menang di suatu tempat."), "var(--red)", ab];
  }
  function cmpW(st, title, g, s0, cap) {
    let s = Object.assign({ who: 1, a: 1, b: 0 }, s0);
    st.innerHTML = fig(title, `<div class="ctrl who"></div><div class="ctrl ab"></div><div class="h"></div><div class="readout o"></div>`, cap || T("Pick a player, then two of their strategies: the table compares them in every situation.", "Pilih pemain, lalu dua strateginya: tabel membandingkannya di setiap situasi."), true);
    const draw = () => {
      const A = s.who === 1 ? g.R : g.C, other = s.who === 1 ? g.C : g.R, cl = s.who === 1 ? "k1" : "k2";
      $(".who", st).innerHTML = `<span>${T("Player", "Pemain")}:</span>` + [1, 2].map(w => `<button data-w="${w}" class="${s.who === w ? "on" : ""}">${w}</button>`).join("");
      $(".ab", st).innerHTML = `<span>${T("compare", "bandingkan")}</span>` + A.map((x, i) => `<button data-a="${i}" class="${s.a === i ? "on" : ""}">${x}</button>`).join("") + `<span>${T("with", "dengan")}</span>` + A.map((x, i) => `<button data-b="${i}" class="${s.b === i ? "on" : ""}">${x}</button>`).join("");
      $(".h", st).innerHTML = ""; const bm = K.BM($(".h", st), g);
      [s.a, s.b].forEach(x => bm.band(s.who === 1 ? "row" : "col", x));
      g.R.forEach((_, i) => g.C.forEach((_, j) => { if ((s.who === 1 ? [s.a, s.b].includes(i) : [s.a, s.b].includes(j))) bm.emph(i, j, s.who - 1); }));
      if (s.a === s.b) { $(".o", st).innerHTML = T("Pick two <b>different</b> strategies.", "Pilih dua strategi yang <b>berbeda</b>."); }
      else {
        const [msg, col, r] = verdict(g, s.who, s.a, s.b);
        $(".o", st).innerHTML = `<table class="cmp"><tr><th>${T(s.who === 1 ? "if player 2 plays" : "if player 1 plays", s.who === 1 ? "jika pemain 2 main" : "jika pemain 1 main")}</th><th class="${cl}">${A[s.a]}</th><th class="${cl}">${A[s.b]}</th><th></th></tr>` +
          r.rows.map(x => `<tr><td>${x[0]}</td><td>${F(x[1])}</td><td>${F(x[2])}</td><td class="${x[1] > x[2] ? "y" : x[1] < x[2] ? "n" : ""}">${x[1] > x[2] ? A[s.a] + " &gt;" : x[1] < x[2] ? A[s.b] + " &gt;" : "="}</td></tr>`).join("") + `</table><div style="color:${col};font-weight:700;margin-top:4px">${msg}</div>`;
      }
      $$("[data-w]", st).forEach(b => b.onclick = () => { s.who = +b.dataset.w; s.a = Math.min(1, (s.who === 1 ? g.R : g.C).length - 1); s.b = 0; draw(); });
      $$("[data-a]", st).forEach(b => b.onclick = () => { s.a = +b.dataset.a; draw(); });
      $$("[data-b]", st).forEach(b => b.onclick = () => { s.b = +b.dataset.b; draw(); });
    };
    draw();
  }

  /* ---------- IESDS stepper: list of states {rows gone, cols gone, note} ---------- */
  function iesFig(st, title, g, gone, opt = {}) {
    const bm = K.mxFig(st, title, g, opt.cap, true);
    (gone.r || []).forEach(i => bm.goneRow(i)); (gone.c || []).forEach(j => bm.goneCol(j));
    if (opt.band) opt.band.forEach(([t, i]) => bm.band(t, i));
    if (opt.emph) opt.emph.forEach(([i, j, k]) => bm.emph(i, j, k));
    if (opt.bad) opt.bad.forEach(([t, i]) => t === "row" ? bm.row(i, "bad") : bm.col(i, "bad"));
    if (opt.ok) opt.ok.forEach(([i, j]) => bm.mark(i, j, "ok"));
    if (opt.say) K.say(bm, opt.say);
    return bm;
  }

  /* ---------- best-response rounds (Cournot a=90, roommates a=10) ---------- */
  function intervals(a, n) { const out = [[0, a]]; let lo = 0, hi = a / 2; out.push([lo, hi]); for (let k = 2; k <= n; k++) { const nl = (a - hi) / 2, nh = (a - lo) / 2; lo = nl; hi = nh; out.push([lo, hi]); } return out; }
  function brRounds(st, o) {
    const a = o.a, star = a / 3, V = o.v || "q", I = intervals(a, 14);
    let k = o.k ?? 1, timer = null;
    st.innerHTML = fig(o.title, `<div class="pl"></div>` + K.slider("rk", T("round k", "ronde k"), 0, 14, 1, k) + `<div class="ctrl"><button class="go">▶ ${T("animate the rounds", "animasikan ronde")}</button></div><div class="readout o"></div>`, o.cap, true);
    const draw = () => {
      const [lo, hi] = I[k];
      $(".pl", st).innerHTML = PL({ x: [0, a], y: [0, a], w: 440, h: 330, xl: `${V}₁`, yl: `${V}₂`, tx: [0, a / 4, a / 2, a].concat(a === 90 ? [30] : []), ty: [0, a / 2, a].concat(a === 90 ? [30] : []),
        rect: [{ x0: lo, x1: Math.min(hi, a), y0: lo, y1: Math.min(hi, a), c: "var(--acc)", op: .22 }],
        f: [{ fn: x => (a - x) / 2, a: 0, b: a, c: "var(--p2)", lab: `BR₂(${V}₁)`, lx: a * .85, ldy: -10 }],
        segs: [{ x1: a / 2, y1: 0, x2: 0, y2: a, c: "var(--p1)", w: 2.6 }],
        txt: [{ x: a * .12, y: a * .93, t: `BR₁(${V}₂)`, c: "var(--p1)", b: 1, anc: "start" }],
        pts: [{ x: star, y: star, c: "var(--grn)", lab: `(${F(star)}, ${F(star)})`, dx: 8, dy: -8 }] });
      $(".rkv", st).textContent = k;
      $(".o", st).innerHTML = (k === 0 ? T(`Round 0: any ${V} ≥ 0 is allowed.`, `Ronde 0: setiap ${V} ≥ 0 boleh.`) :
        `${T("After round", "Setelah ronde")} ${k}: ${V}<sub>i</sub> ∈ [${K.f3(lo)}, ${K.f3(hi)}] · ${T("width", "lebar")} ${K.f3(hi - lo)}`) +
        `<br><small class="mut">${T("rule", "aturan")}: ${T("new low", "bawah baru")} = (${a} − ${T("old high", "atas lama")})/2, ${T("new high", "atas baru")} = (${a} − ${T("old low", "bawah lama")})/2 → ${F(star)}</small>`;
    };
    $(".rk", st).oninput = e => { k = +e.target.value; draw(); };
    $(".go", st).onclick = () => { clearInterval(timer); k = 0; $(".rk", st).value = 0; draw(); timer = setInterval(() => { if (!st.isConnected || k >= 10) return clearInterval(timer); k++; $(".rk", st).value = k; draw(); }, 700); };
    draw();
  }

  /* ======================= Start ======================= */
  St["s-open"] = (k, st) => {
    if (k === "two") {
      const lv = [[T("Player 1 is rational", "Pemain 1 rasional"), "var(--p1)"], [T("P2 knows P1 is rational", "P2 tahu P1 rasional"), "var(--p2)"], [T("P1 knows P2 knows …", "P1 tahu P2 tahu …"), "var(--p1)"], [T("P2 knows P1 knows P2 knows …", "P2 tahu P1 tahu P2 tahu …"), "var(--p2)"], ["⋮  " + T("forever", "tanpa akhir"), "var(--mut)"]];
      st.innerHTML = fig(T("Common knowledge = an endless tower", "Pengetahuan bersama = menara tanpa akhir") + " " + ME,
        K.svg(460, 290, lv.map(([t, c], i) => K.box(40 + i * 18, 236 - i * 52, 380 - i * 36, 40, t, c, { size: 13.5 })).join("") +
          K.txt(30, 262, "§4.1", "var(--acc)", { anc: "end", b: 1 }) + K.txt(30, 210, "§4.2", "var(--acc)", { anc: "end", b: 1 }) + K.txt(30, 108, "→", "var(--acc)", { anc: "end", b: 1 })),
        T("Level 1 (rationality) gives §4.1. Every extra floor lets us remove one more round of strategies (§4.2).", "Lantai 1 (rasionalitas) memberi §4.1. Setiap lantai tambahan memungkinkan satu ronde eliminasi lagi (§4.2)."), true);
    } else {
      const P = [["s₁", "Up", "var(--p1)"], ["s₂", "Left", "var(--p2)"], ["s₃", "East", "var(--pur)"]];
      st.innerHTML = fig(T("The −i shorthand", "Singkatan −i") + " " + ME, `<div class="ctrl">${T("Whose view?", "Dari sudut siapa?")} ${[1, 2, 3].map(i => `<button data-i="${i}" class="${i === 2 ? "on" : ""}">i = ${i}</button>`).join("")}</div><div class="pl"></div><div class="readout o"></div>`, "", true);
      const draw = me => {
        $(".pl", st).innerHTML = K.svg(460, 130, P.map(([s, a, c], i) => K.box(30 + i * 140, 20, 120, 60, `${s}|${a}`, i + 1 === me ? "var(--acc)" : c, { sw: i + 1 === me ? 3 : 2, fill: i + 1 === me ? "var(--hl)" : "var(--card)", dash: false })).join("") +
          K.txt(90 + (me - 1) * 140, 105, T("me", "saya"), "var(--acc)", { b: 1 }) +
          `<path d="${P.map((_, i) => i + 1 === me ? "" : `M${40 + i * 140},92 L${140 + i * 140},92`).join(" ")}" style="stroke:var(--grn);stroke-width:4"/>` +
          `<text x="230" y="124" text-anchor="middle" style="fill:var(--grn)" font-weight="700">s<tspan baseline-shift="sub" font-size="10">−${me}</tspan>  =  ${T("everyone else", "semua yang lain")}</text>`);
        $(".o", st).innerHTML = `\\(s=(${P.map(p => "\\text{" + p[1] + "}").join(",")})\\Rightarrow s_{-${me}}=(${P.filter((_, i) => i + 1 !== me).map(p => "\\text{" + p[1] + "}").join(",")})\\)`; K.tex($(".o", st));
        $$("[data-i]", st).forEach(b => b.classList.toggle("on", +b.dataset.i === me));
      };
      $$("[data-i]", st).forEach(b => b.onclick = () => draw(+b.dataset.i)); draw(2);
    }
  };

  /* ======================= 4.1 ======================= */
  St["s-d1"] = (k, st) => {
    const pdT = T("Prisoner's Dilemma (M = mum, F = fink)", "Dilema Tahanan (M = diam, F = mengaku)");
    if (k === "pd") { const bm = K.mxFig(st, pdT, PD(), T("Payoffs are minus years in prison: higher is better.", "Payoff = minus tahun penjara: makin tinggi makin baik.")); K.say(bm, T("Before reading on: if you were player 1, would you ever choose M?", "Sebelum lanjut: jika kamu pemain 1, apakah kamu akan memilih M?")); }
    else if (k === "cmp" || k === "def") {
      const g = PD(), bm = K.mxFig(st, pdT, g, k === "def" ? T("The definition is exactly this checklist, column by column.", "Definisi itu persis daftar periksa ini, kolom demi kolom.") : "");
      bm.band("row", 0); bm.band("row", 1); [0, 1].forEach(j => { bm.emph(0, j, 0); bm.emph(1, j, 0); bm.arrow([0, j], [1, j], "var(--p1)"); });
      K.say(bm, `<table class="cmp"><tr><th>${T("player 2 plays", "pemain 2 main")}</th><th class="k1">M</th><th class="k1">F</th><th></th></tr><tr><td>M</td><td>−2</td><td>−1</td><td class="y">F ✓</td></tr><tr><td>F</td><td>−5</td><td>−4</td><td class="y">F ✓</td></tr></table>` +
        (k === "def" ? `\\(v_1(F,s_2)&gt;v_1(M,s_2)\\) ${T("for <b>both</b> \\(s_2\\)", "untuk <b>kedua</b> \\(s_2\\)")} \\(\\Rightarrow F\\succ_1 M\\)` : T("F wins in <b>every</b> column → M is strictly dominated.", "F menang di <b>setiap</b> kolom → M terdominasi ketat.")));
    }
    else if (k === "claim") { const bm = K.mxFig(st, pdT, PD()); bm.goneRow(0); bm.goneCol(0); bm.mark(1, 1, "ok"); K.say(bm, T("Both remove their dominated M → only <b>(F, F)</b> is left.", "Keduanya membuang M yang terdominasi → hanya <b>(F, F)</b> tersisa.")); }
    else cmpW(st, T("Advertising game: try the comparisons", "Permainan iklan: coba perbandingannya") + " " + ME, ADV(), { who: 1, a: 1, b: 0 });
  };

  St["s-d2"] = (k, st) => {
    const pdT = T("Prisoner's Dilemma", "Dilema Tahanan");
    const bm = K.mxFig(st, pdT, PD(), "");
    if (k === "dom") { requestAnimationFrame(() => { [0, 1].forEach(j => bm.arrow([0, j], [1, j], "var(--p1)")); [0, 1].forEach(i => bm.arrow([i, 0], [i, 1], "var(--p2)")); }); K.say(bm, T("<span class='k1'>Blue arrows</span>: in each column player 1 moves to F. <span class='k2'>Orange arrows</span>: in each row player 2 moves to F. F is best whatever the other does: <b>dominant</b>.", "<span class='k1'>Panah biru</span>: di tiap kolom pemain 1 pindah ke F. <span class='k2'>Panah oranye</span>: di tiap baris pemain 2 pindah ke F. F terbaik apa pun yang dilakukan lawan: <b>dominan</b>.")); }
    else if (k === "eq") { bm.mark(1, 1, "ok"); K.say(bm, T("Both have a strictly dominant strategy → \\(s^D=(F,F)\\) is a <b>strict dominant strategy equilibrium</b>.", "Keduanya punya strategi dominan ketat → \\(s^D=(F,F)\\) adalah <b>ekuilibrium strategi dominan ketat</b>.")); }
    else if (k === "caveat") { bm.mark(1, 1, "ok"); bm.emph(1, 1, 0); bm.emph(1, 1, 1); K.say(bm, `<span style="color:var(--grn)">✓ ${T("equilibrium", "ekuilibrium")} = (F, F)</span> &nbsp; <span style="color:var(--red)">✗ ${T("not", "bukan")} (−4, −4)</span><br><small class="mut">${T("(−4, −4) is what they <i>get</i>, not what they <i>do</i>.", "(−4, −4) adalah yang mereka <i>dapat</i>, bukan yang mereka <i>lakukan</i>.")}</small>`); }
    else { st.innerHTML = fig(T("Why can't there be two?", "Mengapa tidak mungkin ada dua?") + " " + ME, K.cards([
      T("Suppose A and B were <b>both</b> strictly dominant for me.", "Andaikan A dan B <b>keduanya</b> dominan ketat bagi saya."),
      T("A dominant ⇒ A beats B everywhere: \\(v(A,\\cdot)&gt;v(B,\\cdot)\\).", "A dominan ⇒ A mengalahkan B di mana-mana: \\(v(A,\\cdot)&gt;v(B,\\cdot)\\)."),
      T("B dominant ⇒ B beats A everywhere: \\(v(B,\\cdot)&gt;v(A,\\cdot)\\).", "B dominan ⇒ B mengalahkan A di mana-mana: \\(v(B,\\cdot)&gt;v(A,\\cdot)\\)."),
      T("Both at once is impossible (x &gt; y and y &gt; x). So at most one, and the equilibrium is unique.", "Keduanya sekaligus mustahil (x &gt; y dan y &gt; x). Jadi paling banyak satu, dan ekuilibriumnya tunggal.")], "all", 1), T("Proof of Proposition 4.1 by contradiction", "Bukti Proposisi 4.1 dengan kontradiksi"), true); }
  };

  St["s-d3"] = (k, st) => {
    if (k === "exist") {
      const bm = K.mxFig(st, "Battle of the Sexes", BOS(), T("Underlined = Alex's best reply to that column.", "Bergaris bawah = balasan terbaik Alex untuk kolom itu.")); bm.lines({ p2: false });
      K.say(bm, T("If Chris picks O, Alex wants O (2 &gt; 0). If Chris picks F, Alex wants F (1 &gt; 0). The best choice <b>flips</b>: nothing is dominated, nothing is dominant.", "Jika Chris pilih O, Alex ingin O (2 &gt; 0). Jika Chris pilih F, Alex ingin F (1 &gt; 0). Pilihan terbaik <b>berbalik</b>: tidak ada yang terdominasi, tidak ada yang dominan."));
    } else if (k === "inv") {
      const g = PD(), base = clone(g.P); let sel = [0, 0], eps = .5;
      st.innerHTML = fig(T("Shake a payoff by ε", "Goyang satu payoff sebesar ε") + " " + ME, `<div class="h"></div>` + K.slider("ep", "ε", -.9, .9, .1, eps) + `<div class="readout o"></div>`, T("Click a cell, then move ε. Gaps in the PD are 1, so |ε| &lt; 1 never changes the answer.", "Klik satu sel, lalu geser ε. Selisih di PD adalah 1, jadi |ε| &lt; 1 tak pernah mengubah jawaban."), true);
      const bm = K.BM($(".h", st), g);
      const draw = () => {
        g.P = clone(base); g.P[sel[0]][sel[1]] = g.P[sel[0]][sel[1]].map(x => +(x + eps).toFixed(2)); bm.g.P = g.P; bm.fill().clear().mark(...sel, "hl");
        const d1 = verdict(g, 1, 1, 0), d2 = verdict(g, 2, 1, 0); $(".epv", st).textContent = F(eps);
        $(".o", st).innerHTML = `${T("Player 1", "Pemain 1")}: ${d1[0]}<br>${T("Player 2", "Pemain 2")}: ${d2[0]}`;
      };
      bm.onClick((i, j) => { sel = [i, j]; draw(); }); $(".ep", st).oninput = e => { eps = +e.target.value; draw(); }; draw();
    } else if (k === "pareto") {
      const bm = K.mxFig(st, T("Prisoner's Dilemma", "Dilema Tahanan"), PD()); bm.mark(1, 1, "bad"); bm.mark(0, 0, "ok");
      K.say(bm, T("Predicted: (F, F) → (−4, −4). But (M, M) → (−2, −2) is better for <b>both</b>. The equilibrium is <b>not Pareto optimal</b>.", "Prediksi: (F, F) → (−4, −4). Tapi (M, M) → (−2, −2) lebih baik bagi <b>keduanya</b>. Ekuilibriumnya <b>tidak optimal Pareto</b>."));
    } else if (k === "mafia") {
      const g = PD(); let z = 0;
      st.innerHTML = fig(T("PD with a mafia punishment z for finking", "PD dengan hukuman mafia z untuk yang mengaku"), `<div class="h"></div>` + K.slider("zz", "z", 0, 3, .1, z, "var(--red)") + `<div class="readout o"></div>`, T("Every F payoff loses z. Watch which row and column win.", "Setiap payoff F berkurang z. Perhatikan baris dan kolom mana yang menang."), true);
      const bm = K.BM($(".h", st), g);
      const draw = () => {
        g.P = [[[-2, -2], [-5, -1 - z]], [[-1 - z, -5], [-4 - z, -4 - z]]].map(r => r.map(c => c.map(x => +x.toFixed(2)))); bm.g.P = g.P; bm.fill().clear(); $(".zzv", st).textContent = F(z);
        const d = verdict(g, 1, 0, 1), mDom = z > 1 + 1e-9, fDom = z < 1 - 1e-9;
        if (mDom) bm.mark(0, 0, "ok"); else if (fDom) bm.mark(1, 1, "ok");
        $(".o", st).innerHTML = `${T("Against M", "Melawan M")}: −2 vs ${F(-1 - z)} · ${T("against F", "melawan F")}: −5 vs ${F(-4 - z)}<br><span style="color:${mDom ? "var(--grn)" : fDom ? "var(--red)" : "var(--acc)"}">${d[0]}</span> → ${mDom ? T("prediction <b>(M, M)</b>, Pareto optimal", "prediksi <b>(M, M)</b>, optimal Pareto") : fDom ? T("prediction <b>(F, F)</b>", "prediksi <b>(F, F)</b>") : T("z = 1 exactly: ties, only weak dominance", "z = 1 tepat: seri, hanya dominasi lemah")}`;
      };
      $(".zz", st).oninput = e => { z = +e.target.value; draw(); }; draw();
    } else {
      cmpW(st, T("Weak vs strict: a tiny example", "Lemah vs ketat: contoh kecil") + " " + ME, { R: ["T", "B"], C: ["L", "R"], P: [[[2, 1], [1, 0]], [[2, 0], [3, 1]]] }, { who: 1, a: 1, b: 0 },
        T("B is never worse than T and sometimes better: weak dominance (2 = 2 at L).", "B tidak pernah lebih buruk dari T dan kadang lebih baik: dominasi lemah (2 = 2 di L)."));
    }
  };

  /* ======================= 4.2 ======================= */
  St["s-e1"] = (k, st) => {
    const t = T("Game (4.1)", "Permainan (4.1)"), g = G41();
    if (k === "idea") { st.innerHTML = fig(T("The IESDS loop", "Putaran IESDS"), `<div class="flow" style="flex-direction:column;align-items:stretch"><div>${T("Full game", "Permainan lengkap")}</div><span>↓ ${T("remove strictly dominated strategies", "buang strategi terdominasi ketat")}</span><div>${T("Smaller game", "Permainan lebih kecil")}</div><span>↓ ${T("new strategies may now be dominated: remove them", "strategi baru bisa jadi terdominasi: buang")}</span><div>${T("Even smaller game", "Permainan lebih kecil lagi")}</div><span>↓ ${T("… until nothing changes", "… sampai tak ada yang berubah")}</span><div class="now">${T("Survivors = prediction", "Yang bertahan = prediksi")}</div></div>`, "", true); }
    else if (k === "r0") cmpW(st, t + " · " + T("try it yourself first", "coba sendiri dulu"), g, { who: 2, a: 2, b: 1 }, T("Hint: compare C and R for player 2.", "Petunjuk: bandingkan C dan R untuk pemain 2."));
    else if (k === "r1") iesFig(st, t + " · " + T("round 1", "ronde 1"), g, {}, { band: [["col", 1], ["col", 2]], emph: [[0, 1, 1], [1, 1, 1], [2, 1, 1], [0, 2, 1], [1, 2, 1], [2, 2, 1]], bad: [["col", 1]], say: T("R vs C for <span class='k2'>player 2</span>: 2 &gt; 1, 6 &gt; 4, 8 &gt; 6 → remove <b>C</b>.", "R vs C untuk <span class='k2'>pemain 2</span>: 2 &gt; 1, 6 &gt; 4, 8 &gt; 6 → buang <b>C</b>.") });
    else if (k === "r2") iesFig(st, t + " · " + T("round 2", "ronde 2"), g, { c: [1] }, { band: [["row", 0]], emph: [[0, 0, 0], [0, 2, 0], [1, 0, 0], [1, 2, 0], [2, 0, 0], [2, 2, 0]], bad: [["row", 1], ["row", 2]], say: T("Without C, <span class='k1'>player 1</span>'s U (4, 6) beats M (2, 3) and D (3, 2) → remove <b>M, D</b>.", "Tanpa C, U milik <span class='k1'>pemain 1</span> (4, 6) mengalahkan M (2, 3) dan D (3, 2) → buang <b>M, D</b>.") });
    else if (k === "r3") iesFig(st, t + " · " + T("round 3", "ronde 3"), g, { c: [1, 2], r: [1, 2] }, { ok: [[0, 0]], emph: [[0, 0, 1], [0, 2, 1]], say: T("Only U is left; <span class='k2'>player 2</span> gets 3 from L, 2 from R → remove R. <b>(U, L)</b> survives.", "Hanya U tersisa; <span class='k2'>pemain 2</span> dapat 3 dari L, 2 dari R → buang R. <b>(U, L)</b> bertahan.") });
    else st.innerHTML = fig(T("The algorithm as a flowchart", "Algoritma sebagai diagram alir"), K.svg(460, 300,
      K.box(140, 10, 180, 40, T("1 · k = 0, full sets", "1 · k = 0, himpunan lengkap"), "var(--line)") + K.arr(230, 50, 230, 78) +
      K.box(110, 80, 240, 46, T("2 · any strictly dominated|strategy left?", "2 · masih ada strategi|terdominasi ketat?"), "var(--acc)", { sw: 3 }) +
      K.arr(350, 103, 392, 103, "var(--grn)") + K.txt(371, 95, T("yes", "ya"), "var(--grn)", { b: 1, size: 12 }) +
      K.box(330, 150, 125, 56, T("3 · remove them|k = k + 1", "3 · buang|k = k + 1"), "var(--grn)") + `<path d="M400,106 L400,148" style="stroke:var(--grn);stroke-width:2.2"/>` +
      `<path d="M392,206 L392,236 L60,236 L60,103 L100,103" style="fill:none;stroke:var(--grn);stroke-width:2.2;stroke-dasharray:5 4"/>` + K.arr(92, 103, 108, 103, "var(--grn)") + K.txt(220, 252, T("back to step 2", "kembali ke langkah 2"), "var(--grn)", { size: 12 }) +
      K.arr(230, 126, 230, 160, "var(--red)") + K.txt(246, 148, T("no", "tidak"), "var(--red)", { b: 1, size: 12, anc: "start" }) +
      K.box(140, 162, 180, 40, T("4 · survivors = prediction", "4 · sisa = prediksi"), "var(--red)"), 560), T("Definition 4.4: whatever survives is an iterated-elimination equilibrium.", "Definisi 4.4: yang bertahan adalah ekuilibrium eliminasi berulang."), true);
  };

  St["s-e2"] = (k, st) => {
    if (k === "set") {
      let q = 40;
      st.innerHTML = fig(T("Demand: more output → lower price", "Permintaan: produksi lebih banyak → harga lebih rendah"), `<div class="pl"></div>` + K.slider("qq", "q = q₁ + q₂", 0, 100, 1, q) + `<div class="readout o"></div>`, "", true);
      const draw = () => { $(".pl", st).innerHTML = PL({ x: [0, 100], y: [0, 100], w: 420, h: 250, xl: "q", yl: "p", tx: [0, 50, 100], ty: [0, 10, 50, 100], f: [{ fn: x => 100 - x, c: "var(--acc)", lab: "p = 100 − q", lx: 80 }], hl: [{ y: 10, c: "var(--red)", lab: T("cost per unit = 10", "biaya per unit = 10") }], pts: [{ x: q, y: 100 - q, c: "var(--p1)" }] });
        $(".qqv", st).textContent = q; $(".o", st).innerHTML = `p = 100 − ${q} = <b>${100 - q}</b> · ${T("margin per unit", "margin per unit")} = ${100 - q} − 10 = <b>${90 - q}</b>`; };
      $(".qq", st).oninput = e => { q = +e.target.value; draw(); }; draw();
    } else {
      let q2 = 20, q1 = k === "foc" ? 20 : 35;
      st.innerHTML = fig(T("Firm 1's profit hill", "Bukit laba perusahaan 1"), `<div class="pl"></div>` + K.slider("a2", T("belief q₂", "keyakinan q₂"), 0, 90, 1, q2, "var(--p2)") + K.slider("a1", T("try q₁", "coba q₁"), 0, 90, .5, q1, "var(--p1)") + `<div class="readout o"></div>`,
        T("Dashed line = slope at your q₁. The top is where the slope is 0.", "Garis putus-putus = kemiringan di q₁ pilihanmu. Puncaknya di mana kemiringan = 0."), true);
      const draw = () => {
        const v = x => 90 * x - x * x - x * q2, s = 90 - 2 * q1 - q2, b = Math.max(0, (90 - q2) / 2);
        $(".pl", st).innerHTML = PL({ x: [0, 90], y: [-1000, 2100], w: 440, h: 270, ml: 50, xl: "q₁", yl: "v₁", tx: [0, 30, 45, 60, 90], ty: [-1000, 0, 1000, 2000],
          f: [{ fn: x => v(x) < -1000 ? NaN : v(x), c: "var(--p1)" }, { fn: x => v(q1) + s * (x - q1), a: Math.max(0, q1 - 15), b: Math.min(90, q1 + 15), c: "var(--acc)", dash: "6 4", w: 2 }],
          vl: [{ x: b, c: "var(--grn)", lab: `${T("top", "puncak")} q₁ = ${F(b)}` }], pts: [{ x: q1, y: v(q1), c: "var(--acc)" }, { x: b, y: v(b), c: "var(--grn)" }] });
        $(".a2v", st).textContent = q2; $(".a1v", st).textContent = F(q1);
        $(".o", st).innerHTML = `\\(v_1=90(${F(q1)})-(${F(q1)})^2-(${F(q1)})(${q2})=${F(v(q1))}\\)<br>${T("slope", "kemiringan")} \\(=90-2(${F(q1)})-${q2}=${F(s)}\\) → ${Math.abs(s) < 1e-9 ? T("<b style='color:var(--grn)'>zero: you are at the top ✓</b>", "<b style='color:var(--grn)'>nol: kamu di puncak ✓</b>") : s > 0 ? T("positive: go <b>right</b> (produce more)", "positif: geser <b>kanan</b> (produksi lebih)") : T("negative: go <b>left</b> (produce less)", "negatif: geser <b>kiri</b> (produksi kurang)")}<br>BR: \\(q_1=(90-${q2})/2=${F(b)}\\)`;
        K.tex($(".o", st));
      };
      $(".a2", st).oninput = e => { q2 = +e.target.value; draw(); }; $(".a1", st).oninput = e => { q1 = +e.target.value; draw(); }; draw();
    }
  };

  St["s-e3"] = (k, st) => {
    if (k === "r1") {
      let q2 = 20;
      st.innerHTML = fig(T("Why 45 beats anything above 45", "Mengapa 45 mengalahkan semua di atas 45"), `<div class="pl"></div>` + K.slider("b2", T("whatever q₂ is", "q₂ berapa pun"), 0, 90, 1, q2, "var(--p2)") + `<div class="readout o"></div>`,
        T("Red zone: q₁ &gt; 45. The green dot (q₁ = 45) is higher than every red point, for every q₂.", "Zona merah: q₁ &gt; 45. Titik hijau (q₁ = 45) lebih tinggi dari setiap titik merah, untuk setiap q₂."), true);
      const draw = () => { const v = x => 90 * x - x * x - x * q2;
        $(".pl", st).innerHTML = PL({ x: [0, 90], y: [-3000, 2100], w: 440, h: 270, ml: 50, xl: "q₁", yl: "v₁", tx: [0, 45, 90], ty: [-2000, 0, 2000], rect: [{ x0: 45, x1: 90, y0: -3000, y1: 2100, c: "var(--red)", op: .1 }], f: [{ fn: x => v(x) < -3000 ? NaN : v(x), c: "var(--p1)" }, { fn: x => v(x) < -3000 ? NaN : v(x), a: 45, b: 90, c: "var(--red)", w: 3.5 }], pts: [{ x: 45, y: v(45), c: "var(--grn)", lab: `v₁(45) = ${F(v(45))}` }] });
        $(".b2v", st).textContent = q2; $(".o", st).innerHTML = `v₁(45, ${q2}) = 2025 − 45·${q2} = <b>${2025 - 45 * q2}</b>; ${T("the hill falls to the right of", "bukit turun di kanan")} ${F(Math.max(0, (90 - q2) / 2))} ≤ 45.`; };
      $(".b2", st).oninput = e => { q2 = +e.target.value; draw(); }; draw();
    } else brRounds(st, { a: 90, k: { r2: 2, r3: 3, lim: 6 }[k] ?? 1, title: T("Figure 4.1 idea: the surviving square shrinks", "Ide Gambar 4.1: kotak yang bertahan menyusut"), cap: T("Shaded square = quantities still allowed for both firms. It shrinks to the crossing point (30, 30).", "Kotak berarsir = jumlah yang masih boleh untuk kedua perusahaan. Menyusut ke titik potong (30, 30).") });
  };

  St["s-e4"] = (k, st) => {
    if (k === "exist") st.innerHTML = fig(T("What IESDS gives in each game", "Hasil IESDS di tiap permainan"), `<table class="cmp"><tr><th>${T("game", "permainan")}</th><th>${T("survivors", "yang bertahan")}</th></tr><tr><td>PD</td><td class="y">(F, F)</td></tr><tr><td>(4.1)</td><td class="y">(U, L)</td></tr><tr><td>Cournot</td><td class="y">(30, 30)</td></tr><tr><td>Battle of the Sexes</td><td class="n">${T("everything", "semuanya")}</td></tr></table>`, T("Something always survives, but sometimes it is everything.", "Selalu ada yang bertahan, tapi kadang semuanya."), true);
    else if (k === "uniq") { const bm = K.mxFig(st, "Battle of the Sexes", BOS()); K.say(bm, T("Compare O vs F for each player: each wins once. Nothing can be removed → IESDS says nothing.", "Bandingkan O vs F untuk tiap pemain: masing-masing menang sekali. Tak ada yang bisa dibuang → IESDS tak berkata apa-apa.")); }
    else if (k === "pareto") {
      const bm = K.mxFig(st, T("Game (4.1)", "Permainan (4.1)"), G41()); bm.mark(0, 0, "bad"); bm.mark(1, 1, "ok"); bm.mark(2, 1, "ok");
      st.insertAdjacentHTML("beforeend", fig(T("Cournot profits", "Laba Cournot"), PL({ x: [0, 4], y: [0, 1100], w: 380, h: 190, ty: [0, 900, 1000], bars: [{ x0: .5, x1: 1.5, y: 900, c: "var(--red)", lab: "q = 30 → 900" }, { x0: 2.5, x1: 3.5, y: 1000, c: "var(--grn)", lab: "q = 20 → 1000" }] }), ""));
      K.say(bm, T("Dashed red: the IESDS outcome (4, 3). Green: (8, 4) and (9, 6) are better for <b>both</b>.", "Merah putus-putus: hasil IESDS (4, 3). Hijau: (8, 4) dan (9, 6) lebih baik bagi <b>keduanya</b>."));
    } else { const bm = K.mxFig(st, T("Prisoner's Dilemma", "Dilema Tahanan"), PD()); bm.goneRow(0); bm.goneCol(0); bm.mark(1, 1, "ok"); K.say(bm, T("One round of IESDS removes M for both players at once, leaving exactly \\(s^D=(F,F)\\).", "Satu ronde IESDS membuang M untuk kedua pemain sekaligus, menyisakan tepat \\(s^D=(F,F)\\).")); }
  };

  /* ======================= 4.3 ======================= */
  function brClick(st, title, g, j0, cap, extra) {
    const bm = K.mxFig(st, title, g, cap || T("Click a column label = your belief about player 2.", "Klik label kolom = keyakinanmu tentang pemain 2."));
    const pick = j => { bm.clear(); bm.band("col", j); const m = Math.max(...g.P.map(r => r[j][0])), set = g.R.filter((_, i) => g.P[i][j][0] === m);
      g.R.forEach((_, i) => { bm.emph(i, j, 0); if (g.P[i][j][0] === m) bm.mark(i, j, "ok"); });
      K.say(bm, `${T("If player 2 plays", "Jika pemain 2 main")} <b>${g.C[j]}</b>: ${g.R.map((r, i) => `${r} → ${F(g.P[i][j][0])}`).join(", ")}<br>\\(BR_1(${g.C[j]})=\\{${set.join(",")}\\}\\)${set.length > 1 ? " ← " + T("a tie: more than one best response", "seri: lebih dari satu respons terbaik") : ""}` + (extra ? extra(j) : "")); };
    bm.onCol(pick); pick(j0); return bm;
  }
  St["s-b1"] = (k, st) => {
    if (k === "why") st.innerHTML = fig(T("Two ways to ask", "Dua cara bertanya"), K.cards([`<b>§4.1–4.2</b><br>${T("“What would a rational player <b>never</b> do?” → cross out", "“Apa yang <b>tidak pernah</b> dilakukan pemain rasional?” → coret")}`, `<b>§4.3</b><br>${T("“What <b>could</b> a rational player do, and under which belief?” → justify", "“Apa yang <b>mungkin</b> dilakukan pemain rasional, dan dengan keyakinan apa?” → benarkan")}`], [1]), "", true);
    else if (k === "bos" || k === "def") brClick(st, "Battle of the Sexes", BOS(), 0);
    else if (k === "claim") { const g = BOS(), bm = K.mxFig(st, T("Chris's view (player 2)", "Sudut pandang Chris (pemain 2)"), g); bm.band("row", 0); bm.emph(0, 0, 1); bm.emph(0, 1, 1); bm.mark(0, 0, "ok"); K.say(bm, T("Chris believes Alex picks O → compares row O: \\(v_2(O,O)=1&gt;0=v_2(O,F)\\) → Chris plays <b>O</b>.", "Chris yakin Alex pilih O → bandingkan baris O: \\(v_2(O,O)=1&gt;0=v_2(O,F)\\) → Chris main <b>O</b>.")); }
    else if (k === "p43") brClick(st, T("Prisoner's Dilemma: M is never best", "Dilema Tahanan: M tidak pernah terbaik"), PD(), 0, T("Click either column: M is never green.", "Klik kolom mana pun: M tidak pernah hijau."));
    else { const g = G41(), bm = K.mxFig(st, T("Game (4.1): is (U, L) a best response pair?", "Permainan (4.1): apakah (U, L) pasangan respons terbaik?"), g); bm.band("col", 0); bm.band("row", 0); bm.lines(); bm.mark(0, 0, "ok"); K.say(bm, T("Column L: U gives 4, the most (underlined). Row U: L gives 3, the most (overlined). So each is a best response to the other, as Prop 4.4 says.", "Kolom L: U memberi 4, terbanyak (garis bawah). Baris U: L memberi 3, terbanyak (garis atas). Jadi masing-masing respons terbaik terhadap yang lain, sesuai Prop 4.4.")); }
  };

  St["s-b2"] = (k, st) => {
    if (k === "belief" || k === "func") {
      let q2 = 30;
      st.innerHTML = fig(T("Cournot: one belief → one best reply", "Cournot: satu keyakinan → satu balasan terbaik"), `<div class="pl"></div>` + K.slider("c2", T("belief q₂", "keyakinan q₂"), 0, 100, 1, q2, "var(--p2)") + `<div class="readout o"></div>`, T("The blue line is a function: each height q₂ gives exactly one q₁.", "Garis biru adalah fungsi: tiap ketinggian q₂ memberi tepat satu q₁."), true);
      const draw = () => { const b = Math.max(0, (90 - q2) / 2);
        $(".pl", st).innerHTML = PL({ x: [0, 90], y: [0, 100], w: 420, h: 290, xl: "q₁", yl: "q₂", tx: [0, 22.5, 45, 90], ty: [0, 45, 90], segs: [{ x1: 45, y1: 0, x2: 0, y2: 90, c: "var(--p1)", w: 3 }, { x1: 0, y1: 90, x2: 0, y2: 100, c: "var(--p1)", w: 5 }, { x1: 0, y1: q2, x2: b, y2: q2, c: "var(--p2)", dash: "4 4" }], pts: [{ x: b, y: q2, c: "var(--acc)", lab: `(${F(b)}, ${q2})` }] });
        $(".c2v", st).textContent = q2; $(".o", st).innerHTML = q2 < 90 ? `BR₁(${q2}) = (90 − ${q2})/2 = <b>${F(b)}</b>` : T(`q₂ = ${q2} ≥ 90: price ≤ 10 already → BR₁ = <b>0</b>`, `q₂ = ${q2} ≥ 90: harga sudah ≤ 10 → BR₁ = <b>0</b>`); };
      $(".c2", st).oninput = e => { q2 = +e.target.value; draw(); }; draw();
    } else brClick(st, T("The tie game (§4.3.2)", "Permainan seri (§4.3.2)"), TIE(), k === "ties" ? 2 : 0);
  };

  St["s-b3"] = (k, st) => {
    if (k === "idea" || k === "never" || k === "iter") {
      const g = G41(), bm = K.mxFig(st, T("Game (4.1): mark every best reply", "Permainan (4.1): tandai semua balasan terbaik"), g, T("Underline = player 1's best in that column · overline = player 2's best in that row.", "Garis bawah = terbaik pemain 1 di kolom itu · garis atas = terbaik pemain 2 di baris itu."));
      bm.lines();
      if (k === "idea") K.say(bm, T("Ask of each strategy: is it underlined/overlined <b>somewhere</b>? Then some belief justifies it.", "Tanyakan tiap strategi: apakah ia bergaris <b>di suatu tempat</b>? Jika ya, ada keyakinan yang membenarkannya."));
      else { bm.row(1, "bad"); bm.col(1, "bad"); K.say(bm, T("Row <b>M</b> is never underlined and column <b>C</b> is never overlined: they are <b>never a best response</b>.", "Baris <b>M</b> tidak pernah bergaris bawah dan kolom <b>C</b> tidak pernah bergaris atas: keduanya <b>tidak pernah respons terbaik</b>.") + (k === "iter" ? "<br>" + T("Remove them and repeat in the smaller game → again only <b>(U, L)</b> survives, the same as IESDS.", "Buang keduanya lalu ulangi di permainan lebih kecil → lagi-lagi hanya <b>(U, L)</b> bertahan, sama dengan IESDS.") : "")); }
    } else brRounds(st, { a: 90, k: k === "cour" ? 1 : 3, title: T("Rationalizability in Cournot", "Rasionalisasi di Cournot"), cap: T("Same shrinking square as IESDS: only (30, 30) can be justified forever.", "Kotak menyusut yang sama seperti IESDS: hanya (30, 30) yang bisa dibenarkan selamanya.") });
  };

  St["s-b4"] = (k, st) => {
    if (k === "rules" || k === "pay") {
      let s = [1, 5, 18];
      st.innerHTML = fig(T("Beauty-contest calculator (3 players)", "Kalkulator beauty contest (3 pemain)") + " " + ME, [0, 1, 2].map(i => K.slider("p" + i, T("player", "pemain") + " " + (i + 1), 0, 20, 1, s[i], ["var(--p1)", "var(--p2)", "var(--pur)"][i])).join("") + `<div class="pl"></div><div class="readout o"></div>`, T("Try the book's examples: 1, 5, 18 and 2, 2, 5.", "Coba contoh buku: 1, 5, 18 dan 2, 2, 5."), true);
      const draw = () => {
        const n = 3, avg = s.reduce((a, b) => a + b) / n, tg = .75 * avg, d = s.map(x => Math.abs(x - tg)), m = Math.min(...d), W = s.map((_, i) => Math.abs(d[i] - m) < 1e-9), nw = W.filter(Boolean).length;
        s.forEach((x, i) => $(`.p${i}v`, st).textContent = x);
        $(".pl", st).innerHTML = PL({ x: [0, 20], y: [0, 4], w: 440, h: 130, tx: [0, 5, 10, 15, 20], ty: [], vl: [{ x: avg, c: "var(--mut)", lab: T("avg", "rata2") + " " + K.f2(avg), dy: 0 }, { x: tg, c: "var(--acc)", lab: "¾ = " + K.f2(tg), dy: 16, left: true }],
          pts: s.map((x, i) => ({ x, y: 1 + i * .9, c: ["var(--p1)", "var(--p2)", "var(--pur)"][i], r: W[i] ? 8 : 5, lab: "P" + (i + 1) + (W[i] ? " ★" : "") })) });
        $(".o", st).innerHTML = `${T("average", "rata-rata")} = (${s.join(" + ")})/3 = ${K.f2(avg)} · ¾ × ${K.f2(avg)} = <b>${K.f2(tg)}</b><br>${T("distances", "jarak")}: ${d.map((x, i) => "P" + (i + 1) + " " + K.f2(x)).join(", ")}<br>${T("winners", "pemenang")}: ${s.map((_, i) => W[i] ? "P" + (i + 1) : "").filter(Boolean).join(", ")} → ${T("each gets", "masing-masing dapat")} n/m − 1 = 3/${nw} − 1 = <b>${K.f2(3 / nw - 1)}</b>; ${T("losers", "yang kalah")} −1`;
      };
      [0, 1, 2].forEach(i => $(".p" + i, st).oninput = e => { s[i] = +e.target.value; draw(); }); draw();
    } else {
      let r = { r20: 1, rounds: 19, eval: 19 }[k] ?? 1, two = false;
      st.innerHTML = fig(T("Removing never-best numbers, round by round", "Membuang angka yang tak pernah terbaik, ronde demi ronde"), `<div class="pl"></div>` + K.slider("rr", T("rounds done", "ronde selesai"), 0, 20, 1, r) + `<div class="ctrl"><label><input type="checkbox" class="two"> ${T("only n = 2 players", "hanya n = 2 pemain")}</label></div><div class="readout o"></div>`, "", true);
      const draw = () => {
        const max = r >= 20 ? (two ? 0 : 1) : Math.max(two ? 0 : 1, 20 - r);
        $(".pl", st).innerHTML = PL({ x: [-.6, 20.6], y: [0, 1.2], w: 460, h: 110, tx: [0, 5, 10, 15, 20], ty: [], bars: [...Array(21).keys()].map(x => ({ x0: x - .38, x1: x + .38, y: 1, c: x <= max ? "var(--grn)" : "var(--line)", op: x <= max ? .85 : .5 })) });
        $(".rrv", st).textContent = r;
        $(".o", st).innerHTML = `${T("still possible", "masih mungkin")}: {0, …, ${max}}` .replace("{0, …, 0}", "{0}").replace("{0, …, 1}", "{0, 1}") + "<br>" +
          (r === 0 ? T("Start: any number 0–20.", "Mulai: angka apa pun 0–20.") : max > 1 ? T(`Round ${r}: if all others pick at most ${max + 1}, then ${max + 1} is beaten by ${max}. Remove it.`, `Ronde ${r}: jika semua lainnya memilih paling besar ${max + 1}, maka ${max + 1} dikalahkan ${max}. Buang.`) :
            two ? T("With two players only <b>0</b> survives.", "Dengan dua pemain hanya <b>0</b> yang bertahan.") : T("With n &gt; 2 the process stops at <b>{0, 1}</b>: both are rationalizable.", "Dengan n &gt; 2 proses berhenti di <b>{0, 1}</b>: keduanya dapat dirasionalisasi."));
      };
      $(".rr", st).oninput = e => { r = +e.target.value; draw(); }; $(".two", st).onchange = e => { two = e.target.checked; draw(); }; draw();
    }
  };

  /* ======================= Wrap-up ======================= */
  St["s-sum"] = (k, st) => {
    const y = t => `<td class="y">${t}</td>`, n = t => `<td class="n">${t}</td>`, all = T("anything", "apa saja");
    st.innerHTML = fig(T("Which concept predicts what?", "Konsep mana memprediksi apa?"), `<table class="cmp"><tr><th></th><th>PD</th><th>(4.1)</th><th>Cournot</th><th>BoS</th></tr>
      <tr><th>${T("dominance", "dominasi")}</th>${y("(F, F)")}${n("—")}${n("—")}${n("—")}</tr>
      <tr><th>IESDS</th>${y("(F, F)")}${y("(U, L)")}${y("30, 30")}${n(all)}</tr>
      <tr><th>${T("rationalizable", "rasionalisasi")}</th>${y("(F, F)")}${y("(U, L)")}${y("30, 30")}${n(all)}</tr>
      <tr><th>${T("Pareto optimal?", "optimal Pareto?")}</th>${n("✗")}${n("✗")}${n("✗")}<td>—</td></tr></table>`,
      k === "5" ? T("The red BoS column is the motivation for Chapter 5 (Nash equilibrium).", "Kolom BoS yang merah adalah motivasi Bab 5 (ekuilibrium Nash).") : T("Each row assumes more about what players know.", "Tiap baris mengasumsikan lebih banyak tentang apa yang diketahui pemain."), true);
  };

  St["s-ex"] = (k, st) => {
    const t = T("Exercise 4.5", "Latihan 4.5"), g = E45();
    if (k === "q5") cmpW(st, t + " · " + T("try first", "coba dulu"), g, { who: 1, a: 1, b: 0 });
    else if (k === "a1") iesFig(st, t + " · " + T("round 1", "ronde 1"), g, {}, { band: [["row", 0], ["row", 1]], emph: [[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 0, 0], [1, 1, 0], [1, 2, 0]], bad: [["row", 0]], say: T("M (8, 4, 9) &gt; U (6, 2, 8) → remove <b>U</b>.", "M (8, 4, 9) &gt; U (6, 2, 8) → buang <b>U</b>.") });
    else if (k === "a2") iesFig(st, t + " · " + T("round 2", "ronde 2"), g, { r: [0] }, { band: [["col", 1], ["col", 2]], emph: [[1, 1, 1], [2, 1, 1], [1, 2, 1], [2, 2, 1]], bad: [["col", 1]], say: T("R (5, 7) &gt; C (4, 6) → remove <b>C</b>.", "R (5, 7) &gt; C (4, 6) → buang <b>C</b>.") });
    else if (k === "a3") iesFig(st, t + " · " + T("stop", "berhenti"), g, { r: [0], c: [1] }, { ok: [[1, 0], [1, 2], [2, 0], [2, 2]], say: T("M vs D: 8 = 8 (tie) → no strict dominance. L vs R: 2 &lt; 5 but 10 &gt; 7 → none. <b>Four profiles survive.</b>", "M vs D: 8 = 8 (seri) → tidak ada dominasi ketat. L vs R: 2 &lt; 5 tapi 10 &gt; 7 → tidak ada. <b>Empat profil bertahan.</b>") });
    else if (k === "q6" || k === "b1") {
      let tj = 4;
      st.innerHTML = fig(T("Roommates: payoff hill for t_i", "Teman sekamar: bukit payoff untuk t_i"), `<div class="pl"></div>` + K.slider("tj", T("other's time t_j", "waktu lawan t_j"), 0, 12, .5, tj, "var(--p2)") + `<div class="readout o"></div>`, "", true);
      const draw = () => { const v = x => (10 - tj) * x - x * x, b = Math.max(0, (10 - tj) / 2);
        $(".pl", st).innerHTML = PL({ x: [0, 10], y: [-20, 28], w: 420, h: 240, xl: "tᵢ", yl: "vᵢ", tx: [0, 2.5, 5, 10], ty: [0, 25], f: [{ fn: v, c: "var(--p1)" }], vl: [{ x: b, c: "var(--grn)", lab: "BR = " + F(b) }], pts: [{ x: b, y: v(b), c: "var(--grn)" }] });
        $(".tjv", st).textContent = F(tj); $(".o", st).innerHTML = `BR = (10 − ${F(tj)})/2 = <b>${F(b)}</b>${tj > 10 ? T(" (capped at 0)", " (dibatasi 0)") : ""}`; };
      $(".tj", st).oninput = e => { tj = +e.target.value; draw(); }; draw();
    } else brRounds(st, { a: 10, v: "t", k: k === "b2" ? 1 : 8, title: T("Roommates: rounds of IESDS", "Teman sekamar: ronde IESDS"), cap: T("Same logic as Cournot with 10 instead of 90 → t = 10/3.", "Logika sama seperti Cournot dengan 10 menggantikan 90 → t = 10/3.") });
  };
  Deck.init();
})();
