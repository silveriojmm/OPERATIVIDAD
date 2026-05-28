/* ================================================================
   DATA LOADING — Google Sheets connection, CSV parsing, data aggregation, refresh
   ================================================================ */

// ═══════════════════════════════════════════════════════════
// ║  SECTION 4: DATA LOADING (Google Sheets, CSV, local)     ║
// ═══════════════════════════════════════════════════════════

/** ID por defecto del spreadsheet de Google Sheets para carga inicial. @type {string} */
var DEFAULT_SHEETS_ID = '1eahVeKqBCgpmXTQF3z9ES5I4E8kPK4YBHVJdgqldnFc';

/**
 * Conecta con una hoja de Google Sheets usando la URL proporcionada.
 * Valida el formato de la URL y extrae el ID del spreadsheet.
 */
function connectGoogleSheets() {
  var urlInput = document.getElementById('sheets-url');
  if (!urlInput || !urlInput.value.trim()) {
    showToast('Ingrese una URL de Google Sheets', 'error');
    return;
  }
  var url = urlInput.value.trim();
  var match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!match) {
    showToast('URL de Google Sheets no valida', 'error');
    return;
  }
  var spreadsheetId = match[1];
  sheetsUrl = url;
  showToast('Conectando con Google Sheets...', 'info');
  updateSheetsStatus(false, 'Conectando...');
  loadFromGoogleSheets(spreadsheetId);
}

/**
 * Carga datos desde Google Sheets usando CSV como metodo principal
 * y la API como respaldo.
 * @param {string} spreadsheetId - ID del spreadsheet de Google
 */
function loadFromGoogleSheets(spreadsheetId) {
  var csvUrl = 'https://docs.google.com/spreadsheets/d/' + spreadsheetId + '/gviz/tq?tqx=out:csv';
  fetch(csvUrl)
    .then(function(resp) {
      if (!resp.ok) throw new Error('CSV fetch failed: ' + resp.status);
      return resp.text();
    })
    .then(function(csvText) {
      if (csvText && csvText.length > 10) {
        var rows = parseCSV(csvText);
        if (rows && rows.length > 1) {
          var parsed = parseSheetsDataV2(rows);
          if (parsed && Object.keys(parsed.indicators).length > 0) {
            DATA = parsed;
            sheetsConnected = true;
            sheetsUrl = 'https://docs.google.com/spreadsheets/d/' + spreadsheetId + '/edit';
            updateSheetsStatus(true, 'Conectado');
            setAutoDates();
            updateDashboard();
            var urlInput = document.getElementById('sheets-url');
            if (urlInput) urlInput.value = sheetsUrl;
            showToast('Datos cargados desde Google Sheets (CSV)', 'success');
            startSheetsAutoRefresh(spreadsheetId);
            return;
          }
        }
      }
      throw new Error('CSV parse failed, trying API');
    })
    .catch(function() {
      fetch('/api/sheets?spreadsheetId=' + encodeURIComponent(spreadsheetId))
        .then(function(resp) {
          if (!resp.ok) throw new Error('Error al obtener datos: ' + resp.status);
          return resp.json();
        })
        .then(function(json) {
          if (json.rows && json.rows.length > 0) {
            var parsed = parseSheetsDataV2(json.rows);
            if (parsed && Object.keys(parsed.indicators).length > 0) {
              DATA = parsed;
              sheetsConnected = true;
              sheetsUrl = 'https://docs.google.com/spreadsheets/d/' + spreadsheetId + '/edit';
              updateSheetsStatus(true, 'Conectado');
              setAutoDates();
              updateDashboard();
              var urlInput = document.getElementById('sheets-url');
              if (urlInput) urlInput.value = sheetsUrl;
              showToast('Datos de Google Sheets cargados (API)', 'success');
              startSheetsAutoRefresh(spreadsheetId);
            } else {
              updateSheetsStatus(false, 'Sin datos validos');
              showToast('No se encontraron indicadores validos en la hoja', 'error');
            }
          } else {
            updateSheetsStatus(false, 'Sin datos');
            showToast('La hoja esta vacia o no se pudo leer', 'error');
          }
        })
        .catch(function(err) {
          sheetsConnected = false;
          updateSheetsStatus(false, 'Error de conexion');
          showToast('Error al conectar: ' + err.message, 'error');
        });
    });
}

