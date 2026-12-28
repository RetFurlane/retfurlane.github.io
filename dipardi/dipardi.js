/* Dì par dì – al lei edizions.json e l'edizion dal dì (edizions/AAAA-MM-DD.json) e al dissegne la pagjine */
{
  const SEZ = {friul:'Friûl',italie:'Italie e politiche',mont:'Mont e gjeopolitiche',economie:'Economie e lavôr',scuele:'Scuele e universitât',ambient:'Ambient',culture:'Culture e lenghe',storie:'Storie',sport:'Sport',spetacul:'Spetacul'};
  const CURT = {friul:'Friûl',italie:'Italie',mont:'Mont',economie:'Economie',scuele:'Scuele',ambient:'Ambient',culture:'Culture',storie:'Storie',sport:'Sport',spetacul:'Spetacul'};
  const DIS = ['Domenie','Lunis','Martars','Miercus','Joibe','Vinars','Sabide'];
  const MES = ['Zenâr','Fevrâr','Març','Avrîl','Mai','Jugn','Lui','Avost','Setembar','Otubar','Novembar','Dicembar'];
  const $ = i => document.getElementById(i);
  const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; e.append(...k.filter(x => x != null)); return e; };
  const lk = (h, c, ...k) => { const a = el('a', c, ...k); a.href = h; return a; };
  const data = d => { const [y, m, g] = d.split('-').map(Number); const w = DIS[new Date(y, m - 1, g).getDay()]; return g === 1 ? `${w} prin di ${MES[m - 1]} dal ${y}` : `${w} ai ${g} di ${MES[m - 1]} dal ${y}`; };
  const get = f => fetch(f, {cache: 'no-cache'}).then(r => { if (!r.ok) throw 0; return r.json(); });
  let geo = [], eds = [], cur = null, mont = null, foto = [];

  /* ---- une imagjin par ogni gnove: foto di archivi, mape, numar o risultât ---- */
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (t, at, txt) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; };
  const MW = 20000, mx = l => (l + 180) / 360 * MW, my = a => MW / 2 - MW / (2 * Math.PI) * Math.log(Math.tan(Math.PI / 4 + a * Math.PI / 360));
  const vista = (cx, cy, w, h, ar) => { if (w / h < ar) w = h * ar; else h = w / ar; return [cx - w / 2, cy - h / 2, w, h]; };
  const pont = (s, x, y, u, n, dir) => {
    s.append(sv('circle', {cx: x, cy: y, r: u * 1.15, class: 'ip', 'stroke-width': u * .7}));
    if (n) s.append(sv('text', {x: x + (dir < 0 ? -u * 2.3 : u * 2.3), y: y + u * 1.35, 'font-size': u * 4.2, 'stroke-width': u * .9, 'text-anchor': dir < 0 ? 'end' : 'start'}, n));
  };
  const mapeMont = (im, ar) => {
    const on = new Set(im.p || []), sel = mont.filter(c => on.has(c.i)), L = im.l || [];
    let b = [1e9, 1e9, -1e9, -1e9];
    const add = (x, y, X, Y) => { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], X), Math.max(b[3], Y)]; };
    if (im.z && L.length) { const g = im.z / 360 * MW / 2; L.forEach(p => add(mx(p[2]) - g, my(p[1]) - g * .6, mx(p[2]) + g, my(p[1]) + g * .6)); }
    else { sel.forEach(c => add(...c.b)); L.forEach(p => add(mx(p[2]), my(p[1]), mx(p[2]), my(p[1]))); }
    if (b[0] > b[2]) return null;
    const v = vista((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.max((b[2] - b[0]) * 1.7, 520), Math.max((b[3] - b[1]) * 1.6, 290), ar);
    const s = sv('svg', {viewBox: v.join(' '), 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid slice'}), u = v[2] / 100;
    mont.forEach(c => { if (c.b[0] < v[0] + v[2] * 1.2 && c.b[2] > v[0] - v[2] * .2 && c.b[1] < v[1] + v[3] * 1.2 && c.b[3] > v[1] - v[3] * .2) s.append(sv('path', {d: c.d, class: on.has(c.i) ? 'ion' : '', 'stroke-width': u * .16})); });
    L.forEach(p => pont(s, mx(p[2]), my(p[1]), u, p[0], mx(p[2]) > v[0] + v[2] * .62 ? -1 : 1));
    if (im.n && sel.length && !L.some(p => p[0] === im.n)) s.append(sv('text', {x: v[0] + u * 4, y: v[1] + v[3] - u * 4.5, 'font-size': u * 6.4, 'stroke-width': u, class: 'in'}, im.n));
    return s;
  };
  const mapeFriul = (l, ar) => {
    const c = geo.find(x => x.f === l); if (!c) return null;
    const v = vista(c.x, c.y, 330, 240, ar), u = v[2] / 100, s = sv('svg', {viewBox: v.join(' '), 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid slice'});
    geo.forEach(x => s.append(sv('path', {d: x.d, class: x === c ? 'ion' : '', 'stroke-width': u * .25})));
    pont(s, c.x, c.y, u, l, 1);
    const k = u * 24 / 1000, m = sv('g', {transform: `translate(${v[0] + v[2] - u * 27} ${v[1] + v[3] - u * 29}) scale(${k})`, class: 'ins'});
    geo.forEach(x => m.append(sv('path', {d: x.d, 'stroke-width': 0})));
    m.append(sv('circle', {cx: c.x, cy: c.y, r: 42, class: 'ig'})); s.append(m);
    return s;
  };
  const imagjin = g => {
    let im = g.img || {};
    const f = el('figure', 'dpi');
    if (g.pont) { f.classList.add('ipt'); f.append(el('span', '', g.pont.a), el('b', '', String(g.pont.ap)), el('span', '', g.pont.b), el('b', '', String(g.pont.bp))); return f; }
    if (im.t === 'foto') {
      const x = foto.find(y => y.f === im.f);
      if (x) { const p = el('img'); p.src = '../foto/' + x.f + '-m.jpg'; p.alt = ''; p.loading = 'lazy'; f.append(p, el('figcaption', '', x.n + ' · foto di archivi' + (x.a ? ' · ' + x.a : ''))); return f; }
      im = {};
    }
    if (im.t === 'numar') { f.classList.add('inu'); f.append(el('b', String(im.v).length > 6 ? 'lun' : '', String(im.v)), el('span', '', im.x || '')); return f; }
    const fas = im.t === 'mape' && mont ? ar => mapeMont(im, ar) : g.lucs?.length ? ar => mapeFriul(g.lucs[0], ar) : null;
    if (fas && fas(1.78)) f.mape = fas; else { f.classList.add('inu'); f.append(el('b', 'lun', CURT[g.sez])); }
    if (g.an) f.append(el('span', 'ian', String(g.an)));
    return f;
  };

  const mapis = () => document.querySelectorAll('.dpi').forEach(f => { if (!f.mape) return; const s = f.mape(f.clientWidth / (f.clientHeight || 1) || 1.78); f.querySelector('svg')?.remove(); f.prepend(s); });

  const gnove = (g, big) => {
    const a = el('article', 'dpn' + (big ? ' b' : '')); a.id = g.id;
    const k = g.lucs?.length ? el('p', 'dpk', g.lucs.join(' · ')) : null;
    const f = el('p', 'dpf', el('span', '', g.fonts.length > 1 ? 'Fonts:' : 'Font:'), ...g.fonts.filter(x => /^https:\/\//.test(x.u)).map(x => lk(x.u, '', x.n)));
    a.append(imagjin(g), el('div', 'dpt', k, el('h3', '', g.titul), big ? el('p', 'cu', g.curt) : null, ...g.test.map(p => el('p', '', p)), f));
    return a;
  };

  const mape = gn => {
    const by = new Map();
    gn.forEach(g => (g.lucs || []).forEach(l => { if (!by.has(l)) by.set(l, []); by.get(l).push(g.id); }));
    const on = geo.filter(c => by.has(c.f)), ns = 'http://www.w3.org/2000/svg', mp = $('mp');
    $('geo').replaceChildren(...geo.map(c => { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', c.d); if (by.has(c.f)) p.setAttribute('class', 'on'); else if (!c.u) p.setAttribute('class', 'o'); return p; }));
    mp.querySelectorAll('.pin,.dot').forEach(e => e.remove());
    $('mcap').textContent = on.length ? 'Lis gnovis di vuê sul teritori' : 'Il Friûl';
    const H = mp.clientHeight || 500, last = {l: -99, r: -99};
    on.sort((a, b) => a.y - b.y).forEach(c => {
      const side = c.x > 640 ? 'l' : 'r', y = Math.max(c.y / 1090 * H, last[side] + 36); last[side] = y;
      const d = el('span', 'dot'); d.style.left = c.x / 10 + '%'; d.style.top = c.y / 10.9 + '%';
      const k = by.get(c.f).length, p = lk('#' + by.get(c.f)[0], 'pin' + (side === 'l' ? ' l' : ''), c.f + (k > 1 ? ' · ' + k : ''));
      p.style.left = c.x / 10 + '%'; p.style.top = y / H * 100 + '%';
      mp.append(d, p);
    });
  };

  const show = e => {
    cur = e;
    const gn = e.gnovis.filter(g => SEZ[g.sez]), ord = Object.keys(SEZ), lead = gn.find(g => g.prime) || gn[0];
    $('when').textContent = data(e.date) + (e.ore ? ' · aes ' + e.ore : '');
    $('lt').replaceChildren(lk('#' + lead.id, '', lead.titul));
    $('lc').textContent = lead.curt;
    const top = ord.map(s => gn.find(x => x.sez === s && x !== lead)).filter(Boolean);
    $('tit').replaceChildren(...top.slice(0, 7).map(g => el('li', '', lk('#' + g.id, '', el('span', '', CURT[g.sez]), el('b', '', g.titul)))));
    const act = ord.filter(s => gn.some(g => g.sez === s));
    $('nav').replaceChildren(...act.map(s => lk('#s-' + s, '', CURT[s])));
    $('gnovis').replaceChildren(...act.map((s, i) => {
      const l = gn.filter(g => g.sez === s).sort((a, b) => (b.prime ? 1 : 0) - (a.prime ? 1 : 0)), odd = l.length % 2;
      const w = el('div', 'wrap', el('h2', '', SEZ[s]));
      if (s === 'economie' && e.numars?.length) w.append(el('dl', 'dpnum', ...e.numars.map(n => el('div', '', el('dt', '', n.n), el('dd', '', n.v, el('small', '', n.d || ''))))), el('p', 'mapnote', e.numars_nn || ''));
      w.append(el('div', 'dpg', ...l.map((g, j) => gnove(g, odd && j === 0))));
      const x = el('section', 'band dps' + (i % 2 ? '' : ' pale'), w); x.id = 's-' + s; return x;
    }));
    $('edizions').classList.toggle('pale', act.length % 2 === 0);
    mape(gn); mapis();
    $('eds').replaceChildren(...eds.slice(0, 60).map(x => { const b = el('button', '', el('span', '', data(x.d)), x.t); b.type = 'button'; if (x.d === e.date) b.setAttribute('aria-current', 'true'); b.addEventListener('click', () => { location.hash = 'ed-' + x.d; }); return el('li', '', b); }));
    if (eds.length > 7 && !$('dut')) { const b = el('button', 'btn blu dpdut', 'Dutis lis edizions'); b.id = 'dut'; b.type = 'button'; b.addEventListener('click', () => { $('eds').classList.add('dut'); b.remove(); }); $('eds').after(b); }
  };

  const vai = async () => {
    if (location.hash === '#cemut') { location.replace('cemut.html'); return; }
    const m = location.hash.match(/^#ed-(\d{4}-\d{2}-\d{2})$/), d = m && eds.some(x => x.d === m[1]) ? m[1] : cur && !m ? cur.date : eds[0].d;
    if (cur?.date !== d) show(await get('edizions/' + d + '.json'));
    if (m) $('when').scrollIntoView();
    else if (location.hash.length > 1) $(location.hash.slice(1))?.scrollIntoView();
  };

  (async () => {
    try {
      [eds, geo, mont, foto] = await Promise.all([get('edizions.json'), get('friul.json').catch(() => []), get('mont.json').catch(() => null), get('foto.json').catch(() => [])]);
      eds.sort((a, b) => b.d.localeCompare(a.d));
      await vai();
      addEventListener('hashchange', () => vai().catch(() => {}));
      let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { mape(cur.gnovis); mapis(); }, 150); });
    } catch {
      $('when').textContent = 'La edizion di vuê no si è cjamade';
      $('gnovis').replaceChildren(el('p', 'empty', 'No rivìn a cjamâ lis gnovis in chest moment. Torne a provâ ca di pôc.'));
    }
  })();
}
