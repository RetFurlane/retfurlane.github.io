/* Rêt Furlane – pagjine ACLiF: mape e listis dai Comuns */
if (document.getElementById('amap')) {
  const svg = document.getElementById('amap');
  const tip = document.getElementById('atip');
  const wrap = document.getElementById('awrap');
  const pan = document.getElementById('apan');
  const inp = document.getElementById('acir');
  const L = () => { const l = document.documentElement.dataset.lang; return l === 'it' || l === 'en' ? l : 'fur'; };
  const T = {
    fur: { si: 'Al è te ACLiF', no: 'Furlanofon: nol à ancjemò aderît ae ACLiF', fu: 'Fûr dal teritori furlanofon', x: 'Siere' },
    it: { si: "È nell'ACLiF", no: "Friulanofono: non ha ancora aderito all'ACLiF", fu: 'Fuori dal territorio friulanofono', x: 'Chiudi' },
    en: { si: 'ACLiF member', no: 'Friulian-speaking: not yet an ACLiF member', fu: 'Outside the Friulian-speaking area', x: 'Close' }
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const nm = c => L() === 'it' ? c.n : (c.f || c.n);
  let C = [], ON = new Set(), FU = new Set(), sel = null;
  const st = id => ON.has(id) ? 'si' : FU.has(id) ? 'no' : 'fu';

  const show = () => {
    const c = C.find(x => x.id === sel);
    if (!c) { pan.hidden = true; return; }
    const s = st(c.id);
    pan.hidden = false;
    pan.innerHTML = `<h3>${esc(nm(c))}</h3><p class="ast ${s}">${esc(T[L()][s])}</p><button type="button" class="back">${esc(T[L()].x)}</button>`;
    pan.querySelector('.back').addEventListener('click', () => pick(null));
  };
  const pick = id => {
    sel = id;
    svg.querySelectorAll('path.sel').forEach(p => p.classList.remove('sel'));
    if (id) { const p = svg.querySelector(`path[data-id="${id}"]`); if (p) { p.classList.add('sel'); p.parentNode.appendChild(p); } }
    show();
  };
  document.querySelectorAll('.amiss button, .azone button').forEach(b => b.addEventListener('click', () => {
    pick(b.dataset.id);
    if (window.innerWidth < 860) wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));

  svg.addEventListener('click', e => { const p = e.target.closest('path'); if (p) pick(p.dataset.id === sel ? null : p.dataset.id); });
  svg.addEventListener('mousemove', e => {
    const p = e.target.closest('path');
    if (!p) { tip.style.opacity = 0; return; }
    const c = C.find(x => x.id === p.dataset.id); const r = wrap.getBoundingClientRect();
    tip.textContent = nm(c);
    tip.style.left = `${e.clientX - r.left}px`; tip.style.top = `${e.clientY - r.top}px`; tip.style.opacity = 1;
  });
  svg.addEventListener('mouseleave', () => { tip.style.opacity = 0; });

  inp.addEventListener('input', () => {
    const q = norm(inp.value);
    svg.querySelectorAll('path.hit').forEach(p => p.classList.remove('hit'));
    document.querySelectorAll('.azone li, .amiss li').forEach(li => { li.hidden = false; });
    document.querySelectorAll('.azone').forEach(d => { d.hidden = false; d.open = false; });
    if (!q) return;
    const ok = c => norm(c.f || c.n).includes(q) || norm(c.n).includes(q);
    const exact = C.find(c => norm(c.f || '') === q || norm(c.n) === q);
    if (exact) pick(exact.id);
    if (q.length < 2) return;
    C.filter(ok).forEach(c => { const p = svg.querySelector(`path[data-id="${c.id}"]`); if (p) p.classList.add('hit'); });
    document.querySelectorAll('.azone, .amiss').forEach(box => {
      let any = false;
      box.querySelectorAll('li').forEach(li => { const c = C.find(x => x.id === li.firstChild.dataset.id); const m = c && ok(c); li.hidden = !m; any = any || m; });
      if (box.matches('.azone')) { box.hidden = !any; box.open = any; }
    });
  });
  document.addEventListener('ret-lang', () => { if (sel) show(); });

  Promise.all([fetch('comuns.json').then(r => r.json()), fetch('strats.json').then(r => r.json())]).then(([geo, s]) => {
    C = geo.c || []; ON = new Set((s.aclif || {}).ids || []); FU = new Set((s.furlanofon || {}).ids || []);
    svg.setAttribute('viewBox', `0 0 ${geo.w} ${geo.h}`);
    svg.innerHTML = C.map(c => `<path d="${c.d}" data-id="${esc(c.id)}" class="${st(c.id)}"></path>`).join('');
  }).catch(() => {});
}
