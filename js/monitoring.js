/* ================================================================
   CENTRO DE MONITOREO — Full-screen department dashboard overlay, KPIs, DEBI, analysis, charts
   ================================================================ */

// ═══════════════════════════════════════════════════════════
// ║  SECTION 13: DEPT DASHBOARD OVERLAY                      ║
// ║  Centro de Monitoreo Operativo — Full-screen dept view   ║
// ═══════════════════════════════════════════════════════════

var _ddChartInstances = {};
var _ddCurrentDept = null;
var _ddFilter = 'ALL';

/**
 * Opens the full-screen department monitoring overlay.
 * @param {string} dept - Department code (e.g. 'C-1')
 */
function openDeptDashboard(dept) {
  if (!dept) return;
  _ddCurrentDept = dept;
  _ddFilter = 'ALL';
  var overlay = document.getElementById('dept-dashboard-overlay');
  if (!overlay) return;

  // Populate header
  var color = dept === 'ALL' ? '#118dff' : (DEPT_COLORS[dept] || '#b0b0b0');
  var el;
  el = document.getElementById('dd-breadcrumb-dept'); if (el) el.textContent = dept === 'ALL' ? 'TODOS' : dept;
  el = document.getElementById('dd-dept-dot'); if (el) { el.style.background = color; el.style.boxShadow = '0 0 8px ' + color; }
  el = document.getElementById('dd-dept-name'); if (el) el.textContent = dept === 'ALL' ? 'TODOS' : dept;
  el = document.getElementById('dd-header-subtitle'); if (el) el.textContent = 'ENCARGADO ADJUNTO DE ANÁLISIS Y DOCUMENTACIÓN DELICTIVA, DISTRITO NACIONAL, P.N.';
  el = document.getElementById('dd-header-monitor-label'); if (el) el.textContent = 'GESTIÓN DE OPERATIVIDAD Z45';
  el = document.getElementById('dd-header-monitor-dept'); if (el) el.textContent = dept === 'ALL' ? 'CENTRO DE MONITOREO OPERATIVO — Todos los Departamentos' : 'CENTRO DE MONITOREO OPERATIVO — Departamento ' + dept;
  el = document.getElementById('dd-footer-dept'); if (el) el.textContent = dept === 'ALL' ? 'Todos los Departamentos' : 'Departamento ' + dept;
  el = document.getElementById('dd-footer-time'); if (el) el.textContent = new Date().toLocaleTimeString('es-DO');

  // Update table header based on mode
  var thRow = document.querySelector('#dd-exec-table thead tr');
  if (thRow) {
    var ths = thRow.querySelectorAll('th');
    if (ths.length >= 6) {
      ths[5].textContent = dept === 'ALL' ? 'Departamento' : 'Tendencia';
    }
  }

  // Date range
  var dateRange = '';
  try {
    var s1start = document.querySelector('[aria-label="PERIODO BASE (SEMANA 1)"]');
    if (s1start) dateRange = s1start.closest('div').querySelector('.dd-date-range') || '';
  } catch(e) {}
  el = document.getElementById('dd-date-range');
  if (el) {
    var s1El = document.getElementById('date-s1-label');
    var s2El = document.getElementById('date-s2-label');
    el.textContent = (s1El ? s1El.textContent : '') + ' → ' + (s2El ? s2El.textContent : '');
  }
  el = document.getElementById('dd-header-range');
  if (el) el.textContent = 'Comparación Semanal';

  // Compute stats for status
  var upCount = 0, downCount = 0, neutralCount = 0, totalVar = 0;
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) {
    var ind = PRIORITY_INDICATORS[i];
    var s1 = getDeptValue(ind.id, dept, 0);
    var s2 = getDeptValue(ind.id, dept, 1);
    var pct = pctChange(s1, s2);
    if (pct > 0) upCount++;
    else if (pct < 0) downCount++;
    else neutralCount++;
    totalVar += pct;
  }
  var avgVar = totalVar / PRIORITY_INDICATORS.length;

  // Status badge
  el = document.getElementById('dd-status-badge');
  if (el) {
    var level, bg;
    if (downCount >= 10) { level = 'CRÍTICO'; bg = 'rgba(253,98,94,0.15)'; el.style.color = '#fd625e'; el.style.borderColor = 'rgba(253,98,94,0.3)'; }
    else if (downCount >= 6) { level = 'ALERTA'; bg = 'rgba(245,158,11,0.15)'; el.style.color = '#f59e0b'; el.style.borderColor = 'rgba(245,158,11,0.3)'; }
    else if (downCount >= 3) { level = 'MODERADO'; bg = 'rgba(17,141,255,0.15)'; el.style.color = '#118dff'; el.style.borderColor = 'rgba(17,141,255,0.3)'; }
    else { level = 'ÓPTIMO'; bg = 'rgba(97,216,0,0.15)'; el.style.color = '#61d800'; el.style.borderColor = 'rgba(97,216,0,0.3)'; }
    el.textContent = 'NIVEL: ' + level;
    el.style.background = bg;
    el.style.border = '1px solid';
  }
  el = document.getElementById('dd-var-badge');
  if (el) {
    el.textContent = fmtPct(avgVar);
    el.style.color = avgVar >= 0 ? '#61d800' : '#fd625e';
  }

  // Render KPIs
  renderDDKPIs(dept);
  // Render DEBI dashboard
  renderDDDebi(dept);
  // Render table
  renderDDTable(dept);
  // Render analysis
  renderDDAnalysis(dept);
  // Render charts
  setTimeout(function() { renderDDCharts(dept); }, 100);

  // Show overlay
  overlay.style.display = '';
  overlay.classList.add('active');

  // Reset chart tab to bar
  var tabs = document.querySelectorAll('.dd-chart-tab');
  for (var t = 0; t < tabs.length; t++) tabs[t].classList.toggle('active', tabs[t].getAttribute('data-chart') === 'bar');
  var views = document.querySelectorAll('.dd-chart-view');
  for (var v = 0; v < views.length; v++) views[v].classList.toggle('active', views[v].id === 'dd-cv-bar');
}

