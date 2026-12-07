/* ═══════════════════════════════════════════════════════
   VENGATESH PERUMAL — CINEMATIC WALL PORTFOLIO
   script.js — Particles, Door, Cinematic Wall Rotation
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ─── STATE ───
  let currentWall = 0;
  const totalWalls = 9;
  let hasEntered = false;
  let isTransitioning = false;

  // Prevent scrolling before entry
  document.documentElement.style.overflow = 'hidden';

  // ─── ELEMENTS ───
  const loader     = document.getElementById('loader');
  const landing    = document.getElementById('landing');
  const doors      = document.getElementById('doors');
  const tapText    = document.getElementById('tap-text');
  const room       = document.getElementById('room');
  const arrowLeft  = document.getElementById('arrow-left');
  const arrowRight = document.getElementById('arrow-right');
  const wallNav    = document.getElementById('wall-nav');
  const wnBtns     = document.querySelectorAll('.wn-btn');
  const railDots   = document.querySelectorAll('.rail-dot');
  const walls      = document.querySelectorAll('.wall');

  // ─── LOADER ───
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('done'), 900);
  });

  // ─── PARTICLES (24K gold dust) ───
  (function initParticles() {
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    let w, h;
    const particles = [];
    const COUNT = 70;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.35,
        dx: (Math.random() - 0.5) * 0.16,
        dy: (Math.random() - 0.5) * 0.16 - 0.08,
        baseAlpha: Math.random() * 0.28 + 0.08,
        phase: Math.random() * Math.PI * 2,
      });
    }

    function draw(time) {
      ctx.clearRect(0, 0, w, h);
      const t = (time || 0) * 0.0018;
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
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  // ─── FACADE 3D PARALLAX BEFORE ENTRY (DESKTOP) ───
  const facade = document.getElementById('facade');
  if (facade && landing && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    landing.addEventListener('mousemove', (e) => {
      if (hasEntered) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 10;
      const y = (e.clientY / window.innerHeight - 0.5) * -10;
      facade.style.transform = `rotateX(${y}deg) rotateY(${x}deg)`;
    });
    landing.addEventListener('mouseleave', () => {
      facade.style.transform = '';
    });
  }

  // ─── INITIALIZE: Only wall-0 is active ───
  walls[0].classList.add('active');

  // ─── DOOR CLICK → ENTER ───
  doors.addEventListener('click', enterPortfolio);

  function enterPortfolio(e) {
    if (hasEntered) return;
    hasEntered = true;

    // Door click ripple effect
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

    // Trigger light burst slightly after doors start opening
    setTimeout(() => {
      const burst = document.getElementById('light-burst');
      if (burst) burst.classList.add('active');
    }, 400);

    // After doors open, fade landing and reveal the room
    setTimeout(() => {
      landing.classList.add('entered');
      room.classList.remove('hidden');
      room.classList.add('visible');
      document.documentElement.style.overflowY = 'auto'; // Unlock scrolling
    }, 1200);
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

  // Set up Intersection Observer to highlight active nav button & reveal sections reliably
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.25
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');

        const index = Array.from(walls).indexOf(entry.target);
        if (index !== -1) {
          updateNav(index);
        }
      }
    });
  }, observerOptions);

  walls.forEach(wall => {
    const cards = wall.querySelectorAll('.frame-project, .ach-frame, .stat-card, .skill-category');
    cards.forEach(card => card.classList.add('tilt-card'));
    observer.observe(wall);
  });

  // ─── EVENT LISTENERS ───
  const menuToggle = document.getElementById('menu-toggle');
  const fullMenu = document.getElementById('full-menu');

  if (menuToggle && fullMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      fullMenu.classList.toggle('open');
    });
  }

  wnBtns.forEach(b => {
    b.addEventListener('click', () => {
      const target = parseInt(b.dataset.wall);
      scrollToWall(target);
      if (menuToggle) menuToggle.classList.remove('active');
      if (fullMenu) fullMenu.classList.remove('open');
    });
  });

  railDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const target = parseInt(dot.dataset.wall);
      scrollToWall(target);
    });
  });

  const footerBtns = document.querySelectorAll('.wn-btn-footer');
  footerBtns.forEach(b => {
    b.addEventListener('click', (e) => {
      e.preventDefault();
      const target = parseInt(b.dataset.wall);
      scrollToWall(target);
    });
  });

  // Keyboard (Enter to open door)
  document.addEventListener('keydown', (e) => {
    if (!hasEntered) {
      if (e.key === 'Enter' || e.key === ' ') enterPortfolio();
      return;
    }
    // Browser default scrolling handles the rest
  });

  // ─── SCROLL PROGRESS BAR ───
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
      scrollProgress.style.width = scrollPercent + '%';
    }

    // Show/hide back-to-top button
    if (backToTop) {
      if (scrollTop > 500) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }
  });

  // ─── BACK TO TOP & BRAND CREST ───
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      scrollToWall(0);
    });
  }
  const brandCrest = document.getElementById('brand-crest');
  if (brandCrest) {
    brandCrest.addEventListener('click', () => {
      scrollToWall(0);
    });
  }

  // ─── SCROLL REVEAL OBSERVER ───
  const revealElements = document.querySelectorAll('.frame-border, .ach-frame, .frame-project, .skill-category, .ct-link, .frame-large, .wall-title-frame');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-el', 'revealed');
        revealObserver.unobserve(entry.target); // Only animate once
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  revealElements.forEach(el => {
    el.classList.add('reveal-el');
    revealObserver.observe(el);
  });

  // ─── MOUSE PARALLAX ON HOME WALL ───
  const homeWall = document.querySelector('.wall-0');
  if (homeWall) {
    homeWall.addEventListener('mousemove', (e) => {
      const rect = homeWall.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const avatarWrapper = homeWall.querySelector('.avatar-ring-wrapper');
      if (avatarWrapper) {
        avatarWrapper.style.transform = `translateY(${-8 + y * -15}px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
      }
    });
    homeWall.addEventListener('mouseleave', () => {
      const avatarWrapper = homeWall.querySelector('.avatar-ring-wrapper');
      if (avatarWrapper) {
        avatarWrapper.style.transform = '';
      }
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

window.showSkillDetail = function(category) {
  const titleFrame = document.querySelector('.wall-3 .wall-title-frame');
  if (titleFrame) titleFrame.style.display = 'none';
  document.getElementById('skills-main-view').style.display = 'none';
  const views = document.querySelectorAll('.skill-detail-view');
  views.forEach(v => v.style.display = 'none');
  const activeView = document.getElementById('skill-detail-' + category);
  if (activeView) {
    activeView.style.display = 'flex';
    replayPanelEntrance(activeView);
  }
};

window.hideSkillDetail = function() {
  const titleFrame = document.querySelector('.wall-3 .wall-title-frame');
  if (titleFrame) titleFrame.style.display = '';
  const mainView = document.getElementById('skills-main-view');
  mainView.style.display = 'flex';
  replayPanelEntrance(mainView);
  const views = document.querySelectorAll('.skill-detail-view');
  views.forEach(v => v.style.display = 'none');
};

// ─── PROJECTS INTERACTIVITY ───
window.showProjectDetail = function(projectId) {
  document.getElementById('projects-main-view').style.display = 'none';
  const views = document.querySelectorAll('.project-detail-view');
  views.forEach(v => v.style.display = 'none');
  const activeView = document.getElementById('project-detail-' + projectId);
  if (activeView) {
    activeView.style.display = 'flex';
    replayPanelEntrance(activeView);
  }
};

window.hideProjectDetail = function() {
  const mainView = document.getElementById('projects-main-view');
  mainView.style.display = 'flex';
  replayPanelEntrance(mainView);
  const views = document.querySelectorAll('.project-detail-view');
  views.forEach(v => v.style.display = 'none');
};

// ─── RESUME DOWNLOAD (Force Mobile Download) ───
window.forceDownloadResume = function(e) {
  e.preventDefault();
  const url = e.currentTarget.href;
  const btn = e.currentTarget;
  const originalText = btn.innerText;
  btn.innerText = "Downloading...";
  
  fetch(url)
    .then(res => {
      if (!res.ok) throw new Error("Network response was not ok");
      return res.blob();
    })
    .then(blob => {
      // Create a blob with application/octet-stream to force download rather than inline viewing
      const downloadBlob = new Blob([blob], { type: 'application/octet-stream' });
      const blobUrl = window.URL.createObjectURL(downloadBlob);
      
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = blobUrl;
      a.download = 'Vengatesh_Perumal_Resume.pdf';
      document.body.appendChild(a);
      a.click();
      
      setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(blobUrl);
        btn.innerText = originalText;
      }, 500);
    })
    .catch((err) => {
      console.error('Download failed:', err);
      btn.innerText = originalText;
      window.open(url, '_blank');
    });
};

// === TYPEWRITER EFFECT ===
(function() {
  const roles = ['Software Developer', 'Competitive Programmer', 'AI Enthusiast', 'Web Developer', 'Problem Solver'];
  const el = document.getElementById('typewriter');
  if (!el) return;
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  
  function type() {
    const current = roles[roleIndex];
    if (isDeleting) {
      el.textContent = current.substring(0, charIndex--);
    } else {
      el.textContent = current.substring(0, charIndex++);
    }
    
    let delay = isDeleting ? 50 : 100;
    
    if (!isDeleting && charIndex === current.length + 1) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 500;
    }
    
    setTimeout(type, delay);
  }
  type();
})();

// === COUNTER ANIMATION ===
(function() {
  const counters = document.querySelectorAll('.stat-number[data-count]');
  
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const duration = 2000;
        const startTime = performance.now();
        
        function update(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.floor(eased * target);
          el.textContent = current + suffix;
          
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
  }, { threshold: 0.5 });
  
  counters.forEach(c => counterObserver.observe(c));
})();

// === CURSOR SPARKLES ===
(function() {
  const canvas = document.getElementById('sparkles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  // Only enable on desktop
  if (window.innerWidth < 900) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
  });

  const particles = [];
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Create new sparkle on move
    if (Math.random() > 0.5) {
      particles.push({
        x: mouseX,
        y: mouseY,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2 - 1, // slight upward drift
        life: 1,
        color: `hsl(${40 + Math.random() * 20}, 100%, 70%)`,
        size: Math.random() * 3 + 1
      });
    }
  });

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02; // fade out speed
      
      if (p.life <= 0) {
        particles.splice(i, 1);
        i--;
        continue;
      }
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.fill();
    }
    
    requestAnimationFrame(draw);
  }
  
  draw();
})();

// === 3D TILT CARDS & LUXURY CURSOR SPOTLIGHT (DESKTOP) ===
(function() {
  if (window.matchMedia('(hover: none)').matches) return;

  const luxuryCards = document.querySelectorAll('.luxury-card');
  luxuryCards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });

  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      if (window.innerWidth < 900) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const tiltX = ((y - centerY) / centerY) * -6;
      const tiltY = ((x - centerX) / centerX) * 6;

      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.015, 1.015, 1.015)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // === BESPOKE LUXURY CURSOR RING & MAGNETIC BUTTONS (DESKTOP) ===
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const ring = document.getElementById('cursor-ring');
    const dot = document.getElementById('cursor-dot');

    if (ring && dot) {
      let targetX = -100, targetY = -100;
      let ringX = -100, ringY = -100;

      window.addEventListener('mousemove', (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
        ring.classList.add('visible');
        dot.classList.add('visible');
      });

      document.addEventListener('mouseleave', () => {
        ring.classList.remove('visible');
        dot.classList.remove('visible');
      });

      function animateCursor() {
        ringX += (targetX - ringX) * 0.16;
        ringY += (targetY - ringY) * 0.16;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        requestAnimationFrame(animateCursor);
      }
      requestAnimationFrame(animateCursor);

      const interactiveEls = document.querySelectorAll('a, button, .doors, .luxury-card');
      interactiveEls.forEach(el => {
        el.addEventListener('mouseenter', () => ring.classList.add('active'));
        el.addEventListener('mouseleave', () => ring.classList.remove('active'));
      });
    }

    // Subtle magnetic attraction on CTA & floating action buttons
    const magnets = document.querySelectorAll('.btn-gold, .menu-toggle, .back-to-top, .brand-crest');
    magnets.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const relY = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate(${relX}px, ${relY}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }
})();
