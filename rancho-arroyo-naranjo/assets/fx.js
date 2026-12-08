/* Transiciones de entrada y scroll · Montalvo
   Uso: data-fx="wipe | wipe-x | wipe-l | line | rise | zoom | stagger | pop", data-par="0.15", data-fx-count
   Sin JS o con movimiento reducido, todo el contenido queda visible. */
(() => {
  const d = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  d.classList.add('fx');
  const e = 'cubic-bezier(.16,1,.3,1)';
  const css = `
  html.fx [data-fx]{transition:clip-path 1.25s ${e},transform 1.25s ${e},opacity .9s ${e};transition-delay:var(--fd,0ms)}
  html.fx [data-fx^=wipe],html.fx [data-fx=line]{clip-path:inset(-80px -80px -80px -80px)}
  html.fx [data-fx=wipe]:not(.in){clip-path:inset(100% -80px -80px -80px)}
  html.fx [data-fx=wipe-x]:not(.in){clip-path:inset(-80px 100% -80px -80px)}
  html.fx [data-fx=wipe-l]:not(.in){clip-path:inset(-80px -80px -80px 100%)}
  html.fx [data-fx=line]:not(.in){clip-path:inset(100% -80px -80px -80px);transform:translateY(.5em)}
  html.fx [data-fx=rise]:not(.in){opacity:0;transform:translateY(48px)}
  html.fx [data-fx=pop]:not(.in){opacity:0;transform:scale(.6) rotate(-8deg)}
  html.fx [data-fx=zoom]{overflow:hidden}
  html.fx [data-fx=zoom] img{transition:transform 2s ${e}}
  html.fx [data-fx=zoom]:not(.in) img{transform:scale(1.3)}
  html.fx [data-fx=stagger]>*{transition:opacity .8s ${e},transform 1s ${e},clip-path 1.1s ${e}}
  html.fx [data-fx=stagger]:not(.in)>*{opacity:0;transform:translateY(40px)}
  html.fx [data-fx=stagger][data-fx-v=wipe]>*{clip-path:inset(-80px -80px -80px -80px)}
  html.fx [data-fx=stagger][data-fx-v=wipe]:not(.in)>*{opacity:1;transform:none;clip-path:inset(100% -80px -80px -80px)}
  html.fx [data-fx=stagger][data-fx-v=zoom]>*{overflow:hidden}
  html.fx [data-fx=stagger][data-fx-v=zoom]>* img{transition:transform 2s ${e}}
  html.fx [data-fx=stagger][data-fx-v=zoom]:not(.in)>* img{transform:scale(1.3)}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  document.querySelectorAll('[data-fx=stagger]').forEach(g => {
    const paso = +(g.dataset.fxStep || 90);
    [...g.children].forEach((c, i) => { c.style.transitionDelay = (i * paso) + 'ms'; });
  });

  const cuenta = el => {
    const txt = el.textContent, m = txt.match(/[\d,.]+/); if (!m) return;
    const fin = parseFloat(m[0].replace(/,/g, '')), pre = txt.slice(0, m.index), post = txt.slice(m.index + m[0].length);
    let t0; const f = t => { t0 ??= t; const k = Math.min((t - t0) / 1600, 1), v = Math.round(fin * (1 - Math.pow(1 - k, 4)));
      el.textContent = pre + v.toLocaleString('en-US') + post; if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };

  // getBoundingClientRect no se ve afectado por el clip-path del propio elemento (IntersectionObserver sí).
  let pend = [...document.querySelectorAll('[data-fx],[data-fx-count]')];
  const entra = el => {
    el.classList.add('in');
    if (el.hasAttribute('data-fx-count')) cuenta(el);
    if (el.dataset.fx === 'stagger') { const n = el.children.length, paso = +(el.dataset.fxStep || 90);
      setTimeout(() => [...el.children].forEach(c => { c.style.transitionDelay = ''; }), 1300 + n * paso); }
  };
  let tick = false;
  const revisa = () => { tick = false; const vh = innerHeight;
    pend = pend.filter(el => { const r = el.getBoundingClientRect();
      if (!r.width && !r.height) return true;            // oculto (p. ej. pestaña inactiva)
      if (r.top < vh * .9 && r.bottom > 0) { entra(el); return false; }
      return true; }); };
  const pide = () => { if (!tick) { tick = true; requestAnimationFrame(revisa); } };
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide);
  document.addEventListener('click', () => setTimeout(pide, 60));   // pestañas que muestran contenido nuevo
  revisa();

  const par = [...document.querySelectorAll('[data-par]')];
  if (par.length) {
    let pend = false;
    const mueve = () => { pend = false; const vh = innerHeight;
      par.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
        const k = +el.dataset.par, c = (r.top + r.height / 2 - vh / 2);
        el.style.translate = `0 ${(-c * k).toFixed(1)}px`; }); };
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(mueve); } }, { passive: true });
    mueve();
  }
})();
