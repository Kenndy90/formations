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
     film(body, ctx, { w, h, base(s), scenes: [{ dit, k, draw: async (s, ctx) => {} }],
                       titre, chute, voix })
     - dit : le texte lu ; les *mots entre astérisques* sont des mots-clés surlignés dans le sous-titre.
     - k (facultatif) : étiquette de la scène : defi, probleme, solution, nom, vecu, bravo.
     - titre / chute (facultatifs) : bandeau de titre et compte à rebours, au format des vidéos courtes.
     - voix: false : animation pas à pas sans voix (sous-titres seulement).
     Les sous-titres s'allument mot à mot pendant la lecture. */
  const BADGES = { defi: ['Défi', 'b-defi'], probleme: ['✕ Problème', 'b-bad'], solution: ['✓ Résolu', 'b-ok'],
    nom: ['Le vrai nom', 'b-nom'], vecu: ['Dans ta vie', 'b-vecu'], bravo: ['Bravo', 'b-ok'] };
  function film(body, ctx, o) {
    const W = o.w || 640, H = o.h || 300;
    // voix off : synthèse vocale du navigateur en priorité (meilleure voix française disponible) ;
    // la voix enregistrée (o.audio) sert de secours si le navigateur n'a pas de voix française ou ne parle pas
    const audioEl = o.voix !== false && o.audio ? new Audio() : null;
    if (audioEl) audioEl.preload = 'none';
    const audioUrl = i => o.audio + (i + 1) + '.mp3';
    const synth = o.voix === false ? null : (window.speechSynthesis || null);
    let voix = !!(synth || audioEl), cur = 0, playing = false, run = 0;
    let mode = synth ? 'synth' : (audioEl ? 'audio' : 'muet'); // 'synth' | 'audio' | 'muet'
    const keep = []; // garde les phrases en mémoire : sinon Chrome peut les jeter et ne jamais signaler la fin
    const plain = t => t.replace(/\*/g, '');
    const est = t => 700 + plain(t).length * 62;
    const dureeScene = i => (o.durees && o.durees[i] ? o.durees[i] * 1000 : est(o.scenes[i].dit));
    const total = o.scenes.reduce((a, sc, i) => a + dureeScene(i) + 600, 0);
    let head = null, clock = null;
    if (o.titre) {
      head = el('div', { class: 'vid-head' });
      head.innerHTML = `<div class="vid-t">${o.titre}${o.chute ? ` <em>${o.chute}</em>` : ''}</div>`;
      clock = el('span', { class: 'vid-time', 'aria-label': 'Durée restante' });
      head.appendChild(clock);
    }
    const wrap = el('div', { class: 'a-stage film' });
    const s = svg(wrap, 'svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' });
    const badge = el('span', { class: 'vid-badge', hidden: true });
    wrap.appendChild(badge);
    const sub = el('p', { class: 'film-sub', 'aria-live': 'polite' });
    const row = el('div', { class: 'a-row film-ctl' });
    const playLabel = o.voix === false ? '▶ Lancer l\'animation' : '▶ Lire la vidéo';
    const bPlay = el('button', { class: 'a-btn', type: 'button' }, playLabel);
    const bPrev = el('button', { class: 'a-btn ghost', type: 'button', 'aria-label': 'Étape précédente' }, '◀');
    const bNext = el('button', { class: 'a-btn ghost', type: 'button', 'aria-label': 'Étape suivante' }, '▶▶');
    const bVoix = el('button', { class: 'a-btn ghost', type: 'button', 'aria-pressed': String(voix) }, voix ? 'Voix off : oui' : 'Voix off : indisponible');
    if (!voix) bVoix.disabled = true;
    const pos = el('span', { class: 'a-note' });
    row.append(bPlay, bPrev, bNext);
    if (o.voix !== false) row.appendChild(bVoix);
    row.appendChild(pos);
    if (head) body.appendChild(head);
    body.append(wrap, sub, row);
    let voiceFr = null;
    function pickVoice() {
      if (!synth) return;
      const all = synth.getVoices();
      const vs = all.filter(v => /^fr/i.test(v.lang));
      const score = v => (/fr-FR/i.test(v.lang) ? 4 : 0) + (/natural|online|neural|premium|enhanced|amélie|amelie|thomas|denise|henri|vivienne|remy/i.test(v.name) ? 3 : 0) + (/google/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
      voiceFr = vs.sort((a, b) => score(b) - score(a))[0] || null;
      if (all.length && !voiceFr && mode === 'synth') mode = audioEl ? 'audio' : 'muet'; // aucune voix française
    }
    pickVoice();
    if (synth && 'onvoiceschanged' in synth) synth.addEventListener('voiceschanged', pickVoice);

    /* sous-titre mot à mot */
    let words = [];
    function renderSub(i, lit) {
      sub.innerHTML = '';
      words = [];
      let kw = false;
      o.scenes[i].dit.split(/(\s+)/).forEach(tok => {
        if (/^\s+$/.test(tok) || !tok) { sub.appendChild(document.createTextNode(tok)); return; }
        const starts = tok.startsWith('*'), ends = /\*[.,;:!?…»)]*$/.test(tok);
        if (starts) kw = true;
        const sp = el('span', { class: 'w' + (kw ? ' kw' : '') + (lit ? ' on' : '') });
        sp.textContent = tok.replace(/\*/g, '');
        sub.appendChild(sp); words.push(sp);
        if (ends) kw = false;
      });
    }
    function light(n) { for (let k = 0; k < Math.min(n, words.length); k++) words[k].classList.add('on'); }
    function label(i, lit) {
      renderSub(i, lit);
      pos.textContent = `${o.voix === false ? 'Étape' : 'Scène'} ${i + 1} / ${o.scenes.length}`;
      const b = BADGES[o.scenes[i].k];
      if (b) { badge.hidden = false; badge.textContent = b[0]; badge.className = 'vid-badge ' + b[1]; } else badge.hidden = true;
    }
    function remainingFrom(i) { return o.scenes.slice(i).reduce((a, sc, k) => a + dureeScene(i + k) + 600, 0); }
    // lecture d'un fichier audio ; les mots s'allument au fil de l'audio
    function sayAudio(i, my) {
      const url = audioUrl(i);
      return new Promise(ok => {
        let done = false;
        const nw = () => words.length;
        const fin = () => { if (done) return; done = true; audioEl.ontimeupdate = audioEl.onended = audioEl.onerror = null; clearTimeout(safety); if (my === run) light(nw()); ok(); };
        const safety = setTimeout(fin, dureeScene(i) * 1.6 + 3000);
        audioEl.ontimeupdate = () => { if (my !== run) return; const d = audioEl.duration || dureeScene(i) / 1000; light(Math.ceil(nw() * Math.min(1, audioEl.currentTime / Math.max(0.1, d - 0.25)))); };
        audioEl.onended = fin;
        audioEl.onerror = () => { // fichier introuvable : on laisse le sous-titre le temps de le lire
          audioEl.onerror = null; const t0 = performance.now();
          const k = setInterval(() => { if (my !== run || done) return clearInterval(k); light(Math.ceil(nw() * (performance.now() - t0) / dureeScene(i))); }, 150);
          setTimeout(() => { clearInterval(k); fin(); }, dureeScene(i));
        };
        if (!audioEl.src.endsWith(url)) audioEl.src = url;
        const p = audioEl.play();
        if (p && p.catch) p.catch(() => { if (!done && audioEl.onerror) audioEl.onerror(); });
      });
    }
    function sayTimed(i, my) {
      const t0 = performance.now(), d = dureeScene(i);
      return new Promise(ok => {
        const k = setInterval(() => { if (my !== run) { clearInterval(k); return; } light(Math.ceil(words.length * (performance.now() - t0) / d)); }, 150);
        setTimeout(() => { clearInterval(k); if (my === run) light(words.length); ok(); }, ctx.reduce ? 400 : d);
      });
    }
    function showClock(ms) { if (clock) clock.textContent = '⏱ ' + Math.max(0, Math.round(ms / 1000)) + ' s'; }
    showClock(total);

    // synthèse du navigateur, phrase par phrase ; renvoie 'muet' si le navigateur ne démarre pas la voix
    function say(text, my) {
      const phrases = plain(text).match(/[^.!?…]+[.!?…]*/g) || [plain(text)];
      let offset = 0, stop = false;
      return phrases.reduce((p, ph) => p.then(r => {
        if (my !== run || stop || r === 'muet') return r;
        const n = (ph.trim().match(/\S+/g) || []).length, base = offset; offset += n;
        const e = est(ph) - 700;
        let k = 0, tick = null;
        const startTick = () => { if (!tick) tick = setInterval(() => { if (my !== run) return clearInterval(tick); k++; light(base + k); }, Math.max(120, e / Math.max(1, n))); };
        const finish = () => { clearInterval(tick); if (my === run) light(base + n); };
        return new Promise(ok => {
          const u = new SpeechSynthesisUtterance(ph.trim());
          u.lang = (voiceFr && voiceFr.lang) || 'fr-FR'; if (voiceFr) u.voice = voiceFr; u.rate = 1;
          keep.push(u); if (keep.length > 20) keep.shift();
          let done = false, started = false;
          const fin = () => { if (!done) { done = true; clearTimeout(watch); clearTimeout(safety); finish(); ok(); } };
          u.onstart = () => { started = true; startTick(); };
          u.onend = fin; u.onerror = ev => { if (!started && ev && ev.error !== 'interrupted' && ev.error !== 'canceled') { done = true; clearTimeout(watch); clearTimeout(safety); clearInterval(tick); stop = true; ok('muet'); } else fin(); };
          u.onboundary = ev => { if (ev.name === 'word') { startTick(); clearInterval(tick); const before = ph.trim().slice(0, ev.charIndex).match(/\S+/g); light(base + (before ? before.length : 0) + 1); } };
          // si rien n'a démarré au bout de 2,5 s, la voix du navigateur est absente : on passe à la voix enregistrée
          const watch = setTimeout(() => { if (!started && !synth.speaking && !done) { done = true; clearTimeout(safety); synth.cancel(); stop = true; ok('muet'); } else if (!started) startTick(); }, 2500);
          const safety = setTimeout(fin, est(ph) * 2.2 + 3000); // filet de sécurité si le navigateur ne signale pas la fin
          if (synth.paused) synth.resume();
          synth.speak(u);
        });
      }), Promise.resolve());
    }
    async function sayScene(i, my) {
      if (!voix || mode === 'muet') return sayTimed(i, my);
      if (mode === 'audio') return sayAudio(i, my);
      const r = await say(o.scenes[i].dit, my);
      if (r === 'muet' && my === run) { mode = audioEl ? 'audio' : 'muet'; renderSub(i, false); return sayScene(i, my); }
    }
    // version instantanée du contexte : les scènes déjà vues se redessinent dans leur état final
    const fast = { reduce: true, tween(ms, f) { f(1); return Promise.resolve(); }, wait() { return Promise.resolve(); } };
    async function prefix(i) { // décor + scènes 0..i-1 dans leur état final
      cur = Math.max(0, Math.min(o.scenes.length - 1, i));
      s.innerHTML = '';
      if (o.base) o.base(s);
      for (let j = 0; j < cur; j++) if (o.scenes[j].draw) await o.scenes[j].draw(s, fast);
    }
    function stopVoice() { if (synth) synth.cancel(); if (audioEl) { audioEl.pause(); audioEl.ontimeupdate = null; } }
    let clockTimer = null;
    function stopClock() { if (clockTimer) { clearInterval(clockTimer); clockTimer = null; } }
    async function play(from) {
      const my = ++run; ctx.reset(); stopClock(); // la voix lancée au clic continue
      playing = true; bPlay.textContent = '⏸ Pause';
      await prefix(from);
      for (let i = cur; i < o.scenes.length; i++) {
        if (my !== run) return;
        cur = i; label(i, false);
        const t0 = performance.now(), rem = remainingFrom(i);
        stopClock(); showClock(rem);
        clockTimer = setInterval(() => showClock(rem - (performance.now() - t0)), 250);
        await Promise.all([o.scenes[i].draw ? o.scenes[i].draw(s, ctx) : null, sayScene(i, my)]);
        if (my !== run) return;
        await ctx.wait(600);
      }
      if (my !== run) return;
      stopClock(); showClock(0);
      playing = false; bPlay.textContent = o.voix === false ? '↺ Revoir l\'animation' : '↺ Revoir la vidéo';
    }
    function pause() { run++; ctx.reset(); stopVoice(); stopClock(); playing = false; bPlay.textContent = '▶ Reprendre'; }
    async function still(i) { // affiche une scène, terminée, sans la lire
      run++; ctx.reset(); stopVoice(); stopClock(); playing = false;
      await prefix(i);
      label(cur, true);
      showClock(remainingFrom(cur));
      if (o.scenes[cur].draw) await o.scenes[cur].draw(s, fast);
      bPlay.textContent = '▶ Lire à partir d\'ici';
    }
    bPlay.addEventListener('click', () => {
      if (playing) { pause(); return; }
      const from = bPlay.textContent.startsWith('↺') ? 0 : cur;
      // Safari et Chrome n'autorisent le son que s'il démarre pendant le clic : on lance l'audio tout de suite
      if (voix && mode === 'synth') { // débloque la synthèse pendant le clic (Chrome, Safari)
        synth.cancel(); if (synth.paused) synth.resume();
        pickVoice();
        const u = new SpeechSynthesisUtterance(' '); u.volume = 0; keep.push(u); synth.speak(u);
      }
      if (voix && mode === 'audio') { const u = audioUrl(from); if (!audioEl.src.endsWith(u)) audioEl.src = u; else audioEl.currentTime = 0; const p = audioEl.play(); if (p && p.catch) p.catch(() => {}); }
      play(from);
    });
    bPrev.addEventListener('click', () => still(cur - 1));
    bNext.addEventListener('click', () => still(cur + 1));
    bVoix.addEventListener('click', () => {
      voix = !voix; bVoix.setAttribute('aria-pressed', String(voix));
      bVoix.textContent = voix ? 'Voix off : oui' : 'Voix off : non';
      if (!voix) stopVoice();
    });
    ctx.onStop(() => { stopVoice(); stopClock(); });
    still(0).then(() => { bPlay.textContent = playLabel; });
  }

  /* ---------- vidéo de chapitre, décrite par des données ----------
     video(body, ctx, { titre, chute, scenes: [{ k, dit, add: [éléments] }] })
     Éléments (ajoutés à l'écran, et qui restent pour les scènes suivantes, comme un objet qui se construit) :
       { t:'emoji', x, y, c, size }           { t:'box', x, y, w, h, label, acc, id }
       { t:'line', x1, y1, x2, y2, cls }      { t:'txt', x, y, c, size, cls, bold, anchor }
       { t:'x', x, y } croix rouge            { t:'ok', x, y } coche verte
       { t:'pkt', path: [[x,y]…], label }     paquet qui se déplace puis disparaît
       { t:'wave', x, y, w, bits }            signal carré
       { t:'steps', x, y, items: [] }         schéma final numéroté
       { t:'del', id }                        retire un élément nommé (id) */
  function video(body, ctx, cfg) {
    const W = cfg.w || 640, H = cfg.h || 300;
    function draw(s, c, it) {
      const g = svg(s, 'g', { 'data-id': it.id || null });
      switch (it.t) {
        case 'emoji': svg(g, 'text', { x: it.x, y: it.y, 'text-anchor': 'middle', 'font-size': it.size || 44 }, it.c); break;
        case 'box': {
          svg(g, 'rect', { x: it.x, y: it.y, width: it.w, height: it.h, rx: 7, class: it.acc ? 's-node-acc' : it.bad ? 's-bad-fill' : 's-node' });
          String(it.label || '').split('\n').forEach((l, i, a) => svg(g, 'text', { x: it.x + it.w / 2, y: it.y + it.h / 2 + 4 + (i - (a.length - 1) / 2) * 14, 'text-anchor': 'middle', class: it.mono ? 's-mono' : 's-txt', 'font-weight': 600 }, l));
          break;
        }
        case 'line': svg(g, 'line', { x1: it.x1, y1: it.y1, x2: it.x2, y2: it.y2, class: it.cls || 's-wire', 'stroke-width': it.w || 2, 'stroke-dasharray': it.dash || null }); break;
        case 'txt': svg(g, 'text', { x: it.x, y: it.y, 'text-anchor': it.anchor || 'middle', class: it.cls || 's-txt', 'font-size': it.size || null, 'font-weight': it.bold ? 700 : null }, it.c); break;
        case 'x': svg(g, 'path', { d: `M${it.x - 12},${it.y - 12} L${it.x + 12},${it.y + 12} M${it.x - 12},${it.y + 12} L${it.x + 12},${it.y - 12}`, class: 's-bad-stroke', 'stroke-width': 4, 'stroke-linecap': 'round' }); break;
        case 'ok': svg(g, 'path', { d: `M${it.x - 12},${it.y} L${it.x - 3},${it.y + 10} L${it.x + 14},${it.y - 10}`, class: 's-accent', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }); break;
        case 'wave': {
          const w = it.w / it.bits.length; let d = '';
          it.bits.split('').forEach((b, i) => { const y = b === '1' ? it.y - 14 : it.y + 14; d += `${i ? 'L' : 'M'}${it.x + w * i},${y} L${it.x + w * (i + 1)},${y} `; });
          svg(g, 'path', { d, class: 's-sig-stroke', 'stroke-width': 3 });
          break;
        }
        case 'steps': it.items.forEach((t, i) => {
          svg(g, 'circle', { cx: it.x + 10, cy: it.y + i * 26 - 4, r: 10, class: 's-sig' });
          svg(g, 'text', { x: it.x + 10, y: it.y + i * 26, 'text-anchor': 'middle', class: 's-mono', style: 'fill:#1b1405;font-weight:700' }, String(i + 1));
          svg(g, 'text', { x: it.x + 28, y: it.y + i * 26, class: 's-txt' }, t);
        }); break;
        case 'pkt': {
          const lab = it.label || '';
          const w = Math.max(28, lab.length * 7.2 + 14);
          svg(g, 'rect', { x: -w / 2, y: -11, width: w, height: 22, rx: 5, class: it.bad ? 's-bad' : 's-sig' });
          svg(g, 'text', { x: 0, y: 4, 'text-anchor': 'middle', class: 's-mono', style: 'fill:#1b1405;font-weight:600' }, lab);
          return (async () => {
            const p = it.path;
            g.setAttribute('transform', `translate(${p[0][0]},${p[0][1]})`);
            for (let k = 1; k < p.length; k++) {
              const [x1, y1] = p[k - 1], [x2, y2] = p[k];
              await c.tween(it.ms || 650, t => g.setAttribute('transform', `translate(${x1 + (x2 - x1) * t},${y1 + (y2 - y1) * t})`));
            }
            await c.wait(200);
            if (!it.stay) g.remove();
          })();
        }
        case 'del': g.remove(); if (it.id === '__all') { s.innerHTML = ''; return Promise.resolve(); } s.querySelectorAll(`[data-id="${it.id}"]`).forEach(e => e.remove()); return Promise.resolve();
      }
      g.setAttribute('opacity', 0);
      return c.tween(380, t => g.setAttribute('opacity', t));
    }
    film(body, ctx, {
      w: W, h: H, titre: cfg.titre, chute: cfg.chute, audio: cfg.audio, durees: cfg.durees,
      base: cfg.base,
      scenes: cfg.scenes.map(sc => ({
        k: sc.k, dit: sc.dit,
        draw: async (s, c) => { for (const it of sc.add || []) { await draw(s, c, it); if (it.t !== 'del') await c.wait(120); } }
      }))
    });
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

  window.Kit = { define(name, d) { defs[name] = d; }, mountAll, stopAll, el, svg, stage, seg, sequence, film, video, ip };
})();
