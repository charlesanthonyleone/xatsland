(() => {
  const toast = document.getElementById('toast');
  let toastTimer;
  const timers = new WeakMap();

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    const previous = document.activeElement;
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    area.remove();
    if (previous && previous.focus) previous.focus({preventScroll:true});
    return ok;
  }

  document.querySelectorAll('[data-copy]').forEach(button => {
    const label = button.querySelector('span');
    button.addEventListener('click', async () => {
      const value = button.dataset.copy;
      let ok = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          ok = true;
        }
      } catch (_) {}
      if (!ok) ok = fallbackCopy(value);
      clearTimeout(timers.get(button));
      if (ok) {
        button.classList.add('copied');
        label.textContent = 'Copied';
        toast.textContent = 'Copied ' + button.dataset.label + ': ' + value;
      } else {
        toast.textContent = 'Could not copy. Select the address and copy it manually.';
      }
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
      timers.set(button, setTimeout(() => {
        button.classList.remove('copied');
        label.textContent = 'Copy';
      }, 2000));
    });
  });

  const menu = document.querySelector('.mobile-menu');
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.removeAttribute('open')));
  document.addEventListener('click', e => {
    if (menu.open && !menu.contains(e.target)) menu.removeAttribute('open');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') menu.removeAttribute('open');
  });

  const canvas = document.getElementById('stars');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, stars = [], last = 0, frame = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(180, Math.floor(width * height / 6500));
    stars = Array.from({length:count}, () => ({
      x:Math.random()*width, y:Math.random()*height,
      size:Math.random() < .1 ? 2 : 1,
      alpha:.2 + Math.random()*.55,
      phase:Math.random()*Math.PI*2,
      speed:.4 + Math.random()*.9,
      warm:Math.random() < .3
    }));
    draw(0);
  }

  function draw(time) {
    ctx.clearRect(0,0,width,height);
    for (const s of stars) {
      const a = s.alpha * (.72 + .28*Math.sin(time*.001*s.speed+s.phase));
      ctx.fillStyle = s.warm ? 'rgba(255,218,157,'+a+')' : 'rgba(220,230,255,'+a+')';
      ctx.fillRect(Math.round(s.x),Math.round(s.y),s.size,s.size);
    }
  }

  function loop(time) {
    frame = 0;
    if (motion.matches || document.hidden) return;
    if (time-last > 50) { draw(time); last=time; }
    frame=requestAnimationFrame(loop);
  }
  function start() {
    cancelAnimationFrame(frame);
    frame=0;
    if (!motion.matches && !document.hidden) frame=requestAnimationFrame(loop);
    else draw(0);
  }
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',start);
  motion.addEventListener('change',start);
  resize();
  start();
})();
