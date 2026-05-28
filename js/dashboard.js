/* ================================================================
   DASHBOARD RENDERING — Main dashboard update, KPIs, priority cards, filters, charts switching
   ================================================================ */

// ═══════════════════════════════════════════════════════════
// ║  SECTION 6: DASHBOARD RENDERING                         ║
// ═══════════════════════════════════════════════════════════

// --- Particles ---
/**
 * Renderiza la barra de resumen ejecutivo con KPIs principales.
 * Incluye animacion de contadores para los valores.
 */
function renderExecSummaryBar() {
  if (!DATA) return;
  var bar = document.getElementById('exec-summary-bar');
  if (!bar) return;
  bar.innerHTML = '';
  var totalS1 = 0, totalS2 = 0;
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { var ind = PRIORITY_INDICATORS[i]; if (ind.id === 'total_consultas') continue; totalS1 += getS1(ind.id); totalS2 += getS2(ind.id); }
  var detenidosS2 = getS2('detenidos'); var armasS2 = getS2('armas_fuego') + getS2('armas_blancas');
  var allanamientosS2 = getS2('allanamientos'); var consultasS2 = getS2('total_consultas'); var dicrimS2 = getS2('casos_resuelto_dicrim');
  var stats = [
    { icon: '\uD83C\uDFAF', label: 'Total Operaciones', value: totalS2, trend: pctChange(totalS1, totalS2) },
    { icon: '\uD83D\uDD12', label: 'Detenidos', value: detenidosS2, trend: pctChange(getS1('detenidos'), detenidosS2) },
    { icon: '\uD83D\uDD2B', label: 'Armas Ocupadas', value: armasS2, trend: pctChange(getS1('armas_fuego') + getS1('armas_blancas'), armasS2) },
    { icon: '\uD83D\uDEAA', label: 'Allanamientos', value: allanamientosS2, trend: pctChange(getS1('allanamientos'), allanamientosS2) },
    { icon: '\uD83D\uDCBB', label: 'Consultas DEBI', value: consultasS2, trend: pctChange(getS1('total_consultas'), consultasS2) },
    { icon: '\u2696\uFE0F', label: 'Casos DICRIM', value: dicrimS2, trend: pctChange(getS1('casos_resuelto_dicrim'), dicrimS2) }
  ];
  for (var idx = 0; idx < stats.length; idx++) {
    var stat = stats[idx]; var tc = trendClass(stat.trend);
    var badge = document.createElement('div'); badge.className = 'exec-stat-badge'; badge.style.animationDelay = (idx * 0.06) + 's';
    badge.innerHTML = '<div class="esb-icon">' + stat.icon + '</div><div class="esb-content"><div class="esb-label">' + stat.label + '</div><div style="display:flex;align-items:baseline;gap:6px"><span class="esb-value" data-target="' + stat.value + '">0</span><span class="esb-trend ' + tc + '">' + trendArrow(stat.trend) + ' ' + fmtPct(stat.trend) + '</span></div></div>';
    badge.setAttribute('data-badge-index', String(idx));
    bar.appendChild(badge);
  }
  setTimeout(function() { var els = bar.querySelectorAll('.esb-value[data-target]'); for (var e = 0; e < els.length; e++) { var target = parseInt(els[e].dataset.target); if (!isNaN(target)) animateCounter(els[e], target, 1200); } }, 200);
}

/**
 * Busca indicadores por nombre con debounce para mejor rendimiento.
 * Resalta coincidencias y oculta elementos no coincidentes.
 */
function searchIndicators() {
  var queryEl = document.getElementById('search-input');
  if (!queryEl) return;
  var query = queryEl.value.toLowerCase().trim();
  var cards = document.querySelectorAll('.priority-card');
  for (var i = 0; i < cards.length; i++) {
    var card = cards[i]; var label = card.querySelector('.pc-label'); if (!label) continue;
    var text = label.textContent.toLowerCase();
    if (query && text.indexOf(query) !== -1) { card.classList.add('search-match'); card.classList.remove('search-hidden'); }
    else if (query) { card.classList.remove('search-match'); card.classList.add('search-hidden'); }
    else { card.classList.remove('search-match', 'search-hidden'); }
  }
}

// ═══════════════════════════════════════════════════════════
// ║  SECTION 7: FILTERS & SEARCH                             ║
// ═══════════════════════════════════════════════════════════

