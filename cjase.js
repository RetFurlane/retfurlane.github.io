/* Rêt Furlane – pagjine iniziâl: la rêt dissegnade sul Friûl, numars, setôrs e muri des associazions */
{
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
  const SEAT = '030129'; // Udin: sede de Rêt (Riçs)
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* centri di un Comun: il baricentri dal toc plui grant dal so contorn */
  const centre = d => {
    let best = null;
    String(d).split(/(?=M)/).forEach(sub => {
      const p = (sub.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
      const n = Math.floor(p.length / 2); if (n < 3) return;
      const ox = p[0], oy = p[1]; // calcul relatîf al prin pont, cul ôr sierât
      let a = 0, cx = 0, cy = 0;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const x0 = p[2 * i] - ox, y0 = p[2 * i + 1] - oy, x1 = p[2 * j] - ox, y1 = p[2 * j + 1] - oy;
        const k = x0 * y1 - x1 * y0; a += k; cx += (x0 + x1) * k; cy += (y0 + y1) * k;
      }
      if (Math.abs(a) > 1e-6) { const A = a / 2; const c = { x: ox + cx / (6 * A), y: oy + cy / (6 * A), a: Math.abs(A) }; if (!best || c.a > best.a) best = c; }
    });
    return best;
  };
  const bbox = ds => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    ds.forEach(d => { const p = (String(d).match(/-?\d+(?:\.\d+)?/g) || []).map(Number); for (let i = 0; i + 1 < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } });
    return { x0, y0, x1, y1 };
  };

  const drawMap = (geo, strats, A) => {
    const svg = document.getElementById('heromap'); if (!svg) return;
    const fu = new Set(((strats || {}).furlanofon || {}).ids || []);
    const on = new Set(A.map(a => a.c).filter(Boolean));
    const C = geo.c || [];
    const terr = C.filter(c => fu.has(c.id));
    const b = bbox((terr.length ? terr : C).map(c => c.d));
    const pad = 24;
    svg.setAttribute('viewBox', `${b.x0 - pad} ${b.y0 - pad} ${b.x1 - b.x0 + pad * 2} ${b.y1 - b.y0 + pad * 2}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    // nodi: un par ogni Comun cun associazions
    const N = C.filter(c => on.has(c.id)).map(c => ({ id: c.id, ...centre(c.d) })).filter(n => isFinite(n.x));
    // rêt: arbul minim (dut colegât) + il vicin plui dongje
    const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
    const E = new Set(); const key = (i, j) => i < j ? `${i}-${j}` : `${j}-${i}`;
    if (N.length > 1) {
      const inT = new Array(N.length).fill(false); const best = new Array(N.length).fill(Infinity); const par = new Array(N.length).fill(-1);
      best[0] = 0;
      for (let k = 0; k < N.length; k++) {
        let u = -1; for (let i = 0; i < N.length; i++) if (!inT[i] && (u < 0 || best[i] < best[u])) u = i;
        inT[u] = true; if (par[u] >= 0) E.add(key(u, par[u]));
        for (let v = 0; v < N.length; v++) if (!inT[v]) { const d = dist(N[u], N[v]); if (d < best[v]) { best[v] = d; par[v] = u; } }
      }
      N.forEach((n, i) => {
        const o = N.map((m, j) => [dist(n, m), j]).filter(([, j]) => j !== i).sort((x, y) => x[0] - y[0]);
        if (o[1] && o[1][0] < 140) E.add(key(i, o[1][1]));
      });
    }
    const lines = [...E].map((k, n) => {
      const [i, j] = k.split('-').map(Number);
      return `<line pathLength="1" style="--d:${(0.4 + n * 0.035).toFixed(2)}s" x1="${N[i].x.toFixed(1)}" y1="${N[i].y.toFixed(1)}" x2="${N[j].x.toFixed(1)}" y2="${N[j].y.toFixed(1)}"/>`;
    }).join('');
    const dots = N.map((n, i) => {
      const seat = n.id === SEAT;
      return `<g class="nd${seat ? ' seat' : ''}" style="--d:${(0.2 + i * 0.03).toFixed(2)}s"><circle class="halo" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${seat ? 22 : 13}"/><circle class="dot" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${seat ? 7 : 4.6}"/></g>`;
    }).join('');
    svg.innerHTML =
      `<g class="cm">${C.map(c => `<path class="${fu.has(c.id) ? 'fu' : 'ot'}${on.has(c.id) ? ' on' : ''}" d="${c.d}"/>`).join('')}</g>` +
      `<g class="ln">${lines}</g><g class="nds">${dots}</g>`;
    requestAnimationFrame(() => svg.classList.add(calm ? 'done' : 'go'));
  };

  const fill = A => {
    const nc = new Set(A.filter(a => a.c).map(a => a.c)).size;
    const fa = document.getElementById('f-as'); if (fa && A.length) fa.textContent = A.length;
    const fc = document.getElementById('f-co'); if (fc && nc) fc.textContent = nc;
  };

  const wall = A => {
    const u1 = document.getElementById('muri'), u2 = document.getElementById('muri2'); if (!u1 || !A.length) return;
    const li = a => `<li title="${esc(a.n)}"><img src="loghi/${esc(a.id)}.png" alt="${esc(a.n)}" loading="lazy" onerror="if(!this.dataset.t){this.dataset.t=1;this.src=this.src.replace(/\\.png$/,'.jpg')}else{this.closest('li').remove()}"></li>`;
    const L = A.filter(a => a.id).slice().sort((x, y) => norm(x.n).localeCompare(norm(y.n)));
    const half = u2 ? Math.ceil(L.length / 2) : L.length;
    const put = (ul, part) => { const h = part.map(li).join(''); ul.innerHTML = h + h.replace(/<li /g, '<li aria-hidden="true" '); };
    put(u1, L.slice(0, half)); if (u2) put(u2, L.slice(half));
  };

  Promise.all([
    fetch('comuns.json').then(r => r.json()).catch(() => ({ c: [] })),
    fetch('strats.json').then(r => r.json()).catch(() => ({})),
    fetch('associazions.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : { a: [] }).catch(() => ({ a: [] }))
  ]).then(([geo, strats, as]) => {
    const A = (Array.isArray(as.a) ? as.a : []).map(a => ({ ...a, k: cat(a), id: a.id || norm(a.n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));
    drawMap(geo, strats, A); fill(A); wall(A);
  });
}