/**
 * Analiza texto CSV manejando comillas y saltos de linea dentro de campos.
 * Parser caracter por caracter para soporte completo de RFC 4180.
 * @param {string} csvText - Texto CSV crudo
 * @returns {Array<Array<string>>} Matriz de filas y columnas
 */
function parseCSV(csvText) {
  var rows = [];
  var row = [];
  var inQuotes = false;
  var field = '';
  for (var i = 0; i < csvText.length; i++) {
    var ch = csvText[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < csvText.length && csvText[i + 1] === '"') {
          field += '"'; i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim());
        field = '';
      } else if (ch === '\r') {
        if (i + 1 < csvText.length && csvText[i + 1] === '\n') i++;
        row.push(field.trim());
        field = '';
        if (row.length > 0) rows.push(row);
        row = [];
      } else if (ch === '\n') {
        row.push(field.trim());
        field = '';
        if (row.length > 0) rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
  }
  row.push(field.trim());
  if (row.length > 0) rows.push(row);
  return rows;
}

// ═══════════════════════════════════════════════════════════
// ║  SECTION 5: DATA PARSING (V2 parser, CSV, aggregation)   ║
// ═══════════════════════════════════════════════════════════

var SHEETS_INDICATOR_MAP = [
  { headerSubstring: 'ÓRDENES EJECUTADAS', indicatorId: 'ordenes', excludeSubstring: 'POR' },
  { headerSubstring: 'ENVIADOS A LA FISCALÍA', indicatorId: 'fiscalia', excludeSubstring: 'ALERTA' },
  { headerSubstring: 'ALLANAMIENTOS REALIZADOS', indicatorId: 'allanamientos' },
  { headerSubstring: 'MANIFESTACIÓN / HUELGA', indicatorId: 'manifestaciones' },
  { headerSubstring: 'ARMA DE FUEGO OCUPADA', indicatorId: 'armas_fuego' },
  { headerSubstring: 'ARMA BLANCA OCUPADA', indicatorId: 'armas_blancas' },
  { headerSubstring: 'SUSTANCIAS CONTROLADAS OCUPADAS', indicatorId: 'sustancias' },
  { headerSubstring: 'PUNTO DE DROGA DESMANTELADO', indicatorId: 'puntos_droga' },
  { headerSubstring: 'BOCINAS', indicatorId: 'bocinas' },
  { headerSubstring: 'CASOS RESUELTO DICRIM', indicatorId: 'casos_resuelto_dicrim' },
  { headerSubstring: 'DETENIDOS OPERATIVOS', indicatorId: 'detenidos' },
  { headerSubstring: 'NH ENVIADOS A MIGRACIÓN', indicatorId: 'migracion' },
  { headerSubstring: 'PRÓFUGOS DEPURADOS', indicatorId: 'profugos' },
  { headerSubstring: 'VEHÍCULOS RECUPERADOS', indicatorId: 'vehiculos_rec' },
  { headerSubstring: 'MOTORES RECUPERADOS', indicatorId: 'motores_rec' },
  { headerSubstring: 'MOTORES RETENIDOS', indicatorId: 'motores_ret' },
  { headerSubstring: 'VEHÍCULOS RETENIDOS', indicatorId: 'vehiculos_ret' },
  { headerSubstring: 'TOTAL DE CONSULTAS', indicatorId: 'total_consultas' },
  { headerSubstring: 'CONSULTA DE VEHÍCULO', indicatorId: 'consulta_vehiculo' },
  { headerSubstring: 'CONSULTA DE ARMA', indicatorId: 'consulta_arma' },
  { headerSubstring: 'CONSULTA DE PERSONA', indicatorId: 'consulta_persona' }
];

