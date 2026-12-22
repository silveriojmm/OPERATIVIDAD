/* ================================================================
   EXPORT — CSV, JSON, Excel, PDF, PowerPoint generation, report modal
   ================================================================ */

// ═══════════════════════════════════════════════════════════
// ║  SECTION 9: EXPORT (Excel, PDF, PPT)                      ║
// ═══════════════════════════════════════════════════════════

/**
 * Exporta los datos del dashboard a formato CSV con codificacion UTF-8 BOM.
 */
function exportCSV() {
  if (!DATA) { showToast('No hay datos para exportar', 'error'); return; }
  try {
    var depts = selectedDept === 'ALL' ? DEPARTMENTS : [selectedDept]; var lines = ['Indicador,Categoria'];
    for (var d = 0; d < depts.length; d++) { lines[0] += ',' + depts[d] + ' S1,' + depts[d] + ' S2'; }
    for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { var ind = PRIORITY_INDICATORS[i]; var line = '"' + ind.label + '",' + ind.category; for (var d2 = 0; d2 < depts.length; d2++) { line += ',' + getDeptValue(ind.id, depts[d2], 0) + ',' + getDeptValue(ind.id, depts[d2], 1); } lines.push(line); }
    var csv = lines.join('\n'); var blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = url; a.download = 'DN-Z45' + getExportFileSuffix() + '.csv'; a.click(); URL.revokeObjectURL(url);
    showToast('CSV exportado correctamente', 'success');
  } catch (err) { showToast('Error al exportar CSV: ' + err.message, 'error'); }
}

/**
 * Exporta los datos del dashboard a formato JSON.
 */
function exportJSON() {
  if (!DATA) { showToast('No hay datos para exportar', 'error'); return; }
  try { var json = JSON.stringify(DATA, null, 2); var blob = new Blob([json], { type: 'application/json' }); var url = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = url; a.download = 'Operatividad_DN_Z45_' + new Date().toISOString().split('T')[0] + '.json'; a.click(); URL.revokeObjectURL(url); showToast('JSON exportado correctamente', 'success'); } catch (err) { showToast('Error al exportar JSON: ' + err.message, 'error'); }
}

/**
 * Exporta los datos del dashboard a formato Excel (.xlsx) usando SheetJS.
 */
function exportExcel() {
  if (typeof XLSX === 'undefined') { showToast('Libreria XLSX no disponible', 'error'); return; }
  if (!DATA) { showToast('No hay datos para exportar', 'error'); return; }
  try {
    var depts = selectedDept === 'ALL' ? DEPARTMENTS : [selectedDept]; var wsData = [['Indicador', 'Categoria']];
    for (var d = 0; d < depts.length; d++) { wsData[0].push(depts[d] + ' S1', depts[d] + ' S2'); }
    for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { var ind = PRIORITY_INDICATORS[i]; var row = [ind.label, ind.category]; for (var d2 = 0; d2 < depts.length; d2++) { row.push(getDeptValue(ind.id, depts[d2], 0), getDeptValue(ind.id, depts[d2], 1)); } wsData.push(row); }
    var wb = XLSX.utils.book_new(); var ws = XLSX.utils.aoa_to_sheet(wsData); XLSX.utils.book_append_sheet(wb, ws, 'Operatividad');
    XLSX.writeFile(wb, 'DN-Z45' + getExportFileSuffix() + '.xlsx');
    showToast('Excel exportado correctamente', 'success');
  } catch (err) { showToast('Error al exportar Excel: ' + err.message, 'error'); }
}

/**
 * Exporta una captura del dashboard como imagen PNG simulando PDF.
 */
