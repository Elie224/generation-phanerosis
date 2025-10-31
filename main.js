// Basic site interactions
(function() {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear().toString();
  }

  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function() {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // Highlight active nav link based on current path
  try {
    var currentPath = window.location.pathname.replace(/\\/g, '/');
    var links = document.querySelectorAll('.site-nav a');
    links.forEach(function(link) {
      var href = link.getAttribute('href');
      if (!href) return;
      // Normalize relative paths
      var linkPath = href;
      if (href.startsWith('./')) linkPath = href.slice(1);
      if (href.startsWith('../')) linkPath = href; // simple retain for subfolders
      // Consider index.html equivalence
      var isHome = (currentPath.endsWith('/') || currentPath.endsWith('/index.html')) && (linkPath === '/' || linkPath.endsWith('/index.html') || linkPath === './' || linkPath === './index.html');
      var isSame = currentPath.endsWith(linkPath) || isHome;
      if (isSame) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  } catch (e) {
    // no-op
  }

  // Simple carousel
  var carousel = document.querySelector('.carousel');
  if (carousel) {
    var track = carousel.querySelector('.carousel-track');
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.slide'));
    var prevBtn = carousel.querySelector('.carousel-btn.prev');
    var nextBtn = carousel.querySelector('.carousel-btn.next');
    var dotsContainer = carousel.querySelector('.carousel-dots');
    var index = 0;
    var intervalMs = parseInt(carousel.getAttribute('data-interval') || '5000', 10);
    var autoplay = carousel.getAttribute('data-autoplay') === 'true';
    var timer = null;

    function update() {
      var translateX = -index * 100;
      track.style.transform = 'translateX(' + translateX + '%)';
      if (dotsContainer) {
        var dots = dotsContainer.querySelectorAll('button');
        dots.forEach(function(dot, i) {
          dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
        });
      }
    }

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      update();
    }

    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);

    // Dots
    if (dotsContainer) {
      slides.forEach(function(_, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', 'Diapositive ' + (i + 1));
        dot.addEventListener('click', function() { goTo(i); });
        dotsContainer.appendChild(dot);
      });
    }

    function start() {
      if (!autoplay) return;
      stop();
      timer = setInterval(next, intervalMs);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);

    // Init
    goTo(0);
    start();
  }

  // Leader photo rotator (crossfade)
  (function() {
    var container = document.querySelector('.leader-photo[data-rotate="true"]');
    if (!container) return;
    var images = Array.prototype.slice.call(container.querySelectorAll('img'));
    if (images.length <= 1) return;
    var intervalMs = parseInt(container.getAttribute('data-interval') || '4000', 10);
    var current = 0;
    var timer = null;

    function show(i) {
      images.forEach(function(img, idx) {
        if (idx === i) img.classList.add('is-active');
        else img.classList.remove('is-active');
      });
    }

    function next() {
      current = (current + 1) % images.length;
      show(current);
    }

    function start() {
      stop();
      timer = setInterval(next, intervalMs);
    }

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    container.addEventListener('mouseenter', stop);
    container.addEventListener('mouseleave', start);

    // init
    show(0);
    start();
  })();

  // Scroll reveal animations
  (function() {
    try {
      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      var selector = {
        up: ['section h2', '.panel', '.leader-bio'],
        right: ['.values-horizontal .value-item'],
        left: ['.program-item'],
        zoom: ['.card', '.leader-photo', '.footer-content']
      };
      var elements = [];
      Object.keys(selector).forEach(function(key){
        var nodes = document.querySelectorAll(selector[key].join(','));
        nodes.forEach(function(el){ el.dataset.aos = key; elements.push(el); });
      });
      if (!elements || elements.length === 0) return;
      // Stagger by container
      var containerToIndex = new WeakMap();
      elements.forEach(function(el){
        el.classList.add('aos');
        var parent = el.closest('section, .container, .grid');
        var i = (containerToIndex.get(parent) || 0);
        el.style.transitionDelay = (i * 60) + 'ms';
        containerToIndex.set(parent, i + 1);
      });

      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if (entry.isIntersecting) {
            entry.target.classList.add('aos-in');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });

      elements.forEach(function(el){ io.observe(el); });
    } catch(e) { /* no-op */ }
  })();

  // Subtle hero parallax
  (function(){
    try {
      var hero = document.querySelector('.home-hero .hero-content');
      if (!hero) return;
      var lastY = 0;
      window.addEventListener('scroll', function(){
        var y = window.scrollY || window.pageYOffset;
        if (y === lastY) return; lastY = y;
        var t = Math.max(-10, Math.min(10, y * 0.05));
        hero.style.transform = 'translateY(' + t + 'px)';
      }, { passive: true });
    } catch(e) { /* no-op */ }
  })();

  // Copy-to-clipboard utility for donation number
  (function() {
    var copyButtons = document.querySelectorAll('[data-copy]');
    if (!copyButtons || copyButtons.length === 0) return;
    copyButtons.forEach(function(btn){
      btn.addEventListener('click', function(){
        var targetSelector = btn.getAttribute('data-copy');
        var targetEl = document.querySelector(targetSelector);
        if (!targetEl) return;
        var text = (targetEl.textContent || '').trim();
        if (!text) return;
        try {
          navigator.clipboard.writeText(text).then(function(){
            var original = btn.textContent;
            btn.textContent = 'Copié !';
            setTimeout(function(){ btn.textContent = original; }, 1500);
          });
        } catch (e) {
          // fallback minimal
          var textarea = document.createElement('textarea');
          textarea.value = text;
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
          var original = btn.textContent;
          btn.textContent = 'Copié !';
          setTimeout(function(){ btn.textContent = original; }, 1500);
        }
      });
    });
  })();
})();