/**
 * Convierte un valor de celda de Google Sheets a numero.
 * Maneja separadores de miles con coma.
 * @param {*} val - Valor de la celda
 * @returns {number} Numero parseado o 0 si es invalido
 */
function parseSheetNumber(val) {
  if (val === null || val === undefined || val === '') return 0;
  var str = String(val).trim();
  if (!str) return 0;
  str = str.replace(/,/g, '');
  var num = Number(str);
  return isNaN(num) ? 0 : num;
}

/**
 * Convierte un valor de fecha de Google Sheets (DD/M/YYYY) a objeto Date.
 * @param {*} val - Valor de fecha de la celda
 * @returns {Date|null} Objeto Date o null si es invalido
 */
function parseSheetDate(val) {
  if (!val) return null;
  var str = String(val).trim();
  if (!str) return null;
  var parts = str.split('/');
  if (parts.length !== 3) return null;
  var day = parseInt(parts[0], 10);
  var month = parseInt(parts[1], 10) - 1;
  var year = parseInt(parts[2], 10);
  if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
  if (year < 100) year += 2000;
  var d = new Date(year, month, day);
  if (isNaN(d.getTime())) return null;
  return d;
}

// NOTE: parseSheetsDataLegacy removed — unused since all call sites use parseSheetsDataV2 directly.

/**
 * Parser V2 para formato de filas por dia por departamento.
 * Detecta columnas dinamicamente y agrega datos por semana.
 * @param {Array<Array<string>>} rows - Filas del CSV
 * @returns {{metadata: Object, indicators: Object}|null} Datos parseados o null
 */
