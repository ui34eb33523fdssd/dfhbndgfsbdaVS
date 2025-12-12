// VTX SERVICE — Interactive UI
(() => {
  const qs = (s, r = document) => r.querySelector(s);
  const qsa = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Scroll progress bar
  const progressBar = qs('#progressBar');
  const onScrollProgress = () => {
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight);
    if (progressBar) progressBar.style.width = `${Math.max(0, Math.min(1, scrolled)) * 100}%`;
  };
  document.addEventListener('scroll', onScrollProgress, { passive: true });
  onScrollProgress();

  // Fade-up on view and section underline activation
  const fadeEls = qsa('.fade-up');
  const sections = qsa('.section');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  }, { threshold: 0.12 });
  fadeEls.forEach(el => io.observe(el));

  const secIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('inview');
    });
  }, { threshold: 0.3 });
  sections.forEach(s => secIO.observe(s));

  // Active nav highlighting by section
  const navLinks = qsa('nav a');
  const map = new Map(qsa('section[id]').map(sec => [sec.id, sec]));
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0.01 });
  map.forEach(sec => navIO.observe(sec));

  // KPI counters animation
  const kpiNumbers = qsa('.kpi .num');
  const animateCounter = (el) => {
    const text = el.textContent.trim().replace(/\s/g, '').replace(/\+/g, '');
    const target = Number(text.replace(/[^0-9]/g, '')) || 0;
    const duration = 1400; // ms
    const start = performance.now();
    const startVal = 0;
    const formatter = new Intl.NumberFormat('uk-UA');
    function tick(t) {
      const p = Math.min(1, (t - start) / duration);
      const val = Math.round(startVal + (target - startVal) * (1 - Math.pow(1 - p, 3)));
      el.textContent = formatter.format(val) + (/[+]$/.test(el.dataset.suffix || '+') ? '+' : '');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };
  const counterIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.dataset.counted) {
        e.target.dataset.counted = '1';
        animateCounter(e.target);
      }
    });
  }, { threshold: 0.6 });
  kpiNumbers.forEach(n => counterIO.observe(n));

  // Parallax for hero background
  const parallaxNodes = qsa('[data-parallax]');
  const onScrollParallax = () => {
    const st = window.scrollY || document.documentElement.scrollTop;
    parallaxNodes.forEach(node => {
      const speed = parseFloat(node.dataset.speed || '0.1');
      node.style.transform = `translateY(${st * speed}px)`;
    });
  };
  document.addEventListener('scroll', onScrollParallax, { passive: true });
  onScrollParallax();

  // Cursor glow effect
  const glow = qs('#cursorGlow');
  if (glow) {
    window.addEventListener('pointermove', (e) => {
      glow.style.setProperty('--x', e.clientX + 'px');
      glow.style.setProperty('--y', e.clientY + 'px');
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    }, { passive: true });
  }

  // Tilt hover for .tilt buttons/cards
  const tilts = qsa('.tilt');
  tilts.forEach(el => {
    const rectCache = { w: 0, h: 0 };
    const updateRect = () => { const r = el.getBoundingClientRect(); rectCache.w = r.width; rectCache.h = r.height; };
    updateRect();
    window.addEventListener('resize', updateRect);
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left; const y = e.clientY - r.top;
      const rx = ((y / r.height) - .5) * -10; // rotateX
      const ry = ((x / r.width) - .5) * 10;  // rotateY
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
      el.style.transition = 'transform .06s ease';
      const shadow = el.querySelector('.tilt-shadow');
      if (shadow) { shadow.style.setProperty('--mx', (x / r.width) * 100 + '%'); shadow.style.setProperty('--my', (y / r.height) * 100 + '%'); }
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  // Calculator logic (moved from inline)
  const area = qs('#area');
  const areaVal = qs('#areaVal');
  const workType = qs('#workType');
  const priceEl = qs('#price');
  const levelBtns = qsa('.level-btn');
  const design = qs('#design');
  const supervision = qs('#supervision');
  let level = 'standart';

  function baseRate(){
    switch(workType?.value){
      case 'electro': return 900; // руб/м²
      case 'engineer': return 1300;
      default: return 750;
    }
  }
  function levelCoef(){ return level === 'premium' ? 1.45 : level === 'business' ? 1.22 : 1.0; }
  function extras(){ let k=1; if(design?.checked) k+=.12; if(supervision?.checked) k+=.08; return k; }
  function formatUAH(x){ return new Intl.NumberFormat('uk-UA',{style:'currency', currency:'UAH', maximumFractionDigits:0}).format(x); }
  const formatRUB = (x) => new Intl.NumberFormat('ru-RU',{ style:'currency', currency:'UAH', maximumFractionDigits:0 }).format(x);

  function recalc(){
    const sqm = Number(area?.value || 0);
    const price = sqm * baseRate() * levelCoef() * extras();
    if(priceEl) priceEl.textContent = formatRUB(price || 0);
    if(areaVal) areaVal.textContent = sqm;
  }

  area?.addEventListener('input', recalc);
  workType?.addEventListener('change', recalc);
  design?.addEventListener('change', recalc);
  supervision?.addEventListener('change', recalc);
  levelBtns.forEach(btn=>{
    btn.addEventListener('click',(e)=>{
      e.preventDefault(); level = btn.dataset.level;
      levelBtns.forEach(b=>b.classList.remove('bg-amber-300','text-[#06121f]'));
      btn.classList.add('bg-amber-300','text-[#06121f]');
      recalc();
    });
  });
  recalc();

  // Mobile drawer toggle for header
  const burger = document.getElementById('burger');
  const burgerMobile = document.getElementById('burgerMobile');
  const drawer = document.getElementById('mobileDrawer');
  const toggleDrawer = () => drawer?.classList.toggle('open');
  burger?.addEventListener('click', toggleDrawer);
  burgerMobile?.addEventListener('click', toggleDrawer);
  drawer?.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=> drawer.classList.remove('open')));
})();
