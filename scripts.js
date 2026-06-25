/* ============================================================
   scripts.js — אתר עמותת "הורה ומיוחד" (גרסת גוגל זמנית)
   התנהגויות משותפות + מנוע מתג שפה (עברית / English) + נגישות.
   נטען בכל 4 העמודים (index / about / activities / contact).
   ============================================================ */

/* ====== מנוע מתג שפה (i18n) ======
   המנגנון: כל מחרוזת קיימת ב-HTML פעמיים — <span class="lang-he"> ו-<span class="lang-en">.
   ההחלפה היא CSS טהור (ראו styles.css), לכן אין הבהוב. ה-JS כאן מטפל רק ב:
   כיוון (dir), placeholders, aria-labels, תווית הכפתור, ושמירת ההעדפה. */
(function(){
  function currentLang(){ return document.documentElement.getAttribute('data-lang') || 'he'; }

  function applyLang(lang){
    var html = document.documentElement;
    html.setAttribute('data-lang', lang);
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');

    // placeholders דו-לשוניים (data-ph-he / data-ph-en)
    document.querySelectorAll('[data-ph-he]').forEach(function(el){
      var v = el.getAttribute(lang === 'en' ? 'data-ph-en' : 'data-ph-he');
      if(v != null) el.setAttribute('placeholder', v);
    });
    // aria-labels דו-לשוניים (data-aria-he / data-aria-en)
    document.querySelectorAll('[data-aria-he]').forEach(function(el){
      var v = el.getAttribute(lang === 'en' ? 'data-aria-en' : 'data-aria-he');
      if(v != null) el.setAttribute('aria-label', v);
    });
    // תווית הכפתור מציגה את השפה ה*אחרת* (אליה אפשר לעבור)
    document.querySelectorAll('.lang-switch').forEach(function(btn){
      btn.setAttribute('aria-label', lang === 'en' ? 'Switch to Hebrew / עבור לעברית' : 'Switch to English / עבור לאנגלית');
      var lbl = btn.querySelector('.ls-label');
      if(lbl) lbl.textContent = lang === 'en' ? 'עברית' : 'EN';
    });

    try{ localStorage.setItem('site-lang', lang); }catch(e){}
  }

  window.toggleLang = function(){ applyLang(currentLang() === 'en' ? 'he' : 'en'); };

  // האזנה לכל לחיצה על כפתור מתג שפה (נאב + תפריט מובייל)
  document.addEventListener('click', function(e){
    var btn = e.target.closest ? e.target.closest('.lang-switch') : null;
    if(btn){ e.preventDefault(); window.toggleLang(); }
  });

  // יישום ראשוני — מסנכרן placeholders/aria/תווית לשפה שכבר נקבעה ב-<head>
  applyLang(currentLang());
})();

/* ====== תפריט מובייל ====== */
(function(){
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('mobileMenu');
  if(!toggle || !menu) return;
  toggle.addEventListener('click', function(){
    var isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen);
    menu.setAttribute('aria-hidden', !isOpen);
  });
  menu.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){
      menu.classList.remove('open');
      toggle.classList.remove('open');
      document.body.classList.remove('menu-open');
    });
  });
})();

/* ====== אנימציות חשיפה בגלילה ====== */
(function(){
  if(!('IntersectionObserver' in window)){
    document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('visible'); });
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, {threshold:.1, rootMargin:'0px 0px -60px 0px'});
  document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });
})();

/* ====== שליחה שקטה לגוגל-פורמס (כלי איסוף נתונים, נסתר מהמשתמש) ====== */
window.GFORM_ACTION='https://docs.google.com/forms/d/e/1FAIpQLSe5AwpEtnqMhNBiXautOXTIb-e6URbwYtbZNq361QEqqAWhdQ/formResponse';
window.GFORM_MAP={type:'entry.1477666269',name:'entry.1196494233',phone:'entry.1480221884',email:'entry.545485552',message:'entry.1010706641',consent:'entry.615742920'};
function sendToGForm(data){
  try{
    var body=new URLSearchParams();
    Object.keys(data).forEach(function(k){
      var nm=window.GFORM_MAP[k], v=data[k];
      if(nm&&v!=null&&v!=='') body.append(nm, v);
    });
    fetch(window.GFORM_ACTION,{method:'POST',mode:'no-cors',body:body,keepalive:true});
  }catch(e){}
}

/* טופס "צור קשר" */
function handleSubmit(e){
  e.preventDefault();
  var form = e.target;
  var val = function(id){ var el = document.getElementById(id); return el ? el.value.trim() : ''; };
  var name = val('name'), phone = val('phone'), email = val('email'), message = val('message');
  var consentEl = document.getElementById('consent');
  var consent = (consentEl && consentEl.checked) ? 'כן' : '';
  if(typeof sendToGForm==='function') sendToGForm({type:'פנייה מהאתר', name:name, phone:phone, email:email, message:message, consent:consent});
  var en = (document.documentElement.getAttribute('data-lang') === 'en');
  form.innerHTML = '<div style="text-align:center;padding:40px 16px">'
    + '<div style="font-size:3rem;margin-bottom:12px">✅</div>'
    + '<h3 style="color:var(--brand-purple);margin-bottom:10px">' + (en ? 'Your message was received!' : 'הפנייה התקבלה בהצלחה!') + '</h3>'
    + '<p style="color:var(--ink-soft)">' + (en ? 'Thank you — we got your details and will get back to you soon.' : 'תודה — קיבלנו את הפרטים ונחזור אליכם בהקדם.') + '</p>'
    + '</div>';
}