function parseSheetsDataV2(rows) {
  if (!rows || rows.length < 2) return null;

  var header = rows[0];

  // Dynamically find FECHA and DEPARTAMENTO columns
  var fechaCol = -1;
  var deptCol = -1;
  for (var h = 0; h < header.length; h++) {
    var hVal = String(header[h] || '').toUpperCase().trim();
    if (hVal === 'FECHA' || hVal.indexOf('FECHA') !== -1) fechaCol = h;
    if (hVal === 'DEPARTAMENTO' || hVal.indexOf('DEPARTAMENTO') !== -1) deptCol = h;
  }
  // Fallback to known positions (0-indexed)
  if (fechaCol === -1) fechaCol = 6;
  if (deptCol === -1) deptCol = 7;

  // Build column index map: indicatorId -> column index
  var colMap = {};
  for (var m = 0; m < SHEETS_INDICATOR_MAP.length; m++) {
    var mapping = SHEETS_INDICATOR_MAP[m];
    var foundCol = -1;
    for (var c = 0; c < header.length; c++) {
      var headerVal = String(header[c] || '').toUpperCase();
      if (headerVal.indexOf(mapping.headerSubstring.toUpperCase()) !== -1) {
        if (mapping.excludeSubstring && headerVal.indexOf(mapping.excludeSubstring.toUpperCase()) !== -1) {
          continue;
        }
        foundCol = c;
        break;
      }
    }
    if (foundCol !== -1) {
      colMap[mapping.indicatorId] = foundCol;
    }
  }

  // Fallback column positions (0-indexed) if dynamic detection missed any
  var fallbackPositions = {
    'ordenes': 31, 'fiscalia': 42, 'allanamientos': 47,
    'manifestaciones': 50, 'armas_fuego': 51, 'armas_blancas': 52,
    'sustancias': 54, 'puntos_droga': 55, 'bocinas': 56,
    'casos_resuelto_dicrim': 69, 'detenidos': 71, 'migracion': 73,
    'profugos': 75, 'vehiculos_rec': 89, 'motores_rec': 90,
    'motores_ret': 91, 'vehiculos_ret': 92, 'total_consultas': 108,
    'consulta_vehiculo': 105, 'consulta_arma': 106, 'consulta_persona': 107
  };
  for (var fb in fallbackPositions) {
    if (!colMap[fb]) {
      colMap[fb] = fallbackPositions[fb];
    }
  }

  // Parse all data rows: extract date, department, and indicator values
  var dateList = [];
  var rowRecords = [];

  for (var r = 1; r < rows.length; r++) {
    var row = rows[r];
    if (!row) continue;

    var dateVal = row[fechaCol];
    var deptVal = String(row[deptCol] || '').trim().toUpperCase();

    if (!dateVal || !deptVal) continue;

    var rowDate = parseSheetDate(dateVal);
    if (!rowDate) continue;

    // Normalize department name (C-1, C-2, etc.)
    var dept = null;
    for (var di = 0; di < DEPARTMENTS.length; di++) {
      if (deptVal === DEPARTMENTS[di] || deptVal.indexOf(DEPARTMENTS[di]) !== -1) {
        dept = DEPARTMENTS[di];
        break;
      }
    }
    if (!dept) continue;

    // Extract indicator values for this row
    var indicatorValues = {};
    for (var indId in colMap) {
      var colIdx = colMap[indId];
      indicatorValues[indId] = parseSheetNumber(row[colIdx]);
    }

    rowRecords.push({ date: rowDate, dept: dept, values: indicatorValues });
    dateList.push(rowDate.getTime());
  }

  if (rowRecords.length === 0) return null;

  // Store raw records globally for re-aggregation when date filter changes
  rawSheetRecords = rowRecords;

  // Determine week boundaries based on the most recent date in the data
  var maxTime = Math.max.apply(null, dateList);
  var maxDate = new Date(maxTime);

  // Week 2 (current) = the Sunday-to-Saturday week containing the max date
  var s2Sunday = new Date(maxDate);
  s2Sunday.setDate(maxDate.getDate() - maxDate.getDay());
  s2Sunday.setHours(0, 0, 0, 0);
  var s2Saturday = new Date(s2Sunday);
  s2Saturday.setDate(s2Sunday.getDate() + 6);
  s2Saturday.setHours(23, 59, 59, 999);

  // Week 1 (previous) = the week before
  var s1Sunday = new Date(s2Sunday);
  s1Sunday.setDate(s2Sunday.getDate() - 7);
  var s1Saturday = new Date(s1Sunday);
  s1Saturday.setDate(s1Sunday.getDate() + 6);
  s1Saturday.setHours(23, 59, 59, 999);

  return aggregateRecords(rowRecords, s1Sunday, s1Saturday, s2Sunday, s2Saturday);
}

/**
 * Agrega registros crudos por rango de fechas en semanas S1 y S2.
 * @param {Array<{date: Date, dept: string, values: Object}>} records - Registros crudos
 * @param {Date} s1Start - Inicio Semana 1
 * @param {Date} s1End - Fin Semana 1
 * @param {Date} s2Start - Inicio Semana 2
 * @param {Date} s2End - Fin Semana 2
 * @returns {{metadata: Object, indicators: Object}} Datos agregados
 */
