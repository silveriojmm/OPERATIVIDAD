/* ================================================================
   COMPONENTS — UI components: particles, loading, clock, side panel, countdown, upload, ranking, heatmap, weekly snapshot, marquee
   ================================================================ */

var particleConfig = { count: 65, speed: 0.3, colors: ['rgba(212, 160, 23, 0.4)', 'rgba(17, 141, 255, 0.3)', 'rgba(0, 183, 195, 0.3)'], minSize: 1, maxSize: 3 };
var particles = []; var particleCanvas = null; var particleCtx = null; var mouseX = -1000; var mouseY = -1000;

/**
 * Inicializa el sistema de particulas de fondo con canvas.
 * Las particulas reaccionan al cursor del mouse.
 * Incluye manejo de errores para contexto 2D.
 */
function initParticles() {
  try {
  particleCanvas = document.getElementById('particle-canvas');
  if (!particleCanvas) return;
  particleCtx = particleCanvas.getContext('2d');
  function resizeCanvas() { if (!particleCanvas) return; particleCanvas.width = window.innerWidth; particleCanvas.height = window.innerHeight; }
  resizeCanvas(); window.addEventListener('resize', resizeCanvas);
  document.addEventListener('mousemove', function(e) { mouseX = e.clientX; mouseY = e.clientY; });
  particles = [];
  var count = 50 + Math.floor(Math.random() * 30);
  for (var i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * (particleCanvas.width || window.innerWidth), y: Math.random() * (particleCanvas.height || window.innerHeight),
      vx: (Math.random() - 0.5) * particleConfig.speed, vy: (Math.random() - 0.5) * particleConfig.speed,
      size: particleConfig.minSize + Math.random() * (particleConfig.maxSize - particleConfig.minSize),
      opacity: 0.2 + Math.random() * 0.5, color: particleConfig.colors[Math.floor(Math.random() * particleConfig.colors.length)],
      baseOpacity: 0.2 + Math.random() * 0.5
    });
  }
  animateParticles();
  } catch (e) { devWarn('Error initializing particles: ' + e.message); }
}

/**
 * Bucle de animacion de particulas. Se ejecuta en cada frame.
 * Incluye efecto de brillo al acercar el cursor y manejo de errores.
 */
function animateParticles() {
  if (!particleCanvas || !particleCtx) return;
  try {
  particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
  for (var pi = 0; pi < particles.length; pi++) {
    var p = particles[pi];
    var dx = p.x - mouseX; var dy = p.y - mouseY; var dist = Math.sqrt(dx * dx + dy * dy); var glowRadius = 150;
    if (dist < glowRadius) { p.opacity = Math.min(p.baseOpacity + (1 - dist / glowRadius) * 0.6, 1); p.size = Math.min(p.size + 0.02, particleConfig.maxSize + 1); }
    else { p.opacity += (p.baseOpacity - p.opacity) * 0.05; p.size += ((particleConfig.minSize + Math.random() * (particleConfig.maxSize - particleConfig.minSize)) - p.size) * 0.01; }
    p.x += p.vx; p.y += p.vy;
    if (p.x < -10) p.x = particleCanvas.width + 10; if (p.x > particleCanvas.width + 10) p.x = -10;
    if (p.y < -10) p.y = particleCanvas.height + 10; if (p.y > particleCanvas.height + 10) p.y = -10;
    particleCtx.beginPath(); particleCtx.arc(p.x, p.y, Math.max(p.size, 0.5), 0, Math.PI * 2);
    particleCtx.fillStyle = p.color.replace(/[\d.]+\)$/, p.opacity.toFixed(2) + ')'); particleCtx.fill();
  }
  requestAnimationFrame(animateParticles);
  } catch (e) { devWarn('Particle animation error: ' + e.message); }
}

// --- Loading Screen ---
/**
 * Inicializa la pantalla de carga con barra de progreso animada.
 */
function initLoadingScreen() {
  var percentEl = document.getElementById('loading-percent');
  var fillEl = document.getElementById('loading-fill');
  var progress = 0;
  var interval = setInterval(function() {
    progress += Math.random() * 8 + 2;
    if (progress >= 100) { progress = 100; clearInterval(interval); }
    if (percentEl) percentEl.textContent = Math.round(progress) + '%';
    if (fillEl) fillEl.style.width = Math.round(progress) + '%';
  }, 80);
  setTimeout(function() { var overlay = document.getElementById('loading-overlay'); if (overlay) overlay.classList.add('hidden'); }, 2500);
}

