/* ============================================================
   STACKLY LEADERSHIP — dashboard.js
   ============================================================ */
(function(){
  "use strict";

  const hamburger = document.querySelector('.dash-hamburger');
  const sidebar = document.querySelector('.dash-sidebar');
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
  function closeSidebar(){
    hamburger && hamburger.classList.remove('open');
    sidebar && sidebar.classList.remove('open');
    scrim && scrim.classList.remove('open');
    lockScroll(false);
  }
  function openSidebar(){
    hamburger && hamburger.classList.add('open');
    sidebar && sidebar.classList.add('open');
    scrim && scrim.classList.add('open');
    lockScroll(true);
  }
  if(hamburger){
    hamburger.addEventListener('click', ()=>{
      hamburger.classList.contains('open') ? closeSidebar() : openSidebar();
    });
  }
  /* Safety: if the page is restored from bfcache (back/forward) while the
     menu was open, the inline overflow lock may be persisted and would
     freeze the page. Release it unless the sidebar is genuinely open. */
  window.addEventListener('pageshow', function(){
    if(!(sidebar && sidebar.classList.contains('open'))) lockScroll(false);
  });
  scrim && scrim.addEventListener('click', closeSidebar);
  document.querySelectorAll('.dash-sidebar-close').forEach(btn=>{
    btn.addEventListener('click', closeSidebar);
  });
  window.addEventListener('resize', ()=>{ if(window.innerWidth > 1024) closeSidebar(); });
  window.addEventListener('keydown', e=>{ if(e.key === 'Escape') closeSidebar(); });

  /* Active dashboard-nav highlighting — only the open page stays highlighted */
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.dash-nav a').forEach(a=>{
    const href = (a.getAttribute('href')||'').split('/').pop();
    a.classList.remove('active');
    if(href === path) a.classList.add('active');
    a.addEventListener('click', closeSidebar);
  });

  /* ---------- Pull profile details from login (stackly_profile) ---------- */
  (function applyProfile(){
    let raw = null;
    try{ raw = localStorage.getItem('stackly_profile'); }catch(e){}
    if(!raw) return;
    let prof = null;
    try{ prof = JSON.parse(raw); }catch(e){ return; }
    const name = (prof.name || '').trim();
    const email = (prof.email || '').trim();
    if(!name && !email) return;

    const firstName = name.split(' ')[0] || name;
    const initial = (name.charAt(0) || 'U').toUpperCase();

    const nameEl = document.querySelector('.dash-user-chip .name');
    if(nameEl && name) nameEl.textContent = name;

    const avatar = document.querySelector('.dash-sidebar .dash-avatar');
    if(avatar) avatar.textContent = initial;

    document.querySelectorAll('.dash-welcome h2').forEach(h=>{
      let t = h.textContent;
      ['Ananya','Rahul'].forEach(d=>{ t = t.split(d).join(firstName); });
      h.textContent = t;
    });

    const nameInput = document.getElementById('su-name') || document.getElementById('ad-name');
    if(nameInput && name) nameInput.value = name;
    const emailInput = document.getElementById('su-email') || document.getElementById('ad-email');
    if(emailInput && email) emailInput.value = email;
  })();

})();
