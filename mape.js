/* Rêt Furlane – mape dai Comuns */
if (document.getElementById('mape')) {
  const svg = document.getElementById('mape');
  const tip = document.getElementById('tip');
  const wrap = document.getElementById('mapwrap');
  const pan = document.getElementById('mpan');
  const inp = document.getElementById('mcir');
  const L = () => document.documentElement.dataset.lang === 'it' ? 'it' : 'fur';
  const T = {
    fur: { stat: (a, c, o) => `${a} associazions<small>in ${c} Comuns dal Friûl${o ? ' e ' + o : ''}</small>`, pick: 'Comuns cun associazions de Rêt',
      hint: 'Frache suntun Comun te mape o cîrilu chi parsore.', none: 'Ancjemò nissune associazion de Rêt chi. La tô e podarès jessi la prime!',
      join: 'Aderìs ae Rêt', back: '← Ducj i Comuns', out: 'Fûr de mape', upd: 'Inzornât ai', one: 'associazion', many: 'associazions', err: 'La mape no je disponibile in chest moment.',
      lay: 'Mostre:', none0: 'Lis associazions', cov: (h, n, l) => `<b>${h}</b> su ${n} ${l} a àn za almancul une associazion de Rêt.`, miss: n => `Comuns cence associazions de Rêt (${n})`, legIn: 'Cence associazions', legOut: 'Fûr' },
    it: { stat: (a, c, o) => `${a} associazioni<small>in ${c} Comuni del Friuli${o ? ' e ' + o : ''}</small>`, pick: 'Comuni con associazioni della Rete',
      hint: 'Clicca su un Comune nella mappa o cercalo qui sopra.', none: 'Ancora nessuna associazione della Rete qui. La tua potrebbe essere la prima!',
      join: 'Aderisci alla Rete', back: '← Tutti i Comuni', out: 'Fuori mappa', upd: 'Aggiornato al', one: 'associazione', many: 'associazioni', err: 'La mappa non è disponibile in questo momento.',
      lay: 'Mostra:', none0: 'Le associazioni', cov: (h, n, l) => `<b>${h}</b> su ${n} ${l} hanno già almeno un'associazione della Rete.`, miss: n => `Comuni senza associazioni della Rete (${n})`, legIn: 'Senza associazioni', legOut: 'Fuori' }
  };
  const PROV = { UD: 'Provincie di Udin', PN: 'Provincie di Pordenon', GO: 'Provincie di Gurize', VE: 'Portogruarês' };
  const nm = c => c.f || c.n;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  let C = [], A = [], byC = {}, sel = null, upd = '', S = {}, lay = '';

  const cls = n => n >= 4 ? 'a4' : n >= 2 ? 'a2' : n === 1 ? 'a1' : '';
  const list = (as) => `<ul class="alist">${as.map(a => `<li><strong>${esc(a.n)}</strong><span>${esc([a.g, a.s].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul>`;

  const renderPanel = () => {
    const t = T[L()];
    const withA = C.filter(c => byC[c.id]).sort((x, y) => byC[y.id].length - byC[x.id].length || nm(x).localeCompare(nm(y)));
    const outA = A.filter(a => !a.c);
    const PAIS = { 'buenos aires': { fur: 'Argjentine', it: 'Argentina' } };
    const pais = outA.length && outA.every(a => PAIS[norm(a.cr)]) && new Set(outA.map(a => norm(a.cr))).size === 1 ? PAIS[norm(outA[0].cr)][L()] : '';
    const oTxt = !outA.length ? '' : pais ? `${outA.length} in ${pais}` : (L() === 'it' ? `${outA.length} fuori dal Friuli` : `${outA.length} fûr dal Friûl`);
    document.getElementById('mstat').innerHTML = t.stat(A.length, withA.length, esc(oTxt));
    if (sel) {
      const c = C.find(x => x.id === sel); const as = byC[sel] || [];
      pan.innerHTML = `<button type="button" class="back" id="mback">${esc(t.back)}</button><h3>${esc(nm(c))}</h3><p class="prov">${esc(PROV[c.p] || c.p)} · ${as.length} ${esc(as.length === 1 ? t.one : t.many)}</p>` +
        (as.length ? list(as) : `<p>${esc(t.none)}</p><a class="btn blu" href="#aderis">${esc(t.join)}</a>`);
      document.getElementById('mback').addEventListener('click', () => pick(null));
    } else {
      const out = A.filter(a => !a.c);
      pan.innerHTML = `<h3>${esc(t.pick)}</h3><p class="prov">${esc(t.hint)}</p>` +
        `<ul class="clist">${withA.map(c => `<li><button type="button" data-id="${esc(c.id)}">${esc(nm(c))}<b>${byC[c.id].length}</b></button></li>`).join('')}</ul>` +
        (out.length ? `<h3 style="margin-top:16px">${esc(t.out)}</h3>${list(out.map(a => ({ ...a, s: [a.s, a.cr].filter(Boolean).join(' · ') })))}` : '');
      pan.querySelectorAll('.clist button').forEach(b => b.addEventListener('click', () => pick(b.dataset.id)));
    }
    document.getElementById('mnote').textContent = upd ? `${t.upd} ${upd.split('-').reverse().join('/')}` : '';
  };

  const renderLayers = () => {
    const box = document.getElementById('mstrats');
    if (!box) return;
    const t = T[L()];
    const keys = Object.keys(S).filter(k => (S[k].ids || []).length);
    if (!keys.length) { box.innerHTML = ''; return; }
    box.innerHTML = `<span>${esc(t.lay)}</span>` + ['', ...keys].map(k => `<button type="button" data-k="${k}" aria-pressed="${k === lay}">${esc(k ? S[k][L()] : t.none0)}</button>`).join('');
    box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { lay = b.dataset.k; applyLayer(); }));
    const info = document.getElementById('mstratinfo');
    if (!lay) { info.innerHTML = ''; return; }
    const set = new Set(S[lay].ids);
    const inL = C.filter(c => set.has(c.id));
    const miss = inL.filter(c => !byC[c.id]).sort((x, y) => nm(x).localeCompare(nm(y)));
    info.innerHTML = `<p>${t.cov(inL.length - miss.length, inL.length, esc((S[lay].cov || {})[L()] || S[lay][L()]))}</p>` +
      `<p class="fonte">${esc((S[lay].fonte || {})[L()] || '')}${S[lay].pagjine ? ` · <a href="${esc(S[lay].pagjine)}">${L() === 'it' ? 'Elenco completo' : 'Liste complete'} →</a>` : ''}</p>` +
      `<ul class="legend"><li><i style="background:#dbe4f5"></i>${esc(t.legIn)}</li><li><i style="background:#f4f4f6;opacity:.6"></i>${esc(t.legOut)}</li></ul>` +
      (miss.length ? `<details><summary>${esc(t.miss(miss.length))}</summary><p class="misslist">${miss.map(c => `<button type="button" data-id="${esc(c.id)}">${esc(nm(c))}</button>`).join('')}</p></details>` : '');
    info.querySelectorAll('.misslist button').forEach(b => b.addEventListener('click', () => pick(b.dataset.id)));
  };

  const applyLayer = () => {
    const set = lay ? new Set(S[lay].ids) : null;
    svg.querySelectorAll('path').forEach(p => {
      p.classList.toggle('fuor', !!set && !set.has(p.dataset.id));
      p.classList.toggle('manca', !!set && set.has(p.dataset.id) && !byC[p.dataset.id]);
    });
    renderLayers();
  };

  const pick = id => {
    sel = id;
    svg.querySelectorAll('path.sel').forEach(p => p.classList.remove('sel'));
    if (id) { const p = svg.querySelector(`path[data-id="${id}"]`); if (p) { p.classList.add('sel'); p.parentNode.appendChild(p); } }
    renderPanel();
  };

  const draw = (geo) => {
    svg.setAttribute('viewBox', `0 0 ${geo.w} ${geo.h}`);
    svg.innerHTML = C.map(c => `<path d="${c.d}" data-id="${esc(c.id)}" class="${cls((byC[c.id] || []).length)}"><title>${esc(nm(c))}</title></path>`).join('');
    document.getElementById('mlist').innerHTML = C.slice().sort((x, y) => nm(x).localeCompare(nm(y))).map(c => `<option value="${esc(nm(c))}">${c.f ? esc(c.n) : ''}</option>`).join('');
  };

  svg.addEventListener('click', e => { const p = e.target.closest('path'); if (p) pick(p.dataset.id === sel ? null : p.dataset.id); });
  svg.addEventListener('mousemove', e => {
    const p = e.target.closest('path');
    if (!p) { tip.style.opacity = 0; return; }
    const c = C.find(x => x.id === p.dataset.id); const n = (byC[c.id] || []).length;
    const r = wrap.getBoundingClientRect();
    tip.textContent = n ? `${nm(c)} · ${n}` : nm(c);
    tip.style.left = `${e.clientX - r.left}px`; tip.style.top = `${e.clientY - r.top}px`; tip.style.opacity = 1;
  });
  svg.addEventListener('mouseleave', () => { tip.style.opacity = 0; });
  inp.addEventListener('input', () => {
    const q = norm(inp.value);
    svg.querySelectorAll('path.hit').forEach(p => p.classList.remove('hit'));
    if (!q) return;
    const exact = C.find(c => norm(nm(c)) === q || norm(c.n) === q);
    if (exact) { pick(exact.id); return; }
    if (q.length >= 3) C.filter(c => norm(nm(c)).includes(q) || norm(c.n).includes(q)).forEach(c => { const p = svg.querySelector(`path[data-id="${c.id}"]`); if (p) p.classList.add('hit'); });
  });
  document.addEventListener('ret-lang', () => { if (C.length) { renderPanel(); renderLayers(); } });

  Promise.all([
    fetch('comuns.json').then(r => r.json()),
    fetch('associazions.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : { a: [] }).catch(() => ({ a: [] })),
    fetch('strats.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))
  ]).then(([geo, as, st]) => {
    S = st || {};
    C = geo.c || []; A = Array.isArray(as.a) ? as.a : []; upd = as.agg || '';
    byC = {}; A.forEach(a => { if (a.c) (byC[a.c] = byC[a.c] || []).push(a); });
    draw(geo); renderPanel(); applyLayer();
  }).catch(() => { pan.textContent = T[L()].err; });
}
