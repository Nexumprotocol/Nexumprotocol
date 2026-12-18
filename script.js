/* ═══════════════════════════════════════════════════════════
   NEXUM PROTOCOL — MAX LEVEL. MAX CINEMA. MAX EVERYTHING.
   ═══════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ── cinema intro ── */
  window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    setTimeout(fillXP, 900);
    setTimeout(() => $$('.glitch').forEach(g => {
      g.classList.add('glitch--anim');
      setTimeout(() => g.classList.remove('glitch--anim'), 1600);
    }), 2200);
  });
  // fallback if load already fired
  if (document.readyState === 'complete') document.body.classList.add('loaded');

  /* ── XP bar ── */
  function fillXP() {
    const fill = $('#xpFill'), num = $('#xpNum');
    if (!fill) return;
    fill.style.width = '100%';
    const t0 = performance.now(), dur = 2400;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      num.textContent = `${Math.round(eased * 100)} / 100`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ── starfield canvas ── */
  const cv = $('#starfield');
  if (cv) {
    const ctx = cv.getContext('2d');
    let W, H, stars = [], shooting = null, mouse = { x: 0, y: 0 };
    const COLORS = ['#00f0ff', '#39ff14', '#ffd700', '#ffffff', '#cde3ff'];
    const resize = () => {
      W = cv.width = cv.offsetWidth;
      H = cv.height = cv.offsetHeight;
      const n = Math.min(240, Math.floor(W * H / 5200));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        z: Math.random() * 1.6 + .3,
        r: Math.random() * 1.6 + .4,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        tw: Math.random() * Math.PI * 2
      }));
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', e => {
      mouse.x = (e.clientX / innerWidth - .5) * 30;
      mouse.y = (e.clientY / innerHeight - .5) * 30;
    });

    const loop = t => {
      ctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        const a = .35 + Math.sin(t / 620 + s.tw) * .35;
        const px = s.x + mouse.x * s.z * .35;
        const py = s.y + mouse.y * s.z * .35;
        ctx.globalAlpha = Math.max(.05, a);
        ctx.fillStyle = s.c;
        ctx.beginPath();
        ctx.arc(px, py, s.r * s.z, 0, 7);
        ctx.fill();
        if (s.r * s.z > 1.6) {           // glow on big stars
          ctx.globalAlpha = a * .18;
          ctx.beginPath();
          ctx.arc(px, py, s.r * s.z * 4, 0, 7);
          ctx.fill();
        }
        s.y += s.z * .16;                 // slow drift
        if (s.y > H + 4) { s.y = -4; s.x = Math.random() * W; }
      }
      // occasional shooting star
      if (!shooting && Math.random() < .006) {
        shooting = { x: Math.random() * W * .7, y: Math.random() * H * .4, len: 0, life: 0 };
      }
      if (shooting) {
        shooting.life++;
        shooting.x += 9; shooting.y += 4.5;
        shooting.len = Math.min(shooting.len + 9, 130);
        ctx.globalAlpha = Math.max(0, 1 - shooting.life / 55);
        const g = ctx.createLinearGradient(shooting.x, shooting.y, shooting.x - shooting.len, shooting.y - shooting.len / 2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(1, 'transparent');
        ctx.strokeStyle = g; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(shooting.x, shooting.y);
        ctx.lineTo(shooting.x - shooting.len, shooting.y - shooting.len / 2);
        ctx.stroke();
        if (shooting.life > 55) shooting = null;
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ── parallax layers ── */
  const heroBg = $('#heroBg'), quoteBg = $('#quoteBg');
  let sy = 0, ticking = false;
  const onScroll = () => {
    sy = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(() => {
        if (heroBg) heroBg.style.transform = `translateY(${sy * .28}px) scale(1.06)`;
        if (quoteBg) {
          const r = quoteBg.parentElement.getBoundingClientRect();
          quoteBg.style.transform = `translateY(${r.top * -.16}px)`;
        }
        const d = document.documentElement;
        $('#scrollFill').style.width = (sy / (d.scrollHeight - d.clientHeight) * 100) + '%';
        ticking = false;
      });
      ticking = true;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── cursor glow ── */
  const glow = $('#cursorGlow');
  if (glow) {
    let gx = 0, gy = 0, tx = 0, ty = 0;
    window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
    (function follow() {
      gx += (tx - gx) * .09; gy += (ty - gy) * .09;
      glow.style.left = gx + 'px'; glow.style.top = gy + 'px';
      requestAnimationFrame(follow);
    })();
  }

  /* ── reveal on scroll ── */
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.classList.contains('stat')) e.target.classList.add('in-view');
      io.unobserve(e.target);
    });
  }, { threshold: .18, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .stat').forEach(el => io.observe(el));

  /* ── animated counters (live GitHub data w/ graceful fallback) ── */
  const animCount = (el, target, suffix = '') => {
    const t0 = performance.now(), dur = 1600;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1);
      const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const FALLBACK = { repos: 12, stars: 120, followers: 8, follows: 5 };
  async function loadStats() {
    const set = (repos, stars, followers, follows, live) => {
      animCount($('#cRepos'), repos);
      animCount($('#cStars'), stars);
      animCount($('#cFollowers'), followers);
      animCount($('#cFollows'), follows);
      $('#statsSrc').textContent = live
        ? '// LIVE FEED SYNCED WITH CHAIN ✓'
        : '// OFFLINE PREVIEW — STATIC VALUES LOADED';
      $('#statsSrc').style.color = live ? 'var(--green)' : 'var(--gold)';
    };
    try {
      const user = await (await fetch('https://api.github.com/users/Nexumprotocol')).json();
      if (user.message && user.message.includes('API rate limit')) throw new Error('rate limit');
      let stars = 0, page = 1;
      while (page <= 3) {
        const r = await (await fetch(`https://api.github.com/users/Nexumprotocol/repos?per_page=100&page=${page}`)).json();
        if (!Array.isArray(r) || !r.length) break;
        stars += r.reduce((a, x) => a + (x.stargazers_count || 0), 0);
        if (r.length < 100) break;
        page++;
      }
      set(user.public_repos ?? 0, stars, user.followers ?? 0, user.following ?? 0, true);
    } catch {
      set(FALLBACK.repos, FALLBACK.stars, FALLBACK.followers, FALLBACK.follows, false);
    }
  }
  // delay until stats section approaches
  const statsIO = new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting)) { loadStats(); statsIO.disconnect(); }
  }, { threshold: .1 });
  if ($('#stats')) statsIO.observe($('#stats'));

  /* ── HUD nav smooth offset ── */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    window.scrollTo({ top: el.offsetTop - 60, behavior: 'smooth' });
  }));
})();
