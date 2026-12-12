/* Leimar, "game theory and biology": stage figures & widgets. Each Deck.stage[id](key, el) redraws the right-hand stage. */
(function () {
  const { $, $$, fig, duo } = Deck, PL = Deck.plot, St = Deck.stage, f2 = x => Deck.fmt(x, 2), f3 = x => Deck.fmt(x, 3);
  const tag = (c, t) => `<span class="tag ${c}">${t}</span>`, ME = tag("t-me", "NOT IN ARTICLE");
  const svg = (w, h, s, mw) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${mw || Math.round(w * 1.3)}px" font-family="system-ui,sans-serif" font-size="13">${s}</svg>`;
  const txt = (x, y, t, c = "var(--fg)", o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anc || "middle"}" style="fill:${c};paint-order:stroke;stroke:var(--card2);stroke-width:3px" font-size="${o.size || 13}" font-weight="${o.b ? 700 : 400}">${t}</text>`;
  const box = (x, y, w, h, t, c = "var(--line)", o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:${o.fill || "var(--card)"};stroke:${c};stroke-width:${o.sw || 2}"/>` +
    String(t).split("|").map((l, k, a) => `<text x="${x + w / 2}" y="${y + h / 2 + 4.5 + (k - (a.length - 1) / 2) * 15}" text-anchor="middle" style="fill:${o.tc || "var(--fg)"}" font-size="${o.size || 13}" font-weight="${o.b ? 700 : 400}">${l}</text>`).join("");
  const arr = (x1, y1, x2, y2, c = "var(--mut)", o = {}) => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 10 * Math.cos(a), hy = y2 - 10 * Math.sin(a), p = d => `${hx + 5.5 * Math.cos(a + d)},${hy + 5.5 * Math.sin(a + d)}`;
    return `<line x1="${x1}" y1="${y1}" x2="${hx}" y2="${hy}" style="stroke:${c};stroke-width:${o.w || 2.2}${o.dash ? ";stroke-dasharray:5 4" : ""}"/><polygon points="${x2},${y2} ${p(Math.PI / 2)} ${p(-Math.PI / 2)}" style="fill:${c}"/>`; };
  const curve = (x1, y1, x2, y2, bend, c, lab, o = {}) => { const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend, t = .92, ex = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, ey = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2;
    return `<path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" style="fill:none;stroke:${c};stroke-width:2.2"/>` + arr(ex, ey, x2, y2, c) + (lab ? txt((x1 + x2) / 2 - (y2 - y1) * bend / 2, (y1 + y2) / 2 + (x2 - x1) * bend / 2 + 4, lab, c, { size: o.size || 12.5, b: 1 }) : ""); };
  const cards = (items, now, cls = "") => `<div class="cards ${cls}">${items.map((x, i) => `<div class="${now === "all" || (now || []).includes(i) ? "now" : ""}">${x}</div>`).join("")}</div>`;
  const slider = (cl, lab, min, max, step, val, col) => `<div class="ctrl"><span style="width:150px${col ? ";color:" + col : ""}">${lab}</span><input type="range" class="${cl}" min="${min}" max="${max}" step="${step}" value="${val}"><b class="${cl}v"></b></div>`;

  /* ---------- sex-ratio model ---------- */
  const Bm = (xp, x) => [[(1 - xp) / (2 * (1 - x)), (1 - x) / (2 * x)], [xp / (2 * (1 - x)), .5]];
  const lam = (xp, x) => { const [[a, c], [d, e]] = Bm(xp, x), T = a + e, D = a * e - c * d; return (T + Math.sqrt(T * T - 4 * D)) / 2; };
  const Vp = (xp, x) => .5 * (1 - xp) / (1 - x) + .5 * xp / x;
  const mat = (M, o = {}) => `<table style="font-size:15px"><tr>${o.head ? `<th></th><th class="kf">from a female</th><th class="km">from a male</th>` : ""}</tr>${M.map((r, i) => `<tr>${o.head ? `<th class="${i ? "km" : "kf"}">to ${i ? "males" : "females"}</th>` : ""}${r.map((v, j) => `<td class="c" style="${(o.hl || []).some(h => h[0] === i && h[1] === j) ? "background:var(--hl);outline:2px solid var(--acc)" : ""}">${typeof v === "number" ? f3(v) : v}</td>`).join("")}</tr>`).join("")}</table>`;

  /* =================== INTRODUCTION =================== */
  St["s-i1"] = (k, st) => {
    if (k === "map" || k === "ess") st.innerHTML = fig("Three big application areas", cards([`<b>Animal fighting</b><br>Maynard Smith &amp; Price (1973)<br>→ the concept of an <b>ESS</b>`, `<b>Cooperation</b><br>Trivers (1971)`, `<b>Signalling</b><br>Grafen (1991)<br>e.g. males signal quality to females`, k === "ess" ? `<b>ESS</b> ${ME}<br>once common, no rare mutant strategy does better ≈ a Nash equilibrium kept in place by selection` : `<span class="mut">covered later in this article: cooperation (p. 122), signalling (p. 123)</span>`], k === "ess" ? [0, 3] : [0, 1, 2]), "From the article's first paragraph (book p. 119)", true);
    else {
      const ev = [[1874, "Darwin: sex-ratio puzzle", 0], [1884, "Düsing solves it", 0], [1930, "Fisher: reproductive value", 0], [1953, "Shaw & Mohler: first payoff function", 0], [1964, "Hamilton: kin selection", 0], [1971, "Trivers: reciprocal altruism", 0], [1973, "Maynard Smith & Price: ESS", 0], [1973, "Spence: job-market signalling", 1], [1975, "Zahavi: handicap principle", 0], [1981, "Axelrod & Hamilton: tit for tat", 0], [1991, "Grafen: signals as handicaps", 0], [2005, "Hammerstein & Hagen: joint bio–econ work", 1]];
      const X = y => 30 + (y - 1870) / 140 * 440; let s = `<line x1="20" y1="40" x2="490" y2="40" style="stroke:var(--mut);stroke-width:2"/>`;
      [1875, 1900, 1925, 1950, 1975, 2000].forEach(y => s += `<line x1="${X(y)}" y1="35" x2="${X(y)}" y2="45" style="stroke:var(--mut)"/>` + txt(X(y), 28, y, "var(--mut)", { size: 11 }));
      ev.forEach(([y, t, e], i) => { const yy = 62 + i * 21; s += `<line x1="${X(y)}" y1="40" x2="${X(y)}" y2="${yy - 4}" style="stroke:var(--line);stroke-dasharray:2 3"/><circle cx="${X(y)}" cy="40" r="4" style="fill:${e ? "var(--acc)" : "var(--grn)"}"/>` + txt(X(y) + (y > 1940 ? -6 : 6), yy, `${y} ${t}`, e ? "var(--acc)" : "var(--fg)", { size: 12, anc: y > 1940 ? "end" : "start" }); });
      st.innerHTML = fig("Every dated idea in the article", svg(510, 320, s, 640), "Green = biology, amber = economics or joint work. Years from the article's citations.", true);
    }
  };

  function popW(st, mode) {
    st.innerHTML = fig(mode === "rm" ? "Random matching" : "Playing the field", `<div class="ctrl"><button data-m="rm">random matching</button><button data-m="pf">playing the field</button><button class="re">↻ redraw</button></div>${slider("sh", "share of strategy B", 0, 1, .05, .4)}<div class="pv"></div><div class="readout ro"></div>`, `Illustration ${ME}`, true);
    let m = mode;
    const go = () => {
      const sh = +$(".sh", st).value; $(".shv", st).textContent = f2(sh); $$("[data-m]", st).forEach(b => b.classList.toggle("on", b.dataset.m === m));
      const n = 24, P = [...Array(n)].map((_, i) => { const a = i / n * 2 * Math.PI; return [230 + 130 * Math.cos(a), 125 + 100 * Math.sin(a), Math.random() < sh ? "B" : "A"]; });
      let s = "";
      if (m === "rm") { const idx = [...Array(n).keys()].sort(() => Math.random() - .5); for (let i = 0; i < n; i += 2) { const a = P[idx[i]], b = P[idx[i + 1]]; s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:var(--acc);stroke-width:1.6"/>`; } }
      else { s += P.map(p => `<line x1="${p[0]}" y1="${p[1]}" x2="230" y2="125" style="stroke:var(--line);stroke-width:1.2"/>`).join("") + `<circle cx="230" cy="125" r="34" style="fill:var(--card);stroke:var(--acc);stroke-width:2"/>` + txt(230, 121, "population", "var(--acc)", { size: 11.5 }) + txt(230, 136, `B share ${f2(P.filter(p => p[2] === "B").length / n)}`, "var(--acc)", { size: 11.5, b: 1 }); }
      s += P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="10" style="fill:${p[2] === "B" ? "var(--p2)" : "var(--p1)"}"/>` + txt(p[0], p[1] + 4, p[2], "#111", { size: 10.5, b: 1 })).join("");
      $(".pv", st).innerHTML = svg(460, 250, s, 520);
      $(".ro", st).innerHTML = m === "rm" ? `Each animal meets <b>one</b> random opponent (the orange lines). Its payoff depends on who it met; its <b>expected</b> payoff depends on the share of B.` : `Nobody meets anybody in particular: each payoff depends on a <b>population average</b> (here the share of B), like the sex ratio on the next screen.`;
    };
    $$("[data-m]", st).forEach(b => b.onclick = () => { m = b.dataset.m; go(); }); $(".re", st).onclick = go; $(".sh", st).oninput = go; go();
  }
  St["s-i2"] = (k, st) => {
    if (k === "strat") st.innerHTML = fig("What counts as a strategy", cards([`<b>Behaviour rule</b><br>"fight if the rival is smaller, retreat otherwise"`, `<b>Life history: sex</b><br>develop into a male or a female`, `<b>Life history: wings</b><br>some insects: develop wings or not`, `<b>Who "chooses"?</b><br>genes, through natural selection; no conscious decision needed`], [0, 1, 2]), "Examples from the article (book p. 119), plus my one-line gloss");
    else if (k === "fit") st.innerHTML = fig("A translation table", `<table><tr><th>economics</th><th>biology</th></tr><tr><td>player</td><td>individual (or its genes)</td></tr><tr><td>strategy</td><td>behaviour pattern / phenotype / life-history choice</td></tr><tr class="hl"><td>payoff, utility</td><td>Darwinian fitness; <b>reproductive value</b> (article, p. 121)</td></tr><tr><td>rational choice</td><td>natural selection (or learning, p. 124)</td></tr><tr><td>Nash equilibrium</td><td>evolutionarily stable strategy (ESS)</td></tr><tr><td>market</td><td>biological market (p. 123)</td></tr></table>`, `Highlighted row = stated in the article; the other rows are my summary ${ME}`, true);
    else popW(st, k);
  };

  function sexW(st) {
    st.innerHTML = fig("Düsing's principle: the rarer sex pays", `${slider("m", "share of males now", .1, .9, .01, .3, "var(--mal)")}<div class="bars"></div><div class="readout ro"></div>`, `Relative success per offspring, from \\(\\frac{\\text{per male}}{\\text{per female}}=\\frac{N_f}{N_m}\\) ${ME}`, true);
    const go = () => { const m = +$(".m", st).value, r = (1 - m) / m; $(".mv", st).textContent = `${Math.round(m * 100)} : ${Math.round((1 - m) * 100)}`;
      const W = 420, s = svg(460, 140, `<rect x="110" y="20" width="${Math.min(W - 110, 300 * r / 3 * 1)}" height="34" rx="4" style="fill:var(--mal)"/>` + txt(100, 42, "per son", "var(--mal)", { anc: "end", b: 1 }) + txt(118 + Math.min(310, 100 * r), 42, f2(r), "var(--fg)", { anc: "start", b: 1 }) +
        `<rect x="110" y="72" width="100" height="34" rx="4" style="fill:var(--fem)"/>` + txt(100, 94, "per daughter", "var(--fem)", { anc: "end", b: 1 }) + txt(218, 94, "1", "var(--fg)", { anc: "start", b: 1 }) + `<line x1="210" y1="12" x2="210" y2="120" style="stroke:var(--mut);stroke-dasharray:4 4"/>`, 520);
      $(".bars", st).innerHTML = s;
      $(".ro", st).innerHTML = Math.abs(m - .5) < .005 ? `Even sex ratio: sons and daughters pay the same. <b>No mother gains by changing.</b>` : m < .5 ? `Males are rare: one son brings <b>${f2(r)}×</b> the grandchildren of a daughter → mothers that make more <span class="km">sons</span> spread → the male share rises.` : `Females are rare: a daughter is worth <b>${f2(1 / r)}×</b> a son → mothers that make more <span class="kf">daughters</span> spread → the male share falls.`; };
    $(".m", st).oninput = go; go();
  }
  St["s-i3"] = (k, st) => {
    if (k === "loop") st.innerHTML = fig("The feedback loop that makes it a game", svg(460, 200, box(20, 70, 150, 56, "state of the population|(mix of strategies)", "var(--acc)") + box(290, 70, 150, 56, "payoffs to|each strategy", "var(--grn)") + curve(170, 82, 290, 82, -.35, "var(--acc)", "sets") + curve(290, 116, 170, 116, -.35, "var(--grn)", "selection changes")), "Book p. 119: payoffs depend on the population state, and the state depends on the strategies present.", true);
    else if (k === "darwin") st.innerHTML = fig("Darwin's puzzle (1874)", `<div class="quote">"I formerly thought that when a tendency to produce the two sexes in equal numbers was advantageous to the species, it would follow from natural selection, but I now see that the whole problem is so intricate that it is safer to leave its solution to the future."</div><div class="readout">The observation: in many species, males : females ≈ <b>50 : 50</b>. Darwin's first idea ("good for the species") does not work, because selection acts on individuals' genes.</div>`, "Quoted in the article, book p. 119", true);
    else sexW(st);
  };

  /* =================== REPRODUCTIVE VALUE =================== */
  const lifeCycle = (lab, hl = []) => svg(460, 210, `<circle cx="120" cy="105" r="42" style="fill:var(--card);stroke:var(--fem);stroke-width:3"/>` + txt(120, 101, "females", "var(--fem)", { b: 1 }) + txt(120, 118, "n_f", "var(--fem)", { size: 12 }) +
    `<circle cx="340" cy="105" r="42" style="fill:var(--card);stroke:var(--mal);stroke-width:3"/>` + txt(340, 101, "males", "var(--mal)", { b: 1 }) + txt(340, 118, "n_m", "var(--mal)", { size: 12 }) +
    `<path d="M95,70 C60,10 180,10 145,70" style="fill:none;stroke:${hl.includes("ff") ? "var(--acc)" : "var(--fem)"};stroke-width:2.2"/>` + arr(150, 58, 145, 70, hl.includes("ff") ? "var(--acc)" : "var(--fem)") + txt(120, 22, lab.ff, hl.includes("ff") ? "var(--acc)" : "var(--fem)", { b: 1, size: 12.5 }) +
    `<path d="M315,140 C280,200 400,200 365,140" style="fill:none;stroke:${hl.includes("mm") ? "var(--acc)" : "var(--mal)"};stroke-width:2.2"/>` + arr(370, 152, 365, 140, hl.includes("mm") ? "var(--acc)" : "var(--mal)") + txt(340, 200, lab.mm, hl.includes("mm") ? "var(--acc)" : "var(--mal)", { b: 1, size: 12.5 }) +
    curve(160, 90, 300, 90, -.25, hl.includes("mf") ? "var(--acc)" : "var(--fem)", lab.mf) + curve(300, 120, 160, 120, -.25, hl.includes("fm") ? "var(--acc)" : "var(--mal)", lab.fm));
  function iterW(st) {
    const A = [[.4, .8], [.6, .3]]; let n = [100, 50], hist = [n.slice()];
    st.innerHTML = fig("Iterate \\(n(t+1)=An(t)\\) " + ME, `<div class="ctrl"><button class="st">step ▶</button><button class="s10">10 steps</button><button class="rs">reset</button></div><div class="pl"></div><div class="readout ro"></div>`, "\\(A=\\begin{pmatrix}0.4&0.8\\\\0.6&0.3\\end{pmatrix}\\), start (100, 50). Bars: females (pink) and males (blue) each step.", true);
    const go = () => { const t = hist.length - 1, cur = hist[t], prev = hist[Math.max(0, t - 1)], tot = cur[0] + cur[1], g = t ? tot / (prev[0] + prev[1]) : NaN;
      const ymax = Math.max(...hist.map(h => Math.max(h[0], h[1]))) * 1.15;
      $(".pl", st).innerHTML = PL({ x: [-1.2, Math.max(10, t) + .6], y: [0, ymax], tx: [...Array(Math.max(10, t) + 1).keys()].filter(i => i % (t > 20 ? 5 : 1) === 0), ty: [0, Math.round(ymax / 2), Math.round(ymax)], xl: "step t", bars: hist.flatMap((h, i) => [{ x0: i - .38, x1: i, y: h[0], c: "var(--fem)" }, { x0: i, x1: i + .38, y: h[1], c: "var(--mal)" }]), h: 200 });
      $(".ro", st).innerHTML = `t = ${t}: \\(n=(${f2(cur[0])},\\ ${f2(cur[1])})\\) · share female <b>${f3(cur[0] / tot)}</b>${t ? ` · growth factor <b>${f3(g)}</b>` : ""}<br><span class="mut">Long run: share female → 0.554, growth factor → λ = 1.045 (the leading eigenvalue).</span>`; Deck.tex($(".ro", st)); };
    const step = () => { const c = hist.at(-1); hist.push([A[0][0] * c[0] + A[0][1] * c[1], A[1][0] * c[0] + A[1][1] * c[1]]); };
    $(".st", st).onclick = () => { step(); go(); }; $(".s10", st).onclick = () => { for (let i = 0; i < 10; i++) step(); go(); }; $(".rs", st).onclick = () => { hist = [[100, 50]]; go(); }; go();
  }
  St["s-r1"] = (k, st) => {
    if (k === "cls") st.innerHTML = fig("A class-structured population: two states", lifeCycle({ ff: "daughters", mm: "sons", mf: "sons", fm: "daughters" }), "Each arrow = individuals of one state producing individuals of another, per time step.", true);
    else if (k === "nA" || k === "aij") st.innerHTML = fig("Each arrow is one matrix entry", lifeCycle({ ff: "a_ff", mm: "a_mm", mf: "a_mf", fm: "a_fm" }, k === "aij" ? ["mf"] : []) + `<div class="readout">\\(\\begin{pmatrix}n_f\\\\n_m\\end{pmatrix}_{t+1}=\\begin{pmatrix}a_{ff}&amp;a_{fm}\\\\a_{mf}&amp;a_{mm}\\end{pmatrix}\\begin{pmatrix}n_f\\\\n_m\\end{pmatrix}_t\\)${k === "aij" ? `<br>\\(a_{mf}\\): row \\(m\\), column \\(f\\) = males produced <b>per female</b> (column = "from", row = "to").` : ""}</div>`, "", true);
    else if (k === "step") iterW(st);
    else st.innerHTML = fig("The invasion recipe", `<div class="flow"><div>① all play \\(x\\)</div><span>→</span><div>② stationary \\(n\\): eigenvalue 1, eigenvector \\(w\\)</div><span>→</span><div>③ add rare mutants \\(x'\\): matrix \\(A'\\)</div><span>→</span><div class="now">④ invade iff \\(\\lambda(A')&gt;1\\)</div></div><div class="readout">Next screens: ② for the sex ratio (\\(B(x,x)\\)), then ③–④ (\\(B(x',x)\\)).</div>`, "", true);
  };

  function modelW(st, k) {
    st.innerHTML = fig("The sex-ratio model at a chosen \\(x\\)", `${slider("x", "\\(x\\) = Pr(son)", .05, .95, .01, k === "mat" ? .3 : .3)}<div class="mt"></div><div class="readout ro"></div>`, "Change \\(x\\): every entry, \\(b\\), \\(q\\) and \\(w\\) update.", true);
    const go = () => { const x = +$(".x", st).value, b = 1 / (1 - x), q = (1 - x) / x, A = Bm(x, x), w = [1 - x, x]; $(".xv", st).textContent = f2(x);
      const sym = [["0.5(1−x)b", "0.5(1−x)bq"], ["0.5xb", "0.5xbq"]];
      const hl = k === "q" ? [[0, 1], [1, 1]] : k === "b" ? [[0, 0], [0, 1]] : [];
      $(".mt", st).innerHTML = duo(`<div><div class="mut" style="font-size:12.5px">symbols</div>${mat(sym, { head: 1, hl })}</div>`, `<div><div class="mut" style="font-size:12.5px">numbers = B(x, x)</div>${mat(A, { head: 1, hl })}</div>`);
      const Bw = [A[0][0] * w[0] + A[0][1] * w[1], A[1][0] * w[0] + A[1][1] * w[1]];
      $(".ro", st).innerHTML = (k === "mat" ? `Column 1: one female's genetic contribution to daughters (top) and sons (bottom). Column 2: one male's.` :
        k === "q" ? `\\(q=(1-x)/x=${f3(q)}\\): each male has ${f2(q)}× the offspring of a female (males are ${x < .5 ? "rarer" : x > .5 ? "commoner" : "as common"}).` :
        k === "b" ? `\\(b=1/(1-x)=${f3(b)}\\) offspring per female, so daughters per female \\(=(1-x)b=1\\): she exactly replaces herself.` :
        `\\(w=(1-x,x)=(${f2(w[0])},${f2(w[1])})\\), and \\(Bw=(${f3(Bw[0])},${f3(Bw[1])})\\) = \\(w\\) ✓ (eigenvalue 1).`) + `<br><span class="mut">b = ${f3(b)} · q = ${f3(q)}</span>`;
      Deck.tex($(".mt", st)); Deck.tex($(".ro", st)); };
    $(".x", st).oninput = go; go();
  }
  St["s-r2"] = (k, st) => modelW(st, k);

  function invW(st) {
    st.innerHTML = fig("Does the mutant invade? \\(\\lambda(x',x)\\) vs 1", `${slider("x", "residents \\(x\\)", .05, .95, .01, .3, "var(--fg)")}${slider("xp", "mutant \\(x'\\)", 0, 1, .01, .45, "var(--mut2)")}<div class="ctrl"><button class="ev">▶ evolve (small mutations)</button></div><div class="mt"></div><div class="pl"></div><div class="readout ro"></div>`, "Curve: λ for every possible mutant, given the residents. Green zone: λ > 1, invades.", true);
    let timer = null, path = [];
    const go = () => { const x = +$(".x", st).value, xp = +$(".xp", st).value, L = lam(xp, x); $(".xv", st).textContent = f2(x); $(".xpv", st).textContent = f2(xp);
      $(".mt", st).innerHTML = `<div style="font-size:13px" class="mut">\\(B(x',x)\\), column 1 uses \\(x'\\):</div>` + mat(Bm(xp, x), { hl: [[0, 0], [1, 0]] });
      $(".pl", st).innerHTML = PL({ x: [0, 1], y: [.8, 1.25], tx: [0, .25, .5, .75, 1], ty: [.8, 1, 1.2], xl: "mutant strategy x′", yl: "λ(x′, x)", f: [{ fn: z => lam(z, x), c: "var(--mut2)" }], hl: [{ y: 1, c: "var(--mut)", lab: "λ = 1" }], rect: [{ x0: x < .5 ? x : 0, x1: x < .5 ? 1 : x, y0: 1, y1: 1.25, c: "var(--grn)", op: Math.abs(x - .5) < .005 ? 0 : .13 }], vl: [{ x, c: "var(--fg)", lab: "x", dy: 160 }], pts: [{ x: xp, y: L, c: L > 1 + 1e-9 ? "var(--grn)" : "var(--red)", lab: `λ = ${Deck.fmt(L, 4)}` }].concat(path.map((p, i) => ({ x: p, y: .82, r: 2.5, c: "var(--acc)" }))), h: 200 });
      const V = Vp(xp, x);
      $(".ro", st).innerHTML = `λ = <b>${Deck.fmt(L, 4)}</b> ${L > 1 + 1e-9 ? "&gt; 1: <b style='color:var(--grn)'>invades</b>" : L < 1 - 1e-9 ? "&lt; 1: <b style='color:var(--red)'>dies out</b>" : "= 1: neutral"} · check: \\(V(x',x)=${Deck.fmt(V, 4)}\\) ${V > 1 + 1e-9 ? "&gt;" : V < 1 - 1e-9 ? "&lt;" : "="} 1 · \\((x'-x)(1-2x)=${f3((xp - x) * (1 - 2 * x))}\\)`;
      Deck.tex($(".mt", st)); Deck.tex($(".ro", st)); };
    $(".x", st).oninput = () => { path = []; go(); }; $(".xp", st).oninput = go;
    $(".ev", st).onclick = () => { if (timer) { clearInterval(timer); timer = null; $(".ev", st).textContent = "▶ evolve (small mutations)"; return; } $(".ev", st).textContent = "❚❚ stop"; path = [];
      let n = 0; timer = setInterval(() => { let x = +$(".x", st).value; const xp = Math.min(.99, Math.max(.01, x + (Math.random() - .5) * .06)); if (lam(xp, x) > 1) x = xp; path.push(x); $(".x", st).value = x; $(".xp", st).value = xp; go(); if (++n > 80 || !st.isConnected) { clearInterval(timer); timer = null; const b = $(".ev", st); if (b) b.textContent = "▶ evolve again"; } }, 90); };
    go();
  }
  function mapW(st) {
    const N = 40, cs = 8, ox = 40, oy = 10; let s = "";
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + .5) / N, xp = 1 - (j + .5) / N, inv = (xp - x) * (1 - 2 * x) > 1e-9, book = (xp > x && x < .5) || (xp < x && xp > .5);
      s += `<rect x="${ox + i * cs}" y="${oy + j * cs}" width="${cs}" height="${cs}" style="fill:${inv ? (book ? "var(--grn)" : "var(--red)") : "var(--card)"};opacity:${inv ? (book ? .55 : .7) : 1}"/>`; }
    s += `<rect x="${ox}" y="${oy}" width="${N * cs}" height="${N * cs}" style="fill:none;stroke:var(--mut)"/><line x1="${ox}" y1="${oy + N * cs}" x2="${ox + N * cs}" y2="${oy}" style="stroke:var(--fg);stroke-dasharray:4 3"/>`;
    [0, .5, 1].forEach(v => { s += txt(ox + v * N * cs, oy + N * cs + 15, v, "var(--mut)", { size: 11 }) + txt(ox - 6, oy + (1 - v) * N * cs + 4, v, "var(--mut)", { size: 11, anc: "end" }); });
    s += txt(ox + N * cs / 2, oy + N * cs + 30, "residents x", "var(--fg)", { size: 12 }) + `<text x="12" y="${oy + N * cs / 2}" transform="rotate(-90 12 ${oy + N * cs / 2})" text-anchor="middle" style="fill:var(--mut2)" font-size="12">mutant x′</text>`;
    s += `<circle cx="${ox + .7 * N * cs}" cy="${oy + .6 * N * cs}" r="5" style="fill:var(--fg)"/>` + txt(ox + .7 * N * cs + 8, oy + .6 * N * cs + 16, "x = 0.7, x′ = 0.4", "var(--fg)", { size: 11.5, anc: "start", b: 1 });
    st.innerHTML = fig("Where mutants invade: the true rule vs the printed rule", svg(ox + N * cs + 20, oy + N * cs + 40, s, 420) + `<div class="readout"><span style="color:var(--grn)">■</span> invades and covered by the printed text · <span style="color:var(--red)">■</span> invades but <b>missed</b> by "\\(x'&lt;x\\) if \\(x'&gt;0.5\\)" · blank: dies out. With "\\(x&gt;0.5\\)" instead, both coloured areas are covered.</div>`, `True rule: \\((x'-x)(1-2x)&gt;0\\) ${ME}`, true);
  }
  St["s-r3"] = (k, st) => {
    if (k === "mut") st.innerHTML = fig("Mutant sub-population: \\(A'=B(x',x)\\)", lifeCycle({ ff: "uses x′", mm: "uses x", mf: "uses x′", fm: "uses x" }, ["ff", "mf"]) + `<div class="readout">Highlighted arrows = column 1 (offspring of mutant <b>females</b>): sex set by \\(x'\\). Mutant males' offspring: sex set by their normal mates, \\(x\\).</div>`, "", true);
    else if (k === "slip") mapW(st);
    else invW(st);
  };

  St["s-r4"] = (k, st) => {
    if (k === "v" || k === "vint") {
      st.innerHTML = fig("Reproductive value of a female vs a male", `${slider("x", "sex ratio \\(x\\)", .05, .95, .01, .25)}<div class="pl"></div><div class="readout ro"></div>`, "\\(v_f=\\frac{1}{2(1-x)}\\) (pink), \\(v_m=\\frac1{2x}\\) (blue)", true);
      const go = () => { const x = +$(".x", st).value; $(".xv", st).textContent = f2(x);
        $(".pl", st).innerHTML = PL({ x: [0, 1], y: [0, 5], tx: [0, .25, .5, .75, 1], ty: [0, 1, 2, 3, 4, 5], xl: "x (share of sons)", f: [{ fn: z => .5 / (1 - z), c: "var(--fem)", a: .02, b: .9, lab: "v_f", lx: .88 }, { fn: z => .5 / z, c: "var(--mal)", a: .1, b: .98, lab: "v_m", lx: .12, anc: "start", ldx: 8 }], vl: [{ x, c: "var(--fg)" }], pts: [{ x, y: .5 / (1 - x), c: "var(--fem)", lab: f2(.5 / (1 - x)), dx: 8 }, { x, y: .5 / x, c: "var(--mal)", lab: f2(.5 / x), dx: 8 }], h: 220 });
        $(".ro", st).innerHTML = `At \\(x=${f2(x)}\\): a ${x < .5 ? "son" : "daughter"} is worth <b>${f2(x < .5 ? (1 - x) / x : x / (1 - x))}×</b> a ${x < .5 ? "daughter" : "son"}${Math.abs(x - .5) < .005 ? " (equal at 0.5)" : ""}. Normalization \\(v\\cdot w=1\\) holds for every \\(x\\).`; Deck.tex($(".ro", st)); };
      $(".x", st).oninput = go; go();
    } else if (k === "deriv") {
      st.innerHTML = fig("Slope of λ at \\(x'=x\\): the selection gradient", `${slider("x", "residents \\(x\\)", .1, .9, .01, .3)}<div class="pl"></div><div class="readout ro"></div>`, `Dashed: tangent with slope \\(\\frac14\\frac{1-2x}{x(1-x)}\\) ${ME}`, true);
      const go = () => { const x = +$(".x", st).value, s = .25 * (1 - 2 * x) / (x * (1 - x)); $(".xv", st).textContent = f2(x);
        $(".pl", st).innerHTML = PL({ x: [0, 1], y: [.8, 1.25], tx: [0, .5, 1], ty: [.8, 1, 1.2], xl: "x′", yl: "λ(x′, x)", f: [{ fn: z => lam(z, x), c: "var(--mut2)" }, { fn: z => 1 + s * (z - x), c: "var(--fg)", dash: "5 4", w: 1.6, a: Math.max(0, x - .25), b: Math.min(1, x + .25) }], hl: [{ y: 1, c: "var(--mut)" }], pts: [{ x, y: 1, c: "var(--fg)", lab: "x′ = x" }], h: 210 });
        $(".ro", st).innerHTML = `slope = \\(\\frac14\\cdot\\frac{1-2(${f2(x)})}{${f2(x)}(${f2(1 - x)})}=${f3(s)}\\): ${Math.abs(s) < .01 ? "flat → equilibrium" : s > 0 ? "positive → mutants with more sons are favoured" : "negative → mutants with fewer sons are favoured"}.`; Deck.tex($(".ro", st)); };
      $(".x", st).oninput = go; go();
    } else {
      st.innerHTML = fig("The mother's payoff \\(V(x',x)\\)", `${slider("x", "residents \\(x\\)", .1, .9, .01, .3)}<div class="pl"></div><div class="readout ro"></div>`, "A straight line in \\(x'\\); invasion ⇔ the line is above 1.", true);
      const go = () => { const x = +$(".x", st).value; $(".xv", st).textContent = f2(x);
        $(".pl", st).innerHTML = PL({ x: [0, 1], y: [.4, 1.8], tx: [0, .5, 1], ty: [.5, 1, 1.5], xl: "x′ (mother's own share of sons)", yl: "V(x′, x)", f: [{ fn: z => Vp(z, x), c: "var(--acc)" }], hl: [{ y: 1, c: "var(--mut)", lab: "V = 1" }], pts: [{ x, y: 1, c: "var(--fg)", lab: "x′ = x" }, { x: x < .5 ? 1 : 0, y: Vp(x < .5 ? 1 : 0, x), c: "var(--grn)", lab: Math.abs(x - .5) < .005 ? "" : "best reply", anc: x < .5 ? "end" : "start", dx: x < .5 ? -8 : 8 }], h: 210 });
        $(".ro", st).innerHTML = `\\(V(0,x)=${f3(Vp(0, x))}\\) (all daughters), \\(V(1,x)=${f3(Vp(1, x))}\\) (all sons). ${Math.abs(x - .5) < .005 ? "Flat: every choice gives 1, so nobody can do better." : `Best reply: all ${x < .5 ? "sons" : "daughters"}.`}`; Deck.tex($(".ro", st)); };
      $(".x", st).oninput = go; go();
    }
  };

  St["s-r5"] = (k, st) => {
    if (k === "rv") st.innerHTML = fig("Reproductive value: a short lineage", `<div class="flow"><div>Fisher 1930<br><small>introduces it</small></div><span>→</span><div>Shaw &amp; Mohler 1953<br><small>sex-ratio payoff</small></div><span>→</span><div>Charnov 1982 · Pen &amp; Weissing 2002<br><small>sex-ratio theory</small></div><span>→</span><div>McNamara &amp; Houston 1996, 1999 · Grafen 2006<br><small>evolutionary theory in general</small></div></div>`, "From the article's citations (book p. 121)");
    else if (k === "util") st.innerHTML = fig("Reproductive value ≈ utility", duo(`<div class="readout"><b>Economics</b><br>a consumer maximizes expected <b>utility</b> \\(\\sum_x p(x)\\,u(x)\\)</div>`, `<div class="readout" style="border-left-color:var(--grn)"><b>Biology</b><br>a mother "maximizes" expected <b>reproductive value</b> per offspring \\((1-x')v_f+x'v_m\\)</div>`) + `<div class="readout">Valid when the environment is <b>stationary</b>, because \\(v\\) is computed from the steady state \\(B(x,x)\\).</div>`, "", true);
    else if (k === "fluct") {
      st.innerHTML = fig("Steady, cycling, chaotic populations " + ME, `<div class="ctrl"><button data-r="2.8">steady (r = 2.8)</button><button data-r="3.3">limit cycle (r = 3.3)</button><button data-r="3.9">chaos (r = 3.9)</button></div><div class="pl"></div><div class="readout ro"></div>`, "Toy model: \\(N_{t+1}=rN_t(1-N_t)\\) (logistic map, not from the article).", true);
      const go = r => { let N = .2; const pts = []; for (let t = 0; t <= 50; t++) { pts.push({ x: t, y: N, r: 3, c: "var(--acc)" }); N = r * N * (1 - N); }
        $$("[data-r]", st).forEach(b => b.classList.toggle("on", +b.dataset.r === r));
        $(".pl", st).innerHTML = PL({ x: [0, 50], y: [0, 1], tx: [0, 10, 20, 30, 40, 50], ty: [0, .5, 1], xl: "generation", yl: "population size", segs: pts.slice(1).map((p, i) => ({ x1: pts[i].x, y1: pts[i].y, x2: p.x, y2: p.y, c: "var(--acc)", w: 1.2 })), pts, h: 200 });
        $(".ro", st).innerHTML = r < 3 ? "Settles to one stationary state: reproductive value can be computed there." : r < 3.5 ? "Never settles: it alternates forever (a limit cycle). No single stationary \\(w\\) or \\(v\\)." : "Irregular forever (chaotic attractor). You must simulate the evolutionary dynamics explicitly."; Deck.tex($(".ro", st)); };
      $$("[data-r]", st).forEach(b => b.onclick = () => go(+b.dataset.r)); go(2.8);
    } else st.innerHTML = fig("Approaches to evolutionary dynamics", `<table><tr><th>approach</th><th>cited</th><th>in one line ${ME}</th></tr><tr><td>replicator dynamics</td><td>Palgrave entry</td><td>strategy shares grow in proportion to how much better than average they do</td></tr><tr><td>adaptive dynamics</td><td>Metz et al. 1992, 1996; Hofbauer &amp; Sigmund 1998</td><td>rare, small mutations; the trait climbs the invasion-fitness gradient (like our "evolve" button)</td></tr><tr><td>population genetics</td><td>Rice 2004</td><td>tracks gene (allele) frequencies explicitly</td></tr><tr><td>quantitative genetics</td><td>Rice 2004</td><td>many genes of small effect; tracks the trait's mean and variance</td></tr></table>`, "They differ in assumptions about genetics and about the rate and size of mutations (book p. 121).", true);
  };

  /* =================== MIXED STRATEGIES =================== */
  function fishW(st, mode, info) {
    st.innerHTML = fig("Same mix, three different causes " + ME, `<div class="ctrl"><button data-m="mix">mixed strategy</button><button data-m="poly">genetic polymorphism</button><button data-m="cond">conditional strategy</button><button class="re">↻ new generation</button></div><div class="pv"></div><div class="readout ro"></div>`, info || "Orange = jack (small, early-maturing male), blue = hooknose (large fighter), as in coho salmon. Proportions are illustrative.", true);
    let m = mode;
    const go = () => { $$("[data-m]", st).forEach(b => b.classList.toggle("on", b.dataset.m === m)); let s = "";
      for (let i = 0; i < 40; i++) { const cx = 40 + (i % 10) * 44, cy = 30 + Math.floor(i / 10) * 52, g = Math.random(), geno = Math.random() < .35, size = .55 + .45 * g;
        const jack = m === "mix" ? Math.random() < .35 : m === "poly" ? geno : g > .65, rx = 16 * (jack ? .7 : 1) * (m === "cond" ? size + .2 : 1);
        s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .45}" style="fill:${jack ? "var(--p2)" : "var(--p1)"};stroke:${m === "poly" ? (geno ? "var(--fg)" : "none") : "none"};stroke-width:2"/><polygon points="${cx - rx},${cy} ${cx - rx - 7},${cy - 6} ${cx - rx - 7},${cy + 6}" style="fill:${jack ? "var(--p2)" : "var(--p1)"}"/>`;
        s += txt(cx, cy + 21, m === "mix" ? "🎲" : m === "poly" ? (geno ? "gene J" : "gene H") : `g ${Math.round(g * 100)}`, "var(--mut)", { size: 9.5 }); }
      $(".pv", st).innerHTML = svg(460, 220, s, 560);
      $(".ro", st).innerHTML = m === "mix" ? `<b>Mixed strategy:</b> every fish has the same genes; each one "rolls a die" during development. <b>No confirmed case in nature</b> (book p. 122).` : m === "poly" ? `<b>Genetic polymorphism:</b> the type is fixed by the genes (outlined = gene J). Pure strategies, coexisting in the population. Some cases are known.` : `<b>Conditional strategy:</b> the type depends on information the fish has, here its juvenile growth (fast growers → jack in this sketch). <b>Common</b> in nature (Gross 1996).`; };
    $$("[data-m]", st).forEach(b => b.onclick = () => { m = b.dataset.m; go(); }); $(".re", st).onclick = go; go();
  }
  St["s-m1"] = (k, st) => {
    if (k === "ex") st.innerHTML = fig("Alternative reproductive strategies", cards([`<b>Coho salmon</b> (Gross 1985)<br><span style="color:var(--p2)">jack</span> males vs <span style="color:var(--p1)">hooknose</span> males`, `<b>Fig wasps</b> (Hamilton 1979)<br>winged males vs wingless males`], "all"), "Examples named in the article (book p. 122). The descriptions in the widget's legend are mine.");
    else if (k === "ev") st.innerHTML = fig("What has actually been observed", `<table><tr><th>mechanism</th><th>game-theory name</th><th>evidence (book p. 122)</th></tr><tr><td>individual randomization</td><td>mixed strategy</td><td style="color:var(--red)">✗ no confirmed case</td></tr><tr><td>fixed genetic types</td><td>polymorphism of pure strategies</td><td style="color:var(--acc)">some instances</td></tr><tr class="hl"><td>use own information (size, growth)</td><td>conditional strategy (Bayesian game)</td><td style="color:var(--grn)">✓ common</td></tr></table><div class="readout">Leimar's guess: building a good internal "randomizer" may be hard for evolution; genetic polymorphism is easier.</div>`, "", true);
    else fishW(st, k === "mix" ? "mix" : k === "poly" ? "poly" : "cond");
  };

  /* =================== COOPERATION =================== */
  St["s-c1"] = (k, st) => {
    if (k === "levels") { const L = ["genes", "chromosomes", "cells", "organisms", "animal societies"]; let s = ""; L.forEach((l, i) => { const k = 4 - i, p = k * 26, q = k * 26; s += `<rect x="${20 + p}" y="${10 + q}" width="${420 - 2 * p}" height="${240 - 2 * q}" rx="12" style="fill:none;stroke:${i === 0 ? "var(--acc)" : "var(--line)"};stroke-width:2"/>` + txt(230, 28 + q, l, i === 0 ? "var(--acc)" : "var(--fg)", { size: 12.5, b: i === 0 }); }); st.innerHTML = fig("Cooperation at every level of organization", svg(460, 260, s), "Book p. 122. The most extreme case, genes inside one organism, is the innermost box.", true); }
    else if (k === "kin") st.innerHTML = fig("Kin selection can't explain genes cooperating", `<div class="readout">Hamilton's rule ${ME}: help a relative if \\(r\\,B&gt;C\\).</div><table><tr><th>pair</th><th>related by descent?</th></tr><tr><td>you and your sibling</td><td>\\(r=\\tfrac12\\): kin selection works</td></tr><tr><td>gene X in a liver cell and its copy in a skin cell</td><td>identical copies (the exception in the text)</td></tr><tr class="hl"><td>gene X and a <b>different</b> gene Y in your body</td><td>typically <b>not</b> closely related → kin selection can't be the main reason</td></tr></table>`, "", true);
    else st.innerHTML = fig("Division of labour unites the genome", cards([`<b>gene A</b><br>builds membranes`, `<b>gene B</b><br>repairs DNA`, `<b>gene C</b><br>controls the cell cycle`, `<b>selfish element</b><br>spreads at the body's expense: the minority exception (Burt &amp; Trivers 2006)`], [0, 1, 2]) + `<div class="readout">All ride in the same body and are passed on together, so abandoning your role for personal advantage does not pay: the common interest is "of sufficient strength".</div>`, `Gene roles are my examples ${ME}`, true);
  };
  const PDP = { CC: [3, 3], CD: [0, 5], DC: [5, 0], DD: [1, 1] };
  const STRAT = { TFT: (me, op) => op.length ? op.at(-1) : "C", ALLD: () => "D", ALLC: () => "C", GRIM: (me, op) => op.includes("D") ? "D" : "C", RAND: () => Math.random() < .5 ? "C" : "D" };
  function ipdW(st) {
    st.innerHTML = fig("Repeated Prisoner's Dilemma " + ME, `<div class="ctrl">A: <select class="sa">${Object.keys(STRAT).map(s => `<option ${s === "TFT" ? "selected" : ""}>${s}</option>`).join("")}</select> vs B: <select class="sb">${Object.keys(STRAT).map(s => `<option ${s === "ALLD" ? "selected" : ""}>${s}</option>`).join("")}</select> <button class="pl1">play 10 rounds</button></div><div class="seq"></div><div class="readout ro"></div><div class="tour"></div>`, "Payoffs per round: both C = 3 each · both D = 1 each · D against C = 5 vs 0 (standard Axelrod values).", true);
    const play = (a, b, R = 10) => { const ha = [], hb = []; let sa = 0, sb = 0; for (let r = 0; r < R; r++) { const x = STRAT[a](ha, hb), y = STRAT[b](hb, ha); ha.push(x); hb.push(y); const p = PDP[x + y]; sa += p[0]; sb += p[1]; } return { ha, hb, sa, sb }; };
    const go = () => { const a = $(".sa", st).value, b = $(".sb", st).value, r = play(a, b), sq = h => h.map(m => `<span style="display:inline-block;width:22px;height:22px;margin:1px;border-radius:4px;text-align:center;line-height:22px;font-size:12px;font-weight:700;color:#111;background:${m === "C" ? "var(--grn)" : "var(--red)"}">${m}</span>`).join("");
      $(".seq", st).innerHTML = `<div><b style="display:inline-block;width:50px">${a}</b>${sq(r.ha)}</div><div><b style="display:inline-block;width:50px">${b}</b>${sq(r.hb)}</div>`;
      $(".ro", st).innerHTML = `Totals over 10 rounds: <b>${a} ${r.sa}</b> · <b>${b} ${r.sb}</b>`;
      const K = ["TFT", "ALLD", "ALLC", "GRIM"]; $(".tour", st).innerHTML = `<table style="font-size:13px"><tr><th>row vs column (row's 10-round total)</th>${K.map(c => `<th>${c}</th>`).join("")}<th>sum</th></tr>${K.map(rw => { const v = K.map(c => play(rw, c).sa); return `<tr><td><b>${rw}</b></td>${v.map(x => `<td class="c">${x}</td>`).join("")}<td class="c"><b>${v.reduce((s, x) => s + x, 0)}</b></td></tr>`; }).join("")}</table>`; };
    $(".pl1", st).onclick = go; $$("select", st).forEach(s => s.onchange = go); go();
  }
  St["s-c2"] = (k, st) => {
    if (k === "tft") ipdW(st);
    else if (k === "fail") st.innerHTML = fig("Why tit for tat failed empirically (Hammerstein 2003)", cards([`<b>Reason 1: wrong game</b><br>real biological interactions differ in important ways from the assumptions of a repeated game`, `<b>Reason 2: unreachable strategy</b><br>tit-for-tat-like rules need unlikely behavioural mechanisms, so evolution probably doesn't get there`], "all"), "Book p. 123", true);
    else { const R = [["direct reciprocity (tit for tat)", 1, "var(--red)"], ["kin selection", 4, "var(--grn)"], ["direct fitness benefits", 4, "var(--grn)"], ["division of labour, trading benefits (markets)", 3, "var(--acc)"]];
      st.innerHTML = fig("Explanations of cooperation: empirical support", R.map(r => `<div class="pbar" style="grid-template-columns:230px 1fr"><span>${r[0]}</span><div class="tr"><i style="width:${r[1] * 25}%;background:${r[2]}"></i></div></div>`).join("") + `<div class="readout">Bars are a qualitative reading of the text: "failed to be supported" · "relatively strong empirical support" · "likely to be crucial ingredients".</div>`, "Book p. 123", true); }
  };

  /* =================== SIGNALLING =================== */
  function handW(st) {
    st.innerHTML = fig("Handicap principle: when is a signal honest? " + ME, `${slider("B", "benefit of being chosen \\(B\\)", 1, 10, .5, 6)}${slider("cH", "cost per unit, high quality \\(c_H\\)", .2, 3, .1, .8, "var(--grn)")}${slider("cL", "cost per unit, low quality \\(c_L\\)", .2, 3, .1, 2, "var(--red)")}<div class="pl"></div><div class="readout ro"></div>`, "Net gain from showing a signal of size \\(s\\): \\(B-c\\,s\\). Shaded: sizes where only high quality gains.", true);
    const go = () => { const B = +$(".B", st).value, cH = +$(".cH", st).value, cL = +$(".cL", st).value; ["B", "cH", "cL"].forEach(c => $(`.${c}v`, st).textContent = f2(+$("." + c, st).value));
      const lo = B / cL, hi = B / cH, ok = cL > cH;
      $(".pl", st).innerHTML = PL({ x: [0, 12], y: [-8, 10], tx: [0, 2, 4, 6, 8, 10, 12], ty: [-5, 0, 5, 10], xl: "signal size s (e.g. eye-stalk length)", yl: "net gain", f: [{ fn: s => B - cH * s, c: "var(--grn)", lab: "high quality", lx: 1.2, ldy: -10, anc: "start" }, { fn: s => B - cL * s, c: "var(--red)", lab: "low quality", lx: 9.3, ldy: -8, anc: "start" }], rect: ok ? [{ x0: lo, x1: Math.min(12, hi), y0: -8, y1: 10, c: "var(--acc)", op: .15 }] : [], h: 220 });
      $(".ro", st).innerHTML = ok ? `Honest signals: \\(${f2(lo)}&lt;s&lt;${f2(hi)}\\). A signal that size pays for high quality (\\(B-c_Hs&gt;0\\)) but not for low quality (\\(B-c_Ls&lt;0\\)), so only good males show it.` : `With \\(c_L\\le c_H\\) the signal is no costlier for weak males: anyone who gains from it can fake it, so <b>no honest signal exists</b>.`; Deck.tex($(".ro", st)); };
    $$("input", st).forEach(x => x.oninput = go); go();
  }
  St["s-s1"] = (k, st) => {
    if (k === "ctx") st.innerHTML = fig("Where signals occur", cards(["<b>aggressive interactions</b><br>threat displays", "<b>parent–offspring</b><br>begging", "<b>mate choice</b><br>ornaments, songs", `<span class="mut">theory summarized in Maynard Smith &amp; Harper (2003)</span>`], [0, 1, 2]), "Contexts from book p. 123; the examples under each are mine");
    else if (k === "hand") handW(st);
    else if (k === "spence") st.innerHTML = fig("Same logic, two fields", `<table><tr><th></th><th>Spence (1973), economics</th><th>Zahavi (1975), biology</th></tr><tr><td>sender</td><td>worker</td><td>male</td></tr><tr><td>hidden quality</td><td>productivity</td><td>genetic / phenotypic quality</td></tr><tr><td>costly signal</td><td>education</td><td>ornament (e.g. long eye stalks)</td></tr><tr><td>receiver</td><td>employer</td><td>female</td></tr><tr class="hl"><td>why credible</td><td colspan="2">the signal costs low-quality senders more than it is worth to them</td></tr></table><div class="readout">Zahavi's verbal idea stayed controversial until Grafen (1991) gave the game-theoretic proof.</div>`, "Table is my summary of book p. 123", true);
    else if (k === "fly") {
      st.innerHTML = fig("Stalk-eyed fly (sketch)", `${slider("e", "eye span", 1, 3, .1, 2)}<div class="fv"></div><div class="readout ro"></div>`, `Illustration only ${ME}`, true);
      const go = () => { const e = +$(".e", st).value; $(".ev", st).textContent = f2(e); const L = 40 * e;
        $(".fv", st).innerHTML = svg(460, 170, `<ellipse cx="230" cy="120" rx="22" ry="40" style="fill:var(--mut)"/><circle cx="230" cy="78" r="14" style="fill:var(--mut)"/><line x1="230" y1="76" x2="${230 - L}" y2="${70 - L * .15}" style="stroke:var(--mut);stroke-width:4"/><line x1="230" y1="76" x2="${230 + L}" y2="${70 - L * .15}" style="stroke:var(--mut);stroke-width:4"/><circle cx="${230 - L}" cy="${70 - L * .15}" r="8" style="fill:var(--red)"/><circle cx="${230 + L}" cy="${70 - L * .15}" r="8" style="fill:var(--red)"/>`, 480);
        $(".ro", st).innerHTML = `Longer stalks: ${e > 2.2 ? "<b>attractive to females</b>, but a real encumbrance" : e < 1.6 ? "cheap to carry, but females pass him by" : "middling"}. Well-fed, high-quality males can afford long stalks.`; };
      $(".e", st).oninput = go; go();
    } else st.innerHTML = fig("Why choosiness doesn't use up the variation", svg(460, 220, box(150, 10, 160, 46, "females prefer|long eye stalks", "var(--fem)") + box(300, 120, 150, 46, "variation in males|shrinks", "var(--mut)") + box(10, 120, 160, 46, "mutations in many loci|restore variation", "var(--acc)") +
      curve(300, 45, 360, 120, -.2, "var(--fem)", "") + curve(300, 160, 170, 160, .25, "var(--mut)", "") + curve(100, 120, 160, 50, -.2, "var(--acc)", "") + txt(230, 205, "→ choosing keeps paying → ornament + preference persist", "var(--fg)", { size: 12, b: 1 })), "Book p. 124", true);
  };

  /* =================== LEARNING =================== */
  function psW(st) {
    st.innerHTML = fig("Producer and scrounger payoffs vs the share scrounging " + ME, `${slider("a", "finder's share \\(a\\)", 0, .8, .02, .3)}${slider("G", "group size \\(G\\)", 2, 20, 1, 10)}<div class="pl"></div><div class="readout ro"></div>`, "Food intake per unit time, in units of \\(\\lambda F\\). Model of Vickery et al. (1991), not in the article.", true);
    const go = () => { const a = +$(".a", st).value, G = +$(".G", st).value; $(".av", st).textContent = f2(a); $(".Gv", st).textContent = G;
      const P = p => a + (1 - a) / (1 + p * G), Sc = p => (1 - p) * G * (1 - a) / (1 + p * G), ps = 1 - a - 1 / G, pc = Math.max(0, Math.min(1, ps));
      $(".pl", st).innerHTML = PL({ x: [0, 1], y: [0, 4], tx: [0, .25, .5, .75, 1], ty: [0, 1, 2, 3], xl: "share of scroungers p", yl: "intake", f: [{ fn: P, c: "var(--p1)", lab: "producer", lx: .95 }, { fn: Sc, c: "var(--p2)", lab: "scrounger", lx: .2, anc: "start", ldx: 8 }], vl: ps > 0 && ps < 1 ? [{ x: ps, c: "var(--grn)", lab: `p* = ${f3(ps)}` }] : [], pts: ps > 0 && ps < 1 ? [{ x: ps, y: P(ps), c: "var(--grn)" }] : [], h: 230 });
      $(".ro", st).innerHTML = ps > 0 && ps < 1 ? `\\(p^*=1-a-\\frac1G=1-${f2(a)}-\\frac1{${G}}=${f3(ps)}\\). Left of \\(p^*\\) scrounging pays more (more birds switch to it); right of it producing pays more.` : `Here \\(1-a-\\frac1G=${f3(ps)}\\le0\\): producing always pays more, so nobody scrounges.`; Deck.tex($(".ro", st)); };
    $$("input", st).forEach(x => x.oninput = go); go();
  }
  function learnW(st) {
    st.innerHTML = fig("Birds learning over days " + ME, `<div class="ctrl"><button class="go">▶ run 30 days</button><button class="rs">new flock</button></div>${slider("a", "finder's share \\(a\\)", 0, .7, .02, .3)}<div class="pl"></div><div class="readout ro"></div>`, "Rule (my choice): each of 10 birds nudges its scrounging probability by 0.04 towards the option that paid more that day.", true);
    const G = 10; let probs, hist, timer;
    const reset = () => { probs = [...Array(G)].map(() => Math.random()); hist = [probs.reduce((s, p) => s + p, 0) / G]; };
    const draw = () => { const a = +$(".a", st).value, ps = 1 - a - 1 / G; $(".av", st).textContent = f2(a);
      $(".pl", st).innerHTML = PL({ x: [0, 30], y: [0, 1], tx: [0, 5, 10, 15, 20, 25, 30], ty: [0, .5, 1], xl: "day", yl: "share scrounging", hl: [{ y: Math.max(0, ps), c: "var(--grn)", lab: `p* = ${f3(Math.max(0, ps))}` }], segs: hist.slice(1).map((h, i) => ({ x1: i, y1: hist[i], x2: i + 1, y2: h, c: "var(--acc)", w: 2.4 })), pts: hist.map((h, i) => ({ x: i, y: h, c: "var(--acc)", r: 3 })), h: 210 });
      $(".ro", st).innerHTML = `Day ${hist.length - 1}: share scrounging <b>${f3(hist.at(-1))}</b> (equilibrium ${f3(Math.max(0, ps))}). Spice finches did this in a few days (Mottley &amp; Giraldeau 2000).`; };
    const day = () => { const a = +$(".a", st).value, ch = probs.map(p => Math.random() < p), p = ch.filter(Boolean).length / G, P = a + (1 - a) / (1 + p * G), Sc = (1 - p) * G * (1 - a) / (1 + p * G);
      probs = probs.map(q => Math.min(1, Math.max(0, q + (Sc > P ? .04 : -.04)))); hist.push(probs.reduce((s, q) => s + q, 0) / G); };
    $(".go", st).onclick = () => { clearInterval(timer); let n = 0; timer = setInterval(() => { if (!st.isConnected || hist.length > 30) return clearInterval(timer); day(); draw(); if (++n >= 30) clearInterval(timer); }, 80); };
    $(".rs", st).onclick = () => { clearInterval(timer); reset(); draw(); }; $(".a", st).oninput = () => { clearInterval(timer); reset(); draw(); };
    reset(); for (let i = 0; i < 30; i++) day(); draw();
  }
  St["s-l1"] = (k, st) => {
    if (k === "learn") st.innerHTML = fig("Two routes to an equilibrium", duo(`<div class="readout"><b>Evolution</b><br>strategies coded in genes; selection over generations; endpoint = ESS</div>`, `<div class="readout" style="border-left-color:var(--grn)"><b>Learning</b><br>an animal tries options, compares success, adjusts within its lifetime (foraging, finding a home)</div>`), "Book p. 124", true);
    else if (k === "ps") { let s = ""; const pr = [[60, 60], [150, 40], [80, 150], [190, 140]], sc = [[300, 70], [330, 150], [400, 100]];
      s += `<circle cx="120" cy="95" r="14" style="fill:var(--grn)"/>` + txt(120, 125, "food patch", "var(--grn)", { size: 11.5 });
      pr.forEach(([x, y]) => s += `<circle cx="${x}" cy="${y}" r="10" style="fill:var(--p1)"/>` + `<line x1="${x}" y1="${y + 10}" x2="${x}" y2="${y + 18}" style="stroke:var(--p1);stroke-width:2"/>`);
      sc.forEach(([x, y]) => s += `<circle cx="${x}" cy="${y}" r="10" style="fill:var(--p2)"/>` + arr(x - 12, y, 140, 95, "var(--p2)", { dash: 1 }));
      s += txt(120, 20, "producers: heads down, searching", "var(--p1)", { b: 1, size: 12 }) + txt(350, 30, "scroungers: heads up, watching", "var(--p2)", { b: 1, size: 12 });
      st.innerHTML = fig("The producer–scrounger game", svg(460, 200, s), "You can't search (head down) and watch others (head up) at the same time: Coolen et al. 2001.", true); }
    else if (k === "freq" || k === "eq") psW(st);
    else learnW(st);
  };

  /* =================== WRAP-UP =================== */
  St["s-sum"] = (k, st) => {
    const C = [["① Introduction", "payoffs ⇄ population state; sex ratio"], ["② Reproductive value", "λ > 1 ⇔ V > 1; x* = 0.5; RV ≈ utility"], ["③ Mixed strategies?", "conditional and genetic, not random"], ["④ Cooperation", "kin, direct benefits, markets; not TFT"], ["⑤ Signalling", "costly = honest (Zahavi ≈ Spence, Grafen)"], ["⑥ Learning", "producer–scrounger; finches converge"]];
    const n = k === "see" ? 7 : +k;
    st.innerHTML = fig("The article in six boxes", `<div class="cards">${C.map((c, i) => `<div class="${i + 1 === n ? "now" : i + 1 > n ? "off" : ""}"><b>${c[0]}</b><br>${c[1]}</div>`).join("")}</div>${k === "see" ? `<div class="readout">Related Palgrave entries (same collection): deterministic evolutionary dynamics · adaptive heuristics · ESS · mixed strategy equilibrium · purification.</div>` : ""}`, "", true);
  };

  Deck.init();
})();
