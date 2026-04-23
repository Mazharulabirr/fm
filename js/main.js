/* =================================================================
   FM International — interactions
   ================================================================= */
(() => {
  // Theme toggle
  const themeKey = 'fmi-theme';
  const savedTheme = localStorage.getItem(themeKey);
  if (savedTheme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  const themeBtn = document.getElementById('themeToggle');
  themeBtn?.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem(themeKey, 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem(themeKey, 'dark');
    }
  });

  // Nav scroll state
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 30);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Burger
  const burger = document.getElementById('burger');
  const links  = document.querySelector('.nav__links');
  burger?.addEventListener('click', () => links.classList.toggle('is-open'));
  links?.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => links.classList.remove('is-open'))
  );

  // Category tabs
  const tabs   = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.cat-panel');
  tabs.forEach(t => {
    t.addEventListener('click', () => {
      tabs.forEach(x => x.classList.remove('is-active'));
      panels.forEach(p => p.classList.remove('is-active'));
      t.classList.add('is-active');
      document.querySelector(`[data-panel="${t.dataset.cat}"]`)?.classList.add('is-active');
    });
  });

  // Catalog viewer — smooth track slider
  const TOTAL = 24;
  const track = document.getElementById('viewerTrack');
  const now  = document.getElementById('pgNow');
  const max  = document.getElementById('pgMax');
  const prev = document.getElementById('prevPg');
  const next = document.getElementById('nextPg');
  const thumbs = document.getElementById('thumbs');
  let current = 1;
  max.textContent = TOTAL;

  const pad = n => String(n).padStart(2, '0');

  // Build full slide track once
  for (let i = 1; i <= TOTAL; i++) {
    const stage = document.createElement('div');
    stage.className = 'viewer__stage';
    stage.dataset.page = i;
    stage.innerHTML = `
      <span class="viewer__badge">Page ${pad(i)}</span>
      <div class="viewer__imgwrap">
        <img class="viewer__img" src="assets/catalog/page_${pad(i)}.png" alt="Catalog page ${i}" loading="lazy">
      </div>
      <span class="viewer__shine"></span>`;
    track.appendChild(stage);
  }

  const getSlidesVisible = () => {
    const v = getComputedStyle(document.querySelector('.viewer')).getPropertyValue('--slides');
    return parseInt(v, 10) || 3;
  };

  const slideTo = () => {
    const slides = getSlidesVisible();
    const maxStart = Math.max(1, TOTAL - slides + 1);
    if (current > maxStart) current = maxStart;
    if (current < 1) current = 1;
    const stage = track.querySelector('.viewer__stage');
    if (!stage) return;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const stageW = stage.getBoundingClientRect().width;
    const offset = (current - 1) * (stageW + gap);
    track.style.transform = `translateX(-${offset}px)`;
    now.textContent = current;
    thumbs.querySelectorAll('.thumb').forEach((t, i) =>
      t.classList.toggle('is-active', i + 1 === current)
    );
  };

  const setPage = n => {
    const slides = getSlidesVisible();
    const maxStart = Math.max(1, TOTAL - slides + 1);
    current = ((n - 1 + maxStart) % maxStart) + 1;
    slideTo();
  };

  // Build thumbs
  for (let i = 1; i <= TOTAL; i++) {
    const b = document.createElement('button');
    b.className = 'thumb' + (i === 1 ? ' is-active' : '');
    b.innerHTML = `<img src="assets/catalog/page_${pad(i)}.png" alt="Page ${i}" loading="lazy">`;
    b.addEventListener('click', () => setPage(i));
    thumbs.appendChild(b);
  }

  prev.addEventListener('click', () => setPage(current - 1));
  next.addEventListener('click', () => setPage(current + 1));
  window.addEventListener('resize', () => slideTo());
  window.addEventListener('load', () => slideTo());
  slideTo();

  // Keyboard navigation when catalog is in view
  document.addEventListener('keydown', e => {
    const cat = document.getElementById('catalog');
    const r = cat.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      if (e.key === 'ArrowLeft')  setPage(current - 1);
      if (e.key === 'ArrowRight') setPage(current + 1);
    }
  });

  // Gallery lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const gitems = Array.from(document.querySelectorAll('.gitem'));
  const galleryData = gitems.map(f => ({
    src: f.querySelector('img')?.getAttribute('src') || '',
    alt: f.querySelector('img')?.getAttribute('alt') || '',
    cap: f.querySelector('figcaption')?.textContent?.trim() || ''
  }));
  let lbIndex = 0;

  const renderLb = () => {
    const d = galleryData[lbIndex];
    if (!d) return;
    lbImg.src = d.src;
    lbImg.alt = d.alt;
    lbCap.textContent = d.cap;
  };
  const openLb = (i) => {
    lbIndex = i;
    renderLb();
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
  };
  const closeLb = () => {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
  };
  const stepLb = (d) => {
    lbIndex = (lbIndex + d + galleryData.length) % galleryData.length;
    renderLb();
  };

  gitems.forEach((f, i) => {
    f.addEventListener('click', () => openLb(i));
    f.setAttribute('tabindex', '0');
    f.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); }
    });
  });
  lbClose?.addEventListener('click', closeLb);
  lbPrev?.addEventListener('click', e => { e.stopPropagation(); stepLb(-1); });
  lbNext?.addEventListener('click', e => { e.stopPropagation(); stepLb(1); });
  lb?.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') stepLb(-1);
    if (e.key === 'ArrowRight') stepLb(1);
  });

  // Reveal on scroll
  const revealTargets = [
    '.section-head', '.product', '.chip-card', '.step',
    '.about__text', '.about__visual', '.contact__text',
    '.contact__form', '.ccard', '.feat',
    '.achieve', '.gitem', '.blog', '.job',
    '.career__text', '.career__jobs'
  ];
  const nodes = document.querySelectorAll(revealTargets.join(','));
  nodes.forEach(n => n.classList.add('reveal'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  nodes.forEach(n => io.observe(n));
})();
