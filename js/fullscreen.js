/* ================================================================
   FULLSCREEN & EXPAND — Double-click fullscreen, indicator/badge/chart/ranking/heatmap/table views
   ================================================================ */

// NOTE: openIndicatorModal removed — replaced by openIndicatorFullscreen (double-click pattern).

/**
 * Abre una vista de pantalla completa generica clonando un elemento.
 * Detecta y re-renderiza graficos Chart.js si estan presentes.
 * @param {Element} contentEl - Elemento DOM a mostrar en pantalla completa
 */
function openFullscreen(contentEl) {
  if (!contentEl) return;
  var modal = document.getElementById('fullscreen-modal'); var content = document.getElementById('fullscreen-content'); var title = document.getElementById('fullscreen-modal-title');
  if (!modal || !content) return;
  content.innerHTML = ''; content.classList.add('fullscreen-scaled');
  var clone = contentEl.cloneNode(true); clone.style.width = '100%'; clone.style.maxHeight = '80vh'; clone.style.overflow = 'auto';
  content.appendChild(clone);
  var h3 = contentEl.querySelector('h3'); if (title) title.innerHTML = '<i class="fa-solid fa-expand"></i> ' + (h3 ? h3.textContent : 'Vista Completa');
  modal.style.display = 'flex'; modal.classList.add('active'); document.body.classList.add('fullscreen-active');
  if (typeof gsap !== 'undefined') { gsap.fromTo(modal.querySelector('.modal-content'), { opacity: 0, scale: 0.85, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'back.out(1.5)' }); }
  var canvas = clone.querySelector('canvas');
  if (canvas) { setTimeout(function() { var canvasId = canvas.id; if (canvasId === 'chart-bar') renderBarChart(); else if (canvasId === 'chart-line') renderLineChart(); else if (canvasId === 'chart-donut') renderDonutChart(); else if (canvasId === 'chart-area') renderAreaChart(); else if (canvasId === 'chart-radar') renderRadarChart(); else if (canvasId === 'chart-scatter') renderScatterChart(); }, 200); }
}

/**
 * Cierra el modal de pantalla completa con animacion GSAP.
 */
function closeFullscreen() {
  var modal = document.getElementById('fullscreen-modal');
  if (modal) {
    if (typeof gsap !== 'undefined') {
      gsap.to(modal.querySelector('.modal-content'), { opacity: 0, scale: 0.9, duration: 0.25, ease: 'power2.in', onComplete: function() { modal.style.display = 'none'; modal.classList.remove('active'); document.body.classList.remove('fullscreen-active'); var content = document.getElementById('fullscreen-content'); if (content) content.classList.remove('fullscreen-scaled'); initCharts(); } });
    } else { modal.style.display = 'none'; modal.classList.remove('active'); document.body.classList.remove('fullscreen-active'); var content2 = document.getElementById('fullscreen-content'); if (content2) content2.classList.remove('fullscreen-scaled'); initCharts(); }
  }
}

// ═══════════════════════════════════════════════════════════
// ║  SECTION 8: FULLSCREEN & MODALS                          ║
// ═══════════════════════════════════════════════════════════

// --- Browser Fullscreen ---
/**
 * Alterna el modo de pantalla completa del navegador.
 */
function toggleFullscreen() {
  if (!document.fullscreenElement) { document.documentElement.requestFullscreen().catch(function() {}); }
  else { document.exitFullscreen().catch(function() {}); }
}


/**
 * Inicializa el evento de doble clic para abrir vistas de pantalla completa.
 * Usa el evento nativo dblclick para mayor robustez.
 */
function initDoubleClickFullscreen() {
  document.addEventListener('dblclick', function(e) {
    // Don't interfere with inputs, buttons, textareas, or links
    if (e.target.closest('input, textarea, select, button, a, .btn, .side-panel-btn, .dept-sidebar-btn, .modal-close-premium, .notif-close, .chart-tab, .report-opt-btn, .report-checkbox-item, .refresh-btn')) return;

    var expandable = e.target.closest(
      '.priority-card, .kpi-metric-card, .exec-stat-badge, .chart-container, .glass-card, ' +
      '.ranking-card, #ranking-section, .heatmap-wrapper, #heatmap-section, ' +
      '.table-wrapper, #executive-report, .weekly-snapshot, #snapshot-grid, .snapshot-card, ' +
      '.section-body, .pbi-row, .chart-card'
    );
    if (!expandable) return;

    e.preventDefault();

    // Determine what type of element was double-clicked and open appropriate fullscreen
    var priorityCard = expandable.closest('.priority-card');
    var kpiMetricCard = expandable.closest('.kpi-metric-card');
    var execBadge = expandable.closest('.exec-stat-badge');
    var chartContainer = expandable.closest('.chart-container');
    var chartCard = expandable.closest('.chart-card');
    var glassCard = expandable.closest('.glass-card');
    var rankingCard = expandable.closest('.ranking-card, #ranking-section');
    var heatmapWrap = expandable.closest('.heatmap-wrapper, #heatmap-section');
    var tableWrap = expandable.closest('.table-wrapper, #executive-report');
    var weeklySnap = expandable.closest('.weekly-snapshot, #snapshot-grid');
    var sectionBody = expandable.closest('.section-body');
    var pbiRow = expandable.closest('.pbi-row');
    var snapshotCard = expandable.closest('.snapshot-card');

    if (priorityCard) {
      var indId = priorityCard.getAttribute('data-indicator-id');
      if (indId) openIndicatorFullscreen(indId);
    } else if (kpiMetricCard) {
      var metricIdx = kpiMetricCard.getAttribute('data-metric-index');
      openKPIMetricFullscreen(metricIdx);
    } else if (execBadge) {
      var badgeIdx = execBadge.getAttribute('data-badge-index');
      openExecBadgeFullscreen(badgeIdx);
    } else if (chartContainer || chartCard) {
      var activeTab = document.querySelector('.chart-tab.active');
      var chartType = activeTab ? activeTab.getAttribute('data-chart') : 'bar';
      openChartFullscreen(chartType);
    } else if (rankingCard) {
      openRankingFullscreen();
    } else if (heatmapWrap) {
      openHeatmapFullscreen();
    } else if (tableWrap) {
      openTableFullscreen();
    } else if (weeklySnap || snapshotCard) {
      openWeeklyFullscreen();
    } else if (glassCard) {
      openGenericFullscreen(glassCard);
    } else if (sectionBody) {
      openGenericFullscreen(sectionBody);
    } else if (pbiRow) {
      openGenericFullscreen(pbiRow);
    }
  });

  // Add expand icon overlay on hover for all expandable elements
  addExpandOverlays();
}

