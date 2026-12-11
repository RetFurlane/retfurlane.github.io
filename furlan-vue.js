/* Rêt Furlane – presentazion «Il furlan vuê»: slides a plen visôr */
{
  const lb = document.getElementById('lb');
  if (lb) {
    const links = [...document.querySelectorAll('.slide > a')];
    const img = lb.querySelector('img');
    let i = 0;
    const show = n => { i = (n + links.length) % links.length; img.src = links[i].getAttribute('href'); img.alt = links[i].querySelector('img').alt; };
    const open = n => { show(n); lb.hidden = false; document.body.style.overflow = 'hidden'; };
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; };
    links.forEach((a, n) => a.addEventListener('click', ev => { ev.preventDefault(); open(n); }));
    lb.querySelector('.lbx').addEventListener('click', close);
    lb.querySelector('.lbp').addEventListener('click', () => show(i - 1));
    lb.querySelector('.lbn').addEventListener('click', () => show(i + 1));
    lb.addEventListener('click', ev => { if (ev.target === lb) close(); });
    document.addEventListener('keydown', ev => {
      if (lb.hidden) return;
      if (ev.key === 'Escape') close(); else if (ev.key === 'ArrowLeft') show(i - 1); else if (ev.key === 'ArrowRight') show(i + 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', ev => { x0 = ev.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', ev => { if (x0 === null) return; const dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
  }
}
