(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // En-tête : ombre au défilement
  const header = $('.header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu mobile
  const drawer = $('#drawer');
  $$('[data-drawer]').forEach(btn => btn.addEventListener('click', () => {
    const open = drawer.classList.toggle('open');
    document.body.style.overflow = open ? 'hidden' : '';
  }));

  // Recherche
  const search = $('#search-panel');
  $$('[data-search]').forEach(btn => btn.addEventListener('click', () => {
    search.classList.toggle('open');
    if (search.classList.contains('open')) $('input', search).focus();
  }));

  // Profondeur 3D discrète sur les pièces mises en scène
  $$('[data-tilt]').forEach(stage => {
    if (matchMedia('(pointer: fine)').matches) {
      stage.addEventListener('mousemove', e => {
        const r = stage.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        const platform = $('.jewel-stage', stage);
        const image = $('img', stage);
        if (platform) platform.style.transform = `rotateX(${2 - y * 8}deg) rotateY(${-7 + x * 12}deg)`;
        if (image) image.style.transform = `translate3d(${x * 12}px, ${y * 8 - 7}px, 70px) rotateY(${x * 4}deg)`;
      });
      stage.addEventListener('mouseleave', () => {
        const platform = $('.jewel-stage', stage);
        const image = $('img', stage);
        if (platform) platform.style.transform = 'rotateX(2deg) rotateY(-7deg)';
        if (image) image.style.transform = 'translateZ(70px)';
      });
    }
  });

  // Apparition au défilement
  const io = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${(el.dataset.delay || 0) * 90}ms`;
    io ? io.observe(el) : el.classList.add('in');
  });

  // Sélecteurs de quantité
  $$('.qty').forEach(q => {
    const input = $('input', q);
    $$('button', q).forEach(b => b.addEventListener('click', () => {
      const min = +input.min || 1, max = +input.max || 20;
      input.value = Math.min(max, Math.max(min, (+input.value || 1) + (+b.dataset.step)));
      if (q.dataset.autosubmit !== undefined) q.closest('form').submit();
    }));
  });

  // Galerie produit : miniatures + zoom
  const media = $('.media');
  if (media && !media.dataset.jewel3d) {
    const main = $('img', media);
    $$('.thumbs button').forEach(t => t.addEventListener('click', () => {
      $$('.thumbs button').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      main.src = t.dataset.src;
      media.classList.toggle('dark-bg', t.dataset.dark === '1');
    }));
    media.addEventListener('mousemove', e => {
      const r = media.getBoundingClientRect();
      main.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    });
    media.addEventListener('click', () => media.classList.toggle('zoom'));
    media.addEventListener('mouseleave', () => media.classList.remove('zoom'));
  }

  // Effet de profondeur : les vignettes s'inclinent sous le curseur
  if (matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('.card-media, .cat-tile .frame').forEach(m => {
      m.addEventListener('pointermove', e => {
        const r = m.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        m.style.setProperty('--rx', `${(0.5 - y) * 12}deg`);
        m.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
        m.style.setProperty('--mx', `${x * 100}%`);
        m.style.setProperty('--my', `${y * 100}%`);
      });
      m.addEventListener('pointerleave', () => ['--rx', '--ry'].forEach(p => m.style.removeProperty(p)));
    });
  }

  // Messages : disparition automatique
  $$('.toast').forEach(t => setTimeout(() => { t.style.transition = 'opacity .6s'; t.style.opacity = 0; setTimeout(() => t.remove(), 600); }, 5000));

  // Commande : afficher l'adresse seulement pour la livraison
  const delivery = $$('input[name="delivery"]');
  const addr = $$('[data-address]');
  const syncDelivery = () => {
    const v = (delivery.find(i => i.checked) || {}).value;
    addr.forEach(f => f.hidden = v !== 'conakry');
  };
  delivery.forEach(i => i.addEventListener('change', syncDelivery));
  if (delivery.length) syncDelivery();
})();
