/* Rêt Furlane – muri dai partners e agjende */
{
  const L = () => { const l = document.documentElement.dataset.lang; return l === 'it' || l === 'en' ? l : 'fur'; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safe = u => /^https:\/\//.test(String(u || '')) ? String(u) : '';
  const T = {
    fur: { all: 'Dutis', sport: 'Sport', cult: 'Culture', mus: 'Musiche', pro: 'Pro Loco', more: n => `Viôt dutis (${n})`,
      agEmpty: 'In chest moment no son apontaments in program. Tornait a viodi ca di pôc!', agMore: 'Plui informazions',
      mesi: ['Zen','Fev','Mar','Avr','Mai','Jug','Lui','Avo','Set','Otu','Nov','Dic'] },
    it: { all: 'Tutte', sport: 'Sport', cult: 'Cultura', mus: 'Musica', pro: 'Pro Loco', more: n => `Vedi tutte (${n})`,
      agEmpty: 'Al momento non ci sono appuntamenti in programma. Tornate a trovarci presto!', agMore: 'Più informazioni',
      mesi: ['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'] },
    en: { all: 'All', sport: 'Sport', cult: 'Culture', mus: 'Music', pro: 'Pro Loco', more: n => `See all (${n})`,
      agEmpty: 'There are no upcoming events at the moment. Check back soon!', agMore: 'More information',
      mesi: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'] }
  };
  const norm = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const cat = a => {
    const t = norm(a.n + ' ' + a.s + ' ' + a.g);
    if (/pro loco/.test(t)) return 'pro';
    const s = norm(a.s);
    if (s) {
      if (/music|bande|banda|coro|cor |orchestr/.test(s)) return 'mus';
      if (/cultur|associazion/.test(s)) return 'cult';
      return 'sport';
    }
    if (/music|bande|banda|coro|cor |orchestr/.test(t)) return 'mus';
    if (/cultur|associazion|fogol|ladin|club/.test(t)) return 'cult';
    return 'sport';
  };
  const STOP = /^(asd|aps|apd|ass|us|u|s|circ|cultur|ricr|cult|f|a|m|di|de|dal|la|il|l)$/;
  const initials = n => (String(n).replace(/[^\p{L}\d ]+/gu, ' ').split(/\s+/).filter(w => w && !/^\d+$/.test(w) && !STOP.test(w.toLowerCase())).slice(0, 2).map(w => w[0]).join('') || '?').toUpperCase();
  let A = [], NM = {}, filt = 'all', open = false;
  const small = window.matchMedia('(max-width:600px)');
  const LIMIT = () => small.matches ? 8 : 16;

  window.retLogo = img => {
    if (img.dataset.tried !== 'jpg') { img.dataset.tried = 'jpg'; img.src = img.src.replace(/\.png$/, '.jpg'); return; }
    const d = document.createElement('div'); d.className = 'pini'; d.textContent = img.dataset.ini; img.parentNode.replaceWith(d);
  };

  const renderWall = () => {
    if (!document.getElementById('pwall')) { renderNum(); return; }
    const t = T[L()];
    const counts = { all: A.length };
    A.forEach(a => { counts[a.k] = (counts[a.k] || 0) + 1; });
    document.getElementById('pfilt').innerHTML = ['all', 'sport', 'cult', 'mus', 'pro'].filter(k => counts[k])
      .map(k => `<button type="button" data-k="${k}" aria-pressed="${k === filt}">${esc(t[k])} · ${counts[k]}</button>`).join('');
    document.querySelectorAll('#pfilt button').forEach(b => b.addEventListener('click', () => { filt = b.dataset.k; open = false; renderWall(); }));
    const list = A.filter(a => filt === 'all' || a.k === filt);
    const shown = open ? list : list.slice(0, LIMIT());
    document.getElementById('pwall').innerHTML = shown.map(a => {
      const where = a.c ? NM[a.c] : a.cr;
      const soc = [safe(a.fb) && `<a href="${esc(safe(a.fb))}">Facebook</a>`, safe(a.ig) && `<a href="${esc(safe(a.ig))}">Instagram</a>`].filter(Boolean).join('');
      return `<li class="pcard"><div class="plogo"><img src="loghi/${esc(a.id)}.png" alt="" loading="lazy" data-ini="${esc(initials(a.n))}" onerror="retLogo(this)"></div>` +
        `<div><strong>${esc(a.n)}</strong><small>${esc([where, a.s].filter(Boolean).join(' · '))}</small>${soc ? `<div class="psoc">${soc}</div>` : ''}</div></li>`;
    }).join('');
    const mw = document.getElementById('pmorewrap');
    mw.hidden = open || list.length <= LIMIT();
    document.getElementById('pmore').textContent = t.more(list.length);
  };
  const pm = document.getElementById('pmore'); if (pm) pm.addEventListener('click', () => { open = true; renderWall(); });
  const renderNum = () => {
    const h = document.getElementById('hnum'); if (!h) return;
    const nc = new Set(A.filter(a => a.c).map(a => a.c)).size;
    h.innerHTML = L() === 'it'
      ? `<div><b>${A.length}</b><span>associazioni</span></div><div><b>${nc}</b><span>Comuni</span></div>`
      : L() === 'en' ? `<div><b>${A.length}</b><span>associations</span></div><div><b>${nc}</b><span>municipalities</span></div>`
      : `<div><b>${A.length}</b><span>associazions</span></div><div><b>${nc}</b><span>Comuns</span></div>`;
  };

  let G = [];
  const renderAg = () => {
    const t = T[L()];
    const today = new Date().toISOString().slice(0, 10);
    const lim = Number((document.getElementById('agjlist') || {}).dataset?.limit || 50);
    const up = G.filter(e => e.d >= today).slice(0, lim);
    const el = document.getElementById('agjlist');
    if (!el) return;
    if (!up.length) { el.innerHTML = `<li class="agempty" style="display:block">${esc(t.agEmpty)}</li>`; return; }
    el.innerHTML = up.map(e => {
      const [y, m, d] = e.d.split('-');
      const title = L() === 'it' ? (e.it || e.fur) : e.fur;
      const link = safe(e.link);
      const img = /^agjende\/[\w.\-]+$/.test(String(e.img || '')) ? e.img : safe(e.img);
      return `<li class="${img ? 'conimg' : ''}"><div class="agd"><b>${Number(d)}</b><span>${esc(t.mesi[Number(m) - 1])} ${esc(y)}</span></div><div>` +
        `<h3>${esc(title)}</h3><p>${esc([e.h, e.luc, e.org].filter(Boolean).join(' · '))}</p>` +
        (e.desc ? `<p class="agdesc">${esc(e.desc)}</p>` : '') +
        (link ? `<a href="${esc(link)}">${esc(t.agMore)}</a>` : '') + `</div>` +
        (img ? `<a class="agimg" href="${esc(img)}" target="_blank" rel="noopener"><img src="${esc(img)}" alt="${esc(title)}" loading="lazy" onerror="this.closest('.agimg').remove()"></a>` : '') + `</li>`;
    }).join('');
  };

  document.addEventListener('ret-lang', () => { renderWall(); renderAg(); });
  Promise.all([
    fetch('comuns.json').then(r => r.json()).catch(() => ({ c: [] })),
    fetch('associazions.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : { a: [] }).catch(() => ({ a: [] }))
  ]).then(([geo, as]) => {
    (geo.c || []).forEach(c => { NM[c.id] = c.f || c.n; });
    A = (Array.isArray(as.a) ? as.a : []).map(a => ({ ...a, k: cat(a), id: a.id || norm(a.n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }))
      .sort((x, y) => norm(x.n).localeCompare(norm(y.n)));
    renderWall();
  });
  fetch('agjende.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : []).catch(() => []).then(d => { G = Array.isArray(d) ? d : []; renderAg(); });
}
