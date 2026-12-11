/* Rêt Furlane – pagjine dai Comuns de ACLiF */
{
  const svg = document.getElementById('amap');
  if (svg) {
    Promise.all([fetch('comuns.json').then(r => r.json()), fetch('strats.json').then(r => r.json())]).then(([geo, st]) => {
      const on = new Set((st.aclif || {}).ids || []); const fu = new Set((st.furlanofon || {}).ids || []);
      svg.setAttribute('viewBox', `0 0 ${geo.w} ${geo.h}`);
      svg.innerHTML = (geo.c || []).map(c => `<path d="${c.d}"${on.has(c.id) ? ' class="on"' : fu.has(c.id) ? ' class="no"' : ''}><title>${(c.f || c.n).replace(/[<&]/g, '')}</title></path>`).join('');
    }).catch(() => {});
  }
  const inp = document.getElementById('acir');
  if (inp) {
    const norm = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
    inp.addEventListener('input', () => {
      const q = norm(inp.value);
      document.querySelectorAll('.azone li').forEach(li => { li.hidden = !!q && !li.dataset.q.replace(/ /g, '').includes(q) && !li.dataset.q.split(' ').some(w => w.includes(q)); });
      document.querySelectorAll('.azone').forEach(z => { z.hidden = !!q && !z.querySelector('li:not([hidden])'); });
    });
  }
}