/**
 * Agrega iconos de sugerencia de expansion a elementos expandibles.
 */
function addExpandOverlays() {
  var expandableSelectors = '.priority-card, .kpi-metric-card, .kpi-summary-card, .exec-stat-badge, .chart-container, .chart-card, .glass-card, .ranking-card, #ranking-section, .heatmap-wrapper, #heatmap-section, .table-wrapper, #executive-report, .weekly-snapshot, #snapshot-grid, .snapshot-card, .pbi-row';
  var elements = document.querySelectorAll(expandableSelectors);
  for (var i = 0; i < elements.length; i++) {
    (function(el) {
      if (el.querySelector('.dblclick-expand-hint')) return;
      var hint = document.createElement('div');
      hint.className = 'dblclick-expand-hint';
      hint.innerHTML = '<i class="fa-solid fa-expand"></i>';
      hint.title = 'Doble clic para expandir';
      el.style.position = el.style.position || 'relative';
      el.style.cursor = 'pointer';
      el.appendChild(hint);
    })(elements[i]);
  }
}

/**
 * Funcion auxiliar para abrir el modal de pantalla completa con patron comun.
 * @param {{bodyHTML: string, bodyNode: Element, titleHTML: string, breadcrumb: string, onShow: Function}} config - Configuracion de la vista
 */
