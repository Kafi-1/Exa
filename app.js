(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  // Progressive reveal animations: content stays visible if motion APIs are unavailable.
  document.documentElement.classList.add("js");
  const revealTargets = $(".hero-copy, .hero-art, .section-heading, .feature-card, .explore-panel, .screenshot-card, .install-copy, .install-card, .faq-item, .final-cta-inner");
  revealTargets.forEach((element, index) => {
    element.classList.add("reveal");
    if (element.classList.contains("feature-card") || element.classList.contains("screenshot-card") || element.classList.contains("faq-item")) {
      element.classList.add("reveal-delay-" + ((index % 3) + 1));
    }
  });
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealTargets.forEach(element => revealObserver.observe(element));
  } else {
    revealTargets.forEach(element => element.classList.add("is-visible"));
  }

  const header = $("#siteHeader");
  const progress = $("#scrollProgress");
  const menu = $("#mobileMenu");
  const menuToggle = $("#menuToggle");
  const menuClose = $("#menuClose");
  const scrim = $("#menuScrim");
  const toast = $("#toast");
  let toastTimer;
  let activeShot = 0;
  const shots = $$(".screenshot-card");

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function setMenu(open) {
    if (!menu || !menuToggle || !scrim) return;
    menu.classList.toggle("open", open);
    scrim.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
    if (open) menuClose?.focus();
    else menuToggle.focus();
  }
  menuToggle?.addEventListener("click", () => setMenu(true));
  menuClose?.addEventListener("click", () => setMenu(false));
  scrim?.addEventListener("click", () => setMenu(false));
  $$(".mobile-menu-links a, .mobile-menu a.button").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      if (menu?.classList.contains("open")) setMenu(false);
      closeLightbox();
    }
  });

  function updateScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + "%";
    header?.classList.toggle("scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // Accessible category tabs
  $$(".category-tab").forEach(button => {
    button.addEventListener("click", () => {
      const category = button.dataset.category;
      $$(".category-tab").forEach(tab => {
        const selected = tab === button;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", String(selected));
      });
      $$(".category-panel").forEach(panel => panel.classList.toggle("active", panel.id === "category-" + category));
    });
  });

  // Device installation guide tabs
  $$(".device-tab").forEach(button => {
    button.addEventListener("click", () => {
      const device = button.dataset.device;
      $$(".device-tab").forEach(tab => {
        const selected = tab === button;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", String(selected));
      });
      $$(".device-guide").forEach(panel => panel.classList.toggle("active", panel.id === "guide-" + device));
    });
  });

  // FAQ accordion: keep one answer open at a time
  $$(".faq-question").forEach(button => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      const willOpen = !item.classList.contains("open");
      $$(".faq-item").forEach(other => {
        other.classList.remove("open");
        $(".faq-question", other)?.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightboxImage");
  const lightboxCaption = $("#lightboxCaption");
  function openLightbox(index) {
    if (!shots.length || !lightbox || !lightboxImage) return;
    activeShot = (index + shots.length) % shots.length;
    const card = shots[activeShot];
    if (card.classList.contains("missing-asset")) { showToast("Screenshot image has not been uploaded yet."); return; }
    lightboxImage.src = card.dataset.shot;
    lightboxCaption.textContent = card.dataset.caption || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    $("#lightboxClose")?.focus();
  }
  function closeLightbox() {
    if (!lightbox?.classList.contains("open")) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }
  shots.forEach((card, index) => card.addEventListener("click", () => openLightbox(index)));
  $("#lightboxClose")?.addEventListener("click", closeLightbox);
  $("#lightboxPrev")?.addEventListener("click", () => openLightbox(activeShot - 1));
  $("#lightboxNext")?.addEventListener("click", () => openLightbox(activeShot + 1));
  lightbox?.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", event => {
    if (!lightbox?.classList.contains("open")) return;
    if (event.key === "ArrowLeft") openLightbox(activeShot - 1);
    if (event.key === "ArrowRight") openLightbox(activeShot + 1);
  });
  let touchStart = 0;
  lightbox?.addEventListener("touchstart", event => { touchStart = event.changedTouches[0].screenX; }, { passive: true });
  lightbox?.addEventListener("touchend", event => {
    const delta = event.changedTouches[0].screenX - touchStart;
    if (Math.abs(delta) > 50) openLightbox(activeShot + (delta < 0 ? 1 : -1));
  }, { passive: true });

  // Use graceful placeholders until screenshot assets are uploaded.
  shots.forEach(card => {
    const img = $("img", card);
    if (!img) return;
    img.addEventListener("error", () => {
      img.style.display = "none";
      card.classList.add("missing-asset");
      const placeholder = document.createElement("span");
      placeholder.className = "screenshot-placeholder";
      placeholder.textContent = "EXA TV  /  SCREENSHOT";
      card.prepend(placeholder);
    }, { once: true });
  });
  $("#year").textContent = new Date().getFullYear();

  // The APK path is kept as the release destination; if the file is not uploaded yet, show a useful message.
  $$('a[href="assets/EXA-TV-v4.4.0.apk"]').forEach(link => {
    link.addEventListener("click", event => {
      // Browser will still attempt the download; GitHub Pages returns 404 until the APK is uploaded.
      if (link.dataset.releaseReady !== "true") {
        event.preventDefault();
        showToast("APK file is not uploaded to assets yet.");
      }
    });
  });
})();