function exportPDF() {
  showToast('Generando imagen PNG...', 'info');
  var element = document.querySelector('main') || document.body;
  if (typeof html2canvas === 'undefined') { showToast('Libreria html2canvas no disponible', 'error'); return; }
  html2canvas(element, { backgroundColor: '#0a0e17', scale: 2, useCORS: true, logging: false, windowWidth: 1400 }).then(function(canvas) {
    var imgData = canvas.toDataURL('image/png'); var link = document.createElement('a');
    link.download = 'DN-Z45' + getExportFileSuffix() + '.png'; link.href = imgData; link.click();
    showToast('Imagen del dashboard descargada', 'success');
  }).catch(function(err) { showToast('Error al generar imagen PNG: ' + err.message, 'error'); });
}

/**
 * Genera una presentacion PPTX profesional con portada, resumen,
 * detalle por departamento, analisis comparativo y tendencias.
 */
function generatePPT() {
  if (typeof PptxGenJS === 'undefined') { showToast('Libreria PptxGenJS no disponible', 'error'); return; }
  if (!DATA) { showToast('No hay datos para generar PPT', 'error'); return; }

  showToast('Generando presentacion premium PPT...', 'info');

  var pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5
  pptx.author = 'DN Z45 - Sistema de Gestion';
  pptx.subject = 'Reporte de Operatividad';

  // Color definitions
  var BG_DARK = '0A0E17';
  var BG_CARD = '111827';
  var GOLD = 'D4A017';
  var BLUE = '118DFF';
  var GREEN = '61D800';
  var RED = 'FD625E';
  var PURPLE = 'A669C2';
  var TEAL = '00B7C3';
  var WHITE = 'E8E8E8';
  var GRAY = '777777';
  var LIGHT_GRAY = 'B0B0B0';

  // Determine shape types for PptxGenJS v3.x compatibility
  var SHAPE_RECT = pptx.shapes ? pptx.shapes.RECTANGLE : 'rect';
  var SHAPE_ROUNDED_RECT = pptx.shapes ? pptx.shapes.ROUNDED_RECTANGLE : 'roundRect';

  // ===== SLIDE 1: PREMIUM COVER =====
  var slide1 = pptx.addSlide();
  slide1.background = { fill: BG_DARK };
  // Background overlay
  slide1.addShape(SHAPE_RECT, { x: 0, y: 0, w: '100%', h: '100%', fill: { type: 'solid', color: BG_DARK } });
  // Gold accent line top
  slide1.addShape(SHAPE_RECT, { x: 2, y: 2.8, w: 9.33, h: 0.03, fill: { type: 'solid', color: GOLD } });
  // Title
  slide1.addText('DIRECCION CENTRAL DE ANALISIS\nY DOCUMENTACION DELICTIVA, P.N.', { x: 1, y: 1.2, w: 11.33, h: 1.5, fontSize: 28, fontFace: 'Arial', color: GOLD, bold: true, align: 'center', lineSpacingMultiple: 1.2 });
  // Subtitle
  slide1.addText('ENCARGADO ADJUNTO DE ANALISIS Y DOCUMENTACION DELICTIVA, DISTRITO NACIONAL, P.N.', { x: 1, y: 3.0, w: 11.33, h: 0.6, fontSize: 16, fontFace: 'Arial', color: BLUE, bold: true, align: 'center' });
  // Third line
  slide1.addText('GESTION DE OPERATIVIDAD Z45', { x: 1, y: 3.7, w: 11.33, h: 0.5, fontSize: 15, fontFace: 'Arial', color: '22C55E', bold: true, align: 'center' });
  // Date range
  var dateRange = '';
  var hdrEl = document.getElementById('header-date-range');
  if (hdrEl) dateRange = hdrEl.textContent;
  slide1.addText(dateRange || 'Periodo de Analisis', { x: 1, y: 3.8, w: 11.33, h: 0.5, fontSize: 14, fontFace: 'Arial', color: LIGHT_GRAY, align: 'center' });
  // Shield badge icon
  slide1.addText('\uD83D\uDEE1\uFE0F', { x: 5.8, y: 4.5, w: 1.5, h: 1.0, fontSize: 40, align: 'center' });
  // Footer
  slide1.addText('Sistema de Monitoreo Operacional \u2014 Policia Nacional Dominicana', { x: 1, y: 6.5, w: 11.33, h: 0.4, fontSize: 10, fontFace: 'Arial', color: GRAY, align: 'center' });
  // Bottom gold line
  slide1.addShape(SHAPE_RECT, { x: 2, y: 6.3, w: 9.33, h: 0.03, fill: { type: 'solid', color: GOLD } });

  // ===== SLIDE 2: EXECUTIVE SUMMARY =====
  var slide2 = pptx.addSlide();
  slide2.background = { fill: BG_DARK };
  slide2.addText('RESUMEN EJECUTIVO', { x: 0.5, y: 0.3, w: 12, h: 0.6, fontSize: 20, fontFace: 'Arial', color: GOLD, bold: true });
  slide2.addShape(SHAPE_RECT, { x: 0.5, y: 0.9, w: 3, h: 0.03, fill: { type: 'solid', color: GOLD } });

  // KPI cards
  var kpis = [
    { label: 'Total Operaciones', getValue: function() { var t=0; for(var i=0;i<PRIORITY_INDICATORS.length;i++){if(PRIORITY_INDICATORS[i].id!=='total_consultas')t+=getS2(PRIORITY_INDICATORS[i].id);} return t; }, color: GOLD },
    { label: 'Detenidos', getValue: function() { return getS2('detenidos'); }, color: BLUE },
    { label: 'Armas Ocupadas', getValue: function() { return getS2('armas_fuego')+getS2('armas_blancas'); }, color: RED },
    { label: 'Allanamientos', getValue: function() { return getS2('allanamientos'); }, color: GREEN },
    { label: 'Consultas DEBI', getValue: function() { return getS2('total_consultas'); }, color: TEAL },
    { label: 'Casos DICRIM', getValue: function() { return getS2('casos_resuelto_dicrim'); }, color: PURPLE }
  ];

  for (var ki = 0; ki < kpis.length; ki++) {
    var kx = 0.5 + (ki % 3) * 4.1;
    var ky = 1.2 + Math.floor(ki / 3) * 2.5;
    var kval = kpis[ki].getValue();
    // Card background
    slide2.addShape(SHAPE_ROUNDED_RECT, { x: kx, y: ky, w: 3.8, h: 2.2, fill: { type: 'solid', color: BG_CARD }, rectRadius: 0.1, line: { color: kpis[ki].color, width: 1.5 } });
    // Top accent
    slide2.addShape(SHAPE_RECT, { x: kx, y: ky, w: 3.8, h: 0.05, fill: { type: 'solid', color: kpis[ki].color } });
    // Label
    slide2.addText(kpis[ki].label.toUpperCase(), { x: kx+0.2, y: ky+0.2, w: 3.4, h: 0.3, fontSize: 9, fontFace: 'Arial', color: GRAY, bold: true });
    // Value
    slide2.addText(fmtNum(kval), { x: kx+0.2, y: ky+0.6, w: 3.4, h: 1, fontSize: 32, fontFace: 'Arial', color: kpis[ki].color, bold: true });
  }

  // ===== SLIDES 3-N: ONE PER DEPARTMENT =====
  for (var di = 0; di < DEPARTMENTS.length; di++) {
    var dept = DEPARTMENTS[di];
    var deptSlide = pptx.addSlide();
    deptSlide.background = { fill: BG_DARK };

    // Header
    deptSlide.addText('DEPARTAMENTO ' + dept, { x: 0.5, y: 0.3, w: 12, h: 0.6, fontSize: 20, fontFace: 'Arial', color: GOLD, bold: true });
    deptSlide.addShape(SHAPE_RECT, { x: 0.5, y: 0.9, w: 3, h: 0.03, fill: { type: 'solid', color: GOLD } });

    // Key metrics row (top 5)
    var keyIndicators = ['detenidos','allanamientos','armas_fuego','armas_blancas','total_consultas'];
    var keyLabels = ['Detenidos','Allanamientos','Armas Fuego','Armas Blancas','Consultas'];
    var keyColors = [BLUE, GREEN, RED, 'FF9A8B', TEAL];

    for (var ki2 = 0; ki2 < keyIndicators.length; ki2++) {
      var kx2 = 0.3 + ki2 * 2.5;
      var ks1 = getDeptValue(keyIndicators[ki2], dept, 0);
      var ks2 = getDeptValue(keyIndicators[ki2], dept, 1);
      var kpct = pctChange(ks1, ks2);
      var ktc = kpct >= 0 ? GREEN : RED;
      // Mini card
      deptSlide.addShape(SHAPE_ROUNDED_RECT, { x: kx2, y: 1.1, w: 2.3, h: 1.3, fill: { type: 'solid', color: BG_CARD }, rectRadius: 0.08, line: { color: keyColors[ki2], width: 0.75 } });
      deptSlide.addText(keyLabels[ki2], { x: kx2+0.1, y: 1.15, w: 2.1, h: 0.25, fontSize: 7, fontFace: 'Arial', color: GRAY, bold: true, align: 'center' });
      deptSlide.addText(fmtNum(ks2), { x: kx2+0.1, y: 1.4, w: 2.1, h: 0.6, fontSize: 20, fontFace: 'Arial', color: keyColors[ki2], bold: true, align: 'center' });
      deptSlide.addText((kpct>=0?'+':'')+kpct.toFixed(1)+'%', { x: kx2+0.1, y: 2.0, w: 2.1, h: 0.25, fontSize: 9, fontFace: 'Arial', color: ktc, bold: true, align: 'center' });
    }

    // Full breakdown table
    var tableRows = [];
    tableRows.push([
      { text: 'Indicador', options: { bold: true, color: GOLD, fontSize: 8, fill: { color: BG_CARD } } },
      { text: 'S1', options: { bold: true, color: GOLD, fontSize: 8, fill: { color: BG_CARD }, align: 'center' } },
      { text: 'S2', options: { bold: true, color: GOLD, fontSize: 8, fill: { color: BG_CARD }, align: 'center' } },
      { text: 'Cambio', options: { bold: true, color: GOLD, fontSize: 8, fill: { color: BG_CARD }, align: 'center' } },
      { text: '%', options: { bold: true, color: GOLD, fontSize: 8, fill: { color: BG_CARD }, align: 'center' } }
    ]);

    // Track best/worst indicators for this department
    var bestPct = -Infinity, worstPct = Infinity;

    for (var pi = 0; pi < PRIORITY_INDICATORS.length; pi++) {
      var ind = PRIORITY_INDICATORS[pi];
      var is1 = getDeptValue(ind.id, dept, 0);
      var is2 = getDeptValue(ind.id, dept, 1);
      var ipct = pctChange(is1, is2);
      var itc = ipct >= 0 ? GREEN : RED;
      var rowBg = pi % 2 === 0 ? BG_DARK : BG_CARD;
      tableRows.push([
        { text: ind.label, options: { fontSize: 7, color: WHITE, fill: { color: rowBg } } },
        { text: String(is1), options: { fontSize: 7, color: LIGHT_GRAY, fill: { color: rowBg }, align: 'center' } },
        { text: String(is2), options: { fontSize: 7, color: WHITE, bold: true, fill: { color: rowBg }, align: 'center' } },
        { text: (is2-is1>=0?'+':'')+(is2-is1), options: { fontSize: 7, color: itc, fill: { color: rowBg }, align: 'center' } },
        { text: (ipct>=0?'+':'')+ipct.toFixed(1)+'%', options: { fontSize: 7, color: itc, bold: true, fill: { color: rowBg }, align: 'center' } }
      ]);
      if (ipct > bestPct) bestPct = ipct;
      if (ipct < worstPct) worstPct = ipct;
    }

    deptSlide.addTable(tableRows, { x: 0.3, y: 2.6, w: 12.7, colW: [4.5, 1.8, 1.8, 2.3, 2.3], border: { type: 'solid', color: '1a1a2e', pt: 0.5 }, rowH: 0.25, autoPage: false });
  }

  // ===== COMPARATIVE SLIDE =====
  var compSlide = pptx.addSlide();
  compSlide.background = { fill: BG_DARK };
  compSlide.addText('ANALISIS COMPARATIVO', { x: 0.5, y: 0.3, w: 12, h: 0.6, fontSize: 20, fontFace: 'Arial', color: GOLD, bold: true });
  compSlide.addShape(SHAPE_RECT, { x: 0.5, y: 0.9, w: 3, h: 0.03, fill: { type: 'solid', color: GOLD } });

  // Department ranking
  var ranking = [];
  for (var ri = 0; ri < DEPARTMENTS.length; ri++) {
    var rdept = DEPARTMENTS[ri];
    var rtotal = 0;
    for (var rj = 0; rj < PRIORITY_INDICATORS.length; rj++) { rtotal += getDeptValue(PRIORITY_INDICATORS[rj].id, rdept, 1); }
    ranking.push({ dept: rdept, total: rtotal });
  }
  ranking.sort(function(a,b) { return b.total - a.total; });

  var rankRows = [];
  rankRows.push([
    { text: '#', options: { bold: true, color: GOLD, fontSize: 9, fill: { color: BG_CARD }, align: 'center' } },
    { text: 'Departamento', options: { bold: true, color: GOLD, fontSize: 9, fill: { color: BG_CARD } } },
    { text: 'Total S2', options: { bold: true, color: GOLD, fontSize: 9, fill: { color: BG_CARD }, align: 'center' } },
    { text: 'Desempeno', options: { bold: true, color: GOLD, fontSize: 9, fill: { color: BG_CARD }, align: 'center' } }
  ]);

  for (var rk = 0; rk < ranking.length; rk++) {
    var rkc = rk < 3 ? GREEN : rk >= ranking.length - 3 ? RED : LIGHT_GRAY;
    var medals = ['\uD83E\uDD47','\uD83E\uDD48','\uD83E\uDD49'];
    var rkLabel = rk < 3 ? medals[rk] : String(rk+1);
    var rBg = rk % 2 === 0 ? BG_DARK : BG_CARD;
    rankRows.push([
      { text: rkLabel, options: { fontSize: 10, color: rkc, fill: { color: rBg }, align: 'center' } },
      { text: ranking[rk].dept, options: { fontSize: 10, color: WHITE, bold: true, fill: { color: rBg } } },
      { text: fmtNum(ranking[rk].total), options: { fontSize: 10, color: WHITE, fill: { color: rBg }, align: 'center' } },
      { text: rk < 3 ? 'Sobresaliente' : rk >= ranking.length - 3 ? 'Necesita atencion' : 'Normal', options: { fontSize: 9, color: rkc, fill: { color: rBg }, align: 'center' } }
    ]);
  }

  compSlide.addTable(rankRows, { x: 1, y: 1.2, w: 11, colW: [1, 3, 3, 4], border: { type: 'solid', color: '1a1a2e', pt: 0.5 }, rowH: 0.4 });

  // ===== TRENDS & OBSERVATIONS SLIDE =====
  var obsSlide = pptx.addSlide();
  obsSlide.background = { fill: BG_DARK };
  obsSlide.addText('TENDENCIAS Y OBSERVACIONES', { x: 0.5, y: 0.3, w: 12, h: 0.6, fontSize: 20, fontFace: 'Arial', color: GOLD, bold: true });
  obsSlide.addShape(SHAPE_RECT, { x: 0.5, y: 0.9, w: 3, h: 0.03, fill: { type: 'solid', color: GOLD } });

  // Auto-generate observations
  var observations = [];
  // Find best and worst departments
  if (ranking.length > 0) {
    observations.push('Mejor desempeno general: ' + ranking[0].dept + ' (' + fmtNum(ranking[0].total) + ' operaciones)');
    observations.push('Menor actividad: ' + ranking[ranking.length-1].dept + ' (' + fmtNum(ranking[ranking.length-1].total) + ' operaciones)');
  }
  // Find biggest increase and decrease per indicator
  var maxIncrease = { dept: '', ind: '', pct: -Infinity };
  var maxDecrease = { dept: '', ind: '', pct: Infinity };
  for (var oi = 0; oi < PRIORITY_INDICATORS.length; oi++) {
    for (var od = 0; od < DEPARTMENTS.length; od++) {
      var os1 = getDeptValue(PRIORITY_INDICATORS[oi].id, DEPARTMENTS[od], 0);
      var os2 = getDeptValue(PRIORITY_INDICATORS[oi].id, DEPARTMENTS[od], 1);
      var opct = pctChange(os1, os2);
      if (opct > maxIncrease.pct) { maxIncrease = { dept: DEPARTMENTS[od], ind: PRIORITY_INDICATORS[oi].label, pct: opct }; }
      if (opct < maxDecrease.pct) { maxDecrease = { dept: DEPARTMENTS[od], ind: PRIORITY_INDICATORS[oi].label, pct: opct }; }
    }
  }
  observations.push('Mayor incremento: ' + maxIncrease.ind + ' en ' + maxIncrease.dept + ' (' + fmtPct(maxIncrease.pct) + ')');
  observations.push('Mayor disminucion: ' + maxDecrease.ind + ' en ' + maxDecrease.dept + ' (' + fmtPct(maxDecrease.pct) + ')');

  // Count positive/negative trends
  var upCount = 0, downCount = 0;
  for (var ci3 = 0; ci3 < PRIORITY_INDICATORS.length; ci3++) { var cp = pctChange(getS1(PRIORITY_INDICATORS[ci3].id), getS2(PRIORITY_INDICATORS[ci3].id)); if (cp > 0) upCount++; else if (cp < 0) downCount++; }
  observations.push(upCount + ' indicadores con tendencia positiva');
  observations.push(downCount + ' indicadores con tendencia negativa');
  observations.push('Departamento lider: ' + getTopDepartment());
  observations.push('Recomendacion: Priorizar atencion en ' + getBottomDepartment());

  var obsText = observations.join('\n');
  obsSlide.addText(obsText, { x: 0.8, y: 1.2, w: 11.7, h: 5, fontSize: 12, fontFace: 'Arial', color: LIGHT_GRAY, lineSpacingMultiple: 1.8, valign: 'top' });

  // Bottom line
  obsSlide.addText('Generado automaticamente por DN Z45 Dashboard Enterprise v8.0', { x: 1, y: 6.8, w: 11, h: 0.3, fontSize: 8, fontFace: 'Arial', color: GRAY, align: 'center' });

  // Save
  pptx.writeFile({ fileName: 'Operatividad_DN_Z45_' + new Date().toISOString().split('T')[0] + '.pptx' })
    .then(function() { showToast('PowerPoint premium generado exitosamente', 'success'); })
    .catch(function(err) { showToast('Error al generar PPT: ' + err.message, 'error'); });
}