/**
 * Closes the department monitoring overlay and returns to the main dashboard.
 */
function closeDeptDashboard() {
  var overlay = document.getElementById('dept-dashboard-overlay');
  if (overlay) {
    overlay.classList.remove('active');
    overlay.style.display = 'none';
  }
  // Destroy chart instances to free memory
  for (var key in _ddChartInstances) {
    if (_ddChartInstances[key]) { _ddChartInstances[key].destroy(); delete _ddChartInstances[key]; }
  }
  _ddCurrentDept = null;
}

/**
 * Renders the 10 KPI cards in the overlay.
 */

// Helper: Get S1 value aggregated across ALL departments (for "Todos" mode)
function ddGetAllS1(indId) {
  var d = getIndicatorData(indId);
  if (!d) return 0;
  var sum = 0;
  for (var i = 0; i < DEPARTMENTS.length; i++) {
    if (d[DEPARTMENTS[i]]) sum += d[DEPARTMENTS[i]][0] || 0;
  }
  return sum;
}

// Helper: Get S2 value aggregated across ALL departments (for "Todos" mode)
function ddGetAllS2(indId) {
  var d = getIndicatorData(indId);
  if (!d) return 0;
  var sum = 0;
  for (var i = 0; i < DEPARTMENTS.length; i++) {
    if (d[DEPARTMENTS[i]]) sum += d[DEPARTMENTS[i]][1] || 0;
  }
  return sum;
}

function renderDDKPIs(dept) {
  var grid = document.getElementById('dd-kpi-grid');
  if (!grid) return;
  grid.innerHTML = '';
  var color = dept === 'ALL' ? '#118dff' : (DEPT_COLORS[dept] || '#118dff');
  var isAll = (dept === 'ALL');

  // Pick 10 representative indicators
  var kpiIds = ['detenidos','migracion','armas_blancas','armas_fuego','sustancias',
                'motores_ret','vehiculos_ret','bocinas','ordenes','total_consultas'];

  for (var i = 0; i < kpiIds.length; i++) {
    var id = kpiIds[i];
    var ind = null;
    for (var j = 0; j < PRIORITY_INDICATORS.length; j++) {
      if (PRIORITY_INDICATORS[j].id === id) { ind = PRIORITY_INDICATORS[j]; break; }
    }
    if (!ind) continue;
    var s1 = isAll ? ddGetAllS1(id) : getDeptValue(id, dept, 0);
    var s2 = isAll ? ddGetAllS2(id) : getDeptValue(id, dept, 1);
    var pct = pctChange(s1, s2);
    var tc = trendClass(pct);
    var barWidth = s1 > 0 ? Math.min((s2 / s1) * 100, 100) : (s2 > 0 ? 100 : 0);

    var card = document.createElement('div');
    card.className = 'dd-kpi-card';
    card.innerHTML =
      '<div class="dd-kpi-icon" style="color:' + color + '"><i class="' + ind.icon + '"></i></div>' +
      '<div class="dd-kpi-value">' + fmtNum(s2) + '</div>' +
      '<div class="dd-kpi-label">' + ind.label + '</div>' +
      '<div class="dd-kpi-trend ' + tc + '">' +
        '<i class="fa-solid ' + (tc === 'up' ? 'fa-arrow-up' : tc === 'down' ? 'fa-arrow-down' : 'fa-minus') + '"></i> ' +
        fmtPct(pct) +
      '</div>' +
      '<div class="dd-kpi-bar" style="width:' + barWidth + '%;background:' + color + '"></div>';
    grid.appendChild(card);
  }
}

/**
 * Renders the SISTEMA DEBI donut chart dashboard with consultation breakdown.
 */
