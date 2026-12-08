/* ═══════════════════════════════════════════════════════
   VENGATESH PERUMAL — EDITORIAL EXHIBITION PORTFOLIO
   script.js — Spatial Room Transitions, Wheel/Key Nav & UI
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const isDesktopStage = () => window.innerWidth > 900;

  // ─── STATE ───
  let currentWall = 0;
  let hasEntered = false;
  let wheelLockUntil = 0;
  let countersAnimated = false;

  // Lock page scroll only until doors open
  document.documentElement.style.overflow = 'hidden';

  // ─── ELEMENTS ───
  const loader         = document.getElementById('loader');
  const landing        = document.getElementById('landing');
  const doors          = document.getElementById('doors');
  const tapText        = document.getElementById('tap-text');
  const room           = document.getElementById('room');
  const wnBtns         = document.querySelectorAll('.wn-btn');
  const railDots       = document.querySelectorAll('.rail-dot');
  const walls          = document.querySelectorAll('.wall');
  const totalWalls     = walls.length;
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTop      = document.getElementById('back-to-top');
  const brandCrest     = document.getElementById('brand-crest');
  const prevBtn        = document.getElementById('prev-wall');
  const nextBtn        = document.getElementById('next-wall');
  const roomNumEl      = document.getElementById('room-num');
  const roomLabelEl    = document.getElementById('room-label');
  const menuToggle     = document.getElementById('menu-toggle');
  const fullMenu       = document.getElementById('full-menu');

  // ─── PRELOADER ───
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('done'), 650);
  });

  // ─── SUBTLE AMBIENT MOTES ───
  (function initParticles() {
    const canvas = document.getElementById('particles');
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext('2d');
    let w, h, rafId;
    const particles = [];
    const COUNT = window.innerWidth < 900 ? 18 : 34;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2 + 0.3,
        dx: (Math.random() - 0.5) * 0.12,
        dy: (Math.random() - 0.5) * 0.12 - 0.04,
        baseAlpha: Math.random() * 0.18 + 0.04,
        phase: Math.random() * Math.PI * 2,
      });
    }

    function draw(time) {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        const t = (time || 0) * 0.0014;
        for (const p of particles) {
          p.x += p.dx;
          p.y += p.dy;
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;
          const twinkle = p.baseAlpha * (0.65 + 0.35 * Math.sin(t + p.phase));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(229, 198, 135, ${twinkle.toFixed(3)})`;
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(draw);
    }
    rafId = requestAnimationFrame(draw);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(draw);
      }
    });
  })();

  // ─── FACADE 3D PARALLAX (DESKTOP) ───
  const facade = document.getElementById('facade');
  if (facade && landing && isFinePointer && !prefersReducedMotion) {
    landing.addEventListener('mousemove', (e) => {
      if (hasEntered) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 7;
      const y = (e.clientY / window.innerHeight - 0.5) * -7;
      facade.style.transform = `rotateX(${y}deg) rotateY(${x}deg)`;
    });
    landing.addEventListener('mouseleave', () => {
      facade.style.transform = '';
    });
  }

  // ─── DOOR ENTRY ───
  doors.addEventListener('click', enterPortfolio);
  doors.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      enterPortfolio();
    }
  });

  function enterPortfolio(e) {
    if (hasEntered) return;
    hasEntered = true;

    if (e && e.clientX) {
      const ripple = document.createElement('div');
      ripple.className = 'door-ripple';
      const rect = doors.getBoundingClientRect();
      ripple.style.left = (e.clientX - rect.left - 50) + 'px';
      ripple.style.top = (e.clientY - rect.top - 50) + 'px';
      doors.appendChild(ripple);
    }

    doors.classList.add('open');
    tapText.classList.add('hide');

    setTimeout(() => {
      const burst = document.getElementById('light-burst');
      if (burst) burst.classList.add('active');
    }, 360);

    setTimeout(() => {
      landing.classList.add('entered');
      room.classList.remove('hidden');
      room.classList.add('visible');
      document.documentElement.style.overflow = '';
      if (!isDesktopStage()) {
        document.documentElement.style.overflowY = 'auto';
      } else {
        document.documentElement.style.overflow = 'hidden';
      }
      goToWall(0, true);
    }, 1050);
  }

  // ─── ROOM / NAVIGATION CONTROLLER ───
  function updateChrome(index) {
    currentWall = index;
    wnBtns.forEach((b, i) => b.classList.toggle('active', i === currentWall));
    railDots.forEach((d, i) => d.classList.toggle('active', i === currentWall));

    if (roomNumEl) roomNumEl.textContent = String(index + 1).padStart(2, '0');
    if (roomLabelEl && walls[index]) {
      roomLabelEl.textContent = walls[index].dataset.title || '';
    }
    if (scrollProgress && isDesktopStage()) {
      const pct = totalWalls > 1 ? (index / (totalWalls - 1)) * 100 : 0;
      scrollProgress.style.width = pct + '%';
    }
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === totalWalls - 1;
  }

  function goToWall(index, instant = false) {
    if (index < 0 || index >= totalWalls) return;

    if (isDesktopStage()) {
      walls.forEach((w, i) => {
        w.classList.toggle('active', i === index);
        w.classList.toggle('prev', i < index);
        if (i === index) {
          w.classList.add('in-view');
          if (!instant) w.scrollTop = 0;
        }
      });
      updateChrome(index);

      // Trigger counters when reaching Achievements room (index 6)
      if (index === 6) animateAchievementCounters();
    } else {
      updateChrome(index);
      if (!instant) {
        walls[index].scrollIntoView({ behavior: 'smooth' });
      }
    }
  }

  // Expose helper for any inline/external triggers
  window.scrollToWall = (index) => goToWall(index);

  // Mobile vertical scroll observer
  const mobileObserver = new IntersectionObserver((entries) => {
    if (isDesktopStage()) return;
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        const index = Array.from(walls).indexOf(entry.target);
        if (index !== -1) {
          updateChrome(index);
          if (index === 6) animateAchievementCounters();
        }
      }
    });
  }, { root: null, threshold: 0.28 });

  walls.forEach(w => mobileObserver.observe(w));

  // Desktop mouse wheel navigation across rooms (respecting internal scroll)
  window.addEventListener('wheel', (e) => {
    if (!hasEntered || !isDesktopStage()) return;
    if (fullMenu && fullMenu.classList.contains('open')) return;

    const activeWall = walls[currentWall];
    if (activeWall && activeWall.scrollHeight > activeWall.clientHeight + 8) {
      const atTop = activeWall.scrollTop <= 2;
      const atBottom = activeWall.scrollTop + activeWall.clientHeight >= activeWall.scrollHeight - 4;
      if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
        return; // Let internal vertical scroll happen cleanly
      }
    }

    const now = performance.now();
    if (now < wheelLockUntil || Math.abs(e.deltaY) < 16) return;

    if (e.deltaY > 0 && currentWall < totalWalls - 1) {
      wheelLockUntil = now + 620;
      goToWall(currentWall + 1);
    } else if (e.deltaY < 0 && currentWall > 0) {
      wheelLockUntil = now + 620;
      goToWall(currentWall - 1);
    }
  }, { passive: true });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!hasEntered) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        enterPortfolio();
      }
      return;
    }

    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'Escape' && fullMenu && fullMenu.classList.contains('open')) {
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
      fullMenu.classList.remove('open');
      return;
    }

    if (!isDesktopStage()) return;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      goToWall(currentWall + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      goToWall(currentWall - 1);
    }
  });

  // Handle resize cleanly between desktop stage & mobile scroll
  window.addEventListener('resize', () => {
    if (!hasEntered) return;
    if (isDesktopStage()) {
      document.documentElement.style.overflow = 'hidden';
      goToWall(currentWall, true);
    } else {
      document.documentElement.style.overflow = '';
      document.documentElement.style.overflowY = 'auto';
    }
  }, { passive: true });

  // ─── MENU & BUTTON LISTENERS ───
  if (menuToggle && fullMenu) {
    menuToggle.addEventListener('click', () => {
      const open = fullMenu.classList.toggle('open');
      menuToggle.classList.toggle('active', open);
      menuToggle.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (e) => {
      if (fullMenu.classList.contains('open') && !fullMenu.contains(e.target) && !menuToggle.contains(e.target)) {
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        fullMenu.classList.remove('open');
      }
    });
  }

  wnBtns.forEach(b => {
    b.addEventListener('click', () => {
      goToWall(parseInt(b.dataset.wall, 10));
      if (menuToggle) {
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
      if (fullMenu) fullMenu.classList.remove('open');
    });
  });

  railDots.forEach(dot => {
    dot.addEventListener('click', () => goToWall(parseInt(dot.dataset.wall, 10)));
  });

  if (prevBtn) prevBtn.addEventListener('click', () => goToWall(currentWall - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToWall(currentWall + 1));

  document.querySelectorAll('.wn-btn-footer').forEach(b => {
    b.addEventListener('click', (e) => {
      e.preventDefault();
      goToWall(parseInt(b.dataset.wall, 10));
    });
  });

  if (brandCrest) brandCrest.addEventListener('click', () => goToWall(0));
  if (backToTop) backToTop.addEventListener('click', () => goToWall(0));

  // Mobile scroll progress & back-to-top
  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (isDesktopStage() || scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      if (scrollProgress) scrollProgress.style.width = pct + '%';
      if (backToTop) backToTop.classList.toggle('visible', scrollTop > 450);
      scrollTicking = false;
    });
  }, { passive: true });

  // Keyboard accessibility for project cards
  document.querySelectorAll('.project-folio[role="button"]').forEach(card => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });

  // ─── PORTRAIT SUBTLE PARALLAX (DESKTOP) ───
  const homeWall = document.querySelector('.wall-0');
  const portraitMat = document.querySelector('.portrait-mat');
  if (homeWall && portraitMat && isFinePointer && !prefersReducedMotion) {
    homeWall.addEventListener('mousemove', (e) => {
      const rect = homeWall.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      portraitMat.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    homeWall.addEventListener('mouseleave', () => {
      portraitMat.style.transform = '';
    });
  }

  // ─── ACHIEVEMENT COUNTERS ───
  function animateAchievementCounters() {
    if (countersAnimated) return;
    countersAnimated = true;

    const counters = document.querySelectorAll('.stat-number[data-count]');
    counters.forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }
      const duration = 1600;
      const startTime = performance.now();

      function update(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(update);
      }
      requestAnimationFrame(update);
    });
  }
})();

// ─── SKILLS INTERACTIVITY ───
function replayPanelEntrance(el) {
  if (!el) return;
  el.classList.remove('luxury-panel-enter');
  void el.offsetWidth;
  el.classList.add('luxury-panel-enter');
}

window.showSkillDetail = function (category) {
  const heading = document.getElementById('skills-heading');
  if (heading) heading.style.display = 'none';
  document.getElementById('skills-main-view').style.display = 'none';
  document.querySelectorAll('.skill-detail-view').forEach(v => { v.style.display = 'none'; });
  const activeView = document.getElementById('skill-detail-' + category);
  if (activeView) {
    activeView.style.display = 'flex';
    replayPanelEntrance(activeView);
  }
};

window.hideSkillDetail = function () {
  const heading = document.getElementById('skills-heading');
  if (heading) heading.style.display = '';
  const mainView = document.getElementById('skills-main-view');
  mainView.style.display = 'block';
  replayPanelEntrance(mainView);
  document.querySelectorAll('.skill-detail-view').forEach(v => { v.style.display = 'none'; });
};

// ─── PROJECTS INTERACTIVITY ───
window.showProjectDetail = function (projectId) {
  document.getElementById('projects-main-view').style.display = 'none';
  document.querySelectorAll('.project-detail-view').forEach(v => { v.style.display = 'none'; });
  const activeView = document.getElementById('project-detail-' + projectId);
  if (activeView) {
    activeView.style.display = 'flex';
    replayPanelEntrance(activeView);
  }
};

window.hideProjectDetail = function () {
  const mainView = document.getElementById('projects-main-view');
  mainView.style.display = 'flex';
  replayPanelEntrance(mainView);
  document.querySelectorAll('.project-detail-view').forEach(v => { v.style.display = 'none'; });
};

// ─── RESUME DOWNLOAD ───
window.forceDownloadResume = function (e) {
  e.preventDefault();
  const url = e.currentTarget.getAttribute('href') || 'resume.pdf';
  const btn = e.currentTarget;
  const originalText = btn.innerText;
  btn.innerText = 'Downloading...';

  fetch(url, { cache: 'no-store' })
    .then(res => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.blob();
    })
    .then(blob => {
      const downloadBlob = new Blob([blob], { type: 'application/pdf' });
      const blobUrl = window.URL.createObjectURL(downloadBlob);

      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = blobUrl;
      a.download = 'Vengatesh_Perumal_Resume.pdf';
      document.body.appendChild(a);
      a.click();

      setTimeout(() => { btn.innerText = originalText; }, 600);
      setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(blobUrl);
      }, 2500);
    })
    .catch(err => {
      console.error('Download failed:', err);
      btn.innerText = originalText;
      window.open(url, '_blank');
    });
};

// ─── TYPEWRITER EFFECT ───
(function () {
  const roles = ['Software Developer', 'Competitive Programmer', 'AI Enthusiast', 'Web Developer', 'Problem Solver'];
  const el = document.getElementById('typewriter');
  if (!el) return;
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function type() {
    const current = roles[roleIndex];
    el.textContent = isDeleting ? current.substring(0, charIndex--) : current.substring(0, charIndex++);

    let delay = isDeleting ? 45 : 85;
    if (!isDeleting && charIndex === current.length + 1) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 420;
    }
    setTimeout(type, delay);
  }
  type();
})();