// --- Clock ---
/**
 * Inicializa el reloj en tiempo real y la fecha en espanol.
 */
function initClock() {
  function updateClock() {
    var now = new Date();
    var timeEl = document.getElementById('live-clock');
    var dateEl = document.getElementById('live-date');
    if (timeEl) { timeEl.textContent = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0') + ':' + now.getSeconds().toString().padStart(2,'0'); }
    if (dateEl) { var days = ['Domingo','Lunes','Martes','Miercoles','Jueves','Viernes','Sabado']; var months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']; dateEl.textContent = days[now.getDay()] + ', ' + now.getDate() + ' de ' + months[now.getMonth()] + ' de ' + now.getFullYear(); }
    var spClock = document.getElementById('sp-clock'); var spDate = document.getElementById('sp-date');
    if (spClock) { spClock.textContent = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0') + ':' + now.getSeconds().toString().padStart(2,'0'); }
    if (spDate) { var sm = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']; spDate.textContent = now.getDate() + ' ' + sm[now.getMonth()] + ' ' + now.getFullYear(); }
  }
  updateClock(); setInterval(updateClock, 1000);
}

// --- Side Panel ---
/**
 * Inicializa el panel lateral derecho con icono de tema.
 */
function initSidePanel() {
  var panel = document.getElementById('side-panel');
  if (!panel) return;
  var spThemeIcon = document.getElementById('sp-theme-icon');
  if (spThemeIcon) spThemeIcon.className = isDarkTheme ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  updateSidePanelNotifDot();
}

/**
 * Actualiza el punto de notificacion en el panel lateral.
 */
function updateSidePanelNotifDot() {
  var dot = document.getElementById('sp-notif-dot');
  var unreadCount = notifications.filter(function(n) { return !n.read; }).length;
  if (dot) dot.style.display = unreadCount > 0 ? 'block' : 'none';
}

/**
 * Renderiza la barra lateral de departamentos con botones interactivos.
 * Usa DocumentFragment para operaciones DOM en lote.
 */
function renderDeptSidebar() {
  var list = document.getElementById('dept-sidebar-list');
  if (!list) return;
  list.innerHTML = '';

  // ALL button
  var allBtn = document.createElement('button');
  allBtn.className = 'dept-sidebar-btn' + (selectedDept === 'ALL' ? ' active' : '');
  allBtn.setAttribute('data-dept', 'ALL');
  allBtn.innerHTML = '<span class="dept-dot" style="background:#d4a017"></span>ALL<span class="dept-tooltip">Todos los Departamentos [0]</span>';
  allBtn.onclick = function() { filterByDepartment('ALL'); };
  list.appendChild(allBtn);

  for (var i = 0; i < DEPARTMENTS.length; i++) {
    (function(dept, index) {
      var color = DEPT_COLORS[dept] || '#b0b0b0';
      var btn = document.createElement('button');
      btn.className = 'dept-sidebar-btn' + (selectedDept === dept ? ' active' : '');
      btn.setAttribute('data-dept', dept);
      btn.style.setProperty('--dept-color', color);
      btn.innerHTML = '<span class="dept-dot" style="background:' + color + '"></span>' + dept + '<span class="dept-tooltip">Departamento ' + dept + ' [' + (index + 1) + ']</span>';
      btn.onclick = function() { filterByDepartment(dept); };
      list.appendChild(btn);
    })(DEPARTMENTS[i], i);
  }
}

/**
 * Filtra el dashboard por departamento seleccionado.
 * Incluye animacion de desvanecimiento suave al cambiar.
 * @param {string} dept - Departamento a filtrar ('ALL' o 'C-1'...'C-9')
 */
function filterByDepartment(dept) {
  selectedDept = dept;
  // Actualizar estado activo en la barra lateral de departamentos
  var btns = document.querySelectorAll('.dept-sidebar-btn');
  for (var i = 0; i < btns.length; i++) {
    btns[i].classList.toggle('active', btns[i].getAttribute('data-dept') === dept);
  }
  // If a specific department is selected, open the full-screen monitoring overlay
  if (dept !== 'ALL') {
    openDeptDashboard(dept);
    return;
  }
  // Animacion de desvanecimiento suave al cambiar departamento
  var mainContent = document.querySelector('main') || document.querySelector('.dashboard-main');
  if (mainContent) {
    mainContent.style.transition = 'opacity 0.15s ease';
    mainContent.style.opacity = '0.6';
    setTimeout(function() {
      updateDashboard();
      mainContent.style.opacity = '1';
    }, 150);
  } else {
    updateDashboard();
  }
  showToast('Todos los departamentos', 'info');
}

// --- Countdown ---
/**
 * Inicializa el temporizador de cuenta regresiva para auto-actualizacion.
 */
function initCountdown() {
  countdownSeconds = 7200;
  countdown30sNotified = false;
  var countdownEl = document.getElementById('countdown-text');
  var countdownBar = document.getElementById('countdown-fill');
  var circularProgress = document.getElementById('countdown-circular-progress');
  var totalSeconds = countdownSeconds;
  function updateCountdown() {
    if (countdownSeconds <= 0) { countdownSeconds = 7200; totalSeconds = countdownSeconds; countdown30sNotified = false; refreshData(); return; }
    var h = Math.floor(countdownSeconds / 3600);
    var m = Math.floor((countdownSeconds % 3600) / 60);
    var s = countdownSeconds % 60;
    if (countdownEl) countdownEl.textContent = h.toString().padStart(2,'0') + ':' + m.toString().padStart(2,'0') + ':' + s.toString().padStart(2,'0');
    if (countdownBar) { var pct = ((totalSeconds - countdownSeconds) / totalSeconds) * 100; countdownBar.style.width = pct + '%'; }
    // Update circular SVG progress indicator
    if (circularProgress) {
      var progressPct = ((totalSeconds - countdownSeconds) / totalSeconds);
      // Circumference of circle with r=18 is 2*PI*18 = 113.097
      var circumference = 113.097;
      var offset = circumference * (1 - progressPct);
      circularProgress.style.strokeDashoffset = offset;
    }
    // Show toast 30 seconds before auto-refresh
    if (countdownSeconds === 30 && !countdown30sNotified) {
      countdown30sNotified = true;
      showToast('Actualizacion automatica en 30 segundos...', 'warning');
    }
    countdownSeconds--;
  }
  updateCountdown();
  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(updateCountdown, 1000);
}

// --- File Upload ---
/**
 * Maneja la carga de archivos Excel/CSV para importar datos.
 * @param {Event} event - Evento de cambio del input de archivo
 */
function handleFileUpload(event) {
  var file = event.target.files ? event.target.files[0] : null;
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(e) {
    try {
      if (typeof XLSX === 'undefined') { showToast('Libreria XLSX no disponible', 'error'); return; }
      var wb = XLSX.read(e.target.result, { type: 'array' });
      var ws = wb.Sheets[wb.SheetNames[0]];
      var rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
      var newData = { metadata: DATA ? DATA.metadata : { title: 'Gestion de Operatividad', subtitle: 'DN Z45' }, indicators: {} };
      for (var r = 1; r < rows.length; r++) {
        var row = rows[r]; if (!row || !row[0]) continue;
        var indId = row[0].toString().toLowerCase().replace(/\s+/g, '_');
        var indInfo = null;
        for (var k = 0; k < PRIORITY_INDICATORS.length; k++) { if (PRIORITY_INDICATORS[k].id === indId || PRIORITY_INDICATORS[k].label.toLowerCase() === row[0].toString().toLowerCase()) { indInfo = PRIORITY_INDICATORS[k]; break; } }
        if (!indInfo) continue;
        var deptData = {};
        for (var di = 0; di < DEPARTMENTS.length; di++) { var dept = DEPARTMENTS[di]; var s1Col = 1 + di * 2; var s2Col = 2 + di * 2; deptData[dept] = [parseInt(row[s1Col]) || 0, parseInt(row[s2Col]) || 0]; }
        newData.indicators[indInfo.id] = { label: indInfo.label, icon: indInfo.icon, category: indInfo.category, data: deptData };
      }
      var keyCount = Object.keys(newData.indicators).length;
      if (keyCount > 0) { DATA = newData; updateDashboard(); showToast('Archivo importado: ' + keyCount + ' indicadores', 'success'); }
      else { showToast('No se encontraron indicadores validos', 'error'); }
    } catch (err) { showToast('Error al procesar archivo: ' + err.message, 'error'); }
  };
  reader.readAsArrayBuffer(file);
}

// --- Drag & Drop ---
/**
 * Inicializa la zona de arrastrar y soltar para carga de archivos.
 * Escucha eventos dragover, dragleave y drop en la zona de carga.
 */
function initDragDrop() {
  var zone = document.getElementById('upload-zone');
  if (!zone) return;
  zone.addEventListener('dragover', function(e) { e.preventDefault(); e.stopPropagation(); zone.classList.add('drag-over'); });
  zone.addEventListener('dragleave', function(e) { e.preventDefault(); e.stopPropagation(); zone.classList.remove('drag-over'); });
  zone.addEventListener('drop', function(e) { e.preventDefault(); e.stopPropagation(); zone.classList.remove('drag-over'); var files = e.dataTransfer.files; if (files.length > 0) { var fakeEvent = { target: { files: files } }; handleFileUpload(fakeEvent); } });
}

/**
 * Renderiza el ranking de departamentos con iconos de medalla y barras.
 */
function renderRanking() {
  if (!DATA) return;
  var container = document.getElementById('ranking-section'); if (!container) return;
  var ranking = [];
  for (var i = 0; i < DEPARTMENTS.length; i++) { var dept = DEPARTMENTS[i]; var totalS2 = 0, totalS1 = 0; for (var j = 0; j < PRIORITY_INDICATORS.length; j++) { totalS1 += getDeptValue(PRIORITY_INDICATORS[j].id, dept, 0); totalS2 += getDeptValue(PRIORITY_INDICATORS[j].id, dept, 1); } ranking.push({ dept: dept, s1: totalS1, s2: totalS2, score: totalS2, pct: pctChange(totalS1, totalS2) }); }
  ranking.sort(function(a, b) { return b.score - a.score; });
  var maxScore = ranking.length > 0 ? ranking[0].score : 1;
  var html = '<div class="ranking-list">';
  for (var r = 0; r < ranking.length; r++) {
    var item = ranking[r]; var barW = Math.max((item.score / maxScore) * 100, 2); var tc = trendClass(item.pct);
    var medalIcon = r === 0 ? '<i class="fa-solid fa-trophy" style="color:#ffd700;font-size:1rem"></i>' : r === 1 ? '<i class="fa-solid fa-medal" style="color:#c0c0c0;font-size:0.9rem"></i>' : r === 2 ? '<i class="fa-solid fa-award" style="color:#cd7f32;font-size:0.85rem"></i>' : '<span style="font-size:0.72rem;font-weight:800;color:rgba(255,255,255,0.4)">' + (r + 1) + '</span>';
    var posClass = r === 0 ? 'pos-1' : r === 1 ? 'pos-2' : r === 2 ? 'pos-3' : '';
    html += '<div class="ranking-item animate-slide-up" style="animation-delay:' + (r * 0.05) + 's"><div class="rank-position ' + posClass + '">' + medalIcon + '</div><div class="rank-info"><div class="rank-dept">' + item.dept + '</div><div class="rank-bar-container"><div class="rank-bar-fill ' + tc + '" style="width:' + barW + '%"></div></div></div><div class="rank-values"><span class="rank-score">' + fmtNum(item.score) + '</span><span class="rank-trend ' + tc + '">' + trendArrow(item.pct) + ' ' + fmtPct(item.pct) + '</span></div></div>';
  }
  html += '</div>'; container.innerHTML = html;
}

/**
 * Renderiza la tabla ejecutiva completa con ordenamiento por columnas.
 */
function renderExecutiveTable() {
  if (!DATA) return;
  var container = document.getElementById('executive-report'); if (!container) return;
  var depts = selectedDept === 'ALL' ? DEPARTMENTS : [selectedDept]; var rows = [];
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) {
    var ind = PRIORITY_INDICATORS[i]; var totalS1 = 0, totalS2 = 0; var deptCols = [];
    for (var d = 0; d < depts.length; d++) { var v1 = getDeptValue(ind.id, depts[d], 0); var v2 = getDeptValue(ind.id, depts[d], 1); totalS1 += v1; totalS2 += v2; deptCols.push({ s1: v1, s2: v2 }); }
    rows.push({ id: ind.id, label: ind.label, category: ind.category, s1: totalS1, s2: totalS2, pct: pctChange(totalS1, totalS2), depts: deptCols });
  }
  if (sortCol !== null) { rows.sort(function(a, b) { var va = a[Object.keys(a)[sortCol]] || 0; var vb = b[Object.keys(b)[sortCol]] || 0; if (typeof va === 'string') return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va); return sortAsc ? va - vb : vb - va; }); }
  var html = '<div style="overflow-x:auto"><table class="exec-table"><thead><tr>';
  html += '<th onclick="sortTable(0)" style="cursor:pointer">Indicador ' + (sortCol===0?(sortAsc?'\u25B2':'\u25BC'):'') + '</th>';
  html += '<th onclick="sortTable(1)" style="cursor:pointer">Categoria ' + (sortCol===1?(sortAsc?'\u25B2':'\u25BC'):'') + '</th>';
  html += '<th onclick="sortTable(2)" style="cursor:pointer">S1 ' + (sortCol===2?(sortAsc?'\u25B2':'\u25BC'):'') + '</th>';
  html += '<th onclick="sortTable(3)" style="cursor:pointer">S2 ' + (sortCol===3?(sortAsc?'\u25B2':'\u25BC'):'') + '</th>';
  html += '<th onclick="sortTable(4)" style="cursor:pointer">Cambio ' + (sortCol===4?(sortAsc?'\u25B2':'\u25BC'):'') + '</th>';
  for (var d2 = 0; d2 < depts.length; d2++) { html += '<th>' + depts[d2] + ' S1</th><th>' + depts[d2] + ' S2</th>'; }
  html += '</tr></thead><tbody>';
  for (var r = 0; r < rows.length; r++) {
    var row = rows[r]; var tc = trendClass(row.pct); var catColor = CATEGORY_COLORS[row.category] ? CATEGORY_COLORS[row.category].css : '#d4a017';
    html += '<tr><td><i class="' + (DATA && DATA.indicators[row.id] ? DATA.indicators[row.id].icon : '') + '" style="color:' + catColor + ';margin-right:6px"></i>' + row.label + '</td>';
    html += '<td><span style="color:' + catColor + '">' + (CATEGORY_COLORS[row.category] ? CATEGORY_COLORS[row.category].label : row.category) + '</span></td>';
    html += '<td>' + fmtNum(row.s1) + '</td><td><strong>' + fmtNum(row.s2) + '</strong></td>';
    html += '<td class="' + tc + '">' + trendArrow(row.pct) + ' ' + formatChange(row.pct) + '</td>';
    for (var dc = 0; dc < row.depts.length; dc++) { html += '<td>' + fmtNum(row.depts[dc].s1) + '</td><td>' + fmtNum(row.depts[dc].s2) + '</td>'; }
    html += '</tr>';
  }
  html += '</tbody></table></div>'; container.innerHTML = html;
}

/**
 * Ordena la tabla ejecutiva por la columna seleccionada.
 * @param {number} colIndex - Indice de la columna para ordenar
 */
function sortTable(colIndex) { if (sortCol === colIndex) { sortAsc = !sortAsc; } else { sortCol = colIndex; sortAsc = true; } renderExecutiveTable(); }

/**
 * Renderiza el mapa de calor con escala de colores secuencial estilo Power BI.
 */
function renderHeatmap() {
  if (!DATA) return;
  var container = document.getElementById('heatmap-section'); if (!container) return;
  var html = '<div style="overflow-x:auto"><table class="heatmap-table"><thead><tr><th>Indicador</th>';
  for (var d = 0; d < DEPARTMENTS.length; d++) { html += '<th>' + DEPARTMENTS[d] + '</th>'; }
  html += '</tr></thead><tbody>';
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) {
    var ind = PRIORITY_INDICATORS[i]; html += '<tr><td class="heatmap-label">' + ind.label + '</td>';
    var allVals = []; for (var d2 = 0; d2 < DEPARTMENTS.length; d2++) { allVals.push(getDeptValue(ind.id, DEPARTMENTS[d2], 1)); }
    var maxV = Math.max.apply(null, allVals) || 1;
    var minV = Math.min.apply(null, allVals);
    var range = maxV - minV || 1;
    for (var v = 0; v < allVals.length; v++) {
      var intensity = (allVals[v] - minV) / range;
      // Sequential color scale: deep blue → teal → gold → orange-red
      var r, g, b, a;
      if (intensity < 0.33) {
        var t = intensity / 0.33;
        r = Math.round(17 + t * (0 - 17)); g = Math.round(141 + t * (183 - 141)); b = Math.round(255 + t * (195 - 255)); a = 0.2 + t * 0.25;
      } else if (intensity < 0.66) {
        var t2 = (intensity - 0.33) / 0.33;
        r = Math.round(0 + t2 * 212); g = Math.round(183 + t2 * (160 - 183)); b = Math.round(195 + t2 * (23 - 195)); a = 0.45 + t2 * 0.2;
      } else {
        var t3 = (intensity - 0.66) / 0.34;
        r = Math.round(212 + t3 * (253 - 212)); g = Math.round(160 + t3 * (98 - 160)); b = Math.round(23 + t3 * (94 - 23)); a = 0.65 + t3 * 0.2;
      }
      var bg = 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(2) + ')';
      var textColor = intensity > 0.55 ? '#000' : '#fff';
      html += '<td style="background:' + bg + ';color:' + textColor + '">' + allVals[v] + '</td>';
    }
    html += '</tr>';
  }
  html += '</tbody></table></div>';
  // Power BI-style sequential legend
  html += '<div class="heatmap-legend"><span>Bajo</span><div class="heatmap-legend-bar"></div><span>Alto</span></div>';
  container.innerHTML = html;
}

/**
 * Renderiza las tarjetas de resumen semanal por indicador.
 */
function renderWeeklySnapshot() {
  if (!DATA) return;
  var container = document.getElementById('snapshot-grid'); if (!container) return; container.innerHTML = '';
  var s1Label = (DATA && DATA.metadata && DATA.metadata.semana1_label) ? DATA.metadata.semana1_label : 'Semana 1';
  var s2Label = (DATA && DATA.metadata && DATA.metadata.semana2_label) ? DATA.metadata.semana2_label : 'Semana 2';
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) {
    var ind = PRIORITY_INDICATORS[i]; var s1 = getS1(ind.id); var s2 = getS2(ind.id); var pct = pctChange(s1, s2); var tc = trendClass(pct);
    var catColor = CATEGORY_COLORS[ind.category] ? CATEGORY_COLORS[ind.category].css : '#d4a017'; var maxV = Math.max(s1, s2, 1);
    var card = document.createElement('div'); card.className = 'glass-card snapshot-card animate-slide-up'; card.style.animationDelay = (i * 0.02) + 's';
    card.innerHTML = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><i class="' + ind.icon + '" style="color:' + catColor + ';font-size:16px"></i><strong style="font-size:13px">' + ind.label + '</strong></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="snap-week"><div class="snap-week-label">' + s1Label + '</div><div class="snap-week-value">' + fmtNum(s1) + '</div><div class="snap-bar"><div style="height:4px;border-radius:2px;background:rgba(17,141,255,0.7);width:' + Math.min((s1/maxV)*100,100) + '%"></div></div></div><div class="snap-week"><div class="snap-week-label">' + s2Label + '</div><div class="snap-week-value">' + fmtNum(s2) + '</div><div class="snap-bar"><div style="height:4px;border-radius:2px;background:rgba(212,160,23,0.7);width:' + Math.min((s2/maxV)*100,100) + '%"></div></div></div></div><div style="text-align:right;margin-top:6px;font-size:12px" class="' + tc + '">' + trendArrow(pct) + ' ' + formatChange(pct) + '</div>';
    container.appendChild(card);
  }
}