var _ddDebiChartInstance = null;
function renderDDDebi(dept) {
  var isAll = (dept === 'ALL');
  var debiIds = ['consulta_vehiculo', 'consulta_arma', 'consulta_persona'];
  var debiLabels = ['Consulta de Vehículo', 'Consulta de Arma', 'Consulta de Persona'];
  var debiIcons = ['fa-solid fa-car', 'fa-solid fa-gun', 'fa-solid fa-user-check'];
  var debiColors = ['#a669c2', '#fd625e', '#118dff'];
  var debiBgColors = ['rgba(166,105,194,0.15)', 'rgba(253,98,94,0.15)', 'rgba(17,141,255,0.15)'];
  var s2Values = [], s1Values = [];

  for (var i = 0; i < debiIds.length; i++) {
    var s1 = isAll ? ddGetAllS1(debiIds[i]) : getDeptValue(debiIds[i], dept, 0);
    var s2 = isAll ? ddGetAllS2(debiIds[i]) : getDeptValue(debiIds[i], dept, 1);
    s1Values.push(s1);
    s2Values.push(s2);
  }

  var total = s2Values[0] + s2Values[1] + s2Values[2];

  // Update center total
  var centerEl = document.getElementById('dd-debi-center-total');
  if (centerEl) {
    centerEl.innerHTML = '<div class="dd-debi-total-value">' + fmtNum(total) + '</div><div class="dd-debi-total-label">Total Consultas</div>';
  }

  // Render donut chart
  var canvas = document.getElementById('dd-debi-chart');
  if (canvas) {
    if (_ddDebiChartInstance) { _ddDebiChartInstance.destroy(); _ddDebiChartInstance = null; }
    _ddDebiChartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: debiLabels,
        datasets: [{
          data: s2Values,
          backgroundColor: debiColors.map(function(c) { return c + 'cc'; }),
          borderColor: debiColors,
          borderWidth: 2,
          hoverOffset: 12,
          spacing: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        cutout: '65%',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(10,14,23,0.95)',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            titleColor: '#d4a017',
            bodyColor: '#e8e8e8',
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              label: function(ctx) {
                var pct = total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : '0.0';
                return ctx.label + ': ' + fmtNum(ctx.parsed) + ' (' + pct + '%)';
              }
            }
          }
        },
        animation: { animateRotate: true, animateScale: true, duration: 800 }
      }
    });
  }

  // Render detail cards
  var detailsEl = document.getElementById('dd-debi-details');
  if (detailsEl) {
    var html = '';
    for (var j = 0; j < debiIds.length; j++) {
      var pct = pctChange(s1Values[j], s2Values[j]);
      var tc = trendClass(pct);
      var arrow = tc === 'up' ? 'fa-arrow-up' : tc === 'down' ? 'fa-arrow-down' : 'fa-minus';
      html += '<div class="dd-debi-detail-card">' +
        '<div class="dd-debi-card-accent" style="background:linear-gradient(90deg,' + debiColors[j] + ',transparent)"></div>' +
        '<div class="dd-debi-card-icon" style="color:' + debiColors[j] + '"><i class="' + debiIcons[j] + '"></i></div>' +
        '<div class="dd-debi-card-value">' + fmtNum(s2Values[j]) + '</div>' +
        '<div class="dd-debi-card-label">' + debiLabels[j] + '</div>' +
        '<div class="dd-debi-card-change ' + tc + '"><i class="fa-solid ' + arrow + '"></i> ' + fmtPct(pct) + '</div>' +
        '<div class="dd-debi-card-s1">S1: ' + fmtNum(s1Values[j]) + '</div>' +
      '</div>';
    }
    detailsEl.innerHTML = html;
  }
}

/**
 * Renders the executive table with all 18 indicators for the department.
 */