/**
 * Inicializa los tooltips de comparacion de datos en las tarjetas prioritarias.
 * Al pasar el mouse sobre una tarjeta, muestra un popup con S1, S2, diferencia y % cambio.
 */
function initComparisonTooltips() {
  var cards = document.querySelectorAll('.priority-card');
  for (var i = 0; i < cards.length; i++) {
    (function(card) {
      card.addEventListener('mouseenter', function(e) {
        // Remove any existing tooltip
        var existing = document.getElementById('comparison-tooltip');
        if (existing) existing.remove();

        var indId = card.getAttribute('data-indicator-id');
        if (!indId || !DATA || !DATA.indicators[indId]) return;

        var s1 = getS1(indId);
        var s2 = getS2(indId);
        var diff = s2 - s1;
        var pct = pctChange(s1, s2);
        var indInfo = null;
        for (var j = 0; j < PRIORITY_INDICATORS.length; j++) {
          if (PRIORITY_INDICATORS[j].id === indId) { indInfo = PRIORITY_INDICATORS[j]; break; }
        }
        var catLabel = indInfo && CATEGORY_COLORS[indInfo.category] ? CATEGORY_COLORS[indInfo.category].label : indInfo.category;
        var catColor = indInfo && CATEGORY_COLORS[indInfo.category] ? CATEGORY_COLORS[indInfo.category].css : '#d4a017';
        var trendIcon = pct > 0 ? 'fa-arrow-up' : pct < 0 ? 'fa-arrow-down' : 'fa-minus';
        var trendClr = pct > 0 ? '#61d800' : pct < 0 ? '#fd625e' : '#b0b0b0';

        var tooltip = document.createElement('div');
        tooltip.id = 'comparison-tooltip';
        tooltip.className = 'comparison-tooltip';
        tooltip.innerHTML =
          '<div class="ctt-header">' +
            '<span class="ctt-cat-badge" style="background:' + catColor + '33;color:' + catColor + ';border:1px solid ' + catColor + '55">' + catLabel + '</span>' +
            '<span class="ctt-title">' + (indInfo ? indInfo.label : indId) + '</span>' +
          '</div>' +
          '<div class="ctt-body">' +
            '<div class="ctt-row"><span class="ctt-label">Semana 1</span><span class="ctt-val" style="color:#118dff">' + fmtNum(s1) + '</span></div>' +
            '<div class="ctt-row"><span class="ctt-label">Semana 2</span><span class="ctt-val" style="color:#d4a017">' + fmtNum(s2) + '</span></div>' +
            '<div class="ctt-divider"></div>' +
            '<div class="ctt-row"><span class="ctt-label">Diferencia</span><span class="ctt-val" style="color:' + trendClr + '">' + (diff >= 0 ? '+' : '') + fmtNum(diff) + '</span></div>' +
            '<div class="ctt-row"><span class="ctt-label">Cambio %</span><span class="ctt-val" style="color:' + trendClr + '"><i class="fa-solid ' + trendIcon + '" style="font-size:0.75em;margin-right:4px"></i>' + formatChange(pct) + '</span></div>' +
          '</div>';

        document.body.appendChild(tooltip);

        // Position tooltip near the card
        var rect = card.getBoundingClientRect();
        var ttWidth = 240;
        var leftPos = rect.right + 10;
        var topPos = rect.top;

        // If tooltip would overflow right edge, show it to the left
        if (leftPos + ttWidth > window.innerWidth - 10) {
          leftPos = rect.left - ttWidth - 10;
        }
        // If still off-screen, center below the card
        if (leftPos < 10) {
          leftPos = Math.max(10, rect.left + rect.width / 2 - ttWidth / 2);
          topPos = rect.bottom + 8;
        }
        // Ensure it doesn't go below viewport
        if (topPos + 180 > window.innerHeight) {
          topPos = Math.max(10, rect.top - 190);
        }

        tooltip.style.left = leftPos + 'px';
        tooltip.style.top = topPos + window.scrollY + 'px';
        tooltip.style.opacity = '1';
        tooltip.style.transform = 'translateY(0)';
      });

      card.addEventListener('mouseleave', function() {
        var existing = document.getElementById('comparison-tooltip');
        if (existing) existing.remove();
      });
    })(cards[i]);
  }
}

