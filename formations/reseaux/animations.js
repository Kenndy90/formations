/* Formation Réseaux pour débutant — animations et vidéos commentées.
   Chaque élément illustre un passage précis du cours : <figure class="anim" data-anim="nom">.
   Les vidéos commentées (tag « Vidéo commentée ») utilisent Kit.film : scènes dessinées + voix off du navigateur. */
(function () {
  const { define, el, svg, stage, seg, sequence, film, ip } = window.Kit;
  const PAS = 'Animation pas à pas';

  /* ---------- petits outils de dessin ---------- */
  function box(s, x, y, w, h, label, o) {
    o = o || {};
    const g = svg(s, 'g', { class: o.cls || '' });
    svg(g, 'rect', { x, y, width: w, height: h, rx: o.rx == null ? 7 : o.rx, class: o.acc ? 's-node-acc' : 's-node' });
    if (label) String(label).split('\n').forEach((l, i, a) =>
      svg(g, 'text', { x: x + w / 2, y: y + h / 2 + 4 + (i - (a.length - 1) / 2) * 14, 'text-anchor': 'middle', class: o.mono ? 's-mono' : 's-txt', 'font-weight': o.bold === false ? null : 600 }, l));
    return g;
  }
  function line(s, x1, y1, x2, y2, cls, w) { return svg(s, 'line', { x1, y1, x2, y2, class: cls || 's-wire', 'stroke-width': w || 2 }); }
  function txt(s, x, y, t, o) {
    o = o || {};
    return svg(s, 'text', { x, y, 'text-anchor': o.anchor || 'middle', class: o.cls || 's-txt', 'font-weight': o.bold ? 600 : null, 'font-size': o.size || null, opacity: o.opacity == null ? null : o.opacity }, t);
  }
  // un petit paquet (étiquette) qui se déplace
  function token(s, label, o) {
    o = o || {};
    const g = svg(s, 'g', {});
    const w = o.w || Math.max(30, String(label).length * 7.2 + 14);
    svg(g, 'rect', { x: -w / 2, y: -11, width: w, height: 22, rx: 5, class: o.bad ? 's-bad' : 's-sig' });
    svg(g, 'text', { x: 0, y: 4, 'text-anchor': 'middle', class: 's-mono', 'font-size': 11, style: 'fill:#1b1405;font-weight:600' }, label);
    g.w = w;
    return g;
  }
  function place(g, x, y) { g.setAttribute('transform', `translate(${x},${y})`); }
  async function move(c, g, pts, ms) {
    // pts : liste de points [x,y] ; le paquet parcourt la ligne brisée
    for (let k = 1; k < pts.length; k++) {
      const [x1, y1] = pts[k - 1], [x2, y2] = pts[k];
      await c.tween(ms || 700, t => place(g, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t));
    }
  }
  const fade = (c, e, ms) => { e.setAttribute('opacity', 0); return c.tween(ms || 400, t => e.setAttribute('opacity', t)); };
  function bubble(s, x, y, t) {
    const g = svg(s, 'g', {});
    const w = t.length * 8 + 22;
    svg(g, 'rect', { x: x - w / 2, y: y - 16, width: w, height: 26, rx: 13, class: 's-node-acc' });
    svg(g, 'text', { x, y: y + 2, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 600 }, t);
    return g;
  }
  function cloud(s, cx, cy, label) {
    const g = svg(s, 'g', {});
    [[-40, 6, 30], [-12, -10, 34], [22, -4, 32], [44, 10, 24], [0, 16, 34]].forEach(([dx, dy, r]) =>
      svg(g, 'circle', { cx: cx + dx, cy: cy + dy, r, class: 's-node', style: 'stroke-width:1.2' }));
    svg(g, 'ellipse', { cx, cy: cy + 4, rx: 70, ry: 30, style: 'fill:var(--surface);stroke:none' });
    txt(g, cx, cy + 9, label, { bold: true });
    return g;
  }
  const bin8 = n => n.toString(2).padStart(8, '0');

  /* ======================= Chapitre 0 ======================= */
  define('film-voyage', {
    titre: 'Le voyage de « Salut », d\'Abidjan à Paris', tag: PAS,
    init(body, ctx) {
      const Y = 160;
      const P = { pc: 50, sw: 150, box: 245, cl: 360, box2: 480, tel: 590 };
      film(body, ctx, { voix: false,
        w: 640, h: 290,
        base(s) {
          txt(s, 120, 30, 'Chez Awa (Abidjan)', { cls: 's-txt-m' });
          txt(s, 540, 30, 'Chez Moussa (Paris)', { cls: 's-txt-m' });
          line(s, P.pc + 30, Y, P.sw - 28, Y); line(s, P.sw + 28, Y, P.box - 30, Y);
          line(s, P.box + 30, Y, P.cl - 70, Y); line(s, P.cl + 70, Y, P.box2 - 30, Y); line(s, P.box2 + 30, Y, P.tel - 20, Y);
          box(s, P.pc - 30, Y - 22, 60, 44, 'PC');
          box(s, P.sw - 28, Y - 15, 56, 30, 'switch', { acc: true });
          box(s, P.box - 30, Y - 18, 60, 36, 'box', { acc: true });
          cloud(s, P.cl, Y - 6, 'Internet');
          box(s, P.box2 - 30, Y - 18, 60, 36, 'box', { acc: true });
          box(s, P.tel - 18, Y - 30, 36, 60, 'tél.');
          txt(s, P.sw, Y + 36, 'chap. 2', { cls: 's-txt-m' }); txt(s, P.box, Y + 36, 'routeur, chap. 3', { cls: 's-txt-m' });
          txt(s, P.cl, Y + 56, 'des dizaines de routeurs', { cls: 's-txt-m' });
        },
        scenes: [
          { dit: 'Awa tape « Salut » sur son ordinateur, à Abidjan. Elle veut l\'envoyer à Moussa, à Paris.',
            draw: async (s, c) => { const b = bubble(s, P.pc + 10, Y - 50, 'Salut'); await fade(c, b); } },
          { dit: 'Son ordinateur transforme le texte en une suite de zéros et de uns : des bits.',
            draw: async (s, c) => { const t = txt(s, P.pc + 40, Y + 62, '01010011 01100001 01101100…', { cls: 's-mono' }); await fade(c, t, 700); } },
          { dit: 'La carte réseau transforme ces bits en signal électrique, qui part dans le câble.',
            draw: async (s, c) => { const p = svg(s, 'path', { class: 's-sig-stroke', 'stroke-width': 2.5 });
              await c.tween(1400, t => { let d = `M${P.pc + 30},${Y}`; const end = P.pc + 30 + (P.sw - 58 - P.pc) * t;
                for (let x = P.pc + 30; x < end; x += 6) d += ` L${x},${Y + ((Math.floor(x / 6) % 2) ? -8 : 0)}`; p.setAttribute('d', d); });
              await c.wait(300); p.remove(); } },
          { dit: 'Le switch de la maison lit l\'adresse inscrite sur le message, et l\'envoie vers la box.',
            draw: async (s, c) => { const g = token(s, 'Salut'); await move(c, g, [[P.pc + 30, Y - 26], [P.sw, Y - 26], [P.box, Y - 30]], 650); g.remove(); } },
          { dit: 'La box est un routeur. Elle fait sortir le message de la maison, vers Internet.',
            draw: async (s, c) => { const g = token(s, 'Salut'); await move(c, g, [[P.box, Y - 30], [P.cl - 60, Y - 30]], 800); g.remove(); } },
          { dit: 'De routeur en routeur, le message traverse Internet, jusqu\'à la box de Moussa.',
            draw: async (s, c) => { const g = token(s, 'Salut');
              await move(c, g, [[P.cl - 60, Y - 30], [P.cl - 25, Y - 45], [P.cl + 15, Y - 20], [P.cl + 60, Y - 34], [P.box2, Y - 30]], 450); g.remove(); } },
          { dit: 'Sur le téléphone de Moussa, le message est remis à la bonne application, et redevient « Salut ».',
            draw: async (s, c) => { const g = token(s, 'Salut'); await move(c, g, [[P.box2, Y - 30], [P.tel, Y - 44]], 700); g.remove();
              const b = bubble(s, P.tel - 10, Y - 62, 'Salut'); await fade(c, b); } },
          { dit: 'Chaque étape de ce voyage a son chapitre. On commence par la première : transformer l\'information en bits.' }
        ]
      });
    }
  });

  /* ======================= Chapitre 1 ======================= */
  define('texte-bits', {
    titre: 'Ce que ton ordinateur voit quand tu écris',
    init(body) {
      const row = el('div', { class: 'a-row' });
      const lab = el('label', { for: 'tb-in' }, 'Tape un mot :');
      const inp = el('input', { class: 'a-input', id: 'tb-in', value: 'Salut', maxlength: 12, autocomplete: 'off' });
      row.append(lab, inp); body.appendChild(row);
      const wrap = el('div', { class: 'table-wrap' }); body.appendChild(wrap);
      const out = el('p', { class: 'a-out' }); body.appendChild(out);
      function draw() {
        const chars = Array.from(inp.value);
        const rows = chars.map(ch => {
          const code = ch.codePointAt(0);
          const simple = code < 128;
          const bits = simple ? bin8(code) : Array.from(new TextEncoder().encode(ch)).map(bin8).join(' ');
          return `<tr><td><b>${ch === ' ' ? '(espace)' : ch.replace(/[<&>]/g, '')}</b></td><td>${code}</td><td><code>${bits}</code></td><td>${simple ? 1 : new TextEncoder().encode(ch).length}</td></tr>`;
        }).join('');
        wrap.innerHTML = `<table class="a-table"><tr><th>Caractère</th><th>Numéro</th><th>Bits</th><th>Octets</th></tr>${rows}</table>`;
        const n = new TextEncoder().encode(inp.value).length;
        out.innerHTML = `« ${inp.value.replace(/[<&>]/g, '')} » = <b>${n} octet${n > 1 ? 's' : ''}</b> = <b>${n * 8} bits</b> à envoyer. Les lettres accentuées (é, à…) prennent 2 octets : le tableau ASCII d'origine ne les avait pas, on utilise sa version étendue, l'UTF-8.`;
      }
      inp.addEventListener('input', draw); draw();
    }
  });

  define('film-bits', {
    titre: 'Dans ton PC : de la touche A aux bits', tag: PAS,
    init(body, ctx) {
      const K = [20, 190], CPU = [235, 85], RAM = [425, 85], NIC = [540, 200];
      film(body, ctx, { voix: false,
        w: 640, h: 290,
        base(s) {
          svg(s, 'rect', { x: 130, y: 20, width: 470, height: 255, rx: 12, class: 's-line', 'stroke-width': 2, 'stroke-dasharray': '6 5', fill: 'none' });
          txt(s, 365, 40, 'Ton ordinateur', { cls: 's-txt-m' });
          box(s, K[0], K[1], 90, 40, 'Clavier');
          box(s, CPU[0] - 55, CPU[1] - 25, 110, 50, 'Processeur\n(CPU)', { acc: true });
          box(s, RAM[0] - 55, RAM[1] - 25, 110, 50, 'Mémoire vive\n(RAM)', { acc: true });
          box(s, NIC[0] - 50, NIC[1] - 25, 100, 50, 'Carte\nréseau', { acc: true });
          line(s, K[0] + 90, K[1] + 20, CPU[0], K[1] + 20); line(s, CPU[0], K[1] + 20, CPU[0], CPU[1] + 25);
          line(s, CPU[0] + 55, CPU[1], RAM[0] - 55, RAM[1]);
          line(s, RAM[0], RAM[1] + 25, RAM[0], NIC[1]); line(s, RAM[0], NIC[1], NIC[0] - 50, NIC[1]);
          line(s, NIC[0] + 50, NIC[1], 640, NIC[1], 's-wire', 4); txt(s, 612, NIC[1] + 22, 'câble', { cls: 's-txt-m' });
        },
        scenes: [
          { dit: 'Tu appuies sur la touche A du clavier.',
            draw: async (s, c) => { const k = box(s, K[0] + 30, K[1] - 40, 30, 30, 'A', { acc: true }); await fade(c, k); } },
          { dit: 'Le clavier envoie le code de la touche à l\'ordinateur. Le processeur, le cerveau de la machine, le reçoit.',
            draw: async (s, c) => { const g = token(s, 'A'); await move(c, g, [[K[0] + 90, K[1] + 20], [CPU[0], K[1] + 20], [CPU[0], CPU[1] + 38]], 700); g.remove();
              const t = txt(s, CPU[0], CPU[1] - 34, 'A', { bold: true }); await fade(c, t); } },
          { dit: 'Le processeur utilise le tableau ASCII : la lettre A porte le numéro soixante-cinq.',
            draw: async (s, c) => { const t = txt(s, CPU[0] + 30, CPU[1] - 34, '→ 65', { bold: true }); await fade(c, t, 600); } },
          { dit: 'Mais à l\'intérieur, il n\'y a que des interrupteurs, allumés ou éteints. Soixante-cinq s\'écrit donc en binaire : zéro, un, zéro, zéro, zéro, zéro, zéro, un.',
            draw: async (s, c) => {
              const bits = bin8(65);
              for (let i = 0; i < 8; i++) {
                const x = 262 + i * 26, y = 218;
                svg(s, 'rect', { x, y, width: 22, height: 22, rx: 4, class: bits[i] === '1' ? 's-sig' : 's-node' });
                txt(s, x + 11, y + 16, bits[i], { cls: 's-mono' });
                txt(s, x + 11, y + 36, String(128 >> i), { cls: 's-txt-m', size: 9 });
                await c.wait(220);
              }
              txt(s, 366, 210, 'case 64 + case 1 = 65 : un octet', { cls: 's-txt-m' });
            } },
          { dit: 'Ces huit bits, un octet, sont rangés dans la mémoire vive, le plan de travail de l\'ordinateur, pendant que ta messagerie prépare le message.',
            draw: async (s, c) => { const g = token(s, '01000001'); await move(c, g, [[CPU[0] + 55, CPU[1] - 40], [RAM[0], RAM[1] - 40]], 900); g.remove();
              const t = txt(s, RAM[0], RAM[1] - 34, '01000001', { cls: 's-mono' }); await fade(c, t); } },
          { dit: 'Quand tu cliques sur Envoyer, les bits sont confiés à la carte réseau : la porte de sortie de l\'ordinateur.',
            draw: async (s, c) => { const g = token(s, '01000001'); await move(c, g, [[RAM[0], RAM[1] + 40], [RAM[0], NIC[1] - 40], [NIC[0], NIC[1] - 40]], 650); g.remove(); } },
          { dit: 'La carte réseau envoie les bits un par un, à la file, sur le câble. Mais comment un zéro ou un un peut-il voyager dans un fil ? C\'est la question de la partie suivante.',
            draw: async (s, c) => {
              const bits = bin8(65).split('');
              await Promise.all(bits.map(async (b, i) => {
                await c.wait(i * 260);
                const g = token(s, b, { w: 18 }); await move(c, g, [[NIC[0] + 52, NIC[1] - 18], [652, NIC[1] - 18]], 900); g.remove();
              }));
            } }
        ]
      });
    }
  });

  define('bits-signal', {
    titre: 'Des bits au signal, selon le support',
    init(body) {
      let sup = 'cuivre', bitsStr = '10110010';
      const row = el('div', { class: 'a-row' });
      const inp = el('input', { class: 'a-input', value: bitsStr, maxlength: 16, 'aria-label': 'Bits à envoyer', style: 'font-family:var(--font-mono);width:12em' });
      row.append(el('label', {}, 'Bits :'), inp, seg([{ v: 'cuivre', l: 'Cuivre' }, { v: 'fibre', l: 'Fibre' }, { v: 'wifi', l: 'Wi-Fi' }], sup, v => { sup = v; draw(); }));
      body.appendChild(row);
      const W = 640, H = 170; const s = stage(body, W, H);
      const note = el('p', { class: 'a-note' }); body.appendChild(note);
      function draw() {
        const bits = (inp.value.replace(/[^01]/g, '') || '0').slice(0, 16).split('');
        s.innerHTML = '';
        const x0 = 40, w = (W - 80) / bits.length, hi = 50, lo = 120;
        bits.forEach((b, i) => {
          txt(s, x0 + w * i + w / 2, 28, b, { cls: 's-mono', bold: true });
          line(s, x0 + w * i, 38, x0 + w * i, 150, 's-line', 1);
        });
        line(s, x0 + w * bits.length, 38, x0 + w * bits.length, 150, 's-line', 1);
        if (sup === 'cuivre') {
          let d = '';
          bits.forEach((b, i) => { const y = b === '1' ? hi : lo; d += `${i ? 'L' : 'M'}${x0 + w * i},${y} L${x0 + w * (i + 1)},${y} `; });
          svg(s, 'path', { d, class: 's-sig-stroke', 'stroke-width': 3 });
          txt(s, 20, hi + 4, '+5V', { cls: 's-txt-m', anchor: 'middle', size: 9 }); txt(s, 20, lo + 4, '0V', { cls: 's-txt-m', size: 9 });
          note.textContent = 'Cuivre : une tension pour 1, pas de tension pour 0. (Les vraies cartes Ethernet utilisent des codages plus malins, mais l\'idée est celle-ci.)';
        } else if (sup === 'fibre') {
          bits.forEach((b, i) => {
            const cx = x0 + w * i + w / 2;
            svg(s, 'circle', { cx, cy: 90, r: Math.min(w / 2 - 3, 18), class: b === '1' ? 's-sig' : 's-node', opacity: b === '1' ? 1 : 0.5 });
          });
          note.textContent = 'Fibre : un petit laser s\'allume pour 1 et s\'éteint pour 0, des milliards de fois par seconde.';
        } else {
          let d = '';
          const steps = 200, tot = W - 80;
          for (let k = 0; k <= steps; k++) {
            const x = x0 + tot * k / steps; const i = Math.min(bits.length - 1, Math.floor(k / steps * bits.length));
            const A = bits[i] === '1' ? 36 : 12;
            d += `${k ? 'L' : 'M'}${x.toFixed(1)},${(90 - A * Math.sin(k / steps * bits.length * 2 * Math.PI * 2)).toFixed(1)} `;
          }
          svg(s, 'path', { d, class: 's-sig-stroke', 'stroke-width': 2.5 });
          note.textContent = 'Wi-Fi : on change la forme d\'une onde radio (ici sa hauteur : grande pour 1, petite pour 0). Le récepteur mesure ces changements.';
        }
      }
      inp.addEventListener('input', draw); draw();
    }
  });

  define('film-signal', {
    titre: 'Comment les bits voyagent dans le câble', tag: PAS,
    init(body, ctx) {
      const bits = '10110010'.split(''), x0 = 120, x1 = 520, w = (x1 - x0) / 8, hi = 95, lo = 135;
      function wave(s, upto, dx) {
        let d = '';
        bits.forEach((b, i) => { if (i >= upto) return; const y = b === '1' ? hi : lo; const a = x0 + w * i + (dx || 0), z = a + w; d += `${i ? 'L' : 'M'}${a},${y} L${z},${y} `; });
        return d;
      }
      film(body, ctx, { voix: false,
        w: 640, h: 290,
        base(s) {
          box(s, 10, 90, 90, 50, 'Carte\nréseau A', { acc: true });
          box(s, 540, 90, 90, 50, 'Carte\nréseau B', { acc: true });
          line(s, 100, 115, 540, 115, 's-line', 14);
        },
        scenes: [
          { dit: 'Voici les bits à envoyer : un, zéro, un, un, zéro, zéro, un, zéro.',
            draw: async (s, c) => { bits.forEach((b, i) => txt(s, x0 + w * i + w / 2, 70, b, { cls: 's-mono', bold: true })); await c.wait(300); } },
          { dit: 'Sur un câble en cuivre, la carte réseau met une tension pour un 1, et aucune tension pour un 0.',
            draw: async (s, c) => { const p = svg(s, 'path', { class: 's-sig-stroke', 'stroke-width': 3, 'data-k': 'w' });
              for (let i = 1; i <= 8; i++) { p.setAttribute('d', wave(s, i)); await c.wait(250); }
              txt(s, x0 - 4, hi + 4, 'tension', { cls: 's-txt-m', anchor: 'end', size: 9 }); } },
          { dit: 'De l\'autre côté, la carte réseau B mesure le signal à chaque top de son horloge. Tension : c\'est un 1. Pas de tension : c\'est un 0.',
            draw: async (s, c) => {
              for (let i = 0; i < 8; i++) {
                const x = x0 + w * i + w / 2;
                svg(s, 'line', { x1: x, y1: 150, x2: x, y2: 165, class: 's-accent', 'stroke-width': 2 });
                txt(s, x, 182, bits[i], { cls: 's-mono', bold: true });
                await c.wait(260);
              }
              txt(s, 320, 205, 'bits retrouvés par B', { cls: 's-txt-m' });
            } },
          { dit: 'Pour ne pas se tromper de rythme, chaque envoi commence par une suite connue, le préambule, qui sert à caler l\'horloge.',
            draw: async (s, c) => { const t = txt(s, 320, 232, 'préambule 10101010… puis les données', { cls: 's-txt-m' }); await fade(c, t); } },
          { dit: 'Dans une fibre optique, c\'est la même idée avec de la lumière : allumée pour 1, éteinte pour 0.',
            draw: async (s, c) => { const g = svg(s, 'g', {});
              bits.forEach((b, i) => svg(g, 'circle', { cx: x0 + w * i + w / 2, cy: 262, r: 9, class: b === '1' ? 's-sig' : 's-node', opacity: b === '1' ? 1 : 0.5 }));
              txt(g, 60, 266, 'fibre', { cls: 's-txt-m' }); await fade(c, g, 600); } },
          { dit: 'Dans tous les cas, l\'idée est la même : transformer les bits en quelque chose de physique, qu\'on peut mesurer de l\'autre côté.' }
        ]
      });
    }
  });

  define('parite', {
    titre: 'Le bit de parité attrape une erreur',
    init(body) {
      const orig = [0, 1, 0, 0, 0, 0, 0, 1]; // « A »
      const par = orig.reduce((a, b) => a + b, 0) % 2;
      let recu = orig.slice(), recuPar = par;
      const note = el('p', { class: 'a-note' }, 'Clique sur un bit « reçu » pour simuler un parasite qui l\'inverse en route.');
      body.appendChild(note);
      const W = 640, H = 150; const s = stage(body, W, H);
      const out = el('p', { class: 'a-out' }); body.appendChild(out);
      const row = el('div', { class: 'a-row' });
      const reset = el('button', { class: 'a-btn ghost', type: 'button' }, 'Remettre le message intact');
      reset.addEventListener('click', () => { recu = orig.slice(); recuPar = par; draw(); });
      row.appendChild(reset); body.appendChild(row);
      function cell(x, y, v, cls, onclick) {
        const g = svg(s, 'g', { style: onclick ? 'cursor:pointer' : null });
        svg(g, 'rect', { x, y, width: 40, height: 36, rx: 5, class: cls });
        svg(g, 'text', { x: x + 20, y: y + 23, 'text-anchor': 'middle', class: 's-mono', 'font-size': 15 }, String(v));
        if (onclick) { g.addEventListener('click', onclick); g.setAttribute('tabindex', 0); g.setAttribute('role', 'button');
          g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onclick(); } }); }
      }
      function draw() {
        s.innerHTML = '';
        txt(s, 70, 38, 'Envoyé', { bold: true }); txt(s, 70, 108, 'Reçu', { bold: true });
        orig.forEach((b, i) => cell(130 + i * 46, 14, b, 's-node'));
        cell(130 + 8 * 46 + 14, 14, par, 's-node-acc');
        recu.forEach((b, i) => cell(130 + i * 46, 84, b, b !== orig[i] ? 's-bad' : 's-node', () => { recu[i] ^= 1; draw(); }));
        cell(130 + 8 * 46 + 14, 84, recuPar, recuPar !== par ? 's-bad' : 's-node-acc', () => { recuPar ^= 1; draw(); });
        txt(s, 130 + 8 * 46 + 34, 140, 'parité', { cls: 's-txt-m' });
        const n = recu.reduce((a, b) => a + b, 0) + recuPar;
        const err = recu.reduce((a, b, i) => a + (b !== orig[i] ? 1 : 0), 0) + (recuPar !== par ? 1 : 0);
        out.innerHTML = `Le récepteur compte les 1 (avec la parité) : <b>${n}</b> → ${n % 2 === 0
          ? (err ? `<span class="a-bad">pair, il croit que tout va bien… alors que ${err} bits ont changé !</span> C'est la limite de la parité : deux erreurs s'annulent.` : '<span class="a-ok">pair, message accepté.</span>')
          : '<span class="a-bad">impair : un bit a changé en route, le message est rejeté.</span>'}`;
      }
      draw();
    }
  });

  define('debit', {
    titre: 'Combien de temps pour envoyer un fichier ?',
    init(body) {
      const sizes = [['Une photo (4 Mo)', 4], ['Une chanson (8 Mo)', 8], ['Un dossier PDF (50 Mo)', 50], ['Un film (2 Go)', 2000], ['Un jeu vidéo (60 Go)', 60000]];
      const rates = [['ADSL (8 Mbit/s)', 8], ['4G (40 Mbit/s)', 40], ['Fibre maison (500 Mbit/s)', 500], ['Ethernet bureau (1 Gbit/s)', 1000]];
      const row = el('div', { class: 'a-row' });
      const s1 = el('select', { class: 'a-input', 'aria-label': 'Fichier' }); sizes.forEach((x, i) => s1.appendChild(el('option', { value: i }, x[0])));
      const s2 = el('select', { class: 'a-input', 'aria-label': 'Connexion' }); rates.forEach((x, i) => s2.appendChild(el('option', { value: i }, x[0])));
      s1.value = 2; s2.value = 1;
      row.append(s1, el('span', {}, 'avec'), s2); body.appendChild(row);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      const fmt = sec => sec < 1 ? `${Math.round(sec * 1000)} millisecondes` : sec < 120 ? `${sec.toFixed(sec < 10 ? 1 : 0)} secondes` : sec < 7200 ? `${(sec / 60).toFixed(0)} minutes` : `${(sec / 3600).toFixed(1)} heures`;
      function draw() {
        const mo = sizes[s1.value][1], r = rates[s2.value][1];
        const mbit = mo * 8, sec = mbit / r;
        out.innerHTML = `<p>${mo.toLocaleString('fr-FR')} Mo × 8 = <b>${mbit.toLocaleString('fr-FR')} Mbit</b> ; ${mbit.toLocaleString('fr-FR')} ÷ ${r} = <b class="a-big" style="display:inline">${fmt(sec)}</b></p><p class="a-note">En vrai, compte un peu plus : les enveloppes (en-têtes) et les accusés de réception prennent aussi de la place.</p>`;
      }
      s1.addEventListener('change', draw); s2.addEventListener('change', draw); draw();
    }
  });

  /* ======================= Chapitre 2 ======================= */
  define('maillage', {
    titre: 'Chacun relié à chacun, ou une boîte au centre ?',
    init(body) {
      const row = el('div', { class: 'a-row' });
      const range = el('input', { type: 'range', min: 2, max: 16, value: 6, id: 'mail-n', 'aria-label': 'Nombre de machines' });
      const lab = el('label', { for: 'mail-n' });
      row.append(lab, range); body.appendChild(row);
      const grid = el('div', { class: 'a-grid2' });
      const p1 = el('div', { class: 'a-panel' }, '<h4>Maillage complet</h4>');
      const p2 = el('div', { class: 'a-panel' }, '<h4>En étoile, avec un switch</h4>');
      grid.append(p1, p2); body.appendChild(grid);
      const s1 = stage(p1, 260, 230), s2 = stage(p2, 260, 230);
      const c1 = el('div', { class: 'a-big' }), c2 = el('div', { class: 'a-big' });
      p1.appendChild(c1); p2.appendChild(c2);
      function draw() {
        const n = +range.value; lab.innerHTML = `Machines : <b>${n}</b>`;
        const pts = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [130 + 92 * Math.cos(a), 115 + 92 * Math.sin(a)]; });
        s1.innerHTML = ''; s2.innerHTML = '';
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) line(s1, pts[i][0], pts[i][1], pts[j][0], pts[j][1], 's-sig-stroke', 1);
        pts.forEach(p => line(s2, 130, 115, p[0], p[1], 's-accent', 1.6));
        box(s2, 108, 101, 44, 28, 'SW', { acc: true, mono: true });
        [s1, s2].forEach(s => pts.forEach(p => svg(s, 'circle', { cx: p[0], cy: p[1], r: 9, class: 's-node' })));
        c1.innerHTML = `${n * (n - 1) / 2} <span class="a-note">câbles = ${n} × ${n - 1} ÷ 2, et ${n - 1} cartes réseau par machine</span>`;
        c2.innerHTML = `${n} <span class="a-note">câbles, une carte réseau par machine</span>`;
      }
      range.addEventListener('input', draw); draw();
    }
  });

  define('collision', {
    titre: 'Hub ou switch : quand deux machines parlent en même temps',
    init(body, ctx) {
      let mode = 'hub';
      const row = el('div', { class: 'a-row' });
      const go = el('button', { class: 'a-btn', type: 'button' }, 'A et C envoient en même temps');
      row.append(seg([{ v: 'hub', l: 'Hub' }, { v: 'switch', l: 'Switch' }], mode, v => { mode = v; ctx.reset(); draw(); }), go);
      body.appendChild(row);
      const W = 640, H = 240, s = stage(body, W, H);
      const out = el('p', { class: 'a-out' }); body.appendChild(out);
      const C = [320, 125];
      const pcs = { A: [90, 50], B: [550, 50], C: [90, 200], D: [550, 200] };
      function draw() {
        s.innerHTML = '';
        Object.entries(pcs).forEach(([k, p]) => { line(s, p[0], p[1], C[0], C[1]); box(s, p[0] - 30, p[1] - 18, 60, 36, 'PC ' + k); });
        box(s, C[0] - 45, C[1] - 20, 90, 40, mode === 'hub' ? 'HUB' : 'SWITCH', { acc: true });
        out.textContent = mode === 'hub' ? 'Le hub recopie tout sur tous les ports.' : 'Le switch envoie chaque trame seulement vers son destinataire.';
      }
      go.addEventListener('click', async () => {
        ctx.reset(); draw(); go.disabled = true;
        const a = token(s, 'A→B'), c = token(s, 'C→D');
        await Promise.all([move(ctx, a, [pcs.A, C], 900), move(ctx, c, [pcs.C, C], 900)]);
        if (mode === 'hub') {
          a.remove(); c.remove();
          const g = svg(s, 'g', {});
          ['A', 'B', 'C', 'D'].forEach(k => { const t = token(g, '###', { bad: true }); place(t, ...C); move(ctx, t, [C, pcs[k]], 800); });
          await ctx.wait(900);
          out.innerHTML = '<span class="a-bad">Collision !</span> Les deux signaux se sont mélangés dans le hub. Tout le monde reçoit du charabia, et A et C devront réessayer.';
        } else {
          await Promise.all([move(ctx, a, [C, pcs.B], 800), move(ctx, c, [C, pcs.D], 800)]);
          out.innerHTML = '<span class="a-ok">Aucune collision.</span> Chaque trame est allée directement à son destinataire ; B ne voit pas la trame de C, et inversement.';
        }
        go.disabled = false;
      });
      draw();
    }
  });

  define('film-switch', {
    titre: 'Le switch apprend où est chaque machine', tag: PAS,
    init(body, ctx) {
      const PCX = { A: 70, B: 170, C: 270, D: 370 }, PY = 45, SY = 175, port = { A: 1, B: 2, C: 3, D: 4 };
      const TX = 450;
      const up = k => [[PCX[k], PY + 22], [PCX[k], SY - 18]];
      const down = k => [[PCX[k], SY - 18], [PCX[k], PY + 22]];
      function row(s, i, mac, p) { txt(s, TX + 40, 92 + i * 26, mac, { cls: 's-mono' }); txt(s, TX + 130, 92 + i * 26, 'port ' + p, { cls: 's-mono' }); }
      film(body, ctx, { voix: false,
        w: 640, h: 260,
        base(s) {
          Object.keys(PCX).forEach(k => { line(s, PCX[k], PY + 18, PCX[k], SY - 18); box(s, PCX[k] - 34, PY - 20, 68, 40, 'PC ' + k); txt(s, PCX[k] + 14, SY - 26, 'port ' + port[k], { cls: 's-txt-m', anchor: 'start', size: 10 }); });
          box(s, 30, SY - 18, 380, 40, 'SWITCH', { acc: true });
          svg(s, 'rect', { x: TX, y: 40, width: 180, height: 150, rx: 8, class: 's-node' });
          txt(s, TX + 90, 62, 'Table d\'adresses MAC', { bold: true });
          line(s, TX + 10, 72, TX + 170, 72, 's-line', 1);
        },
        scenes: [
          { dit: 'Voici un switch tout neuf. Quatre ordinateurs sont branchés sur ses ports 1 à 4. Sa table d\'adresses MAC est vide.' },
          { dit: 'A envoie une trame à C. Elle entre dans le switch par le port 1.',
            draw: async (s, c) => { const g = token(s, 'A→C'); await move(c, g, up('A'), 800); g.remove(); } },
          { dit: 'Le switch lit l\'adresse de l\'expéditeur, et note : A est derrière le port 1.',
            draw: async (s, c) => { const g = svg(s, 'g', {}); row(g, 0, 'MAC A', 1); await fade(c, g, 500); } },
          { dit: 'Il ne sait pas encore où se trouve C. Alors il envoie la trame sur tous les autres ports. C\'est l\'inondation.',
            draw: async (s, c) => { const gs = ['B', 'C', 'D'].map(k => { const g = token(s, 'A→C'); return [g, k]; });
              await Promise.all(gs.map(([g, k]) => move(c, g, down(k), 800))); gs.forEach(([g]) => g.remove());
              const t = txt(s, 220, 245, 'B et D jettent la trame : elle n\'est pas pour eux.', { cls: 's-txt-m' }); await fade(c, t); } },
          { dit: 'C la garde, et répond à A. La réponse entre par le port 3.',
            draw: async (s, c) => { const g = token(s, 'C→A'); await move(c, g, up('C'), 800); g.remove(); } },
          { dit: 'Le switch apprend : C est derrière le port 3. Et comme il sait déjà où est A, il envoie la réponse seulement sur le port 1.',
            draw: async (s, c) => { const r = svg(s, 'g', {}); row(r, 1, 'MAC C', 3); await fade(c, r, 500);
              const g = token(s, 'C→A'); await move(c, g, down('A'), 800); g.remove(); } },
          { dit: 'Désormais, entre A et C, les trames ne vont plus que là où il faut. B et D ne sont plus dérangés, et il n\'y a plus de collisions.' }
        ]
      });
    }
  });

  /* ======================= Chapitre 3 ======================= */
  define('chez-moi', {
    titre: 'Le destinataire est-il dans ma rue ?',
    init(body) {
      const row = el('div', { class: 'a-row' });
      const me = el('input', { class: 'a-input', value: '192.168.1.25', 'aria-label': 'Mon adresse IP', style: 'width:9.5em' });
      const m = el('select', { class: 'a-input', 'aria-label': 'Masque' });
      [8, 16, 24, 25, 26, 27, 28].forEach(n => m.appendChild(el('option', { value: n }, '/' + n)));
      m.value = 24;
      const dst = el('input', { class: 'a-input', value: '192.168.2.10', 'aria-label': 'Adresse du destinataire', style: 'width:9.5em' });
      row.append(el('label', {}, 'Moi :'), me, m, el('label', {}, 'Destinataire :'), dst);
      body.appendChild(row);
      const out = el('div', { class: 'a-out' }); body.appendChild(out);
      function draw() {
        const a = ip.parse(me.value), b = ip.parse(dst.value), n = +m.value;
        if (a == null || b == null) { out.innerHTML = '<span class="a-bad">Écris des adresses du type 192.168.1.25 (4 nombres de 0 à 255).</span>'; return; }
        const mk = ip.mask(n), na = (a & mk) >>> 0, nb = (b & mk) >>> 0;
        const hl = v => { const bin = ip.bin(v); let k = 0; return bin.split('').map(ch => ch === '.' ? '.' : (k++ < n ? `<b>${ch}</b>` : `<span style="opacity:.45">${ch}</span>`)).join(''); };
        const same = na === nb;
        out.innerHTML = `<p>Masque /${n} = <code>${ip.str(mk)}</code> : les <b>${n}</b> premiers bits (en gras) forment la partie réseau.</p>
          <p><code>${hl(a)}</code> moi → réseau <b>${ip.str(na)}</b><br><code>${hl(b)}</code> lui → réseau <b>${ip.str(nb)}</b></p>
          <p>${same ? '<span class="a-ok">Même réseau : je lui envoie directement, par le switch (après un ARP pour trouver sa MAC).</span>'
            : '<span class="a-bad">Réseaux différents : il est ailleurs.</span> J\'envoie le paquet à ma <b>passerelle</b> (le routeur), qui saura sortir de ma rue.'}</p>`;
      }
      [me, dst].forEach(e => e.addEventListener('input', draw)); m.addEventListener('change', draw); draw();
    }
  });

  define('film-routeur', {
    titre: 'Passer d\'un réseau à l\'autre par le routeur', tag: PAS,
    init(body, ctx) {
      const Y = 110, PC = 60, SW = 175, R = 320, SRV = 570;
      function label(s, ipS, ipD, macS, macD, changed) {
        const g = svg(s, 'g', { 'data-lab': 1 });
        svg(g, 'rect', { x: 150, y: 190, width: 340, height: 74, rx: 8, class: 's-node' });
        txt(g, 160, 210, 'Paquet IP :', { anchor: 'start', bold: true });
        txt(g, 250, 210, `de ${ipS} vers ${ipD}`, { anchor: 'start', cls: 's-mono' });
        txt(g, 160, 238, 'Trame :', { anchor: 'start', bold: true });
        const t = txt(g, 250, 238, `de MAC ${macS} vers MAC ${macD}`, { anchor: 'start', cls: 's-mono' });
        if (changed) t.setAttribute('style', 'fill:var(--signal)');
        txt(g, 320, 256, changed ? 'IP identiques, MAC changées' : '', { cls: 's-txt-m' });
        return g;
      }
      const clearLab = s => s.querySelectorAll('[data-lab]').forEach(e => e.remove());
      film(body, ctx, { voix: false,
        w: 640, h: 280,
        base(s) {
          svg(s, 'rect', { x: 10, y: 30, width: 290, height: 140, rx: 10, class: 's-line', fill: 'none', 'stroke-dasharray': '5 4' });
          svg(s, 'rect', { x: 340, y: 30, width: 290, height: 140, rx: 10, class: 's-line', fill: 'none', 'stroke-dasharray': '5 4' });
          txt(s, 120, 50, 'Rue 192.168.1.0/24', { cls: 's-txt-m' }); txt(s, 520, 50, 'Rue 10.0.0.0/24', { cls: 's-txt-m' });
          line(s, PC + 35, Y, SW - 30, Y); line(s, SW + 30, Y, R - 32, Y); line(s, R + 32, Y, SRV - 40, Y);
          box(s, PC - 45, Y - 30, 90, 60, 'Ton PC\n192.168.1.25');
          box(s, SW - 30, Y - 15, 60, 30, 'switch', { acc: true });
          box(s, R - 32, Y - 30, 64, 60, 'Routeur', { acc: true });
          txt(s, R - 40, Y + 46, '.1', { cls: 's-mono', anchor: 'end' }); txt(s, R + 40, Y + 46, '10.0.0.1', { cls: 's-mono', anchor: 'start' });
          box(s, SRV - 40, Y - 30, 100, 60, 'Serveur\n10.0.0.80');
        },
        scenes: [
          { dit: 'Ton PC, 192.168.1.25, veut envoyer un message au serveur 10.0.0.80.' },
          { dit: 'Il regarde avec son masque : 10.0.0 n\'est pas sa rue. Le serveur est ailleurs. Il doit passer par sa passerelle : le routeur, 192.168.1.1.',
            draw: async (s, c) => { const t = txt(s, PC + 10, Y - 44, 'pas ma rue → passerelle', { cls: 's-txt-m' }); await fade(c, t); } },
          { dit: 'Il prépare un paquet, de 192.168.1.25 vers 10.0.0.80. Puis il le glisse dans une trame adressée à la MAC du routeur, trouvée par ARP.',
            draw: async (s, c) => { clearLab(s); const g = label(s, '192.168.1.25', '10.0.0.80', 'PC', 'Routeur'); await fade(c, g); } },
          { dit: 'La trame traverse le switch et arrive au routeur.',
            draw: async (s, c) => { const g = token(s, 'paquet'); await move(c, g, [[PC + 40, Y - 20], [SW, Y - 24], [R - 36, Y - 40]], 700); g.remove(); } },
          { dit: 'Le routeur ouvre la trame et lit l\'adresse IP de destination. Sa table de routage lui dit : le réseau 10.0.0.0 est sur mon autre port.',
            draw: async (s, c) => { const t = txt(s, R, Y - 44, '10.0.0.80 → port de droite', { cls: 's-txt-m' }); await fade(c, t); } },
          { dit: 'Il met le même paquet dans une nouvelle trame, avec de nouvelles adresses MAC : la sienne, et celle du serveur.',
            draw: async (s, c) => { clearLab(s); const g = label(s, '192.168.1.25', '10.0.0.80', 'Routeur', 'Serveur', true); await fade(c, g);
              const p = token(s, 'paquet'); await move(c, p, [[R + 36, Y - 40], [SRV - 44, Y - 40]], 900); p.remove(); } },
          { dit: 'Le serveur reçoit le paquet. Retiens bien : les adresses IP n\'ont pas changé du début à la fin. Les adresses MAC, elles, changent à chaque rue traversée.' }
        ]
      });
    }
  });

  define('arp', {
    titre: 'ARP : « Qui a l\'adresse 192.168.1.1 ? »',
    init(body, ctx) {
      const row = el('div', { class: 'a-row' }); const go = el('button', { class: 'a-btn', type: 'button' }, 'Lancer l\'ARP');
      row.appendChild(go); body.appendChild(row);
      const seq = sequence(body, ctx, ['Ton PC .25', 'Imprimante .30', 'Routeur .1']);
      const out = el('p', { class: 'a-out' }); body.appendChild(out);
      go.addEventListener('click', async () => {
        ctx.reset(); seq.clear(); go.disabled = true; out.textContent = '';
        await seq.play([
          { from: 0, to: 1, label: 'Qui a 192.168.1.1 ?', sub: 'broadcast FF:FF:FF:FF:FF:FF', bcast: true },
          { from: 0, to: 2, label: 'Qui a 192.168.1.1 ?', sub: 'tout le monde l\'entend', bcast: true },
          { from: 1, to: 0, label: '(pas moi : je me tais)', lost: true },
          { from: 2, to: 0, label: 'C\'est moi : 00:1E:58:AA:01:02', sub: 'réponse directe' }
        ], 300);
        out.innerHTML = 'Ton PC note dans sa table ARP : <code>192.168.1.1 → 00:1E:58:AA:01:02</code>. Il peut maintenant adresser ses trames au routeur. Tape <code>arp -a</code> pour voir la tienne.';
        go.disabled = false;
      });
    }
  });

  define('table-routage', {
    titre: 'Le routeur choisit la ligne la plus précise',
    init(body) {
      const routes = [['192.168.1.0', 24, 'directement (port maison)'], ['10.20.0.0', 16, 'routeur voisin 172.16.0.2'], ['10.20.5.0', 24, 'routeur du site de Lyon'], ['0.0.0.0', 0, 'routeur de l\'opérateur (route par défaut)']];
      const row = el('div', { class: 'a-row' });
      const inp = el('input', { class: 'a-input', value: '10.20.5.9', 'aria-label': 'Adresse de destination', style: 'width:10em' });
      row.append(el('label', {}, 'Destination du paquet :'), inp);
      ['192.168.1.40', '10.20.7.1', '10.20.5.9', '8.8.8.8'].forEach(v => { const b = el('button', { class: 'a-btn ghost', type: 'button' }, v); b.addEventListener('click', () => { inp.value = v; draw(); }); row.appendChild(b); });
      body.appendChild(row);
      const wrap = el('div', {}); body.appendChild(wrap);
      const out = el('p', { class: 'a-out' }); body.appendChild(out);
      function draw() {
        const d = ip.parse(inp.value);
        if (d == null) { out.innerHTML = '<span class="a-bad">Adresse invalide.</span>'; return; }
        let best = -1;
        const hits = routes.map(([n, m], i) => { const ok = ((d & ip.mask(m)) >>> 0) === ip.parse(n); if (ok && (best < 0 || m > routes[best][1])) best = i; return ok; });
        wrap.innerHTML = `<table class="a-table"><tr><th>Réseau</th><th>Passer par</th><th>Correspond ?</th></tr>${routes.map(([n, m, v], i) =>
          `<tr class="${i === best ? 'win' : hits[i] ? 'hit' : 'miss'}"><td><code>${n}/${m}</code></td><td>${v}</td><td>${hits[i] ? (i === best ? 'oui, la plus précise ✓' : 'oui') : 'non'}</td></tr>`).join('')}</table>`;
        out.innerHTML = `Le paquet pour <code>${ip.str(d)}</code> part vers : <b>${routes[best][2]}</b>.`;
      }
      inp.addEventListener('input', draw); draw();
    }
  });

  define('nat', {
    titre: 'La box traduit les adresses privées (NAT)',
    init(body, ctx) {
      const row = el('div', { class: 'a-row' }); const go = el('button', { class: 'a-btn', type: 'button' }, 'Ton PC ouvre un site');
      const go2 = el('button', { class: 'a-btn ghost', type: 'button' }, 'Le téléphone aussi');
      row.append(go, go2); body.appendChild(row);
      const W = 640, H = 220, s = stage(body, W, H);
      const tbl = el('div', {}); body.appendChild(tbl);
      let entries = [];
      function draw() {
        s.innerHTML = '';
        svg(s, 'rect', { x: 10, y: 20, width: 250, height: 180, rx: 10, class: 's-line', fill: 'none', 'stroke-dasharray': '5 4' });
        txt(s, 135, 40, 'Maison (adresses privées)', { cls: 's-txt-m' });
        box(s, 30, 60, 110, 44, 'PC\n192.168.1.25'); box(s, 30, 130, 110, 44, 'Téléphone\n192.168.1.31');
        line(s, 140, 82, 300, 110); line(s, 140, 152, 300, 110);
        box(s, 300, 85, 90, 50, 'Box\n81.53.10.7', { acc: true });
        line(s, 390, 110, 510, 110);
        box(s, 510, 85, 115, 50, 'Site web\n93.184.216.34');
        tbl.innerHTML = `<table class="a-table"><tr><th>Carnet de la box : de l'intérieur…</th><th>…vers l'extérieur</th></tr>${entries.length ? entries.map(e => `<tr class="hit"><td><code>${e[0]}</code></td><td><code>${e[1]}</code></td></tr>`).join('') : '<tr><td colspan="2">vide</td></tr>'}</table>`;
      }
      async function send(from, src, pub) {
        ctx.reset(); draw(); go.disabled = go2.disabled = true;
        const p = token(s, 'de ' + src);
        await move(ctx, p, [[from[0], from[1]], [345, 70]], 800); p.remove();
        if (!entries.some(e => e[0] === src)) entries.push([src, pub]);
        draw();
        const q = token(s, 'de ' + pub);
        await move(ctx, q, [[345, 70], [565, 70]], 900);
        await ctx.wait(300); q.remove();
        const r = token(s, 'pour ' + pub);
        await move(ctx, r, [[565, 150], [345, 150]], 900); r.remove();
        const r2 = token(s, 'pour ' + src);
        await move(ctx, r2, [[345, 150], [from[0] - 40, from[1] + 22]], 800);
        await ctx.wait(500); r2.remove();
        go.disabled = go2.disabled = false;
      }
      go.addEventListener('click', () => send([150, 60], '192.168.1.25:51000', '81.53.10.7:51000'));
      go2.addEventListener('click', () => send([150, 130], '192.168.1.31:51000', '81.53.10.7:51001'));
      draw();
      const n = el('p', { class: 'a-note' }, 'Le site ne voit que l\'adresse publique de la box. Quand deux appareils utilisent le même port, la box change aussi le numéro de port pour les distinguer dans son carnet.');
      body.appendChild(n);
    }
  });

  /* ======================= Chapitre 4 ======================= */
  define('ports', {
    titre: 'Le port désigne le bon programme',
    init(body, ctx) {
      const progs = [[443, 'Navigateur web\n(HTTPS)'], [25, 'Serveur de\ncourriel (SMTP)'], [53, 'Serveur DNS'], [22, 'SSH\n(administration)']];
      const row = el('div', { class: 'a-row' });
      row.appendChild(el('span', {}, 'Envoyer un message au port :'));
      const W = 640, H = 240;
      progs.concat([[8080, '']]).forEach(([p]) => { const b = el('button', { class: 'a-btn ghost', type: 'button' }, String(p)); b.addEventListener('click', () => send(p)); row.appendChild(b); });
      body.appendChild(row);
      const s = stage(body, W, H);
      const out = el('p', { class: 'a-out' }); body.appendChild(out);
      const PX = i => 250 + i * 98;
      function draw() {
        s.innerHTML = '';
        svg(s, 'rect', { x: 200, y: 20, width: 425, height: 205, rx: 12, class: 's-line', fill: 'none', 'stroke-dasharray': '5 4' });
        txt(s, 412, 40, 'Serveur 10.0.40.20 (une seule adresse IP)', { cls: 's-txt-m' });
        progs.forEach(([p, n], i) => { box(s, PX(i) - 44, 120, 88, 56, n); txt(s, PX(i), 106, 'port ' + p, { cls: 's-mono', bold: true }); line(s, PX(i), 176, PX(i), 200, 's-line', 1); });
        line(s, 205, 200, 620, 200, 's-line', 1);
        box(s, 20, 180, 110, 40, 'Ton PC', {}); line(s, 130, 200, 205, 200);
      }
      async function send(p) {
        ctx.reset(); draw();
        const i = progs.findIndex(x => x[0] === p);
        const g = token(s, '→ :' + p);
        if (i < 0) {
          await move(ctx, g, [[130, 190], [400, 190]], 800); g.remove();
          const x = token(s, 'refusé', { bad: true }); await move(ctx, x, [[400, 190], [130, 190]], 700);
          out.innerHTML = '<span class="a-bad">Aucun programme n\'écoute sur le port 8080.</span> Le serveur répond « connexion refusée ». En dépannage, c\'est le signe que le service est arrêté ou sur un autre port.';
          return;
        }
        await move(ctx, g, [[130, 190], [PX(i), 190], [PX(i), 180]], 600);
        out.innerHTML = `<span class="a-ok">Livré au programme du port ${p}.</span> Même adresse IP pour tous : c'est le numéro de port qui fait le tri.`;
      }
      draw();
    }
  });

  // vidéo en forme de diagramme de séquence : chaque scène ajoute une flèche
  function seqFilm(body, ctx, lanes, items, titleNote) {
    const W = 640, top = 70, step = 44;
    const xs = lanes.map((_, i) => 80 + i * (W - 160) / (lanes.length - 1));
    const H = top + items.filter(x => x.from != null).length * step + 30;
    let row;
    function arrow(s, c, it, r) {
      const y = top + r * step;
      const x1 = xs[it.from], x2 = xs[it.to], endX = it.lost ? x1 + (x2 - x1) * 0.55 : x2;
      const l = svg(s, 'line', { x1, y1: y, x2: x1, y2: y, class: it.lost ? 's-bad-stroke' : (x2 > x1 ? 's-accent' : 's-sig-stroke'), 'stroke-width': 2.2 });
      const t = txt(s, (x1 + x2) / 2, y - 6, it.label, { bold: true, opacity: 0 });
      return c.tween(800, k => { l.setAttribute('x2', x1 + (endX - x1) * k); t.setAttribute('opacity', k); }).then(() => {
        if (it.lost) { line(s, endX - 6, y - 6, endX + 6, y + 6, 's-bad-stroke', 2.5); line(s, endX - 6, y + 6, endX + 6, y - 6, 's-bad-stroke', 2.5); }
        else { const dir = x2 > x1 ? -1 : 1; svg(s, 'path', { d: `M${x2},${y} l${dir * 9},-5 l0,10 z`, class: x2 > x1 ? '' : 's-sig', style: x2 > x1 ? 'fill:var(--accent)' : null }); }
        if (it.note) txt(s, (x1 + x2) / 2, y + 15, it.note, { cls: 's-txt-m' });
      });
    }
    film(body, ctx, { voix: false,
      w: W, h: H,
      base(s) {
        row = 0;
        lanes.forEach((n, i) => { box(s, xs[i] - 62, 14, 124, 30, n, { acc: true }); line(s, xs[i], 44, xs[i], H - 8, 's-line', 1.5).setAttribute('stroke-dasharray', '4 4'); });
      },
      scenes: (() => { let r = 0; return items.map(it => {
        if (it.from == null) return { dit: it.dit };
        const myRow = r++;
        return { dit: it.dit, draw: (s, c) => arrow(s, c, it, myRow) };
      }); })()
    });
  }

  define('film-tcp', {
    titre: 'TCP : poignée de main, accusés de réception et renvoi', tag: PAS,
    init(body, ctx) {
      seqFilm(body, ctx, ['Ton navigateur', 'Serveur web'], [
        { dit: 'Ton navigateur veut récupérer une page sur le serveur web. Avec TCP, on vérifie d\'abord que l\'autre est prêt.' },
        { from: 0, to: 1, label: 'SYN', note: '« on peut parler ? »', dit: 'Premier temps : le navigateur envoie SYN. Ça veut dire : on peut parler ?' },
        { from: 1, to: 0, label: 'SYN-ACK', note: '« oui, et toi ? »', dit: 'Deuxième temps : le serveur répond SYN-ACK. Oui, et toi, tu m\'entends ?' },
        { from: 0, to: 1, label: 'ACK', note: 'connexion ouverte', dit: 'Troisième temps : le navigateur confirme avec ACK. La connexion est ouverte.' },
        { from: 1, to: 0, label: 'segment 1', dit: 'Le serveur découpe la page en segments numérotés. Il envoie le segment 1.' },
        { from: 0, to: 1, label: 'ACK 1', note: '« bien reçu le 1 »', dit: 'Le navigateur accuse réception : bien reçu le 1.' },
        { from: 1, to: 0, label: 'segment 2', lost: true, dit: 'Le segment 2 part… et se perd en route, dans un routeur trop chargé.' },
        { from: 1, to: 0, label: 'segment 3', dit: 'Le segment 3 arrive. Le navigateur le garde de côté, car il lui manque le 2.' },
        { from: 0, to: 1, label: 'ACK 1 (toujours)', note: '« il me manque le 2 »', dit: 'Il redit : j\'ai tout jusqu\'au 1. Le serveur comprend qu\'il manque le 2.' },
        { from: 1, to: 0, label: 'segment 2 (renvoyé)', dit: 'Le serveur renvoie le segment 2.' },
        { from: 0, to: 1, label: 'ACK 3', note: 'tout reçu, dans l\'ordre', dit: 'Le navigateur a maintenant 1, 2 et 3. Il les remet dans l\'ordre et confirme. Rien ne s\'est perdu : c\'est la force de TCP.' }
      ]);
    }
  });

  /* ======================= Chapitre 5 ======================= */
  define('dhcp', {
    titre: 'DHCP en quatre messages : D-O-R-A',
    init(body, ctx) {
      const row = el('div', { class: 'a-row' }); const go = el('button', { class: 'a-btn', type: 'button' }, 'Brancher le PC');
      row.appendChild(go); body.appendChild(row);
      const seq = sequence(body, ctx, ['Nouveau PC (sans adresse)', 'Serveur DHCP']);
      const out = el('p', { class: 'a-out' }); body.appendChild(out);
      go.addEventListener('click', async () => {
        ctx.reset(); seq.clear(); go.disabled = true; out.textContent = '';
        await seq.play([
          { from: 0, to: 1, label: 'Discover', sub: '« y a-t-il un serveur DHCP ? » (broadcast)', bcast: true },
          { from: 1, to: 0, label: 'Offer', sub: '« je te propose 192.168.1.42 »' },
          { from: 0, to: 1, label: 'Request', sub: '« je la prends » (broadcast)', bcast: true },
          { from: 1, to: 0, label: 'Ack', sub: 'IP .42, masque /24, passerelle .1, DNS .1, bail 24 h' }
        ], 400);
        out.innerHTML = '<span class="a-ok">Le PC est configuré.</span> Il connaît son adresse, son masque, sa passerelle et son serveur DNS, pour la durée du bail.';
        go.disabled = false;
      });
    }
  });

  define('dns', {
    titre: 'Le DNS cherche l\'adresse de www.wikipedia.org',
    init(body, ctx) {
      let cache = false;
      const row = el('div', { class: 'a-row' }); const go = el('button', { class: 'a-btn', type: 'button' }, 'Demander l\'adresse');
      row.appendChild(go); body.appendChild(row);
      const seq = sequence(body, ctx, ['Ton PC', 'Ton DNS', 'Racine', '.org', 'wikipedia.org'], { step: 40 });
      const out = el('p', { class: 'a-out' }); body.appendChild(out);
      go.addEventListener('click', async () => {
        ctx.reset(); seq.clear(); go.disabled = true; out.textContent = '';
        if (!cache) {
          await seq.play([
            { from: 0, to: 1, label: 'www.wikipedia.org ?' },
            { from: 1, to: 2, label: 'www.wikipedia.org ?' },
            { from: 2, to: 1, label: 'demande à .org' },
            { from: 1, to: 3, label: 'www.wikipedia.org ?' },
            { from: 3, to: 1, label: 'demande à wikipedia.org' },
            { from: 1, to: 4, label: 'www.wikipedia.org ?' },
            { from: 4, to: 1, label: '185.15.58.224' },
            { from: 1, to: 0, label: '185.15.58.224', note: 'mis en cache' }
          ], 200);
          cache = true;
          out.innerHTML = 'Ton serveur DNS a fait le tour des étages pour toi, puis il a gardé la réponse. Clique à nouveau pour voir la différence.';
          go.textContent = 'Redemander (réponse en cache)';
        } else {
          await seq.play([{ from: 0, to: 1, label: 'www.wikipedia.org ?' }, { from: 1, to: 0, label: '185.15.58.224', note: 'depuis le cache' }], 200);
          out.innerHTML = '<span class="a-ok">Réponse immédiate</span>, sortie du cache : plus besoin de faire le tour. (Adresse donnée pour l\'exemple.)';
          cache = false; go.textContent = 'Demander l\'adresse';
        }
        go.disabled = false;
      });
    }
  });

  define('film-web', {
    titre: 'Tout le cours en une seconde : tu tapes une adresse web', tag: PAS,
    init(body, ctx) {
      seqFilm(body, ctx, ['Ton PC', 'Serveur DNS', 'Serveur web'], [
        { dit: 'Tu tapes www.exemple.fr et tu appuies sur Entrée. Ton PC a déjà reçu, par DHCP, son adresse, son masque, sa passerelle et son serveur DNS.' },
        { from: 0, to: 1, label: 'www.exemple.fr ?', note: 'UDP 53', dit: 'Le navigateur ne connaît que le nom. Il demande au serveur DNS l\'adresse IP qui correspond.' },
        { from: 1, to: 0, label: '93.184.215.14', dit: 'Le DNS répond avec l\'adresse IP du serveur web.' },
        { dit: 'Cette adresse n\'est pas dans la rue du PC : le paquet ira à la passerelle, dont la MAC est trouvée par ARP. Puis la box fera la traduction d\'adresse, et les routeurs d\'Internet feront le reste.' },
        { from: 0, to: 2, label: 'SYN', note: 'TCP 443', dit: 'Le navigateur ouvre une connexion TCP vers le port 443 : SYN.' },
        { from: 2, to: 0, label: 'SYN-ACK', dit: 'Le serveur répond SYN-ACK.' },
        { from: 0, to: 2, label: 'ACK', dit: 'Et le navigateur confirme : ACK. La poignée de main est faite.' },
        { from: 0, to: 2, label: 'Bonjour TLS', note: 'chiffrement', dit: 'Le navigateur et le serveur mettent en place le chiffrement, et le serveur prouve son identité avec son certificat : c\'est le S de HTTPS.' },
        { from: 0, to: 2, label: 'GET /', note: 'requête HTTP', dit: 'Le navigateur envoie sa requête : donne-moi la page d\'accueil.' },
        { from: 2, to: 0, label: '200 OK + la page', dit: 'Le serveur répond 200, c\'est bon, avec le contenu de la page.' },
        { dit: 'Chaque morceau a voyagé en bits, en signal, par le switch, la box et les routeurs. Ton navigateur affiche la page. Tout cela a pris moins d\'une demi-seconde.' }
      ]);
    }
  });

  /* ======================= Chapitre 6 ======================= */
  define('film-chiffrement', {
    titre: 'Le chiffrement : l\'intrus ne voit que du charabia', tag: PAS,
    init(body, ctx) {
      const Y = 120, A = 70, B = 570, I = 320;
      film(body, ctx, { voix: false,
        w: 640, h: 270,
        base(s) {
          line(s, A + 45, Y, B - 45, Y);
          box(s, A - 45, Y - 28, 90, 56, 'Ton PC');
          box(s, B - 45, Y - 28, 90, 56, 'Banque');
          box(s, I - 40, 195, 80, 40, 'Intrus', {});
          svg(s, 'line', { x1: I, y1: 195, x2: I, y2: Y + 4, class: 's-bad-stroke', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
        },
        scenes: [
          { dit: 'Ton PC envoie ton mot de passe à ta banque. Sur le chemin, un intrus écoute, par exemple sur un Wi-Fi public.' },
          { dit: 'Sans chiffrement, l\'intrus lit tout, en clair.',
            draw: async (s, c) => { const g = token(s, 'motdepasse123'); await move(c, g, [[A + 40, Y - 22], [I, Y - 22]], 800);
              const t = txt(s, I + 50, 214, 'je lis : motdepasse123', { anchor: 'start', cls: 's-txt' }); t.setAttribute('style', 'fill:var(--bad)'); await fade(c, t);
              await move(c, g, [[I, Y - 22], [B - 40, Y - 22]], 700); g.remove(); await c.wait(500); t.remove(); } },
          { dit: 'Avec HTTPS, la banque envoie d\'abord son cadenas ouvert, sa clé publique, avec un certificat qui prouve que c\'est bien elle.',
            draw: async (s, c) => { const g = token(s, '🔓 cadenas + certificat'); await move(c, g, [[B - 40, Y + 22], [A + 40, Y + 22]], 1100); g.remove();
              const t = txt(s, A, Y + 50, 'certificat vérifié ✓', { cls: 's-txt-m' }); await fade(c, t); } },
          { dit: 'Ton PC fabrique une clé secrète toute neuve, l\'enferme avec ce cadenas, et l\'envoie. Seule la banque, qui a la clé privée, peut ouvrir.',
            draw: async (s, c) => { const g = token(s, '🔒 clé secrète'); await move(c, g, [[A + 40, Y - 22], [B - 40, Y - 22]], 1100); g.remove();
              const t1 = txt(s, A, Y - 40, '🔑 clé partagée', { cls: 's-txt-m' }), t2 = txt(s, B, Y - 40, '🔑 clé partagée', { cls: 's-txt-m' }); await Promise.all([fade(c, t1), fade(c, t2)]); } },
          { dit: 'Maintenant, tout ce qui passe est brouillé avec cette clé partagée. L\'intrus ne voit que du charabia.',
            draw: async (s, c) => { const g = token(s, 'x9#Qv!2kL@p'); await move(c, g, [[A + 40, Y - 2], [I, Y - 2]], 800);
              const t = txt(s, I + 50, 214, 'je lis : x9#Qv!2kL@p ???', { anchor: 'start', cls: 's-txt-m' }); await fade(c, t);
              await move(c, g, [[I, Y - 2], [B - 40, Y - 2]], 700); g.remove();
              const r = txt(s, B, Y + 50, 'déchiffré : motdepasse123', { cls: 's-txt-m' }); await fade(c, r); } },
          { dit: 'Retiens : le cadenas et le certificat servent à s\'échanger la clé en secret, et à être sûr de parler au bon serveur. Ensuite, la clé partagée chiffre toute la conversation.' }
        ]
      });
    }
  });

  define('pare-feu', {
    titre: 'Le pare-feu lit ses règles de haut en bas',
    init(body) {
      const rules = [
        { src: 'Internet', dst: 'Serveur web', port: 'TCP 443', act: 'Autoriser' },
        { src: 'Interne', dst: 'Internet', port: 'TCP 80, 443', act: 'Autoriser' },
        { src: 'Interne', dst: 'Internet', port: 'UDP 53', act: 'Autoriser' },
        { src: 'Tout', dst: 'Tout', port: 'Tout', act: 'Bloquer' }
      ];
      const tests = [
        ['Un internaute ouvre le site (Internet → serveur web, TCP 443)', 'Internet', 'Serveur web', 'TCP 443'],
        ['Un pirate tente le bureau à distance (Internet → serveur web, TCP 3389)', 'Internet', 'Serveur web', 'TCP 3389'],
        ['Un salarié va sur un site (Interne → Internet, TCP 443)', 'Interne', 'Internet', 'TCP 443'],
        ['Un salarié fait une requête DNS (Interne → Internet, UDP 53)', 'Interne', 'Internet', 'UDP 53'],
        ['Un PC infecté contacte un serveur pirate (Interne → Internet, TCP 6667)', 'Interne', 'Internet', 'TCP 6667']
      ];
      const row = el('div', { class: 'a-row' });
      const sel = el('select', { class: 'a-input', 'aria-label': 'Paquet à tester', style: 'max-width:100%' });
      tests.forEach((t, i) => sel.appendChild(el('option', { value: i }, t[0])));
      row.appendChild(sel); body.appendChild(row);
      const wrap = el('div', {}); body.appendChild(wrap);
      const out = el('p', { class: 'a-out' }); body.appendChild(out);
      const match = (r, t) => (r.src === 'Tout' || r.src === t[1]) && (r.dst === 'Tout' || r.dst === t[2]) &&
        (r.port === 'Tout' || r.port === t[3] || (r.port === 'TCP 80, 443' && (t[3] === 'TCP 80' || t[3] === 'TCP 443')));
      function draw() {
        const t = tests[sel.value];
        const k = rules.findIndex(r => match(r, t));
        wrap.innerHTML = `<table class="a-table"><tr><th>N°</th><th>Source</th><th>Destination</th><th>Port</th><th>Action</th></tr>${rules.map((r, i) =>
          `<tr class="${i === k ? 'win' : i < k ? 'miss' : ''}"><td>${i + 1}</td><td>${r.src}</td><td>${r.dst}</td><td>${r.port}</td><td>${r.act}</td></tr>`).join('')}</table>`;
        const ok = rules[k].act === 'Autoriser';
        out.innerHTML = `Règles 1 à ${k} lues, la règle <b>${k + 1}</b> correspond → ${ok ? '<span class="a-ok">paquet autorisé</span>' : '<span class="a-bad">paquet bloqué</span>'}.${!ok && k === rules.length - 1 ? ' C\'est la règle finale « tout ce qui n\'est pas autorisé est interdit » qui a joué.' : ''}`;
      }
      sel.addEventListener('change', draw); draw();
    }
  });

  /* ======================= Chapitre 7 ======================= */
  define('sous-reseaux', {
    titre: 'Calculateur de sous-réseau',
    init(body) {
      const row = el('div', { class: 'a-row' });
      const inp = el('input', { class: 'a-input', value: '192.168.10.70', 'aria-label': 'Adresse IP', style: 'width:10em' });
      const m = el('select', { class: 'a-input', 'aria-label': 'Masque' });
      for (let n = 16; n <= 30; n++) m.appendChild(el('option', { value: n }, '/' + n));
      m.value = 26;
      row.append(el('label', {}, 'Adresse :'), inp, m); body.appendChild(row);
      const out = el('div', {}); body.appendChild(out);
      function draw() {
        const a = ip.parse(inp.value), n = +m.value;
        if (a == null) { out.innerHTML = '<p class="a-bad">Adresse invalide.</p>'; return; }
        const hostBits = 32 - n, size = 2 ** hostBits, mk = ip.mask(n), net = (a & mk) >>> 0, bc = (net + size - 1) >>> 0;
        out.innerHTML = `<p class="a-note">Étape 1 : 32 − ${n} = <b>${hostBits}</b> bits pour les machines. Étape 2 : 2<sup>${hostBits}</sup> = <b>${size.toLocaleString('fr-FR')}</b> adresses. Étape 3 : ${size.toLocaleString('fr-FR')} − 2 = <b>${(size - 2).toLocaleString('fr-FR')}</b> machines.</p>
        <table class="a-table">
          <tr><th>Masque</th><td><code>/${n}</code> = <code>${ip.str(mk)}</code></td></tr>
          <tr><th>Adresse du réseau</th><td><code>${ip.str(net)}</code></td></tr>
          <tr><th>Première machine</th><td><code>${ip.str(net + 1)}</code> (souvent la passerelle)</td></tr>
          <tr><th>Dernière machine</th><td><code>${ip.str(bc - 1)}</code></td></tr>
          <tr><th>Broadcast</th><td><code>${ip.str(bc)}</code></td></tr>
          <tr><th>Bloc suivant</th><td><code>${ip.str((bc + 1) >>> 0)}/${n}</code></td></tr>
        </table>`;
      }
      inp.addEventListener('input', draw); m.addEventListener('change', draw); draw();
    }
  });

  /* ======================= Chapitre 10 ======================= */
  define('diagnostic', {
    titre: 'Arbre de diagnostic : « Je n\'ai pas Internet »',
    init(body) {
      const T = {
        start: { q: 'Combien de personnes sont touchées ?', a: [['Seulement cet utilisateur', 'lien'], ['Plusieurs personnes, ou tout un étage', 'general']] },
        general: { fin: true, t: 'Panne commune : ne regarde pas les PC un par un. Va au point commun : le switch de l\'étage (allumé ? voyants ? lien vers le cœur ?), puis le pare-feu et le lien Internet (voyants de la box, page de l\'opérateur). Demande ce qui a changé juste avant. Préviens ton responsable : priorité haute.' },
        lien: { q: 'Test 1 : le voyant de la carte réseau est-il allumé (ou le Wi-Fi connecté au bon réseau) ?', a: [['Oui', 'ip'], ['Non', 'phys']] },
        phys: { fin: true, t: 'Couche 1-2. Vérifie le cordon (change-le), la prise murale, le brassage dans la baie, l\'état du port du switch (show interfaces status : désactivé ? err-disabled ?). En Wi-Fi : mode avion, Wi-Fi désactivé, mauvais SSID, mot de passe changé.' },
        ip: { q: 'Test 2 : ipconfig. Quelle adresse a le poste ?', a: [['Une adresse normale de la bonne plage', 'gw'], ['169.254.x.x', 'apipa'], ['Une adresse d\'une autre plage', 'vlan']] },
        apipa: { fin: true, t: 'Le DHCP n\'a pas répondu (chapitre 10.4). Les voisins ont-ils une adresse ? Si non : serveur DHCP, switch ou relais DHCP. Si oui : câble, port dans le mauvais VLAN, ou plage DHCP pleine. Après réparation : ipconfig /release puis /renew.' },
        vlan: { fin: true, t: 'Le poste est dans le mauvais réseau : son port de switch est dans le mauvais VLAN, ou il a une adresse fixe saisie à la main. Corrige le VLAN du port (chapitre 9.5) ou remets la carte en DHCP.' },
        gw: { q: 'Test 3 : ping vers la passerelle (ligne « Passerelle par défaut » d\'ipconfig). Réponse ?', a: [['Oui', 'inet'], ['Non', 'nogw']] },
        nogw: { fin: true, t: 'Le réseau local ne mène pas à la passerelle : mauvais VLAN, problème de switch, ou passerelle en panne. Vérifie si les voisins la joignent. Vérifie aussi un éventuel conflit d\'adresses (chapitre 10.8).' },
        inet: { q: 'Test 4 : ping 8.8.8.8 (une adresse d\'Internet). Réponse ?', a: [['Oui', 'dns'], ['Non', 'noinet']] },
        noinet: { fin: true, t: 'La sortie vers Internet est coupée après la passerelle. tracert 8.8.8.8 montre où ça s\'arrête : pare-feu, box, ou lien opérateur. Si d\'autres postes sortent bien, cherche une règle de pare-feu qui vise ce poste ou son réseau.' },
        dns: { q: 'Test 5 : nslookup google.fr. Réponse ?', a: [['Oui, une adresse', 'app'], ['Non (délai dépassé, serveur introuvable)', 'nodns']] },
        nodns: { fin: true, t: 'Panne DNS : Internet marche par adresse, mais pas par nom. Vérifie le serveur DNS du poste (ipconfig /all), s\'il répond, si le service DNS tourne, et que le port 53 n\'est pas bloqué. ipconfig /flushdns vide le cache du poste.' },
        app: { fin: true, t: 'Les couches 1 à 3 et le DNS fonctionnent : la panne est plus haut. Teste le service (Test-NetConnection site -Port 443), regarde le message d\'erreur du navigateur (certificat, proxy, 403, 500), essaie un autre navigateur, et vérifie si le site marche depuis un autre réseau (4G).' }
      };
      const path = el('ol', { class: 'a-note', style: 'margin:0 0 8px 1.2em' }); body.appendChild(path);
      const card = el('div', { class: 'a-panel' }); body.appendChild(card);
      const hist = [];
      function show(k) {
        const n = T[k];
        path.innerHTML = hist.map(h => `<li>${h}</li>`).join('');
        if (n.fin) {
          card.innerHTML = `<h4>Où chercher</h4><p>${n.t}</p>`;
        } else {
          card.innerHTML = `<h4>${n.q}</h4>`;
          const r = el('div', { class: 'a-row' });
          n.a.forEach(([lab, nx]) => { const b = el('button', { class: 'a-btn', type: 'button' }, lab); b.addEventListener('click', () => { hist.push(`${n.q} → <b>${lab}</b>`); show(nx); }); r.appendChild(b); });
          card.appendChild(r);
        }
        if (hist.length) {
          const again = el('button', { class: 'a-btn ghost', type: 'button' }, 'Recommencer');
          again.addEventListener('click', () => { hist.length = 0; show('start'); });
          card.appendChild(again);
        }
      }
      show('start');
    }
  });
})();