function openFullscreenView(config) {
  var modal = document.getElementById('fullscreen-modal');
  var content = document.getElementById('fullscreen-content');
  var titleEl = document.getElementById('fullscreen-modal-title');
  if (!modal || !content) return;
  content.innerHTML = '';
  content.classList.add('fullscreen-scaled');
  if (config.bodyHTML) {
    content.innerHTML = config.bodyHTML;
  } else if (config.bodyNode) {
    content.appendChild(config.bodyNode);
  }
  if (titleEl) titleEl.innerHTML = config.titleHTML || '';
  var breadcrumbEl = document.getElementById('fullscreen-breadcrumb-indicator');
  if (breadcrumbEl) breadcrumbEl.textContent = config.breadcrumb || '';
  var tsEl = document.getElementById('fullscreen-timestamp');
  if (tsEl) tsEl.textContent = new Date().toLocaleString('es-DO');
  modal.style.display = 'flex';
  modal.classList.add('active');
  document.body.classList.add('fullscreen-active');
  if (typeof gsap !== 'undefined') {
    var modalContent = modal.querySelector('.modal-content');
    if (modalContent) {
      gsap.fromTo(modalContent, { opacity: 0, scale: 0.85, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.75)' });
    }
  }
  if (config.onShow) config.onShow();
}

/**
 * Abre la vista de pantalla completa para un indicador especifico.
 * Muestra KPIs, tabla de desglose por departamento y graficos.
 * @param {string} indId - ID del indicador
 */
function openIndicatorFullscreen(indId) {
  var indInfo = null;
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { if (PRIORITY_INDICATORS[i].id === indId) { indInfo = PRIORITY_INDICATORS[i]; break; } }
  if (!indInfo || !DATA) return;
  var s1 = getS1(indId); var s2 = getS2(indId); var pct = pctChange(s1, s2); var tc = trendClass(pct);
  var catColor = CATEGORY_COLORS[indInfo.category] ? CATEGORY_COLORS[indInfo.category].css : '#d4a017';
  var catLabel = CATEGORY_COLORS[indInfo.category] ? CATEGORY_COLORS[indInfo.category].label : indInfo.category;

  // Build comprehensive HTML
  var html = '<div style="padding:24px;overflow:auto;max-height:calc(95vh - 120px)">';

  // Header section
  html += '<div style="display:flex;align-items:center;gap:20px;margin-bottom:28px;padding:20px;background:rgba(255,255,255,0.03);border-radius:16px;border:1px solid rgba(255,255,255,0.08)">';
  html += '<div style="width:70px;height:70px;border-radius:16px;display:flex;align-items:center;justify-content:center;background:' + catColor + '18;border:2px solid ' + catColor + '44"><i class="' + indInfo.icon + '" style="font-size:2rem;color:' + catColor + '"></i></div>';
  html += '<div style="flex:1"><h2 style="font-size:1.8rem;font-weight:800;color:' + catColor + ';margin:0">' + indInfo.label + '</h2>';
  html += '<div style="display:flex;align-items:center;gap:10px;margin-top:6px"><span style="padding:3px 10px;border-radius:12px;font-size:0.7rem;font-weight:700;background:' + catColor + '22;color:' + catColor + ';border:1px solid ' + catColor + '44">' + catLabel + '</span>';
  html += '<span style="font-size:0.75rem;color:rgba(255,255,255,0.4)">' + (selectedDept === 'ALL' ? 'Todos los Departamentos' : 'Departamento ' + selectedDept) + '</span></div></div></div>';

  // KPI big numbers row
  html += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:16px;margin-bottom:28px">';
  html += '<div style="text-align:center;padding:20px;border-radius:14px;background:rgba(17,141,255,0.06);border:1px solid rgba(17,141,255,0.15)"><div style="font-size:0.75rem;color:rgba(255,255,255,0.4);margin-bottom:8px;text-transform:uppercase;letter-spacing:1px">Semana 1</div><div style="font-size:3rem;font-weight:900;color:#118dff;line-height:1">' + fmtNum(s1) + '</div></div>';
  html += '<div style="text-align:center;padding:20px;border-radius:14px;background:rgba(212,160,23,0.06);border:1px solid rgba(212,160,23,0.15)"><div style="font-size:0.75rem;color:rgba(255,255,255,0.4);margin-bottom:8px;text-transform:uppercase;letter-spacing:1px">Semana 2</div><div style="font-size:3rem;font-weight:900;color:' + catColor + ';line-height:1">' + fmtNum(s2) + '</div></div>';
  html += '<div style="text-align:center;padding:20px;border-radius:14px;background:rgba(' + (tc === 'up' ? '97,216,0' : tc === 'down' ? '253,98,94' : '255,255,255') + ',0.06);border:1px solid rgba(' + (tc === 'up' ? '97,216,0' : tc === 'down' ? '253,98,94' : '255,255,255') + ',0.15)"><div style="font-size:0.75rem;color:rgba(255,255,255,0.4);margin-bottom:8px;text-transform:uppercase;letter-spacing:1px">Cambio</div><div style="font-size:2.5rem;font-weight:900;color:' + (tc === 'up' ? '#61d800' : tc === 'down' ? '#fd625e' : '#b0b0b0') + ';line-height:1">' + (s2 - s1 >= 0 ? '+' : '') + fmtNum(s2 - s1) + '</div></div>';
  html += '<div style="text-align:center;padding:20px;border-radius:14px;background:rgba(' + (tc === 'up' ? '97,216,0' : tc === 'down' ? '253,98,94' : '255,255,255') + ',0.06);border:1px solid rgba(' + (tc === 'up' ? '97,216,0' : tc === 'down' ? '253,98,94' : '255,255,255') + ',0.15)"><div style="font-size:0.75rem;color:rgba(255,255,255,0.4);margin-bottom:8px;text-transform:uppercase;letter-spacing:1px">Variacion %</div><div style="font-size:2.5rem;font-weight:900;color:' + (tc === 'up' ? '#61d800' : tc === 'down' ? '#fd625e' : '#b0b0b0') + ';line-height:1">' + trendArrow(pct) + ' ' + formatChange(pct) + '</div></div>';
  html += '</div>';

  // Department breakdown table
  html += '<div style="margin-bottom:28px"><h3 style="font-size:1.1rem;font-weight:700;color:' + catColor + ';margin-bottom:12px;display:flex;align-items:center;gap:8px"><i class="fa-solid fa-building-shield"></i> Desglose por Departamento</h3>';
  html += '<table class="exec-table" style="width:100%;font-size:0.95rem"><thead><tr><th>Depto.</th><th>S1</th><th>S2</th><th>Diferencia</th><th>Variacion %</th><th>Rendimiento</th></tr></thead><tbody>';
  var rankedDepts = [];
  for (var d = 0; d < DEPARTMENTS.length; d++) {
    var ds1 = getDeptValue(indId, DEPARTMENTS[d], 0); var ds2 = getDeptValue(indId, DEPARTMENTS[d], 1);
    rankedDepts.push({ dept: DEPARTMENTS[d], s1: ds1, s2: ds2, diff: ds2 - ds1, pct: pctChange(ds1, ds2) });
  }
  rankedDepts.sort(function(a, b) { return b.s2 - a.s2; });
  for (var r = 0; r < rankedDepts.length; r++) {
    var rd = rankedDepts[r]; var rtc = trendClass(rd.pct); var maxV = Math.max.apply(null, rankedDepts.map(function(x) { return x.s2; }));
    var barW = maxV > 0 ? (rd.s2 / maxV) * 100 : 0;
    var barColor = rtc === 'up' ? '#61d800' : rtc === 'down' ? '#fd625e' : '#b0b0b0';
    var rankBadge = r === 0 ? '<span style="color:#d4a017;font-weight:700">\uD83E\uDD47</span>' : r === 1 ? '<span style="color:#b0b0b0;font-weight:700">\uD83E\uDD48</span>' : r === 2 ? '<span style="color:#cd7f32;font-weight:700">\uD83E\uDD49</span>' : '';
    html += '<tr><td>' + rankBadge + ' <strong style="color:' + (DEPT_COLORS[rd.dept] || '#e8e8e8') + '">' + rd.dept + '</strong></td><td>' + fmtNum(rd.s1) + '</td><td><strong>' + fmtNum(rd.s2) + '</strong></td><td class="' + rtc + '">' + (rd.diff >= 0 ? '+' : '') + fmtNum(rd.diff) + '</td><td class="' + rtc + '">' + trendArrow(rd.pct) + ' ' + formatChange(rd.pct) + '</td><td style="min-width:120px"><div style="height:8px;border-radius:4px;background:rgba(255,255,255,0.06);overflow:hidden"><div style="height:100%;border-radius:4px;background:' + barColor + ';width:' + barW + '%;transition:width 0.8s ease"></div></div></td></tr>';
  }
  html += '</tbody></table></div>';

  // Chart area
  html += '<div style="margin-bottom:28px"><h3 style="font-size:1.1rem;font-weight:700;color:' + catColor + ';margin-bottom:12px;display:flex;align-items:center;gap:8px"><i class="fa-solid fa-chart-bar"></i> Comparativa Visual por Departamento</h3>';
  html += '<div style="padding:20px;background:rgba(255,255,255,0.03);border-radius:14px;border:1px solid rgba(255,255,255,0.08)"><div style="height:350px;position:relative"><canvas id="fullscreen-chart"></canvas></div></div></div>';

  // Trend line chart
  html += '<div style="margin-bottom:24px"><h3 style="font-size:1.1rem;font-weight:700;color:' + catColor + ';margin-bottom:12px;display:flex;align-items:center;gap:8px"><i class="fa-solid fa-chart-line"></i> Tendencia S1 vs S2</h3>';
  html += '<div style="padding:20px;background:rgba(255,255,255,0.03);border-radius:14px;border:1px solid rgba(255,255,255,0.08)"><div style="height:280px;position:relative"><canvas id="fullscreen-trend-chart"></canvas></div></div></div>';

  html += '</div>';

  openFullscreenView({
    titleHTML: '<i class="' + indInfo.icon + '" style="color:' + catColor + '"></i> ' + indInfo.label,
    bodyHTML: html,
    breadcrumb: indInfo.label,
    onShow: function() {
      // Extra blur animation unique to indicator fullscreen
      var modal = document.getElementById('fullscreen-modal');
      if (modal && typeof gsap !== 'undefined') {
        gsap.fromTo(modal, { backdropFilter: 'blur(0px)' }, { backdropFilter: 'blur(8px)', duration: 0.3 });
      }
      // Render charts
      setTimeout(function() {
        var fctx = document.getElementById('fullscreen-chart');
        if (fctx) {
          var fLabels = [], fS1 = [], fS2 = [];
          for (var fd = 0; fd < DEPARTMENTS.length; fd++) { fLabels.push(DEPARTMENTS[fd]); fS1.push(getDeptValue(indId, DEPARTMENTS[fd], 0)); fS2.push(getDeptValue(indId, DEPARTMENTS[fd], 1)); }
          new Chart(fctx, { type: 'bar', data: { labels: fLabels, datasets: [{ label: 'Semana 1', data: fS1, backgroundColor: 'rgba(17,141,255,0.7)', borderRadius: 6, borderSkipped: false }, { label: 'Semana 2', data: fS2, backgroundColor: catColor + 'b3', borderRadius: 6, borderSkipped: false }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)', font: { size: 12 } } }, tooltip: { backgroundColor: 'rgba(10,14,23,0.95)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#d4a017', bodyColor: '#b0b0b0' } }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' } }, y: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' }, beginAtZero: true } } } });
        }
        var tctx = document.getElementById('fullscreen-trend-chart');
        if (tctx) {
          var tLabels = [], tS1 = [], tS2 = [];
          for (var td = 0; td < DEPARTMENTS.length; td++) { tLabels.push(DEPARTMENTS[td]); tS1.push(getDeptValue(indId, DEPARTMENTS[td], 0)); tS2.push(getDeptValue(indId, DEPARTMENTS[td], 1)); }
          new Chart(tctx, { type: 'line', data: { labels: tLabels, datasets: [{ label: 'Semana 1', data: tS1, borderColor: '#118dff', backgroundColor: 'rgba(17,141,255,0.1)', fill: true, tension: 0.4, pointRadius: 5, pointBackgroundColor: '#118dff' }, { label: 'Semana 2', data: tS2, borderColor: catColor, backgroundColor: catColor + '1a', fill: true, tension: 0.4, pointRadius: 5, pointBackgroundColor: catColor }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)', font: { size: 12 } } }, tooltip: { backgroundColor: 'rgba(10,14,23,0.95)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#d4a017', bodyColor: '#b0b0b0' } }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' } }, y: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' }, beginAtZero: true } } } });
        }
      }, 300);
    }
  });
}

/**
 * Abre la vista de pantalla completa del panel de KPIs ejecutivo.
 */
function openKPISummaryFullscreen() {
  if (!DATA) return;

  var totalS1 = 0, totalS2 = 0;
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { var ind = PRIORITY_INDICATORS[i]; if (ind.id === 'total_consultas') continue; totalS1 += getS1(ind.id); totalS2 += getS2(ind.id); }
  var cumplimiento = totalS2 > 0 ? Math.min(((totalS2 / Math.max(totalS1, 1)) * 100), 100) : 0;

  var html = '<div style="padding:24px;overflow:auto;max-height:calc(95vh - 120px)">';
  html += '<div style="text-align:center;margin-bottom:32px"><h2 style="font-size:2rem;font-weight:900;color:#d4a017">Panel de KPIs Ejecutivo</h2><p style="color:rgba(255,255,255,0.4);margin-top:8px">Resumen de indicadores clave de rendimiento</p></div>';

  // Big KPI cards
  html += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-bottom:28px">';
  html += '<div style="text-align:center;padding:30px 20px;border-radius:16px;background:rgba(212,160,23,0.06);border:1px solid rgba(212,160,23,0.2)"><div style="font-size:1rem;color:rgba(255,255,255,0.5);margin-bottom:12px">Total Operaciones</div><div style="font-size:4rem;font-weight:900;color:#d4a017;line-height:1">' + fmtNum(totalS2) + '</div><div style="margin-top:10px;font-size:0.9rem;color:' + (totalS2 >= totalS1 ? '#61d800' : '#fd625e') + '">' + trendArrow(pctChange(totalS1, totalS2)) + ' ' + formatChange(pctChange(totalS1, totalS2)) + '</div></div>';
  html += '<div style="text-align:center;padding:30px 20px;border-radius:16px;background:rgba(17,141,255,0.06);border:1px solid rgba(17,141,255,0.2)"><div style="font-size:1rem;color:rgba(255,255,255,0.5);margin-bottom:12px">Indice de Cumplimiento</div><div style="font-size:4rem;font-weight:900;color:#118dff;line-height:1">' + cumplimiento.toFixed(1) + '%</div><div style="margin-top:10px"><div style="height:8px;border-radius:4px;background:rgba(255,255,255,0.06);overflow:hidden;max-width:200px;margin:0 auto"><div style="height:100%;border-radius:4px;background:linear-gradient(90deg,#118dff,#61d800);width:' + cumplimiento + '%"></div></div></div></div>';
  html += '<div style="text-align:center;padding:30px 20px;border-radius:16px;background:rgba(97,216,0,0.06);border:1px solid rgba(97,216,0,0.2)"><div style="font-size:1rem;color:rgba(255,255,255,0.5);margin-bottom:12px">Armas Incautadas</div><div style="font-size:4rem;font-weight:900;color:#61d800;line-height:1">' + fmtNum(getS2('armas_fuego') + getS2('armas_blancas')) + '</div><div style="margin-top:10px;font-size:0.9rem;color:' + (pctChange(getS1('armas_fuego') + getS1('armas_blancas'), getS2('armas_fuego') + getS2('armas_blancas')) >= 0 ? '#61d800' : '#fd625e') + '">' + trendArrow(pctChange(getS1('armas_fuego') + getS1('armas_blancas'), getS2('armas_fuego') + getS2('armas_blancas'))) + ' ' + formatChange(pctChange(getS1('armas_fuego') + getS1('armas_blancas'), getS2('armas_fuego') + getS2('armas_blancas'))) + '</div></div>';
  html += '</div>';

  // All indicators summary table
  html += '<h3 style="font-size:1.1rem;font-weight:700;color:#d4a017;margin-bottom:12px"><i class="fa-solid fa-list-check"></i> Todos los Indicadores</h3>';
  html += '<table class="exec-table" style="width:100%;font-size:0.9rem"><thead><tr><th>Indicador</th><th>Categoria</th><th>S1</th><th>S2</th><th>Cambio</th><th>%</th></tr></thead><tbody>';
  for (var j = 0; j < PRIORITY_INDICATORS.length; j++) {
    var pi = PRIORITY_INDICATORS[j]; var ps1 = getS1(pi.id); var ps2 = getS2(pi.id); var ppct = pctChange(ps1, ps2); var ptc = trendClass(ppct);
    var pcatColor = CATEGORY_COLORS[pi.category] ? CATEGORY_COLORS[pi.category].css : '#d4a017';
    html += '<tr><td><i class="' + pi.icon + '" style="color:' + pcatColor + ';margin-right:8px"></i>' + pi.label + '</td><td><span style="padding:2px 8px;border-radius:8px;font-size:0.7rem;background:' + pcatColor + '22;color:' + pcatColor + '">' + pi.category + '</span></td><td>' + fmtNum(ps1) + '</td><td><strong>' + fmtNum(ps2) + '</strong></td><td class="' + ptc + '">' + (ps2 - ps1 >= 0 ? '+' : '') + fmtNum(ps2 - ps1) + '</td><td class="' + ptc + '">' + trendArrow(ppct) + ' ' + formatChange(ppct) + '</td></tr>';
  }
  html += '</tbody></table>';

  // Doughnut chart
  html += '<div style="margin-top:28px"><h3 style="font-size:1.1rem;font-weight:700;color:#d4a017;margin-bottom:12px"><i class="fa-solid fa-chart-pie"></i> Distribucion por Categoria</h3>';
  html += '<div style="padding:20px;background:rgba(255,255,255,0.03);border-radius:14px;border:1px solid rgba(255,255,255,0.08);max-width:500px;margin:0 auto"><div style="height:300px;position:relative"><canvas id="fullscreen-kpi-chart"></canvas></div></div></div>';

  html += '</div>';

  openFullscreenView({
    titleHTML: '<i class="fa-solid fa-gauge-high"></i> Panel de KPIs',
    bodyHTML: html,
    breadcrumb: 'KPIs Ejecutivo',
    onShow: function() {
      setTimeout(function() {
        var kctx = document.getElementById('fullscreen-kpi-chart');
        if (kctx) {
          var catLabels = [], catValues = [], catColors = [];
          var cats = Object.keys(CATEGORY_COLORS);
          for (var ci = 0; ci < cats.length; ci++) {
            var catTotal = 0;
            for (var cj = 0; cj < PRIORITY_INDICATORS.length; cj++) { if (PRIORITY_INDICATORS[cj].category === cats[ci]) catTotal += getS2(PRIORITY_INDICATORS[cj].id); }
            if (catTotal > 0) { catLabels.push(CATEGORY_COLORS[cats[ci]].label); catValues.push(catTotal); catColors.push(CATEGORY_COLORS[cats[ci]].css); }
          }
          new Chart(kctx, { type: 'doughnut', data: { labels: catLabels, datasets: [{ data: catValues, backgroundColor: catColors.map(function(c) { return c + 'b3'; }), borderColor: catColors, borderWidth: 2 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: 'rgba(255,255,255,0.6)', padding: 12, font: { size: 11 } } }, tooltip: { backgroundColor: 'rgba(10,14,23,0.95)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#d4a017', bodyColor: '#b0b0b0' } } } });
        }
      }, 300);
    }
  });
}

/**
 * Abre la vista de pantalla completa para una insignia ejecutiva.
 * @param {number} badgeIdx - Indice de la insignia (0-5)
 */
function openExecBadgeFullscreen(badgeIdx) {
  if (!DATA || badgeIdx === undefined) return;
  var idx = parseInt(badgeIdx);
  var totalS1 = 0, totalS2 = 0;
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { var ind = PRIORITY_INDICATORS[i]; if (ind.id === 'total_consultas') continue; totalS1 += getS1(ind.id); totalS2 += getS2(ind.id); }
  var detenidosS2 = getS2('detenidos'); var armasS2 = getS2('armas_fuego') + getS2('armas_blancas');
  var allanamientosS2 = getS2('allanamientos'); var consultasS2 = getS2('total_consultas'); var dicrimS2 = getS2('casos_resuelto_dicrim');
  var stats = [
    { icon: 'fa-solid fa-bullseye', label: 'Total Operaciones', s1: totalS1, s2: totalS2, color: '#d4a017' },
    { icon: 'fa-solid fa-handcuffs', label: 'Detenidos', s1: getS1('detenidos'), s2: detenidosS2, color: '#118dff' },
    { icon: 'fa-solid fa-gun', label: 'Armas Ocupadas', s1: getS1('armas_fuego') + getS1('armas_blancas'), s2: armasS2, color: '#61d800' },
    { icon: 'fa-solid fa-door-open', label: 'Allanamientos', s1: getS1('allanamientos'), s2: allanamientosS2, color: '#fd625e' },
    { icon: 'fa-solid fa-desktop', label: 'Consultas DEBI', s1: getS1('total_consultas'), s2: consultasS2, color: '#00b7c3' },
    { icon: 'fa-solid fa-scale-balanced', label: 'Casos DICRIM', s1: getS1('casos_resuelto_dicrim'), s2: dicrimS2, color: '#a669c2' }
  ];
  if (idx < 0 || idx >= stats.length) return;
  var stat = stats[idx]; var pct = pctChange(stat.s1, stat.s2); var tc = trendClass(pct);

  var html = '<div style="padding:24px;overflow:auto;max-height:calc(95vh - 120px)">';
  html += '<div style="text-align:center;margin-bottom:32px;padding:30px;background:rgba(255,255,255,0.03);border-radius:16px;border:1px solid rgba(255,255,255,0.08)">';
  html += '<i class="' + stat.icon + '" style="font-size:3rem;color:' + stat.color + ';margin-bottom:12px"></i>';
  html += '<h2 style="font-size:2rem;font-weight:800;color:' + stat.color + '">' + stat.label + '</h2>';
  html += '<div style="display:flex;justify-content:center;gap:40px;margin-top:20px">';
  html += '<div><div style="font-size:0.8rem;color:rgba(255,255,255,0.4)">SEMANA 1</div><div style="font-size:3.5rem;font-weight:900;color:#118dff">' + fmtNum(stat.s1) + '</div></div>';
  html += '<div style="font-size:2.5rem;color:rgba(255,255,255,0.2);align-self:center">\u2192</div>';
  html += '<div><div style="font-size:0.8rem;color:rgba(255,255,255,0.4)">SEMANA 2</div><div style="font-size:3.5rem;font-weight:900;color:' + stat.color + '">' + fmtNum(stat.s2) + '</div></div>';
  html += '<div style="align-self:center"><div style="font-size:0.8rem;color:rgba(255,255,255,0.4)">CAMBIO</div><div style="font-size:2rem;font-weight:900;color:' + (tc === 'up' ? '#61d800' : tc === 'down' ? '#fd625e' : '#b0b0b0') + '">' + trendArrow(pct) + ' ' + formatChange(pct) + '</div></div>';
  html += '</div></div>';

  // Department breakdown
  html += '<h3 style="font-size:1.1rem;font-weight:700;color:' + stat.color + ';margin-bottom:12px"><i class="fa-solid fa-building-shield"></i> Por Departamento</h3>';
  html += '<div style="padding:20px;background:rgba(255,255,255,0.03);border-radius:14px;border:1px solid rgba(255,255,255,0.08)"><div style="height:350px;position:relative"><canvas id="fullscreen-chart"></canvas></div></div>';
  html += '</div>';

  openFullscreenView({
    titleHTML: '<i class="' + stat.icon + '" style="color:' + stat.color + '"></i> ' + stat.label,
    bodyHTML: html,
    breadcrumb: stat.label,
    onShow: function() {
      setTimeout(function() {
        var fctx = document.getElementById('fullscreen-chart');
        if (fctx) {
          // Determine which indicator IDs relate to this stat
          var relatedIds = [];
          if (idx === 0) { for (var ri = 0; ri < PRIORITY_INDICATORS.length; ri++) { if (PRIORITY_INDICATORS[ri].id !== 'total_consultas') relatedIds.push(PRIORITY_INDICATORS[ri].id); } }
          else if (idx === 1) relatedIds = ['detenidos'];
          else if (idx === 2) relatedIds = ['armas_fuego', 'armas_blancas'];
          else if (idx === 3) relatedIds = ['allanamientos'];
          else if (idx === 4) relatedIds = ['total_consultas'];
          else if (idx === 5) relatedIds = ['casos_resuelto_dicrim'];
          var fLabels = [], fS1 = [], fS2 = [];
          for (var fd = 0; fd < DEPARTMENTS.length; fd++) {
            fLabels.push(DEPARTMENTS[fd]); var ds1sum = 0, ds2sum = 0;
            for (var fi = 0; fi < relatedIds.length; fi++) { ds1sum += getDeptValue(relatedIds[fi], DEPARTMENTS[fd], 0); ds2sum += getDeptValue(relatedIds[fi], DEPARTMENTS[fd], 1); }
            fS1.push(ds1sum); fS2.push(ds2sum);
          }
          new Chart(fctx, { type: 'bar', data: { labels: fLabels, datasets: [{ label: 'S1', data: fS1, backgroundColor: 'rgba(17,141,255,0.7)', borderRadius: 6 }, { label: 'S2', data: fS2, backgroundColor: stat.color + 'b3', borderRadius: 6 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)' } }, tooltip: { backgroundColor: 'rgba(10,14,23,0.95)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#d4a017', bodyColor: '#b0b0b0' } }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' } }, y: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' }, beginAtZero: true } } } });
        }
      }, 300);
    }
  });
}

/**
 * Abre la vista de pantalla completa para un grafico.
 * @param {string} chartType - Tipo de grafico
 */
function openChartFullscreen(chartType) {
  var html = '<div style="padding:24px;overflow:auto;max-height:calc(95vh - 120px)">';
  html += '<div style="padding:24px;background:rgba(255,255,255,0.03);border-radius:16px;border:1px solid rgba(255,255,255,0.08)"><div style="height:calc(90vh - 200px);min-height:400px;position:relative"><canvas id="fullscreen-main-chart"></canvas></div></div>';
  html += '</div>';
  var chartNames = { bar: 'Barras Comparativas', line: 'Tendencia', donut: 'Distribucion', area: 'Area Acumulada', radar: 'Radar', scatter: 'Dispersion' };
  openFullscreenView({
    titleHTML: '<i class="fa-solid fa-chart-bar"></i> ' + (chartNames[chartType] || 'Grafico'),
    bodyHTML: html,
    breadcrumb: chartNames[chartType] || 'Grafico',
    onShow: function() { setTimeout(function() { renderFullscreenChart(chartType); }, 300); }
  });
}

/**
 * Renderiza un grafico de pantalla completa segun el tipo.
 * @param {string} chartType - Tipo de grafico a renderizar
 */
function renderFullscreenChart(chartType) {
  var ctx = document.getElementById('fullscreen-main-chart');
  if (!ctx || !DATA) return;
  if (chartInstances['fullscreen-main']) { chartInstances['fullscreen-main'].destroy(); delete chartInstances['fullscreen-main']; }
  var depts = selectedDept === 'ALL' ? DEPARTMENTS : [selectedDept];
  var labels = [], s1Data = [], s2Data = [];
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { var ind = PRIORITY_INDICATORS[i]; labels.push(ind.label.length > 15 ? ind.label.substring(0, 15) + '...' : ind.label); s1Data.push(getS1(ind.id)); s2Data.push(getS2(ind.id)); }
  var config;
  if (chartType === 'bar') {
    config = { type: 'bar', data: { labels: labels, datasets: [{ label: 'Semana 1', data: s1Data, backgroundColor: 'rgba(17,141,255,0.7)', borderRadius: 6 }, { label: 'Semana 2', data: s2Data, backgroundColor: 'rgba(212,160,23,0.7)', borderRadius: 6 }] }, options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)' } }, tooltip: { backgroundColor: 'rgba(10,14,23,0.95)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#d4a017', bodyColor: '#b0b0b0' } }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' } }, y: { ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.06)' } } } } };
  } else if (chartType === 'line' || chartType === 'area') {
    config = { type: 'line', data: { labels: labels, datasets: [{ label: 'Semana 1', data: s1Data, borderColor: '#118dff', backgroundColor: chartType === 'area' ? 'rgba(17,141,255,0.15)' : 'transparent', fill: chartType === 'area', tension: 0.4, pointRadius: 4, pointBackgroundColor: '#118dff' }, { label: 'Semana 2', data: s2Data, borderColor: '#d4a017', backgroundColor: chartType === 'area' ? 'rgba(212,160,23,0.15)' : 'transparent', fill: chartType === 'area', tension: 0.4, pointRadius: 4, pointBackgroundColor: '#d4a017' }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)' } }, tooltip: { backgroundColor: 'rgba(10,14,23,0.95)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#d4a017', bodyColor: '#b0b0b0' } }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.5)', maxRotation: 45 }, grid: { color: 'rgba(255,255,255,0.06)' } }, y: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' }, beginAtZero: true } } } };
  } else if (chartType === 'donut') {
    config = { type: 'doughnut', data: { labels: labels, datasets: [{ data: s2Data, backgroundColor: PRIORITY_INDICATORS.map(function(ind) { var c = CATEGORY_COLORS[ind.category]; return c ? c.css + 'b3' : 'rgba(212,160,23,0.7)'; }), borderColor: PRIORITY_INDICATORS.map(function(ind) { var c = CATEGORY_COLORS[ind.category]; return c ? c.css : '#d4a017'; }), borderWidth: 2 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: 'rgba(255,255,255,0.6)', padding: 8, font: { size: 10 } } }, tooltip: { backgroundColor: 'rgba(10,14,23,0.95)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#d4a017', bodyColor: '#b0b0b0' } } } };
  } else if (chartType === 'radar') {
    config = { type: 'radar', data: { labels: labels, datasets: [{ label: 'Semana 1', data: s1Data, borderColor: '#118dff', backgroundColor: 'rgba(17,141,255,0.1)', pointBackgroundColor: '#118dff' }, { label: 'Semana 2', data: s2Data, borderColor: '#d4a017', backgroundColor: 'rgba(212,160,23,0.1)', pointBackgroundColor: '#d4a017' }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)' } } }, scales: { r: { grid: { color: 'rgba(255,255,255,0.08)' }, ticks: { color: 'rgba(255,255,255,0.4)', backdropColor: 'transparent' }, pointLabels: { color: 'rgba(255,255,255,0.5)', font: { size: 9 } } } } } };
  } else if (chartType === 'scatter') {
    var scatterData = [];
    for (var si = 0; si < PRIORITY_INDICATORS.length; si++) { scatterData.push({ x: getS1(PRIORITY_INDICATORS[si].id), y: getS2(PRIORITY_INDICATORS[si].id) }); }
    config = { type: 'scatter', data: { datasets: [{ label: 'S1 vs S2', data: scatterData, backgroundColor: 'rgba(212,160,23,0.7)', pointRadius: 8, pointHoverRadius: 12 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)' } }, tooltip: { backgroundColor: 'rgba(10,14,23,0.95)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#d4a017', bodyColor: '#b0b0b0', callbacks: { label: function(ctx2) { return 'S1: ' + ctx2.parsed.x + ' | S2: ' + ctx2.parsed.y; } } } }, scales: { x: { title: { display: true, text: 'Semana 1', color: 'rgba(255,255,255,0.5)' }, ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' } }, y: { title: { display: true, text: 'Semana 2', color: 'rgba(255,255,255,0.5)' }, ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' }, beginAtZero: true } } } };
  }
  if (config) { chartInstances['fullscreen-main'] = new Chart(ctx, config); }
}

/**
 * Abre la vista de pantalla completa del ranking de departamentos.
 */
function openRankingFullscreen() {
  if (!DATA) return;
  var html = '<div style="padding:24px;overflow:auto;max-height:calc(95vh - 120px)">';
  html += '<h2 style="font-size:1.5rem;font-weight:800;color:#d4a017;margin-bottom:20px"><i class="fa-solid fa-ranking-star"></i> Ranking de Departamentos</h2>';
  // Use existing ranking data
  var ranked = [];
  for (var i = 0; i < DEPARTMENTS.length; i++) { ranked.push({ dept: DEPARTMENTS[i], score: getDeptScore(DEPARTMENTS[i]) }); }
  ranked.sort(function(a, b) { return b.score - a.score; });
  html += '<table class="exec-table" style="width:100%;font-size:1rem"><thead><tr><th>#</th><th>Departamento</th><th>Total S2</th><th>Rendimiento</th></tr></thead><tbody>';
  for (var r = 0; r < ranked.length; r++) {
    var maxScore = ranked[0].score || 1; var barW = (ranked[r].score / maxScore) * 100;
    var medal = r === 0 ? '\uD83E\uDD47' : r === 1 ? '\uD83E\uDD48' : r === 2 ? '\uD83E\uDD49' : (r + 1);
    html += '<tr><td style="font-size:1.3rem">' + medal + '</td><td><strong style="color:' + (DEPT_COLORS[ranked[r].dept] || '#e8e8e8') + '">' + ranked[r].dept + '</strong></td><td><strong>' + fmtNum(ranked[r].score) + '</strong></td><td style="min-width:180px"><div style="height:10px;border-radius:5px;background:rgba(255,255,255,0.06);overflow:hidden"><div style="height:100%;border-radius:5px;background:' + (DEPT_COLORS[ranked[r].dept] || '#d4a017') + ';width:' + barW + '%"></div></div></td></tr>';
  }
  html += '</tbody></table>';
  // Chart
  html += '<div style="margin-top:28px;padding:20px;background:rgba(255,255,255,0.03);border-radius:14px;border:1px solid rgba(255,255,255,0.08)"><div style="height:350px;position:relative"><canvas id="fullscreen-chart"></canvas></div></div>';
  html += '</div>';

  openFullscreenView({
    titleHTML: '<i class="fa-solid fa-ranking-star"></i> Ranking',
    bodyHTML: html,
    breadcrumb: 'Ranking',
    onShow: function() {
      setTimeout(function() {
        var fctx = document.getElementById('fullscreen-chart');
        if (fctx) {
          new Chart(fctx, { type: 'bar', data: { labels: ranked.map(function(r2) { return r2.dept; }), datasets: [{ label: 'Total S2', data: ranked.map(function(r2) { return r2.score; }), backgroundColor: ranked.map(function(r2) { return (DEPT_COLORS[r2.dept] || '#d4a017') + 'b3'; }), borderRadius: 6 }] }, options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false }, tooltip: { backgroundColor: 'rgba(10,14,23,0.95)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#d4a017', bodyColor: '#b0b0b0' } }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' }, beginAtZero: true }, y: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.06)' } } } } });
        }
      }, 300);
    }
  });
}

/**
 * Abre la vista de pantalla completa del mapa de calor.
 */
function openHeatmapFullscreen() {
  var heatClone = document.getElementById('heatmap-container');
  var html = '<div style="padding:24px;overflow:auto;max-height:calc(95vh - 120px)">';
  html += '<h2 style="font-size:1.5rem;font-weight:800;color:#d4a017;margin-bottom:20px"><i class="fa-solid fa-fire"></i> Mapa de Calor Completo</h2>';
  if (heatClone) { html += heatClone.innerHTML; }
  html += '</div>';
  openFullscreenView({
    titleHTML: '<i class="fa-solid fa-fire"></i> Mapa de Calor',
    bodyHTML: html,
    breadcrumb: 'Heatmap'
  });
}

/**
 * Abre la vista de pantalla completa de la tabla ejecutiva.
 */
function openTableFullscreen() {
  var tableClone = document.getElementById('exec-table-container');
  var html = '<div style="padding:24px;overflow:auto;max-height:calc(95vh - 120px)">';
  html += '<h2 style="font-size:1.5rem;font-weight:800;color:#d4a017;margin-bottom:20px"><i class="fa-solid fa-table"></i> Tabla Ejecutiva Completa</h2>';
  if (tableClone) { html += tableClone.innerHTML; }
  html += '</div>';
  openFullscreenView({
    titleHTML: '<i class="fa-solid fa-table"></i> Tabla Ejecutiva',
    bodyHTML: html,
    breadcrumb: 'Tabla'
  });
}

/**
 * Abre la vista de pantalla completa del resumen semanal.
 */
function openWeeklyFullscreen() {
  var snapClone = document.getElementById('weekly-snapshot-container');
  var html = '<div style="padding:24px;overflow:auto;max-height:calc(95vh - 120px)">';
  html += '<h2 style="font-size:1.5rem;font-weight:800;color:#d4a017;margin-bottom:20px"><i class="fa-solid fa-calendar-week"></i> Resumen Semanal</h2>';
  if (snapClone) { html += snapClone.innerHTML; }
  html += '</div>';
  openFullscreenView({
    titleHTML: '<i class="fa-solid fa-calendar-week"></i> Resumen Semanal',
    bodyHTML: html,
    breadcrumb: 'Semanal'
  });
}

/**
 * Abre una vista de pantalla completa generica para cualquier elemento.
 * @param {Element} element - Elemento DOM a mostrar en pantalla completa
 */
function openGenericFullscreen(element) {
  if (!element) return;
  var clone = element.cloneNode(true);
  clone.style.width = '100%'; clone.style.maxHeight = 'calc(95vh - 120px)'; clone.style.overflow = 'auto';
  // Remove expand hints from clone
  var hints = clone.querySelectorAll('.dblclick-expand-hint');
  for (var h = 0; h < hints.length; h++) hints[h].remove();
  var h3 = element.querySelector('h3, .section-title');
  openFullscreenView({
    titleHTML: '<i class="fa-solid fa-expand"></i> ' + (h3 ? h3.textContent.trim() : 'Vista Completa'),
    bodyNode: clone,
    breadcrumb: h3 ? h3.textContent.trim() : 'Detalle'
  });
}

/**
 * Abre la vista de pantalla completa de una tarjeta metrica KPI.
 * @param {number} metricIdx - Indice de la metrica
 */
function openKPIMetricFullscreen(metricIdx) {
  openKPISummaryFullscreen();
}

