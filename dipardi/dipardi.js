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
  let geo = [], eds = [], cur = null;

  const gnove = (g, big, bigSez) => {
    const a = el('article', 'dpn' + (big ? ' b' : '')); a.id = g.id;
    const k = g.lucs?.length ? el('p', 'dpk', g.lucs.join(' · ')) : null;
    const h = el('h3', '', g.titul);
    const pt = g.pont ? el('div', 'dppt', el('span', '', g.pont.a), el('b', '', String(g.pont.ap)), el('span', '', g.pont.b), el('b', '', String(g.pont.bp))) : null;
    const an = g.an ? el('p', 'dpan', String(g.an)) : null;
    const t = g.test.map(p => el('p', '', p));
    const f = el('p', 'dpf', el('span', '', g.fonts.length > 1 ? 'Fonts:' : 'Font:'), ...g.fonts.filter(x => /^https:\/\//.test(x.u)).map(x => lk(x.u, '', x.n)));
    if (big) a.append(el('div', '', k, an, h, el('p', 'cu', g.curt), pt), el('div', '', ...t, f));
    else a.append(...[k, an, h, pt, ...t, f].filter(Boolean));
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
    mape(gn);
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
      [eds, geo] = await Promise.all([get('edizions.json'), get('friul.json').catch(() => [])]);
      eds.sort((a, b) => b.d.localeCompare(a.d));
      await vai();
      addEventListener('hashchange', () => vai().catch(() => {}));
      let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => mape(cur.gnovis), 150); });
    } catch {
      $('when').textContent = 'La edizion di vuê no si è cjamade';
      $('gnovis').replaceChildren(el('p', 'empty', 'No rivìn a cjamâ lis gnovis in chest moment. Torne a provâ ca di pôc.'));
    }
  })();
}
