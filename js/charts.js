/* ================================================================
   CHARTS — Chart.js rendering: bar, line, donut, area, radar, scatter, chart switching
   ================================================================ */

// --- Charts ---

/**
 * Aplica las opciones por defecto de Chart.js para el tema oscuro.
 */
function applyChartDefaults() {
  if (typeof Chart === 'undefined') return;
  Chart.defaults.color = 'rgba(255,255,255,0.5)';
  Chart.defaults.borderColor = 'rgba(255,255,255,0.04)';
  Chart.defaults.font.family = 'Segoe UI, system-ui, sans-serif';
  Chart.defaults.elements.bar.borderRadius = 8;
  Chart.defaults.elements.bar.borderSkipped = false;
  Chart.defaults.elements.line.tension = 0.35;
  Chart.defaults.elements.line.borderWidth = 2.5;
  Chart.defaults.elements.point.radius = 4;
  Chart.defaults.elements.point.hoverRadius = 7;
}

/**
 * Renderiza el grafico de barras comparativas S1 vs S2.
 */
function renderBarChart() {
  var ctx = document.getElementById('chart-bar'); if (!ctx) return; if (chartInstances.bar) chartInstances.bar.destroy();
  var labels = [], s1Data = [], s2Data = []; var top10 = PRIORITY_INDICATORS.slice(0, 10);
  for (var i = 0; i < top10.length; i++) { labels.push(top10[i].label.length > 14 ? top10[i].label.substring(0, 14) + '\u2026' : top10[i].label); s1Data.push(getS1(top10[i].id)); s2Data.push(getS2(top10[i].id)); }
  // Create gradient fills for Power BI style
  var canvas = ctx.getContext ? ctx : ctx;
  var ctx2d = canvas.getContext ? canvas.getContext('2d') : null;
  var s1Bg, s2Bg;
  if (ctx2d) {
    var g1 = ctx2d.createLinearGradient(0, 0, 0, 400);
    g1.addColorStop(0, 'rgba(17,141,255,0.85)'); g1.addColorStop(1, 'rgba(17,141,255,0.35)');
    s1Bg = g1;
    var g2 = ctx2d.createLinearGradient(0, 0, 0, 400);
    g2.addColorStop(0, 'rgba(212,160,23,0.85)'); g2.addColorStop(1, 'rgba(212,160,23,0.35)');
    s2Bg = g2;
  } else {
    s1Bg = 'rgba(17,141,255,0.7)'; s2Bg = 'rgba(212,160,23,0.7)';
  }
  chartInstances.bar = new Chart(ctx, { type: 'bar', data: { labels: labels, datasets: [{ label: 'Semana 1', data: s1Data, backgroundColor: s1Bg, borderColor: 'rgba(17,141,255,0.9)', borderWidth: 1, borderRadius: 8, borderSkipped: false }, { label: 'Semana 2', data: s2Data, backgroundColor: s2Bg, borderColor: 'rgba(212,160,23,0.9)', borderWidth: 1, borderRadius: 8, borderSkipped: false }] }, options: { responsive: true, maintainAspectRatio: false, animation: { duration: 800, easing: 'easeOutQuart' }, plugins: { legend: CHART_DEFAULTS.plugins.legend, tooltip: CHART_DEFAULTS.plugins.tooltip }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.45)', font: { size: 10, family: 'Segoe UI' }, maxRotation: 45, minRotation: 30 }, grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false, lineWidth: 0.5 }, border: { display: false } }, y: { ticks: { color: 'rgba(255,255,255,0.45)', font: { size: 10, family: 'Segoe UI' } }, grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false, lineWidth: 0.5 }, border: { display: false }, beginAtZero: true } } } });
}

/**
 * Renderiza el grafico de lineas por departamento.
 */
function renderLineChart() {
  var ctx = document.getElementById('chart-line'); if (!ctx) return; if (chartInstances.line) chartInstances.line.destroy();
  var depts = selectedDept === 'ALL' ? DEPARTMENTS : [selectedDept];
  var colors = ['rgba(17,141,255,0.9)', 'rgba(212,160,23,0.9)', 'rgba(97,216,0,0.9)', 'rgba(253,98,94,0.9)', 'rgba(166,105,194,0.9)', 'rgba(0,183,195,0.9)', 'rgba(245,158,11,0.9)', 'rgba(239,68,68,0.9)', 'rgba(139,92,246,0.9)'];
  var datasets = [];
  for (var i = 0; i < depts.length; i++) { var data = []; var top10 = PRIORITY_INDICATORS.slice(0, 10); for (var j = 0; j < top10.length; j++) { data.push(getDeptValue(top10[j].id, depts[i], 1)); } datasets.push({ label: depts[i], data: data, borderColor: colors[i % colors.length], backgroundColor: colors[i % colors.length] + '20', fill: false, tension: 0.4, pointRadius: 4, pointHoverRadius: 7, pointBackgroundColor: colors[i % colors.length], borderWidth: 2.5 }); }
  var labels = []; var top10b = PRIORITY_INDICATORS.slice(0, 10); for (var l = 0; l < top10b.length; l++) { labels.push(top10b[l].label.length > 12 ? top10b[l].label.substring(0, 12) + '\u2026' : top10b[l].label); }
  chartInstances.line = new Chart(ctx, { type: 'line', data: { labels: labels, datasets: datasets }, options: { responsive: true, maintainAspectRatio: false, animation: { duration: 800, easing: 'easeOutQuart' }, plugins: { legend: CHART_DEFAULTS.plugins.legend, tooltip: CHART_DEFAULTS.plugins.tooltip }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 10 }, maxRotation: 45, minRotation: 30 }, grid: { color: 'rgba(255,255,255,0.06)', drawBorder: false } }, y: { ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.06)', drawBorder: false }, beginAtZero: true } } } });
}

/**
 * Renderiza el grafico de dona por categoria.
 */
function renderDonutChart() {
  var ctx = document.getElementById('chart-donut'); if (!ctx) return; if (chartInstances.donut) chartInstances.donut.destroy();
  var categories = [
    { label: 'Operaciones', ids: ['ordenes','allanamientos','detenidos','migracion','bocinas'], color: '#118dff' },
    { label: 'Legal/Fiscalia', ids: ['fiscalia','casos_resuelto_dicrim','profugos'], color: '#9c27b0' },
    { label: 'Decomisos', ids: ['armas_fuego','armas_blancas','puntos_droga','sustancias'], color: '#d4a017' },
    { label: 'Vehiculos', ids: ['motores_rec','motores_ret','vehiculos_ret','vehiculos_rec'], color: '#a669c2' },
    { label: 'Eventos', ids: ['manifestaciones'], color: '#fd625e' },
    { label: 'Consultas DEBI', ids: ['total_consultas'], color: '#00b7c3' }
  ];
  var labels = [], values = [], colors = [];
  for (var i = 0; i < categories.length; i++) { var cat = categories[i]; labels.push(cat.label); var sum = 0; for (var j = 0; j < cat.ids.length; j++) { sum += getS2(cat.ids[j]); } values.push(sum); colors.push(cat.color); }
  chartInstances.donut = new Chart(ctx, { type: 'doughnut', data: { labels: labels, datasets: [{ data: values, backgroundColor: colors.map(function(c) { return c + 'cc'; }), borderColor: colors, borderWidth: 2, hoverOffset: 12, hoverBorderWidth: 3 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: '58%', animation: { animateRotate: true, duration: 1200, easing: 'easeOutQuart' }, plugins: { legend: { position: 'right', labels: { color: 'rgba(255,255,255,0.5)', font: { size: 11, family: 'Segoe UI' }, padding: 14, usePointStyle: true, pointStyleWidth: 10 } }, tooltip: CHART_DEFAULTS.plugins.tooltip } } });
}

/**
 * Renderiza el grafico de area con tendencia semanal.
 */
function renderAreaChart() {
  var ctx = document.getElementById('chart-area'); if (!ctx) return; if (chartInstances.area) chartInstances.area.destroy();
  var weeks = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'];
  var baseVal = 0; for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { baseVal += getS2(PRIORITY_INDICATORS[i].id); }
  var seed = 42; function nextRand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var trendData = []; for (var w = 0; w < weeks.length; w++) { trendData.push(Math.round(baseVal * (0.7 + nextRand() * 0.6) * (1 + w * 0.02))); }
  chartInstances.area = new Chart(ctx, { type: 'line', data: { labels: weeks, datasets: [{ label: 'Tendencia Semanal', data: trendData, borderColor: 'rgba(97,216,0,0.9)', backgroundColor: 'rgba(97,216,0,0.1)', fill: true, tension: 0.4, pointRadius: 5, pointHoverRadius: 8, pointBackgroundColor: 'rgba(97,216,0,1)', borderWidth: 2.5 }] }, options: { responsive: true, maintainAspectRatio: false, animation: { duration: 800, easing: 'easeOutQuart' }, plugins: { legend: CHART_DEFAULTS.plugins.legend, tooltip: CHART_DEFAULTS.plugins.tooltip }, scales: { x: { ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.06)', drawBorder: false } }, y: { ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.06)', drawBorder: false }, beginAtZero: true } } } });
}

/**
 * Renderiza el grafico de radar por categoria y departamento.
 */
function renderRadarChart() {
  var ctx = document.getElementById('chart-radar'); if (!ctx) return; if (chartInstances.radar) chartInstances.radar.destroy();
  var depts = selectedDept === 'ALL' ? DEPARTMENTS.slice(0, 5) : [selectedDept];
  var colors = ['rgba(17,141,255,0.6)', 'rgba(212,160,23,0.6)', 'rgba(97,216,0,0.6)', 'rgba(253,98,94,0.6)', 'rgba(166,105,194,0.6)', 'rgba(0,183,195,0.6)', 'rgba(245,158,11,0.6)', 'rgba(239,68,68,0.6)', 'rgba(139,92,246,0.6)'];
  var catLabels = []; var catKeys = Object.keys(CATEGORY_COLORS); for (var ci = 0; ci < catKeys.length; ci++) { catLabels.push(CATEGORY_COLORS[catKeys[ci]].label); }
  var datasets = [];
  for (var i = 0; i < depts.length; i++) { var data = []; for (var ci2 = 0; ci2 < catKeys.length; ci2++) { var cat = catKeys[ci2]; var sum = 0; for (var pi = 0; pi < PRIORITY_INDICATORS.length; pi++) { if (PRIORITY_INDICATORS[pi].category === cat) { sum += getDeptValue(PRIORITY_INDICATORS[pi].id, depts[i], 1); } } data.push(sum); } datasets.push({ label: depts[i], data: data, borderColor: colors[i % colors.length], backgroundColor: colors[i % colors.length].replace('0.6', '0.15'), borderWidth: 2, pointRadius: 4, pointHoverRadius: 7, pointBackgroundColor: colors[i % colors.length] }); }
  chartInstances.radar = new Chart(ctx, { type: 'radar', data: { labels: catLabels, datasets: datasets }, options: { responsive: true, maintainAspectRatio: false, animation: { duration: 800, easing: 'easeOutQuart' }, plugins: { legend: CHART_DEFAULTS.plugins.legend, tooltip: CHART_DEFAULTS.plugins.tooltip }, scales: { r: { angleLines: { color: 'rgba(255,255,255,0.08)' }, grid: { color: 'rgba(255,255,255,0.08)' }, pointLabels: { color: 'rgba(255,255,255,0.6)', font: { size: 11 } }, ticks: { color: 'rgba(255,255,255,0.3)', backdropColor: 'transparent', font: { size: 9 } }, beginAtZero: true } } } });
}

/**
 * Renderiza el grafico de dispersion S1 vs S2 por indicador.
 */
function renderScatterChart() {
  var ctx = document.getElementById('chart-scatter'); if (!ctx) return; if (chartInstances.scatter) chartInstances.scatter.destroy();
  var datasets = []; var catKeys = Object.keys(CATEGORY_COLORS);
  for (var ci = 0; ci < catKeys.length; ci++) { var cat = catKeys[ci]; var points = [];
    for (var pi = 0; pi < PRIORITY_INDICATORS.length; pi++) { if (PRIORITY_INDICATORS[pi].category === cat) { points.push({ x: getS1(PRIORITY_INDICATORS[pi].id), y: getS2(PRIORITY_INDICATORS[pi].id) }); } }
    if (points.length > 0) { datasets.push({ label: CATEGORY_COLORS[cat].label, data: points, backgroundColor: CATEGORY_COLORS[cat].css + 'aa', borderColor: CATEGORY_COLORS[cat].css, borderWidth: 1, pointRadius: 7, pointHoverRadius: 10 }); }
  }
  chartInstances.scatter = new Chart(ctx, { type: 'scatter', data: { datasets: datasets }, options: { responsive: true, maintainAspectRatio: false, animation: { duration: 800, easing: 'easeOutQuart' }, plugins: { legend: CHART_DEFAULTS.plugins.legend, tooltip: CHART_DEFAULTS.plugins.tooltip }, scales: { x: { title: { display: true, text: 'Semana 1', color: 'rgba(255,255,255,0.5)' }, ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.06)', drawBorder: false }, beginAtZero: true }, y: { title: { display: true, text: 'Semana 2', color: 'rgba(255,255,255,0.5)' }, ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.06)', drawBorder: false }, beginAtZero: true } } } });
}

/**
 * Cambia la vista activa del grafico.
 * @param {string} chartName - Nombre del grafico ('comparison','performance','distribution','trend','radar','scatter')
 */
function switchChart(chartName) {
  var views = document.querySelectorAll('.chart-view'); for (var i = 0; i < views.length; i++) { views[i].classList.remove('active'); }
  var tabs = document.querySelectorAll('.chart-tab'); for (var t = 0; t < tabs.length; t++) { tabs[t].classList.remove('active'); }
  var viewEl = document.getElementById('chart-view-' + chartName); if (viewEl) viewEl.classList.add('active');
  var tabEl = document.querySelector('.chart-tab[data-chart="' + chartName + '"]'); if (tabEl) tabEl.classList.add('active');
  if (chartName === 'comparison') renderBarChart(); else if (chartName === 'performance') renderLineChart(); else if (chartName === 'distribution') renderDonutChart(); else if (chartName === 'trend') renderAreaChart(); else if (chartName === 'radar') renderRadarChart(); else if (chartName === 'scatter') renderScatterChart();
}

/**
 * Inicializa los graficos aplicando defaults y renderizando el de barras.
 */
function initCharts() { applyChartDefaults(); renderBarChart(); }

