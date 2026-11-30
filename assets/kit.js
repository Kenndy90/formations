/* L'Établi — boîte à outils des animations, commune à toutes les formations.
   Une formation déclare ses animations avec Kit.define('nom', { titre, init(body, ctx) }).
   Dans le texte, une animation se place avec <figure class="anim" data-anim="nom"></figure>. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const defs = {};
  let live = [];

  function el(tag, attrs, html) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === 'on') for (const ev in attrs.on) e.addEventListener(ev, attrs.on[ev]);
      else if (k === 'class') e.className = attrs[k];
      else if (attrs[k] !== undefined && attrs[k] !== null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    }
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function svg(parent, tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function stage(body, w, h) {
    const wrap = el('div', { class: 'a-stage' });
    const s = svg(wrap, 'svg', { viewBox: `0 0 ${w} ${h}`, role: 'img' });
    body.appendChild(wrap);
    return s;
  }
  // bouton à bascule exclusif : seg(['TCP','UDP'], 'TCP', v => …)
  function seg(options, value, onChange) {
    const box = el('div', { class: 'a-seg', role: 'group' });
    options.forEach(o => {
      const val = typeof o === 'string' ? o : o.v, lab = typeof o === 'string' ? o : o.l;
      const b = el('button', { type: 'button', 'aria-pressed': String(val === value) }, lab);
      b.addEventListener('click', () => {
        box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true'); onChange(val);
      });
      box.appendChild(b);
    });
    return box;
  }

  /* contexte d'une animation : minuteries annulées quand on quitte la page */
  function makeCtx() {
    let gen = 0; const timers = new Set(); const stops = [];
    const ctx = {
      get reduce() { return reduce(); },
      // annule tout ce qui est en cours (pour « Recommencer »)
      reset() { gen++; timers.forEach(t => { clearTimeout(t); cancelAnimationFrame(t); }); timers.clear(); },
      wait(ms) { const g = gen; return new Promise(ok => { const t = setTimeout(() => { timers.delete(t); if (g === gen) ok(); }, reduce() ? Math.min(ms, 60) : ms); timers.add(t); }); },
      // tween(ms, f) appelle f(t) avec t de 0 à 1 ; se résout à la fin, jamais si on a fait reset()
      tween(ms, f) {
        const g = gen;
        if (reduce()) { f(1); return Promise.resolve(); }
        return new Promise(ok => {
          const t0 = performance.now();
          const step = now => {
            if (g !== gen) return;
            const t = Math.min(1, (now - t0) / ms);
            f(t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
            if (t < 1) { const id = requestAnimationFrame(step); timers.add(id); } else ok();
          };
          const id = requestAnimationFrame(step); timers.add(id);
        });
      },
      every(ms, f) { const id = setInterval(f, ms); stops.push(() => clearInterval(id)); return () => clearInterval(id); },
      onStop(f) { stops.push(f); },
      stop() { ctx.reset(); stops.forEach(f => { try { f(); } catch (e) {} }); }
    };
    return ctx;
  }

  function mountAll(root) {
    root.querySelectorAll('figure.anim[data-anim]').forEach(fig => {
      const d = defs[fig.dataset.anim];
      fig.innerHTML = '';
      const cap = el('figcaption', { class: 'a-cap' }, `<span class="tag">${d && d.tag ? d.tag : 'Animation'}</span><b>${d ? d.titre : fig.dataset.anim}</b>`);
      const body = el('div', { class: 'a-body' });
      fig.append(cap, body);
      if (!d) { body.innerHTML = '<p class="a-note">Cette animation n\'a pas pu se charger.</p>'; return; }
      const ctx = makeCtx(); live.push(ctx);
      try { d.init(body, ctx); } catch (e) { body.innerHTML = '<p class="a-note">Cette animation a rencontré une erreur : ' + e.message + '</p>'; console.error(e); }
    });
  }
  function stopAll() { live.forEach(c => c.stop()); live = []; }

  /* ---------- diagramme de séquence animé (TCP, DHCP, DNS…) ----------
     lanes : ['Client', 'Serveur'] ; messages : { from, to, label, sub, lost, bcast, back, note } */
  function sequence(body, ctx, lanes, opts) {
    opts = opts || {};
    const W = 640, top = 58, step = opts.step || 46;
    const wrap = el('div', { class: 'a-stage' });
    const s = svg(wrap, 'svg', { viewBox: `0 0 ${W} 120`, role: 'img' });
    body.appendChild(wrap);
    const margin = 70, xs = lanes.map((_, i) => lanes.length === 1 ? W / 2 : margin + i * (W - 2 * margin) / (lanes.length - 1));
    let rows = 0, lifeLines = [];
    function frame(n) {
      const h = top + Math.max(n, 1) * step + 24;
      s.setAttribute('viewBox', `0 0 ${W} ${h}`);
      lifeLines.forEach(l => l.setAttribute('y2', h - 8));
    }
    function clear() {
      s.innerHTML = ''; rows = 0; lifeLines = [];
      const defsEl = svg(s, 'defs');
      ['acc', 'sig', 'bad'].forEach(k => {
        const m = svg(defsEl, 'marker', { id: 'arr-' + k + uid, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
        svg(m, 'path', { d: 'M0,0 L10,5 L0,10 z', class: k === 'acc' ? 's-accent' : k === 'sig' ? 's-sig' : 's-bad', style: k === 'acc' ? 'fill:var(--accent)' : '' });
      });
      lanes.forEach((name, i) => {
        const w = Math.max(88, name.length * 7.4 + 20);
        svg(s, 'rect', { x: xs[i] - w / 2, y: 10, width: w, height: 30, rx: 6, class: 's-node-acc' });
        svg(s, 'text', { x: xs[i], y: 30, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 600 }, name);
        lifeLines.push(svg(s, 'line', { x1: xs[i], x2: xs[i], y1: 40, y2: 100, class: 's-line', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }));
      });
      frame(1);
    }
    const uid = Math.random().toString(36).slice(2, 7);
    async function draw(m) {
      const i = rows++; frame(rows);
      const y = top + i * step + 14;
      const x1 = xs[m.from], x2 = xs[m.to];
      const kind = m.lost ? 'bad' : (m.color || (x2 > x1 ? 'acc' : 'sig'));
      const cls = kind === 'acc' ? 's-accent' : kind === 'sig' ? 's-sig-stroke' : 's-bad-stroke';
      const endX = m.lost ? x1 + (x2 - x1) * 0.55 : x2;
      const line = svg(s, 'line', { x1, y1: y, x2: x1, y2: y, class: cls, 'stroke-width': 2, 'stroke-dasharray': m.bcast ? '6 4' : null });
      const mid = (x1 + x2) / 2;
      const lab = svg(s, 'text', { x: mid, y: y - 7, 'text-anchor': 'middle', class: 's-txt', 'font-weight': 600, opacity: 0 }, m.label);
      let sub = null;
      if (m.sub) sub = svg(s, 'text', { x: mid, y: y + 15, 'text-anchor': 'middle', class: 's-txt-m', opacity: 0 }, m.sub);
      await ctx.tween(opts.speed || 650, t => {
        line.setAttribute('x2', x1 + (endX - x1) * t);
        lab.setAttribute('opacity', Math.min(1, t * 2));
        if (sub) sub.setAttribute('opacity', Math.min(1, t * 2));
      });
      if (m.lost) {
        const g = svg(s, 'g', { class: 's-bad-stroke', 'stroke-width': 2.5 });
        svg(g, 'line', { x1: endX - 6, y1: y - 6, x2: endX + 6, y2: y + 6 });
        svg(g, 'line', { x1: endX - 6, y1: y + 6, x2: endX + 6, y2: y - 6 });
      } else {
        line.setAttribute('marker-end', `url(#arr-${kind}${uid})`);
      }
      if (m.note) {
        const nx = Math.max(x1, x2) + 8 <= W - 60 ? Math.max(x1, x2) + 8 : Math.min(x1, x2) - 8;
        svg(s, 'text', { x: nx, y: y + 4, 'text-anchor': nx > mid ? 'start' : 'end', class: 's-txt-m' }, m.note);
      }
    }
    clear();
    return {
      clear,
      async play(msgs, gap, onEach) {
        for (let k = 0; k < msgs.length; k++) { await draw(msgs[k]); if (onEach) onEach(k); await ctx.wait(gap || 250); }
      }
    };
  }


  /* ---------- vidéo commentée : scènes dessinées + voix off (synthèse vocale du navigateur) ----------
     film(body, ctx, { w, h, base(s), scenes: [{ dit: 'texte lu', draw: async (s, ctx) => {} }] })
     base(s) dessine le décor commun ; draw(s, ctx) ajoute et anime ce que la scène montre.
     La voix est lue phrase par phrase ; sans voix disponible, le sous-titre reste affiché le temps de le lire. */
  function film(body, ctx, o) {
    const W = o.w || 640, H = o.h || 300;
    const synth = window.speechSynthesis || null;
    let voix = !!synth, cur = 0, playing = false, run = 0;
    const wrap = el('div', { class: 'a-stage film' });
    const s = svg(wrap, 'svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' });
    const sub = el('p', { class: 'film-sub', 'aria-live': 'polite' });
    const row = el('div', { class: 'a-row film-ctl' });
    const bPlay = el('button', { class: 'a-btn', type: 'button' }, '▶ Lire la vidéo');
    const bPrev = el('button', { class: 'a-btn ghost', type: 'button', 'aria-label': 'Scène précédente' }, '◀');
    const bNext = el('button', { class: 'a-btn ghost', type: 'button', 'aria-label': 'Scène suivante' }, '▶▶');
    const bVoix = el('button', { class: 'a-btn ghost', type: 'button', 'aria-pressed': String(voix) }, voix ? 'Voix off : oui' : 'Voix off : indisponible');
    if (!synth) bVoix.disabled = true;
    const pos = el('span', { class: 'a-note' });
    row.append(bPlay, bPrev, bNext, bVoix, pos);
    body.append(wrap, sub, row);
    let voiceFr = null;
    function pickVoice() {
      if (!synth) return;
      const vs = synth.getVoices().filter(v => /^fr/i.test(v.lang));
      voiceFr = vs.find(v => /fr-FR/i.test(v.lang) && /google|natural|online|amelie|thomas|audrey|marie/i.test(v.name)) || vs.find(v => /fr-FR/i.test(v.lang)) || vs[0] || null;
    }
    pickVoice();
    if (synth && 'onvoiceschanged' in synth) synth.addEventListener('voiceschanged', pickVoice);
    function say(text, my) {
      const phrases = text.match(/[^.!?…]+[.!?…]*/g) || [text];
      const lire = ms => new Promise(ok => setTimeout(ok, ms));
      return phrases.reduce((p, ph) => p.then(() => {
        if (my !== run) return;
        const est = 700 + ph.length * 62;
        if (!voix || !synth) return lire(ctx.reduce ? 400 : est);
        return new Promise(ok => {
          const u = new SpeechSynthesisUtterance(ph.trim());
          u.lang = 'fr-FR'; if (voiceFr) u.voice = voiceFr; u.rate = 0.98;
          let done = false; const fin = () => { if (!done) { done = true; ok(); } };
          u.onend = fin; u.onerror = fin;
          setTimeout(fin, est * 2.2 + 2000); // filet de sécurité si le navigateur ne signale pas la fin
          synth.speak(u);
        });
      }), Promise.resolve());
    }
    // version instantanée du contexte : les scènes déjà vues se redessinent dans leur état final
    const fast = { reduce: true, tween(ms, f) { f(1); return Promise.resolve(); }, wait() { return Promise.resolve(); } };
    function label(i) {
      sub.textContent = o.scenes[i].dit;
      pos.textContent = `Scène ${i + 1} / ${o.scenes.length}`;
    }
    async function prefix(i) { // décor + scènes 0..i-1 dans leur état final
      cur = Math.max(0, Math.min(o.scenes.length - 1, i));
      s.innerHTML = '';
      if (o.base) o.base(s);
      for (let j = 0; j < cur; j++) if (o.scenes[j].draw) await o.scenes[j].draw(s, fast);
      label(cur);
    }
    function stopVoice() { if (synth) synth.cancel(); }
    async function play(from) {
      const my = ++run; ctx.reset(); stopVoice();
      playing = true; bPlay.textContent = '⏸ Pause';
      await prefix(from);
      for (let i = cur; i < o.scenes.length; i++) {
        if (my !== run) return;
        cur = i; label(i);
        await Promise.all([o.scenes[i].draw ? o.scenes[i].draw(s, ctx) : null, say(o.scenes[i].dit, my)]);
        if (my !== run) return;
        await ctx.wait(600);
      }
      if (my !== run) return;
      playing = false; bPlay.textContent = '↺ Revoir la vidéo';
    }
    function pause() { run++; ctx.reset(); stopVoice(); playing = false; bPlay.textContent = '▶ Reprendre'; }
    async function still(i) { // affiche une scène, terminée, sans la lire
      run++; ctx.reset(); stopVoice(); playing = false;
      await prefix(i);
      if (o.scenes[cur].draw) await o.scenes[cur].draw(s, fast);
      bPlay.textContent = '▶ Lire à partir d\'ici';
    }
    bPlay.addEventListener('click', () => {
      if (playing) pause();
      else play(bPlay.textContent.startsWith('↺') ? 0 : cur);
    });
    bPrev.addEventListener('click', () => still(cur - 1));
    bNext.addEventListener('click', () => still(cur + 1));
    bVoix.addEventListener('click', () => {
      voix = !voix; bVoix.setAttribute('aria-pressed', String(voix));
      bVoix.textContent = voix ? 'Voix off : oui' : 'Voix off : non';
      if (!voix) stopVoice();
    });
    ctx.onStop(stopVoice);
    prefix(0).then(() => { bPlay.textContent = '▶ Lire la vidéo'; });
  }

  /* ---------- outils IPv4 ---------- */
  const ip = {
    parse(s) {
      const p = String(s).trim().split('.');
      if (p.length !== 4) return null;
      let v = 0;
      for (const o of p) { if (!/^\d{1,3}$/.test(o) || +o > 255) return null; v = v * 256 + (+o); }
      return v >>> 0;
    },
    str(v) { return [24, 16, 8, 0].map(s => (v >>> s) & 255).join('.'); },
    mask(n) { return n === 0 ? 0 : (0xFFFFFFFF << (32 - n)) >>> 0; },
    bin(v) { return [24, 16, 8, 0].map(s => ((v >>> s) & 255).toString(2).padStart(8, '0')).join('.'); }
  };

  window.Kit = { define(name, d) { defs[name] = d; }, mountAll, stopAll, el, svg, stage, seg, sequence, film, ip };
})();