/**
 * Filtra las tarjetas de indicadores por categoria usando los chips de filtro.
 * @param {string} category - Categoria a filtrar, o 'ALL' para mostrar todos
 */
function filterByCategory(category) {
  activeCategoryFilter = category;
  // Update active chip styling
  var chips = document.querySelectorAll('.category-chip');
  for (var i = 0; i < chips.length; i++) {
    if (chips[i].getAttribute('data-category') === category) {
      chips[i].classList.add('active');
    } else {
      chips[i].classList.remove('active');
    }
  }
  // Re-render priority cards with the filter applied
  renderPriorityCards();
  // Update badge count
  var badge = document.getElementById('priority-count-badge');
  if (badge) {
    var count = 0;
    for (var j = 0; j < PRIORITY_INDICATORS.length; j++) {
      if (activeCategoryFilter === 'ALL' || PRIORITY_INDICATORS[j].category === activeCategoryFilter) count++;
    }
    badge.textContent = count;
  }
}

/**
 * Renderiza los chips de filtro de categoria sobre la seccion de incidencias prioritarias.
 */
function renderCategoryChips() {
  var container = document.getElementById('category-chips');
  if (!container) return;
  container.innerHTML = '';
  var categories = [{ id: 'ALL', label: 'Todos', css: '#d4a017' }];
  for (var key in CATEGORY_COLORS) {
    categories.push({ id: key, label: CATEGORY_COLORS[key].label, css: CATEGORY_COLORS[key].css });
  }
  for (var i = 0; i < categories.length; i++) {
    var cat = categories[i];
    var chip = document.createElement('button');
    chip.className = 'category-chip' + (cat.id === activeCategoryFilter ? ' active' : '');
    chip.setAttribute('data-category', cat.id);
    chip.style.setProperty('--chip-color', cat.css);
    chip.innerHTML = '<span class="chip-dot" style="background:' + cat.css + '"></span>' + cat.label;
    chip.setAttribute('onclick', 'filterByCategory(\'' + cat.id + '\')');
    chip.setAttribute('aria-label', 'Filtrar por ' + cat.label);
    container.appendChild(chip);
  }
}

/**
 * Aplica el filtro de fechas personalizadas del usuario.
 * Re-agrega datos de Google Sheets si hay registros crudos disponibles.
 */
function applyDateFilter() {
  var s1StartVal = document.getElementById('s1-start') ? document.getElementById('s1-start').value : '';
  var s1EndVal = document.getElementById('s1-end') ? document.getElementById('s1-end').value : '';
  var s2StartVal = document.getElementById('s2-start') ? document.getElementById('s2-start').value : '';
  var s2EndVal = document.getElementById('s2-end') ? document.getElementById('s2-end').value : '';
  if (!s1StartVal || !s1EndVal || !s2StartVal || !s2EndVal) { showToast('Complete todos los campos de fecha', 'error'); return; }

  // Parse date inputs to Date objects
  function parseInputDate(str) {
    var d = new Date(str + 'T00:00:00');
    return isNaN(d.getTime()) ? null : d;
  }
  var s1Start = parseInputDate(s1StartVal);
  var s1End = parseInputDate(s1EndVal);
  var s2Start = parseInputDate(s2StartVal);
  var s2End = parseInputDate(s2EndVal);

  if (!s1Start || !s1End || !s2Start || !s2End) {
    showToast('Formato de fecha no valido', 'error'); return;
  }

  // Set end dates to end of day for inclusive range matching
  s1End.setHours(23, 59, 59, 999);
  s2End.setHours(23, 59, 59, 999);
  s1Start.setHours(0, 0, 0, 0);
  s2Start.setHours(0, 0, 0, 0);

  // If we have raw sheet records, re-aggregate with new date range
  if (rawSheetRecords.length > 0) {
    var result = aggregateRecords(rawSheetRecords, s1Start, s1End, s2Start, s2End);
    if (result && Object.keys(result.indicators).length > 0) {
      DATA = result;
      updateDashboard();
      showToast('Datos re-agregados: ' + formatDate(s1StartVal) + ' \u2192 ' + formatDate(s2EndVal), 'success');
      return;
    }
  }

  // Fallback: just update labels (for local/embedded data without raw records)
  if (DATA && DATA.metadata) {
    DATA.metadata.semana1_label = 'S1: ' + formatDate(s1StartVal) + ' al ' + formatDate(s1EndVal);
    DATA.metadata.semana2_label = 'S2: ' + formatDate(s2StartVal) + ' al ' + formatDate(s2EndVal);
  }
  updateDashboard();
  showToast('Filtro de fecha aplicado: ' + formatDate(s1StartVal) + ' \u2192 ' + formatDate(s2EndVal), 'success');
}

