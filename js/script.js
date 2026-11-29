(function(){
  document.getElementById('year').textContent = new Date().getFullYear();
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Dark mode toggle */
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  function applyTheme(theme){
    root.setAttribute('data-theme', theme);
    if(themeToggle) themeToggle.textContent = theme === 'dark' ? '\u2600\uFE0F' : '\uD83C\uDF19';
    try{ localStorage.setItem('theme', theme); }catch(e){}
  }
  var savedTheme = null;
  try{ savedTheme = localStorage.getItem('theme'); }catch(e){}
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));
  if(themeToggle){
    themeToggle.addEventListener('click', function(){
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
      themeToggle.classList.remove('spin'); void themeToggle.offsetWidth; themeToggle.classList.add('spin');
    });
  }

  /* Motion: stagger the items inside each revealed section */
  root.classList.add('js-motion');
  var itemSelector = '.section-head, .about-copy > p, .principles-card, .stack-group, .gh-activity-card, .project, .course-feature, .commit, .edu-card, .cert-row, .ach-card, .contact-wrap > div, #contactForm';
  document.querySelectorAll('.reveal').forEach(function(section){
    section.querySelectorAll(itemSelector).forEach(function(el, i){
      el.classList.add('rv-item');
      el.style.setProperty('--i', Math.min(i, 8));
    });
  });

  /* Navbar shadow, scroll progress, back to top */
  var navbar = document.querySelector('.navbar');
  var progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  var toTop = document.createElement('button');
  toTop.className = 'to-top';
  toTop.type = 'button';
  toTop.setAttribute('aria-label', 'Back to top');
  toTop.textContent = '↑';
  toTop.addEventListener('click', function(){ window.scrollTo({ top:0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  document.body.appendChild(toTop);
  var ticking = false;
  function onScroll(){
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if(navbar) navbar.classList.toggle('scrolled', y > 10);
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    toTop.classList.toggle('show', y > 700);
    ticking = false;
  }
  window.addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, { passive:true });
  onScroll();

  /* Hero: animated "collaborator" cursors that move around and click */
  (function(){
    var layer = document.querySelector('.cursor-layer');
    var hero = document.querySelector('.hero');
    if(!layer || !hero || reduceMotion) return;
    var crew = [
      { name:'Frontend', c:'#e8578f' },
      { name:'Backend',  c:'#17968c' },
      { name:'AI',       c:'#8b7cf6' },
      { name:'PM',       c:'#e8a33d' }
    ];
    var targetSel = ['.hero h1 .accent', '.hero .btn-primary', '.hero .btn-ghost', '.hero-photo', '.hero-badge', '.hero-stat', '.hero-kicker', '.hero-socials a'];
    var svg = '<svg viewBox="0 0 18 18"><path d="M2 1.5 L2 15 L5.6 11.6 L8.2 17 L10.6 15.9 L8 10.6 L13 10.6 Z"/></svg>';
    var cursors = [];
    var running = false;
    function count(){ return window.innerWidth < 700 ? 2 : crew.length; }
    function build(){
      layer.innerHTML = ''; cursors = [];
      for(var i = 0; i < count(); i++){
        var el = document.createElement('div');
        el.className = 'live-cursor';
        el.style.setProperty('--c', crew[i].c);
        el.innerHTML = svg + '<span class="ripple"></span><span class="tag">' + crew[i].name + '</span>';
        layer.appendChild(el);
        cursors.push({ el:el, color:crew[i].c, timer:null });
      }
    }
    function pickTarget(){
      var list = [];
      targetSel.forEach(function(sel){ document.querySelectorAll(sel).forEach(function(t){ if(t.offsetParent) list.push(t); }); });
      return list[Math.floor(Math.random() * list.length)];
    }
    function place(cur, x, y){ cur.el.style.setProperty('--x', x + 'px'); cur.el.style.setProperty('--y', y + 'px'); }
    function step(cur){
      if(!running) return;
      var hb = hero.getBoundingClientRect();
      var t = pickTarget();
      var x, y, willClick = false;
      if(t && Math.random() < 0.7){
        var r = t.getBoundingClientRect();
        x = r.left - hb.left + r.width * (0.3 + Math.random() * 0.4);
        y = r.top - hb.top + r.height * (0.3 + Math.random() * 0.4);
        willClick = true;
      } else {
        x = Math.random() * (hb.width - 120) + 40;
        y = Math.random() * (hb.height - 80) + 20;
      }
      place(cur, x, y);
      cur.timer = setTimeout(function(){
        if(willClick && t){
          cur.el.classList.remove('click'); void cur.el.offsetWidth; cur.el.classList.add('click');
          t.style.setProperty('--hit-c', cur.color);
          t.classList.add('cursor-hit');
          setTimeout(function(){ cur.el.classList.remove('click'); t.classList.remove('cursor-hit'); }, 650);
        }
        cur.timer = setTimeout(function(){ step(cur); }, 500 + Math.random() * 1400);
      }, 1450);
    }
    function start(){
      if(running) return; running = true;
      var hb = hero.getBoundingClientRect();
      cursors.forEach(function(cur, i){
        place(cur, Math.random() * (hb.width - 120) + 40, Math.random() * (hb.height - 80) + 20);
        setTimeout(function(){ cur.el.classList.add('on'); step(cur); }, 600 + i * 450);
      });
    }
    function stop(){
      running = false;
      cursors.forEach(function(cur){ clearTimeout(cur.timer); cur.el.classList.remove('on'); });
      document.querySelectorAll('.cursor-hit').forEach(function(t){ t.classList.remove('cursor-hit'); });
    }
    var heroVisible = false;
    build();
    new IntersectionObserver(function(entries){
      entries.forEach(function(e){ heroVisible = e.isIntersecting; if(heroVisible) start(); else stop(); });
    }, { threshold:0.15 }).observe(hero);
    var lastCount = count();
    window.addEventListener('resize', function(){
      if(count() !== lastCount){ lastCount = count(); stop(); build(); if(heroVisible) start(); }
    });
    document.addEventListener('visibilitychange', function(){ if(document.hidden) stop(); else if(heroVisible) start(); });
  })();

  /* Mobile drawer */
  var menuBtn = document.getElementById('menuBtn');
  var drawer = document.getElementById('mobileDrawer');
  if(menuBtn){
    menuBtn.addEventListener('click', function(){
      var open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    drawer.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){ drawer.classList.remove('open'); menuBtn.setAttribute('aria-expanded','false'); });
    });
  }

  /* Active nav highlighting */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('a[data-nav]'));
  var byId = {};
  navLinks.forEach(function(a){ byId[a.getAttribute('href').slice(1)] = a; });
  var sections = navLinks.map(function(a){ return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  var navObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){
        navLinks.forEach(function(l){ l.classList.remove('active'); });
        var link = byId[entry.target.id];
        if(link) link.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
  sections.forEach(function(s){ navObserver.observe(s); });

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll('.reveal');
  if(reduceMotion){
    revealEls.forEach(function(el){ el.classList.add('in-view'); });
  } else {
    var revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          var section = entry.target;
          section.classList.add('in-view');
          revealObserver.unobserve(section);
          // After the entrance finishes, drop .rv-item so hover transitions work normally
          setTimeout(function(){
            section.querySelectorAll('.rv-item').forEach(function(el){ el.classList.remove('rv-item'); });
          }, 1700);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function(el){ revealObserver.observe(el); });
  }

  /* Skill bars */
  var bars = document.querySelectorAll('.bar-fill');
  var barObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){ entry.target.style.width = entry.target.getAttribute('data-w') + '%'; barObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.4 });
  bars.forEach(function(b){ barObserver.observe(b); });

  /* Count-up stats */
  var counts = document.querySelectorAll('.count');
  function animateCount(el){
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    function fmt(v){ return prefix + v.toFixed(decimals) + suffix; }
    if(reduceMotion){ el.textContent = fmt(target); return; }
    var duration = 1200, startTime = null;
    function step(ts){
      if(!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var v = progress * target;
      el.textContent = fmt(decimals ? v : Math.floor(v));
      if(progress < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target);
    }
    requestAnimationFrame(step);
  }
  var countObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){ animateCount(entry.target); countObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.5 });
  counts.forEach(function(c){ countObserver.observe(c); });

  /* Contact form -> mailto */
  var form = document.getElementById('contactForm');
  var success = document.getElementById('formSuccess');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var message = form.message.value.trim();
      var subject = encodeURIComponent('Portfolio inquiry from ' + name);
      var body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
      window.location.href = 'mailto:sagarinoemmanuel08@gmail.com?subject=' + subject + '&body=' + body;
      success.classList.add('show');
    });
  }
})();