/**
 * Abre el modal de generacion de reportes con opciones de departamento y formato.
 */
function openReportModal() {
  var modal = document.getElementById('report-modal');
  if (modal) {
    modal.style.display = 'flex'; modal.classList.add('active');
    var s1s = document.getElementById('s1-start'), s1e = document.getElementById('s1-end'), s2s = document.getElementById('s2-start'), s2e = document.getElementById('s2-end');
    var rs1s = document.getElementById('report-s1-start'), rs1e = document.getElementById('report-s1-end'), rs2s = document.getElementById('report-s2-start'), rs2e = document.getElementById('report-s2-end');
    if (s1s && rs1s) rs1s.value = s1s.value; if (s1e && rs1e) rs1e.value = s1e.value; if (s2s && rs2s) rs2s.value = s2s.value; if (s2e && rs2e) rs2e.value = s2e.value;
    if (typeof gsap !== 'undefined') { gsap.fromTo(modal.querySelector('.modal-content'), { opacity: 0, scale: 0.9, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'back.out(1.5)' }); }
  }
}

/**
 * Cierra el modal de generacion de reportes.
 */
function closeReportModal() {
  var modal = document.getElementById('report-modal');
  if (modal) { if (typeof gsap !== 'undefined') { gsap.to(modal.querySelector('.modal-content'), { opacity: 0, scale: 0.9, y: 20, duration: 0.2, ease: 'power2.in', onComplete: function() { modal.style.display = 'none'; modal.classList.remove('active'); } }); } else { modal.style.display = 'none'; modal.classList.remove('active'); } }
}

