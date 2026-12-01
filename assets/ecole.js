/* L'Établi — moteur du site.
   Le site lit catalogue.json, puis pour chaque formation formations/<id>/formation.json
   et les fichiers HTML de ses parties. Ajouter une formation = un dossier + une ligne dans catalogue.json.
   Adresses : #<formation> (sommaire) et #<formation>-<partie> (une partie). */
(function () {
  const app = document.getElementById('app');
  const crumbs = document.getElementById('crumbs');
  const cache = { catalogue: null, formations: {}, parts: {}, scripts: {} };

  /* ---------- petits outils ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  async function getJSON(url) { const r = await fetch(url); if (!r.ok) throw new Error(url + ' : ' + r.status); return r.json(); }
  async function getText(url) { const r = await fetch(url); if (!r.ok) throw new Error(url + ' : ' + r.status); return r.text(); }
  function loadScript(src) {
    if (!cache.scripts[src]) cache.scripts[src] = new Promise((ok, ko) => {
      const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s);
    });
    return cache.scripts[src];
  }

  /* ---------- progression (propre à ce navigateur) ---------- */
  const store = {
    read() { try { return JSON.parse(localStorage.getItem('etabli-progression') || '{}'); } catch (e) { return {}; } },
    write(v) { try { localStorage.setItem('etabli-progression', JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } },
    isRead(f, p) { return !!(this.read()[f] || {})[p]; },
    set(f, p, val) { const v = this.read(); v[f] = v[f] || {}; if (val) v[f][p] = 1; else delete v[f][p]; this.write(v); },
    count(f) { return Object.keys(this.read()[f] || {}).length; }
  };

  /* ---------- thème ---------- */
  const themeBtn = document.getElementById('theme-btn');
  const themes = ['system', 'light', 'dark'];
  const themeLabel = { system: 'Thème : auto', light: 'Thème : clair', dark: 'Thème : sombre' };
  let theme = 'system';
  try { theme = localStorage.getItem('etabli-theme') || 'system'; } catch (e) {}
  function applyTheme() {
    if (theme === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', theme);
    themeBtn.textContent = themeLabel[theme];
  }
  themeBtn.addEventListener('click', () => {
    theme = themes[(themes.indexOf(theme) + 1) % themes.length];
    try { localStorage.setItem('etabli-theme', theme); } catch (e) {}
    applyTheme();
  });
  applyTheme();

  /* ---------- données ---------- */
  async function catalogue() { return cache.catalogue || (cache.catalogue = await getJSON('catalogue.json')); }
  async function formation(id) {
    if (!cache.formations[id]) {
      const f = await getJSON('formations/' + id + '/formation.json');
      f.id = id;
      cache.formations[id] = f;
    }
    return cache.formations[id];
  }
  async function partHTML(f, p) {
    const k = f.id + '/' + p.id;
    return cache.parts[k] || (cache.parts[k] = await getText('formations/' + f.id + '/' + p.fichier));
  }
  function splitTitle(t) {
    // « Module 3 — Si tu… Enfin… presque. » → numéro, phrase, chute
    const m = t.match(/^((?:Module|Chapitre) \d+)\s+—\s+(.*)$/);
    let num = m ? m[1] : '', rest = m ? m[2] : t, chute = '';
    const e = rest.match(/^(.*?)\s*(Enfin… .*)$/);
    if (e) { rest = e[1]; chute = e[2]; }
    return { num, rest, chute };
  }

  /* ---------- menu principal : accueil et passage d'une formation à l'autre ---------- */
  const menu = document.getElementById('menu-f'), menuList = document.getElementById('menu-list');
  async function fillMenu(curId) {
    if (!menuList) return;
    const cat = await catalogue();
    menuList.innerHTML = '<a href="#">Accueil<small>Toutes les formations</small></a><hr>' + cat.formations.map(c => c.statut === 'disponible'
      ? `<a href="#${c.id}" class="${c.id === curId ? 'cur' : ''}">${esc(c.titre)}</a>`
      : `<span>${esc(c.titre)}<small>En préparation</small></span>`).join('');
  }
  if (menu) {
    document.addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.open = false; });
    menuList.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  }

  /* ---------- vues ---------- */
  function setCrumbs(items) {
    crumbs.innerHTML = items.map((it, i) => (i ? '<span aria-hidden="true">/</span>' : '') +
      (it.href ? `<a href="${it.href}">${esc(it.label)}</a>` : `<span class="cur">${esc(it.label)}</span>`)).join('');
  }

  async function viewHome() {
    const cat = await catalogue();
    setCrumbs([]);
    document.title = "L'Établi";
    const cards = await Promise.all(cat.formations.map(async c => {
      if (c.statut !== 'disponible') {
        return `<div class="card soon"><span class="pill">En préparation</span><h3>${esc(c.titre)}</h3><p class="hook">${esc(c.accroche)}</p></div>`;
      }
      const f = await formation(c.id);
      const n = f.parties.length, done = f.parties.filter(p => store.isRead(c.id, p.id)).length;
      const anims = f.parties.reduce((s, p) => s + (p.animations || 0), 0);
      return `<a class="card" href="#${c.id}"><span class="pill">Disponible</span><h3>${esc(c.titre)}</h3><p class="hook">${esc(c.accroche)}</p>
        <div class="meta"><span>${n} parties</span><span>${anims} animations</span><span>${done}/${n} lues</span></div>
        <div class="bar" aria-hidden="true"><i style="width:${Math.round(100 * done / n)}%"></i></div></a>`;
    }));
    app.innerHTML = `
      <section class="home-hero">
        <span class="eyebrow">Formations</span>
        <h1>Chaque notion se construit pièce par pièce.</h1>
        <p>${esc(cat.presentation)}</p>
      </section>
      <h2 class="section-title">Les formations</h2>
      <div class="cards">${cards.join('')}</div>
      <section class="method">
        <h2 class="section-title">Comment se déroule une partie</h2>
        <ol>${cat.methode.map(m => `<li><strong>${esc(m.titre)}</strong>${esc(m.texte)}</li>`).join('')}</ol>
      </section>`;
  }

  async function viewFormation(f) {
    setCrumbs([{ label: f.titre }]);
    document.title = f.titre + " · L'Établi";
    const firstUnread = f.parties.find(p => !store.isRead(f.id, p.id)) || f.parties[0];
    const done = f.parties.filter(p => store.isRead(f.id, p.id)).length;
    app.innerHTML = `
      <section class="f-head">
        <span class="eyebrow">Formation · ${f.parties.length} parties</span>
        <h1>${esc(f.titre)}</h1>
        <p>${esc(f.description)}</p>
        <div class="f-actions">
          <a class="btn" href="#${f.id}-${firstUnread.id}">${done ? 'Reprendre' : 'Commencer'}</a>
          <span class="meta">${done}/${f.parties.length} parties lues</span>
        </div>
      </section>
      <ol class="parts">${f.parties.map((p, i) => {
        const t = splitTitle(p.titre);
        const read = store.isRead(f.id, p.id);
        return `<li><a href="#${f.id}-${p.id}"><span class="p-num">${p.court}</span>
          <span class="p-title">${esc(t.rest)}${t.chute ? `<small>${esc(t.chute)}</small>` : ''}</span>
          <span class="p-side">${p.animations ? `<span class="tick anim">${p.animations} anim.</span>` : ''}${read ? '<span class="tick done">lu</span>' : ''}</span></a></li>`;
      }).join('')}</ol>`;
  }

  function enhance(article) {
    // Les réponses des exercices se cachent derrière un bouton, pour chercher d'abord.
    article.querySelectorAll('p').forEach(p => {
      const t = p.textContent.trim();
      if (/^Réponses? :/.test(t)) {
        const d = document.createElement('details'); d.className = 'reponse';
        d.innerHTML = '<summary>Voir la réponse</summary>';
        p.replaceWith(d); d.appendChild(p);
      }
    });
    // Commentaires « ! » des commandes Cisco en couleur discrète.
    article.querySelectorAll('pre.cli:not(.py) code').forEach(c => {
      c.innerHTML = c.innerHTML.split('\n').map(l => /^\s*!/.test(l) ? `<span class="cm">${l}</span>` : l).join('\n');
    });
    // Commentaires « # » du code Python (hors des chaînes de caractères) en couleur discrète.
    article.querySelectorAll('pre.cli.py code').forEach(c => {
      c.innerHTML = c.innerHTML.split('\n').map(l => {
        let q = null;
        for (let i = 0; i < l.length; i++) {
          const ch = l[i];
          if (q) { if (ch === q) q = null; }
          else if (ch === '"' || ch === "'") q = ch;
          else if (ch === '#') return l.slice(0, i) + `<span class="cm">${l.slice(i)}</span>`;
        }
        return l;
      }).join('\n');
    });
  }

  async function viewPart(f, idx) {
    const p = f.parties[idx];
    const t = splitTitle(p.titre);
    setCrumbs([{ label: f.titre, href: '#' + f.id }, { label: p.court }]);
    document.title = p.court + ' · ' + f.titre;
    app.innerHTML = '<p class="loading">Chargement de la partie…</p>';
    const [html] = await Promise.all([partHTML(f, p), ...(f.scripts || []).map(s => loadScript('formations/' + f.id + '/' + s))]);
    const prev = f.parties[idx - 1], next = f.parties[idx + 1];
    const read = store.isRead(f.id, p.id);
    app.innerHTML = `
      <div class="lesson">
        <nav class="toc" aria-label="Sommaire"><a class="toc-home" href="#${f.id}">← Sommaire de la formation</a><h2>${esc(f.titre)}</h2><ol>${f.parties.map((q, j) =>
          `<li><a href="#${f.id}-${q.id}" class="${j === idx ? 'cur' : ''} ${store.isRead(f.id, q.id) ? 'read' : ''}"><span class="n">${q.num}</span><span>${esc(q.sommaire)}</span></a></li>`).join('')}</ol></nav>
        <article class="article">
          <header class="l-head"><span class="eyebrow">${esc(t.num || p.court)}</span>
            <h1>${esc(t.rest)}${t.chute ? `<span class="presque">${esc(t.chute)}</span>` : ''}</h1></header>
          ${p.video ? `<figure class="anim video-chap" data-anim="${esc(p.video)}"></figure>` : ''}
          <div id="part-body">${html}</div>
          <footer class="l-foot">
            <div class="read-row"><button class="btn ${read ? 'ghost' : ''}" id="mark-read" type="button">${read ? 'Partie lue ✓ (annuler)' : "J'ai lu cette partie"}</button>
              <span class="a-note">La progression reste dans ce navigateur.</span></div>
            <nav class="l-nav" aria-label="Parties voisines">
              ${prev ? `<a class="prev" href="#${f.id}-${prev.id}"><small>← Précédent</small><span>${esc(prev.sommaire)}</span></a>` : ''}
              ${next ? `<a class="next" href="#${f.id}-${next.id}"><small>Suivant →</small><span>${esc(next.sommaire)}</span></a>` : ''}
            </nav>
          </footer>
        </article>
      </div>`;
    const article = app.querySelector('.article');
    enhance(article);
    window.Kit.mountAll(article);
    document.getElementById('mark-read').addEventListener('click', () => {
      store.set(f.id, p.id, !store.isRead(f.id, p.id));
      if (!read && next) location.hash = f.id + '-' + next.id; else route();
    });
  }

  /* ---------- routeur ---------- */
  let lastHash = null;
  async function route() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    const changed = h !== lastHash; lastHash = h;
    window.Kit.stopAll();
    try {
      const cat = await catalogue();
      if (menu) menu.open = false;
      fillMenu((cat.formations.filter(c => h === c.id || h.startsWith(c.id + '-')).sort((a, b) => b.id.length - a.id.length)[0] || {}).id);
      if (!h) { await viewHome(); }
      else {
        // l'identifiant le plus long gagne : « reseaux-v1-m03 » appartient à reseaux-v1, pas à reseaux
        const c = cat.formations.filter(c => c.statut === 'disponible' && (h === c.id || h.startsWith(c.id + '-'))).sort((a, b) => b.id.length - a.id.length)[0];
        if (!c) { await viewHome(); }
        else {
          const f = await formation(c.id);
          if (h === c.id) await viewFormation(f);
          else {
            const idx = f.parties.findIndex(p => c.id + '-' + p.id === h);
            if (idx < 0) await viewFormation(f); else await viewPart(f, idx);
          }
        }
      }
      if (changed) window.scrollTo(0, 0);
    } catch (e) {
      app.innerHTML = `<p class="error">Cette page n'a pas pu se charger (${esc(e.message)}). Recharge la page ; si le problème reste, signale-le.</p>`;
    }
  }
  window.addEventListener('hashchange', route);
  route();
})();
