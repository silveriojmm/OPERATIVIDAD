/* ================================================================
   EFFECTS & ANIMATIONS — Card tilt, glow pulse, GSAP, scroll reveal, dept scoring
   ================================================================ */

// ═══════════════════════════════════════════════════════════
// ║  SECTION 10: ANIMATIONS (GSAP, particles, scroll reveal)  ║
// ═══════════════════════════════════════════════════════════

/**
 * Inicializa los efectos visuales dinamicos (tilt, glow, doble clic).
 */
function initDynamicEffects() {
  initCardTiltEffect();
  initGlowPulse();
  initDoubleClickFullscreen();
}

/**
 * Inicializa el efecto de inclinacion 3D en tarjetas con throttle.
 * Usa requestAnimationFrame para suavizar las transformaciones.
 */
function initCardTiltEffect() {
  var cards = document.querySelectorAll('.priority-card, .kpi-metric-card, .glass-card');
  for (var i = 0; i < cards.length; i++) {
    (function(card) {
      var tiltRafId = null;
      card.addEventListener('mousemove', throttle(function(e) {
        if (tiltRafId) cancelAnimationFrame(tiltRafId);
        tiltRafId = requestAnimationFrame(function() {
          var rect = card.getBoundingClientRect();
          var x = e.clientX - rect.left; var y = e.clientY - rect.top;
          var centerX = rect.width / 2; var centerY = rect.height / 2;
          var rotateX = (y - centerY) / centerY * -3;
          var rotateY = (x - centerX) / centerX * 3;
          card.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-4px)';
          card.style.transition = 'transform 0.1s ease';
          tiltRafId = null;
        });
      }, 16));
      card.addEventListener('mouseleave', function() {
        if (tiltRafId) cancelAnimationFrame(tiltRafId);
        card.style.transform = '';
        card.style.transition = 'transform 0.4s ease';
      });
    })(cards[i]);
  }
}

/**
 * Inicializa el pulso de brillo periodico en valores KPI.
 */
function initGlowPulse() {
  // Periodic glow pulse on KPI values
  if (glowPulseTimer) clearInterval(glowPulseTimer);
  glowPulseTimer = setInterval(function() {
    var kpiValues = document.querySelectorAll('.esb-value, .kpi-value');
    for (var i = 0; i < kpiValues.length; i++) {
      (function(el) {
        el.style.textShadow = '0 0 12px rgba(212,160,23,0.6)';
        setTimeout(function() { el.style.textShadow = ''; el.style.transition = 'text-shadow 1s ease'; }, 300);
      })(kpiValues[i]);
    }
  }, 5000);
}

// ═══════════════════════════════════════════════════════════
// ║  SECTION 10: ANIMATIONS — continued                       ║
// ═══════════════════════════════════════════════════════════
/**
 * Inicializa las animaciones de entrada con GSAP (stagger, fade, scale).
 */