/**
 * Alterna la visibilidad de una seccion del dashboard.
 * @param {string} bodyId - ID del cuerpo de la seccion
 * @param {Element} headerEl - Elemento del encabezado con chevron
 */
function toggleSection(bodyId, headerEl) {
  var body = document.getElementById(bodyId); if (!body) return;
  if (body.style.display === 'none') { body.style.display = ''; if (headerEl) { var chevron = headerEl.querySelector('.chevron'); if (chevron) chevron.textContent = '\u25BC'; } }
  else { body.style.display = 'none'; if (headerEl) { var chevron2 = headerEl.querySelector('.chevron'); if (chevron2) chevron2.textContent = '\u25B6'; } }
}

// --- Marquee ---
/**
 * Actualiza las alertas del marco con indicadores de cambio significativo.
 */
function updateMarqueeAlerts() {
  if (!DATA) return;
  var alerts = [];
  for (var i = 0; i < PRIORITY_INDICATORS.length; i++) {
    var ind = PRIORITY_INDICATORS[i]; var pct = pctChange(getS1(ind.id), getS2(ind.id));
    if (Math.abs(pct) > 30) { var arrow = pct > 0 ? '\u25B2' : '\u25BC'; var color = pct > 0 ? '#61d800' : '#fd625e'; alerts.push('<span style="color:' + color + '">' + arrow + ' ' + ind.label + ': ' + formatChange(pct) + '</span>'); }
  }
  if (alerts.length === 0) alerts.push('Todas las metricas estables');
  var alertHtml = alerts.join(' &nbsp;\u2502&nbsp; ');
  var alertSlot = document.getElementById('marquee-alert-slot'); var alertSlot2 = document.getElementById('marquee-alert-slot2');
  if (alertSlot) alertSlot.innerHTML = alertHtml; if (alertSlot2) alertSlot2.innerHTML = alertHtml;
}

