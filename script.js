/* =========================================
   InAmigos Foundation — script.js
   ========================================= */

/* =========================================
   NAVBAR — scroll state + mobile menu
   ========================================= */
(function () {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileClose = document.getElementById('mobileClose');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  // Scroll: add .scrolled class
  window.addEventListener('scroll', function () {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Open mobile menu
  hamburger.addEventListener('click', function () {
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  });

  // Close mobile menu
  function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  mobileClose.addEventListener('click', closeMobileMenu);

  // Close on link click
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMobileMenu);
  });
})();


/* =========================================
   HERO SLIDESHOW — crossfade every 5s
   ========================================= */
(function () {
  const slides = document.querySelectorAll('.hero__slide');
  const dots   = document.querySelectorAll('.hero__dot');
  let current  = 0;
  let timer;

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function next() { goTo(current + 1); }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(next, 5000);
  }

  // Dot click
  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      goTo(parseInt(dot.dataset.index, 10));
      startTimer();
    });
  });

  startTimer();
})();


/* =========================================
   SCROLL REVEAL — observe .reveal elements
   ========================================= */
(function () {
  const reveals = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    // Fallback: show all immediately
    reveals.forEach(function (el) { el.classList.add('visible'); });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  reveals.forEach(function (el) { observer.observe(el); });
})();


/* =========================================
   ANIMATED COUNTERS — impact section
   ========================================= */
(function () {
  const counters = document.querySelectorAll('.impact__number');
  let started = false;

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const suffix   = el.dataset.suffix || '';
    const duration = 2000; // ms
    let startTime  = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const elapsed  = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = easeOutExpo(progress);
      const value    = Math.floor(eased * target);

      el.textContent = value.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString() + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  if (!('IntersectionObserver' in window)) {
    counters.forEach(function (el) { animateCounter(el); });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !started) {
          started = true;
          counters.forEach(function (el) { animateCounter(el); });
          observer.disconnect();
        }
      });
    },
    { threshold: 0.3 }
  );

  const impactSection = document.getElementById('impact');
  if (impactSection) observer.observe(impactSection);
})();


/* =========================================
   CONTACT FORM — validate + mailto submit
   ========================================= */
(function () {
  const form        = document.getElementById('contactForm');
  const successBox  = document.getElementById('contactSuccess');
  const resetBtn    = document.getElementById('contactReset');
  const submitBtn   = document.getElementById('contactSubmit');
  if (!form) return;

  const fields = {
    name:    { el: document.getElementById('contactName'),    err: document.getElementById('nameError') },
    email:   { el: document.getElementById('contactEmail'),   err: document.getElementById('emailError') },
    message: { el: document.getElementById('contactMessage'), err: document.getElementById('messageError') },
  };

  function setError(field, msg) {
    field.el.classList.add('error');
    field.err.textContent = msg;
  }

  function clearError(field) {
    field.el.classList.remove('error');
    field.err.textContent = '';
  }

  // Live clear-on-input
  Object.values(fields).forEach(function (f) {
    f.el.addEventListener('input', function () { clearError(f); });
  });

  function validate() {
    let valid = true;

    if (!fields.name.el.value.trim()) {
      setError(fields.name, 'Please enter your full name.'); valid = false;
    } else { clearError(fields.name); }

    const emailVal = fields.email.el.value.trim();
    if (!emailVal) {
      setError(fields.email, 'Please enter your email address.'); valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      setError(fields.email, 'Please enter a valid email address.'); valid = false;
    } else { clearError(fields.email); }

    if (!fields.message.el.value.trim()) {
      setError(fields.message, 'Please enter a message.'); valid = false;
    } else { clearError(fields.message); }

    return valid;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;

    // Show loading state
    submitBtn.querySelector('.submit-text').style.display   = 'none';
    submitBtn.querySelector('.submit-loading').style.display = 'inline-flex';
    submitBtn.disabled = true;

    // Build mailto link
    var subject  = document.getElementById('contactSubject').value.trim() || 'Message from InAmigos Website';
    var body     = 'Name: ' + fields.name.el.value.trim()
                 + '\nEmail: ' + fields.email.el.value.trim()
                 + '\n\nMessage:\n' + fields.message.el.value.trim();
    var mailto   = 'mailto:inamigosfoundation@gmail.com'
                 + '?subject=' + encodeURIComponent(subject)
                 + '&body='    + encodeURIComponent(body);

    // Small delay for UX, then open mailto + show success
    setTimeout(function () {
      window.location.href = mailto;
      form.style.display        = 'none';
      successBox.style.display  = 'flex';
    }, 800);
  });

  resetBtn.addEventListener('click', function () {
    form.reset();
    Object.values(fields).forEach(clearError);
    submitBtn.querySelector('.submit-text').style.display    = 'inline-flex';
    submitBtn.querySelector('.submit-loading').style.display = 'none';
    submitBtn.disabled         = false;
    form.style.display         = 'flex';
    successBox.style.display   = 'none';
  });
})();


/* =========================================
   SMOOTH SCROLL — nav links
   ========================================= */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const navbarHeight = document.getElementById('navbar').offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navbarHeight;

      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });
})();
