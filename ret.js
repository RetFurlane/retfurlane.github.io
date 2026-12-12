/* Rêt Furlane – lenghe, novitâts, dissen de rêt */
{
  const root = document.documentElement;
  const svg = document.getElementById('net');
  const newsEl = document.getElementById('newslist');
  const NLIM = newsEl && newsEl.dataset.limit ? Number(newsEl.dataset.limit) : 0;
  const MESI = {
    fur: ['Zenâr','Fevrâr','Març','Avrîl','Mai','Jugn','Lui','Avost','Setembar','Otubar','Novembar','Dicembar'],
    it: ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'],
    en: ['January','February','March','April','May','June','July','August','September','October','November','December']
  };
  const CATS = { fur: ['Sport','Culture','Musiche','Pro Loco'], it: ['Sport','Cultura','Musica','Pro Loco'], en: ['Sport','Culture','Music','Pro Loco'] };
  const TXT = {
    fur: { ig: 'Instagram', see: 'Viôt il post', inFur: 'par furlan', empty: 'Lis novitâts a rivaran ca di pôc.' },
    it: { ig: 'Instagram', see: 'Vedi il post', inFur: 'in friulano', empty: 'Le novità arriveranno a breve.' },
    en: { ig: 'Instagram', see: 'See the post', inFur: 'in Friulian', empty: 'News coming soon.' }
  };
  const small = window.matchMedia('(max-width:600px)');
  const PAGE = () => (small.matches ? 3 : 6);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl = u => /^(https:\/\/|assets\/)/.test(String(u || '')) ? String(u) : '';
  let lang = 'fur';
  let shown = NLIM || PAGE();
  let news = [];
  try { const s = localStorage.getItem('ret-lang'); if (s === 'it' || s === 'fur' || s === 'en') lang = s; } catch (e) {}

  const fmt = d => {
    const [y, m, day] = String(d).split('-');
    const mo = MESI[lang][Number(m) - 1] || '';
    if (day) return lang === 'fur' ? `${Number(day)} di ${mo} dal ${y}` : `${Number(day)} ${mo} ${y}`;
    return lang === 'fur' ? `${mo} dal ${y}` : `${mo} ${y}`;
  };

  const renderNews = () => {
    const list = newsEl;
    if (!list) return;
    const T = TXT[lang];
    const items = news.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (!items.length) { list.innerHTML = `<li class="empty">${esc(T.empty)}</li>`; return; }
    list.innerHTML = items.slice(0, shown).map(n => {
      const own = n[lang];
      const t = own || n.fur || {};
      const img = safeUrl(n.img);
      const link = safeUrl(n.link);
      const thumb = img
        ? `<img src="${esc(img)}" alt="" loading="lazy">`
        : `<img class="mark" src="logo.png" alt="">`;
      const tags = (n.src === 'ig' ? `<span class="tag">${esc(T.ig)}</span>` : '') +
        (!own && lang !== 'fur' ? `<span class="tag">${esc(T.inFur)}</span>` : '');
      return `<li class="card"><div class="thumb">${thumb}</div><div class="body">` +
        `<div class="meta"><time datetime="${esc(n.date)}">${esc(fmt(n.date))}</time>${tags}</div>` +
        `<h3>${esc(t.t)}</h3>${t.x ? `<p>${esc(t.x)}</p>` : ''}` +
        (link ? `<a class="more" href="${esc(link)}">${esc(T.see)}</a>` : '') +
        `</div></li>`;
    }).join('');
    const mw = document.getElementById('morewrap'); if (mw) mw.hidden = NLIM > 0 || items.length <= shown;
  };

  const draw = () => {
    if (!svg) return;
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !H) return;
    let seed = 11;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const cx = W / 2, cy = H / 2;
    const dx = Math.min(W * 0.31, 280), dy = H * 0.27;
    const r = Math.max(34, Math.min(W * 0.14, H * 0.24, 96));
    const hubR = Math.max(46, Math.min(Math.min(W, H) * 0.2, 92));
    const cats = [[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx, sy], i) => ({ x: cx + sx * dx, y: cy + sy * dy, sx, sy, i }));
    const small = [];
    let lines = '', hubs = '', dots = '', labels = '';
    cats.forEach(c => {
      const n = W < 520 ? 6 : 9;
      const base = c.sx < 0 ? Math.PI : 0;
      for (let k = 0; k < n; k++) {
        const a = base + (rnd() - 0.5) * 1.9;
        const d = r * (0.62 + rnd() * 0.45);
        const x = Math.max(9, Math.min(W - 9, c.x + Math.cos(a) * d));
        const y = Math.max(9, Math.min(H - 9, c.y + Math.sin(a) * d));
        small.push({ x, y, c: c.i, rad: 3 + rnd() * 3.5, gold: rnd() < 0.35 });
        lines += `<line class="l" x1="${c.x}" y1="${c.y}" x2="${x}" y2="${y}"/>`;
      }
    });
    const link = (a, b) => {
      const A = small.filter(s => s.c === a).sort((p, q) => Math.abs(p.y - cats[b].y) - Math.abs(q.y - cats[b].y)).slice(0, 2);
      const B = small.filter(s => s.c === b);
      A.forEach(p => {
        let best = B[0], bd = Infinity;
        B.forEach(q => { const dd = (p.x - q.x) ** 2 + (p.y - q.y) ** 2; if (dd < bd) { bd = dd; best = q; } });
        if (best) lines += `<line class="x" x1="${p.x}" y1="${p.y}" x2="${best.x}" y2="${best.y}"/>`;
      });
    };
    link(0, 2); link(1, 3);
    cats.forEach(c => {
      hubs += `<line class="h" x1="${c.x}" y1="${c.y}" x2="${cx}" y2="${cy}"/><line class="f" x1="${c.x}" y1="${c.y}" x2="${cx}" y2="${cy}"/>`;
    });
    small.forEach(s => {
      dots += `<circle cx="${s.x}" cy="${s.y}" r="${s.rad}" fill="${s.gold ? '#e3a72f' : '#ffffff'}"/>`;
    });
    cats.forEach(c => {
      dots += `<circle cx="${c.x}" cy="${c.y}" r="15" fill="#ffffff"/><circle cx="${c.x}" cy="${c.y}" r="7" fill="#e3a72f"/>`;
      const ly = c.sy < 0 ? c.y - 27 : c.y + 42;
      labels += `<text class="lab" x="${c.x}" y="${ly}" text-anchor="middle">${esc(CATS[lang][c.i])}</text>`;
    });
    const hub = `<circle cx="${cx}" cy="${cy}" r="${hubR + 7}" fill="#ffffff"/>` +
      `<image href="logo.png" x="${cx - hubR}" y="${cy - hubR}" width="${hubR * 2}" height="${hubR * 2}"/>`;
    svg.innerHTML = lines + hubs + dots + hub + labels;
    svg.setAttribute('aria-label', lang === 'fur'
      ? 'Il logo de Rêt Furlane tal mieç, colegât a associazions di sport, culture, musiche e Pro Loco'
      : lang === 'en' ? 'The Rêt Furlane logo in the centre, connected to sports, culture, music and Pro Loco associations'
      : 'Il logo della Rêt Furlane al centro, collegato ad associazioni di sport, cultura, musica e Pro Loco');
  };

  const setLang = l => {
    lang = l;
    root.dataset.lang = l;
    root.lang = l;
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
    try { localStorage.setItem('ret-lang', l); } catch (e) {}
    const cp = document.getElementById('copied'); if (cp) cp.textContent = '';
    renderNews();
    draw();
    document.dispatchEvent(new Event('ret-lang'));
  };

  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));
  const mb = document.getElementById('more'); if (mb) mb.addEventListener('click', () => { shown += PAGE(); renderNews(); });
  if (!NLIM) { try { small.addEventListener('change', () => { shown = PAGE(); renderNews(); }); } catch (e) {} }

  const cb = document.getElementById('copy'); if (cb) cb.addEventListener('click', async () => {
    const out = document.getElementById('copied');
    try {
      await navigator.clipboard.writeText('retfurlane@gmail.com');
      out.textContent = lang === 'fur' ? 'Copiade' : lang === 'en' ? 'Copied' : 'Copiata';
    } catch (e) {
      out.textContent = lang === 'fur' ? 'Copiile a man' : lang === 'en' ? 'Copy it by hand' : 'Copiala a mano';
    }
  });

  const ro = new ResizeObserver(draw);
  if (svg) ro.observe(svg);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  setLang(lang);

  if (newsEl) fetch('novitats.json', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : [])
    .then(d => { news = Array.isArray(d) ? d : []; renderNews(); })
    .catch(() => renderNews());
}
