/* ============================================================
   STACKLY LEADERSHIP — main.js
   ============================================================ */
(function(){
  "use strict";

  /* ---------- Sticky header shrink on scroll ---------- */
  const header = document.querySelector('.site-header');
  function onScrollHeader(){
    if(!header) return;
    header.classList.toggle('scrolled', window.scrollY > 30);
  }
  document.addEventListener('scroll', onScrollHeader, {passive:true});
  onScrollHeader();

  /* ---------- Hamburger menu (mobile) ---------- */
  const hamburger = document.querySelector('.site-header .hamburger');
  const mobilePanel = document.querySelector('.mobile-nav-panel');
  const scrim = document.querySelector('.nav-scrim');

  function lockScroll(lock){
    const html = document.documentElement;
    const body = document.body;
    if(lock){
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
    }else{
      html.style.overflow = '';
      body.style.overflow = '';
    }
  }
  function closeMobileNav(){
    hamburger && hamburger.classList.remove('open');
    mobilePanel && mobilePanel.classList.remove('open');
    scrim && scrim.classList.remove('open');
    hamburger && hamburger.setAttribute('aria-expanded','false');
    lockScroll(false);
  }
  function openMobileNav(){
    hamburger && hamburger.classList.add('open');
    mobilePanel && mobilePanel.classList.add('open');
    scrim && scrim.classList.add('open');
    hamburger && hamburger.setAttribute('aria-expanded','true');
    lockScroll(true);
  }
  if(hamburger){
    hamburger.addEventListener('click', function(){
      const isOpen = hamburger.classList.contains('open');
      isOpen ? closeMobileNav() : openMobileNav();
    });
  }
  scrim && scrim.addEventListener('click', closeMobileNav);
  document.querySelectorAll('.mobile-nav-close').forEach(btn=>{
    btn.addEventListener('click', closeMobileNav);
  });
  document.querySelectorAll('.mobile-nav-panel a').forEach(a=>{
    a.addEventListener('click', closeMobileNav);
  });
  window.addEventListener('keydown', e=>{
    if(e.key === 'Escape') closeMobileNav();
  });
  window.addEventListener('resize', ()=>{
    if(window.innerWidth > 960) closeMobileNav();
  });

  /* ---------- Active nav highlighting (desktop + mobile) ---------- */
  (function highlightActiveNav(){
    const path = (location.pathname.split('/').pop() || 'index.html');
    document.querySelectorAll('.main-nav a, .mobile-nav-panel a').forEach(a=>{
      if(a.classList.contains('mobile-nav-brand')) return;
      const href = (a.getAttribute('href')||'').split('/').pop();
      if(href === path || (href === 'index.html' && path === '')){
        a.classList.add('active');
      }
    });
  })();

  /* ---------- Spotlight hover cards ---------- */
  document.querySelectorAll('.spotlight-card').forEach(card=>{
    card.addEventListener('mousemove', e=>{
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left)+'px');
      card.style.setProperty('--my', (e.clientY - rect.top)+'px');
    });
  });

  /* ---------- 3D tilt cards ---------- */
  document.querySelectorAll('.tilt-card').forEach(card=>{
    const inner = card.querySelector('.tilt-inner') || card;
    card.addEventListener('mousemove', e=>{
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left)/rect.width - 0.5;
      const y = (e.clientY - rect.top)/rect.height - 0.5;
      inner.style.transform = `rotateY(${x*14}deg) rotateX(${-y*14}deg) translateZ(10px)`;
    });
    card.addEventListener('mouseleave', ()=>{
      inner.style.transform = 'rotateY(0deg) rotateX(0deg) translateZ(0)';
    });
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-scale, .reveal-left, .reveal-right, .reveal-blur, .reveal-zoom, .logo-row .logo-chip');
  if('IntersectionObserver' in window && revealEls.length){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },{threshold:0.15, rootMargin:'0px 0px -40px 0px'});
    revealEls.forEach(el=>io.observe(el));
  } else {
    revealEls.forEach(el=>el.classList.add('in'));
  }

  /* ---------- Mission & Vision sequenced reveal ---------- */
  (function missionVisionSequence(){
    const sec = document.querySelector('.mv-section');
    if(!sec) return;
    if(!('IntersectionObserver' in window)){ sec.classList.add('in'); return; }
    const io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          sec.classList.add('in');
          io.unobserve(sec);
        }
      });
    },{threshold:.25});
    io.observe(sec);
  })();

  /* ---------- Animated counters ---------- */
  document.querySelectorAll('[data-count]').forEach(el=>{
    const target = parseFloat(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    let started = false;
    const io = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting && !started){
          started = true;
          let start = 0;
          const dur = 1400;
          const t0 = performance.now();
          function tick(t){
            const p = Math.min((t - t0)/dur, 1);
            const eased = 1 - Math.pow(1-p, 3);
            const val = target * eased;
            el.textContent = (Number.isInteger(target) ? Math.round(val) : val.toFixed(1)) + suffix;
            if(p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          io.unobserve(el);
        }
      });
    },{threshold:0.4});
    io.observe(el);
  });

  /* ---------- Watch the trailer: redirect to 404 ---------- */
  document.querySelectorAll('a.watch-trailer').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      window.location.href = '404.html';
    });
  });

  /* ---------- Custom trailer player controls ---------- */
  (function trailerPlayer(){
    const wrap = document.querySelector('.video-player');
    if(!wrap) return;
    const video  = wrap.querySelector('video');
    const overlay= wrap.querySelector('.vp-overlay');
    const bigPlay= wrap.querySelector('.vp-big-play');
    const playBtn= wrap.querySelector('.vp-play');
    const muteBtn= wrap.querySelector('.vp-mute');
    const fullBtn= wrap.querySelector('.vp-fullscreen');
    const seek   = wrap.querySelector('.vp-seek');
    const timeEl = wrap.querySelector('.vp-time');
    let controlsTimer = null;

    function fmt(s){
      if(!isFinite(s)) s = 0;
      const m = Math.floor(s/60), sec = Math.floor(s%60);
      return m + ':' + (sec<10?'0':'') + sec;
    }
    function syncUI(){
      if(video.paused){
        playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
        overlay.classList.remove('hidden');
      }else{
        playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
        overlay.classList.add('hidden');
      }
    }
    function showControls(){
      wrap.classList.add('vp-show');
      if(controlsTimer) clearTimeout(controlsTimer);
      controlsTimer = setTimeout(function(){ wrap.classList.remove('vp-show'); }, 2600);
    }
    video.addEventListener('play', syncUI);
    video.addEventListener('pause', syncUI);
    video.addEventListener('ended', syncUI);
    video.addEventListener('timeupdate', function(){
      if(!seek.dataset.drag){
        seek.value = video.duration ? (video.currentTime/video.duration*100) : 0;
      }
      timeEl.textContent = fmt(video.currentTime) + ' / ' + fmt(video.duration);
    });
    video.addEventListener('loadedmetadata', function(){
      timeEl.textContent = fmt(0) + ' / ' + fmt(video.duration);
    });
    function togglePlay(){
      window.location.href = '404.html';
    }
    overlay.addEventListener('click', togglePlay);
    bigPlay.addEventListener('click', function(e){ e.stopPropagation(); togglePlay(); });
    playBtn.addEventListener('click', togglePlay);
    seek.addEventListener('input', function(){
      seek.dataset.drag = '1';
      const t = seek.value/100 * (video.duration||0);
      timeEl.textContent = fmt(t) + ' / ' + fmt(video.duration);
    });
    seek.addEventListener('change', function(){
      delete seek.dataset.drag;
      if(video.duration) video.currentTime = seek.value/100 * video.duration;
    });
    muteBtn.addEventListener('click', function(){
      video.muted = !video.muted;
      muteBtn.innerHTML = video.muted
        ? '<i class="fa-solid fa-volume-xmark"></i>'
        : '<i class="fa-solid fa-volume-high"></i>';
    });
    fullBtn.addEventListener('click', function(){
      if(document.fullscreenElement) document.exitFullscreen();
      else if(wrap.requestFullscreen) wrap.requestFullscreen();
    });
    wrap.addEventListener('mousemove', showControls);
    wrap.addEventListener('mouseleave', function(){ wrap.classList.remove('vp-show'); });
    wrap.addEventListener('dblclick', function(){
      if(document.fullscreenElement) document.exitFullscreen();
      else if(wrap.requestFullscreen) wrap.requestFullscreen();
    });
    document.addEventListener('keydown', function(e){
      if(e.code === 'Space' && document.activeElement === wrap){
        e.preventDefault();
        togglePlay();
      }
    });
    syncUI();
  })();

  /* ---------- Native videos (controls): play button redirects to 404 (except summit recap) ---------- */
  document.querySelectorAll('video[controls]:not(#summitVideo)').forEach(function(v){
    v.addEventListener('play', function(){
      window.location.href = '404.html';
    });
  });

  /* ---------- Ad cards: one-by-one jump-in on scroll ---------- */
  (function adGridJumpIn(){
    const grids = document.querySelectorAll('.ad-grid');
    grids.forEach(function(grid){
      if(!('IntersectionObserver' in window)){
        grid.classList.add('in');
        return;
      }
      const io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            grid.classList.add('in');
            io.unobserve(grid);
          }
        });
      },{ threshold:.2 });
      io.observe(grid);
    });
  })();

  /* ---------- Footer accordion (mobile expandable) ---------- */
  document.querySelectorAll('.footer-col h4[data-toggle]').forEach(h4=>{
    h4.addEventListener('click', ()=>{
      if(window.innerWidth > 860) return;
      h4.parentElement.classList.toggle('open');
    });
  });

  /* ---------- Full-page intro (parrot-green 3D loading overlay) — home + navigation pages only ---------- */
  (function siteIntro(){
    const page = (location.pathname.split('/').pop() || 'index.html');
    const introPages = ['index.html','about.html','programs.html','resources.html','events.html','contact.html'];
    if(introPages.indexOf(page) === -1) return;
    if(document.body.classList.contains('error-page')) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let intro = document.querySelector('.site-intro');
    if(!intro){
      intro = document.createElement('div');
      intro.className = 'site-intro';
      intro.setAttribute('aria-hidden','true');
      intro.innerHTML =
        '<div class="hi-scene">' +
          '<div class="hi-shape hi-cube"><span class="hi-face f1"></span><span class="hi-face f2"></span><span class="hi-face f3"></span><span class="hi-face f4"></span><span class="hi-face f5"></span><span class="hi-face f6"></span></div>' +
          '<div class="hi-shape hi-cube hi-cube-b"><span class="hi-face f1"></span><span class="hi-face f2"></span><span class="hi-face f3"></span><span class="hi-face f4"></span><span class="hi-face f5"></span><span class="hi-face f6"></span></div>' +
          '<div class="hi-shape hi-ring"></div>' +
          '<div class="hi-shape hi-ring hi-ring-b"></div>' +
          '<div class="hi-shape hi-orbit"><span class="hi-orbit-spin"><span class="hi-orb"></span></span></div>' +
          '<div class="hi-shape hi-sphere"></div>' +
          '<div class="hi-shape hi-bars"><span></span><span></span><span></span><span></span><span></span></div>' +
        '</div>' +
        '<div class="hi-brand">' +
          '<span class="hi-logo">Stackly</span>' +
          '<span class="hi-tag">Ascension Programme</span>' +
        '</div>' +
        '<div class="hi-bar"><span class="hi-fill"></span></div>';
      document.body.insertBefore(intro, document.body.firstChild);
    }
    const video = document.getElementById('hero-bg-video');
    const shade = document.querySelector('.hero-bg-shade');

    function reveal(){
      intro.classList.add('done');
      if(shade) shade.classList.add('play');
      if(video){
        video.classList.add('play');
        const p = video.play();
        if(p && p.catch) p.catch(function(){});
      }
      lockScroll(false);
      setTimeout(function(){
        if(intro && intro.parentNode) intro.parentNode.removeChild(intro);
      }, 1000);
    }

    if(reduced){
      intro.classList.add('skip');
      reveal();
      return;
    }
    if(sessionStorage.getItem('stackly_skip_intro') === '1'){
      sessionStorage.removeItem('stackly_skip_intro');
      intro.classList.add('skip');
      reveal();
      return;
    }
    lockScroll(true);
    setTimeout(reveal, 1800);
  })();

  /* ---------- Anchor tabs: hover spotlight ---------- */
  document.querySelectorAll('.anchor-tabs .tabs-inner').forEach(bar=>{
    const spot = bar.querySelector('.tabs-spotlight');
    if(!spot) return;
    bar.addEventListener('mousemove', e=>{
      const r = bar.getBoundingClientRect();
      spot.style.left = (e.clientX - r.left) + 'px';
      spot.style.top = (e.clientY - r.top) + 'px';
    });
  });

  /* ---------- Anchor tabs: scroll-spy + sliding highlight ---------- */
  (function anchorTabsSpy(){
    const tabs = document.querySelector('.anchor-tabs .tabs-inner');
    if(!tabs) return;
    const links = Array.from(tabs.querySelectorAll('a[href^="#"]'));
    const spyLinks = links.filter(a => !a.classList.contains('next'));
    if(!spyLinks.length) return;
    const sections = spyLinks
      .map(a => document.getElementById(a.getAttribute('href').slice(1)))
      .filter(Boolean);

    let indicator = tabs.querySelector('.tabs-indicator');
    if(!indicator){
      indicator = document.createElement('div');
      indicator.className = 'tabs-indicator';
      indicator.setAttribute('aria-hidden','true');
      tabs.appendChild(indicator);
    }

    function position(){
      const active = tabs.querySelector('a.active');
      if(!active){ indicator.style.opacity = '0'; return; }
      const tr = tabs.getBoundingClientRect();
      const ar = active.getBoundingClientRect();
      indicator.style.opacity = '1';
      indicator.style.width = ar.width + 'px';
      indicator.style.left = (ar.left - tr.left) + 'px';
    }

    function setActive(id){
      let changed = false;
      spyLinks.forEach(a => {
        const on = a.getAttribute('href') === '#' + id;
        if(on !== a.classList.contains('active')){
          a.classList.toggle('active', on);
          changed = true;
        }
      });
      if(changed) position();
    }

    function onScroll(){
      const threshold = 160;
      let current = spyLinks[0].getAttribute('href').slice(1);
      sections.forEach(sec => {
        if(sec && sec.getBoundingClientRect().top <= threshold) current = sec.id;
      });
      if(window.innerHeight + window.scrollY >= document.body.scrollHeight - 4){
        current = sections[sections.length - 1].id;
      }
      setActive(current);
    }

    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('resize', position);
    onScroll();
  })();

  /* ----------------------------------------------------------
     Social icons -> 404 page, storing exact origin section/scroll
     so the 404 "Go Back" button restores the precise spot.
     ---------------------------------------------------------- */
  document.querySelectorAll('.social-icon').forEach(icon=>{
    icon.addEventListener('click', function(e){
      e.preventDefault();
      const state = {
        page: location.pathname.split('/').pop() || 'index.html',
        scrollY: window.scrollY,
        section: nearestSectionId()
      };
      sessionStorage.setItem('stackly_last_location', JSON.stringify(state));
      window.location.href = '404.html';
    });
  });

  function nearestSectionId(){
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(sec=>{
      const rect = sec.getBoundingClientRect();
      if(rect.top <= 140){ current = sec.id; }
    });
    return current;
  }

  /* Track last visited normal page + scroll continuously,
     so ANY route into 404.html (not only via social icons)
     can still fall back accurately. */
  window.addEventListener('beforeunload', function(){
    if(location.pathname.indexOf('404.html') === -1){
      const state = {
        page: location.pathname.split('/').pop() || 'index.html',
        scrollY: window.scrollY,
        section: nearestSectionId()
      };
      sessionStorage.setItem('stackly_last_location', JSON.stringify(state));
    }
  });

  /* Restore exact scroll position when arriving back from 404 */
  (function restoreScrollIfNeeded(){
    const raw = sessionStorage.getItem('stackly_restore_scroll');
    if(raw === null) return;
    const y = parseFloat(raw);
    sessionStorage.removeItem('stackly_restore_scroll');

    function jump(){
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo({top:y, left:0, behavior:'instant'});
    }

    function restoreSmooth(){
      document.documentElement.style.scrollBehavior = '';
    }

    /* First pass immediately so we land near the spot right away. */
    requestAnimationFrame(jump);

    /* Images, fonts and videos shift layout late, which moves the
       saved position. Re-apply after load until the document has
       settled at the target, but stop if the user scrolls away. */
    let userMoved = false;
    window.addEventListener('wheel', ()=>{ userMoved = true; }, {passive:true});
    window.addEventListener('touchmove', ()=>{ userMoved = true; }, {passive:true});
    window.addEventListener('keydown', ()=>{ userMoved = true; }, {passive:true});

    window.addEventListener('load', ()=>{
      let guard = 0;
      let lastY = -1;
      (function settle(){
        if(userMoved) return;
        if(Math.abs(window.scrollY - y) < 4 && Math.abs(window.scrollY - lastY) < 1){
          restoreSmooth();
          return; /* reached target and stable */
        }
        lastY = window.scrollY;
        jump();
        guard++;
        if(guard < 60) requestAnimationFrame(settle);
        else restoreSmooth();
      })();
    });
  })();

  /* ---------- Password eye toggle (all pages) ---------- */
  document.querySelectorAll('.toggle-eye').forEach(function(btn){
    const wrap = btn.closest('.input-wrap');
    if(!wrap) return;
    const input = wrap.querySelector('input');
    if(!input) return;

    btn.setAttribute('type','button');
    btn.setAttribute('aria-label','Show password');
    btn.setAttribute('aria-pressed','false');

    btn.addEventListener('click', function(evt){
      evt.preventDefault();
      evt.stopPropagation();
      const isPassword = input.getAttribute('type') === 'password';
      input.setAttribute('type', isPassword ? 'text' : 'password');
      btn.innerHTML = isPassword
        ? '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-eye" aria-hidden="true"></i>';
      btn.setAttribute('aria-pressed', String(isPassword));
      btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    });
  });

  /* ============================================================
     GSAP + AOS — professional scroll & entrance animations
     Loaded lazily so every page stays fast; skips elements that
     the built-in reveal system already animates.
     ============================================================ */
  (function premiumAnimations(){
    const AOS_CSS = 'https://unpkg.com/aos@2.3.4/dist/aos.css';
    const GSAP    = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';
    const SCROLL  = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js';
    const AOS_JS  = 'https://unpkg.com/aos@2.3.4/dist/aos.js';

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = AOS_CSS;
    document.head.appendChild(link);

    function loadScript(src, cb){
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = cb;
      s.onerror = cb;
      document.body.appendChild(s);
    }

    loadScript(GSAP, function(){
      loadScript(SCROLL, function(){
        if(typeof gsap === 'undefined') return;
        try{ gsap.registerPlugin(ScrollTrigger); }catch(err){}
        initAOS();
        initGsapEffects();
        window.addEventListener('load', function(){
          if(typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        });
      });
    });

    function initAOS(){
      loadScript(AOS_JS, function(){
        if(typeof AOS === 'undefined') return;
        const selectors = [
          '.section-head',
          '.auth-visual h2', '.auth-card h2', '.auth-card p',
          '.form-card h2', '.form-card p', '.stat-cell', '.dash-head h2',
          '.panel h3', '.form-intro'
        ];
        document.querySelectorAll(selectors.join(',')).forEach(function(el){
          if(el.closest('.reveal, .reveal-scale')) return;
          if(el.closest('#programme')) return;
          if(el.hasAttribute('data-aos')) return;
          el.setAttribute('data-aos', 'fade-up');
        });
        AOS.init({
          once: true,
          duration: 750,
          easing: 'ease-out-cubic',
          offset: 70,
          delay: 40
        });
      });
    }

    function brochureFade(){
      const sec = document.querySelector('#brochure');
      if(!sec) return;
      const items = sec.querySelectorAll('.split > div > *');
      if(!items.length) return;
      gsap.from(items, {
        opacity: 0,
        y: 32,
        duration: .8,
        ease: 'power2.out',
        stagger: .1,
        scrollTrigger: { trigger: sec, start: 'top 80%' }
      });
    }

    function programmeRise(){
      const sec = document.querySelector('#programme');
      if(!sec) return;
      const head = sec.querySelector('#programme-head');
      if(head){
        gsap.from(head, {
          y:80,
          opacity:0,
          duration:1,
          ease:'power3.out',
          scrollTrigger:{ trigger: sec, start:'top 78%' }
        });
      }
      const focus = sec.querySelectorAll('.focus-item');
      focus.forEach(function(item, i){
        const dir = i % 2 === 0 ? -1 : 1;
        gsap.timeline({
          scrollTrigger:{ trigger: item, start:'top 88%' }
        })
          .from(item, { x: dir * 100, y: 44, opacity: 0, duration: .75, ease: 'power3.out' })
          .to(item,   { x: dir * -18, duration: .22, ease: 'power2.inOut' })
          .to(item,   { x: 0, duration: .25, ease: 'power3.out' });
      });
    }

    function initGsapEffects(){
      programmeRise();
      brochureFade();

      const hero = document.querySelector('.page-hero');
      if(hero){
        gsap.timeline({ defaults:{ ease:'power3.out' } })
          .from(hero.querySelectorAll('h1'), { y:48, opacity:0, duration:.9 })
          .from(hero.querySelectorAll('.eyebrow, p'), { y:26, opacity:0, duration:.7 }, '-=.5')
          .from(hero.querySelectorAll('.btn, .hero-actions > *'), { y:18, opacity:0, duration:.6, stagger:.08 }, '-=.4');
      }

      const groups = [
        '.imperative-grid', '.learn-grid', '.testimonial-grid', '.quote-grid',
        '.outcome-grid', '.event-grid', '.post-grid', '.program-grid',
        '.office-grid', '.values-grid', '.team-grid', '.resource-grid',
        '.timeline', '.spotlight-grid', '.tilt-grid', '.dash-cards', '.insight-grid'
      ];
      groups.forEach(function(sel){
        const grid = document.querySelector(sel);
        if(!grid) return;
        const items = Array.prototype.slice.call(grid.children).filter(function(c){
          return !c.closest('.reveal, .reveal-scale');
        });
        if(!items.length) return;
        gsap.from(items, {
          opacity: 0,
          y: 46,
          duration: .7,
          ease: 'power3.out',
          stagger: .1,
          scrollTrigger: { trigger: grid, start: 'top 82%' }
        });
      });

      const statBoxes = document.querySelectorAll('.stats-band .stat-box');
      if(statBoxes.length){
        gsap.from(statBoxes, {
          scale: .85,
          opacity: 0,
          duration: .8,
          ease: 'back.out(1.6)',
          stagger: .12,
          scrollTrigger: { trigger: '.stats-band', start: 'top 82%' }
        });
      }

      const blobs = document.querySelectorAll('.blob');
      if(blobs.length){
        gsap.to(blobs, {
          y: -22,
          duration: 3.4,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          stagger: .5
        });
      }
    }
  })();

  /* ============================================================
     IMPERATIVE CARDS — tap-to-flip on touch devices
     ============================================================ */
  (function cardFlip(){
    const cards = document.querySelectorAll('.imperative-card, .learn-card, .outcome-card, .prog-card, .event-card, .office-card');
    if(!cards.length) return;
    cards.forEach(function(card){
      card.addEventListener('click', function(e){
        if(e.target.closest('a, button')) return;
        card.classList.toggle('is-flipped');
      });
    });
  })();

  /* ============================================================
     TESTIMONIAL TRACK — click a card to scroll the row
     ============================================================ */
  (function testimonialRow(){
    const wrap = document.querySelector('.testimonial-wrap');
    if(!wrap) return;
    const track = wrap.querySelector('.testimonial-track');
    let pos = 0;
    function cardWidth(){
      const card = wrap.querySelector('.testimonial-card');
      return card ? card.offsetWidth + 28 : 420;
    }
    function maxShift(){
      return track.scrollWidth - wrap.clientWidth;
    }
    wrap.addEventListener('click', function(e){
      const card = e.target.closest('.testimonial-card');
      if(!card) return;
      if(e.target.closest('a, button')) return;
      pos += cardWidth();
      if(pos > maxShift()) pos = 0;
      track.style.transform = 'translateX(-' + pos + 'px)';
    });
  })();

})();