function aggregateRecords(records, s1Start, s1End, s2Start, s2End) {
  function fmtShort2(d) {
    var ml = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return d.getDate() + ' ' + ml[d.getMonth()];
  }
  var s1Label = fmtShort2(s1Start) + ' al ' + fmtShort2(s1End);
  var s2Label = fmtShort2(s2Start) + ' al ' + fmtShort2(s2End);

  // Aggregate data: for each indicator, for each department, sum Week 1 and Week 2
  var indicators = {};
  for (var mi = 0; mi < SHEETS_INDICATOR_MAP.length; mi++) {
    var mapEntry = SHEETS_INDICATOR_MAP[mi];
    var indId2 = mapEntry.indicatorId;

    var indInfo2 = null;
    for (var pi = 0; pi < PRIORITY_INDICATORS.length; pi++) {
      if (PRIORITY_INDICATORS[pi].id === indId2) { indInfo2 = PRIORITY_INDICATORS[pi]; break; }
    }
    if (!indInfo2) continue;

    var deptAgg = {};
    for (var dj = 0; dj < DEPARTMENTS.length; dj++) {
      deptAgg[DEPARTMENTS[dj]] = [0, 0];
    }

    for (var ri = 0; ri < records.length; ri++) {
      var rec = records[ri];
      var recTime = rec.date.getTime();
      var weekIdx = -1;

      if (recTime >= s1Start.getTime() && recTime <= s1End.getTime()) {
        weekIdx = 0;
      } else if (recTime >= s2Start.getTime() && recTime <= s2End.getTime()) {
        weekIdx = 1;
      }

      if (weekIdx === -1) continue;

      var val = rec.values[indId2] || 0;
      if (deptAgg[rec.dept]) {
        deptAgg[rec.dept][weekIdx] += val;
      }
    }

    indicators[indId2] = { label: indInfo2.label, icon: indInfo2.icon, category: indInfo2.category, data: deptAgg };
  }

  return {
    metadata: {
      title: 'Gestion de Operatividad',
      subtitle: 'Direccion Regional Central del Distrito Nacional Z45',
      semana1_label: s1Label,
      semana2_label: s2Label,
      lastUpdated: new Date().toISOString()
    },
    indicators: indicators
  };
}

// NOTE: parseSheetsDataLegacy and parseSheetsData (deprecated wrapper) removed in production optimization.
// All call sites now use parseSheetsDataV2 directly.

/**
 * Actualiza los indicadores visuales de conexion a Google Sheets.
 * @param {boolean} connected - Si esta conectado o no
 * @param {string} message - Mensaje de estado
 */
function updateSheetsStatus(connected, message) {
  var iconEl = document.getElementById('sheets-connection-icon');
  var labelEl = document.getElementById('data-source-label');
  if (iconEl) {
    iconEl.innerHTML = connected ? '<i class="fa-solid fa-circle-check" style="color:#61d800"></i>' : '<i class="fa-solid fa-circle-xmark" style="color:#fd625e"></i>';
  }
  if (labelEl) {
    labelEl.innerHTML = connected ? '<i class="fa-solid fa-table" style="color:#0f9d58"></i> Origen: Google Sheets' : '<i class="fa-solid fa-database"></i> Origen: Datos locales';
  }
}

/**
 * Inicia la actualizacion automatica desde Google Sheets cada 2 horas.
 * @param {string} spreadsheetId - ID del spreadsheet
 */
function startSheetsAutoRefresh(spreadsheetId) {
  if (sheetsAutoRefreshTimer) clearInterval(sheetsAutoRefreshTimer);
  sheetsAutoRefreshTimer = setInterval(function() {
    devLog('[DN Z45] Auto-refreshing from Google Sheets...');
    var csvUrl = 'https://docs.google.com/spreadsheets/d/' + spreadsheetId + '/gviz/tq?tqx=out:csv';
    fetch(csvUrl)
      .then(function(resp) { return resp.ok ? resp.text() : Promise.reject('CSV fetch failed'); })
      .then(function(csvText) {
        var rows = parseCSV(csvText);
        if (rows && rows.length > 1) {
          var parsed = parseSheetsDataV2(rows);
          if (parsed && Object.keys(parsed.indicators).length > 0) {
            DATA = parsed; setAutoDates(); updateDashboard();
            showToast('Datos actualizados desde Google Sheets', 'success');
          }
        }
      })
      .catch(function() {
        devWarn('[DN Z45] Auto-refresh CSV failed, trying API fallback');
        fetch('/api/sheets?spreadsheetId=' + encodeURIComponent(spreadsheetId))
          .then(function(resp) { return resp.ok ? resp.json() : Promise.reject('API failed'); })
          .then(function(json) {
            if (json.rows && json.rows.length > 0) {
              var parsed = parseSheetsDataV2(json.rows);
              if (parsed && Object.keys(parsed.indicators).length > 0) {
                DATA = parsed; setAutoDates(); updateDashboard();
                showToast('Datos actualizados (API)', 'success');
              }
            }
          })
          .catch(function() { devWarn('[DN Z45] Auto-refresh failed completely'); });
      });
  }, 2 * 60 * 60 * 1000);
}