/**
 * Selecciona el departamento para el reporte.
 * @param {Element} btn - Boton pulsado
 * @param {string} dept - Departamento seleccionado
 */
function selectReportDept(btn, dept) { reportSelectedDept = dept; var opts = document.querySelectorAll('#report-dept-options .report-opt-btn'); for (var i = 0; i < opts.length; i++) opts[i].classList.remove('active'); btn.classList.add('active'); }
/**
 * Selecciona el formato de exportacion del reporte.
 * @param {Element} btn - Boton pulsado
 * @param {string} format - Formato seleccionado ('ppt','excel','pdf')
 */
function selectReportFormat(btn, format) { reportSelectedFormat = format; var opts = document.querySelectorAll('#report-format-options .report-opt-btn'); for (var i = 0; i < opts.length; i++) opts[i].classList.remove('active'); btn.classList.add('active'); }

/**
 * Genera el reporte en el formato seleccionado.
 */
function generateReport() {
  closeReportModal(); var formatLabel = reportSelectedFormat.toUpperCase();
  showToast('Generando reporte ' + formatLabel + '...', 'info');
  if (reportSelectedFormat === 'ppt') generatePPT();
  else if (reportSelectedFormat === 'excel') { generateReportExcel({ summary: true, incidents: true, comparisons: true, statistics: true, conclusions: true }); }
  else if (reportSelectedFormat === 'pdf') { generateReportPDF({ summary: true, incidents: true, comparisons: true, statistics: true, conclusions: true }); }
}