function renderDDTable(dept) {
  var tbody = document.getElementById('dd-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  var isAll = (dept === 'ALL');

  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) {
    var ind = PRIORITY_INDICATORS[i];
    // Get S1/S2 values — aggregated for ALL, single dept otherwise
    var s1, s2;
    if (isAll) {
      s1 = ddGetAllS1(ind.id);
      s2 = ddGetAllS2(ind.id);
    } else {
      s1 = getDeptValue(ind.id, dept, 0);
      s2 = getDeptValue(ind.id, dept, 1);
    }
    var pct = pctChange(s1, s2);

    // Apply filter
    if (_ddFilter !== 'ALL') {
      if (_ddFilter === 'trend-up' && pct <= 0) continue;
      if (_ddFilter === 'trend-down' && pct >= 0) continue;
      if (_ddFilter === 'critical' && pct > -50) continue;
      if (_ddFilter !== 'trend-up' && _ddFilter !== 'trend-down' && _ddFilter !== 'critical' && ind.category !== _ddFilter) continue;
    }

    var diff = s2 - s1;
    var tc = trendClass(pct);

    // Status
    var statusClass, statusLabel;
    if (pct <= -50) { statusClass = 'dd-status-critical'; statusLabel = 'Crítico'; }
    else if (pct < 0) { statusClass = 'dd-status-warning'; statusLabel = 'Alerta'; }
    else if (pct > 0) { statusClass = 'dd-status-good'; statusLabel = 'Positivo'; }
    else { statusClass = 'dd-status-neutral'; statusLabel = 'Neutral'; }

    // Tendencia/Departamento column — different content based on mode
    var tendenciaCell;
    if (isAll) {
      // When ALL departments selected, show department names with per-dept values
      var deptBadges = '<div class="dd-dept-name-badge dept-all-badge">';
      for (var d = 0; d < DEPARTMENTS.length; d++) {
        var dpt = DEPARTMENTS[d];
        var dColor = DEPT_COLORS[dpt] || '#b0b0b0';
        var dS2 = getDeptValue(ind.id, dpt, 1);
        var dS1 = getDeptValue(ind.id, dpt, 0);
        var dPct = pctChange(dS1, dS2);
        var dTc = dPct > 0 ? 'up' : (dPct < 0 ? 'down' : 'neutral');
        var dBgColor = dTc === 'up' ? 'rgba(97,216,0,0.12)' : (dTc === 'down' ? 'rgba(253,98,94,0.12)' : 'rgba(255,255,255,0.06)');
        var dTxtColor = dTc === 'up' ? '#61d800' : (dTc === 'down' ? '#fd625e' : '#b0b0b0');
        deptBadges += '<span class="dept-tag" style="background:' + dBgColor + ';color:' + dTxtColor + ';border:1px solid ' + dColor + '33">' + dpt + ':' + fmtNum(dS2) + '</span>';
      }
      deptBadges += '</div>';
      tendenciaCell = deptBadges;
    } else {
      // Normal trend bar
      tendenciaCell = '<span style="display:inline-block;width:50px;height:8px;border-radius:4px;background:rgba(255,255,255,0.06);position:relative"><span style="position:absolute;left:0;top:0;height:100%;border-radius:4px;width:' + Math.min(Math.abs(pct), 100) + '%;background:' + (tc === 'up' ? '#61d800' : tc === 'down' ? '#fd625e' : '#b0b0b0') + '"></span></span>';
    }

    var tr = document.createElement('tr');
    tr.setAttribute('data-indicator-id', ind.id);
    tr.ondblclick = function() {
      var row = this;
      // Flash highlight effect before opening modal
      row.style.outline = '2px solid rgba(212,160,23,0.6)';
      row.style.outlineOffset = '-2px';
      row.style.boxShadow = '0 0 16px rgba(212,160,23,0.2)';
      setTimeout(function() {
        showIncidenceDetail(row.getAttribute('data-indicator-id'));
        row.style.outline = '';
        row.style.outlineOffset = '';
        row.style.boxShadow = '';
      }, 150);
    };
    tr.innerHTML =
      '<td style="font-weight:700;text-transform:uppercase;font-size:0.92rem"><i class="' + ind.icon + '" style="color:' + (CATEGORY_COLORS[ind.category] ? CATEGORY_COLORS[ind.category].css : '#b0b0b0') + ';margin-right:8px;font-size:0.82rem"></i>' + ind.label.toUpperCase() + '</td>' +
      '<td>' + fmtNum(s1) + '</td>' +
      '<td style="font-weight:700">' + fmtNum(s2) + '</td>' +
      '<td class="dd-trend-' + tc + '">' + (diff >= 0 ? '+' : '') + fmtNum(diff) + '</td>' +
      '<td class="dd-trend-' + tc + '">' + (pct > 0 ? '▲' : pct < 0 ? '▼' : '━') + ' ' + fmtPct(pct) + '</td>' +
      '<td>' + tendenciaCell + '</td>';
    tbody.appendChild(tr);
  }
}

/**
 * Renders the auto-analysis panel.
 */