/**
 * Renderiza la barra de filtro de departamentos (oculta pero funcional).
 */
function renderDeptFilterBar() {
  var bar = document.getElementById('dept-filter-bar');
  if (!bar) return;
  bar.innerHTML = '<span class="dept-filter-label">Departamentos:</span>';
  var allBtn = document.createElement('button');
  allBtn.className = 'dept-btn' + (selectedDept === 'ALL' ? ' active' : '');
  allBtn.textContent = 'TODOS [0]'; allBtn.onclick = function() { selectedDept = 'ALL'; updateDashboard(); };
  allBtn.setAttribute('data-key', '0'); bar.appendChild(allBtn);
  for (var i = 0; i < DEPARTMENTS.length; i++) {
    (function(dept, index) {
      var btn = document.createElement('button');
      btn.className = 'dept-btn' + (selectedDept === dept ? ' active' : '');
      btn.textContent = dept + ' [' + (index + 1) + ']'; btn.onclick = function() { selectedDept = dept; updateDashboard(); };
      btn.setAttribute('data-key', String(index + 1)); bar.appendChild(btn);
    })(DEPARTMENTS[i], i);
  }
}

/**
 * Renderiza el resumen de KPIs calculando totales y cumplimiento.
 */
function renderKPISummary() {
  if (!DATA) return;
  var container = document.getElementById('kpi-summary');
  if (!container) return;
  var totalS1 = 0, totalS2 = 0, armasS1 = 0, armasS2 = 0;
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { var ind = PRIORITY_INDICATORS[i]; if (ind.id === 'total_consultas') continue; totalS1 += getS1(ind.id); totalS2 += getS2(ind.id); }
  armasS1 = getS1('armas_fuego') + getS1('armas_blancas'); armasS2 = getS2('armas_fuego') + getS2('armas_blancas');
  var totalPct = pctChange(totalS1, totalS2); var armasPct = pctChange(armasS1, armasS2);
  var cumplimiento = totalS2 > 0 ? Math.min(((totalS2 / Math.max(totalS1, 1)) * 100), 100) : 0;

  // Update the 6 static KPI metric cards with values
  updateKPIMetricCards(totalS1, totalS2, armasS1, armasS2, cumplimiento, totalPct, armasPct);
}

/**
 * Actualiza las tarjetas metricas KPI con valores, tendencias y barras de progreso.
 * @param {number} totalS1 - Total operaciones Semana 1
 * @param {number} totalS2 - Total operaciones Semana 2
 * @param {number} armasS1 - Armas ocupadas Semana 1
 * @param {number} armasS2 - Armas ocupadas Semana 2
 * @param {number} cumplimiento - Porcentaje de cumplimiento
 * @param {number} totalPct - Cambio porcentual total
 * @param {number} armasPct - Cambio porcentual armas
 */