/**
 * Genera un reporte Excel con secciones de resumen y estadisticas.
 * @param {Object} sections - Secciones a incluir en el reporte
 */
function generateReportExcel(sections) {
  if (typeof XLSX === 'undefined') { showToast('Libreria XLSX no disponible', 'error'); return; } if (!DATA) { showToast('No hay datos', 'error'); return; }
  try {
    var wb = XLSX.utils.book_new(); var depts = reportSelectedDept === 'ALL' ? DEPARTMENTS : [reportSelectedDept];
    if (sections.summary) { var summaryData = [['Indicador','Categoria','Semana 1','Semana 2','Cambio %']]; for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { var ind = PRIORITY_INDICATORS[i]; var s1 = getS1(ind.id), s2 = getS2(ind.id); summaryData.push([ind.label, ind.category, s1, s2, fmtPct(pctChange(s1, s2))]); } var summaryWs = XLSX.utils.aoa_to_sheet(summaryData); XLSX.utils.book_append_sheet(wb, summaryWs, 'Resumen'); }
    if (sections.statistics) { var deptData = [['Indicador']]; for (var d = 0; d < depts.length; d++) { deptData[0].push(depts[d] + ' S1', depts[d] + ' S2'); } for (var i2 = 0; i2 < PRIORITY_INDICATORS.length; i2++) { var ind2 = PRIORITY_INDICATORS[i2]; var row = [ind2.label]; for (var d2 = 0; d2 < depts.length; d2++) { row.push(getDeptValue(ind2.id, depts[d2], 0), getDeptValue(ind2.id, depts[d2], 1)); } deptData.push(row); } var deptWs = XLSX.utils.aoa_to_sheet(deptData); XLSX.utils.book_append_sheet(wb, deptWs, 'Por Departamento'); }
    XLSX.writeFile(wb, 'Reporte-DN-Z45' + getExportFileSuffix() + '.xlsx'); showToast('Reporte Excel generado', 'success');
  } catch (err) { showToast('Error al generar Excel: ' + err.message, 'error'); }
}