function renderDDAnalysis(dept) {
  if (!DATA) return;
  var isAll = (dept === 'ALL');

  var upCount = 0, downCount = 0, neutralCount = 0;
  var bestInd = null, worstInd = null, bestPct = -Infinity, worstPct = Infinity;
  var alerts = [];
  var catS1 = {}, catS2 = {};

  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) {
    var ind = PRIORITY_INDICATORS[i];
    var s1 = isAll ? ddGetAllS1(ind.id) : getDeptValue(ind.id, dept, 0);
    var s2 = isAll ? ddGetAllS2(ind.id) : getDeptValue(ind.id, dept, 1);
    var pct = pctChange(s1, s2);
    if (pct > 0) upCount++;
    else if (pct < 0) downCount++;
    else neutralCount++;
    if (pct > bestPct) { bestPct = pct; bestInd = ind; }
    if (pct < worstPct) { worstPct = pct; worstInd = ind; }
    if (pct <= -50) alerts.push({ label: ind.label, pct: pct });
    if (!catS1[ind.category]) { catS1[ind.category] = 0; catS2[ind.category] = 0; }
    catS1[ind.category] += s1;
    catS2[ind.category] += s2;
  }

  // Executive summary
  var el = document.getElementById('dd-summary-text');
  if (el) {
    var totalS1 = 0, totalS2 = 0;
    for (var c in catS1) { totalS1 += catS1[c]; totalS2 += catS2[c]; }
    var totalPct = pctChange(totalS1, totalS2);
    var label = isAll ? 'Consolidado general' : 'Departamento ' + dept;
    el.textContent = label + ' registra ' + upCount + ' indicadores en alza, ' + downCount + ' en baja y ' + neutralCount + ' estables. Variación general: ' + fmtPct(totalPct) + '. ' + (alerts.length > 0 ? alerts.length + ' indicadores en nivel crítico requieren atención inmediata.' : 'Sin indicadores en nivel crítico.');
  }

  // Best / Worst
  el = document.getElementById('dd-best-indicator');
  if (el && bestInd) el.textContent = bestInd.label;
  el = document.getElementById('dd-best-detail');
  if (el && bestInd) el.textContent = fmtPct(bestPct) + ' de variación';
  el = document.getElementById('dd-worst-indicator');
  if (el && worstInd) el.textContent = worstInd.label;
  el = document.getElementById('dd-worst-detail');
  if (el && worstInd) el.textContent = fmtPct(worstPct) + ' de variación';

  // Alerts
  el = document.getElementById('dd-alerts-list');
  if (el) {
    if (alerts.length === 0) {
      el.innerHTML = '<span style="color:#61d800"><i class="fa-solid fa-check-circle"></i> Sin alertas críticas</span>';
    } else {
      var html = '';
      for (var a = 0; a < alerts.length; a++) {
        html += '<div class="dd-alert-item"><i class="fa-solid fa-triangle-exclamation"></i> ' + alerts[a].label + ' (' + fmtPct(alerts[a].pct) + ')</div>';
      }
      el.innerHTML = html;
    }
  }

  // Recommendations
  el = document.getElementById('dd-recommendations');
  if (el) {
    var recs = [];
    if (downCount > upCount) recs.push('Priorizar refuerzo operativo — mayoría de indicadores en declive.');
    if (worstInd) recs.push('Enfocarse en "' + worstInd.label + '" — mayor caída registrada.');
    if (alerts.length > 0) recs.push('Atender inmediatamente ' + alerts.length + ' indicadores críticos.');
    if (upCount > downCount) recs.push('Mantener estrategias actuales — tendencia mayoritariamente positiva.');
    if (recs.length === 0) recs.push('Rendimiento estable — mantener monitoreo continuo.');
    el.innerHTML = recs.map(function(r) { return '<div class="dd-rec-item">• ' + r + '</div>'; }).join('');
  }

  // Balance bar
  var total = upCount + downCount + neutralCount;
  var posW = total > 0 ? (upCount / total * 100) : 0;
  var neuW = total > 0 ? (neutralCount / total * 100) : 0;
  var negW = total > 0 ? (downCount / total * 100) : 0;
  el = document.getElementById('dd-balance-pos-count'); if (el) el.textContent = upCount + ' ↑ Positivos';
  el = document.getElementById('dd-balance-neg-count'); if (el) el.textContent = downCount + ' ↓ Negativos';
  el = document.getElementById('dd-balance-pos-fill'); if (el) el.style.width = posW + '%';
  el = document.getElementById('dd-balance-neu-fill'); if (el) el.style.width = neuW + '%';
  el = document.getElementById('dd-balance-neg-fill'); if (el) el.style.width = negW + '%';
  el = document.getElementById('dd-balance-result');
  if (el) {
    if (upCount > downCount) { el.textContent = 'BALANCE POSITIVO'; el.style.color = '#61d800'; }
    else if (downCount > upCount) { el.textContent = 'BALANCE NEGATIVO'; el.style.color = '#fd625e'; }
    else { el.textContent = 'BALANCE NEUTRAL'; el.style.color = '#b0b0b0'; }
  }

  // Threat & Efficiency
  el = document.getElementById('dd-threat-level');
  if (el) {
    var threat;
    if (downCount >= 10) { threat = '🔴 ALTA'; el.style.color = '#fd625e'; }
    else if (downCount >= 5) { threat = '🟡 MEDIA'; el.style.color = '#f59e0b'; }
    else { threat = '🟢 BAJA'; el.style.color = '#61d800'; }
    el.textContent = threat;
  }
  el = document.getElementById('dd-efficiency-level');
  if (el) {
    var totalS1b = 0, totalS2b = 0;
    for (var ii = 0; ii < PRIORITY_INDICATORS.length; ii++) {
      totalS1b += getDeptValue(PRIORITY_INDICATORS[ii].id, dept, 0);
      totalS2b += getDeptValue(PRIORITY_INDICATORS[ii].id, dept, 1);
    }
    var eff = totalS1b > 0 ? Math.min((totalS2b / totalS1b) * 100, 100) : 0;
    el.textContent = eff.toFixed(1) + '%';
    el.style.color = eff >= 80 ? '#61d800' : eff >= 50 ? '#f59e0b' : '#fd625e';
  }

  // Verdict
  el = document.getElementById('dd-verdict-content');
  if (el) {
    var verdict, vColor;
    if (downCount >= 10) { verdict = '⚠️ DESEMPEÑO CRÍTICO — Intervención urgente requerida'; vColor = '#fd625e'; }
    else if (downCount >= 6) { verdict = '🔶 DESEMPEÑO BAJO — Plan de mejora necesario'; vColor = '#f59e0b'; }
    else if (downCount >= 3) { verdict = '🔵 DESEMPEÑO MODERADO — Monitoreo continuo'; vColor = '#118dff'; }
    else if (upCount > downCount) { verdict = '🟢 DESEMPEÑO POSITIVO — Mantener estrategia'; vColor = '#61d800'; }
    else { verdict = '⚪ DESEMPEÑO ESTABLE — Seguimiento rutinario'; vColor = '#b0b0b0'; }
    el.textContent = verdict;
    el.style.color = vColor;
  }
}

/**
 * Renders all chart types for the overlay.
 */
