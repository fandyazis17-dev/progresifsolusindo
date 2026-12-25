/* =========================================================
   Progresif Solusindo — Landing Page Interactivity
   ========================================================= */

(function () {
  'use strict';

  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = document.querySelectorAll('main section[id]');
  const yearEl = document.getElementById('currentYear');

  // Dynamic footer year
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Navbar scroll shadow & active link highlighting
  function handleScroll() {
    if (window.scrollY > 18) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }

    const scrollPos = window.scrollY + 130;
    let currentId = 'beranda';
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('is-active', href === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile hamburger menu
  function closeMenu() {
    hamburger.classList.remove('is-active');
    primaryNav.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Buka menu navigasi');
  }

  if (hamburger && primaryNav) {
    hamburger.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      hamburger.classList.toggle('is-active', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      hamburger.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    });

    // Close menu on link click
    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    // Close menu on outside click
    document.addEventListener('click', (e) => {
      if (!primaryNav.contains(e.target) && !hamburger.contains(e.target)) {
        closeMenu();
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // Reveal on scroll (IntersectionObserver)
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // Portfolio category filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      portfolioCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const matches = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !matches);
        if (matches) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  // Portfolio lightbox viewer
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCat = document.getElementById('lightboxCat');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxLoc = document.getElementById('lightboxLoc');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let activeIndex = 0;

  function getVisibleCards() {
    return Array.from(portfolioCards).filter((c) => !c.classList.contains('is-hidden'));
  }

  function showLightbox(index) {
    const visible = getVisibleCards();
    if (!visible.length) return;
    activeIndex = (index + visible.length) % visible.length;
    const card = visible[activeIndex];
    const img = card.querySelector('img');
    const cat = card.querySelector('.portfolio-card__cat');
    const title = card.querySelector('.portfolio-card__title');
    const loc = card.querySelector('.portfolio-card__loc');

    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    lightboxCat.textContent = cat ? cat.textContent : '';
    lightboxTitle.textContent = title ? title.textContent : '';
    lightboxLoc.textContent = loc ? loc.textContent : '';

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  portfolioCards.forEach((card) => {
    const trigger = card.querySelector('.portfolio-card__trigger');
    if (trigger) {
      trigger.addEventListener('click', () => {
        const visible = getVisibleCards();
        const idx = visible.indexOf(card);
        showLightbox(idx >= 0 ? idx : 0);
      });
    }
  });

  if (lightbox) {
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', () => showLightbox(activeIndex - 1));
    lightboxNext.addEventListener('click', () => showLightbox(activeIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showLightbox(activeIndex - 1);
      if (e.key === 'ArrowRight') showLightbox(activeIndex + 1);
    });
  }

  // Close menu cleanly when switching viewport/orientation
  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      if (window.innerWidth > 960 && window.innerHeight > 540) {
        closeMenu();
      }
      handleScroll();
    }
  });

  window.addEventListener('orientationchange', () => {
    closeMenu();
    setTimeout(handleScroll, 150);
  });

  // Gentle one-time tooltip nudge for floating WhatsApp button (desktop only)
  const waFloat = document.querySelector('.wa-float');
  const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (waFloat && canHover && window.innerWidth > 960 && window.innerHeight > 540) {
    setTimeout(() => {
      waFloat.classList.add('show-tooltip');
      setTimeout(() => waFloat.classList.remove('show-tooltip'), 4500);
    }, 3500);
  }
})();