/**
 * Carga datos del dashboard desde multiples fuentes con fallback:
 * 1. Google Sheets CSV, 2. Google Sheets API, 3. datos.json local, 4. datos embebidos.
 * @returns {Promise<void>}
 */
async function loadData() {
  var sheetsId = DEFAULT_SHEETS_ID;
  if (sheetsConnected && sheetsUrl) {
    var match = sheetsUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (match) sheetsId = match[1];
  }
  try {
    var csvUrl = 'https://docs.google.com/spreadsheets/d/' + sheetsId + '/gviz/tq?tqx=out:csv';
    var csvResp = await fetch(csvUrl);
    if (csvResp.ok) {
      var csvText = await csvResp.text();
      if (csvText && csvText.length > 10) {
        var csvRows = parseCSV(csvText);
        if (csvRows && csvRows.length > 1) {
          var csvParsed = parseSheetsDataV2(csvRows);
          if (csvParsed && Object.keys(csvParsed.indicators).length > 0) {
            DATA = csvParsed; sheetsConnected = true;
            sheetsUrl = 'https://docs.google.com/spreadsheets/d/' + sheetsId + '/edit';
            updateSheetsStatus(true, 'Conectado');
            var urlInput = document.getElementById('sheets-url');
            if (urlInput) urlInput.value = sheetsUrl;
            setAutoDates();  // Sync date inputs with actual data range
            showToast('Datos cargados desde Google Sheets', 'success');
            startSheetsAutoRefresh(sheetsId); return;
          }
        }
      }
    }
  } catch (e) { devWarn('Google Sheets CSV fetch failed, trying API fallback'); }
  try {
    var resp = await fetch('/api/sheets?spreadsheetId=' + encodeURIComponent(sheetsId));
    if (resp.ok) {
      var json = await resp.json();
      if (json.rows && json.rows.length > 0) {
        var parsed = parseSheetsDataV2(json.rows);
        if (parsed && Object.keys(parsed.indicators).length > 0) {
          DATA = parsed; sheetsConnected = true;
          sheetsUrl = 'https://docs.google.com/spreadsheets/d/' + sheetsId + '/edit';
          updateSheetsStatus(true, 'Conectado');
          var urlInput2 = document.getElementById('sheets-url');
          if (urlInput2) urlInput2.value = sheetsUrl;
          setAutoDates();  // Sync date inputs with actual data range
          showToast('Datos cargados desde Google Sheets (API)', 'success');
          startSheetsAutoRefresh(sheetsId); return;
        }
      }
    }
  } catch (e) { devWarn('Google Sheets API fetch failed, falling back to local data'); }
  try {
    var resp2 = await fetch('data/datos.json');
    if (resp2.ok) {
      DATA = await resp2.json();
      updateSheetsStatus(false, 'Datos locales');
      showToast('Datos cargados correctamente (local)', 'success'); return;
    }
  } catch (e) { devWarn('Could not load datos.json, using embedded data'); }
  DATA = getEmbeddedData();
  updateSheetsStatus(false, 'Datos embebidos');
}

/**
 * Genera datos embebidos de respaldo usando numeros pseudo-aleatorios con semilla.
 * @returns {{metadata: Object, indicators: Object}} Datos de respaldo
 */