function updateKPIMetricCards(totalS1, totalS2, armasS1, armasS2, cumplimiento, totalPct, armasPct) {
  // Total Operaciones
  var elTotal = document.getElementById('kpi-total-ops');
  if (elTotal) { elTotal.textContent = fmtNum(totalS2); }
  var elTotalTrend = document.getElementById('kpi-total-trend');
  if (elTotalTrend) { var tc1 = trendClass(totalPct); elTotalTrend.className = 'kpi-metric-trend ' + (tc1 === 'up' ? 'trend-up' : tc1 === 'down' ? 'trend-down' : 'trend-neutral'); elTotalTrend.innerHTML = '<i class="fa-solid ' + (tc1 === 'up' ? 'fa-arrow-up' : tc1 === 'down' ? 'fa-arrow-down' : 'fa-minus') + '"></i> ' + fmtPct(totalPct); }
  // Add progress bar to total ops card
  var totalCard = elTotal ? elTotal.closest('.kpi-metric-card') : null;
  if (totalCard && !totalCard.querySelector('.kpi-progress-bar')) {
    var progHtml = '<div class="kpi-progress-bar"><div class="kpi-progress-fill" style="width:' + Math.min(cumplimiento, 100) + '%;background:linear-gradient(90deg,rgba(17,141,255,0.6),rgba(212,160,23,0.8))"></div></div>';
    totalCard.insertAdjacentHTML('beforeend', progHtml);
  }
  // Indenizados
  var indenS1 = getS1('casos_resuelto_dicrim'), indenS2 = getS2('casos_resuelto_dicrim');
  var indenPct = pctChange(indenS1, indenS2);
  var elInden = document.getElementById('kpi-indenizados');
  if (elInden) { elInden.textContent = fmtNum(indenS2); }
  var elIndenTrend = document.getElementById('kpi-inden-trend');
  if (elIndenTrend) { var tc2 = trendClass(indenPct); elIndenTrend.className = 'kpi-metric-trend ' + (tc2 === 'up' ? 'trend-up' : tc2 === 'down' ? 'trend-down' : 'trend-neutral'); elIndenTrend.innerHTML = '<i class="fa-solid ' + (tc2 === 'up' ? 'fa-arrow-up' : tc2 === 'down' ? 'fa-arrow-down' : 'fa-minus') + '"></i> ' + fmtPct(indenPct); }
  // Armas Ocupadas
  var elArmas = document.getElementById('kpi-armas');
  if (elArmas) { elArmas.textContent = fmtNum(armasS2); }
  var elArmasTrend = document.getElementById('kpi-armas-trend');
  if (elArmasTrend) { var tc3 = trendClass(armasPct); elArmasTrend.className = 'kpi-metric-trend ' + (tc3 === 'up' ? 'trend-up' : tc3 === 'down' ? 'trend-down' : 'trend-neutral'); elArmasTrend.innerHTML = '<i class="fa-solid ' + (tc3 === 'up' ? 'fa-arrow-up' : tc3 === 'down' ? 'fa-arrow-down' : 'fa-minus') + '"></i> ' + fmtPct(armasPct); }
  // Cumplimiento %
  var elCumpl = document.getElementById('kpi-cumplimiento');
  if (elCumpl) { elCumpl.textContent = cumplimiento.toFixed(1) + '%'; }
  var elCumplTrend = document.getElementById('kpi-cumpl-trend');
  if (elCumplTrend) { var tc4 = cumplimiento >= 100 ? 'up' : cumplimiento >= 80 ? 'up' : 'down'; elCumplTrend.className = 'kpi-metric-trend ' + (tc4 === 'up' ? 'trend-up' : 'trend-down'); elCumplTrend.innerHTML = '<i class="fa-solid ' + (tc4 === 'up' ? 'fa-arrow-up' : 'fa-arrow-down') + '"></i> ' + cumplimiento.toFixed(1) + '%'; }
  // Add progress bar to cumplimiento card
  var cumplCard = elCumpl ? elCumpl.closest('.kpi-metric-card') : null;
  if (cumplCard && !cumplCard.querySelector('.kpi-progress-bar')) {
    var cumplProgHtml = '<div class="kpi-progress-bar"><div class="kpi-progress-fill" style="width:' + Math.min(cumplimiento, 100) + '%;background:linear-gradient(90deg,rgba(97,216,0,0.5),rgba(97,216,0,0.85))"></div></div>';
    cumplCard.insertAdjacentHTML('beforeend', cumplProgHtml);
  }
  // Armas progress bar
  var armasCard = elArmas ? elArmas.closest('.kpi-metric-card') : null;
  if (armasCard && !armasCard.querySelector('.kpi-progress-bar')) {
    var armasProgPct = armasS1 > 0 ? Math.min((armasS2 / armasS1) * 100, 100) : 50;
    var armasProgHtml = '<div class="kpi-progress-bar"><div class="kpi-progress-fill" style="width:' + armasProgPct + '%;background:linear-gradient(90deg,rgba(253,98,94,0.5),rgba(253,98,94,0.85))"></div></div>';
    armasCard.insertAdjacentHTML('beforeend', armasProgHtml);
  }
  // Detenidos Operativos
  var detenidosS1 = getS1('detenidos'), detenidosS2 = getS2('detenidos');
  var detenidosPct = pctChange(detenidosS1, detenidosS2);
  var elDetenidos = document.getElementById('kpi-detenidos');
  if (elDetenidos) { elDetenidos.textContent = fmtNum(detenidosS2); }
  var elDetenidosTrend = document.getElementById('kpi-detenidos-trend');
  if (elDetenidosTrend) { var tc5 = trendClass(detenidosPct); elDetenidosTrend.className = 'kpi-metric-trend ' + (tc5 === 'up' ? 'trend-up' : tc5 === 'down' ? 'trend-down' : 'trend-neutral'); elDetenidosTrend.innerHTML = '<i class="fa-solid ' + (tc5 === 'up' ? 'fa-arrow-up' : tc5 === 'down' ? 'fa-arrow-down' : 'fa-minus') + '"></i> ' + fmtPct(detenidosPct); }
  // Consultas DEBI
  var debiS1 = getS1('total_consultas'), debiS2 = getS2('total_consultas');
  var debiPct = pctChange(debiS1, debiS2);
  var elDebi = document.getElementById('kpi-debi');
  if (elDebi) { elDebi.textContent = fmtNum(debiS2); }
  var elDebiTrend = document.getElementById('kpi-debi-trend');
  if (elDebiTrend) { var tc6 = trendClass(debiPct); elDebiTrend.className = 'kpi-metric-trend ' + (tc6 === 'up' ? 'trend-up' : tc6 === 'down' ? 'trend-down' : 'trend-neutral'); elDebiTrend.innerHTML = '<i class="fa-solid ' + (tc6 === 'up' ? 'fa-arrow-up' : tc6 === 'down' ? 'fa-arrow-down' : 'fa-minus') + '"></i> ' + fmtPct(debiPct); }
}

