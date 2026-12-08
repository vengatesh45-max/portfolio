/* ═══════════════════════════════════════════════════════
   VENGATESH PERUMAL — HAUTE LUXURY PORTFOLIO ATELIER
   script.js — Smooth Interactions, Choreography & Metrics
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ─── STATE ───
  let currentWall = 0;
  const totalWalls = 9;
  let hasEntered = false;

  // Prevent scrolling before door entry
  document.documentElement.style.overflow = 'hidden';

  // ─── ELEMENTS ───
  const loader   = document.getElementById('loader');
  const landing  = document.getElementById('landing');
  const doors    = document.getElementById('doors');
  const tapText  = document.getElementById('tap-text');
  const room     = document.getElementById('room');
  const wnBtns   = document.querySelectorAll('.wn-btn');
  const railDots = document.querySelectorAll('.rail-dot');
  const walls    = document.querySelectorAll('.wall');

  // ─── LOADER ───
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('done'), 750);
  });

  // ─── SUBTLE AMBIENT GOLD MOTES (PERFORMANCE OPTIMIZED) ───
  (function initParticles() {
    const canvas = document.getElementById('particles');
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext('2d');
    let w, h, rafId;
    const particles = [];
    const COUNT = window.innerWidth < 900 ? 24 : 44;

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
        r: Math.random() * 1.4 + 0.35,
        dx: (Math.random() - 0.5) * 0.14,
        dy: (Math.random() - 0.5) * 0.14 - 0.06,
        baseAlpha: Math.random() * 0.24 + 0.06,
        phase: Math.random() * Math.PI * 2,
      });
    }

    function draw(time) {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        const t = (time || 0) * 0.0016;
        for (const p of particles) {
          p.x += p.dx;
          p.y += p.dy;
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;
          const twinkle = p.baseAlpha * (0.6 + 0.4 * Math.sin(t + p.phase));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(246, 223, 150, ${twinkle.toFixed(3)})`;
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

  // ─── FACADE 3D PARALLAX BEFORE ENTRY (DESKTOP) ───
  const facade = document.getElementById('facade');
  if (facade && landing && isFinePointer && !prefersReducedMotion) {
    landing.addEventListener('mousemove', (e) => {
      if (hasEntered) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 8;
      const y = (e.clientY / window.innerHeight - 0.5) * -8;
      facade.style.transform = `rotateX(${y}deg) rotateY(${x}deg)`;
    });
    landing.addEventListener('mouseleave', () => {
      facade.style.transform = '';
    });
  }

  // ─── INITIALIZE: Only wall-0 is active ───
  if (walls.length) walls[0].classList.add('active', 'in-view');

  // ─── DOOR CLICK → ENTER ───
  doors.addEventListener('click', enterPortfolio);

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
    }, 380);

    setTimeout(() => {
      landing.classList.add('entered');
      room.classList.remove('hidden');
      room.classList.add('visible');
      document.documentElement.style.overflow = '';
      document.documentElement.style.overflowY = 'auto';
    }, 1150);
  }

  // ─── SCROLL NAVIGATION ───
  function scrollToWall(index) {
    if (index < 0 || index >= totalWalls) return;
    walls[index].scrollIntoView({ behavior: 'smooth' });
  }

  function updateNav(index) {
    currentWall = index;
    wnBtns.forEach((b, i) => b.classList.toggle('active', i === currentWall));
    railDots.forEach((d, i) => d.classList.toggle('active', i === currentWall));
  }

  // Unified Intersection Observer for section reveals & active nav sync
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        const index = Array.from(walls).indexOf(entry.target);
        if (index !== -1) updateNav(index);
      }
    });
  }, { root: null, rootMargin: '0px', threshold: 0.22 });

  walls.forEach(wall => {
    const cards = wall.querySelectorAll('.ach-frame, .stat-card');
    cards.forEach(card => card.classList.add('tilt-card'));
    observer.observe(wall);
  });

  // ─── MENU & NAV LISTENERS ───
  const menuToggle = document.getElementById('menu-toggle');
  const fullMenu = document.getElementById('full-menu');

  if (menuToggle && fullMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      fullMenu.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (fullMenu.classList.contains('open') && !fullMenu.contains(e.target) && !menuToggle.contains(e.target)) {
        menuToggle.classList.remove('active');
        fullMenu.classList.remove('open');
      }
    });
  }

  wnBtns.forEach(b => {
    b.addEventListener('click', () => {
      scrollToWall(parseInt(b.dataset.wall, 10));
      if (menuToggle) menuToggle.classList.remove('active');
      if (fullMenu) fullMenu.classList.remove('open');
    });
  });

  railDots.forEach(dot => {
    dot.addEventListener('click', () => {
      scrollToWall(parseInt(dot.dataset.wall, 10));
    });
  });

  document.querySelectorAll('.wn-btn-footer').forEach(b => {
    b.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToWall(parseInt(b.dataset.wall, 10));
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!hasEntered && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      enterPortfolio();
    }
  });

  // ─── SCROLL PROGRESS & BACK TO TOP ───
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const brandCrest = document.getElementById('brand-crest');

  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

      if (scrollProgress) scrollProgress.style.width = scrollPercent + '%';
      if (backToTop) backToTop.classList.toggle('visible', scrollTop > 500);
      scrollTicking = false;
    });
  }, { passive: true });

  if (backToTop) backToTop.addEventListener('click', () => scrollToWall(0));
  if (brandCrest) brandCrest.addEventListener('click', () => scrollToWall(0));

  // ─── MOUSE PARALLAX ON HERO PORTRAIT (DESKTOP) ───
  const homeWall = document.querySelector('.wall-0');
  if (homeWall && isFinePointer && !prefersReducedMotion) {
    homeWall.addEventListener('mousemove', (e) => {
      const rect = homeWall.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const avatarWrapper = homeWall.querySelector('.avatar-ring-wrapper');
      if (avatarWrapper) {
        avatarWrapper.style.transform = `translateY(${y * -10}px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      }
    });
    homeWall.addEventListener('mouseleave', () => {
      const avatarWrapper = homeWall.querySelector('.avatar-ring-wrapper');
      if (avatarWrapper) avatarWrapper.style.transform = '';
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
  const titleFrame = document.querySelector('.wall-3 .wall-title-frame');
  if (titleFrame) titleFrame.style.display = 'none';
  document.getElementById('skills-main-view').style.display = 'none';
  document.querySelectorAll('.skill-detail-view').forEach(v => { v.style.display = 'none'; });
  const activeView = document.getElementById('skill-detail-' + category);
  if (activeView) {
    activeView.style.display = 'flex';
    replayPanelEntrance(activeView);
  }
};

window.hideSkillDetail = function () {
  const titleFrame = document.querySelector('.wall-3 .wall-title-frame');
  if (titleFrame) titleFrame.style.display = '';
  const mainView = document.getElementById('skills-main-view');
  mainView.style.display = 'flex';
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

// ─── RESUME DOWNLOAD (Force Mobile Download) ───
window.forceDownloadResume = function (e) {
  e.preventDefault();
  const url = e.currentTarget.getAttribute('href') || 'Vengatesh_Perumal_Resume.pdf';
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

      setTimeout(() => {
        btn.innerText = originalText;
      }, 600);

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

    let delay = isDeleting ? 45 : 90;
    if (!isDeleting && charIndex === current.length + 1) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 450;
    }
    setTimeout(type, delay);
  }
  type();
})();

// ─── COUNTER ANIMATION ───
(function () {
  const counters = document.querySelectorAll('.stat-number[data-count]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1800;
        const startTime = performance.now();

        function update(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(eased * target) + suffix;

          if (progress < 1) {
            requestAnimationFrame(update);
          } else {
            const card = el.closest('.stat-card');
            if (card) card.classList.add('stat-pop');
          }
        }
        requestAnimationFrame(update);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.45 });

  counters.forEach(c => counterObserver.observe(c));
})();

// ─── DESKTOP POINTER SPOTLIGHT, 3D TILT & MAGNETIC CTAS ───
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.luxury-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });

  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      if (window.innerWidth < 900) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const tiltX = ((y - rect.height / 2) / (rect.height / 2)) * -5;
      const tiltY = ((x - rect.width / 2) / (rect.width / 2)) * 5;
      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.012, 1.012, 1.012)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  document.querySelectorAll('.btn-gold, .btn-outline-luxury, .menu-toggle, .back-to-top, .brand-crest').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const relX = (e.clientX - rect.left - rect.width / 2) * 0.2;
      const relY = (e.clientY - rect.top - rect.height / 2) * 0.2;
      btn.style.transform = `translate(${relX}px, ${relY}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
})();