function getEmbeddedData() {
  var data = {
    metadata: { title: 'Gestion de Operatividad', subtitle: 'Direccion Regional Central del Distrito Nacional Z45', semana1_label: 'Semana 1', semana2_label: 'Semana 2', lastUpdated: new Date().toISOString() },
    indicators: {}
  };
  var ranges = {
    ordenes: [80,200], profugos: [15,50], fiscalia: [40,120], allanamientos: [8,35],
    armas_fuego: [10,40], armas_blancas: [20,60], puntos_droga: [15,50], sustancias: [30,80],
    detenidos: [60,180], migracion: [30,80], bocinas: [15,45], motores_rec: [8,30],
    motores_ret: [5,20], vehiculos_ret: [8,25], vehiculos_rec: [5,20], manifestaciones: [0,5],
    total_consultas: [1200,3000], casos_resuelto_dicrim: [5,25],
    consulta_vehiculo: [400,1200], consulta_arma: [200,600], consulta_persona: [300,800]
  };
  var icons = {
    ordenes: 'fa-solid fa-gavel', profugos: 'fa-solid fa-user-slash', fiscalia: 'fa-solid fa-building-columns',
    allanamientos: 'fa-solid fa-door-open', armas_fuego: 'fa-solid fa-gun', armas_blancas: 'fa-solid fa-scissors',
    puntos_droga: 'fa-solid fa-pills', sustancias: 'fa-solid fa-flask', detenidos: 'fa-solid fa-handcuffs',
    migracion: 'fa-solid fa-passport', bocinas: 'fa-solid fa-volume-high', motores_rec: 'fa-solid fa-motorcycle',
    motores_ret: 'fa-solid fa-motorcycle', vehiculos_ret: 'fa-solid fa-car', vehiculos_rec: 'fa-solid fa-car-rear',
    manifestaciones: 'fa-solid fa-bullhorn', total_consultas: 'fa-solid fa-desktop', casos_resuelto_dicrim: 'fa-solid fa-scale-balanced',
    consulta_vehiculo: 'fa-solid fa-car', consulta_arma: 'fa-solid fa-gun', consulta_persona: 'fa-solid fa-user-check'
  };
  function seededRand(seed) { return function() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  var ids = Object.keys(ranges);
  for (var idx = 0; idx < ids.length; idx++) {
    var id = ids[idx]; var deptData = {};
    for (var di = 0; di < DEPARTMENTS.length; di++) {
      var dept = DEPARTMENTS[di];
      var r1 = seededRand(idx * 17 + di * 13 + 42);
      var r2 = seededRand(idx * 23 + di * 19 + 77);
      var range = ranges[id];
      deptData[dept] = [Math.round(range[0] + r1() * (range[1] - range[0])), Math.round(range[0] + r2() * (range[1] - range[0]))];
    }
    var indInfo = null;
    for (var j = 0; j < PRIORITY_INDICATORS.length; j++) { if (PRIORITY_INDICATORS[j].id === id) { indInfo = PRIORITY_INDICATORS[j]; break; } }
    data.indicators[id] = { label: indInfo ? indInfo.label : id, icon: icons[id] || 'fa-solid fa-chart-bar', category: indInfo ? indInfo.category : 'operaciones', data: deptData };
  }
  return data;
}

/**
 * Refresca los datos del dashboard desde la fuente actual con manejo de errores.
 */
function refreshData() {
  showToast('Actualizando datos...', 'info');
  loadData().then(function() {
    updateDashboard(); countdownSeconds = 7200;
    var luEl = document.getElementById('last-updated');
    if (luEl) luEl.textContent = new Date().toLocaleTimeString('es-DO');
    showToast('Datos actualizados', 'success');
  }).catch(function(err) {
    devWarn('Error al refrescar datos: ' + (err ? err.message : 'unknown'));
    showToast('Error al actualizar datos', 'error');
  });
}