/**
 * Genera un reporte en formato imagen PNG simulando PDF.
 * @param {Object} sections - Secciones a incluir en el reporte
 */
function generateReportPDF(sections) {
  if (typeof html2canvas === 'undefined') { showToast('Libreria html2canvas no disponible', 'error'); return; }
  showToast('Generando reporte como imagen PNG...', 'info');
  var reportDiv = document.createElement('div');
  reportDiv.style.cssText = 'position:fixed;top:0;left:0;width:1200px;padding:40px;background:#0a0e17;color:#fff;font-family:Segoe UI,sans-serif;z-index:9999;overflow:hidden;';
  var html = '<div style="text-align:center;margin-bottom:30px"><h1 style="color:#d4a017;font-size:28px">GESTION DE OPERATIVIDAD</h1><h2 style="color:#fff;font-size:20px">Direccion Regional Central del Distrito Nacional Z45</h2></div>';
  if (sections.summary) {
    html += '<h3 style="color:#d4a017;border-bottom:2px solid #d4a017;padding-bottom:8px">Resumen Operativo</h3><table style="width:100%;border-collapse:collapse;margin-bottom:20px"><tr style="background:rgba(255,255,255,0.05)"><th style="padding:8px;text-align:left;color:#b0b0b0">Indicador</th><th style="padding:8px;text-align:right;color:#118dff">S1</th><th style="padding:8px;text-align:right;color:#d4a017">S2</th><th style="padding:8px;text-align:right;color:#61d800">Cambio</th></tr>';
    for (var i = 0; i < PRIORITY_INDICATORS.length; i++) { var ind = PRIORITY_INDICATORS[i]; var s1 = getS1(ind.id), s2 = getS2(ind.id); var pct = pctChange(s1, s2); var color = pct >= 0 ? '#61d800' : '#fd625e'; html += '<tr style="border-bottom:1px solid rgba(255,255,255,0.05)"><td style="padding:6px">' + ind.label + '</td><td style="padding:6px;text-align:right">' + fmtNum(s1) + '</td><td style="padding:6px;text-align:right;font-weight:700;color:#d4a017">' + fmtNum(s2) + '</td><td style="padding:6px;text-align:right;color:' + color + '">' + fmtPct(pct) + '</td></tr>'; }
    html += '</table>';
  }
  html += '<div style="text-align:center;margin-top:30px;color:#606060;font-size:11px">Policia Nacional Dominicana \u2014 Generado: ' + new Date().toLocaleString('es-DO') + '</div>';
  reportDiv.innerHTML = html; document.body.appendChild(reportDiv);
  setTimeout(function() {
    html2canvas(reportDiv, { backgroundColor: '#0a0e17', scale: 2, useCORS: true, logging: false }).then(function(canvas) {
      document.body.removeChild(reportDiv); var link = document.createElement('a');
      link.download = 'Reporte-DN-Z45' + getExportFileSuffix() + '.png'; link.href = canvas.toDataURL('image/png'); link.click();
      showToast('Reporte PNG generado', 'success');
    }).catch(function(err) { document.body.removeChild(reportDiv); showToast('Error generando imagen PNG: ' + err.message, 'error'); });
  }, 500);
}

/**
 * Imprime el dashboard usando window.print() con el layout de impresion.
 * Muestra un toast y activa la impresion del navegador.
 */
function printReport() {
  showToast('Preparando reporte para impresion...', 'info');
  setTimeout(function() {
    window.print();
  }, 500);
}
