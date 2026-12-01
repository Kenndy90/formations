/* Formation Réseaux — animations interactives.
   Chacune illustre un passage précis du cours ; le nom sert dans <figure class="anim" data-anim="…">. */
(function () {
  const { define, el, svg, stage, seg, sequence, ip } = window.Kit;

  /* ===== Module 1 : ficelles — maillage complet ou boîte au centre ===== */
  define('ficelles', {
    titre: 'Combien de ficelles pour relier tout le monde ?',
    init(body) {
      const row = el('div', { class: 'a-row' });
      const range = el('input', { type: 'range', min: 2, max: 14, value: 5, id: 'fic-n', 'aria-label': "Nombre d'amis" });
      const lab = el('label', { for: 'fic-n' }, 'Amis : <b>5</b>');
      row.append(lab, range);
      body.appendChild(row);
      const grid = el('div', { class: 'a-grid2' });
      const p1 = el('div', { class: 'a-panel' }, '<h4>Chacun relié à chacun</h4>');
      const p2 = el('div', { class: 'a-panel' }, '<h4>Une boîte au centre (le switch)</h4>');
      grid.append(p1, p2); body.appendChild(grid);
      const s1 = stage(p1, 260, 230), s2 = stage(p2, 260, 230);
      const c1 = el('div', { class: 'a-big' }), c2 = el('div', { class: 'a-big' });
      p1.appendChild(c1); p2.appendChild(c2);
      const note = el('p', { class: 'a-note' }); body.appendChild(note);
      function draw() {
        const n = +range.value;
        lab.innerHTML = `Amis : <b>${n}</b>`;
        const pts = Array.from({ length: n }, (_, i) => {
          const a = -Math.PI / 2 + i * 2 * Math.PI / n;
          return [130 + 92 * Math.cos(a), 115 + 92 * Math.sin(a)];
        });
        s1.innerHTML = ''; s2.innerHTML = '';
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++)
          svg(s1, 'line', { x1: pts[i][0], y1: pts[i][1], x2: pts[j][0], y2: pts[j][1], class: 's-sig-stroke', 'stroke-width': 1, opacity: 0.7 });
        pts.forEach(p => svg(s2, 'line', { x1: 130, y1: 115, x2: p[0], y2: p[1], class: 's-accent', 'stroke-width': 1.6 }));
        svg(s2, 'rect', { x: 112, y: 101, width: 36, height: 28, rx: 5, class: 's-node-acc' });
        svg(s2, 'text', { x: 130, y: 119, 'text-anchor': 'middle', class: 's-mono', 'font-size': 9 }, 'SW');
        [s1, s2].forEach(s => pts.forEach(p => svg(s, 'circle', { cx: p[0], cy: p[1], r: 9, class: 's-node' })));
        const mesh = n * (n - 1) / 2;
        c1.innerHTML = `${mesh} <span class="a-note">ficelles = ${n} × ${n - 1} ÷ 2</span>`;
        c2.innerHTML = `${n} <span class="a-note">ficelles, une par ami</span>`;
        note.textContent = `Pousse le curseur : les ficelles du maillage grandissent comme n², celles du switch comme n. Avec 100 amis : 4 950 contre 100.`;
      }
      range.addEventListener('input', draw); draw();
    }
  });

  /* ===== Module 1 : paquets numérotés, TCP ou UDP ===== */
  define('paquets', {
    titre: 'Le message découpé en paquets',
    init(body, ctx) {
      const msg = 'BONJOUR AWA!';
      const chunks = msg.match(/.{1,2}/g); // 6 paquets de 2 lettres
      let mode = 'TCP', lose = true;
      const row = el('div', { class: 'a-row' });
      const play = el('button', { class: 'a-btn', type: 'button' }, 'Envoyer');
      const lossBox = el('label', {}, '<input type="checkbox" id="paq-perte" checked> Perdre le paquet 3');
      row.append(seg(['TCP', 'UDP'], mode, v => { mode = v; reset(); }), lossBox, play);
      body.appendChild(row);
      lossBox.querySelector('input').addEventListener('change', e => { lose = e.target.checked; reset(); });
      const W = 640, H = 230;
      const s = stage(body, W, H);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      const laneY = [70, 115, 160], laneDur = [1500, 2300, 1100];
      const lanes = [0, 1, 2, 0, 1, 2];
      let slots = [];
      function base() {
        s.innerHTML = '';
        svg(s, 'text', { x: 40, y: 28, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 600 }, 'Toi');
        svg(s, 'text', { x: 600, y: 28, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 600 }, 'Awa');
        svg(s, 'rect', { x: 18, y: 40, width: 44, height: 150, rx: 8, class: 's-node' });
        svg(s, 'rect', { x: 578, y: 40, width: 44, height: 150, rx: 8, class: 's-node' });
        laneY.forEach((y, i) => {
          svg(s, 'path', { d: `M62 115 C 140 115, 150 ${y}, 220 ${y} L 420 ${y} C 490 ${y}, 500 115, 578 115`, class: 's-line', 'stroke-width': 2 });
          svg(s, 'text', { x: 320, y: y - 8, 'text-anchor': 'middle', class: 's-txt-m' }, ['route A', 'route B (lente)', 'route C (rapide)'][i]);
        });
        slots = chunks.map((c, i) => {
          const x = 140 + i * 62;
          svg(s, 'rect', { x, y: 200, width: 54, height: 24, rx: 4, class: 's-line', 'stroke-width': 1.5 });
          return svg(s, 'text', { x: x + 27, y: 216, 'text-anchor': 'middle', class: 's-mono' }, '·');
        });
        svg(s, 'text', { x: 132, y: 216, 'text-anchor': 'end', class: 's-txt-m' }, 'remis dans l\'ordre :');
      }
      function point(lane, t, back) {
        // position le long de la route (approximation en 3 segments)
        const y = laneY[lane];
        let x, yy;
        if (t < 0.2) { const u = t / 0.2; x = 62 + u * 158; yy = 115 + (y - 115) * u; }
        else if (t < 0.8) { const u = (t - 0.2) / 0.6; x = 220 + u * 200; yy = y; }
        else { const u = (t - 0.8) / 0.2; x = 420 + u * 158; yy = y + (115 - y) * u; }
        if (back) x = 640 - x;
        return [x, yy];
      }
      function packet(label, cls) {
        const g = svg(s, 'g');
        svg(g, 'rect', { x: -15, y: -11, width: 30, height: 22, rx: 4, class: cls || 's-sig' });
        svg(g, 'text', { x: 0, y: 4, 'text-anchor': 'middle', class: 's-mono', 'font-weight': 600, style: 'fill:var(--surface)' }, label);
        return g;
      }
      async function fly(i, lane, delay, lost) {
        await ctx.wait(delay);
        const g = packet(String(i + 1));
        const dur = laneDur[lane];
        await ctx.tween(lost ? dur * 0.5 : dur, t => {
          const [x, y] = point(lane, lost ? t * 0.5 : t);
          g.setAttribute('transform', `translate(${x},${y})`);
        });
        if (lost) {
          g.querySelector('rect').setAttribute('class', 's-bad');
          await ctx.wait(300); g.remove(); return false;
        }
        g.remove(); return true;
      }
      let order = [];
      function render(extra) {
        const got = slots.map(sl => sl.textContent);
        out.textContent = `Ordre d'arrivée : ${order.map(n => n).join(', ') || '—'}\nMessage reconstitué : ${got.map(c => c === '·' ? '__' : c).join('')}` + (extra ? '\n' + extra : '');
      }
      function reset() {
        ctx.reset(); base(); order = []; play.disabled = false;
        out.textContent = mode === 'TCP'
          ? 'TCP : Awa renvoie un accusé pour ce qu\'elle a reçu ; ce qui manque est renvoyé.'
          : 'UDP : aucun accusé. Ce qui est perdu reste perdu, mais rien n\'attend.';
      }
      async function run() {
        reset(); play.disabled = true;
        const jobs = chunks.map((c, i) => fly(i, lanes[i], i * 280, lose && i === 2).then(ok => {
          if (ok) { order.push(i + 1); slots[i].textContent = c; render(); }
        }));
        await Promise.all(jobs);
        if (mode === 'TCP' && lose) {
          render('Awa : « J\'ai 1, 2, 4, 5, 6. Il me manque le 3. »');
          const ack = packet('?3', 's-node-acc');
          ack.querySelector('text').setAttribute('style', 'fill:var(--accent)');
          await ctx.tween(1100, t => { const [x, y] = point(2, t, true); ack.setAttribute('transform', `translate(${x},${y})`); });
          ack.remove();
          await fly(2, 2, 0, false);
          order.push(3); slots[2].textContent = chunks[2];
          render('Le 3 a été renvoyé : message complet. C\'est la retransmission de TCP.');
        } else if (mode === 'UDP' && lose) {
          render('Le 3 manque et personne ne le redemande. Pour un appel vidéo, c\'est une petite coupure.');
        } else render('Tout est arrivé. Remarque l\'ordre d\'arrivée : les routes n\'ont pas la même vitesse.');
        play.disabled = false;
      }
      play.addEventListener('click', run);
      reset();
    }
  });

  /* ===== Module 1 : encapsulation ===== */
  define('encapsulation', {
    titre: 'Les enveloppes successives (encapsulation)',
    init(body) {
      const steps = [
        { c: 'Application', n: 'Données', h: null, t: 'Le navigateur écrit sa demande : « donne-moi la page d\'accueil ».' },
        { c: 'Transport', n: 'Segment', h: 'TCP · port 51000 → 443', t: 'TCP ajoute les ports : de quel programme ça vient, à quel service ça va.' },
        { c: 'Internet', n: 'Paquet', h: 'IP · 192.168.1.25 → 142.250.201.14', t: 'IP ajoute les adresses de départ et d\'arrivée, pour traverser les routeurs.' },
        { c: 'Accès réseau', n: 'Trame', h: 'Ethernet · MAC du PC → MAC de la passerelle', t: 'Ethernet ajoute les adresses MAC du réseau local, et un code de contrôle (FCS) à la fin.' },
        { c: 'Physique', n: 'Bits', h: null, t: 'Le tout devient une suite de 0 et de 1, envoyée en électricité, lumière ou ondes.' }
      ];
      let k = 0, dir = 1;
      const row = el('div', { class: 'a-row' });
      const prev = el('button', { class: 'a-btn ghost', type: 'button' }, '← Étape précédente');
      const next = el('button', { class: 'a-btn', type: 'button' }, 'Étape suivante →');
      const mode = el('span', { class: 'a-note' });
      row.append(prev, next, mode); body.appendChild(row);
      const view = el('div'); body.appendChild(view);
      const txt = el('p', { class: 'a-note' }); body.appendChild(txt);
      const colors = ['var(--surface)', 'var(--accent-soft)', 'var(--signal-soft)', 'var(--surface-2)'];
      function render() {
        // phase envoi : 0..4 ; phase arrivée : 5..8 (on rouvre)
        const sending = k <= 4;
        const level = sending ? k : 8 - k; // nombre d'enveloppes visibles (0..4)
        const s = steps[Math.min(level, 4)];
        mode.textContent = sending ? `Envoi · couche ${s.c}` : `Arrivée · on ouvre l'enveloppe ${s.c === 'Physique' ? 'des bits' : s.c}`;
        if (level === 4) {
          let bits = '';
          for (let i = 0; i < 96; i++) bits += ((i * 7 + 3) % 5 < 2 ? '1' : '0');
          view.innerHTML = `<div class="a-out" style="letter-spacing:.12em">${bits.replace(/(.{8})/g, '$1 ')}…</div>`;
        } else {
          let inner = `<div style="padding:10px 12px;border:1px dashed var(--muted);border-radius:6px;font-family:var(--font-mono);font-size:.82rem;min-width:0">GET /  (la page d'accueil)</div>`;
          for (let i = 1; i <= level; i++) {
            const st = steps[i];
            const tail = i === 3 ? `<span style="font-family:var(--font-mono);font-size:.75rem;align-self:center;padding:0 6px">FCS</span>` : '';
            inner = `<div style="display:flex;gap:8px;align-items:stretch;padding:8px;border-radius:8px;border:1.5px solid var(--accent);background:${colors[i]};min-width:0;flex-wrap:wrap">
              <span style="font-family:var(--font-mono);font-size:.75rem;align-self:center;max-width:12rem">${st.h}</span>
              <div style="flex:1;min-width:0;display:grid">${inner}</div>${tail}</div>`;
          }
          view.innerHTML = inner;
        }
        txt.innerHTML = `<b>${s.n}</b> — ${sending ? s.t : (level === 0 ? 'Le navigateur du serveur lit la demande : toutes les enveloppes sont ouvertes, dans l\'ordre inverse.' : 'On retire l\'enveloppe ' + s.n.toLowerCase() + ' et on passe le contenu à la couche du dessus.')}`;
        prev.disabled = k === 0; next.textContent = k === 8 ? 'Recommencer' : 'Étape suivante →';
      }
      next.addEventListener('click', () => { k = k === 8 ? 0 : k + 1; render(); });
      prev.addEventListener('click', () => { if (k > 0) k--; render(); });
      render();
    }
  });

  /* ===== Module 2 : la lampe torche, le débit et le codage Manchester ===== */
  define('lampe', {
    titre: 'Envoyer un mot avec une lampe',
    init(body, ctx) {
      const row = el('div', { class: 'a-row' });
      const input = el('input', { class: 'a-input', id: 'lampe-mot', value: 'Awa', maxlength: 6, size: 8, 'aria-label': 'Mot à envoyer' });
      const speed = el('input', { type: 'range', min: 1, max: 12, value: 4, id: 'lampe-debit', 'aria-label': 'Débit' });
      const sl = el('label', { for: 'lampe-debit' }, 'Débit : <b>4 bit/s</b>');
      const go = el('button', { class: 'a-btn', type: 'button' }, 'Clignoter');
      let code = 'brut';
      row.append(el('label', { for: 'lampe-mot' }, 'Mot :'), input, sl, speed, seg([{ v: 'brut', l: 'Allumé = 1' }, { v: 'man', l: 'Manchester' }], code, v => { code = v; draw(-1); }), go);
      body.appendChild(row);
      const W = 640, H = 170; const s = stage(body, W, H);
      const out = el('p', { class: 'a-note' }); body.appendChild(out);
      let bits = [];
      function toBits() {
        const bytes = new TextEncoder().encode(input.value || ' ');
        bits = []; bytes.forEach(b => { for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1); });
        return bytes;
      }
      function draw(cur) {
        const bytes = toBits();
        s.innerHTML = '';
        const on = cur >= 0 && (code === 'brut' ? bits[cur] === 1 : true);
        svg(s, 'circle', { cx: 50, cy: 62, r: 30, class: on && code === 'brut' ? 's-sig' : 's-node', id: 'lampe-c' });
        svg(s, 'text', { x: 50, y: 112, 'text-anchor': 'middle', class: 's-txt-m' }, 'la lampe');
        const n = bits.length, x0 = 110, w = Math.min(22, (W - x0 - 10) / n);
        // signal
        let d = '';
        for (let i = 0; i < n; i++) {
          const x = x0 + i * w, b = bits[i];
          if (code === 'brut') { const y = b ? 30 : 90; d += (i ? 'L' : 'M') + x + ' ' + y + ' L' + (x + w) + ' ' + y; }
          else { // Manchester : 1 = bas→haut, 0 = haut→bas, au milieu du bit
            const y1 = b ? 90 : 30, y2 = b ? 30 : 90;
            d += (i ? 'L' : 'M') + x + ' ' + y1 + ' L' + (x + w / 2) + ' ' + y1 + ' L' + (x + w / 2) + ' ' + y2 + ' L' + (x + w) + ' ' + y2;
          }
        }
        svg(s, 'path', { d, class: 's-accent', 'stroke-width': 2 });
        for (let i = 0; i < n; i++) {
          const x = x0 + i * w;
          if (i % 8 === 0) svg(s, 'line', { x1: x, x2: x, y1: 20, y2: 140, class: 's-line' });
          svg(s, 'text', { x: x + w / 2, y: 112, 'text-anchor': 'middle', class: i === cur ? 's-mono' : 's-txt-m', 'font-weight': i === cur ? 700 : 400, 'font-size': 10 }, bits[i]);
          if (i === cur) svg(s, 'rect', { x, y: 20, width: w, height: 100, class: 's-sig', opacity: 0.18 });
        }
        Array.from(bytes).forEach((b, j) => {
          const ch = new TextDecoder().decode(new Uint8Array([b]));
          svg(s, 'text', { x: x0 + (j * 8 + 4) * w, y: 136, 'text-anchor': 'middle', class: 's-mono' }, /^[\x20-\x7e]$/.test(ch) ? `« ${ch} » = ${b}` : b);
        });
        svg(s, 'text', { x: x0, y: 158, class: 's-txt-m' }, code === 'brut'
          ? 'Haut = lampe allumée (1), bas = éteinte (0). Plusieurs 1 de suite = une longue lumière : difficile à compter.'
          : 'Manchester : chaque bit a un changement au milieu. Le récepteur cale son horloge dessus.');
        const r = +speed.value;
        sl.innerHTML = `Débit : <b>${r} bit/s</b>`;
        out.textContent = `${bytes.length} octet(s) = ${n} bits. À ${r} bit/s, il faut ${(n / r).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} s. Une fibre à 1 Gbit/s enverrait ces ${n} bits en ${n} nanosecondes.`;
      }
      let running = false;
      async function run() {
        if (running) { ctx.reset(); running = false; go.textContent = 'Clignoter'; draw(-1); return; }
        running = true; go.textContent = 'Arrêter';
        toBits();
        for (let i = 0; i < bits.length; i++) {
          draw(i);
          await ctx.wait(1000 / +speed.value);
        }
        running = false; go.textContent = 'Clignoter'; draw(-1);
      }
      go.addEventListener('click', run);
      input.addEventListener('input', () => { if (!running) draw(-1); });
      speed.addEventListener('input', () => { if (!running) draw(-1); else sl.innerHTML = `Débit : <b>${speed.value} bit/s</b>`; });
      draw(-1);
    }
  });

  /* ===== Module 2 : constellations et bruit ===== */
  define('constellation', {
    titre: 'Plus de bits par symbole, moins de place pour le bruit',
    init(body) {
      const mods = { BPSK: 1, QPSK: 2, '16-QAM': 4, '64-QAM': 6, '256-QAM': 8 };
      let mod = '16-QAM';
      const row = el('div', { class: 'a-row' });
      const snr = el('input', { type: 'range', min: 0, max: 40, value: 20, id: 'qam-snr', 'aria-label': 'SNR en dB' });
      const sl = el('label', { for: 'qam-snr' }, 'SNR : <b>20 dB</b>');
      row.append(seg(Object.keys(mods), mod, v => { mod = v; draw(); }), sl, snr);
      body.appendChild(row);
      const grid = el('div', { class: 'a-grid2' });
      const cwrap = el('div', { class: 'a-panel' });
      const canvas = el('canvas', { width: 520, height: 520, style: 'width:100%;max-width:300px;aspect-ratio:1;justify-self:center', 'aria-label': 'Constellation' });
      cwrap.appendChild(canvas);
      const info = el('div', { class: 'a-panel' });
      grid.append(cwrap, info); body.appendChild(grid);
      function points(m) {
        const b = mods[m];
        if (b === 1) return [[-1, 0], [1, 0]];
        const side = Math.pow(2, b / 2), pts = [];
        for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) pts.push([2 * i - side + 1, 2 * j - side + 1]);
        const e = pts.reduce((s, p) => s + p[0] * p[0] + p[1] * p[1], 0) / pts.length;
        return pts.map(p => [p[0] / Math.sqrt(e), p[1] / Math.sqrt(e)]);
      }
      function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
      function draw() {
        const db = +snr.value; sl.innerHTML = `SNR : <b>${db} dB</b>`;
        const pts = points(mod), lin = Math.pow(10, db / 10), sigma = Math.sqrt(1 / (2 * lin));
        const g = canvas.getContext('2d'), W = canvas.width, sc = W / 3.4, c = W / 2;
        const css = getComputedStyle(canvas);
        g.clearRect(0, 0, W, W);
        g.fillStyle = css.getPropertyValue('--bg'); g.fillRect(0, 0, W, W);
        g.strokeStyle = css.getPropertyValue('--line'); g.lineWidth = 2;
        g.beginPath(); g.moveTo(c, 0); g.lineTo(c, W); g.moveTo(0, c); g.lineTo(W, c); g.stroke();
        let err = 0; const N = 3000;
        g.fillStyle = css.getPropertyValue('--signal'); g.globalAlpha = 0.35;
        for (let k = 0; k < N; k++) {
          const p = pts[(Math.random() * pts.length) | 0];
          const x = p[0] + sigma * gauss(), y = p[1] + sigma * gauss();
          let best = 0, bd = Infinity;
          pts.forEach((q, i) => { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < bd) { bd = d; best = i; } });
          if (pts[best] !== p) err++;
          g.fillRect(c + x * sc - 2, c - y * sc - 2, 4, 4);
        }
        g.globalAlpha = 1; g.fillStyle = css.getPropertyValue('--accent');
        const r = Math.max(4, 14 - pts.length / 24);
        pts.forEach(p => { g.beginPath(); g.arc(c + p[0] * sc, c - p[1] * sc, r, 0, 7); g.fill(); });
        const rate = err / N * 100;
        const ok = rate < 1;
        info.innerHTML = `<h4>${mod}</h4>
          <div class="a-big">${mods[mod]} bit${mods[mod] > 1 ? 's' : ''} <span class="a-note">par symbole</span></div>
          <div>${pts.length} points possibles : chaque point bleu est une combinaison de bits.</div>
          <div>Symboles mal lus : <span class="${ok ? 'a-ok' : 'a-bad'}">${rate.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %</span></div>
          <p class="a-note">${ok ? 'Le nuage orange (le bruit) reste autour de chaque point : la liaison tient.' : 'Les nuages se touchent : le récepteur confond les points. Baisse la modulation ou rapproche-toi de l\'antenne (SNR plus grand).'}</p>`;
      }
      snr.addEventListener('input', draw); draw();
    }
  });

  /* ===== Module 2 : bilan de liaison ===== */
  define('bilan', {
    titre: 'Calculer un bilan de liaison fibre',
    init(body) {
      const f = [
        ['dist', 'Distance (km)', 30, 1, 120, 1], ['conn', 'Connecteurs', 2, 0, 10, 1], ['soud', 'Soudures', 6, 0, 40, 1],
        ['tx', 'Puissance émise (dBm)', 0, -10, 10, 0.5], ['sens', 'Sensibilité du récepteur (dBm)', -20, -40, -5, 0.5]
      ];
      const form = el('div', { class: 'a-grid2' }); const inputs = {};
      f.forEach(([k, l, v, mi, ma, st]) => {
        const id = 'bil-' + k;
        const box = el('label', { for: id, style: 'display:grid;gap:4px' }, `<span>${l}</span>`);
        inputs[k] = el('input', { class: 'a-input', type: 'number', id, value: v, min: mi, max: ma, step: st });
        box.appendChild(inputs[k]); form.appendChild(box);
      });
      const lbox = el('label', { for: 'bil-lambda', style: 'display:grid;gap:4px' }, '<span>Longueur d\'onde</span>');
      inputs.lambda = el('select', { class: 'a-input', id: 'bil-lambda' }, '<option value="0.35">1310 nm (0,35 dB/km)</option><option value="0.22">1550 nm (0,22 dB/km)</option>');
      lbox.appendChild(inputs.lambda); form.appendChild(lbox);
      body.appendChild(form);
      const s = stage(body, 640, 200);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      const fmt = v => v.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
      function calc() {
        const v = k => parseFloat(inputs[k].value) || 0;
        const a = parseFloat(inputs.lambda.value);
        const lf = v('dist') * a, lc = v('conn') * 0.5, ls = v('soud') * 0.1, tot = lf + lc + ls;
        const rx = v('tx') - tot, marge = rx - v('sens'), ok = marge >= 3;
        // échelle verticale en dBm : de tx+2 à min(sens, rx)-4
        const hi = v('tx') + 2, lo = Math.min(v('sens'), rx) - 4;
        const Y = d => 20 + (hi - d) / (hi - lo) * 150;
        s.innerHTML = '';
        for (let d = Math.ceil(lo / 5) * 5; d <= hi; d += 5) {
          svg(s, 'line', { x1: 60, x2: 630, y1: Y(d), y2: Y(d), class: 's-line' });
          svg(s, 'text', { x: 54, y: Y(d) + 4, 'text-anchor': 'end', class: 's-txt-m' }, d + ' dBm');
        }
        const stepsX = [90, 230, 370, 510];
        const levels = [v('tx'), v('tx') - lf, v('tx') - lf - lc, rx];
        const names = ['Émis', `Fibre −${fmt(lf)} dB`, `Connecteurs −${fmt(lc)} dB`, `Soudures −${fmt(ls)} dB`];
        let d = '';
        levels.forEach((L, i) => { d += (i ? ' L' : 'M') + stepsX[i] + ' ' + Y(L) + ' L' + (stepsX[i] + 90) + ' ' + Y(L); });
        svg(s, 'path', { d, class: 's-accent', 'stroke-width': 3 });
        levels.forEach((L, i) => svg(s, 'text', { x: stepsX[i] + 45, y: Y(L) - 7, 'text-anchor': 'middle', class: 's-txt', 'font-size': 11 }, names[i]));
        svg(s, 'line', { x1: 60, x2: 630, y1: Y(v('sens')), y2: Y(v('sens')), class: 's-bad-stroke', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' });
        svg(s, 'text', { x: 628, y: Y(v('sens')) + 14, 'text-anchor': 'end', class: 's-txt-m' }, 'sensibilité du récepteur');
        svg(s, 'line', { x1: 615, x2: 615, y1: Y(rx), y2: Y(v('sens')), class: ok ? 's-accent' : 's-bad-stroke', 'stroke-width': 2 });
        svg(s, 'text', { x: 608, y: (Y(rx) + Y(v('sens'))) / 2 + 4, 'text-anchor': 'end', class: 's-txt', 'font-weight': 600 }, `marge ${fmt(marge)} dB`);
        out.innerHTML = `Pertes = ${fmt(v('dist'))} × ${fmt(a)} + ${v('conn')} × 0,5 + ${v('soud')} × 0,1 = ${fmt(lf)} + ${fmt(lc)} + ${fmt(ls)} = <b>${fmt(tot)} dB</b>
Puissance reçue = ${fmt(v('tx'))} − ${fmt(tot)} = <b>${fmt(rx)} dBm</b>
Marge = ${fmt(rx)} − (${fmt(v('sens'))}) = <b>${fmt(marge)} dB</b> → <span class="${ok ? 'a-ok' : 'a-bad'}">${ok ? 'la liaison passe (marge ≥ 3 dB)' : 'la liaison ne passe pas (marge < 3 dB)'}</span>
Latence aller simple : ${fmt(v('dist'))} km × 5 µs = ${fmt(v('dist') * 5)} µs`;
      }
      Object.values(inputs).forEach(i => i.addEventListener('input', calc)); calc();
      body.appendChild(el('p', { class: 'a-note' }, 'Les valeurs de départ sont celles de l\'exemple du cours. Essaie ensuite celles de l\'exercice 2 pour vérifier ta réponse.'));
    }
  });

  /* ===== Module 3 : hub ou switch, la table d'adresses MAC ===== */
  define('switch-mac', {
    titre: 'Le hub crie à tous, le switch apprend',
    init(body, ctx) {
      const pcs = [{ n: 'PC A', mac: 'AA:AA', port: 1 }, { n: 'PC B', mac: 'BB:BB', port: 2 }, { n: 'PC C', mac: 'CC:CC', port: 3 }, { n: 'PC D', mac: 'DD:DD', port: 4 }];
      let mode = 'switch'; const table = {}; let wasted = 0;
      const row = el('div', { class: 'a-row' });
      const src = el('select', { class: 'a-input', id: 'sw-src', 'aria-label': 'Expéditeur' }, pcs.map((p, i) => `<option value="${i}">${p.n}</option>`).join(''));
      const dst = el('select', { class: 'a-input', id: 'sw-dst', 'aria-label': 'Destinataire' }, pcs.map((p, i) => `<option value="${i}" ${i === 2 ? 'selected' : ''}>${p.n}</option>`).join(''));
      const send = el('button', { class: 'a-btn', type: 'button' }, 'Envoyer la trame');
      const clr = el('button', { class: 'a-btn ghost', type: 'button' }, 'Vider la table');
      row.append(seg([{ v: 'hub', l: 'Hub' }, { v: 'switch', l: 'Switch' }], mode, v => { mode = v; reset(); }), src, el('span', { class: 'a-note' }, '→'), dst, send, clr);
      body.appendChild(row);
      const grid = el('div', { class: 'a-grid2' });
      const sw = el('div'); const tb = el('div', { class: 'a-panel' });
      grid.append(sw, tb); body.appendChild(grid);
      const s = stage(sw, 420, 300);
      const out = el('p', { class: 'a-note' }); body.appendChild(out);
      const C = [210, 150], pos = [[70, 50], [350, 50], [70, 250], [350, 250]];
      const marks = [];
      function base() {
        s.innerHTML = '';
        pos.forEach((p, i) => svg(s, 'line', { x1: C[0], y1: C[1], x2: p[0], y2: p[1], class: 's-wire' }));
        svg(s, 'rect', { x: C[0] - 50, y: C[1] - 22, width: 100, height: 44, rx: 7, class: 's-node-acc' });
        svg(s, 'text', { x: C[0], y: C[1] + 5, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 700 }, mode === 'hub' ? 'HUB' : 'SWITCH');
        pos.forEach((p, i) => {
          const px = C[0] + (p[0] - C[0]) * 0.28, py = C[1] + (p[1] - C[1]) * 0.28;
          svg(s, 'text', { x: px + (p[0] < C[0] ? -6 : 6), y: py + (p[1] < C[1] ? -2 : 12), 'text-anchor': p[0] < C[0] ? 'end' : 'start', class: 's-txt-m' }, 'port ' + pcs[i].port);
          svg(s, 'rect', { x: p[0] - 34, y: p[1] - 20, width: 68, height: 40, rx: 6, class: 's-node' });
          svg(s, 'text', { x: p[0], y: p[1] - 2, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 600 }, pcs[i].n);
          svg(s, 'text', { x: p[0], y: p[1] + 12, 'text-anchor': 'middle', class: 's-mono', 'font-size': 10 }, pcs[i].mac);
          marks[i] = svg(s, 'text', { x: p[0], y: p[1] + (p[1] < C[1] ? -28 : 36), 'text-anchor': 'middle', class: 's-txt', 'font-weight': 600 }, '');
        });
      }
      function renderTable(hl) {
        if (mode === 'hub') { tb.innerHTML = '<h4>Table MAC</h4><p class="a-note">Un hub n\'a pas de table : il ne lit pas les adresses. Tout ce qui entre ressort partout.</p>'; return; }
        const rows = Object.keys(table).map(m => `<tr class="${m === hl ? 'hit' : ''}"><td>${m}</td><td>port ${table[m]}</td></tr>`).join('');
        tb.innerHTML = `<h4>Table MAC du switch</h4><table class="a-table"><tr><th>MAC</th><th>Port</th></tr>${rows || '<tr><td colspan="2">(vide)</td></tr>'}</table>`;
      }
      function frameDot() { const g = svg(s, 'g'); svg(g, 'rect', { x: -12, y: -8, width: 24, height: 16, rx: 3, class: 's-sig' }); return g; }
      async function move(a, b, ms) { const g = frameDot(); await ctx.tween(ms, t => g.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t},${a[1] + (b[1] - a[1]) * t})`)); g.remove(); }
      function reset() { ctx.reset(); base(); renderTable(); wasted = 0; send.disabled = false; out.textContent = mode === 'hub' ? 'Choisis un expéditeur et un destinataire, puis envoie.' : 'La table est vide au départ. Envoie quelques trames et regarde-la se remplir.'; }
      async function go() {
        const a = +src.value, b = +dst.value;
        if (a === b) { out.textContent = 'Choisis deux PC différents.'; return; }
        send.disabled = true; base(); renderTable();
        await move(pos[a], C, 600);
        let targets, why;
        if (mode === 'hub') { targets = [0, 1, 2, 3].filter(i => i !== a); why = 'Le hub recopie la trame sur tous les autres ports.'; }
        else {
          const learnt = !table[pcs[a].mac]; table[pcs[a].mac] = pcs[a].port; renderTable(pcs[a].mac);
          const known = table[pcs[b].mac];
          if (known) { targets = [b]; why = `${learnt ? `Le switch note « ${pcs[a].mac} est au port ${pcs[a].port} ». ` : ''}Il connaît ${pcs[b].mac} (port ${known}) : il n'envoie que là.`; }
          else { targets = [0, 1, 2, 3].filter(i => i !== a); why = `${learnt ? `Le switch note « ${pcs[a].mac} est au port ${pcs[a].port} ». ` : ''}Il ne connaît pas encore ${pcs[b].mac} : il inonde tous les ports sauf celui d'arrivée (flooding).`; }
          await ctx.wait(350);
        }
        await Promise.all(targets.map(i => move(C, pos[i], 700)));
        targets.forEach(i => {
          marks[i].textContent = i === b ? '✓ pour moi' : '✕ pas pour moi';
          marks[i].setAttribute('class', i === b ? 's-txt' : 's-txt-m');
          if (i !== b) wasted++;
        });
        out.textContent = why + ` Trames reçues pour rien depuis le début : ${wasted}.`;
        send.disabled = false;
      }
      send.addEventListener('click', go);
      clr.addEventListener('click', () => { Object.keys(table).forEach(k => delete table[k]); reset(); });
      reset();
    }
  });

  /* ===== Module 4 : un octet en binaire ===== */
  define('octet', {
    titre: 'Les 8 poids d\'un octet',
    init(body) {
      const w = [128, 64, 32, 16, 8, 4, 2, 1]; let bits = [1, 1, 0, 0, 0, 0, 0, 0];
      const row = el('div', { class: 'a-row', style: 'gap:6px' });
      const btns = w.map((p, i) => {
        const b = el('button', { type: 'button', class: 'a-btn ghost', style: 'display:grid;min-width:3.1rem;padding:6px 4px;font-family:var(--font-mono)' });
        b.addEventListener('click', () => { bits[i] ^= 1; render(); });
        row.appendChild(b); return b;
      });
      body.appendChild(row);
      const r2 = el('div', { class: 'a-row' });
      const dec = el('input', { class: 'a-input', type: 'number', min: 0, max: 255, id: 'oct-dec', style: 'width:6rem', 'aria-label': 'Valeur décimale' });
      r2.append(el('label', { for: 'oct-dec' }, 'Ou tape un nombre de 0 à 255 :'), dec);
      body.appendChild(r2);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function render(fromInput) {
        const v = bits.reduce((s, b, i) => s + b * w[i], 0);
        btns.forEach((b, i) => { b.setAttribute('aria-pressed', String(!!bits[i])); b.innerHTML = `<span style="font-size:1.2rem">${bits[i]}</span><span style="font-size:.7rem;opacity:.8">${w[i]}</span>`; });
        if (!fromInput) dec.value = v;
        const parts = w.filter((p, i) => bits[i]);
        out.textContent = `${bits.join('')} = ${parts.length ? parts.join(' + ') : '0'} = ${v}`;
      }
      dec.addEventListener('input', () => {
        let v = Math.max(0, Math.min(255, parseInt(dec.value, 10) || 0));
        bits = w.map(p => { if (v >= p) { v -= p; return 1; } return 0; }); render(true);
      });
      render();
    }
  });

  /* ===== Module 4 : la méthode du nombre magique ===== */
  define('nombre-magique', {
    titre: 'La méthode du nombre magique, pas à pas',
    init(body) {
      const row = el('div', { class: 'a-row' });
      const inp = el('input', { class: 'a-input', id: 'nm-ip', value: '192.168.10.77/26', size: 20, 'aria-label': 'Adresse et masque' });
      row.append(el('label', { for: 'nm-ip' }, 'Adresse/masque :'), inp);
      ['172.16.45.130/27', '10.0.0.200/25', '192.168.1.25/24', '10.20.37.9/20'].forEach(ex => {
        const b = el('button', { type: 'button', class: 'a-btn ghost' }, ex); b.addEventListener('click', () => { inp.value = ex; calc(); }); row.appendChild(b);
      });
      body.appendChild(row);
      const s = stage(body, 640, 92);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function calc() {
        const m = inp.value.trim().match(/^(\d+\.\d+\.\d+\.\d+)\s*\/\s*(\d{1,2})$/);
        const a = m && ip.parse(m[1]), n = m ? +m[2] : -1;
        s.innerHTML = '';
        if (a === null || !m || n < 1 || n > 30) { out.textContent = 'Écris une adresse suivie de /masque, par exemple 192.168.10.77/26 (masque de /1 à /30).'; return; }
        const mask = ip.mask(n), net = (a & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
        const octs = ip.str(mask).split('.').map(Number), aO = ip.str(a).split('.').map(Number);
        let k = octs.findIndex(o => o !== 255 && o !== 0), pas, line1;
        if (k < 0) { k = n / 8 - 1; pas = 1; line1 = `Le masque ne coupe aucun octet : le réseau s'arrête pile à la fin du ${k + 1}e octet. Les octets suivants sont entiers pour les machines.`; }
        else { pas = 256 - octs[k]; line1 = `1. L'octet intéressant est le ${k + 1}e : le masque y vaut ${octs[k]}.\n2. Pas = 256 − ${octs[k]} = ${pas}.`; }
        const hosts = Math.pow(2, 32 - n) - 2;
        let txt = `Masque /${n} = ${ip.str(mask)}\n${line1}\n`;
        if (octs.findIndex(o => o !== 255 && o !== 0) >= 0) {
          const start = Math.floor(aO[k] / pas) * pas;
          const list = []; for (let x = 0; x < 256; x += pas) list.push(x);
          txt += `3. Les réseaux de cet octet : ${list.length <= 16 ? list.join(', ') : list.slice(0, 6).join(', ') + ', … , ' + list.slice(-2).join(', ')}.\n   ${aO[k]} est entre ${start} et ${start + pas - 1}.\n4. Broadcast = début du suivant − 1 = ${start + pas} − 1 = ${start + pas - 1}.\n`;
          // règle graduée de l'octet intéressant
          const X = v => 20 + v / 256 * 600;
          for (let x = 0; x < 256; x += pas) {
            const cur = x === start;
            svg(s, 'rect', { x: X(x), y: 26, width: Math.max(1, X(x + pas) - X(x) - (pas >= 4 ? 1 : 0)), height: 26, class: cur ? 's-sig' : 's-surface', stroke: 'var(--line)', opacity: cur ? 0.85 : 1 });
            if (list.length <= 16) svg(s, 'text', { x: X(x) + 2, y: 66, class: 's-txt-m' }, x);
          }
          svg(s, 'text', { x: 620, y: 66, 'text-anchor': 'end', class: 's-txt-m' }, '255');
          svg(s, 'line', { x1: X(aO[k] + 0.5), x2: X(aO[k] + 0.5), y1: 18, y2: 58, class: 's-bad-stroke', 'stroke-width': 2 });
          svg(s, 'text', { x: X(aO[k] + 0.5), y: 14, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 700 }, aO[k]);
          svg(s, 'text', { x: 20, y: 86, class: 's-txt-m' }, `${k + 1}e octet de 0 à 255, découpé en blocs de ${pas} : le bloc orange contient ton adresse.`);
        } else {
          svg(s, 'text', { x: 20, y: 46, class: 's-txt-m' }, 'Masque aligné sur un octet : pas de découpage à faire dans un octet.');
        }
        txt += `\nRéseau      ${ip.str(net)}/${n}\nBroadcast   ${ip.str(bc)}\nMachines    ${ip.str(net + 1)} à ${ip.str(bc - 1)}\nNombre      2^${32 - n} − 2 = ${hosts.toLocaleString('fr-FR')} adresses utilisables`;
        out.textContent = txt;
      }
      inp.addEventListener('input', calc); calc();
    }
  });

  /* ===== Module 5 : le plus long préfixe ===== */
  define('prefixe', {
    titre: 'Quelle route choisit le routeur ?',
    init(body, ctx) {
      const routes = [
        { r: '0.0.0.0/0', via: 'R4', src: 'statique (route par défaut)' },
        { r: '10.0.0.0/8', via: 'R2', src: 'OSPF' },
        { r: '10.1.1.0/24', via: 'R3', src: 'OSPF' },
        { r: '192.168.1.0/24', via: 'gi0/0', src: 'connectée' }
      ].map(x => { const [a, n] = x.r.split('/'); return Object.assign(x, { net: ip.parse(a), n: +n }); });
      const row = el('div', { class: 'a-row' });
      const inp = el('input', { class: 'a-input', id: 'pf-ip', value: '10.1.1.5', size: 14, 'aria-label': 'Adresse de destination' });
      const go = el('button', { class: 'a-btn', type: 'button' }, 'Router le paquet');
      row.append(el('label', { for: 'pf-ip' }, 'Destination :'), inp, go);
      ['10.1.1.5', '10.7.3.2', '8.8.8.8', '192.168.1.40'].forEach(ex => { const b = el('button', { type: 'button', class: 'a-btn ghost' }, ex); b.addEventListener('click', () => { inp.value = ex; run(); }); row.appendChild(b); });
      body.appendChild(row);
      const tw = el('div', { style: 'overflow-x:auto' }); body.appendChild(tw);
      const out = el('p', { class: 'a-note' }); body.appendChild(out);
      function table(state) {
        tw.innerHTML = `<table class="a-table"><tr><th>Réseau</th><th>Masque</th><th>Sortie</th><th>Source</th><th>Correspond ?</th></tr>${routes.map((r, i) => `<tr class="${state[i] || ''}"><td>${r.r}</td><td>/${r.n}</td><td>${r.via}</td><td style="font-family:var(--font-ui)">${r.src}</td><td>${state[i] === 'hit' || state[i] === 'win' ? 'oui' : state[i] === 'miss' ? 'non' : ''}</td></tr>`).join('')}</table>`;
      }
      async function run() {
        ctx.reset();
        const d = ip.parse(inp.value);
        if (d === null) { out.textContent = 'Écris une adresse IPv4, par exemple 10.1.1.5.'; return; }
        const st = [];
        out.textContent = 'Le routeur compare la destination à chaque ligne : les premiers bits doivent être identiques au réseau, sur la longueur du masque.';
        for (let i = 0; i < routes.length; i++) {
          st[i] = 'scan'; table(st); await ctx.wait(450);
          const r = routes[i];
          st[i] = ((d & ip.mask(r.n)) >>> 0) === r.net ? 'hit' : 'miss'; table(st);
        }
        await ctx.wait(300);
        let best = -1; routes.forEach((r, i) => { if (st[i] === 'hit' && (best < 0 || r.n > routes[best].n)) best = i; });
        st[best] = 'win'; table(st);
        const hits = routes.filter((r, i) => st[i] !== 'miss');
        out.textContent = `${hits.length} ligne${hits.length > 1 ? 's' : ''} correspond${hits.length > 1 ? 'ent' : ''}. La plus précise est ${routes[best].r} (/${routes[best].n}) : le paquet pour ${ip.str(d)} part vers ${routes[best].via}.` + (routes[best].n === 0 ? ' Aucune route précise : c\'est la route par défaut qui sert.' : '');
      }
      go.addEventListener('click', run);
      table([]); run();
    }
  });

  /* ===== Module 5 : NAT / PAT ===== */
  define('nat', {
    titre: 'Ta box qui partage une seule adresse publique (PAT)',
    init(body, ctx) {
      const pcs = [{ n: 'PC 1', ip: '192.168.1.10', p: 51000 }, { n: 'PC 2', ip: '192.168.1.11', p: 51000 }, { n: 'PC 3', ip: '192.168.1.12', p: 49152 }];
      const PUB = '203.0.113.5', SRV = '142.250.201.14:443';
      const nat = []; let nextPort = 1024;
      const row = el('div', { class: 'a-row' });
      const btns = pcs.map((p, i) => { const b = el('button', { class: 'a-btn', type: 'button' }, `${p.n} ouvre une page`); b.addEventListener('click', () => go(i)); row.appendChild(b); return b; });
      const clr = el('button', { class: 'a-btn ghost', type: 'button' }, 'Vider la table');
      row.appendChild(clr); body.appendChild(row);
      const s = stage(body, 640, 250);
      const tw = el('div', { style: 'overflow-x:auto' }); body.appendChild(tw);
      const out = el('p', { class: 'a-note' }); body.appendChild(out);
      const P = [[60, 50], [60, 125], [60, 200]], R = [320, 125], S = [575, 125];
      function base() {
        s.innerHTML = '';
        svg(s, 'rect', { x: 8, y: 14, width: 250, height: 226, rx: 10, class: 's-bg', stroke: 'var(--line)', 'stroke-dasharray': '5 4' });
        svg(s, 'text', { x: 18, y: 32, class: 's-txt-m' }, 'Chez toi : adresses privées');
        P.forEach(p => svg(s, 'line', { x1: p[0], y1: p[1], x2: R[0], y2: R[1], class: 's-wire' }));
        svg(s, 'line', { x1: R[0], y1: R[1], x2: S[0], y2: S[1], class: 's-wire' });
        svg(s, 'text', { x: 450, y: 112, 'text-anchor': 'middle', class: 's-txt-m' }, 'Internet');
        pcs.forEach((p, i) => {
          svg(s, 'rect', { x: P[i][0] - 46, y: P[i][1] - 17, width: 92, height: 34, rx: 6, class: 's-node' });
          svg(s, 'text', { x: P[i][0], y: P[i][1] - 3, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 600 }, p.n);
          svg(s, 'text', { x: P[i][0], y: P[i][1] + 11, 'text-anchor': 'middle', class: 's-mono', 'font-size': 9 }, p.ip);
        });
        svg(s, 'rect', { x: R[0] - 55, y: R[1] - 24, width: 110, height: 48, rx: 7, class: 's-node-acc' });
        svg(s, 'text', { x: R[0], y: R[1] - 4, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 700 }, 'Box (NAT)');
        svg(s, 'text', { x: R[0], y: R[1] + 12, 'text-anchor': 'middle', class: 's-mono', 'font-size': 9 }, PUB);
        svg(s, 'rect', { x: S[0] - 52, y: S[1] - 20, width: 104, height: 40, rx: 6, class: 's-node' });
        svg(s, 'text', { x: S[0], y: S[1] - 4, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 600 }, 'Serveur web');
        svg(s, 'text', { x: S[0], y: S[1] + 11, 'text-anchor': 'middle', class: 's-mono', 'font-size': 9 }, SRV);
      }
      function label(text) {
        const g = svg(s, 'g');
        const w = text.length * 6.6 + 14;
        svg(g, 'rect', { x: -w / 2, y: -11, width: w, height: 22, rx: 4, class: 's-sig' });
        svg(g, 'text', { x: 0, y: 4, 'text-anchor': 'middle', class: 's-mono', 'font-size': 10, style: 'fill:var(--surface)' }, text);
        return g;
      }
      async function move(text, a, b, ms) { const g = label(text); await ctx.tween(ms, t => g.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t},${a[1] + (b[1] - a[1]) * t - 26})`)); await ctx.wait(250); g.remove(); }
      function renderTable(hl) {
        tw.innerHTML = `<table class="a-table"><tr><th>Intérieur (privé)</th><th>Extérieur (public)</th></tr>${nat.map((e, i) => `<tr class="${i === hl ? 'hit' : ''}"><td>${e.in}</td><td>${e.out}</td></tr>`).join('') || '<tr><td colspan="2">(table de traduction vide)</td></tr>'}</table>`;
      }
      async function go(i) {
        btns.forEach(b => b.disabled = true); base();
        const p = pcs[i], inside = `${p.ip}:${p.p}`;
        let idx = nat.findIndex(e => e.in === inside);
        if (idx < 0) { nat.push({ in: inside, out: `${PUB}:${nextPort++}` }); idx = nat.length - 1; }
        const e = nat[idx];
        out.textContent = `${p.n} envoie depuis ${inside}. Cette adresse privée ne peut pas sortir telle quelle.`;
        await move(`de ${inside}`, P[i], R, 800);
        renderTable(idx);
        out.textContent = `La box remplace l'expéditeur par ${e.out} et note la correspondance dans sa table.`;
        await move(`de ${e.out}`, R, S, 800);
        out.textContent = `Le serveur répond à ${e.out} : il ne voit que l'adresse publique de la box.`;
        await move(`pour ${e.out}`, S, R, 800);
        out.textContent = `La box lit sa table : ${e.out} correspond à ${inside}. Elle rend la réponse à ${p.n}.`;
        await move(`pour ${inside}`, R, P[i], 800);
        out.textContent = `Fait. ${nat.length > 1 ? 'Plusieurs PC partagent la même adresse publique ; seul le port les distingue : c\'est le PAT.' : 'Fais sortir un autre PC : il aura la même adresse publique, avec un autre port.'}`;
        btns.forEach(b => b.disabled = false);
      }
      clr.addEventListener('click', () => { ctx.reset(); nat.length = 0; nextPort = 1024; base(); renderTable(); btns.forEach(b => b.disabled = false); out.textContent = 'Table vide.'; });
      base(); renderTable(); out.textContent = 'Clique sur un PC. Remarque que PC 1 et PC 2 utilisent le même port 51000 : la box doit quand même les distinguer.';
    }
  });

  /* ===== Module 6 : TCP pas à pas ===== */
  define('tcp', {
    titre: 'Poignée de main, numéros de séquence et renvoi',
    init(body, ctx) {
      let mode = 'TCP', lose = true;
      const row = el('div', { class: 'a-row' });
      const play = el('button', { class: 'a-btn', type: 'button' }, 'Lancer l\'échange');
      const lb = el('label', {}, '<input type="checkbox" id="tcp-perte" checked> Perdre le 2e morceau');
      row.append(seg(['TCP', 'UDP'], mode, v => { mode = v; seq.clear(); note(); }), lb, play);
      body.appendChild(row);
      lb.querySelector('input').addEventListener('change', e => { lose = e.target.checked; seq.clear(); note(); });
      const seq = sequence(body, ctx, ['Client', 'Serveur'], { step: 40 });
      const out = el('p', { class: 'a-note' }); body.appendChild(out);
      function note() { out.textContent = mode === 'TCP' ? 'Le client envoie 400 octets en 4 morceaux de 100. Chaque accusé dit « j\'ai tout reçu jusqu\'à l\'octet n° … ».' : 'UDP : pas de poignée de main, pas de numéro, pas d\'accusé.'; }
      function msgs() {
        if (mode === 'UDP') return [
          { from: 0, to: 1, label: 'datagramme 1' }, { from: 0, to: 1, label: 'datagramme 2', lost: lose }, { from: 0, to: 1, label: 'datagramme 3' }, { from: 0, to: 1, label: 'datagramme 4', note: lose ? 'le 2 ne reviendra jamais' : '' }
        ];
        const m = [
          { from: 0, to: 1, label: 'SYN', sub: '« Tu m\'entends ? »' },
          { from: 1, to: 0, label: 'SYN-ACK', sub: '« Oui, et toi ? »' },
          { from: 0, to: 1, label: 'ACK', sub: '« Oui. » Connexion ouverte', },
          { from: 0, to: 1, label: 'seq 1', sub: 'octets 1 à 100' },
          { from: 0, to: 1, label: 'seq 101', sub: 'octets 101 à 200', lost: lose },
          { from: 0, to: 1, label: 'seq 201', sub: 'octets 201 à 300' },
          { from: 0, to: 1, label: 'seq 301', sub: 'octets 301 à 400' }
        ];
        if (lose) m.push({ from: 1, to: 0, label: 'ACK 101', sub: '« j\'ai jusqu\'à 100, j\'attends 101 »' },
          { from: 0, to: 1, label: 'seq 101 (renvoi)', sub: 'retransmission', color: 'acc' },
          { from: 1, to: 0, label: 'ACK 401', sub: '« j\'ai tout jusqu\'à 400 »' });
        else m.push({ from: 1, to: 0, label: 'ACK 401', sub: '« j\'ai tout jusqu\'à 400 »' });
        return m;
      }
      play.addEventListener('click', async () => {
        ctx.reset(); seq.clear(); play.disabled = true; note();
        await seq.play(msgs(), 220);
        out.textContent = mode === 'TCP'
          ? (lose ? 'Les morceaux 3 et 4 sont envoyés sans attendre (la fenêtre). Le serveur garde ce qu\'il a, réclame 101, et le client renvoie seulement ce morceau.' : 'Tout est arrivé : un seul accusé suffit pour les 4 morceaux.')
          : (lose ? 'Le datagramme 2 est perdu et personne ne le sait. Pour la voix ou un jeu, c\'est acceptable ; pour un fichier, non.' : 'UDP va vite : rien à attendre, rien à confirmer.');
        play.disabled = false;
      });
      note();
    }
  });

  /* ===== Module 7 : DHCP, DORA et le relais ===== */
  define('dhcp', {
    titre: 'DORA : comment un PC obtient son adresse',
    init(body, ctx) {
      let relais = 'local';
      const row = el('div', { class: 'a-row' });
      const play = el('button', { class: 'a-btn', type: 'button' }, 'Brancher le PC');
      const holder = el('div');
      row.append(seg([{ v: 'local', l: 'Serveur dans le même réseau' }, { v: 'sans', l: 'Serveur ailleurs, sans relais' }, { v: 'avec', l: 'Serveur ailleurs, avec relais' }], relais, v => { relais = v; build(); }), play);
      body.append(row, holder);
      const out = el('p', { class: 'a-note' }); body.appendChild(out);
      let seq;
      function build() {
        ctx.reset(); holder.innerHTML = '';
        seq = sequence(holder, ctx, relais === 'local' ? ['PC (sans adresse)', 'Serveur DHCP'] : ['PC (sans adresse)', 'Routeur', 'Serveur DHCP 10.0.0.5'], { step: 44 });
        out.textContent = relais === 'local' ? 'Le PC et le serveur sont dans le même réseau : le cri du PC arrive directement.'
          : relais === 'sans' ? 'Le serveur est derrière un routeur, et personne n\'a configuré de relais.' : 'Le routeur a la commande ip helper-address 10.0.0.5 sur son interface côté PC.';
      }
      play.addEventListener('click', async () => {
        build(); play.disabled = true;
        const D = { label: 'Discover', sub: 'de 0.0.0.0 à 255.255.255.255 (broadcast)', bcast: true };
        if (relais === 'local') {
          await seq.play([
            Object.assign({ from: 0, to: 1 }, D),
            { from: 1, to: 0, label: 'Offer', sub: '« je te propose 192.168.10.11 »' },
            { from: 0, to: 1, label: 'Request', sub: '« je la prends »', bcast: true },
            { from: 1, to: 0, label: 'Acknowledge', sub: 'adresse, masque, passerelle, DNS, bail 7 jours' }
          ], 300);
          out.textContent = 'Discover, Offer, Request, Acknowledge : DORA. Le PC a maintenant une adresse et sait où sortir.';
        } else if (relais === 'sans') {
          await seq.play([Object.assign({ from: 0, to: 1 }, D, { note: 'le routeur ne laisse pas passer un broadcast' }), { from: 1, to: 2, label: '(rien)', lost: true }], 400);
          out.textContent = 'Personne ne répond. Au bout d\'un moment, le PC se donne une adresse 169.254.x.x : c\'est le signe d\'une panne DHCP.';
        } else {
          await seq.play([
            Object.assign({ from: 0, to: 1 }, D),
            { from: 1, to: 2, label: 'Discover relayé', sub: 'envoyé directement à 10.0.0.5' },
            { from: 2, to: 1, label: 'Offer', sub: '192.168.20.11' },
            { from: 1, to: 0, label: 'Offer' },
            { from: 0, to: 1, label: 'Request', bcast: true },
            { from: 1, to: 2, label: 'Request relayé' },
            { from: 2, to: 1, label: 'Acknowledge' },
            { from: 1, to: 0, label: 'Acknowledge', sub: 'adresse, masque, passerelle, DNS' }
          ], 220);
          out.textContent = 'Le routeur transforme le cri en lettre adressée au serveur, puis rapporte la réponse. Le PC ne voit aucune différence.';
        }
        play.disabled = false;
      });
      build();
    }
  });

  /* ===== Module 7 : résolution DNS ===== */
  define('dns', {
    titre: 'Ce qui se passe quand tu tapes www.orange.ci',
    init(body, ctx) {
      const row = el('div', { class: 'a-row' });
      const first = el('button', { class: 'a-btn', type: 'button' }, 'Première visite');
      const again = el('button', { class: 'a-btn ghost', type: 'button', disabled: true }, 'Deuxième visite (cache)');
      row.append(first, again); body.appendChild(row);
      const holder = el('div'); body.appendChild(holder);
      const out = el('p', { class: 'a-note' }); body.appendChild(out);
      let seq;
      function build() { ctx.reset(); holder.innerHTML = ''; seq = sequence(holder, ctx, ['Ton PC', 'Serveur DNS', 'Racine (.)', 'Serveurs .ci', 'orange.ci'], { step: 42 }); }
      first.addEventListener('click', async () => {
        build(); first.disabled = again.disabled = true;
        out.textContent = 'Ton PC ne demande qu\'une fois, à son serveur DNS. C\'est ce serveur qui fait le tour des étages.';
        await seq.play([
          { from: 0, to: 1, label: 'www.orange.ci ?' },
          { from: 1, to: 2, label: 'www.orange.ci ?' },
          { from: 2, to: 1, label: 'demande aux serveurs .ci' },
          { from: 1, to: 3, label: 'www.orange.ci ?' },
          { from: 3, to: 1, label: 'demande aux serveurs d\'orange.ci' },
          { from: 1, to: 4, label: 'www.orange.ci ?' },
          { from: 4, to: 1, label: 'enregistrement A : l\'adresse IP' },
          { from: 1, to: 0, label: 'voici l\'adresse IP', sub: 'gardée en mémoire pendant le TTL' }
        ], 220);
        out.textContent = '8 messages et 4 serveurs. Le serveur DNS garde la réponse en mémoire pendant la durée du TTL.';
        first.disabled = false; again.disabled = false;
      });
      again.addEventListener('click', async () => {
        build(); first.disabled = again.disabled = true;
        await seq.play([{ from: 0, to: 1, label: 'www.orange.ci ?' }, { from: 1, to: 0, label: 'voici l\'adresse IP', sub: 'réponse tirée du cache' }], 220);
        out.textContent = 'Deux messages au lieu de huit : la réponse était encore en mémoire. C\'est pour ça que ipconfig /flushdns aide quand une adresse a changé.';
        first.disabled = false; again.disabled = false;
      });
      build(); out.textContent = 'Clique sur « Première visite ».';
    }
  });

  /* ===== Module 9 : l'ACL lue de haut en bas ===== */
  define('acl', {
    titre: 'Tester l\'ACL INVITES-IN avec un paquet',
    init(body, ctx) {
      const rules = [
        { t: 'deny ip 192.168.20.0 0.0.0.255 10.0.0.0 0.0.0.255', a: 'deny', p: 'ip', s: ['192.168.20.0', '0.0.0.255'], d: ['10.0.0.0', '0.0.0.255'] },
        { t: 'permit tcp 192.168.20.0 0.0.0.255 any eq 80', a: 'permit', p: 'tcp', s: ['192.168.20.0', '0.0.0.255'], d: 'any', port: 80 },
        { t: 'permit tcp 192.168.20.0 0.0.0.255 any eq 443', a: 'permit', p: 'tcp', s: ['192.168.20.0', '0.0.0.255'], d: 'any', port: 443 },
        { t: 'permit udp 192.168.20.0 0.0.0.255 any eq 53', a: 'permit', p: 'udp', s: ['192.168.20.0', '0.0.0.255'], d: 'any', port: 53 },
        { t: 'deny ip any any log', a: 'deny', p: 'ip', s: 'any', d: 'any' }
      ];
      const presets = [
        { l: 'Invité → site web (443)', s: '192.168.20.34', d: '142.250.201.14', p: 'tcp', port: 443 },
        { l: 'Invité → serveur interne', s: '192.168.20.34', d: '10.0.0.5', p: 'tcp', port: 443 },
        { l: 'Invité → DNS (53/udp)', s: '192.168.20.34', d: '8.8.8.8', p: 'udp', port: 53 },
        { l: 'Invité → SSH (22)', s: '192.168.20.34', d: '41.66.20.7', p: 'tcp', port: 22 },
        { l: 'PC compta → web', s: '192.168.10.8', d: '142.250.201.14', p: 'tcp', port: 443 }
      ];
      const row = el('div', { class: 'a-row' });
      const f = {
        s: el('input', { class: 'a-input', id: 'acl-s', size: 13, 'aria-label': 'Source' }),
        d: el('input', { class: 'a-input', id: 'acl-d', size: 13, 'aria-label': 'Destination' }),
        p: el('select', { class: 'a-input', id: 'acl-p', 'aria-label': 'Protocole' }, '<option>tcp</option><option>udp</option>'),
        port: el('input', { class: 'a-input', id: 'acl-port', type: 'number', min: 1, max: 65535, style: 'width:6rem', 'aria-label': 'Port' })
      };
      const go = el('button', { class: 'a-btn', type: 'button' }, 'Présenter au gardien');
      row.append(el('span', { class: 'a-note' }, 'Paquet :'), f.s, el('span', { class: 'a-note' }, '→'), f.d, f.p, f.port, go);
      const r2 = el('div', { class: 'a-row' });
      presets.forEach(x => { const b = el('button', { type: 'button', class: 'a-btn ghost' }, x.l); b.addEventListener('click', () => { set(x); run(); }); r2.appendChild(b); });
      body.append(r2, row);
      const tw = el('div', { style: 'overflow-x:auto' }); body.appendChild(tw);
      const out = el('p', { class: 'a-note' }); body.appendChild(out);
      function set(x) { f.s.value = x.s; f.d.value = x.d; f.p.value = x.p; f.port.value = x.port; }
      function m(addr, spec) {
        if (spec === 'any') return true;
        const a = ip.parse(addr), n = ip.parse(spec[0]), w = ip.parse(spec[1]);
        return ((a & ~w) >>> 0) === ((n & ~w) >>> 0);
      }
      function match(r, pk) {
        if (r.p !== 'ip' && r.p !== pk.p) return false;
        if (!m(pk.s, r.s) || !m(pk.d, r.d)) return false;
        if (r.port && r.port !== pk.port) return false;
        return true;
      }
      function render(st) {
        tw.innerHTML = `<table class="a-table"><tr><th>#</th><th>Règle (ordre de lecture)</th><th>Résultat</th></tr>${rules.map((r, i) => `<tr class="${st[i] || ''}"><td>${i + 1}</td><td>${r.t}</td><td>${st[i] === 'win' ? (r.a === 'permit' ? 'correspond → passe' : 'correspond → refusé') : st[i] === 'miss' ? 'ne correspond pas' : ''}</td></tr>`).join('')}</table>`;
      }
      async function run() {
        ctx.reset();
        const pk = { s: f.s.value.trim(), d: f.d.value.trim(), p: f.p.value, port: +f.port.value };
        if (ip.parse(pk.s) === null || ip.parse(pk.d) === null) { out.textContent = 'Écris des adresses IPv4 valides pour la source et la destination.'; return; }
        const st = [];
        for (let i = 0; i < rules.length; i++) {
          st[i] = 'scan'; render(st); await ctx.wait(420);
          if (match(rules[i], pk)) {
            st[i] = 'win'; render(st);
            const r = rules[i];
            out.innerHTML = r.a === 'permit'
              ? `<span class="a-ok">Le paquet passe</span> grâce à la règle ${i + 1}. Les règles suivantes ne sont même pas lues.`
              : `<span class="a-bad">Le paquet est refusé</span> par la règle ${i + 1}.${i === rules.length - 1 ? ' C\'est la dernière ligne : tout ce qui n\'a pas été autorisé avant est bloqué.' : ' La lecture s\'arrête là.'}`;
            return;
          }
          st[i] = 'miss'; render(st);
        }
      }
      go.addEventListener('click', run);
      set(presets[0]); render([]);
      out.textContent = 'Choisis un paquet, puis regarde le gardien lire les règles de haut en bas.';
    }
  });

  /* ===== Module 11 : trouver la panne en coupant le chemin en deux ===== */
  define('panne', {
    titre: 'Trouve la panne avec le moins de ping possible',
    init(body) {
      const hops = [
        { n: 'Ton PC', a: '127.0.0.1' }, { n: 'Passerelle', a: '192.168.1.1' }, { n: 'Routeur 2', a: '10.1.0.1' },
        { n: 'Routeur 3', a: '10.2.0.1' }, { n: 'Routeur 4', a: '10.3.0.1' }, { n: 'Routeur 5', a: '10.4.0.1' }, { n: 'Serveur', a: '172.16.5.20' }
      ];
      let fault, tries, res, found;
      const row = el('div', { class: 'a-row' });
      const nouv = el('button', { class: 'a-btn ghost', type: 'button' }, 'Nouvelle panne');
      const trace = el('button', { class: 'a-btn ghost', type: 'button' }, 'Montrer le traceroute');
      row.append(nouv, trace); body.appendChild(row);
      const chain = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;align-items:stretch' }); body.appendChild(chain);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function newFault() { fault = 1 + Math.floor(Math.random() * (hops.length - 1)); tries = 0; res = {}; found = false; render(); out.textContent = 'Le serveur ne répond pas. Clique sur un équipement pour lui envoyer un ping. Astuce : commence par le milieu.'; }
      function render() {
        chain.innerHTML = '';
        hops.forEach((h, i) => {
          if (i) chain.appendChild(el('span', { 'aria-hidden': 'true', style: `align-self:center;color:${found && i === fault ? 'var(--bad)' : 'var(--muted)'};font-weight:700` }, found && i === fault ? '✕' : '—'));
          const r = res[i];
          const b = el('button', { type: 'button', class: 'a-btn ghost', style: `display:grid;gap:2px;text-align:left;padding:6px 8px;${r === true ? 'border-color:var(--ok);color:var(--ok)' : r === false ? 'border-color:var(--bad);color:var(--bad)' : ''}` },
            `<span>${h.n}</span><span style="font-family:var(--font-mono);font-size:.72rem;font-weight:400">${h.a}</span><span style="font-size:.72rem">${r === true ? 'répond ✓' : r === false ? 'ne répond pas ✕' : 'ping ?'}</span>`);
          b.addEventListener('click', () => ping(i));
          chain.appendChild(b);
        });
      }
      function ping(i) {
        if (found || res[i] !== undefined) return;
        tries++; res[i] = i < fault; render();
        const lastOk = Math.max(...Object.keys(res).filter(k => res[k]).map(Number), -1);
        const firstKo = Math.min(...Object.keys(res).filter(k => !res[k]).map(Number), 99);
        if (firstKo === lastOk + 1) {
          found = true; render();
          out.textContent = `Trouvé en ${tries} ping${tries > 1 ? 's' : ''} : la panne est entre ${hops[lastOk].n} (${hops[lastOk].a}) et ${hops[firstKo].n} (${hops[firstKo].a}).\nEn coupant le chemin en deux à chaque fois, 3 ou 4 pings suffisent toujours ici. Au hasard, il en faut souvent plus.`;
        } else out.textContent = `ping ${hops[i].a} : ${res[i] ? 'Réponse reçue. La panne est plus loin.' : 'Délai d\'attente dépassé. La panne est avant.'}  (${tries} ping${tries > 1 ? 's' : ''})`;
      }
      trace.addEventListener('click', () => {
        const lines = hops.slice(1).map((h, k) => { const i = k + 1; return i < fault ? `${String(i).padStart(2)}    ${2 + i * 3} ms   ${h.a}` : `${String(i).padStart(2)}     *       Délai d'attente de la demande dépassé.`; });
        out.textContent = `tracert ${hops[hops.length - 1].a}\n` + lines.join('\n') + `\n\nLa dernière ligne qui répond est ${fault > 1 ? hops[fault - 1].a : '(aucune)'} : ça s'arrête juste après.`;
      });
      nouv.addEventListener('click', newFault);
      newFault();
    }
  });
})();
