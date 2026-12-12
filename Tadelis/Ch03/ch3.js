/* Chapter 3 stage figures & widgets (bilingual). Each Deck.stage[id](key, el) redraws the right-hand stage. */
(function () {
  const { $, $$ } = Deck, St = Deck.stage, K = Kit, T = K.T, F = K.F, fig = K.fig, PL = K.plot, ME = K.ME;
  const GRN = "var(--grn)", RED = "var(--red)", ACC = "var(--acc)";
  const cards = (items, now, cols) => K.cards(items, now, cols);
  const yes = t => `<b style="color:var(--grn)">${t}</b>`, no = t => `<b style="color:var(--red)">${t}</b>`;
  const r2 = x => Math.round(x * 100) / 100;

  /* ---------- games (book payoffs unless marked) ---------- */
  const PD = () => ({ R: ["M", "F"], C: ["M", "F"], P: [[[-2, -2], [-5, -1]], [[-1, -5], [-4, -4]]] });
  const YRS = [[[2, 2], [5, 1]], [[1, 5], [4, 4]]];               // years in prison (row, col)
  const RPSn = ["R", "P", "S"], beat = (a, b) => (a - b + 3) % 3 === 1 ? 1 : a === b ? 0 : -1; // P beats R, S beats P, R beats S
  const RPS = () => ({ R: RPSn, C: RPSn, P: [0, 1, 2].map(i => [0, 1, 2].map(j => [beat(i, j), -beat(i, j)])) });
  const BOS = () => ({ R: ["O", "F"], C: ["O", "F"], r: "Alex", c: "Chris", P: [[[2, 1], [0, 0]], [[0, 0], [1, 2]]] });
  const PK = () => ({ R: ["L", "R"], C: ["L", "R"], r: T("Kicker", "Penendang"), c: T("Goalie", "Kiper"), P: [[[-1, 1], [1, -1]], [[1, -1], [-1, 1]]] });
  const MU = () => ({ R: ["Sutro", "Coit"], C: ["Sutro", "Coit"], P: [[[1, 1], [0, 0]], [[0, 0], [1, 1]]] });
  const SH = () => ({ R: ["S", "H"], C: ["S", "H"], P: [[[3, 3], [0, 1]], [[1, 0], [1, 1]]] });
  const MP = () => ({ R: ["H", "T"], C: ["H", "T"], P: [[[1, -1], [-1, 1]], [[-1, 1], [1, -1]]] });
  const pname = k => [T("Player 1", "Pemain 1"), T("Player 2", "Pemain 2"), T("Player 3", "Pemain 3")][k];

  /* =============== OPENING =============== */
  St["s-o1"] = (k, st) => {
    if (k === "curve") {
      let you = 70, avg = 60;
      st.innerHTML = fig(T("Graded on a curve", "Dinilai dengan kurva") + " " + ME, `<div class="pl"></div>` + K.slider("yy", T("your score", "skormu"), 0, 100, 1, you, "var(--p1)") + K.slider("aa", T("class average", "rata-rata kelas"), 0, 100, 1, avg, "var(--p2)") + `<div class="readout o"></div>`,
        T("My grading rule: A if you beat the average by 15+, B by 5+, C within ±5, D down to −15, else E.", "Aturan nilai saya: A jika di atas rata-rata 15+, B 5+, C dalam ±5, D sampai −15, selain itu E."), true);
      const draw = () => {
        const d = you - avg, g = d >= 15 ? "A" : d >= 5 ? "B" : d >= -5 ? "C" : d >= -15 ? "D" : "E";
        $(".pl", st).innerHTML = PL({ x: [0, 3], y: [0, 100], w: 360, h: 200, tx: [], ty: [0, 50, 100], bars: [{ x0: .4, x1: 1.3, y: you, c: "var(--p1)", lab: T("you ", "kamu ") + you }, { x0: 1.7, x1: 2.6, y: avg, c: "var(--p2)", lab: T("class ", "kelas ") + avg }] });
        $(".yyv", st).textContent = you; $(".aav", st).textContent = avg;
        $(".o", st).innerHTML = `${T("gap", "selisih")} = ${you} − ${avg} = <b>${d > 0 ? "+" : ""}${d}</b> → ${T("grade", "nilai")} <b style="font-size:20px">${g}</b><br><span class="mut">${T("Move only the class average: your grade changes though you did nothing.", "Geser hanya rata-rata kelas: nilaimu berubah padahal kamu tidak berbuat apa-apa.")}</span>`;
      };
      $(".yy", st).oninput = e => { you = +e.target.value; draw(); }; $(".aa", st).oninput = e => { avg = +e.target.value; draw(); }; draw();
      return;
    }
    const c = k === "course";
    const s = K.box(10, 70, 140, 56, c ? T("Actions:|how hard to study", "Tindakan:|seberapa keras belajar") : T("Actions A", "Tindakan A"), "var(--p1)", { b: 1 }) +
      K.box(220, 70, 140, 56, c ? T("Outcomes:|learning, grade", "Hasil:|ilmu, nilai") : T("Outcomes X", "Hasil X"), ACC, { b: 1 }) +
      K.box(220, 8, 140, 40, c ? T("Nature: exam mood", "Alam: suasana ujian") : T("Nature (luck)", "Alam (untung)"), "var(--mut)", { dash: 1 }) +
      K.box(220, 150, 140, 50, c ? T("Preferences:|higher grade better", "Preferensi:|nilai tinggi lebih baik") : T("Preferences ≿", "Preferensi ≿"), GRN) +
      K.arr(150, 98, 218, 98, "var(--fg)") + K.arr(290, 48, 290, 68, "var(--mut)") + K.arr(290, 148, 290, 128, GRN) +
      K.txt(186, 90, T("causes", "menyebabkan"), "var(--mut)", { size: 11 }) + K.txt(410, 103, T("only YOU", "hanya KAMU"), RED, { b: 1 }) + K.txt(410, 120, T("+ luck", "+ untung"), RED, { b: 1 });
    st.innerHTML = fig(c ? T("Your course as a decision problem (Ch. 1–2)", "Kuliahmu sebagai masalah keputusan (Bab 1–2)") : T("A decision problem: three parts", "Masalah keputusan: tiga bagian"), K.svg(460, 210, s, 520), c ? T("Everything here is chosen by you or by luck. Next step: the curve.", "Semua di sini dipilih olehmu atau oleh keberuntungan. Langkah berikut: kurva.") : "", true);
  };

  St["s-o2"] = (k, st) => {
    if (k === "noise") {
      st.innerHTML = fig(T("Nature vs other players", "Alam vs pemain lain"), cards([
        `<b>🎲 ${T("Nature", "Alam")}</b><br>${T("no goals · does not think · does not care what you do", "tak punya tujuan · tidak berpikir · tak peduli apa yang kamu lakukan")}`,
        `<b>🧠 ${T("Classmates", "Teman sekelas")}</b><br>${T("have goals · guess what <i>you</i> do · know that you guess too", "punya tujuan · menebak apa yang <i>kamu</i> lakukan · tahu kamu juga menebak")}`], [1]) +
        `<div class="readout">${T("Treating thinking players as random noise is not rational. We need a new tool: the <b>game</b>.", "Menganggap pemain yang berpikir sebagai noise acak tidak rasional. Kita butuh alat baru: <b>permainan</b>.")}</div>`, "", true);
    } else if (k === "step1") {
      const s = K.box(10, 40, 150, 60, T("Day 1|you study", "Hari 1|kamu belajar"), "var(--p1)", { b: 1 }) + `<rect x="178" y="20" width="14" height="110" style="fill:var(--mut);opacity:.5"/>` + K.txt(185, 148, T("curtain: I can't see", "tirai: saya tak melihat"), "var(--mut)", { size: 11 }) +
        K.box(210, 40, 150, 60, T("Day 2|I study", "Hari 2|saya belajar"), "var(--p2)", { b: 1 }) + K.arr(160, 70, 176, 70) + K.arr(194, 70, 208, 70) +
        K.box(70, 170, 230, 40, T("= as if we chose at the same time", "= seolah memilih bersamaan"), GRN, { b: 1 });
      st.innerHTML = fig(T("Step 1: simultaneous = without seeing", "Langkah 1: serentak = tanpa melihat"), K.svg(370, 220, s, 460), T("Later in clock time, but no information advantage.", "Lebih belakang menurut jam, tetapi tanpa keuntungan informasi."), true);
    } else {
      const s = K.box(10, 30, 120, 60, T("I: Paper|you: Scissors", "Saya: Kertas|kamu: Gunting"), ACC) + K.arr(130, 60, 158, 60) + K.box(160, 30, 110, 60, T("Outcome:|you win", "Hasil:|kamu menang"), GRN, { b: 1 }) + K.arr(270, 60, 298, 60) +
        K.box(300, 20, 140, 80, T("Payoffs:|you +$0.10|me −$0.10", "Payoff:|kamu +$0,10|saya −$0,10"), "var(--p2)");
      st.innerHTML = fig(T("Step 2: choices → outcome → payoffs", "Langkah 2: pilihan → hasil → payoff"), K.svg(450, 120, s, 540), T("Rock-paper-scissors: the joy of winning also counts as payoff.", "Batu-gunting-kertas: senangnya menang juga dihitung sebagai payoff."), true);
    }
  };

  let ckLev = 2;
  St["s-o3"] = (k, st) => {
    if (k === "four") {
      const rows = [[T("my actions A", "tindakanku A"), T("all actions of <b>all</b> players", "semua tindakan <b>semua</b> pemain")], [T("all outcomes X", "semua hasil X"), T("all outcomes", "semua hasil")], [T("how my action → outcome", "bagaimana tindakanku → hasil"), T("how each <b>combination</b> of actions → outcome", "bagaimana setiap <b>kombinasi</b> tindakan → hasil")], [T("my preferences", "preferensiku"), T("<b>every</b> player's preferences", "preferensi <b>setiap</b> pemain")]];
      st.innerHTML = fig(T("From one decision maker to a game", "Dari satu pengambil keputusan ke permainan"), `<table><tr><th>#</th><th>${T("Ch. 1: I know", "Bab 1: saya tahu")}</th><th>${T("Ch. 3: common knowledge", "Bab 3: pengetahuan bersama")}</th></tr>${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>`, T("The right column must be common knowledge (next step).", "Kolom kanan harus menjadi pengetahuan bersama (langkah berikut)."), true);
    } else if (k === "ck") {
      st.innerHTML = fig(T("The tower of knowing", "Menara pengetahuan"), K.slider("lv", T("level", "tingkat"), 1, 6, 1, ckLev) + `<div class="h"></div><div class="readout o"></div>`, "", true);
      const draw = () => {
        let h = `<div class="nest top" style="border-color:var(--grn)">E: ${T("“exam tomorrow”", "“besok ujian”")}</div>`;
        for (let n = 1; n <= ckLev; n++) h = `<div class="nest top"><b>${T("everyone", "semua orang")}</b> ${T("knows that", "tahu bahwa")}${h}</div>`;
        $(".h", st).innerHTML = h; $(".lvv", st).textContent = ckLev;
        $(".o", st).innerHTML = ckLev < 6 ? T(`Level ${ckLev} true. Still not common knowledge: level ${ckLev + 1} could fail.`, `Tingkat ${ckLev} benar. Belum pengetahuan bersama: tingkat ${ckLev + 1} bisa gagal.`) : T("…and so on <b>forever</b>. Only if every level holds is E common knowledge.", "…dan seterusnya <b>tanpa akhir</b>. Hanya jika setiap tingkat benar, E adalah pengetahuan bersama.");
      };
      $(".lv", st).oninput = e => { ckLev = +e.target.value; draw(); }; draw();
    } else if (k === "rain") {
      st.innerHTML = fig(T("Common knowledge or not?", "Pengetahuan bersama atau bukan?"), cards([
        `<b>🌧 ${T("Walking in the rain together", "Berjalan bersama di bawah hujan")}</b><br>${T("we both see it and see each other wet", "kita berdua melihatnya dan melihat satu sama lain basah")}<br>${yes("✓ " + T("common knowledge", "pengetahuan bersama"))}`,
        `<b>📢 ${T("“Exam tomorrow” in class", "“Besok ujian” di kelas")}</b><br>${T("I heard it; were you daydreaming?", "saya dengar; apakah kamu melamun?")}<br>${no("✗ " + T("not common knowledge", "bukan pengetahuan bersama"))}`], "all"), "", true);
    } else {
      st.innerHTML = fig(T("Why we need it: a chain of guesses", "Mengapa perlu: rantai tebakan"), `<div class="flow" style="flex-direction:column;align-items:stretch">` +
        [T("I want to predict <b>your</b> choice", "Saya ingin memprediksi pilihan<b>mu</b>"), T("your choice depends on how you see the game", "pilihanmu bergantung pada caramu melihat permainan"), T("…which includes what you think <b>I</b> see", "…yang mencakup apa yang kamu kira <b>saya</b> lihat"), T("…which includes what I think you think I see …", "…yang mencakup apa yang saya kira kamu kira saya lihat …")].map((x, i) => `<div class="${i === 3 ? "now" : ""}">${x}</div>`).join("") + `</div>`,
        T("Common knowledge makes every link of this chain solid.", "Pengetahuan bersama membuat setiap mata rantai ini kokoh."), true);
    }
  };

  /* =============== 3.1 =============== */
  let units = 7;
  St["s-a1"] = (k, st) => {
    if (k === "nf") {
      st.innerHTML = fig(T("A normal-form game: three features", "Permainan bentuk normal: tiga ciri"), `<div class="flow"><div class="now">1 · ${T("players", "pemain")}</div><span>+</span><div class="now">2 · ${T("actions of each", "tindakan masing-masing")}</div><span>+</span><div class="now">3 · ${T("payoff for each <b>combination</b>", "payoff untuk setiap <b>kombinasi</b>")}</div></div>`, T("No randomness yet: no mixed actions, no Nature.", "Belum ada keacakan: tanpa tindakan campuran, tanpa Alam."), true);
    } else if (k === "plan") {
      st.innerHTML = fig(T("A strategy = a full plan, written in advance", "Strategi = rencana lengkap, ditulis di muka"), `<table><tr><th>${T("if they ask…", "jika mereka bertanya…")}</th><th>${T("candidate A answers", "calon A menjawab")}</th><th>${T("candidate B answers", "calon B menjawab")}</th></tr><tr><td>\\(q_1\\): ${T("taxes?", "pajak?")}</td><td>\\(a_1\\)</td><td>\\(a_1'\\)</td></tr><tr><td>\\(q_2\\): ${T("schools?", "sekolah?")}</td><td>\\(a_2\\)</td><td>\\(a_2'\\)</td></tr><tr><td>\\(q_3\\): ${T("roads?", "jalan?")}</td><td>\\(a_3\\)</td><td>\\(a_3'\\)</td></tr></table>`, T("Each column is one strategy: an answer ready for every question.", "Setiap kolom adalah satu strategi: jawaban siap untuk setiap pertanyaan."), true);
    } else if (k === "def") {
      const pill = (t, c) => `<span style="display:inline-block;border:2px solid ${c};border-radius:14px;padding:2px 10px;margin:2px">${t}</span>`;
      st.innerHTML = fig(T("Menus and a profile", "Menu dan profil"), `<div style="font-size:15px;line-height:2.1">\\(S_1\\) = ${pill("M", "var(--p1)")}${pill("F", "var(--p1)")}<br>\\(S_2\\) = ${pill("M", "var(--p2)")}${pill("F", "var(--p2)")}<br>${T("a profile", "satu profil")}: \\(s=(s_1,s_2)=\\) ${pill(`<span class="k1">F</span>, <span class="k2">M</span>`, ACC)}</div>`, T("One pick per player, in player order.", "Satu pilihan per pemain, urut pemain."), true);
    } else if (k === "study") {
      st.innerHTML = fig(T("Pure strategy: study units", "Strategi murni: unit belajar"), K.slider("su", "\\(s_i\\)", 1, 12, 1, units, "var(--p1)") + `<div class="h"></div><div class="readout o"></div>`, T("\\(S_i=\\{1,\\dots,12\\}\\): 12 possible pure strategies.", "\\(S_i=\\{1,\\dots,12\\}\\): 12 kemungkinan strategi murni."), true);
      const draw = () => {
        let s = ""; for (let u = 0; u < 12; u++) s += `<rect x="${10 + u * 33}" y="10" width="30" height="40" rx="4" style="fill:${u < units ? "var(--p1)" : "var(--card)"};stroke:var(--line)"/>` + K.txt(25 + u * 33, 66, `${(u + 1) * 15}′`, "var(--mut)", { size: 10 });
        $(".h", st).innerHTML = K.svg(410, 75, s, 470); $(".suv", st).textContent = units;
        const m = units * 15, hm = x => `${Math.floor(x / 60)} h ${x % 60} min`;
        $(".o", st).innerHTML = `${units} × 15 = <b>${m}</b> min = ${hm(m)} ${T("studying", "belajar")} · 180 − ${m} = ${180 - m} min = ${hm(180 - m)} ${T("relaxing", "santai")}`;
      };
      $(".su", st).oninput = e => { units = +e.target.value; draw(); }; draw();
    } else {
      const faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
      st.innerHTML = fig(T("Not allowed yet: choosing by a die", "Belum boleh: memilih dengan dadu") + ` <span class="tag t-pre"></span>`, `<table><tr>${faces.map(f => `<td style="font-size:34px;text-align:center">${f}</td>`).join("")}</tr><tr>${faces.map((f, i) => `<td style="text-align:center">${(i + 1) * 15}′</td>`).join("")}</tr><tr>${faces.map(() => `<td style="text-align:center" class="mut">1/6</td>`).join("")}</tr></table>`,
        T("A random plan over pure strategies = a <b>mixed strategy</b> (Chapter 6).", "Rencana acak atas strategi murni = <b>strategi campuran</b> (Bab 6)."), true);
    }
  };

  const G33 = { R: ["U", "D"], C: ["L", "C", "R"], P: [[[3, 1], [0, 2], [2, 2]], [[1, 0], [4, 3], [0, 1]]] };
  St["s-a2"] = (k, st) => {
    if (k === "def") {
      st.innerHTML = fig(T("The triple", "Tripelnya"), `<div class="flow"><div class="now">\\(N\\)<br><span class="mut">${T("who plays", "siapa yang main")}</span></div><div class="now">\\(\\{S_i\\}\\)<br><span class="mut">${T("each one's menu", "menu masing-masing")}</span></div><div class="now">\\(\\{v_i\\}\\)<br><span class="mut">${T("each one's payoff rule", "aturan payoff masing-masing")}</span></div></div>`, "", true);
      return;
    }
    const showV = k !== "prod";
    st.innerHTML = fig(T("\\(S_1\\times S_2\\): every pair", "\\(S_1\\times S_2\\): setiap pasangan") + (showV ? " " + ME : ""), `<table class="mx"><tr><td></td>${G33.C.map(c => `<th class="cl">${c}</th>`).join("")}</tr>${G33.R.map((r, i) => `<tr><th class="rl">${r}</th>${G33.C.map((c, j) => `<td class="c" data-i="${i}" data-j="${j}">(<span class="k1">${r}</span>, <span class="k2">${c}</span>)</td>`).join("")}</tr>`).join("")}</table><div class="readout o"></div>`,
      showV ? T("Click a cell: \\(v_1\\) and \\(v_2\\) each return one number (my example numbers).", "Klik sel: \\(v_1\\) dan \\(v_2\\) masing-masing mengembalikan satu angka (angka contoh saya).") : T("\\(S_1=\\{U,D\\}\\), \\(S_2=\\{L,C,R\\}\\): 2 × 3 = 6 profiles.", "\\(S_1=\\{U,D\\}\\), \\(S_2=\\{L,C,R\\}\\): 2 × 3 = 6 profil."), true);
    const o = $(".o", st);
    const pick = (i, j) => { $$("td.c", st).forEach(x => x.classList.toggle("hl", +x.dataset.i === i && +x.dataset.j === j)); const p = G33.P[i][j], s = `${G33.R[i]},${G33.C[j]}`; o.innerHTML = `\\(v_1(${s})=${p[0]}\\) &nbsp;·&nbsp; \\(v_2(${s})=${p[1]}\\)`; K.tex(o); };
    if (showV) { $$("td.c", st).forEach(x => x.onclick = () => pick(+x.dataset.i, +x.dataset.j)); pick(1, 1); }
    else o.innerHTML = T("6 cells = 6 profiles. Each cell is one input for the payoff functions.", "6 sel = 6 profil. Setiap sel adalah satu input bagi fungsi payoff.");
  };

  St["s-a3"] = (k, st) => {
    if (k === "story") {
      st.innerHTML = fig(T("The set-up", "Situasinya"), cards([`<b>${T("Room 1", "Ruang 1")}</b><br><span class="k1">${T("suspect 1", "tersangka 1")}</span>: M ${T("or", "atau")} F?`, `<b>${T("Room 2", "Ruang 2")}</b><br><span class="k2">${T("suspect 2", "tersangka 2")}</span>: M ${T("or", "atau")} F?`], "all") + `<div class="readout">${T("No talking between rooms: a static game.", "Tak bisa bicara antar-ruang: permainan statis.")}</div>`, "", true);
      return;
    }
    const years = k === "years", g = PD(); if (years) g.P = YRS;
    const bm = K.mxFig(st, years ? T("Years in prison", "Tahun penjara") : T("Payoffs = −years", "Payoff = −tahun"), g, T("Click a cell.", "Klik sel."));
    const pick = (i, j) => { bm.clear(); bm.mark(i, j, "hl"); const y = YRS[i][j], s = `${g.R[i]},${g.C[j]}`;
      K.say(bm, `${T("Player 1 plays", "Pemain 1 main")} <b>${g.R[i]}</b>, ${T("player 2 plays", "pemain 2 main")} <b>${g.C[j]}</b> → ${T("years", "tahun")} <span class="k1">${y[0]}</span>, <span class="k2">${y[1]}</span><br>\\(v_1(${s})=${-y[0]}\\), \\(v_2(${s})=${-y[1]}\\)`); };
    bm.onClick(pick); pick(0, 1);
  };

  St["s-a4"] = (k, st) => {
    if (k === "set" || k === "comp") {
      const comp = k === "comp";
      st.innerHTML = fig(comp ? T("Competitive benchmark: supply = demand", "Pembanding kompetitif: penawaran = permintaan") : T("Demand: more output → lower price", "Permintaan: produksi lebih banyak → harga lebih rendah"),
        `<div class="pl">` + PL({ x: [0, 100], y: [0, 100], w: 420, h: 250, xl: "q", yl: "p", tx: [0, 25, 50, 100], ty: [0, 50, 100], f: [{ fn: x => 100 - x, c: ACC, lab: "p = 100 − q", lx: 70 }].concat(comp ? [{ fn: x => x, c: "var(--p1)", lab: T("supply q = p", "penawaran q = p"), lx: 72, ldy: 14 }] : []), pts: comp ? [{ x: 50, y: 50, c: GRN, lab: "p = 50, q = 50", dy: -10 }] : [] }) + `</div>`,
        comp ? T("Each firm sells 25 at price 50, profit 625.", "Tiap perusahaan menjual 25 pada harga 50, laba 625.") : T("Cost of each firm: \\(c_i(q_i)=q_i^2\\).", "Biaya tiap perusahaan: \\(c_i(q_i)=q_i^2\\)."), true);
    } else if (k === "dev") {
      let q1 = 24;
      st.innerHTML = fig(T("Firm 1's profit when firm 2 makes 25", "Laba perusahaan 1 saat perusahaan 2 membuat 25"), `<div class="pl"></div>` + K.slider("q1", T("try q₁", "coba q₁"), 0, 37.5, .25, q1, "var(--p1)") + `<div class="readout o"></div>`, T("Green dot = the top of the hill (the method comes in Ch. 4–5).", "Titik hijau = puncak bukit (metodenya di Bab 4–5).") + " " + ME, true);
      const v = x => (75 - x) * x - x * x;
      const draw = () => {
        $(".pl", st).innerHTML = PL({ x: [0, 37.5], y: [0, 760], w: 440, h: 250, ml: 46, xl: "q₁", yl: "v₁", tx: [0, 10, 18.75, 25, 37.5], ty: [0, 625, 703], f: [{ fn: v, c: "var(--p1)" }], hl: [{ y: 625, c: "var(--mut)", lab: T("competitive 625", "kompetitif 625") }],
          pts: [{ x: 25, y: 625, c: "var(--mut)", lab: "25", dy: 16 }, { x: 18.75, y: v(18.75), c: GRN, lab: "18.75 → 703.1", dy: -9, anc: "middle", dx: 0 }, { x: q1, y: v(q1), c: ACC }] });
        $(".q1v", st).textContent = F(q1);
        $(".o", st).innerHTML = `p = 100 − ${F(q1)} − 25 = <b>${F(75 - q1)}</b> · v₁ = ${F(75 - q1)} × ${F(q1)} − ${F(q1)}² = <b>${F(r2(v(q1)))}</b> ${v(q1) > 625 + 1e-9 ? yes("&gt; 625") : ""}`;
      };
      $(".q1", st).oninput = e => { q1 = +e.target.value; draw(); }; draw();
    } else {
      let q2 = 70;
      st.innerHTML = fig(T("The payoff function has two pieces", "Fungsi payoff punya dua potong"), `<div class="pl"></div>` + K.slider("q2", T("firm 2's s₂", "s₂ perusahaan 2"), 0, 100, 1, q2, "var(--p2)") + `<div class="readout o"></div>`, "", true);
      const draw = () => {
        const kink = 100 - q2, v = x => x + q2 < 100 ? (100 - x - q2) * x - x * x : -x * x, cl = y => y < -2500 ? NaN : y;
        $(".pl", st).innerHTML = PL({ x: [0, 100], y: [-2500, 1400], w: 440, h: 260, ml: 50, xl: "s₁", yl: "v₁", tx: [0, 25, 50, 75, 100], ty: [-2500, -1000, 0, 1000],
          f: [{ fn: x => x < kink ? cl(v(x)) : NaN, c: "var(--p1)" }, { fn: x => x >= kink ? cl(v(x)) : NaN, c: RED, dash: "6 4" }], vl: [{ x: kink, c: "var(--mut)", lab: `s₁ + s₂ = 100`, left: kink > 60 }] });
        $(".q2v", st).textContent = q2;
        $(".o", st).innerHTML = `<span style="color:var(--p1)">━</span> ${T("price positive", "harga positif")}: \\((100-s_1-${q2})s_1-s_1^2\\) · <span style="color:var(--red)">┅</span> ${T("from", "mulai")} \\(s_1\\ge${kink}\\): ${T("price 0, only cost", "harga 0, hanya biaya")} \\(-s_1^2\\)`; K.tex($(".o", st));
      };
      $(".q2", st).oninput = e => { q2 = +e.target.value; draw(); }; draw();
    }
  };

  /* voting */
  const V = ["Y", "N", "A"], ALL = []; V.forEach(a => V.forEach(b => V.forEach(c => ALL.push([a, b, c]))));
  const passes = p => p.filter(x => x === "Y").length > p.filter(x => x === "N").length;
  let votes = ["Y", "A", "A"];
  St["s-a5"] = (k, st) => {
    st.innerHTML = fig(T("Vote, and see the outcome", "Pilih, lalu lihat hasilnya"), [0, 1, 2].map(p => `<div class="vote"><span class="k${p + 1}" style="min-width:80px">${pname(p)}</span>${V.map(x => `<button data-p="${p}" data-v="${x}">${x}</button>`).join("")}</div>`).join("") + `<div class="readout o"></div><div class="chips" style="margin-top:8px"></div>`,
      k === "slip" ? T("Dashed = only one Y, yet in P (the book's list is right, its words are not).", "Putus-putus = hanya satu Y, tetapi di P (daftar buku benar, kata-katanya tidak).") : k === "pq" ? T("Green = P (10 profiles); grey = Q (17). Click a chip.", "Hijau = P (10 profil); abu = Q (17). Klik satu chip.") : T("Click Y / N / A for each player.", "Klik Y / N / A untuk tiap pemain."), true);
    const draw = () => {
      $$(".vote button", st).forEach(b => b.classList.toggle("on", votes[+b.dataset.p] === b.dataset.v));
      const y = votes.filter(x => x === "Y").length, n = votes.filter(x => x === "N").length, ok = y > n;
      $(".o", st).innerHTML = `(${votes.join(", ")}): #Y = ${y}, #N = ${n} → ${ok ? yes(T("new policy (in P)", "kebijakan baru (di P)")) : `<b>${T("status quo (in Q)", "status quo (di Q)")}</b>`}<br>${T("payoffs", "payoff")} (<span class="k1">${ok ? 1 : 0}</span>, <span class="k2">${ok ? 1 : 0}</span>, <span class="k3">${ok ? -1 : 0}</span>)`;
      $(".chips", st).innerHTML = (k === "set" ? [] : ALL).map(p => { const y1 = p.filter(x => x === "Y").length; return `<span class="${passes(p) ? "P" : ""} ${k === "slip" && passes(p) && y1 === 1 ? "hot" : ""} ${p.join() === votes.join() ? "now" : ""}" data-p="${p.join("")}">${p.join("")}</span>`; }).join("");
      $$(".chips span", st).forEach(c => c.onclick = () => { votes = c.dataset.p.split(""); draw(); });
    };
    $$(".vote button", st).forEach(b => b.onclick = () => { votes[+b.dataset.p] = b.dataset.v; draw(); }); draw();
  };

  /* =============== 3.2 =============== */
  St["s-b1"] = (k, st) => {
    if (k === "fin") {
      let s = ""; for (let q = 0; q <= 100; q++) s += `<circle cx="${12 + q * 4.3}" cy="30" r="${q % 25 ? 1.6 : 3}" style="fill:${q % 25 ? "var(--mut)" : ACC}"/>` + (q % 25 ? "" : K.txt(12 + q * 4.3, 54, q, "var(--fg)", { size: 11 }));
      st.innerHTML = fig(T("Cournot made finite: 101 strategies", "Cournot dibuat berhingga: 101 strategi"), K.svg(455, 64, s, 520) + `<div class="readout">\\(S_i=\\{0,1,\\dots,100\\}\\): ${T("whole shirts only; above 100 the price is 0 anyway.", "hanya kemeja utuh; di atas 100 harga tetap 0.")}</div>`, "", true);
    } else if (k === "mx") {
      const bm = K.mxFig(st, T("Anatomy of a matrix", "Anatomi matriks"), G33, "");
      bm.band("row", 0); bm.band("col", 1); bm.mark(0, 1, "hl");
      K.say(bm, `<span class="k1">${T("rows", "baris")}</span> = ${T("player 1's 2 strategies", "2 strategi pemain 1")} · <span class="k2">${T("columns", "kolom")}</span> = ${T("player 2's 3", "3 strategi pemain 2")}<br>${T("cell (U, C) holds", "sel (U, C) berisi")} (\\(v_1,v_2\\)) = (<span class="k1">0</span>, <span class="k2">2</span>)`);
    } else {
      st.innerHTML = fig(T("Voting as three 3×3 matrices (footnote 5)", "Voting sebagai tiga matriks 3×3 (catatan kaki 5)"), `<div class="h" style="display:flex;flex-direction:column;gap:2px"></div>`, T("Payoffs (v₁, v₂, v₃). Green cells = new policy.", "Payoff (v₁, v₂, v₃). Sel hijau = kebijakan baru."), true);
      V.forEach(c => {
        const d = document.createElement("div"); d.innerHTML = `<div class="k3" style="font-size:12.5px">${T("player 3 votes", "pemain 3 memilih")} ${c}</div>`; $(".h", st).appendChild(d);
        const g = { R: V, C: V, sm: true, r: "1", c: "2", P: V.map(a => V.map(b => passes([a, b, c]) ? [1, 1, -1] : [0, 0, 0])) };
        const bm = K.BM(d, g); V.forEach((a, i) => V.forEach((b, j) => { if (passes([a, b, c])) bm.mark(i, j, "ok"); }));
      });
    }
  };

  St["s-b2"] = (k, st) => {
    if (k === "bi") {
      const one = (t, w, cl) => `<div><div class="${cl}" style="font-size:13px">${t}</div><table class="mx sm"><tr><td></td><th class="cl">M</th><th class="cl">F</th></tr>${["M", "F"].map((r, i) => `<tr><th class="rl">${r}</th>${[0, 1].map(j => `<td class="c"><span class="${cl}">${PD().P[i][j][w]}</span></td>`).join("")}</tr>`).join("")}</table></div>`;
      st.innerHTML = fig(T("A bi-matrix = two matrices in one", "Bi-matriks = dua matriks dalam satu"), `<div style="display:flex;gap:26px;flex-wrap:wrap">${one(T("player 1's matrix", "matriks pemain 1"), 0, "k1")}${one(T("player 2's matrix", "matriks pemain 2"), 1, "k2")}</div>`, T("Stack them cell by cell and you get the usual PD matrix.", "Tumpuk sel demi sel dan kamu dapat matriks PD yang biasa."), true);
      return;
    }
    const rps = k === "rps", g = rps ? RPS() : PD(), nm = { R: T("rock", "batu"), P: T("paper", "kertas"), S: T("scissors", "gunting") };
    const bm = K.mxFig(st, rps ? T("Rock-paper-scissors", "Batu-gunting-kertas") : T("Prisoner's Dilemma", "Dilema Tahanan"), g, T("Click a cell.", "Klik sel."));
    const pick = (i, j) => { bm.clear(); bm.mark(i, j, "hl"); const p = g.P[i][j];
      K.say(bm, rps ? `${nm[g.R[i]]} vs ${nm[g.C[j]]}: ${p[0] === 0 ? T("tie", "seri") : p[0] > 0 ? T("player 1 wins", "pemain 1 menang") : T("player 2 wins", "pemain 2 menang")} → (<span class="k1">${p[0]}</span>, <span class="k2">${p[1]}</span>) · ${T("sum", "jumlah")} = ${p[0] + p[1]}`
        : `${T("row", "baris")} <span class="k1">${g.R[i]}</span>, ${T("column", "kolom")} <span class="k2">${g.C[j]}</span> → ${T("player 1 gets", "pemain 1 dapat")} <span class="k1">${p[0]}</span>, ${T("player 2 gets", "pemain 2 dapat")} <span class="k2">${p[1]}</span>`); };
    bm.onClick(pick); pick(rps ? 1 : 0, rps ? 0 : 1);
  };

  /* =============== 3.3 =============== */
  St["s-c1"] = (k, st) => {
    const g = PD(), bm = K.mxFig(st, T("Player 1's lawyer compares inside each column", "Pengacara pemain 1 membandingkan di dalam tiap kolom"), g, "");
    if (k === "f" || k === "m") {
      const j = k === "f" ? 1 : 0; bm.band("col", j); bm.emph(0, j, 0); bm.emph(1, j, 0); bm.mark(1, j, "ok");
      K.say(bm, `${T("If player 2 plays", "Jika pemain 2 main")} <b>${g.C[j]}</b>: F → <span class="k1">${g.P[1][j][0]}</span>, M → <span class="k1">${g.P[0][j][0]}</span>. ${yes(T("F is better.", "F lebih baik."))}`);
    } else if (k === "dil") {
      bm.mark(1, 1, "hl"); bm.mark(0, 0, "ok");
      K.say(bm, `${T("Both follow the advice", "Keduanya mengikuti nasihat")} → (F, F) = (−4, −4). ${T("Yet", "Padahal")} (M, M) = (−2, −2) ${T("is better for both.", "lebih baik bagi keduanya.")}`);
    } else K.say(bm, T("Describing the game is step one. Step two: what should each player do?", "Menggambarkan permainan adalah langkah satu. Langkah dua: apa yang sebaiknya dilakukan tiap pemain?"));
  };

  let alpha = .5;
  St["s-c2"] = (k, st) => {
    if (k === "mafia") {
      const g = PD(); g.P[1][0][0] = "−∞"; g.P[1][1][0] = "−∞";
      const bm = K.mxFig(st, T("Footnote 6: a psychopath brother", "Catatan kaki 6: saudara psikopat"), g, ""); bm.row(1, "dim"); bm.row(0, "ok");
      K.say(bm, T("Finking means death for player 1: \\(-\\infty\\) beats nothing, so M.", "Fink berarti mati bagi pemain 1: \\(-\\infty\\) tak mengalahkan apa pun, jadi M."));
      return;
    }
    if (k === "idea") alpha = .5;
    st.innerHTML = fig(T("PD with caring weight α", "PD dengan bobot kepedulian α") + (k === "alpha" ? " " + ME : ""), `<div class="h"></div>` + K.slider("al", "α", 0, 1, .05, alpha, GRN) + `<div class="readout o"></div>`,
      T("Payoff = −(my years) − α·(friend's years). The book uses α = ½.", "Payoff = −(tahunku) − α·(tahun teman). Buku memakai α = ½."), true);
    const draw = () => {
      $(".h", st).innerHTML = ""; const fx = x => F(r2(x));
      const g = { R: ["M", "F"], C: ["M", "F"], P: YRS.map(r => r.map(y => [fx(-y[0] - alpha * y[1]), fx(-y[1] - alpha * y[0])])) };
      const bm = K.BM($(".h", st), g), u = (i, j) => -YRS[i][j][0] - alpha * YRS[i][j][1];
      const mBetter = [0, 1].map(j => u(0, j) - u(1, j));
      [0, 1].forEach(j => bm.mark(mBetter[j] > 1e-9 ? 0 : mBetter[j] < -1e-9 ? 1 : 0, j, Math.abs(mBetter[j]) < 1e-9 ? "hl" : "ok"));
      $(".alv", st).textContent = F(alpha);
      const v = alpha > 1 / 3 + 1e-9 ? yes(T("M is always better → cooperation", "M selalu lebih baik → kerja sama")) : alpha < 1 / 3 - 1e-9 ? no(T("F is always better → the dilemma stays", "F selalu lebih baik → dilema tetap")) : `<b>${T("α = ⅓: exact tie in both columns", "α = ⅓: seri persis di kedua kolom")}</b>`;
      $(".o", st).innerHTML = `${T("vs M", "lawan M")}: M ${fx(u(0, 0))} ${T("vs", "vs")} F ${fx(u(1, 0))} · ${T("vs F", "lawan F")}: M ${fx(u(0, 1))} ${T("vs", "vs")} F ${fx(u(1, 1))}<br>${v} <span class="mut">(${T("threshold", "ambang")} α = ⅓)</span>`;
    };
    $(".al", st).oninput = e => { alpha = +e.target.value; draw(); }; draw();
  };

  St["s-c3"] = (k, st) => {
    const g = BOS(), bm = K.mxFig(st, "Battle of the Sexes", g, k === "dep" ? T("Click a column header (Chris's choice).", "Klik judul kolom (pilihan Chris).") : "");
    const col = j => { bm.clear(); bm.band("col", j); const b = j; bm.mark(b, j, "ok"); bm.emph(b, j, 0);
      K.say(bm, `${T("If Chris goes to", "Jika Chris pergi ke")} <b>${g.C[j]}</b>, ${T("Alex's best is", "terbaik bagi Alex adalah")} <b>${g.R[b]}</b> (${g.P[b][j][0]} &gt; ${g.P[1 - b][j][0]}). ${T("The best reply <b>changes</b> with Chris's choice.", "Respons terbaik <b>berubah</b> mengikuti pilihan Chris.")}`); };
    if (k === "dep") { bm.onCol(col); col(0); }
    else if (k === "sc") K.say(bm, `${T("Concept “play what is always best”", "Konsep “mainkan yang selalu terbaik”")}: ${no(T("no such action here → no prediction", "tak ada tindakan seperti itu di sini → tak ada prediksi"))}`);
    else if (k === "eq") { bm.lines(); bm.mark(0, 0, "ok"); bm.mark(1, 1, "ok"); K.say(bm, `<span class="tag t-pre"></span> ${T("Underlines mark best replies. Two cells where both are best-replying: (O, O) and (F, F). Two candidate equilibria (Chapter 5).", "Garis bawah menandai respons terbaik. Dua sel di mana keduanya merespons terbaik: (O, O) dan (F, F). Dua calon ekuilibrium (Bab 5).")}`); }
    else K.say(bm, T("Together beats apart for both; they disagree on where.", "Bersama lebih baik daripada terpisah bagi keduanya; mereka berbeda soal tempat."));
  };

  St["s-c4"] = (k, st) => {
    const A = [[T("Rational", "Rasional"), T("maximise payoff given beliefs", "memaksimalkan payoff sesuai keyakinan")], [T("Intelligent", "Cerdas"), T("knows the whole game", "tahu seluruh permainan")], [T("Common knowledge", "Pengetahuan bersama"), T("of 1 and 2", "atas 1 dan 2")], [T("Self-enforcing", "Menegakkan diri"), T("nobody wants to deviate alone", "tak ada yang ingin menyimpang sendiri")]];
    if (k === "se" || k === "mm") { K.devFig(st, T("Self-enforcing? Click a cell", "Menegakkan diri? Klik sel"), PD(), k === "se" ? [1, 1] : [0, 0]); return; }
    if (k === "third") {
      st.innerHTML = fig(T("Outside enforcer → add a player", "Penegak dari luar → tambah pemain"), `<div class="flow"><div>${pname(0)}</div><span>+</span><div>${pname(1)}</div><span>+</span><div class="now">⚖ ${T("court / mafia = player 3", "pengadilan / mafia = pemain 3")}</div></div>`, T("Its strategies: punish or not. Then the bigger game must be self-enforcing.", "Strateginya: menghukum atau tidak. Lalu permainan yang lebih besar harus menegakkan dirinya sendiri."), true);
      return;
    }
    const n = +k.slice(1) - 1;
    st.innerHTML = fig(T("The four assumptions", "Empat asumsi"), cards(A.map((a, i) => `<b>${i + 1}. ${a[0]}</b><br>${a[1]}`), [n], 2), "", true);
    $$(".cards > div", st).forEach((d, i) => { if (i > n) d.classList.add("off"); });
  };

  let eps = .01;
  St["s-c5"] = (k, st) => {
    if (k === "ex") {
      st.innerHTML = fig(T("An ad hoc concept that fails to exist", "Konsep ad hoc yang gagal ada"), cards([`<b>${T("Rule", "Aturan")}</b><br>${T("“choose what you think the opponent will choose”", "“pilih apa yang kamu kira dipilih lawan”")}`, `<b>${T("Software vs hardware", "Perangkat lunak vs keras")}</b><br>${T("menus differ → the rule has nothing to say", "menu berbeda → aturan tak berkata apa-apa")} ${no("✗")}`], "all"), "", true);
      return;
    }
    if (k === "un") {
      const bm = K.mxFig(st, T("“Anything can happen”", "“Apa pun bisa terjadi”"), BOS(), ""); [0, 1].forEach(i => [0, 1].forEach(j => bm.mark(i, j, "hl")));
      K.say(bm, T("Always exists (every cell is “predicted”) but tells us nothing. Useless.", "Selalu ada (setiap sel “diprediksi”) tetapi tak memberi tahu apa pun. Tidak berguna."));
      return;
    }
    st.innerHTML = fig(T("Shake the PD by ε (worst case)", "Goyang PD sebesar ε (kasus terburuk)") + " " + ME, `<div class="h"></div>` + K.slider("ep", "ε", 0, .8, .01, eps, ACC) + `<div class="readout o"></div>`,
      T("Every M payoff rises by ε, every F payoff falls by ε: the hardest test for “F is always better”.", "Setiap payoff M naik ε, setiap payoff F turun ε: ujian terberat bagi “F selalu lebih baik”."), true);
    const draw = () => {
      $(".h", st).innerHTML = ""; const base = PD().P, s = (i, x) => r2(x + (i === 0 ? eps : -eps));
      const P = base.map((r, i) => r.map((c, j) => [s(i, c[0]), s(j, c[1])]));
      const bm = K.BM($(".h", st), { R: ["M", "F"], C: ["M", "F"], P });
      const p1 = [0, 1].every(j => P[1][j][0] > P[0][j][0]), p2 = [0, 1].every(i => P[i][1][1] > P[i][0][1]);
      if (p1 && p2) bm.mark(1, 1, "ok");
      $(".epv", st).textContent = F(eps);
      $(".o", st).innerHTML = `${T("gap for player 1 vs M", "selisih pemain 1 lawan M")}: ${F(P[1][0][0])} − (${F(P[0][0][0])}) = <b>${F(r2(P[1][0][0] - P[0][0][0]))}</b> = 1 − 2ε<br>` + (p1 && p2 ? yes(T("F still always better: same prediction ✓", "F tetap selalu lebih baik: prediksi sama ✓")) : no(T("gap closed (ε ≥ ½): the comparison breaks", "selisih tertutup (ε ≥ ½): perbandingan rusak")));
    };
    $(".ep", st).oninput = e => { eps = +e.target.value; draw(); }; draw();
  };

  St["s-c6"] = (k, st) => {
    if (k === "why" || k === "def") {
      st.innerHTML = fig(T("Pareto dominance in words", "Dominasi Pareto dalam kata-kata"), `<div class="flow" style="flex-direction:column;align-items:stretch"><div>${T("Move from \\(s'\\) to \\(s\\):", "Pindah dari \\(s'\\) ke \\(s\\):")}</div><div class="now">① ${T("nobody loses", "tak ada yang rugi")} (\\(\\ge\\) ${T("for all", "untuk semua")})</div><div class="now">② ${T("somebody gains", "ada yang untung")} (\\(&gt;\\) ${T("for one", "untuk satu")})</div><div>⇒ \\(s'\\) ${T("was wasteful: Pareto dominated", "boros: didominasi-Pareto")}</div></div>`,
        T("The Gates transfer fails ①: Gates loses $10.", "Transfer Gates gagal di ①: Gates rugi $10."), true);
      return;
    }
    if (k === "eq") {
      const s = PL({ x: [0, 4], y: [0, 65], w: 380, h: 220, tx: [], ty: [0, 30, 60], bars: [{ x0: .3, x1: .9, y: 5, c: "var(--p1)", lab: "$5" }, { x0: 1, x1: 1.6, y: 5, c: "var(--p2)", lab: "$5" }, { x0: 2.3, x1: 2.9, y: 6, c: "var(--p1)", lab: "$6" }, { x0: 3, x1: 3.6, y: 60, c: "var(--p2)", lab: "$60" }],
        txt: [{ x: .95, y: 15, t: T("outcome 1", "hasil 1") }, { x: 2.6, y: 15, t: T("outcome 2", "hasil 2") }] });
      st.innerHTML = fig(T("Footnote 8: efficient ≠ equal", "Catatan kaki 8: efisien ≠ setara"), s, T("Outcome 2 Pareto dominates outcome 1 (6 ≥ 5, 60 &gt; 5), but it is far less equal.", "Hasil 2 mendominasi-Pareto hasil 1 (6 ≥ 5, 60 &gt; 5), tetapi jauh kurang setara."), true);
      return;
    }
    const g = PD(), bm = K.mxFig(st, T("Compare two cells", "Bandingkan dua sel"), g, T("Click cell A, then cell B. Green = Pareto optimal.", "Klik sel A, lalu sel B. Hijau = optimal Pareto."));
    const cellsL = [[0, 0], [0, 1], [1, 0], [1, 1]], pv = c => g.P[c[0]][c[1]], nm = c => `(${g.R[c[0]]}, ${g.C[c[1]]})`;
    const dom = (a, b) => pv(a).every((x, i) => x >= pv(b)[i]) && pv(a).some((x, i) => x > pv(b)[i]);
    const opt = c => !cellsL.some(d => dom(d, c));
    let sel = [];
    const draw = () => {
      bm.clear(); cellsL.forEach(c => bm.mark(...c, opt(c) ? "ok" : sel.some(d => d + "" === c + "") ? "bad" : "dim")); sel.forEach(c => bm.mark(...c, "hl"));
      if (sel.length < 2) { K.say(bm, sel.length ? `A = ${nm(sel[0])}. ${T("Now click B.", "Sekarang klik B.")}` : `${T("Pareto optimal", "Optimal Pareto")}: (M, M), (M, F), (F, M). ${T("Dominated", "Didominasi")}: (F, F).`); return; }
      const [a, b] = sel, A = pv(a), B = pv(b);
      K.say(bm, `A = ${nm(a)} = (${A}), B = ${nm(b)} = (${B})<br>` + (dom(a, b) ? yes(`A ${T("Pareto dominates", "mendominasi-Pareto")} B`) : dom(b, a) ? yes(`B ${T("Pareto dominates", "mendominasi-Pareto")} A`) : `<b>${T("Neither dominates: someone loses either way", "Tak ada yang mendominasi: selalu ada yang rugi")}</b>`));
    };
    bm.onClick((i, j) => { sel = sel.length >= 2 ? [[i, j]] : sel.concat([[i, j]]); draw(); });
    sel = [[0, 0], [1, 1]]; draw();
  };

  /* =============== WRAP-UP =============== */
  St["s-sum"] = (k, st) => {
    const items = [T("<b>Normal form</b>: \\(\\langle N,\\{S_i\\},\\{v_i\\}\\rangle\\)", "<b>Bentuk normal</b>: \\(\\langle N,\\{S_i\\},\\{v_i\\}\\rangle\\)"), T("<b>Matrix</b>: rows · columns · two payoffs per cell", "<b>Matriks</b>: baris · kolom · dua payoff per sel"), T("<b>Good concept</b>: existence · uniqueness · invariance", "<b>Konsep yang baik</b>: keberadaan · keunikan · invariansi"), T("<b>Pareto</b> judges outcomes; self-enforcement predicts them", "<b>Pareto</b> menilai hasil; menegakkan diri memprediksinya")];
    const n = +k; st.innerHTML = fig(T("Chapter 3 on one card", "Bab 3 dalam satu kartu"), cards(items, n === 5 ? "all" : [n - 1], 1), "", true);
  };

  St["s-ex1"] = (k, st) => {
    if (k === "ebay") {
      st.innerHTML = fig(T("An auction as a game", "Lelang sebagai permainan"), cards([`<b>${T("Players", "Pemain")}</b><br>${T("the bidders", "para penawar")}`, `<b>${T("Strategies", "Strategi")}</b><br>${T("bid amounts", "besar tawaran")}`, `<b>${T("Payoffs", "Payoff")}</b><br>${T("value − price if you win; 0 otherwise", "nilai − harga jika menang; 0 jika tidak")}`, `<b>${T("Interdependence", "Saling-ketergantungan")}</b><br>${T("who wins depends on <b>all</b> bids", "siapa menang bergantung pada <b>semua</b> tawaran")} ${yes("✓")}`], "all"), "", true);
      return;
    }
    K.devFig(st, k === "pk" ? T("3.2 Penalty kick (win 1, lose −1: my numbers)", "3.2 Penalti (menang 1, kalah −1: angka saya)") : T("3.3 Meeting up (meet 1, miss 0: my numbers)", "3.3 Bertemu (bertemu 1, tidak 0: angka saya)"), k === "pk" ? PK() : MU(), [0, 0],
      T("Click cells: arrows show who would want to switch (a preview of Chapter 5).", "Klik sel: panah menunjukkan siapa yang ingin pindah (pratinjau Bab 5)."));
  };

  St["s-ex2"] = (k, st) => {
    K.devFig(st, k === "sh" ? T("3.4 Stag hunt (book's numbers)", "3.4 Berburu rusa (angka buku)") : T("3.5 Matching pennies", "3.5 Mencocokkan koin"), k === "sh" ? SH() : MP(), [0, 0],
      T("Click cells: arrows show who would want to switch (a preview of Chapter 5).", "Klik sel: panah menunjukkan siapa yang ingin pindah (pratinjau Bab 5)."));
  };

  let pr = [50, 40];
  St["s-ex3"] = (k, st) => {
    st.innerHTML = fig(T("Price competition", "Persaingan harga") + " " + ME, `<div class="pl"></div>` + K.slider("pa", "p₁", 0, 100, 1, pr[0], "var(--p1)") + K.slider("pb", "p₂", 0, 100, 1, pr[1], "var(--p2)") + `<div class="readout o"></div>`,
      T("Curve = firm 1's profit for each p₁, given p₂.", "Kurva = laba perusahaan 1 untuk setiap p₁, dengan p₂ tetap."), true);
    const v = (a, b) => a < b ? a * (100 - a) : a === b ? a * (100 - a) / 2 : 0;
    const draw = () => {
      const [a, b] = pr;
      $(".pl", st).innerHTML = PL({ x: [0, 100], y: [0, 2600], w: 440, h: 240, ml: 50, xl: "p₁", yl: "v₁", tx: [0, 25, 50, 75, 100], ty: [0, 1250, 2500],
        f: [{ fn: x => x < b ? x * (100 - x) : NaN, c: "var(--p1)" }, { fn: x => x > b ? 0 : NaN, c: "var(--p1)" }, { fn: x => x * (100 - x), c: "var(--mut)", dash: "4 4", w: 1.5, op: .6 }], vl: [{ x: b, c: "var(--p2)", lab: "p₂" }], pts: [{ x: b, y: v(b, b), c: "var(--p2)", r: 4 }, { x: a, y: v(a, b), c: ACC }] });
      $(".pav", st).textContent = a; $(".pbv", st).textContent = b;
      $(".o", st).innerHTML = `${a < b ? T("firm 1 is cheaper: sells", "perusahaan 1 lebih murah: menjual") + ` 100 − ${a} = ${100 - a}` : a === b ? T("tie: each sells half of", "seri: masing-masing menjual separuh dari") + ` ${100 - a}` : T("firm 2 is cheaper: firm 1 sells 0", "perusahaan 2 lebih murah: perusahaan 1 menjual 0")}<br>v₁ = <b class="k1">${F(v(a, b))}</b> · v₂ = <b class="k2">${F(v(b, a))}</b>`;
    };
    $(".pa", st).oninput = e => { pr[0] = +e.target.value; draw(); }; $(".pb", st).oninput = e => { pr[1] = +e.target.value; draw(); }; draw();
  };

  St["s-ex4"] = (k, st) => {
    st.innerHTML = fig(T("3.7 Streetlamp: two matrices (C = contribute, N = not)", "3.7 Lampu jalan: dua matriks (C = menyumbang, N = tidak)"), `<div class="h" style="display:flex;gap:18px;flex-wrap:wrap"></div><div class="readout o"></div>`, T("Payoffs (v₁, v₂, v₃). Click a cell.", "Payoff (v₁, v₂, v₃). Klik sel."), true);
    const S2 = ["C", "N"], pay = c => { const lamp = c.filter(x => x === "C").length >= 2; return c.map(x => (lamp ? 3 : 0) - (x === "C" ? 1 : 0)); };
    const bms = [];
    S2.forEach((c3, m) => {
      const d = document.createElement("div"); d.innerHTML = `<div class="k3" style="font-size:12.5px">${T("player 3", "pemain 3")}: ${c3}</div>`; $(".h", st).appendChild(d);
      const bm = K.BM(d, { R: S2, C: S2, sm: true, r: "1", c: "2", P: S2.map(a => S2.map(b => pay([a, b, c3]))) }); bms.push(bm);
      bm.onClick((i, j) => pick(i, j, m));
    });
    const pick = (i, j, m) => {
      bms.forEach(b => b.clear()); bms[m].mark(i, j, "hl"); 
      const c = [S2[i], S2[j], S2[m]], n = c.filter(x => x === "C").length, p = pay(c);
      $(".o", st).innerHTML = `(${c.join(", ")}): ${n} ${T("contribute", "menyumbang")} → ${n >= 2 ? yes(T("lamp built", "lampu dibangun")) : no(T("no lamp", "tak ada lampu"))} → (<span class="k1">${p[0]}</span>, <span class="k2">${p[1]}</span>, <span class="k3">${p[2]}</span>)`;
    };
    k === "fr" ? pick(0, 1, 1) : pick(0, 0, 1);
  };

  Deck.init();
})();
