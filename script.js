/* =========================================================
   FRIENDSHIP DAY — SCRIPT
   Vanilla JS only. Organized into small modules that each
   own one feature, wired up at the bottom in init().
   ========================================================= */

(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ---------------------------------------------------------
     1. DARK MODE — detect system theme + animate transition
     --------------------------------------------------------- */
  function initTheme() {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = (isDark) => {
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    };
    apply(mql.matches);
    mql.addEventListener('change', (e) => apply(e.matches));
  }

  /* ---------------------------------------------------------
     2. CINEMATIC LOADING SCREEN
     --------------------------------------------------------- */
  function initLoader(onDone) {
    const loader = document.getElementById('loader');
    const fill = document.getElementById('loaderFill');
    const percentLabel = document.getElementById('loaderPercent');

    let progress = 0;
    const tick = () => {
      progress += Math.random() * 14 + 6;
      if (progress >= 100) progress = 100;
      fill.style.width = progress + '%';
      percentLabel.textContent = Math.floor(progress) + '%';

      if (progress < 100) {
        setTimeout(tick, reducedMotion ? 30 : 140);
      } else {
        setTimeout(() => {
          loader.classList.add('is-opening');
          setTimeout(() => {
            loader.classList.add('is-hidden');
            onDone && onDone();
          }, reducedMotion ? 50 : 900);
        }, 200);
      }
    };
    tick();
  }

  /* ---------------------------------------------------------
     3. STARFIELD (dark mode ambience)
     --------------------------------------------------------- */
  function initStars() {
    const layer = document.getElementById('starsLayer');
    const count = window.innerWidth < 600 ? 40 : 80;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 100 + '%';
      s.style.animationDelay = (Math.random() * 3).toFixed(2) + 's';
      s.style.animationDuration = (2 + Math.random() * 3).toFixed(2) + 's';
      frag.appendChild(s);
    }
    layer.appendChild(frag);
  }

  /* ---------------------------------------------------------
     4. FALLING SAKURA PETALS (canvas, perf-friendly)
     --------------------------------------------------------- */
  function initPetals() {
    const canvas = document.getElementById('petalCanvas');
    const ctx = canvas.getContext('2d');
    let w, h, petals, running = true;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function makePetal() {
      return {
        x: Math.random() * w,
        y: -20 - Math.random() * h * 0.5,
        size: 6 + Math.random() * 10,
        speedY: 0.4 + Math.random() * 0.8,
        speedX: (Math.random() - 0.5) * 0.6,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 1.4,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.01 + Math.random() * 0.015,
        hue: Math.random() > 0.5 ? '255,214,232' : '232,217,255',
        opacity: 0.5 + Math.random() * 0.4
      };
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = `rgba(${p.hue}, ${p.opacity})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 0.5, p.size, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function step() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.sway += p.swaySpeed;
        p.x += p.speedX + Math.sin(p.sway) * 0.5;
        p.y += p.speedY;
        p.rotation += p.rotSpeed;
        if (p.y > h + 30) Object.assign(p, makePetal(), { y: -20 });
        drawPetal(p);
      }
      requestAnimationFrame(step);
    }

    resize();
    const count = window.innerWidth < 600 ? 16 : 30;
    petals = Array.from({ length: count }, makePetal);
    window.addEventListener('resize', resize);

    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(step);
    });

    if (!reducedMotion) requestAnimationFrame(step);
  }

  /* ---------------------------------------------------------
     5. AMBIENT FLOATING HEARTS
     --------------------------------------------------------- */
  function initFloatingHearts() {
    if (reducedMotion) return;
    const layer = document.getElementById('floatingHearts');
    const symbols = ['❤', '💕', '✨'];

    function spawn() {
      const heart = document.createElement('span');
      heart.className = 'floating-heart';
      heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      heart.style.left = Math.random() * 100 + '%';
      heart.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
      heart.style.fontSize = (0.7 + Math.random() * 1.1) + 'rem';
      const duration = 9 + Math.random() * 8;
      heart.style.animationDuration = duration + 's';
      layer.appendChild(heart);
      setTimeout(() => heart.remove(), duration * 1000 + 200);
    }

    for (let i = 0; i < 4; i++) setTimeout(spawn, i * 900);
    setInterval(spawn, 2600);
  }

  /* ---------------------------------------------------------
     6. CURSOR TRAIL (desktop only)
     --------------------------------------------------------- */
  function initCursorTrail() {
    if (isTouch || reducedMotion) return;
    const layer = document.getElementById('cursorTrail');
    const symbols = ['❤', '✨', '•'];
    let last = 0;

    window.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - last < 55) return;
      last = now;
      const bit = document.createElement('span');
      bit.className = 'trail-bit';
      bit.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      bit.style.left = e.clientX + 'px';
      bit.style.top = e.clientY + 'px';
      bit.style.fontSize = (8 + Math.random() * 8) + 'px';
      bit.style.color = Math.random() > 0.5 ? 'var(--pink)' : 'var(--gold)';
      layer.appendChild(bit);
      setTimeout(() => bit.remove(), 950);
    });
  }

  /* ---------------------------------------------------------
     7. TYPING ANIMATION — hero greeting
     --------------------------------------------------------- */
  function initTyping() {
    const el = document.getElementById('typedGreeting');
    const text = 'Happy Friendship Day 🌸';
    if (reducedMotion) { el.textContent = text; return; }
    let i = 0;
    (function type() {
      el.textContent = text.slice(0, i);
      i++;
      if (i <= text.length) setTimeout(type, 55);
    })();
  }

  /* ---------------------------------------------------------
     8. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
     --------------------------------------------------------- */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (reducedMotion) { items.forEach(i => i.classList.add('is-visible')); return; }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = el.dataset.delay ? parseInt(el.dataset.delay, 10) : 0;
          setTimeout(() => el.classList.add('is-visible'), delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });

    items.forEach(i => io.observe(i));
  }

  /* ---------------------------------------------------------
     9. FIREWORKS (canvas)
     --------------------------------------------------------- */
  const Fireworks = (() => {
    const canvas = document.getElementById('fireworkCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h, animId;

    function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);

    function burst(x, y, colors) {
      const count = reducedMotion ? 0 : 46;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = 2 + Math.random() * 3.2;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.012 + Math.random() * 0.012,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 2 + Math.random() * 2
        });
      }
      if (!animId) loop();
    }

    function loop() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.035;
        p.life -= p.decay;
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      particles = particles.filter(p => p.life > 0);
      if (particles.length) {
        animId = requestAnimationFrame(loop);
      } else {
        animId = null;
      }
    }

    function show(times = 1) {
      const palette = ['#FFD6E8', '#E8D9FF', '#DFF6FF', '#E8C87E', '#FFFFFF'];
      for (let t = 0; t < times; t++) {
        setTimeout(() => {
          const x = w * (0.25 + Math.random() * 0.5);
          const y = h * (0.2 + Math.random() * 0.35);
          burst(x, y, palette);
        }, t * 420);
      }
    }

    return { show };
  })();

  /* ---------------------------------------------------------
     10. CONFETTI BURST (lightweight DOM confetti)
     --------------------------------------------------------- */
  function confettiBurst(originEl) {
    if (reducedMotion) return;
    const rect = originEl.getBoundingClientRect();
    const colors = ['#FFD6E8', '#E8D9FF', '#DFF6FF', '#E8C87E'];
    for (let i = 0; i < 26; i++) {
      const piece = document.createElement('span');
      const size = 6 + Math.random() * 6;
      piece.style.cssText = `
        position:fixed; left:${rect.left + rect.width / 2}px; top:${rect.top}px;
        width:${size}px; height:${size * 0.5}px; background:${colors[i % colors.length]};
        z-index:9998; pointer-events:none; border-radius:2px;
        transform: rotate(${Math.random() * 360}deg);
      `;
      document.body.appendChild(piece);
      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 180;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - 60;
      piece.animate([
        { transform: piece.style.transform + ' translate(0,0)', opacity: 1 },
        { transform: `rotate(${Math.random() * 720}deg) translate(${dx}px, ${dy + 260}px)`, opacity: 0 }
      ], { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.3,1)' })
        .onfinish = () => piece.remove();
    }
  }

  /* ---------------------------------------------------------
     11. "OPEN MY HEART" — unlock appreciation section
     --------------------------------------------------------- */
  function initOpenHeart() {
    const btn = document.getElementById('openHeartBtn');
    const locked = document.getElementById('appreciationLocked');
    const grid = document.getElementById('appreciationGrid');
    const locket = document.getElementById('locket');

    btn.addEventListener('click', () => {
      if (btn.classList.contains('is-opened')) return;
      btn.classList.add('is-opened');
      btn.querySelector('.btn-open-heart__label').textContent = 'Heart Opened';

      locket.classList.add('is-opening');
      confettiBurst(btn);
      Fireworks.show(3);

      if (navigator.vibrate) navigator.vibrate([20, 40, 20]);

      setTimeout(() => {
        locked.classList.add('is-hidden');
        grid.classList.add('is-unlocked');
        document.getElementById('appreciation').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }, 500);
    });
  }

  /* ---------------------------------------------------------
     12. GALLERY LIGHTBOX
     --------------------------------------------------------- */
  function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const img = document.getElementById('lightboxImg');
    const closeBtn = document.getElementById('lightboxClose');

    document.querySelectorAll('[data-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        img.src = btn.dataset.full;
        img.alt = btn.querySelector('img')?.alt || 'Photo';
        lightbox.hidden = false;
        closeBtn.focus();
      });
    });

    function close() { lightbox.hidden = true; }
    closeBtn.addEventListener('click', close);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lightbox.hidden) close(); });
  }

  /* ---------------------------------------------------------
     13. QUOTES ROTATION
     --------------------------------------------------------- */
  function initQuotes() {
    const items = document.querySelectorAll('.quotes__item');
    if (items.length < 2) return;
    let i = 0;
    setInterval(() => {
      items[i].classList.remove('is-active');
      i = (i + 1) % items.length;
      items[i].classList.add('is-active');
    }, 4200);
  }

  /* ---------------------------------------------------------
     14b. GENTLE MOUSE-PARALLAX TILT (desktop only)
     --------------------------------------------------------- */
  function initTilt() {
    if (isTouch || reducedMotion) return;
    const targets = document.querySelectorAll('.hero__card, .gallery__main, .gallery__side');

    targets.forEach((el) => {
      let raf = null;
      el.addEventListener('mouseenter', () => el.classList.add('is-tilting'));
      el.addEventListener('mousemove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          const max = el.classList.contains('hero__card') ? 5 : 9;
          el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
          raf = null;
        });
      });
      el.addEventListener('mouseleave', () => {
        el.classList.remove('is-tilting');
        el.style.transform = '';
      });
    });
  }

  /* ---------------------------------------------------------
     14c. MEMORY CARD HOVER SPARKS
     --------------------------------------------------------- */
  function initMemorySparks() {
    if (reducedMotion) return;
    const symbols = ['❤', '✨', '🌸'];
    document.querySelectorAll('.memory-card').forEach((card) => {
      let cooldown = false;
      card.addEventListener('mouseenter', () => {
        if (cooldown) return;
        cooldown = true;
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            const spark = document.createElement('span');
            spark.className = 'memory-card__spark';
            spark.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            spark.style.left = (20 + Math.random() * 60) + '%';
            card.appendChild(spark);
            setTimeout(() => spark.remove(), 1000);
          }, i * 120);
        }
        setTimeout(() => { cooldown = false; }, 700);
      });
    });
  }

  /* ---------------------------------------------------------
     14d. FOOTER FIREWORK FINALE
     --------------------------------------------------------- */
  function initFooterFinale() {
    const footer = document.querySelector('.footer');
    if (!footer) return;
    let fired = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !fired) {
          fired = true;
          if (!reducedMotion) Fireworks.show(3);
          io.disconnect();
        }
      });
    }, { threshold: 0.5 });
    io.observe(footer);
  }

  /* ---------------------------------------------------------
     14. MUSIC PLAYER
     --------------------------------------------------------- */
  function initMusic() {
    const player = document.getElementById('musicPlayer');
    const audio = document.getElementById('bgMusic');
    const toggle = document.getElementById('musicToggle');
    const playBtn = document.getElementById('playBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const muteBtn = document.getElementById('muteBtn');
    const volume = document.getElementById('volumeSlider');

    audio.volume = 0.45;

    toggle.addEventListener('click', () => player.classList.toggle('is-open'));

    function play() {
      audio.play().catch(() => {
        /* Autoplay/asset may be blocked or assets/music.mp3 missing —
           fail silently, the panel controls remain available. */
      });
      toggle.classList.add('is-playing');
      toggle.setAttribute('aria-pressed', 'true');
    }
    function pause() {
      audio.pause();
      toggle.classList.remove('is-playing');
      toggle.setAttribute('aria-pressed', 'false');
    }

    playBtn.addEventListener('click', play);
    pauseBtn.addEventListener('click', pause);
    muteBtn.addEventListener('click', () => {
      audio.muted = !audio.muted;
      muteBtn.textContent = audio.muted ? '🔇' : '🔊';
      muteBtn.setAttribute('aria-pressed', String(audio.muted));
    });
    volume.addEventListener('input', () => { audio.volume = volume.value / 100; });

    // Start music gently after the first user interaction, as requested.
    const startOnce = () => {
      play();
      window.removeEventListener('pointerdown', startOnce);
      window.removeEventListener('keydown', startOnce);
    };
    window.addEventListener('pointerdown', startOnce, { once: true });
    window.addEventListener('keydown', startOnce, { once: true });
  }

  /* ---------------------------------------------------------
     INIT
     --------------------------------------------------------- */
  function init() {
    initTheme();
    initStars();
    initPetals();
    initFloatingHearts();
    initCursorTrail();
    initScrollReveal();
    initOpenHeart();
    initLightbox();
    initQuotes();
    initMusic();
    initTilt();
    initMemorySparks();
    initFooterFinale();

    initLoader(() => {
      initTyping();
      if (!reducedMotion) Fireworks.show(2);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
