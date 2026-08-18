/* ============================================================
   STACKLY LEADERSHIP — auth.js  (login / sign up page)
   ============================================================ */
(function(){
  "use strict";

  /* ---------- Sign in <-> Sign up panel switch ---------- */
  const authShell = document.querySelector('.auth-shell');
  if(authShell && /[?&]signup/.test(window.location.search)){
    authShell.classList.add('show-signup');
  }
  const toSignup = document.querySelectorAll('[data-show="signup"]');
  const toSignin = document.querySelectorAll('[data-show="signin"]');

  toSignup.forEach(btn=>btn.addEventListener('click', e=>{
    e.preventDefault();
    authShell && authShell.classList.add('show-signup');
  }));
  toSignin.forEach(btn=>btn.addEventListener('click', e=>{
    e.preventDefault();
    authShell && authShell.classList.remove('show-signup');
  }));

  /* ---------- Role tabs (User / Admin) ---------- */
  const roleTabs = document.querySelectorAll('.role-tab');
  let selectedRole = 'user';
  roleTabs.forEach(tab=>{
    tab.addEventListener('click', ()=>{
      roleTabs.forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      selectedRole = tab.getAttribute('data-role');
    });
  });

  /* ----------------------------------------------------------
     Form submit -> redirect by role (demo auth)
     ---------------------------------------------------------- */
  function nameFromEmail(email){
    const local = (email||'').split('@')[0] || '';
    const parts = local.split(/[._\-+]+/).filter(Boolean);
    const name = parts.map(p => /^\d/.test(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
    return name || 'Learner';
  }
  function storeProfile(name, email, role){
    try{
      localStorage.setItem('stackly_profile', JSON.stringify({name:name, email:email, role:role}));
    }catch(e){}
  }
  const signinForm = document.getElementById('signinForm');
  if(signinForm){
    const siEmail = document.getElementById('si-email');
    const siEmailError = document.getElementById('si-email-error');
    function isValidGmail(v){
      return /^[^@\s]+@gmail\.com$/i.test(v);
    }
    if(siEmailError && siEmail){
      siEmail.addEventListener('input', function(){
        const v = siEmail.value.trim();
        if(v && !isValidGmail(v)){
          siEmailError.style.display = 'block';
        }else{
          siEmailError.style.display = 'none';
        }
      });
    }
    signinForm.addEventListener('submit', function(e){
      e.preventDefault();
      const val = (siEmail && siEmail.value ? siEmail.value : '').trim();
      if(val && !isValidGmail(val)){
        if(siEmailError) siEmailError.style.display = 'block';
        if(siEmail) siEmail.focus();
        return;
      }
      storeProfile(nameFromEmail(val), val, selectedRole);
      if(selectedRole === 'admin'){
        window.location.href = 'dashboard-admin.html';
      } else {
        window.location.href = 'dashboard-user.html';
      }
    });
  }

  const signupForm = document.getElementById('signupForm');
  if(signupForm){
    const suName = document.getElementById('su-name');
    const suNameError = document.getElementById('su-name-error');
    if(suNameError && suName){
      suName.addEventListener('input', function(){
        const hasDigit = /\d/.test(suName.value);
        if(hasDigit){
          suNameError.style.display = 'block';
          suName.value = suName.value.replace(/\d/g, '');
        }else if(suName.value && /[^A-Za-z\s]/.test(suName.value)){
          suNameError.style.display = 'block';
        }else{
          suNameError.style.display = 'none';
        }
      });
    }
    const suEmail = document.getElementById('su-email');
    const suEmailError = document.getElementById('su-email-error');
    function isValidGmail(v){
      return /^[^@\s]+@gmail\.com$/i.test(v);
    }
    if(suEmailError && suEmail){
      suEmail.addEventListener('input', function(){
        const v = suEmail.value.trim();
        if(v && !isValidGmail(v)){
          suEmailError.style.display = 'block';
        }else{
          suEmailError.style.display = 'none';
        }
      });
    }
    const suPass = document.getElementById('su-pass');
    const suPassError = document.getElementById('su-pass-error');
    function isStrongPassword(v){
      return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(v);
    }
    if(suPassError && suPass){
      suPass.addEventListener('input', function(){
        if(suPass.value && !isStrongPassword(suPass.value)){
          suPassError.style.display = 'block';
        }else{
          suPassError.style.display = 'none';
        }
      });
    }
    const suTerms = document.getElementById('su-terms');
    const suTermsError = document.getElementById('su-terms-error');
    if(suTermsError && suTerms){
      suTerms.addEventListener('change', function(){
        suTermsError.style.display = suTerms.checked ? 'none' : 'block';
      });
    }
    signupForm.addEventListener('submit', function(e){
      e.preventDefault();
      if(suName && suName.value && !/^[A-Za-z\s]+$/.test(suName.value)){
        if(suNameError) suNameError.style.display = 'block';
        suName.focus();
        return;
      }
      const em = (suEmail && suEmail.value ? suEmail.value : '').trim();
      if(em && !isValidGmail(em)){
        if(suEmailError) suEmailError.style.display = 'block';
        if(suEmail) suEmail.focus();
        return;
      }
      const pw = suPass && suPass.value ? suPass.value : '';
      if(pw && !isStrongPassword(pw)){
        if(suPassError) suPassError.style.display = 'block';
        if(suPass) suPass.focus();
        return;
      }
      if(suTerms && !suTerms.checked){
        if(suTermsError) suTermsError.style.display = 'block';
        return;
      }
      const name = (suName && suName.value ? suName.value.trim() : '') || nameFromEmail(em);
      storeProfile(name, em, selectedRole);
      sessionStorage.setItem('stackly_from_signup', '1');
      window.location.href = '404.html';
    });
  }

})();