/* הרשמה לניוזלטר */
function handleNewsletter(e){
  e.preventDefault();
  var form=e.target, ok=document.getElementById('newsOk');
  var nm=(form.querySelector('[name="news-name"]')||{}).value||'';
  var em=(form.querySelector('[name="news-email"]')||{}).value||'';
  sendToGForm({type:'הרשמה לניוזלטר', name:nm, email:em, consent:'כן'});
  form.style.display='none';
  if(ok) ok.style.display='block';
  return false;
}

/* ====== חלון צף "דברו איתנו" ====== */
(function(){
  var fab=document.getElementById('talkFab'),pop=document.getElementById('talkPop'),close=document.getElementById('talkPopClose');
  if(!fab||!pop) return;
  function open(){pop.hidden=false;fab.setAttribute('aria-expanded','true');}
  function shut(){pop.hidden=true;fab.setAttribute('aria-expanded','false');}
  fab.addEventListener('click',function(e){e.stopPropagation();pop.hidden?open():shut();});
  if(close) close.addEventListener('click',shut);
  document.addEventListener('click',function(e){if(!pop.hidden && !pop.contains(e.target) && e.target!==fab && !fab.contains(e.target)) shut();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')shut();});
})();

/* ====== נייד: לחיצה ראשונה על אייקון צף פותחת תווית, שנייה ממשיכה ====== */
(function(){
  var mq=window.matchMedia('(max-width:600px)');
  var wrap=document.querySelector('.cta-fabs');
  if(!wrap) return;
  var fabs=Array.prototype.slice.call(wrap.querySelectorAll('.cta-fab'));
  function collapseAll(except){fabs.forEach(function(f){if(f!==except)f.classList.remove('expanded');});}
  fabs.forEach(function(el){
    el.addEventListener('click',function(e){
      if(mq.matches && !el.classList.contains('expanded')){
        e.preventDefault();
        e.stopImmediatePropagation();
        collapseAll(el);
        el.classList.add('expanded');
      }
    },true);
  });
  document.addEventListener('click',function(e){ if(!wrap.contains(e.target)) collapseAll(null); });
  if(mq.addEventListener) mq.addEventListener('change',function(){ collapseAll(null); });
})();

/* ====== נייד: גלילה מתקפלת "הצג עוד" ====== */
(function(){
  document.querySelectorAll('.show-more-btn').forEach(function(btn){
    var target=document.querySelector(btn.dataset.target);
    if(!target) return;
    target.classList.add('collapsed');
    btn.addEventListener('click',function(){
      var collapsed=target.classList.toggle('collapsed');
      var en = (document.documentElement.getAttribute('data-lang') === 'en');
      var more = en ? (btn.dataset.moreEn || btn.dataset.more) : btn.dataset.more;
      var less = en ? (btn.dataset.lessEn || btn.dataset.less) : btn.dataset.less;
      var lbl = btn.querySelector('.sm-label');
      var arr = btn.querySelector('.sm-arrow');
      if(lbl) lbl.textContent = collapsed ? more : less;
      if(arr) arr.textContent = collapsed ? '↓' : '↑';
    });
  });
})();

/* ====== וידג'ט נגישות (תקן ישראלי 5568 / WCAG 2.1 AA) ====== */
(function(){
  var fab = document.getElementById('a11yFab');
  var panel = document.getElementById('a11yPanel');
  var close = document.getElementById('a11yClose');
  var reset = document.getElementById('a11yReset');
  if(!fab || !panel) return;
  var TOGGLES = ['contrast','dark','mono','links','readable','spacing','noanim','bigcursor'];
  var FONT_SIZES = ['normal','lg','xl'];

  function applyState(){
    var s = JSON.parse(localStorage.getItem('a11y') || '{}');
    TOGGLES.forEach(function(t){ document.body.classList.toggle('a11y-'+t, !!s[t]); });
    FONT_SIZES.forEach(function(f){ document.documentElement.classList.toggle('a11y-font-'+f, s.font===f); });
    document.querySelectorAll('.a11y-btn').forEach(function(btn){
      var t = btn.dataset.toggle, v = btn.dataset.val;
      if(t==='font'){ btn.classList.toggle('active', s.font === v || (!s.font && v==='normal')); }
      else { btn.classList.toggle('active', !!s[t]); }
    });
  }

  fab.addEventListener('click', function(){ panel.classList.add('open'); panel.setAttribute('aria-hidden','false'); });
  if(close) close.addEventListener('click', function(){ panel.classList.remove('open'); panel.setAttribute('aria-hidden','true'); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && panel.classList.contains('open')){ panel.classList.remove('open'); panel.setAttribute('aria-hidden','true'); } });

  document.querySelectorAll('.a11y-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var s = JSON.parse(localStorage.getItem('a11y') || '{}');
      var t = btn.dataset.toggle, v = btn.dataset.val;
      if(t==='font'){ s.font = v; } else { s[t] = !s[t]; }
      localStorage.setItem('a11y', JSON.stringify(s));
      applyState();
    });
  });
  if(reset) reset.addEventListener('click', function(){ localStorage.removeItem('a11y'); applyState(); });
  applyState();
})();