/**
 * Renderiza las tarjetas de indicadores prioritarios con sparklines y barras.
 */
function renderPriorityCards() {
  if (!DATA) return;
  // Support sub-grid layout: top 6 cards in priority-grid-top, rest in priority-grid-bottom
  var containerTop = document.getElementById('priority-grid-top');
  var containerBottom = document.getElementById('priority-grid-bottom');
  var containerLegacy = document.getElementById('priority-grid');
  // Use top/bottom if available, otherwise fall back to legacy
  var useSubGrid = containerTop && containerBottom;
  if (useSubGrid) {
    containerTop.innerHTML = '';
    containerBottom.innerHTML = '';
  }
  if (containerLegacy) containerLegacy.innerHTML = '';
  for (var idx = 0; idx < PRIORITY_INDICATORS.length; idx++) {
    var ind = PRIORITY_INDICATORS[idx];
    // Category filter: skip cards not matching active filter
    if (activeCategoryFilter !== 'ALL' && ind.category !== activeCategoryFilter) continue;
    var s1 = getS1(ind.id); var s2 = getS2(ind.id); var diff = s2 - s1;
    var pct = pctChange(s1, s2); var tc = trendClass(pct); var tl = trendLabel(pct); var maxVal = Math.max(s1, s2, 1);
    var depts = selectedDept === 'ALL' ? DEPARTMENTS : [selectedDept]; var deptValues = [];
    for (var di = 0; di < depts.length; di++) { deptValues.push(getDeptValue(ind.id, depts[di], 1)); }
    var maxDeptVal = 1; for (var dv = 0; dv < deptValues.length; dv++) { if (deptValues[dv] > maxDeptVal) maxDeptVal = deptValues[dv]; }
    var sparkW = 100, sparkH = 28; var sparkPoints = '';
    for (var si = 0; si < deptValues.length; si++) { var sx = (si / Math.max(deptValues.length - 1, 1)) * sparkW; var sy = sparkH - (deptValues[si] / maxDeptVal) * sparkH; if (si > 0) sparkPoints += ' '; sparkPoints += sx + ',' + sy; }
    var sparkColor = tc === 'up' ? 'rgba(97,216,0,0.6)' : tc === 'down' ? 'rgba(253,98,94,0.6)' : 'rgba(255,255,255,0.3)';
    var sparkPolyline = '<polyline points="' + sparkPoints + '" fill="none" stroke="' + sparkColor + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
    var areaPoints = sparkPoints + ' ' + sparkW + ',' + sparkH + ' 0,' + sparkH;
    var fillPath = '<polygon points="' + areaPoints + '" fill="' + sparkColor.replace('0.6', '0.08').replace('0.3', '0.04') + '"/>';
    var catColor = CATEGORY_COLORS[ind.category] ? CATEGORY_COLORS[ind.category].css : '#d4a017';
    var card = document.createElement('div'); card.className = 'priority-card ' + tl + ' animate-slide-up';
    card.style.animationDelay = (idx * 0.03) + 's'; card.setAttribute('data-indicator-id', ind.id);
    card.setAttribute('data-category', ind.category);
    // onclick removed — double-click handled by initDoubleClickFullscreen() click-delay pattern
    // Single click gives subtle visual feedback, double-click opens fullscreen detail view
    card.innerHTML = '<div class="pc-header"><div class="pc-icon ' + tl + '" style="background:' + catColor + '22;border-color:' + catColor + '44"><i class="' + ind.icon + '" style="color:' + catColor + '"></i></div><div class="pc-label">' + ind.label + '</div></div><div class="pc-values"><div class="pc-week s1">Semana 1<span data-target="' + s1 + '">0</span></div><div class="pc-week s2">Semana 2<span data-target="' + s2 + '">0</span></div><div class="pc-change"><div class="pc-diff ' + tc + '">' + (diff >= 0 ? '+' : '') + fmtNum(diff) + ' ' + trendArrow(pct) + '</div><div class="pc-pct ' + tc + '">' + formatChange(pct) + '</div></div></div><div class="mini-bar"><div class="mini-bar-fill ' + tc + '" data-width="' + Math.min((s2 / maxVal) * 100, 100) + '"></div></div><div style="margin-top:8px;opacity:0.7"><svg width="' + sparkW + '" height="' + sparkH + '" viewBox="0 0 ' + sparkW + ' ' + sparkH + '" style="width:100%;height:auto">' + fillPath + sparkPolyline + '</svg></div>';
    if (useSubGrid) {
      if (idx < 6) { containerTop.appendChild(card); } else { containerBottom.appendChild(card); }
    } else if (containerLegacy) {
      containerLegacy.appendChild(card);
    }
  }
  // Animate counters and bars
  var containers = useSubGrid ? [containerTop, containerBottom] : (containerLegacy ? [containerLegacy] : []);
  setTimeout(function() {
    for (var c = 0; c < containers.length; c++) {
      if (!containers[c]) continue;
      var spans = containers[c].querySelectorAll('.pc-week span[data-target]'); for (var e = 0; e < spans.length; e++) { animateCounter(spans[e], parseInt(spans[e].dataset.target), 800); }
      var fills = containers[c].querySelectorAll('.mini-bar-fill'); for (var f = 0; f < fills.length; f++) { fills[f].style.width = fills[f].dataset.width + '%'; }
    }
  }, 100);
  // Apply card tilt effect to new cards
  initCardTiltEffect();
  // Initialize comparison tooltips on priority cards
  initComparisonTooltips();
}

