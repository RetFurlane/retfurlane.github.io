/* Rêt Furlane – mape piçule te pagjine iniziâl */
{
  const svg = document.getElementById('hmap');
  if (svg) {
    Promise.all([
      fetch('comuns.json').then(r => r.json()),
      fetch('associazions.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : { a: [] }).catch(() => ({ a: [] }))
    ]).then(([geo, as]) => {
      const on = new Set((as.a || []).map(a => a.c).filter(Boolean));
      svg.setAttribute('viewBox', `0 0 ${geo.w} ${geo.h}`);
      svg.innerHTML = (geo.c || []).map(c => `<path d="${c.d}"${on.has(c.id) ? ' class="on"' : ''}></path>`).join('');
    }).catch(() => {});
  }
}
