/* Formation Data science et IA — animations interactives.
   Chacune illustre un passage précis du cours ; le nom sert dans <figure class="anim" data-anim="…">. */
(function () {
  const { define, el, svg, stage, seg } = window.Kit;

  /* ---------- outils communs ---------- */
  // générateur pseudo-aléatoire à graine : les mêmes points à chaque visite
  function rng(seed) {
    let a = seed >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.gauss = () => { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    return r;
  }
  const fmt = (v, d = 1) => Number(v).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) * (v - m), 0) / (a.length - 1)); };
  function quantile(a, q) { const s = [...a].sort((x, y) => x - y); const p = (s.length - 1) * q, i = Math.floor(p); return s[i] + (s[Math.min(i + 1, s.length - 1)] - s[i]) * (p - i); }
  const fillVar = v => `fill:var(--${v})`;
  const COLS = ['accent', 'signal', 'bad', 'ok', 'muted'];

  // repère cartésien : renvoie les fonctions d'échelle X(v), Y(v)
  function axes(s, o) {
    const { x0, y0, w, h, xmin, xmax, ymin, ymax } = o;
    const X = v => x0 + (v - xmin) / (xmax - xmin) * w;
    const Y = v => y0 + h - (v - ymin) / (ymax - ymin) * h;
    svg(s, 'line', { x1: x0, y1: y0 + h, x2: x0 + w, y2: y0 + h, class: 's-wire' });
    svg(s, 'line', { x1: x0, y1: y0, x2: x0, y2: y0 + h, class: 's-wire' });
    (o.xticks || []).forEach(t => {
      svg(s, 'line', { x1: X(t), x2: X(t), y1: y0 + h, y2: y0 + h + 4, class: 's-wire' });
      svg(s, 'text', { x: X(t), y: y0 + h + 16, 'text-anchor': 'middle', class: 's-txt-m' }, o.xfmt ? o.xfmt(t) : t);
    });
    (o.yticks || []).forEach(t => {
      svg(s, 'line', { x1: x0 - 4, x2: x0, y1: Y(t), y2: Y(t), class: 's-wire' });
      svg(s, 'text', { x: x0 - 7, y: Y(t) + 4, 'text-anchor': 'end', class: 's-txt-m' }, o.yfmt ? o.yfmt(t) : t);
    });
    if (o.xlabel) svg(s, 'text', { x: x0 + w, y: y0 + h + 32, 'text-anchor': 'end', class: 's-txt-m' }, o.xlabel);
    if (o.ylabel) svg(s, 'text', { x: x0, y: y0 - 8, 'text-anchor': 'start', class: 's-txt-m' }, o.ylabel);
    return { X, Y };
  }
  function slider(label, min, max, step, value, id) {
    const lab = el('label', { for: id });
    const inp = el('input', { type: 'range', min, max, step, value, id });
    const wrap = el('div', { class: 'a-row' });
    wrap.append(lab, inp);
    return { wrap, inp, lab, set(t) { lab.innerHTML = label + ' : <b>' + t + '</b>'; } };
  }
  const btn = (txt, ghost) => el('button', { class: 'a-btn' + (ghost ? ' ghost' : ''), type: 'button' }, txt);

  /* ===== Module 1 : apprendre une règle à partir d'exemples ===== */
  define('apprendre', {
    titre: 'L\'ordinateur trouve la règle tout seul',
    init(body, ctx) {
      const r = rng(11);
      const pts = Array.from({ length: 16 }, () => { const t = 24 + r() * 13; return [t, Math.max(5, 2.6 * (t - 24) + 14 + r.gauss() * 4)]; });
      const n = pts.length, mx = mean(pts.map(p => p[0])), my = mean(pts.map(p => p[1]));
      const A = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0), B = my - A * mx;
      const row = el('div', { class: 'a-row' });
      const learn = btn('Apprendre la règle'), again = btn('Recommencer', true);
      row.append(learn, again); body.appendChild(row);
      const sl = slider('Température de demain', 24, 37, 0.5, 33, 'app-t'); body.appendChild(sl.wrap);
      const s = stage(body, 640, 290);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      let a = 0, b = my, learned = false;
      function draw() {
        s.innerHTML = '';
        const { X, Y } = axes(s, { x0: 60, y0: 22, w: 550, h: 220, xmin: 23, xmax: 38, ymin: 0, ymax: 60, xticks: [24, 27, 30, 33, 36], yticks: [0, 20, 40, 60], xlabel: 'température (°C)', ylabel: 'litres vendus', xfmt: t => t + '°' });
        svg(s, 'line', { x1: X(23), y1: Y(a * 23 + b), x2: X(38), y2: Y(a * 38 + b), class: learned ? 's-accent' : 's-line', 'stroke-width': 2.5, 'stroke-dasharray': learned ? null : '6 5' });
        pts.forEach(p => svg(s, 'circle', { cx: X(p[0]), cy: Y(p[1]), r: 5, class: 's-sig' }));
        const t = +sl.inp.value;
        sl.set(fmt(t, 1) + ' °C');
        if (learned) {
          const yv = a * t + b;
          svg(s, 'line', { x1: X(t), x2: X(t), y1: Y(0), y2: Y(yv), class: 's-accent', 'stroke-dasharray': '3 4' });
          svg(s, 'circle', { cx: X(t), cy: Y(yv), r: 8, class: 's-node-acc' });
          svg(s, 'text', { x: X(t) + 12, y: Y(yv) - 10, class: 's-txt', 'font-weight': 600 }, '≈ ' + Math.round(yv) + ' L');
          out.textContent = `Règle apprise : litres ≈ ${fmt(a, 2)} × température ${b >= 0 ? '+' : '−'} ${fmt(Math.abs(b), 1)}\nPrédiction pour ${fmt(t, 1)} °C : environ ${Math.round(yv)} litres.\nPersonne n'a écrit cette règle : elle vient des 16 jours passés (les points).`;
        } else {
          out.textContent = 'Chaque point est un jour passé : la température et les litres vendus (la bonne réponse).\nPour l\'instant, la règle est plate : « toujours la moyenne ». Clique sur « Apprendre la règle ».';
        }
      }
      learn.addEventListener('click', async () => {
        ctx.reset(); learned = true; learn.disabled = true;
        const a0 = a, b0 = b;
        await ctx.tween(1400, t => { a = a0 + (A - a0) * t; b = b0 + (B - b0) * t; draw(); });
      });
      again.addEventListener('click', () => { ctx.reset(); a = 0; b = my; learned = false; learn.disabled = false; draw(); });
      sl.inp.addEventListener('input', draw);
      draw();
    }
  });

  /* ===== Module 1 : la chaîne d'un projet ===== */
  define('chaine', {
    titre: 'La chaîne d\'un projet, sur le cas de ta tante',
    init(body, ctx) {
      const etapes = [
        ['Comprendre', 'Quelle décision ta tante veut-elle prendre ?', '« Combien de litres préparer chaque soir pour ne pas jeter, ni manquer ? » Succès : moins de 10 % de jus jeté.'],
        ['Collecter', 'Où sont les données ?', 'Le cahier recopié dans un tableau, plus la météo du jour récupérée sur Internet.'],
        ['Nettoyer', 'Qu\'est-ce qui manque ou est faux ?', 'Des jours oubliés, « bisap » écrit sans deux s, une quantité de 300 au lieu de 30.'],
        ['Explorer', 'À quoi ressemblent les données ?', 'Les ventes montent avec la chaleur, et le samedi. Rien de spécial le lundi.'],
        ['Modéliser', 'Quel modèle apprend la règle ?', 'Une régression : litres ≈ a × température + bonus du samedi + b.'],
        ['Évaluer', 'Le modèle marche-t-il sur des jours jamais vus ?', 'Testé sur les deux derniers mois cachés : il se trompe de 4 litres en moyenne.'],
        ['Déployer', 'Comment s\'en servir chaque jour ?', 'Un message chaque soir sur son téléphone : « Demain, 34 °C, samedi : prépare 52 litres. » Et on vérifie chaque mois.'],
      ];
      const row = el('div', { class: 'a-row' }); body.appendChild(row);
      const s = stage(body, 640, 92);
      const out = el('div', { class: 'a-panel' }); body.appendChild(out);
      const ctrl = el('div', { class: 'a-row' });
      const prev = btn('← Étape précédente', true), next = btn('Étape suivante →'), tour = btn('Faire le tour', true);
      ctrl.append(prev, next, tour); body.appendChild(ctrl);
      let cur = 0;
      function draw() {
        s.innerHTML = '';
        const W = 640, M = 48, step = (W - 2 * M) / (etapes.length - 1);
        svg(s, 'line', { x1: M, y1: 34, x2: W - M, y2: 34, class: 's-line', 'stroke-width': 3 });
        svg(s, 'line', { x1: M, y1: 34, x2: M + step * cur, y2: 34, class: 's-accent', 'stroke-width': 3 });
        etapes.forEach((e, i) => {
          const x = M + i * step;
          const c = svg(s, 'circle', { cx: x, cy: 34, r: i === cur ? 13 : 9, class: i <= cur ? 's-node-acc' : 's-node', style: 'cursor:pointer' });
          c.addEventListener('click', () => { ctx.reset(); cur = i; draw(); });
          svg(s, 'text', { x, y: 38, 'text-anchor': 'middle', class: 's-mono', 'font-size': 10, style: 'pointer-events:none' }, i + 1);
          svg(s, 'text', { x, y: 70, 'text-anchor': 'middle', class: i === cur ? 's-txt' : 's-txt-m', 'font-weight': i === cur ? 700 : 400, 'font-size': 11 }, e[0]);
        });
        // flèche de retour : on revient souvent en arrière
        svg(s, 'path', { d: `M ${W - M} 50 Q ${W / 2} 104 ${M} 50`, class: 's-sig-stroke', 'stroke-dasharray': '4 4', opacity: 0.55 });
        const e = etapes[cur];
        out.innerHTML = `<h4>${cur + 1}. ${e[0]} — ${e[1]}</h4><p class="a-note" style="margin:0">${e[2]}</p>`;
        prev.disabled = cur === 0; next.disabled = cur === etapes.length - 1;
      }
      prev.addEventListener('click', () => { ctx.reset(); cur = Math.max(0, cur - 1); draw(); });
      next.addEventListener('click', () => { ctx.reset(); cur = Math.min(etapes.length - 1, cur + 1); draw(); });
      tour.addEventListener('click', async () => { ctx.reset(); for (let i = 0; i < etapes.length; i++) { cur = i; draw(); await ctx.wait(1700); } });
      row.innerHTML = '<span class="a-note">Clique sur une étape. La flèche pointillée rappelle qu\'on revient souvent en arrière : l\'exploration révèle un défaut, on retourne nettoyer.</span>';
      draw();
    }
  });

  /* ===== Module 2 : groupby — séparer, appliquer, combiner ===== */
  define('groupby', {
    titre: 'Séparer, appliquer, combiner : le groupby',
    init(body, ctx) {
      const data = [
        ['lun', 'bissap', 12], ['lun', 'gingembre', 7], ['lun', 'baobab', 4],
        ['mar', 'bissap', 9], ['mar', 'gingembre', 8], ['mar', 'baobab', 6],
        ['sam', 'bissap', 21], ['sam', 'gingembre', 14], ['sam', 'baobab', 10],
      ];
      let by = 'produit', agg = 'sum';
      const row = el('div', { class: 'a-row' });
      const go = btn('Lancer');
      row.append(el('span', { class: 'a-note' }, 'Regrouper par'), seg([{ v: 'produit', l: 'produit' }, { v: 'jour', l: 'jour' }], by, v => { by = v; reset(); }),
        seg([{ v: 'sum', l: 'somme' }, { v: 'mean', l: 'moyenne' }, { v: 'count', l: 'nombre' }], agg, v => { agg = v; reset(); }), go);
      body.appendChild(row);
      const code = el('div', { class: 'a-out' }); body.appendChild(code);
      const grid = el('div', { class: 'a-grid2' }); body.appendChild(grid);
      const left = el('div', { class: 'a-panel' }), right = el('div', { class: 'a-panel' });
      grid.append(left, right);
      const note = el('p', { class: 'a-note' }); body.appendChild(note);
      const tones = ['accent-soft', 'signal-soft', 'surface-2'];
      const key = d => by === 'produit' ? d[1] : d[0];
      function groups() { const g = []; data.forEach(d => { if (!g.includes(key(d))) g.push(key(d)); }); return g; }
      function table(rows, colour) {
        return `<table class="a-table"><tr><th>jour</th><th>produit</th><th>quantite</th></tr>${rows.map(d => `<tr><td style="${colour ? 'background:var(--' + tones[groups().indexOf(key(d))] + ')' : ''}">${d[0]}</td><td style="${colour ? 'background:var(--' + tones[groups().indexOf(key(d))] + ')' : ''}">${d[1]}</td><td style="${colour ? 'background:var(--' + tones[groups().indexOf(key(d))] + ')' : ''}">${d[2]}</td></tr>`).join('')}</table>`;
      }
      const aggName = { sum: 'somme', mean: 'moyenne', count: 'nombre' };
      function calc(vals) { return agg === 'sum' ? vals.reduce((a, b) => a + b, 0) : agg === 'mean' ? mean(vals) : vals.length; }
      function reset() {
        ctx.reset(); go.disabled = false;
        code.textContent = `ventes.groupby("${by}")["quantite"].${agg === 'count' ? 'count' : agg}()`;
        left.innerHTML = '<h4>Le tableau</h4>' + table(data, false);
        right.innerHTML = '<h4>Le résultat</h4><p class="a-note">Clique sur « Lancer ».</p>';
        note.textContent = '';
      }
      go.addEventListener('click', async () => {
        reset(); go.disabled = true;
        const g = groups();
        note.textContent = '1. Séparer : chaque ligne rejoint le paquet de son ' + by + '.';
        left.innerHTML = '<h4>1. Séparer</h4>' + table(data, true);
        await ctx.wait(1300);
        const sorted = g.flatMap(k => data.filter(d => key(d) === k));
        left.innerHTML = '<h4>1. Séparer (paquets rangés)</h4>' + table(sorted, true);
        await ctx.wait(1300);
        note.textContent = '2. Appliquer : on calcule la ' + aggName[agg] + ' dans chaque paquet, séparément.';
        const lines = g.map(k => { const v = data.filter(d => key(d) === k).map(d => d[2]); return [k, v, calc(v)]; });
        right.innerHTML = '<h4>2. Appliquer</h4>' + lines.map((l, i) => `<div style="background:var(--${tones[i]});border-radius:6px;padding:4px 8px;font-family:var(--font-mono);font-size:.84rem">${l[0]} : ${agg === 'count' ? l[1].length + ' lignes' : (agg === 'mean' ? '(' + l[1].join(' + ') + ') ÷ ' + l[1].length : l[1].join(' + '))}</div>`).join('');
        await ctx.wait(1700);
        note.textContent = '3. Combiner : les résultats sont rassemblés dans un nouveau tableau, une ligne par paquet.';
        right.innerHTML = '<h4>3. Combiner</h4>' + `<table class="a-table"><tr><th>${by}</th><th>${aggName[agg]}</th></tr>${lines.map(l => `<tr class="hit"><td>${l[0]}</td><td>${agg === 'mean' ? fmt(l[2], 1) : l[2]}</td></tr>`).join('')}</table>`;
        go.disabled = false;
      });
      reset();
    }
  });

  /* ===== Module 3 : valeur aberrante, moyenne et médiane ===== */
  define('aberrante', {
    titre: 'Une seule valeur extrême : la moyenne bouge, la médiane tient',
    init(body) {
      const base = [8, 9, 10, 10, 11, 12, 12, 13, 14, 15];
      const sl = slider('Achat du 11e client', 5, 200, 1, 13, 'ab-v'); body.appendChild(sl.wrap);
      const s = stage(body, 640, 170);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function draw() {
        const v = +sl.inp.value; sl.set(v + ' 000 FCFA');
        const all = [...base, v];
        const m = mean(all), med = quantile(all, 0.5), q1 = quantile(all, 0.25), q3 = quantile(all, 0.75), iqr = q3 - q1;
        const lo = q1 - 1.5 * iqr, hi = q3 + 1.5 * iqr;
        s.innerHTML = '';
        const xmax = Math.max(40, Math.ceil(v / 20) * 20 + 10);
        const X = x => 40 + (x / xmax) * 570;
        svg(s, 'rect', { x: X(Math.max(0, lo)), y: 40, width: X(Math.min(xmax, hi)) - X(Math.max(0, lo)), height: 70, style: fillVar('accent-soft') });
        svg(s, 'text', { x: X(Math.max(0, lo)) + 4, y: 54, class: 's-txt-m' }, 'zone normale (règle IQR)');
        svg(s, 'line', { x1: 40, y1: 110, x2: 610, y2: 110, class: 's-wire' });
        for (let t = 0; t <= xmax; t += xmax > 120 ? 40 : 10) {
          svg(s, 'line', { x1: X(t), x2: X(t), y1: 110, y2: 114, class: 's-wire' });
          svg(s, 'text', { x: X(t), y: 128, 'text-anchor': 'middle', class: 's-txt-m' }, t);
        }
        svg(s, 'text', { x: 610, y: 146, 'text-anchor': 'end', class: 's-txt-m' }, 'achats (milliers de FCFA)');
        const count = {};
        all.forEach((x, i) => {
          const k = Math.round(x); count[k] = (count[k] || 0) + 1;
          const out = x < lo || x > hi;
          svg(s, 'circle', { cx: X(x), cy: 100 - (count[k] - 1) * 12, r: 5.5, class: i === all.length - 1 ? (out ? 's-bad' : 's-sig') : 's-node' });
        });
        svg(s, 'line', { x1: X(m), x2: X(m), y1: 22, y2: 112, class: 's-sig-stroke', 'stroke-width': 2.5 });
        svg(s, 'text', { x: X(m) + 4, y: 20, class: 's-txt', 'font-weight': 600, style: fillVar('signal') }, 'moyenne');
        svg(s, 'line', { x1: X(med), x2: X(med), y1: 30, y2: 112, class: 's-accent', 'stroke-width': 2.5 });
        svg(s, 'text', { x: X(med) - 4, y: 34, 'text-anchor': 'end', class: 's-txt', 'font-weight': 600, style: fillVar('accent') }, 'médiane');
        const flag = v < lo || v > hi;
        out.textContent = `Moyenne : ${fmt(m, 1)}   Médiane : ${fmt(med, 1)}\nQ1 = ${fmt(q1, 1)}, Q3 = ${fmt(q3, 1)}, IQR = ${fmt(iqr, 1)} → valeurs normales entre ${fmt(lo, 1)} et ${fmt(hi, 1)}\n` +
          (flag ? `Le 11e client (${v} 000 FCFA) sort de la zone : valeur aberrante. Erreur de saisie ou très bon client ? À vérifier avant de décider.` : 'Toutes les valeurs sont dans la zone normale.');
      }
      sl.inp.addEventListener('input', draw); draw();
    }
  });

  /* ===== Module 4 : histogramme et forme d'une distribution ===== */
  define('histogramme', {
    titre: 'La forme d\'une distribution',
    init(body) {
      let forme = 'cloche';
      const gen = {
        cloche: () => { const r = rng(4); return Array.from({ length: 400 }, () => Math.min(20, Math.max(0, 11 + r.gauss() * 3))); },
        traine: () => { const r = rng(5); return Array.from({ length: 400 }, () => Math.min(20, Math.exp(1.0 + r.gauss() * 0.55))); },
        bosses: () => { const r = rng(6); return Array.from({ length: 400 }, (_, i) => Math.min(20, Math.max(0, (i % 5 < 3 ? 6.5 : 15) + r.gauss() * 1.8))); },
      };
      const notes = { cloche: 'Symétrique en cloche : moyenne et médiane presque confondues. C\'est la loi normale.', traine: 'Traîne à droite (comme les salaires) : quelques grandes valeurs tirent la moyenne au-dessus de la médiane.', bosses: 'Deux bosses : deux populations mélangées. La moyenne tombe dans le creux, là où presque personne ne se trouve.' };
      const row = el('div', { class: 'a-row' });
      row.append(seg([{ v: 'cloche', l: 'Cloche' }, { v: 'traine', l: 'Traîne à droite' }, { v: 'bosses', l: 'Deux bosses' }], forme, v => { forme = v; draw(); }));
      body.appendChild(row);
      const sl = slider('Nombre de tranches', 4, 30, 1, 12, 'hist-b'); body.appendChild(sl.wrap);
      const s = stage(body, 640, 270);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function draw() {
        const v = gen[forme](), k = +sl.inp.value; sl.set(k);
        const counts = Array(k).fill(0);
        v.forEach(x => counts[Math.min(k - 1, Math.floor(x / 20 * k))]++);
        const cmax = Math.max(...counts);
        s.innerHTML = '';
        const top = Math.ceil(cmax / 10) * 10;
        const { X, Y } = axes(s, { x0: 50, y0: 20, w: 560, h: 200, xmin: 0, xmax: 20, ymin: 0, ymax: top, xticks: [0, 5, 10, 15, 20], yticks: [0, top / 2, top], xlabel: 'valeur', ylabel: 'effectif' });
        counts.forEach((c, i) => svg(s, 'rect', { x: X(i * 20 / k) + 1, y: Y(c), width: X(20 / k) - X(0) - 2, height: Y(0) - Y(c), class: 's-node-acc' }));
        const m = mean(v), med = quantile(v, 0.5), e = sd(v);
        svg(s, 'rect', { x: X(m - e), y: 12, width: X(m + e) - X(m - e), height: 5, style: fillVar('signal'), opacity: 0.45 });
        svg(s, 'line', { x1: X(m), x2: X(m), y1: 10, y2: Y(0), class: 's-sig-stroke', 'stroke-width': 2.5 });
        svg(s, 'line', { x1: X(med), x2: X(med), y1: 22, y2: Y(0), class: 's-accent', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
        out.textContent = `Moyenne (trait plein) : ${fmt(m, 2)}   Médiane (pointillés) : ${fmt(med, 2)}   Écart-type : ${fmt(e, 2)} (bande en haut : moyenne ± 1 écart-type)\n${notes[forme]}\nTrop peu de tranches cache la forme ; trop de tranches la rend bruitée.`;
      }
      sl.inp.addEventListener('input', draw); draw();
    }
  });

  /* ===== Module 4 : corrélation ===== */
  define('correlation', {
    titre: 'Le coefficient de corrélation r',
    init(body) {
      const r0 = rng(8);
      const z1 = Array.from({ length: 80 }, () => r0.gauss()), z2 = Array.from({ length: 80 }, () => r0.gauss());
      const sl = slider('Lien voulu', -1, 1, 0.05, 0.7, 'cor-r'); body.appendChild(sl.wrap);
      const box = el('label', {}, '<input type="checkbox" id="cor-out"> Ajouter un seul point aberrant');
      body.appendChild(el('div', { class: 'a-row' })).appendChild(box);
      const s = stage(body, 640, 300);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function pearson(xs, ys) { const mx = mean(xs), my = mean(ys); let a = 0, b = 0, c = 0; xs.forEach((x, i) => { a += (x - mx) * (ys[i] - my); b += (x - mx) ** 2; c += (ys[i] - my) ** 2; }); return a / Math.sqrt(b * c); }
      function draw() {
        const r = +sl.inp.value; sl.set(fmt(r, 2));
        let xs = z1.map(z => 5 + z * 1.6), ys = z1.map((z, i) => 10 + 3 * (r * z + Math.sqrt(Math.max(0, 1 - r * r)) * z2[i]));
        const outl = box.querySelector('input').checked;
        if (outl) { xs = [...xs, 9.6]; ys = [...ys, r >= 0 ? 0.6 : 19.4]; }
        s.innerHTML = '';
        const { X, Y } = axes(s, { x0: 50, y0: 20, w: 560, h: 230, xmin: 0, xmax: 10, ymin: 0, ymax: 20, xticks: [0, 2, 4, 6, 8, 10], yticks: [0, 10, 20], xlabel: 'heures de révision', ylabel: 'note' });
        xs.forEach((x, i) => svg(s, 'circle', { cx: X(Math.min(10, Math.max(0, x))), cy: Y(Math.min(20, Math.max(0, ys[i]))), r: outl && i === xs.length - 1 ? 7 : 4.5, class: outl && i === xs.length - 1 ? 's-bad' : 's-sig', opacity: 0.85 }));
        const rc = pearson(xs, ys);
        const mots = Math.abs(rc) > 0.8 ? 'fort' : Math.abs(rc) > 0.5 ? 'moyen' : Math.abs(rc) > 0.2 ? 'faible' : 'quasi nul';
        out.textContent = `r mesuré = ${fmt(rc, 2)} : lien ${mots}${Math.abs(rc) > 0.2 ? (rc > 0 ? ', les points montent ensemble' : ', quand l\'un monte l\'autre descend') : ''}.` +
          (outl ? '\nUn seul point sur 81 a fait bouger r : toujours regarder le nuage, pas seulement le nombre.' : '');
      }
      sl.inp.addEventListener('input', draw); box.querySelector('input').addEventListener('change', draw); draw();
    }
  });

  /* ===== Module 5 : loi des grands nombres ===== */
  define('pieces', {
    titre: 'La part de « face » se stabilise',
    init(body, ctx) {
      let flips = [];
      const row = el('div', { class: 'a-row' });
      const b1 = btn('Lancer 1 fois'), b10 = btn('10 fois'), b100 = btn('100 fois'), b1000 = btn('1 000 fois'), rz = btn('Recommencer', true);
      row.append(b1, b10, b100, b1000, rz); body.appendChild(row);
      const s = stage(body, 640, 260);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function draw() {
        s.innerHTML = '';
        const n = flips.length, xmax = Math.max(10, n);
        const { X, Y } = axes(s, { x0: 50, y0: 20, w: 560, h: 200, xmin: 0, xmax, ymin: 0, ymax: 1, xticks: [0, Math.round(xmax / 2), xmax], yticks: [0, 0.5, 1], yfmt: t => fmt(t * 100, 0) + ' %', xlabel: 'nombre de lancers', ylabel: 'part de face' });
        svg(s, 'line', { x1: X(0), x2: X(xmax), y1: Y(0.5), y2: Y(0.5), class: 's-accent', 'stroke-dasharray': '6 4', 'stroke-width': 1.5 });
        let f = 0, d = '';
        const stepN = Math.max(1, Math.floor(n / 600));
        flips.forEach((v, i) => { f += v; if (i % stepN === 0 || i === n - 1) d += (d ? 'L' : 'M') + X(i + 1).toFixed(1) + ' ' + Y(f / (i + 1)).toFixed(1); });
        if (d) svg(s, 'path', { d, class: 's-sig-stroke', 'stroke-width': 2 });
        const faces = flips.reduce((a, b) => a + b, 0);
        out.textContent = n ? `${n} lancers : ${faces} face, ${n - faces} pile → part de face = ${fmt(100 * faces / n, 1)} %\nÉcart à 50 % : ${fmt(Math.abs(100 * faces / n - 50), 1)} point(s). Plus tu lances, plus la courbe colle au pointillé.` : 'Lance la pièce. Le pointillé marque 50 %, la probabilité.';
      }
      async function add(k) {
        ctx.reset();
        const chunk = Math.max(1, Math.ceil(k / 40));
        for (let i = 0; i < k; i += chunk) {
          for (let j = 0; j < chunk && i + j < k; j++) flips.push(Math.random() < 0.5 ? 1 : 0);
          draw(); if (k > 1) await ctx.wait(25);
        }
        draw();
      }
      b1.addEventListener('click', () => add(1)); b10.addEventListener('click', () => add(10));
      b100.addEventListener('click', () => add(100)); b1000.addEventListener('click', () => add(1000));
      rz.addEventListener('click', () => { ctx.reset(); flips = []; draw(); });
      draw();
    }
  });

  /* ===== Module 5 : intervalles de confiance ===== */
  define('intervalles', {
    titre: '95 fourchettes sur 100 attrapent la vraie valeur',
    init(body, ctx) {
      const P = 0.6;
      const sl = slider('Personnes interrogées par enquête', 25, 1000, 25, 100, 'ic-n'); body.appendChild(sl.wrap);
      const row = el('div', { class: 'a-row' });
      const go = btn('Faire 20 enquêtes'), rz = btn('Remettre à zéro', true);
      row.append(go, rz); body.appendChild(row);
      const s = stage(body, 640, 330);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      let total = 0, ok = 0, last = [];
      function frame() {
        s.innerHTML = '';
        const X = v => 40 + v * 560;
        [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].forEach(t => {
          svg(s, 'line', { x1: X(t), x2: X(t), y1: 20, y2: 300, class: 's-line' });
          svg(s, 'text', { x: X(t), y: 318, 'text-anchor': 'middle', class: 's-txt-m' }, fmt(t * 100, 0) + ' %');
        });
        svg(s, 'line', { x1: X(P), x2: X(P), y1: 14, y2: 302, class: 's-accent', 'stroke-width': 2.5 });
        svg(s, 'text', { x: X(P) + 5, y: 14, class: 's-txt', 'font-weight': 600, style: fillVar('accent') }, 'vraie valeur : 60 %');
        return X;
      }
      function summary() {
        const n = +sl.inp.value, half = 1.96 * Math.sqrt(P * (1 - P) / n);
        out.textContent = (total ? `${ok} fourchettes sur ${total} contiennent la vraie valeur (${fmt(100 * ok / total, 0)} %).\n` : '') +
          `Avec ${n} personnes, chaque fourchette fait environ ± ${fmt(100 * half, 1)} points. Pour la diviser par 2, il faut 4 fois plus de monde.`;
      }
      async function run() {
        ctx.reset(); go.disabled = true;
        const n = +sl.inp.value; const X = frame(); last = [];
        for (let i = 0; i < 20; i++) {
          let k = 0; for (let j = 0; j < n; j++) if (Math.random() < P) k++;
          const p = k / n, h = 1.96 * Math.sqrt(p * (1 - p) / n), hit = p - h <= P && P <= p + h;
          total++; if (hit) ok++;
          const y = 30 + i * 13.5;
          const cls = hit ? 's-accent' : 's-bad-stroke';
          const line = svg(s, 'line', { x1: X(p), x2: X(p), y1: y, y2: y, class: cls, 'stroke-width': 3 });
          svg(s, 'circle', { cx: X(p), cy: y, r: 3.5, class: hit ? 's-sig' : 's-bad' });
          await ctx.tween(220, t => { line.setAttribute('x1', X(p - h * t)); line.setAttribute('x2', X(p + h * t)); });
          summary();
        }
        go.disabled = false;
      }
      go.addEventListener('click', run);
      rz.addEventListener('click', () => { ctx.reset(); total = 0; ok = 0; go.disabled = false; frame(); summary(); });
      sl.inp.addEventListener('input', () => { sl.set(sl.inp.value); summary(); });
      sl.set(sl.inp.value); frame(); summary();
    }
  });

  /* ===== Module 6 : la droite et son erreur ===== */
  define('droite', {
    titre: 'Trouve le meilleur trait : chaque erreur compte au carré',
    init(body, ctx) {
      const r = rng(21);
      const pts = Array.from({ length: 14 }, () => { const x = 40 + r() * 150; return [x, 0.45 * x + 10 + r.gauss() * 9]; });
      const mx = mean(pts.map(p => p[0])), my = mean(pts.map(p => p[1]));
      const A = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0), B = my - A * mx;
      const rmse = (a, b) => Math.sqrt(mean(pts.map(p => (p[1] - (a * p[0] + b)) ** 2)));
      const best = rmse(A, B);
      const sa = slider('Pente a (millions par m²)', 0, 1, 0.01, 0.2, 'dr-a'), sb = slider('Départ b (millions)', -20, 60, 1, 40, 'dr-b');
      body.append(sa.wrap, sb.wrap);
      const row = el('div', { class: 'a-row' }); const fit = btn('Meilleure droite (moindres carrés)'); row.append(fit); body.appendChild(row);
      const s = stage(body, 640, 290);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function draw() {
        const a = +sa.inp.value, b = +sb.inp.value; sa.set(fmt(a, 2)); sb.set(fmt(b, 0));
        s.innerHTML = '';
        const { X, Y } = axes(s, { x0: 60, y0: 20, w: 550, h: 220, xmin: 30, xmax: 200, ymin: 0, ymax: 120, xticks: [40, 80, 120, 160, 200], yticks: [0, 40, 80, 120], xlabel: 'surface (m²)', ylabel: 'prix (millions FCFA)' });
        const yc = v => Math.max(-10, Math.min(130, v));
        pts.forEach(p => svg(s, 'line', { x1: X(p[0]), x2: X(p[0]), y1: Y(p[1]), y2: Y(yc(a * p[0] + b)), class: 's-bad-stroke', 'stroke-width': 1.5, opacity: 0.8 }));
        svg(s, 'line', { x1: X(30), y1: Y(yc(a * 30 + b)), x2: X(200), y2: Y(yc(a * 200 + b)), class: 's-accent', 'stroke-width': 2.5 });
        pts.forEach(p => svg(s, 'circle', { cx: X(p[0]), cy: Y(p[1]), r: 5, class: 's-sig' }));
        const e = rmse(a, b);
        out.textContent = `Ta droite : prix = ${fmt(a, 2)} × surface ${b >= 0 ? '+' : '−'} ${fmt(Math.abs(b), 0)}\nMSE = ${fmt(e * e, 0)}   RMSE = ${fmt(e, 1)} millions (erreur typique)\nMeilleure possible : RMSE = ${fmt(best, 1)} avec a = ${fmt(A, 2)} et b = ${fmt(B, 1)}.` +
          (e - best < 0.3 ? '\nTu as trouvé (presque) le meilleur trait.' : '\nLes traits rouges sont les erreurs : rends-les les plus courtes possible.');
      }
      fit.addEventListener('click', async () => {
        ctx.reset(); const a0 = +sa.inp.value, b0 = +sb.inp.value;
        await ctx.tween(1000, t => { sa.inp.value = a0 + (A - a0) * t; sb.inp.value = b0 + (B - b0) * t; draw(); });
      });
      [sa, sb].forEach(x => x.inp.addEventListener('input', () => { ctx.reset(); draw(); }));
      draw();
    }
  });

  /* ===== Module 6 : descente de gradient ===== */
  define('gradient', {
    titre: 'Descendre la colline de l\'erreur, pas à pas',
    init(body, ctx) {
      const J = w => (w - 3) ** 2 + 1, dJ = w => 2 * (w - 3);
      let lr = 0.1, w = -4, path = [w];
      const row = el('div', { class: 'a-row' });
      row.append(el('span', { class: 'a-note' }, 'Taux d\'apprentissage'), seg([{ v: 0.02, l: '0,02 (petit)' }, { v: 0.1, l: '0,1 (bon)' }, { v: 0.9, l: '0,9 (grand)' }, { v: 1.05, l: '1,05 (trop grand)' }], lr, v => { lr = v; reset(); }));
      body.appendChild(row);
      const row2 = el('div', { class: 'a-row' });
      const one = btn('Un pas'), many = btn('20 pas'), rz = btn('Recommencer', true);
      row2.append(one, many, rz); body.appendChild(row2);
      const s = stage(body, 640, 280);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function draw() {
        s.innerHTML = '';
        const { X, Y } = axes(s, { x0: 50, y0: 20, w: 560, h: 210, xmin: -6, xmax: 12, ymin: 0, ymax: 85, xticks: [-6, -3, 0, 3, 6, 9, 12], yticks: [0, 40, 80], xlabel: 'valeur du paramètre w', ylabel: 'erreur' });
        let d = ''; for (let x = -6; x <= 12.001; x += 0.1) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.min(85, J(x))).toFixed(1);
        svg(s, 'path', { d, class: 's-accent', 'stroke-width': 2 });
        const vis = path.filter(p => p >= -6 && p <= 12 && J(p) <= 85);
        for (let i = 1; i < path.length; i++) {
          const p0 = path[i - 1], p1 = path[i];
          if (p0 < -6 || p0 > 12 || p1 < -6 || p1 > 12 || J(p0) > 85 || J(p1) > 85) continue;
          svg(s, 'line', { x1: X(p0), y1: Y(J(p0)), x2: X(p1), y2: Y(J(p1)), class: 's-sig-stroke', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' });
        }
        vis.forEach((p, i) => svg(s, 'circle', { cx: X(p), cy: Y(J(p)), r: 3, class: 's-sig', opacity: 0.5 }));
        const inside = w >= -6 && w <= 12 && J(w) <= 85;
        if (inside) svg(s, 'circle', { cx: X(w), cy: Y(J(w)), r: 8, class: 's-sig' });
        svg(s, 'circle', { cx: X(3), cy: Y(1), r: 4, class: 's-ok' });
        const steps = path.length - 1;
        const etat = !isFinite(w) || Math.abs(w) > 1e6 ? 'L\'erreur a explosé.' : Math.abs(w - 3) < 0.01 ? 'Arrivé au fond de la vallée (point vert).' : (!inside ? 'La bille est sortie du dessin : l\'erreur grandit à chaque pas.' : '');
        out.textContent = `Pas : ${steps}   w = ${isFinite(w) ? fmt(w, 3) : '∞'}   erreur = ${isFinite(J(w)) ? fmt(J(w), 3) : '∞'}\nChaque pas : w ← w − taux × pente.  ${etat}` +
          (lr === 0.02 ? '\nPas minuscules : on finit par arriver, mais très lentement.' : lr === 0.9 ? '\nLa bille saute d\'un flanc à l\'autre, mais finit par descendre.' : lr === 1.05 ? '\nChaque saut est plus grand que le précédent : ça diverge.' : '');
      }
      function step() { w = w - lr * dJ(w); path.push(w); }
      function reset() { ctx.reset(); w = -4; path = [w]; draw(); }
      one.addEventListener('click', () => { ctx.reset(); step(); draw(); });
      many.addEventListener('click', async () => { ctx.reset(); for (let i = 0; i < 20; i++) { step(); draw(); await ctx.wait(180); } });
      rz.addEventListener('click', reset);
      draw();
    }
  });

  /* ===== Module 7 : seuil, matrice de confusion, précision et rappel ===== */
  define('seuil', {
    titre: 'Déplace le seuil : précision et rappel tirent en sens inverse',
    init(body) {
      const r = rng(31);
      const beta = (mu, k) => Math.min(0.995, Math.max(0.005, mu + r.gauss() * k));
      const arn = Array.from({ length: 60 }, () => beta(0.72, 0.17)).map(v => ({ v, y: 1, j: r() }));
      const nor = Array.from({ length: 240 }, () => beta(0.25, 0.16)).map(v => ({ v, y: 0, j: r() }));
      const all = [...arn, ...nor];
      const sl = slider('Seuil', 0.05, 0.95, 0.01, 0.5, 'se-t'); body.appendChild(sl.wrap);
      const s = stage(body, 640, 210);
      const grid = el('div', { class: 'a-grid2' }); body.appendChild(grid);
      const mat = el('div', { class: 'a-panel' }), met = el('div', { class: 'a-panel' });
      grid.append(mat, met);
      function draw() {
        const t = +sl.inp.value; sl.set(fmt(t, 2));
        s.innerHTML = '';
        const X = v => 80 + v * 540;
        svg(s, 'rect', { x: X(t), y: 10, width: X(1) - X(t), height: 160, style: fillVar('signal-soft') });
        svg(s, 'text', { x: X(1) - 4, y: 24, 'text-anchor': 'end', class: 's-txt-m' }, 'prédit « arnaque »');
        svg(s, 'text', { x: X(0) + 4, y: 24, class: 's-txt-m' }, 'prédit « normal »');
        svg(s, 'text', { x: 72, y: 68, 'text-anchor': 'end', class: 's-txt-m' }, 'arnaques');
        svg(s, 'text', { x: 72, y: 135, 'text-anchor': 'end', class: 's-txt-m' }, 'normaux');
        all.forEach(d => {
          const cy = d.y ? 44 + d.j * 40 : 100 + d.j * 62;
          const pred = d.v >= t;
          svg(s, 'circle', { cx: X(d.v), cy, r: 3.6, class: d.y ? 's-bad' : 's-node', style: d.y ? '' : (pred ? 'stroke:var(--bad)' : ''), opacity: 0.9 });
        });
        svg(s, 'line', { x1: X(t), x2: X(t), y1: 6, y2: 176, class: 's-sig-stroke', 'stroke-width': 2.5 });
        for (let v = 0; v <= 1.001; v += 0.25) svg(s, 'text', { x: X(v), y: 196, 'text-anchor': 'middle', class: 's-txt-m' }, fmt(v, 2));
        const VP = arn.filter(d => d.v >= t).length, FN = arn.length - VP, FP = nor.filter(d => d.v >= t).length, VN = nor.length - FP;
        const P = VP + FP ? VP / (VP + FP) : 0, R = VP / (VP + FN), F = P + R ? 2 * P * R / (P + R) : 0, A = (VP + VN) / all.length;
        mat.innerHTML = `<h4>Matrice de confusion</h4><p class="a-note" style="margin:0">Lignes : la vérité. Colonnes : la décision.</p><table class="a-table"><tr><th></th><th>bloqué</th><th>passé</th></tr>
          <tr><th>arnaque</th><td class="a-ok">VP ${VP}</td><td class="a-bad">FN ${FN}</td></tr>
          <tr><th>normal</th><td class="a-bad">FP ${FP}</td><td class="a-ok">VN ${VN}</td></tr></table>`;
        met.innerHTML = `<h4>Mesures</h4><table class="a-table">
          <tr><td>Précision</td><td>${fmt(100 * P, 0)} %</td></tr>
          <tr><td>Rappel</td><td>${fmt(100 * R, 0)} %</td></tr>
          <tr><td>F1</td><td>${fmt(100 * F, 0)} %</td></tr>
          <tr><td>Exactitude</td><td>${fmt(100 * A, 0)} %</td></tr></table>
          <p class="a-note" style="margin:0">Précision : quand je bloque, ai-je raison ? Rappel : quelle part des arnaques j'attrape ? Points rouges : vraies arnaques ; cerclés de rouge : messages normaux bloqués à tort.</p>`;
      }
      sl.inp.addEventListener('input', draw); draw();
    }
  });

  /* ===== Module 8 : surapprentissage ===== */
  define('surapprentissage', {
    titre: 'Trop simple, juste bien, trop collé : le degré du modèle',
    init(body) {
      const f = x => Math.sin(2.4 * x) + 0.4 * x;
      const r = rng(41);
      const tr = Array.from({ length: 10 }, (_, i) => { const x = -1 + 2 * (i + 0.5) / 10 + (r() - 0.5) * 0.12; return [x, f(x) + r.gauss() * 0.28]; });
      const te = Array.from({ length: 30 }, () => { const x = -0.98 + 1.96 * r(); return [x, f(x) + r.gauss() * 0.28]; });
      const cheb = (x, d) => { const t = [1, x]; for (let k = 2; k <= d; k++) t.push(2 * x * t[k - 1] - t[k - 2]); return t.slice(0, d + 1); };
      function fit(d) {
        const n = d + 1, M = Array.from({ length: n }, () => Array(n + 1).fill(0));
        tr.forEach(([x, y]) => { const b = cheb(x, d); for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) M[i][j] += b[i] * b[j]; M[i][n] += b[i] * y; } });
        for (let i = 0; i < n; i++) M[i][i] += 1e-10;
        for (let c = 0; c < n; c++) {
          let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
          [M[c], M[p]] = [M[p], M[c]];
          for (let i = 0; i < n; i++) if (i !== c) { const k = M[i][c] / M[c][c]; for (let j = c; j <= n; j++) M[i][j] -= k * M[c][j]; }
        }
        const w = M.map((row, i) => row[n] / row[i]);
        return x => cheb(x, d).reduce((s, b, i) => s + b * w[i], 0);
      }
      const err = (g, set) => Math.sqrt(mean(set.map(([x, y]) => (g(x) - y) ** 2)));
      const curves = []; for (let d = 1; d <= 9; d++) { const g = fit(d); curves.push({ d, g, tr: err(g, tr), te: err(g, te) }); }
      const sl = slider('Degré du modèle (souplesse)', 1, 9, 1, 1, 'sa-d'); body.appendChild(sl.wrap);
      const grid = el('div', { class: 'a-grid2' }); body.appendChild(grid);
      const p1 = el('div', { class: 'a-panel' }, '<h4>Le modèle et les données</h4>'), p2 = el('div', { class: 'a-panel' }, '<h4>Erreur selon le degré</h4>');
      grid.append(p1, p2);
      const s1 = stage(p1, 320, 240), s2 = stage(p2, 320, 240);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function draw() {
        const d = +sl.inp.value, c = curves[d - 1]; sl.set(d);
        s1.innerHTML = '';
        const A = axes(s1, { x0: 30, y0: 12, w: 280, h: 200, xmin: -1, xmax: 1, ymin: -2.2, ymax: 2.2, xticks: [], yticks: [] });
        let path = ''; for (let x = -1; x <= 1.0001; x += 0.01) { const y = Math.max(-2.4, Math.min(2.4, c.g(x))); path += (path ? 'L' : 'M') + A.X(x).toFixed(1) + ' ' + A.Y(y).toFixed(1); }
        svg(s1, 'path', { d: path, class: 's-accent', 'stroke-width': 2.5 });
        te.forEach(([x, y]) => svg(s1, 'circle', { cx: A.X(x), cy: A.Y(y), r: 3.5, class: 's-node' }));
        tr.forEach(([x, y]) => svg(s1, 'circle', { cx: A.X(x), cy: A.Y(y), r: 5, class: 's-sig' }));
        svg(s1, 'circle', { cx: 40, cy: 230, r: 5, class: 's-sig' }); svg(s1, 'text', { x: 50, y: 234, class: 's-txt-m' }, 'entraînement');
        svg(s1, 'circle', { cx: 150, cy: 230, r: 3.5, class: 's-node' }); svg(s1, 'text', { x: 160, y: 234, class: 's-txt-m' }, 'test (jamais vus)');
        s2.innerHTML = '';
        const B = axes(s2, { x0: 40, y0: 12, w: 270, h: 190, xmin: 1, xmax: 9, ymin: 0, ymax: 1.2, xticks: [1, 3, 5, 7, 9], yticks: [0, 0.6, 1.2], xlabel: 'degré' });
        const line = (k, cls) => svg(s2, 'path', { d: curves.map((q, i) => (i ? 'L' : 'M') + B.X(q.d).toFixed(1) + ' ' + B.Y(Math.min(1.2, q[k])).toFixed(1)).join(''), class: cls, 'stroke-width': 2.2 });
        line('tr', 's-sig-stroke'); line('te', 's-accent');
        svg(s2, 'line', { x1: B.X(d), x2: B.X(d), y1: 12, y2: 202, class: 's-line', 'stroke-width': 2 });
        svg(s2, 'text', { x: 300, y: B.Y(Math.min(1.2, curves[8].te)) - 6, 'text-anchor': 'end', class: 's-txt-m', style: fillVar('accent') }, 'test');
        svg(s2, 'text', { x: 300, y: B.Y(curves[8].tr) - 6, 'text-anchor': 'end', class: 's-txt-m', style: fillVar('signal') }, 'entraînement');
        const diag = d <= 2 ? 'Sous-apprentissage : trop rigide, il rate même les points d\'entraînement.' : d >= 7 ? 'Surapprentissage : il passe par (presque) chaque point d\'entraînement, et se trompe ailleurs.' : 'Bon équilibre : les deux erreurs sont basses et proches.';
        out.textContent = `Erreur d'entraînement : ${fmt(c.tr, 2)}   Erreur de test : ${fmt(c.te, 2)}\n${diag}`;
      }
      sl.inp.addEventListener('input', draw); draw();
    }
  });

  /* ===== Module 9 : arbre de décision ===== */
  define('arbre', {
    titre: 'Un arbre découpe le plan en rectangles',
    init(body) {
      const r = rng(51);
      const lab = (x, y) => ((x - 0.55) ** 2 / 0.09 + (y - 0.45) ** 2 / 0.06 < 1) ? 1 : 0;   // une zone ovale « part »
      const make = n => Array.from({ length: n }, () => { const x = r(), y = r(); let c = lab(x, y); if (r() < 0.1) c = 1 - c; return { x, y, c }; });
      const train = make(160), test = make(400);
      const gini = a => { if (!a.length) return 0; const p = a.filter(d => d.c).length / a.length; return 2 * p * (1 - p); };
      function grow(pts, depth, maxD, box) {
        const p = pts.filter(d => d.c).length / (pts.length || 1);
        const leaf = { leaf: true, c: p >= 0.5 ? 1 : 0, box, n: pts.length };
        if (depth >= maxD || pts.length < 6 || gini(pts) === 0) return leaf;
        let best = null;
        ['x', 'y'].forEach(k => {
          const vals = [...new Set(pts.map(d => d[k]))].sort((a, b) => a - b);
          for (let i = 1; i < vals.length; i++) {
            const t = (vals[i - 1] + vals[i]) / 2, L = pts.filter(d => d[k] < t), R = pts.filter(d => d[k] >= t);
            if (L.length < 3 || R.length < 3) continue;
            const g = (L.length * gini(L) + R.length * gini(R)) / pts.length;
            if (!best || g < best.g) best = { g, k, t, L, R };
          }
        });
        if (!best || best.g >= gini(pts)) return leaf;
        const [x0, y0, x1, y1] = box;
        const bl = best.k === 'x' ? [x0, y0, best.t, y1] : [x0, y0, x1, best.t];
        const br = best.k === 'x' ? [best.t, y0, x1, y1] : [x0, best.t, x1, y1];
        return { k: best.k, t: best.t, L: grow(best.L, depth + 1, maxD, bl), R: grow(best.R, depth + 1, maxD, br) };
      }
      const predict = (node, d) => node.leaf ? node.c : predict(d[node.k] < node.t ? node.L : node.R, d);
      const leaves = node => node.leaf ? [node] : [...leaves(node.L), ...leaves(node.R)];
      const sl = slider('Profondeur maximale', 0, 8, 1, 2, 'ar-d'); body.appendChild(sl.wrap);
      const s = stage(body, 640, 330);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function draw() {
        const D = +sl.inp.value; sl.set(D);
        const tree = grow(train, 0, D, [0, 0, 1, 1]);
        s.innerHTML = '';
        const X = v => 60 + v * 520, Y = v => 300 - v * 280;
        leaves(tree).forEach(l => {
          const [x0, y0, x1, y1] = l.box;
          svg(s, 'rect', { x: X(x0), y: Y(y1), width: X(x1) - X(x0), height: Y(y0) - Y(y1), style: fillVar(l.c ? 'signal-soft' : 'accent-soft'), stroke: 'var(--surface)', 'stroke-width': 1.5 });
        });
        train.forEach(d => svg(s, 'circle', { cx: X(d.x), cy: Y(d.y), r: 4.2, class: d.c ? 's-sig' : 's-node-acc' }));
        svg(s, 'rect', { x: X(0), y: Y(1), width: X(1) - X(0), height: Y(0) - Y(1), fill: 'none', class: 's-wire' });
        svg(s, 'text', { x: X(1), y: 322, 'text-anchor': 'end', class: 's-txt-m' }, 'ancienneté →');
        svg(s, 'text', { x: X(0) - 6, y: Y(1) + 10, 'text-anchor': 'end', class: 's-txt-m' }, 'appels ↑');
        const accTr = train.filter(d => predict(tree, d) === d.c).length / train.length, accTe = test.filter(d => predict(tree, d) === d.c).length / test.length;
        const nl = leaves(tree).length;
        out.textContent = `${nl} feuille(s), une par rectangle.   Bonnes réponses — entraînement : ${fmt(100 * accTr, 0)} %   test : ${fmt(100 * accTe, 0)} %\n` +
          (D <= 1 ? 'Trop peu de questions : la zone ambre (clients qui partent) est mal cernée.' : D >= 6 ? 'Arbre très profond : des petits rectangles pour quelques points isolés. Il récite l\'entraînement, et le test baisse.' : 'Quelques questions suffisent à cerner la zone. Points ambre : clients partis ; verts : restés.');
      }
      sl.inp.addEventListener('input', draw); draw();
    }
  });

  /* ===== Module 10 : k-means ===== */
  define('kmeans', {
    titre: 'k-means : affecter, recentrer, recommencer',
    init(body, ctx) {
      const r = rng(61);
      const centers = [[0.25, 0.3], [0.7, 0.25], [0.5, 0.75], [0.2, 0.78]];
      const pts = []; centers.forEach(([cx, cy], g) => { for (let i = 0; i < 45; i++) pts.push({ x: cx + r.gauss() * 0.075, y: cy + r.gauss() * 0.075, k: -1 }); });
      let K = 4, cent = [], phase = 'assign', iter = 0;
      const row = el('div', { class: 'a-row' });
      row.append(el('span', { class: 'a-note' }, 'Nombre de groupes k'), seg(['2', '3', '4', '5'], '4', v => { K = +v; reset(); }));
      body.appendChild(row);
      const row2 = el('div', { class: 'a-row' });
      const one = btn('Une étape'), all = btn('Jusqu\'au bout'), rz = btn('Nouvelles punaises', true);
      row2.append(one, all, rz); body.appendChild(row2);
      const s = stage(body, 640, 330);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      const X = v => 60 + v * 520, Y = v => 310 - v * 290;
      const inertia = () => pts.reduce((sum, p) => p.k < 0 ? sum : sum + (p.x - cent[p.k][0]) ** 2 + (p.y - cent[p.k][1]) ** 2, 0);
      function draw(msg) {
        s.innerHTML = '';
        pts.forEach(p => svg(s, 'circle', { cx: X(p.x), cy: Y(p.y), r: 4.2, class: p.k < 0 ? 's-node' : '', style: p.k < 0 ? '' : fillVar(COLS[p.k]), opacity: p.k < 0 ? 1 : 0.75 }));
        cent.forEach((c, i) => {
          const g = svg(s, 'g', { transform: `translate(${X(c[0])},${Y(c[1])})` });
          svg(g, 'path', { d: 'M -9 -9 L 9 9 M -9 9 L 9 -9', style: `stroke:var(--${COLS[i]})`, 'stroke-width': 5 });
          svg(g, 'path', { d: 'M -9 -9 L 9 9 M -9 9 L 9 -9', style: 'stroke:var(--fg)', 'stroke-width': 1.5 });
        });
        out.textContent = `Itération ${iter}. ${msg || ''}` + (pts[0].k >= 0 ? `\nInertie (dispersion dans les groupes) : ${fmt(inertia(), 3)}` : '');
      }
      function reset() {
        ctx.reset(); iter = 0; phase = 'assign'; pts.forEach(p => p.k = -1);
        cent = Array.from({ length: K }, () => { const p = pts[Math.floor(Math.random() * pts.length)]; return [p.x, p.y]; });
        draw('Les croix sont les punaises (centroïdes), posées au hasard sur des points.'); one.disabled = all.disabled = false;
      }
      function step() {
        if (phase === 'assign') {
          let changed = 0;
          pts.forEach(p => { let b = 0, bd = Infinity; cent.forEach((c, i) => { const d = (p.x - c[0]) ** 2 + (p.y - c[1]) ** 2; if (d < bd) { bd = d; b = i; } }); if (p.k !== b) changed++; p.k = b; });
          phase = 'move';
          return { msg: `Affecter : chaque point rejoint la croix la plus proche (${changed} changement(s)).`, done: changed === 0 && iter > 0 };
        }
        iter++;
        cent = cent.map((c, i) => { const g = pts.filter(p => p.k === i); return g.length ? [mean(g.map(p => p.x)), mean(g.map(p => p.y))] : c; });
        phase = 'assign';
        return { msg: 'Recentrer : chaque croix se place au centre de son groupe.', done: false };
      }
      one.addEventListener('click', () => { ctx.reset(); const r2 = step(); draw(r2.done ? 'Plus rien ne bouge : k-means a convergé.' : r2.msg); });
      all.addEventListener('click', async () => {
        ctx.reset(); for (let i = 0; i < 40; i++) { const r2 = step(); if (r2.done) { draw('Plus rien ne bouge : k-means a convergé.' + (K !== 4 ? ' Avec ce k, les groupes ne collent pas aux 4 nuages.' : '')); break; } draw(r2.msg); await ctx.wait(450); }
      });
      rz.addEventListener('click', reset);
      reset();
    }
  });

  /* ===== Module 11 : un neurone (perceptron) ===== */
  define('neurone', {
    titre: 'Un neurone règle ses poids… et bute sur le OU exclusif',
    init(body, ctx) {
      const r = rng(71);
      const corners = [[0.2, 0.2], [0.2, 0.8], [0.8, 0.2], [0.8, 0.8]];
      function data(kind) {
        const out = [];
        corners.forEach(([cx, cy]) => {
          const hx = cx > 0.5, hy = cy > 0.5;
          const c = kind === 'et' ? (hx && hy ? 1 : 0) : (hx !== hy ? 1 : 0);
          for (let i = 0; i < 12; i++) out.push({ x: cx + r.gauss() * 0.07, y: cy + r.gauss() * 0.07, c });
        });
        return out;
      }
      let kind = 'et', pts = data('et');
      const row = el('div', { class: 'a-row' });
      row.append(el('span', { class: 'a-note' }, 'Données'), seg([{ v: 'et', l: 'ET (séparable)' }, { v: 'xor', l: 'OU exclusif' }], kind, v => { kind = v; pts = data(v); ctx.reset(); draw(); }));
      body.appendChild(row);
      const w1 = slider('Poids w₁', -5, 5, 0.1, 1, 'ne-w1'), w2 = slider('Poids w₂', -5, 5, 0.1, -1, 'ne-w2'), b = slider('Biais b', -5, 5, 0.1, 0, 'ne-b');
      body.append(w1.wrap, w2.wrap, b.wrap);
      const row2 = el('div', { class: 'a-row' });
      const ep = btn('Entraîner 1 époque'), ep10 = btn('10 époques'), rz = btn('Poids au hasard', true);
      row2.append(ep, ep10, rz); body.appendChild(row2);
      const s = stage(body, 640, 300);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      const X = v => 170 + v * 300, Y = v => 290 - v * 280;
      let epochs = 0;
      const val = () => [+w1.inp.value, +w2.inp.value, +b.inp.value];
      function draw(msg) {
        const [a, c, d] = val(); w1.set(fmt(a, 1)); w2.set(fmt(c, 1)); b.set(fmt(d, 1));
        s.innerHTML = '';
        // fond : la zone où le neurone « s'allume »
        const N = 24;
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const x = (i + 0.5) / N, y = (j + 0.5) / N, on = a * x + c * y + d > 0;
          svg(s, 'rect', { x: X(i / N), y: Y((j + 1) / N), width: 300 / N + 0.5, height: 280 / N + 0.5, style: fillVar(on ? 'signal-soft' : 'accent-soft') });
        }
        pts.forEach(p => svg(s, 'circle', { cx: X(p.x), cy: Y(p.y), r: 5, class: p.c ? 's-sig' : 's-node-acc' }));
        svg(s, 'rect', { x: X(0), y: Y(1), width: 300, height: 280, fill: 'none', class: 's-wire' });
        svg(s, 'text', { x: X(1), y: 300 - 2, 'text-anchor': 'end', class: 's-txt-m' }, 'entrée x₁ →');
        svg(s, 'text', { x: X(0) - 6, y: Y(1) + 12, 'text-anchor': 'end', class: 's-txt-m' }, 'entrée x₂ ↑');
        svg(s, 'text', { x: X(1) + 12, y: Y(0.9), class: 's-txt-m' }, 'ambre : le neurone');
        svg(s, 'text', { x: X(1) + 12, y: Y(0.9) + 14, class: 's-txt-m' }, 's\'allume (classe 1)');
        const acc = pts.filter(p => ((a * p.x + c * p.y + d > 0) ? 1 : 0) === p.c).length / pts.length;
        out.textContent = `Le neurone calcule ${fmt(a, 1)} × x₁ + ${fmt(c, 1)} × x₂ + ${fmt(d, 1)} et s'allume si c'est positif.\nÉpoques : ${epochs}   Bonnes réponses : ${fmt(100 * acc, 0)} %` + (msg ? '\n' + msg : '') +
          (kind === 'xor' && epochs >= 10 && acc < 1 ? '\nAucune droite ne sépare les deux couleurs : il faut une couche cachée.' : '');
      }
      function epoch() {
        let [a, c, d] = val(), errs = 0; const lr = 0.5;
        [...pts].sort(() => Math.random() - 0.5).forEach(p => {
          const pred = a * p.x + c * p.y + d > 0 ? 1 : 0, e = p.c - pred;
          if (e) { errs++; a += lr * e * p.x; c += lr * e * p.y; d += lr * e; }
        });
        const cl = v => Math.max(-5, Math.min(5, v));
        w1.inp.value = cl(a); w2.inp.value = cl(c); b.inp.value = cl(d); epochs++;
        return errs;
      }
      ep.addEventListener('click', () => { ctx.reset(); const e = epoch(); draw(e ? `${e} erreur(s) corrigée(s) pendant cette époque.` : 'Aucune erreur : rien à corriger.'); });
      ep10.addEventListener('click', async () => { ctx.reset(); for (let i = 0; i < 10; i++) { const e = epoch(); draw(`${e} erreur(s) corrigée(s) à l'époque ${epochs}.`); await ctx.wait(250); } });
      rz.addEventListener('click', () => { ctx.reset(); epochs = 0; w1.inp.value = (Math.random() * 6 - 3).toFixed(1); w2.inp.value = (Math.random() * 6 - 3).toFixed(1); b.inp.value = (Math.random() * 2 - 1).toFixed(1); draw(); });
      [w1, w2, b].forEach(x => x.inp.addEventListener('input', () => { ctx.reset(); draw(); }));
      draw();
    }
  });

  /* ===== Module 12 : attention ===== */
  define('attention', {
    titre: 'Qui regarde qui ? L\'attention dans une phrase',
    init(body) {
      const mots = ['Awa', 'a', 'donné', 'son', 'livre', 'à', 'Koffi', 'parce', 'qu\'', 'il', 'le', 'voulait'];
      // poids d'attention (illustratifs) : pour chaque mot, vers quels mots il regarde
      const W = {
        il: { Koffi: 0.55, voulait: 0.15, Awa: 0.1, donné: 0.06, livre: 0.05, il: 0.05 },
        le: { livre: 0.62, son: 0.1, voulait: 0.1, donné: 0.06, le: 0.05, Koffi: 0.04 },
        voulait: { il: 0.35, le: 0.2, livre: 0.17, Koffi: 0.12, voulait: 0.08, donné: 0.05 },
        son: { Awa: 0.48, livre: 0.3, son: 0.08, donné: 0.08 },
        donné: { Awa: 0.3, livre: 0.27, Koffi: 0.22, donné: 0.1, à: 0.06 },
        livre: { son: 0.3, donné: 0.28, livre: 0.18, le: 0.12, Awa: 0.06 },
        Koffi: { à: 0.3, donné: 0.25, il: 0.2, Koffi: 0.15, Awa: 0.05 },
        Awa: { Awa: 0.35, donné: 0.3, son: 0.2, a: 0.1 },
      };
      const expl = { il: '« il » regarde surtout « Koffi » : c\'est Koffi qui voulait le livre.', le: '« le » renvoie au livre.', voulait: '« voulait » cherche son sujet (« il ») et son objet (« le », « livre »).', son: '« son » renvoie à la propriétaire, Awa.', donné: '« donné » regarde qui donne, quoi, et à qui.', livre: '« livre » regarde de qui il est et ce qu\'on en fait.', Koffi: '« Koffi » regarde le rôle qu\'il joue : celui qui reçoit.', Awa: '« Awa » regarde ce qu\'elle fait.' };
      let cur = 'il';
      const row = el('div', { class: 'a-row' }); body.appendChild(row);
      const s = stage(body, 640, 200);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      body.appendChild(el('p', { class: 'a-note' }, 'Poids choisis à la main pour illustrer. Un vrai Transformer a des dizaines de « têtes » d\'attention par couche, chacune spécialisée dans un type de lien.'));
      function draw() {
        row.innerHTML = '';
        mots.forEach(m => {
          const b2 = el('button', { class: 'a-btn' + (m === cur ? '' : ' ghost'), type: 'button', 'aria-pressed': String(m === cur), disabled: W[m] ? null : true }, m);
          b2.addEventListener('click', () => { cur = m; draw(); });
          row.appendChild(b2);
        });
        s.innerHTML = '';
        const w = W[cur], xs = mots.map((_, i) => 30 + i * 53);
        const ci = mots.indexOf(cur);
        mots.forEach((m, i) => {
          const a = w[m] || 0.01;
          svg(s, 'rect', { x: xs[i] - 20, y: 150 - a * 160, width: 40, height: a * 160, class: 's-node-acc', opacity: 0.35 + a });
          svg(s, 'text', { x: xs[i], y: 172, 'text-anchor': 'middle', class: 's-txt', 'font-weight': i === ci ? 700 : 400, style: i === ci ? fillVar('signal') : '' }, m);
          if (a >= 0.1) svg(s, 'text', { x: xs[i], y: 145 - a * 160, 'text-anchor': 'middle', class: 's-txt-m' }, fmt(100 * a, 0) + ' %');
          if (a >= 0.1 && i !== ci) svg(s, 'path', { d: `M ${xs[ci]} 180 Q ${(xs[ci] + xs[i]) / 2} ${198} ${xs[i]} 180`, class: 's-sig-stroke', 'stroke-width': 1 + a * 6, opacity: 0.8 });
        });
        out.textContent = expl[cur];
      }
      draw();
    }
  });

  /* ===== Module 12 : température ===== */
  define('temperature', {
    titre: 'La température : prudent ou audacieux ?',
    init(body) {
      const cands = [['attiéké', 4.2], ['riz', 3.6], ['foutou', 3.0], ['garba', 2.8], ['placali', 2.2], ['alloco', 2.0], ['poisson', 1.6], ['pizza', 0.6], ['chocolat', -0.4], ['ciment', -3.5]];
      body.appendChild(el('div', { class: 'a-out' }, 'Début du texte : « Ce soir, je vais manger du … »'));
      const sl = slider('Température', 0.1, 2.5, 0.05, 1, 'te-t'); body.appendChild(sl.wrap);
      const row = el('div', { class: 'a-row' }); const pick = btn('Tirer 10 mots'); row.append(pick); body.appendChild(row);
      const s = stage(body, 640, 270);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      const probs = T => { const e = cands.map(c => Math.exp(c[1] / T)), z = e.reduce((a, b) => a + b, 0); return e.map(v => v / z); };
      function draw() {
        const T = +sl.inp.value; sl.set(fmt(T, 2));
        const p = probs(T);
        s.innerHTML = '';
        cands.forEach((c, i) => {
          const y = 12 + i * 25;
          svg(s, 'text', { x: 100, y: y + 14, 'text-anchor': 'end', class: 's-txt' }, c[0]);
          svg(s, 'rect', { x: 110, y, width: Math.max(1, p[i] * 460), height: 18, rx: 3, class: i === 0 ? 's-sig' : 's-node-acc' });
          svg(s, 'text', { x: 116 + p[i] * 460, y: y + 14, class: 's-txt-m' }, fmt(100 * p[i], 1) + ' %');
        });
        out.textContent = T < 0.4 ? 'Température basse : le mot le plus probable écrase les autres. Réponses sûres et répétitives.' : T > 1.6 ? 'Température haute : même « ciment » devient possible. Réponses variées… et parfois absurdes.' : 'Température moyenne : surtout les mots plausibles, avec un peu de variété.';
      }
      pick.addEventListener('click', () => {
        const p = probs(+sl.inp.value), res = [];
        for (let k = 0; k < 10; k++) { let u = Math.random(), i = 0; while (i < p.length - 1 && u > p[i]) { u -= p[i]; i++; } res.push(cands[i][0]); }
        out.textContent = 'Dix tirages : ' + res.join(', ');
      });
      sl.inp.addEventListener('input', draw); draw();
    }
  });
})();