function initGSAPAnimations() {
  if (typeof gsap === 'undefined') return;

  // Staggered entrance for priority cards
  var priorityCards = document.querySelectorAll('.priority-card');
  if (priorityCards.length > 0) {
    gsap.fromTo(priorityCards, { opacity: 0, y: 20, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.03, ease: 'power2.out', delay: 0.2 });
  }

  // Staggered entrance for exec summary badges
  var badges = document.querySelectorAll('.exec-stat-badge');
  if (badges.length > 0) {
    gsap.fromTo(badges, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out', delay: 0.1 });
  }

  // Side panel entrance
  var sidePanel = document.getElementById('side-panel');
  if (sidePanel && !sidePanel.dataset.animated) {
    gsap.fromTo(sidePanel, { opacity: 0, x: 50 }, { opacity: 1, x: 0, duration: 0.5, delay: 0.8, ease: 'power2.out' });
    sidePanel.dataset.animated = '1';
  }

  // Dept sidebar entrance
  var deptSidebar = document.getElementById('dept-sidebar');
  if (deptSidebar && !deptSidebar.dataset.animated) {
    gsap.fromTo(deptSidebar, { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.5, delay: 1.0, ease: 'power2.out' });
    deptSidebar.dataset.animated = '1';
  }

  // Header title animation
  var title = document.querySelector('.header-title-premium');
  if (title && !title.dataset.animated) {
    gsap.fromTo(title, { opacity: 0, y: -20, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, delay: 0.3, ease: 'back.out(1.5)' });
    title.dataset.animated = '1';
  }

  // Chart canvas fade-in
  var chartCanvases = document.querySelectorAll('.chart-container canvas');
  if (chartCanvases.length > 0) {
    gsap.fromTo(chartCanvases, { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power2.out', delay: 0.5 });
  }
}

// --- Scroll Reveal ---
/**
 * Inicializa el observer de revelacion al scroll para elementos con clase reveal-on-scroll.
 */
function initScrollReveal() {
  if (!('IntersectionObserver' in window)) return;
  // Handle .reveal-on-scroll elements with reveal-visible pattern
  var revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (revealElements.length) {
    var revealObserver = new IntersectionObserver(function(entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('reveal-visible');
          revealObserver.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    for (var r = 0; r < revealElements.length; r++) {
      revealObserver.observe(revealElements[r]);
    }
  }
  // Handle legacy scroll reveal for general sections
  if (scrollRevealObserver) scrollRevealObserver.disconnect();
  var sections = document.querySelectorAll('.pbi-row, .glass-card, .section-body, .section, .ranking-item, .heatmap-table');
  if (sections.length === 0) return;
  scrollRevealObserver = new IntersectionObserver(function(entries) {
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        entries[i].target.classList.add('animate-slide-up', 'revealed');
        entries[i].target.style.opacity = '1';
        entries[i].target.style.transform = 'translateY(0)';
        scrollRevealObserver.unobserve(entries[i].target);
      }
    }
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  for (var i = 0; i < sections.length; i++) {
    var sec = sections[i];
    if (!sec.classList.contains('revealed') && !sec.classList.contains('reveal-on-scroll')) {
      sec.style.opacity = '0'; sec.style.transform = 'translateY(16px)';
      sec.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      scrollRevealObserver.observe(sec);
    }
  }
}

// --- Scroll Handler ---
/**
 * Inicializa el manejador de scroll para compactar el encabezado.
 */
function initScrollHandler() {
  var header = document.getElementById('header');
  window.addEventListener('scroll', throttle(function() {
    var scrollY = window.scrollY || window.pageYOffset;
    if (header) { if (scrollY > 10) { header.classList.add('header-scrolled', 'scrolled'); } else { header.classList.remove('header-scrolled', 'scrolled'); } }
  }, 50), { passive: true });
}

// ═══════════════════════════════════════════════════════════
// ║  SECTION 11: HELPER FUNCTIONS                            ║
// ═══════════════════════════════════════════════════════════
/**
 * Calcula la puntuacion total de un departamento (Semana 2).
 * @param {string} dept - Departamento
 * @returns {number} Puntuacion total
 */
function getDeptScore(dept) { var total = 0; for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { total += getDeptValue(PRIORITY_INDICATORS[i].id, dept, 1); } return total; }

/**
 * Obtiene el departamento con mayor puntuacion.
 * @returns {string} Departamento lider
 */
function getTopDepartment() { var maxScore = 0, topDept = 'C-1'; for (var i = 0; i < DEPARTMENTS.length; i++) { var score = getDeptScore(DEPARTMENTS[i]); if (score > maxScore) { maxScore = score; topDept = DEPARTMENTS[i]; } } return topDept; }

/**
 * Obtiene el departamento con menor puntuacion.
 * @returns {string} Departamento con menor actividad
 */
function getBottomDepartment() { var minScore = Infinity, bottomDept = 'C-1'; for (var i = 0; i < DEPARTMENTS.length; i++) { var score = getDeptScore(DEPARTMENTS[i]); if (score < minScore) { minScore = score; bottomDept = DEPARTMENTS[i]; } } return bottomDept; }

/**
 * Genera el ranking completo de indicadores por valor S2.
 * @returns {Array<Object>} Indicadores ordenados por valor S2 descendente
 */
function getIndicatorRanking() { var ranked = []; for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { var ind = PRIORITY_INDICATORS[i]; ranked.push({ id: ind.id, label: ind.label, category: ind.category, s1: getS1(ind.id), s2: getS2(ind.id), pct: pctChange(getS1(ind.id), getS2(ind.id)), diff: getS2(ind.id) - getS1(ind.id) }); } ranked.sort(function(a, b) { return b.s2 - a.s2; }); return ranked; }

