/* EYRA — interactions */
(() => {
  'use strict';

  const products = [
    { id:'aura',    name:'Aura',    price:195, cat:'optical', tag:'New',    img:'assets/p7.webp', desc:'A round titanium frame with a hand-polished teal finish. 19 g, adjustable nose pads, fitted with clear anti-reflective lenses.' },
    { id:'noir',    name:'Noir',    price:195, cat:'sun',     tag:'',       img:'assets/p1.webp', desc:'A slim round silhouette in matte acetate with a rose-tinted lens. Light enough to forget you are wearing it.' },
    { id:'linea',   name:'Linea',   price:165, cat:'optical', tag:'',       img:'assets/p2.webp', desc:'A fine round frame in brushed champagne metal with clear lenses. Adjustable nose pads, 14 g, made for everyday wear.' },
    { id:'sole',    name:'Sole',    price:210, cat:'sun',     tag:'Bestseller', img:'assets/p3.webp', desc:'A rose-gold aviator with a warm gradient lens. Thin metal temples, hand-finished hinges, UV400.' },
    { id:'blush',   name:'Blush',   price:175, cat:'sun',     tag:'',       img:'assets/p4.webp', desc:'A soft geometric frame in translucent blush acetate with a tonal lens. The quietest statement in the collection.' },
    { id:'eclipse', name:'Eclipse', price:205, cat:'limited', tag:'Limited', img:'assets/p5.webp', desc:'An oversized square frame in deep navy, cut in a run of 200. Gradient lens, numbered inside the temple.' },
    { id:'terra',   name:'Terra',   price:185, cat:'optical', tag:'',       img:'assets/p6.webp', desc:'A warm tortoiseshell frame with a square profile. Italian acetate, seven-barrel hinges, optical-ready.' },
    { id:'halo',    name:'Halo',    price:215, cat:'limited', tag:'Limited', img:'assets/p8.webp', desc:'A polished silver round frame on a fine chain. A numbered run of 150, with clear lenses and a hand-finished bridge.' }
  ];

  const money = n => '$' + n.toLocaleString('en-US');
  const catLabel = c => ({ optical:'Optical', sun:'Sun', limited:'Limited' })[c] || c;

  /* ---------- render grid ---------- */
  const grid = document.getElementById('grid');
  grid.innerHTML = products.map(p => `
    <article class="card reveal" data-id="${p.id}" data-cat="${p.cat}" tabindex="0" role="button" aria-label="${p.name}, ${money(p.price)}">
      <div class="card__media">
        ${p.tag ? `<span class="card__badge">${p.tag}</span>` : ''}
        <img class="card__img" src="${p.img}" alt="${p.name} frame" loading="lazy">
        <span class="card__quick">Quick add</span>
      </div>
      <div class="card__meta">
        <span class="card__name">${p.name}</span>
        <span class="card__price">${money(p.price)}</span>
      </div>
      <span class="card__cat">${catLabel(p.cat)}</span>
    </article>
  `).join('');

  /* ---------- filters ---------- */
  const filters = [...document.querySelectorAll('.filter')];
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', b === btn); });
    const f = btn.dataset.filter;
    document.querySelectorAll('.card').forEach(card => {
      card.classList.toggle('is-hidden', f !== 'all' && card.dataset.cat !== f);
    });
  }));

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  const observeReveals = () => document.querySelectorAll('.reveal:not(.is-in)').forEach(el => io.observe(el));
  observeReveals();
  document.querySelectorAll('.hero .reveal').forEach((el, i) => {
    el.style.transitionDelay = (0.08 * i) + 's';
    setTimeout(() => el.classList.add('is-in'), 60 + i * 80);
  });
  document.querySelectorAll('.grid .card').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 0.06 + 's'; });

  /* ---------- header ---------- */
  const header = document.getElementById('header');
  const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 24);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- hero parallax ---------- */
  const heroImg = document.getElementById('heroImg');
  const hero = document.querySelector('.hero');
  if (heroImg && matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      heroImg.style.translate = `${x * 18}px ${y * 12}px`;
      heroImg.style.rotate = `${x * 1.1}deg`;
    });
    hero.addEventListener('mouseleave', () => { heroImg.style.translate = '0 0'; heroImg.style.rotate = '0deg'; });
  }

  /* ---------- marquee: duplicate track for seamless loop ---------- */
  const track = document.getElementById('marqueeTrack');
  if (track) track.appendChild(track.firstElementChild.cloneNode(true));

  /* ---------- bag ---------- */
  const bag = [];
  const bagCount = document.getElementById('bagCount');
  const drawer = document.getElementById('drawer');
  const drawerItems = document.getElementById('drawerItems');
  const drawerTotal = document.getElementById('drawerTotal');
  const toast = document.getElementById('toast');
  let toastTimer;

  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2400);
  };

  const renderBag = () => {
    const count = bag.reduce((n, i) => n + i.qty, 0);
    bagCount.hidden = count === 0;
    bagCount.textContent = count;
    drawerItems.innerHTML = bag.length ? bag.map((i, idx) => `
      <div class="drawer__item">
        <img src="${i.img}" alt="">
        <div>
          <h4>${i.name}</h4>
          <span>${i.size} mm · ${money(i.price)}</span>
        </div>
        <button data-remove="${idx}">Remove</button>
      </div>`).join('') : '<p class="drawer__empty">Your bag is empty.</p>';
    drawerTotal.textContent = money(bag.reduce((n, i) => n + i.price * i.qty, 0));
  };

  drawerItems.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove]');
    if (!btn) return;
    bag.splice(Number(btn.dataset.remove), 1);
    renderBag();
  });

  const addToBag = (p, size = 50) => {
    const found = bag.find(i => i.id === p.id && i.size === size);
    if (found) found.qty += 1; else bag.push({ ...p, size, qty: 1 });
    renderBag();
    showToast(`${p.name} added to bag`);
  };

  /* ---------- overlays ---------- */
  const modal = document.getElementById('modal');
  const modalImg = document.getElementById('modalImg');
  const modalName = document.getElementById('modalName');
  const modalPrice = document.getElementById('modalPrice');
  const modalDesc = document.getElementById('modalDesc');
  const modalCat = document.getElementById('modalCat');
  const modalSizes = document.getElementById('modalSizes');
  const modalAdd = document.getElementById('modalAdd');
  let current = null;

  const openModal = (p) => {
    current = p;
    modalImg.src = p.img;
    modalImg.alt = p.name + ' frame';
    modalName.textContent = p.name;
    modalPrice.textContent = money(p.price);
    modalDesc.textContent = p.desc;
    modalCat.textContent = catLabel(p.cat);
    modalSizes.innerHTML = [46, 50, 54].map((s, i) =>
      `<button class="size${i === 1 ? ' is-active' : ''}" type="button" data-size="${s}">${s}</button>`).join('');
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  };
  const closeModal = () => { modal.hidden = true; document.body.style.overflow = ''; };

  modalSizes.addEventListener('click', (e) => {
    const b = e.target.closest('.size');
    if (!b) return;
    modalSizes.querySelectorAll('.size').forEach(s => s.classList.toggle('is-active', s === b));
  });
  modalAdd.addEventListener('click', () => {
    const size = Number(modalSizes.querySelector('.size.is-active')?.dataset.size || 50);
    if (current) addToBag(current, size);
    closeModal();
  });

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    const p = products.find(x => x.id === card.dataset.id);
    if (!p) return;
    if (e.target.closest('.card__quick')) { addToBag(p); return; }
    openModal(p);
  });
  grid.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.card');
    if (!card) return;
    e.preventDefault();
    openModal(products.find(x => x.id === card.dataset.id));
  });

  const drawerOpen = () => { drawer.hidden = false; document.body.style.overflow = 'hidden'; };
  const drawerClose = () => { drawer.hidden = true; document.body.style.overflow = ''; };
  document.querySelector('[data-open="bag"]').addEventListener('click', drawerOpen);
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (!bag.length) { showToast('Your bag is empty'); return; }
    showToast('Checkout is a demo — no payment taken');
  });

  /* ---------- search ---------- */
  const search = document.getElementById('search');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  const openSearch = () => {
    search.hidden = false; document.body.style.overflow = 'hidden';
    setTimeout(() => searchInput.focus(), 60);
    renderSearch('');
  };
  const closeSearch = () => { search.hidden = true; document.body.style.overflow = ''; };
  const renderSearch = (q) => {
    const term = q.trim().toLowerCase();
    const hits = products.filter(p => !term || p.name.toLowerCase().includes(term) || catLabel(p.cat).toLowerCase().includes(term));
    searchResults.innerHTML = hits.map(p => `
      <div class="search__hit" data-id="${p.id}">
        <img src="${p.img}" alt="">
        <span>${p.name} — ${money(p.price)}</span>
      </div>`).join('') || '<p class="drawer__empty">No frames match that.</p>';
  };
  searchInput.addEventListener('input', (e) => renderSearch(e.target.value));
  searchResults.addEventListener('click', (e) => {
    const hit = e.target.closest('.search__hit');
    if (!hit) return;
    closeSearch();
    openModal(products.find(p => p.id === hit.dataset.id));
  });
  document.querySelector('[data-open="search"]').addEventListener('click', openSearch);
  document.getElementById('searchForm').addEventListener('submit', (e) => { e.preventDefault(); renderSearch(searchInput.value); });
  document.querySelector('[data-open="saved"]').addEventListener('click', () => showToast('Saved items are empty'));

  /* ---------- close handlers ---------- */
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) {
      if (!modal.hidden) closeModal();
      if (!drawer.hidden) drawerClose();
      if (!search.hidden) closeSearch();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); drawerClose(); closeSearch(); closeMenu(); }
  });

  /* ---------- mobile menu ---------- */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeMenu = () => { mobileMenu.hidden = true; burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
  burger.addEventListener('click', () => {
    const open = mobileMenu.hidden;
    mobileMenu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });
  mobileMenu.addEventListener('click', (e) => { if (e.target.tagName === 'A') closeMenu(); });

  /* ---------- newsletter ---------- */
  const form = document.getElementById('newsletterForm');
  const note = document.getElementById('newsletterNote');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
      note.textContent = 'Please enter a valid email address.';
      note.style.color = '#A33A2B';
      return;
    }
    note.textContent = 'You are on the list. Welcome to EYRA.';
    note.style.color = '';
    form.reset();
  });

  renderBag();
  observeReveals();
})();