function renderDDCharts(dept) {
  var color = dept === 'ALL' ? '#118dff' : (DEPT_COLORS[dept] || '#118dff');
  var isAll = (dept === 'ALL');
  var labels = [], s1Data = [], s2Data = [];
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) {
    var ind = PRIORITY_INDICATORS[i];
    labels.push(ind.label.length > 15 ? ind.label.substring(0, 12) + '...' : ind.label);
    s1Data.push(isAll ? ddGetAllS1(ind.id) : getDeptValue(ind.id, dept, 0));
    s2Data.push(isAll ? ddGetAllS2(ind.id) : getDeptValue(ind.id, dept, 1));
  }

  var chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#e8e8e8', font: { size: 11 } } }
    },
    scales: {
      x: { ticks: { color: '#b0b0b0', font: { size: 9 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
      y: { ticks: { color: '#b0b0b0', font: { size: 9 } }, grid: { color: 'rgba(255,255,255,0.04)' } }
    }
  };

  // Destroy previous
  for (var key in _ddChartInstances) {
    if (_ddChartInstances[key]) { _ddChartInstances[key].destroy(); delete _ddChartInstances[key]; }
  }

  // Bar chart
  var barCtx = document.getElementById('dd-chart-bar');
  if (barCtx) {
    _ddChartInstances['bar'] = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          { label: 'S1', data: s1Data, backgroundColor: 'rgba(17,141,255,0.6)', borderColor: '#118dff', borderWidth: 1 },
          { label: 'S2', data: s2Data, backgroundColor: 'rgba(212,160,23,0.6)', borderColor: '#d4a017', borderWidth: 1 }
        ]
      },
      options: chartOpts
    });
  }

  // Radar chart
  var radarCtx = document.getElementById('dd-chart-radar');
  if (radarCtx) {
    _ddChartInstances['radar'] = new Chart(radarCtx, {
      type: 'radar',
      data: {
        labels: labels,
        datasets: [
          { label: 'S1', data: s1Data, borderColor: '#118dff', backgroundColor: 'rgba(17,141,255,0.15)', pointBackgroundColor: '#118dff' },
          { label: 'S2', data: s2Data, borderColor: '#d4a017', backgroundColor: 'rgba(212,160,23,0.15)', pointBackgroundColor: '#d4a017' }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#e8e8e8' } } },
        scales: { r: { grid: { color: 'rgba(255,255,255,0.06)' }, ticks: { display: false }, pointLabels: { color: '#b0b0b0', font: { size: 8 } } } }
      }
    });
  }

  // Polar chart
  var polarCtx = document.getElementById('dd-chart-polar');
  if (polarCtx) {
    _ddChartInstances['polar'] = new Chart(polarCtx, {
      type: 'polarArea',
      data: {
        labels: labels,
        datasets: [{ data: s2Data, backgroundColor: labels.map(function(_, i) { return 'hsla(' + (i * 20) + ',70%,55%,0.5)'; }) }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { r: { grid: { color: 'rgba(255,255,255,0.06)' }, ticks: { display: false } } }
      }
    });
  }

  // Donut chart
  var donutCtx = document.getElementById('dd-chart-donut');
  if (donutCtx) {
    var catLabels = Object.keys(CATEGORY_COLORS);
    var catS2 = catLabels.map(function(cat) {
      var sum = 0;
      for (var i = 0; i < PRIORITY_INDICATORS.length; i++) {
        if (PRIORITY_INDICATORS[i].category === cat) sum += getDeptValue(PRIORITY_INDICATORS[i].id, dept, 1);
      }
      return sum;
    });
    _ddChartInstances['donut'] = new Chart(donutCtx, {
      type: 'doughnut',
      data: {
        labels: catLabels.map(function(c) { return CATEGORY_COLORS[c].label; }),
        datasets: [{ data: catS2, backgroundColor: catLabels.map(function(c) { return CATEGORY_COLORS[c].css; }), borderWidth: 0 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#e8e8e8' } } }
      }
    });
  }

  // Line chart
  var lineCtx = document.getElementById('dd-chart-line');
  if (lineCtx) {
    _ddChartInstances['line'] = new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          { label: 'S1', data: s1Data, borderColor: '#118dff', backgroundColor: 'rgba(17,141,255,0.1)', fill: true, tension: 0.3 },
          { label: 'S2', data: s2Data, borderColor: '#d4a017', backgroundColor: 'rgba(212,160,23,0.1)', fill: true, tension: 0.3 }
        ]
      },
      options: chartOpts
    });
  }

  // Horizontal bar (ranking)
  var hbarCtx = document.getElementById('dd-chart-hbar');
  if (hbarCtx) {
    var sorted = PRIORITY_INDICATORS.map(function(ind, i) {
      return { label: labels[i], s2: s2Data[i] };
    }).sort(function(a, b) { return b.s2 - a.s2; });
    _ddChartInstances['hbar'] = new Chart(hbarCtx, {
      type: 'bar',
      data: {
        labels: sorted.map(function(s) { return s.label; }),
        datasets: [{ label: 'S2', data: sorted.map(function(s) { return s.s2; }), backgroundColor: 'rgba(212,160,23,0.6)', borderColor: '#d4a017', borderWidth: 1 }]
      },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#b0b0b0' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { ticks: { color: '#b0b0b0', font: { size: 9 } }, grid: { display: false } }
        }
      }
    });
  }

  // Scatter chart
  var scatterCtx = document.getElementById('dd-chart-scatter');
  if (scatterCtx) {
    var scatterData = [];
    for (var si = 0; si < PRIORITY_INDICATORS.length; si++) {
      scatterData.push({ x: s1Data[si], y: s2Data[si] });
    }
    _ddChartInstances['scatter'] = new Chart(scatterCtx, {
      type: 'scatter',
      data: {
        datasets: [{ label: dept, data: scatterData, backgroundColor: color, pointRadius: 6 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#e8e8e8' } } },
        scales: {
          x: { title: { display: true, text: 'S1', color: '#b0b0b0' }, ticks: { color: '#b0b0b0' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { title: { display: true, text: 'S2', color: '#b0b0b0' }, ticks: { color: '#b0b0b0' }, grid: { color: 'rgba(255,255,255,0.04)' } }
        }
      }
    });
  }

  // Heatmap (rendered as HTML grid)
  var heatContainer = document.getElementById('dd-heatmap-container');
  if (heatContainer) {
    var maxVal = 0;
    for (var hi = 0; hi < PRIORITY_INDICATORS.length; hi++) {
      maxVal = Math.max(maxVal, s1Data[hi], s2Data[hi]);
    }
    var hhtml = '<div class="dd-heatmap-grid" style="grid-template-columns: 1fr 1fr">';
    for (var hj = 0; hj < PRIORITY_INDICATORS.length; hj++) {
      var intensity1 = maxVal > 0 ? s1Data[hj] / maxVal : 0;
      var intensity2 = maxVal > 0 ? s2Data[hj] / maxVal : 0;
      hhtml += '<div class="dd-heatmap-cell" style="background:rgba(17,141,255,' + (0.15 + intensity1 * 0.7) + ')">S1: ' + fmtNum(s1Data[hj]) + '</div>';
      hhtml += '<div class="dd-heatmap-cell" style="background:rgba(212,160,23,' + (0.15 + intensity2 * 0.7) + ')">S2: ' + fmtNum(s2Data[hj]) + '</div>';
    }
    hhtml += '</div>';
    heatContainer.innerHTML = hhtml;
  }
}

/**
 * Switches the active chart tab in the overlay.
 */
function ddSwitchChart(chartType) {
  var tabs = document.querySelectorAll('.dd-chart-tab');
  for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('active', tabs[i].getAttribute('data-chart') === chartType);
  var views = document.querySelectorAll('.dd-chart-view');
  for (var j = 0; j < views.length; j++) views[j].classList.toggle('active', views[j].id === 'dd-cv-' + chartType);
}

/**
 * Toggles the department dropdown menu open/closed.
 */
function toggleDeptDropdown() {
  var menu = document.getElementById('dd-dept-dropdown-menu');
  var btn = document.getElementById('dd-dept-dropdown-btn');
  if (!menu || !btn) return;
  var isOpen = menu.classList.contains('show');
  if (isOpen) {
    menu.classList.remove('show');
    btn.classList.remove('open');
  } else {
    // Populate menu items
    populateDeptDropdown();
    menu.classList.add('show');
    btn.classList.add('open');
  }
}

/**
 * Populates the department dropdown menu with all departments + TODOS option.
 */
function populateDeptDropdown() {
  var menu = document.getElementById('dd-dept-dropdown-menu');
  if (!menu) return;
  var currentDept = _ddCurrentDept || null;
  var html = '';
  // TODOS option
  html += '<div class="dd-dropdown-item dd-todos-item' + (currentDept === 'ALL' ? ' active' : '') + '" onclick="selectDeptFromDropdown(\'ALL\')">';
  html += '<i class="fa-solid fa-layer-group dd-item-icon" style="color:#118dff"></i>';
  html += '<span class="dd-item-label">TODOS LOS DEPARTAMENTOS</span>';
  html += '</div>';
  html += '<div class="dd-dropdown-separator"></div>';
  // Individual departments
  for (var i = 0; i < DEPARTMENTS.length; i++) {
    var dept = DEPARTMENTS[i];
    var color = DEPT_COLORS[dept] || '#b0b0b0';
    var isActive = currentDept === dept;
    html += '<div class="dd-dropdown-item' + (isActive ? ' active' : '') + '" onclick="selectDeptFromDropdown(\'' + dept + '\')">';
    html += '<span class="dd-item-dot" style="background:' + color + ';box-shadow:0 0 4px ' + color + '"></span>';
    html += '<span class="dd-item-label">Departamento ' + dept + '</span>';
    if (isActive) html += '<i class="fa-solid fa-check" style="color:#d4a017;font-size:0.7rem"></i>';
    html += '</div>';
  }
  menu.innerHTML = html;
}

/**
 * Selects a department from the dropdown and re-renders the dashboard.
 * @param {string} dept - Department code ('C-1', 'C-2', etc.) or 'ALL' for all departments
 */
function selectDeptFromDropdown(dept) {
  // Close dropdown
  var menu = document.getElementById('dd-dept-dropdown-menu');
  var btn = document.getElementById('dd-dept-dropdown-btn');
  if (menu) menu.classList.remove('show');
  if (btn) btn.classList.remove('open');

  _ddCurrentDept = dept;
  _ddFilter = 'ALL';

  // Update button display
  var color = dept === 'ALL' ? '#118dff' : (DEPT_COLORS[dept] || '#b0b0b0');
  var ddot = document.getElementById('dd-dept-dot');
  if (ddot) { ddot.style.background = color; ddot.style.boxShadow = '0 0 8px ' + color; }
  var dname = document.getElementById('dd-dept-name');
  if (dname) dname.textContent = dept === 'ALL' ? 'TODOS' : dept;
  var bcrumb = document.getElementById('dd-breadcrumb-dept');
  if (bcrumb) bcrumb.textContent = dept === 'ALL' ? 'TODOS' : dept;
  var hsub = document.getElementById('dd-header-subtitle');
  if (hsub) hsub.textContent = 'ENCARGADO ADJUNTO DE ANÁLISIS Y DOCUMENTACIÓN DELICTIVA, DISTRITO NACIONAL, P.N.';
  var hmon = document.getElementById('dd-header-monitor-label');
  if (hmon) hmon.textContent = 'GESTIÓN DE OPERATIVIDAD Z45';
  var hmonDept = document.getElementById('dd-header-monitor-dept');
  if (hmonDept) hmonDept.textContent = dept === 'ALL' ? 'CENTRO DE MONITOREO OPERATIVO — Todos los Departamentos' : 'CENTRO DE MONITOREO OPERATIVO — Departamento ' + dept;
  var fdept = document.getElementById('dd-footer-dept');
  if (fdept) fdept.textContent = dept === 'ALL' ? 'Todos los Departamentos' : 'Departamento ' + dept;

  // Update table header based on mode
  var thTendencia = document.querySelector('#dd-exec-table thead tr');
  if (thTendencia) {
    var ths = thTendencia.querySelectorAll('th');
    // The 6th th (index 5) is Tendencia — change it based on mode
    if (ths.length >= 6) {
      ths[5].textContent = dept === 'ALL' ? 'Departamento' : 'Tendencia';
    }
  }

  // Compute status for selected department(s)
  var upCount = 0, downCount = 0, neutralCount = 0, totalVar = 0;
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) {
    var ind = PRIORITY_INDICATORS[i];
    var s1, s2;
    if (dept === 'ALL') {
      s1 = ddGetAllS1(ind.id);
      s2 = ddGetAllS2(ind.id);
    } else {
      s1 = getDeptValue(ind.id, dept, 0);
      s2 = getDeptValue(ind.id, dept, 1);
    }
    var pct = pctChange(s1, s2);
    if (pct > 0) upCount++;
    else if (pct < 0) downCount++;
    else neutralCount++;
    totalVar += pct;
  }
  var avgVar = totalVar / PRIORITY_INDICATORS.length;

  var el;
  el = document.getElementById('dd-status-badge');
  if (el) {
    var level, bg;
    if (downCount >= 10) { level = 'CRÍTICO'; bg = 'rgba(253,98,94,0.15)'; el.style.color = '#fd625e'; el.style.borderColor = 'rgba(253,98,94,0.3)'; }
    else if (downCount >= 6) { level = 'ALERTA'; bg = 'rgba(245,158,11,0.15)'; el.style.color = '#f59e0b'; el.style.borderColor = 'rgba(245,158,11,0.3)'; }
    else if (downCount >= 3) { level = 'MODERADO'; bg = 'rgba(17,141,255,0.15)'; el.style.color = '#118dff'; el.style.borderColor = 'rgba(17,141,255,0.3)'; }
    else { level = 'ÓPTIMO'; bg = 'rgba(97,216,0,0.15)'; el.style.color = '#61d800'; el.style.borderColor = 'rgba(97,216,0,0.3)'; }
    el.textContent = 'NIVEL: ' + level;
    el.style.background = bg;
    el.style.border = '1px solid';
  }
  el = document.getElementById('dd-var-badge');
  if (el) {
    el.textContent = fmtPct(avgVar);
    el.style.color = avgVar >= 0 ? '#61d800' : '#fd625e';
  }

  // Re-render content
  renderDDKPIs(dept);
  renderDDDebi(dept);
  renderDDTable(dept);
  renderDDAnalysis(dept);
  setTimeout(function() { renderDDCharts(dept); }, 100);

  // Reset filter chips
  var chips = document.querySelectorAll('.dd-filter-chip');
  for (var c = 0; c < chips.length; c++) chips[c].classList.toggle('active', chips[c].getAttribute('data-filter') === 'ALL');
}

// Close dropdown when clicking outside
document.addEventListener('click', function(e) {
  var wrap = document.getElementById('dd-dept-dropdown-wrap');
  var menu = document.getElementById('dd-dept-dropdown-menu');
  var btn = document.getElementById('dd-dept-dropdown-btn');
  if (!wrap || !menu || !btn) return;
  if (!wrap.contains(e.target)) {
    menu.classList.remove('show');
    btn.classList.remove('open');
  }
});

/**
 * Applies a filter to the overlay table.
 */
function ddApplyFilter(filter, btnEl) {
  _ddFilter = filter;
  var chips = document.querySelectorAll('.dd-filter-chip');
  for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('active', chips[i].getAttribute('data-filter') === filter);
  if (btnEl) btnEl.classList.add('active');
  if (_ddCurrentDept) renderDDTable(_ddCurrentDept);
}

/**
 * Export stubs — basic functionality.
 */
function ddExportPDF() { showToast('Exportando PDF del departamento...', 'info'); window.print(); }
function ddExportExcel() { showToast('Función de exportación Excel en desarrollo', 'info'); }
function ddExportPPT() { showToast('Función de exportación PPT en desarrollo', 'info'); }
function ddPrint() { window.print(); }
function ddFullscreen() {
  var overlay = document.getElementById('dept-dashboard-overlay');
  if (overlay) {
    if (!document.fullscreenElement) {
      overlay.requestFullscreen().catch(function() { showToast('No se pudo activar pantalla completa', 'error'); });
    } else {
      document.exitFullscreen();
    }
  }
}