// ═══════════════════════════════════════════════════════════
// ║  SECTION 12: INITIALIZATION                              ║
// ═══════════════════════════════════════════════════════════
/**
 * Funcion principal de actualizacion del dashboard.
 * Re-renderiza todos los componentes y limpia la cache DOM.
 */
function updateDashboard() {
  clearDomCache();
  renderDeptSidebar();
  renderDeptFilterBar();
  renderCategoryChips();
  renderPriorityCards();
  renderKPISummary();

  var activeTab = document.querySelector('.chart-tab.active');
  if (activeTab) { switchChart(activeTab.getAttribute('data-chart')); } else { initCharts(); }

  renderRanking();
  renderExecutiveTable();
  renderHeatmap();
  renderWeeklySnapshot();
  updateDateDisplay();
  updateSidePanelNotifDot();
  updateMarqueeAlerts();

  var badge = document.getElementById('priority-count-badge');
  if (badge) {
    var count = 0;
    for (var j = 0; j < PRIORITY_INDICATORS.length; j++) {
      if (activeCategoryFilter === 'ALL' || PRIORITY_INDICATORS[j].category === activeCategoryFilter) count++;
    }
    badge.textContent = count;
  }

  // Re-apply expand overlays for newly rendered content
  if (typeof addExpandOverlays === 'function') {
    setTimeout(function() { addExpandOverlays(); }, 100);
  }

  saveStateToUrl();
}

