/**
 * Portfolio Interactivity — Aswath S
 * Handles mobile navigation, scroll progress, scroll-spy,
 * interactive wavelet signal, cursor spotlight, skill highlighting,
 * project filtering, email copy, and scroll reveal.
 */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initScrollProgress();
  initScrollSpy();
  initWaveletCanvas();
  initCardSpotlights();
  initSkillHighlight();
  initProjectFilters();
  initCopyEmail();
  initScrollReveal();
});

/**
 * Top hairline scroll-progress indicator.
 */
function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;

  const update = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
    bar.style.width = `${pct.toFixed(1)}%`;
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
}

/**
 * Highlights the active section link in the sticky navbar while scrolling.
 */
function initScrollSpy() {
  const navLinks = document.querySelectorAll('.primary-nav .nav-link[href^="#"]');
  const sections = document.querySelectorAll("main section[id]");
  if (!navLinks.length || !sections.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

/**
 * Clicking a skill pill highlights matching tech tags in Featured Projects.
 */
function initSkillHighlight() {
  const skillPills = document.querySelectorAll("#skills .pill");
  const projectTags = document.querySelectorAll(".tech-tags li");
  if (!skillPills.length || !projectTags.length) return;

  let activeSkill = "";

  skillPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const label = pill.textContent.trim().toLowerCase();
      activeSkill = activeSkill === label ? "" : label;

      skillPills.forEach((p) => {
        p.classList.toggle("is-selected", p.textContent.trim().toLowerCase() === activeSkill);
      });

      projectTags.forEach((tag) => {
        const tagText = tag.textContent.trim().toLowerCase();
        const isMatch = Boolean(activeSkill) && (tagText === activeSkill || tagText.includes(activeSkill));
        tag.classList.toggle("is-matched", isMatch);
      });
    });
  });
}

/**
 * Responsive mobile hamburger menu toggle & auto-close on navigation.
 */
function initMobileNav() {
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  if (!menuToggle || !primaryNav) return;

  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    primaryNav.classList.toggle("is-open", !isExpanded);
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
      closeMenu();
      menuToggle.focus();
    }
  });
}

/**
 * Interactive ambient wavelet signal in the Hero Dossier.
 */
function initWaveletCanvas() {
  const canvas = document.getElementById("wavelet-canvas");
  const dossier = document.querySelector(".hero-dossier");
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let phase = 0;
  let rafId = null;
  let pointerNormX = null;
  let boost = 1;

  if (dossier) {
    dossier.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerNormX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    });
    dossier.addEventListener("pointerleave", () => {
      pointerNormX = null;
    });
  }

  canvas.addEventListener("click", () => {
    boost = boost === 1 ? 1.65 : 1;
    if (prefersReducedMotion) drawFrame();
  });

  function drawFrame() {
    const w = canvas.width;
    const h = canvas.height;
    const midY = h / 2;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    ctx.strokeStyle = "#ff6b35";
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const t = (x / w) * Math.PI * 2 + phase * 0.55;
      const y = midY + Math.sin(t) * (9 * boost);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = "rgba(45, 212, 191, 0.78)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const t = (x / w) * Math.PI * (10 * boost) - phase * 1.2;
      const env = Math.sin((x / w) * Math.PI);
      const y = midY + Math.sin(t) * (7 * boost) * env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (pointerNormX !== null) {
      const px = pointerNormX * w;
      const pt = pointerNormX * Math.PI * 2 + phase * 0.55;
      const py = midY + Math.sin(pt) * (9 * boost);
      ctx.fillStyle = "#ffb088";
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function animate() {
    phase += 0.03;
    drawFrame();
    rafId = requestAnimationFrame(animate);
  }

  drawFrame();
  if (!prefersReducedMotion) {
    rafId = requestAnimationFrame(animate);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !prefersReducedMotion && !rafId) {
      rafId = requestAnimationFrame(animate);
    }
  });
}

/**
 * Cursor-tracking radial spotlight on bento cards.
 */
function initCardSpotlights() {
  const cards = document.querySelectorAll(".bento-card");
  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mx", `${x.toFixed(1)}%`);
      card.style.setProperty("--my", `${y.toFixed(1)}%`);
    });
  });
}

/**
 * Interactive category filter buttons for Featured Projects.
 */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  const countLabel = document.getElementById("projects-count");

  if (!filterButtons.length || !projectCards.length) return;

  const categoryLabels = {
    all: "all",
    "ml-research": "ML & Research",
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter || "all";

      filterButtons.forEach((btn) => {
        const isSelected = btn === button;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      });

      let visibleCount = 0;
      projectCards.forEach((card) => {
        const cardCategory = card.dataset.category;
        const shouldShow =
          selectedFilter === "all" || cardCategory === selectedFilter;

        card.classList.toggle("is-hidden", !shouldShow);
        if (shouldShow) {
          visibleCount += 1;
          card.classList.add("is-visible");
        }
      });

      if (countLabel) {
        const label = categoryLabels[selectedFilter] || selectedFilter;
        countLabel.textContent =
          selectedFilter === "all"
            ? `Showing all ${visibleCount} projects`
            : `Showing ${visibleCount} ${label} project${visibleCount === 1 ? "" : "s"}`;
      }
    });
  });
}

/**
 * One-click "Copy Email" button with brief "Copied!" feedback state.
 */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  const copyLabel = document.getElementById("copy-email-label");

  if (!copyBtn || !copyLabel) return;

  const email = copyBtn.dataset.email || "aswath.selvaraj2004@gmail.com";
  let resetTimer = null;

  const showCopiedFeedback = () => {
    copyBtn.classList.add("is-copied");
    copyLabel.textContent = "Copied!";

    if (resetTimer) {
      clearTimeout(resetTimer);
    }

    resetTimer = setTimeout(() => {
      copyBtn.classList.remove("is-copied");
      copyLabel.textContent = "Copy Email";
    }, 2000);
  };

  copyBtn.addEventListener("click", async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const tempInput = document.createElement("input");
        tempInput.value = email;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
      }
      showCopiedFeedback();
    } catch {
      copyLabel.textContent = email;
    }
  });
}

/**
 * Subtle scroll-reveal animations using IntersectionObserver.
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");
  if (!revealElements.length) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: "0px 0px -30px 0px",
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}
