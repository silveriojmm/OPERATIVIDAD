/* ================================================================
   INCIDENCE DETAIL — Modal for indicator detail on double-click within dept dashboard
   ================================================================ */


/* ===== INCIDENCE DETAIL MODAL (DOUBLE-CLICK) ===== */
function showIncidenceDetail(indicatorId) {
  if (!indicatorId) return;
  var dept = _ddCurrentDept || 'ALL';
  var isAll = (dept === 'ALL');

  // Find indicator info
  var ind = null;
  for (var j = 0; j < PRIORITY_INDICATORS.length; j++) {
    if (PRIORITY_INDICATORS[j].id === indicatorId) { ind = PRIORITY_INDICATORS[j]; break; }
  }
  if (!ind) return;

  var s1 = isAll ? ddGetAllS1(indicatorId) : getDeptValue(indicatorId, dept, 0);
  var s2 = isAll ? ddGetAllS2(indicatorId) : getDeptValue(indicatorId, dept, 1);
  var pct = pctChange(s1, s2);
  var diff = s2 - s1;
  var tc = trendClass(pct);
  var catInfo = CATEGORY_COLORS[ind.category] || { css: '#b0b0b0', label: ind.category };

  // Create or update overlay — append to dept-dash-page so it layers correctly
  var container = document.querySelector('.dept-dash-page');
  if (!container) container = document.body;

  var overlay = document.getElementById('dd-incidence-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'dd-incidence-overlay';
    overlay.className = 'dd-incidence-overlay';
    container.appendChild(overlay);
  }

  var arrow = tc === 'up' ? 'fa-arrow-up' : tc === 'down' ? 'fa-arrow-down' : 'fa-minus';
  var trendColor = tc === 'up' ? '#61d800' : tc === 'down' ? '#fd625e' : '#b0b0b0';
  var trendLabel = tc === 'up' ? 'EN AUMENTO' : tc === 'down' ? 'EN DISMINUCIÓN' : 'ESTABLE';
  var barWidth = Math.min(Math.abs(pct), 100);

  var statusLabel, statusColor, statusBg;
  if (pct <= -50) { statusLabel = 'CRÍTICO'; statusColor = '#fd625e'; statusBg = 'rgba(253,98,94,0.08)'; }
  else if (pct < 0) { statusLabel = 'ALERTA'; statusColor = '#f59e0b'; statusBg = 'rgba(245,158,11,0.08)'; }
  else if (pct > 0) { statusLabel = 'POSITIVO'; statusColor = '#61d800'; statusBg = 'rgba(97,216,0,0.08)'; }
  else { statusLabel = 'NEUTRAL'; statusColor = '#b0b0b0'; statusBg = 'rgba(255,255,255,0.04)'; }

  // Sparkline SVG for the indicator
  var sparkW = 320, sparkH = 56;
  var sparkSvg = '<svg width="' + sparkW + '" height="' + sparkH + '" viewBox="0 0 ' + sparkW + ' ' + sparkH + '">' +
    '<line x1="0" y1="' + (sparkH/2) + '" x2="' + sparkW + '" y2="' + (sparkH/2) + '" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>' +
    '<line x1="' + (sparkW * 0.3) + '" y1="0" x2="' + (sparkW * 0.3) + '" y2="' + sparkH + '" stroke="rgba(17,141,255,0.15)" stroke-width="1" stroke-dasharray="3,3"/>' +
    '<text x="4" y="' + (sparkH/2 - 6) + '" fill="#118dff" font-size="12" font-weight="700">S1: ' + fmtNum(s1) + '</text>' +
    '<text x="' + (sparkW * 0.35) + '" y="' + (sparkH/2 - 6) + '" fill="#d4a017" font-size="12" font-weight="700">S2: ' + fmtNum(s2) + '</text>' +
    '<circle cx="' + (sparkW * 0.2) + '" cy="' + (s1 > s2 ? 10 : sparkH - 10) + '" r="7" fill="#118dff" opacity="0.8"/>' +
    '<circle cx="' + (sparkW * 0.7) + '" cy="' + (s2 > s1 ? 10 : sparkH - 10) + '" r="7" fill="#d4a017" opacity="0.8"/>' +
    '<line x1="' + (sparkW * 0.2) + '" y1="' + (s1 > s2 ? 10 : sparkH - 10) + '" x2="' + (sparkW * 0.7) + '" y2="' + (s2 > s1 ? 10 : sparkH - 10) + '" stroke="' + trendColor + '" stroke-width="2.5" stroke-dasharray="4,3"/>' +
    '</svg>';

  overlay.innerHTML =
    '<div class="dd-incidence-modal">' +
      '<button class="dd-incidence-close" onclick="closeIncidenceDetail()" aria-label="Cerrar"><i class="fa-solid fa-xmark"></i></button>' +
      '<div class="dd-incidence-icon" style="color:' + catInfo.css + '"><i class="' + ind.icon + '"></i></div>' +
      '<div class="dd-incidence-title">' + ind.label.toUpperCase() + '</div>' +
      '<div class="dd-incidence-category" style="color:' + catInfo.css + ';background:' + catInfo.css + '18;border:1px solid ' + catInfo.css + '33">' + catInfo.label + '</div>' +
      '<div class="dd-incidence-stats">' +
        '<div class="dd-incidence-stat">' +
          '<div class="dd-incidence-stat-label">Semana 1</div>' +
          '<div class="dd-incidence-stat-value" style="color:#118dff">' + fmtNum(s1) + '</div>' +
        '</div>' +
        '<div class="dd-incidence-stat">' +
          '<div class="dd-incidence-stat-label">Semana 2</div>' +
          '<div class="dd-incidence-stat-value" style="color:#d4a017">' + fmtNum(s2) + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="text-align:center;margin-bottom:8px">' + sparkSvg + '</div>' +
      '<div class="dd-incidence-change-bar">' +
        '<div class="dd-incidence-change-fill" style="width:' + barWidth + '%;background:' + trendColor + ';color:' + trendColor + '"></div>' +
      '</div>' +
      '<div class="dd-incidence-footer">' +
        '<span>Diferencia: <strong style="color:' + trendColor + '">' + (diff >= 0 ? '+' : '') + fmtNum(diff) + '</strong></span>' +
        '<div class="dd-incidence-trend-badge" style="color:' + statusColor + ';background:' + statusBg + ';border:1px solid ' + statusColor + '33">' +
          '<i class="fa-solid ' + arrow + '"></i> ' + fmtPct(pct) + ' — ' + statusLabel +
        '</div>' +
      '</div>' +
      '<div class="dd-incidence-hint">Doble clic para cerrar · ESC para salir</div>' +
    '</div>';

  // Show overlay with animation
  overlay.classList.remove('active');
  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      overlay.classList.add('active');
    });
  });

  // Close on double-click outside modal
  overlay.ondblclick = function(e) {
    if (e.target === overlay) closeIncidenceDetail();
  };
  // Also close on single click outside
  overlay.onclick = function(e) {
    if (e.target === overlay) closeIncidenceDetail();
  };
}

function closeIncidenceDetail() {
  var overlay = document.getElementById('dd-incidence-overlay');
  if (overlay) {
    var modal = overlay.querySelector('.dd-incidence-modal');
    if (modal) {
      modal.style.transform = 'scale(0.7) translateY(20px)';
      modal.style.opacity = '0';
    }
    overlay.style.opacity = '0';
    setTimeout(function() {
      overlay.classList.remove('active');
      overlay.style.opacity = '';
      if (modal) {
        modal.style.transform = '';
        modal.style.opacity = '';
      }
    }, 350);
  }
}

// Close modal on Escape key
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeIncidenceDetail();
});

