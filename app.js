(() => {
  'use strict';

  // 1. Scroll Progress Bar & Sticky Elements
  const scrollProgress = document.getElementById('scrollProgress');
  const navbarWrap = document.getElementById('navbarWrap');
  const mobileStickyBar = document.getElementById('mobileStickyBar');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) scrollProgress.style.width = `${progress}%`;
    if (navbarWrap) navbarWrap.classList.toggle('scrolled', scrollTop > 24);
    if (mobileStickyBar) mobileStickyBar.classList.toggle('visible', scrollTop > 420);
  }, { passive: true });

  // 2. Fullscreen Mobile Drawer
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');

  function toggleDrawer(open) {
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    hamburgerBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('no-scroll', open);
  }

  hamburgerBtn?.addEventListener('click', () => toggleDrawer(true));
  drawerClose?.addEventListener('click', () => toggleDrawer(false));
  document.querySelectorAll('.drawer-links a, .drawer-actions a').forEach(link => {
    link.addEventListener('click', () => toggleDrawer(false));
  });

  // 3. Staggered Scroll Reveal Animation
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => entry.target.classList.add('revealed'), Number(delay));
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));

  // 4. Animated Hero Number Counters
  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.target);
      const duration = 1100;
      const startTime = performance.now();

      function update(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = target.toLocaleString();
      }
      requestAnimationFrame(update);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterObserver.observe(c));

  // 5. Bento Card Mouse-Follow Spotlight (Desktop)
  document.querySelectorAll('.spotlight-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // 6. Content Category Tabs
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add('active');
    });
  });

  // 7. Install Guide Tabs (Phone vs TV)
  const installTabs = document.querySelectorAll('.install-tab');
  const installGuides = document.querySelectorAll('.install-guide');

  installTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      installTabs.forEach(t => t.classList.remove('active'));
      installGuides.forEach(g => g.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`guide-${tab.dataset.guide}`)?.classList.add('active');
    });
  });

  // 8. Copy Downloader Code with Universal Fallback
  const copyCodeBtn = document.getElementById('copyCodeBtn');
  const downloaderCode = document.getElementById('downloaderCode');
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  copyCodeBtn?.addEventListener('click', () => {
    const code = downloaderCode.textContent.trim();
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(code)
        .then(() => showToast(`Downloader Code ${code} Copied`))
        .catch(() => fallbackCopy(code));
    } else {
      fallbackCopy(code);
    }
  });

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(`Downloader Code ${text} Copied`);
  }

  // 9. FAQ Smooth Accordion
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 10. Lightbox Gallery with Keyboard & Mobile Touch Swipe
  const ssCards = Array.from(document.querySelectorAll('.ss-card'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  let currentIdx = 0;
  let touchStartX = 0;

  function showLightbox(index) {
    currentIdx = (index + ssCards.length) % ssCards.length;
    const card = ssCards[currentIdx];
    lbImg.src = card.querySelector('img').src;
    lbCaption.textContent = card.querySelector('figcaption').textContent;
    lightbox.classList.add('open');
    document.body.classList.add('no-scroll');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  ssCards.forEach((card, idx) => card.addEventListener('click', () => showLightbox(idx)));
  document.getElementById('lbClose')?.addEventListener('click', closeLightbox);
  document.getElementById('lbPrev')?.addEventListener('click', () => showLightbox(currentIdx - 1));
  document.getElementById('lbNext')?.addEventListener('click', () => showLightbox(currentIdx + 1));

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Touch Swipe inside Lightbox
  lightbox?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox?.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 45) {
      showLightbox(diff > 0 ? currentIdx - 1 : currentIdx + 1);
    }
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showLightbox(currentIdx - 1);
    if (e.key === 'ArrowRight') showLightbox(currentIdx + 1);
  });
})();

// 11. Clean SVG Placeholder Fallback (Emoji-Free)
function handleImgFallback(img, label) {
  img.onerror = null;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#14141d"/>
          <stop offset="100%" stop-color="#2b1119"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <text x="50%" y="46%" fill="#ff7b00" font-family="sans-serif" font-size="28" font-weight="bold" text-anchor="middle">EXA TV</text>
      <text x="50%" y="56%" fill="#9ca3af" font-family="sans-serif" font-size="16" text-anchor="middle">${label}</text>
    </svg>`;
  img.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}