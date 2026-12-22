/* ================================================================
   UI UTILITIES — Toast notifications, theme, date display, shortcuts, URL state
   ================================================================ */

/**
 * Muestra una notificacion toast temporal en la pantalla.
 * @param {string} msg - Mensaje a mostrar
 * @param {string} [type='info'] - Tipo: 'success', 'error', 'info', 'warning'
 */
function showToast(msg, type) {
  type = type || 'info';
  var icons = { success: '\u2705', error: '\u274C', info: '\u2139\uFE0F', warning: '\u26A0\uFE0F' };
  var toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
  var icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = icons[type] || '\u2139\uFE0F';
  var text = document.createElement('span');
  text.textContent = String(msg == null ? '' : msg);
  toast.append(icon, text);
  document.body.appendChild(toast);
  setTimeout(function() {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(function() { if (toast.parentNode) toast.remove(); }, 300);
  }, 3000);
}

/**
 * Formatea una cadena de fecha en formato legible en espanol.
 * @param {string} dateStr - Cadena de fecha (YYYY-MM-DD o similar)
 * @returns {string} Fecha formateada (ej: "15 May 2026") o '--' si es invalida
 */
function formatDate(dateStr) {
  if (!dateStr) return '--';
  var d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  var months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
}

/**
 * Calcula las fechas automaticas de las semanas S1 y S2
 * basandose en la fecha actual (domingo a sabado).
 * @returns {{s1Start: string, s1End: string, s2Start: string, s2End: string, s1Label: string, s2Label: string}}
 */
function calculateAutoWeeks() {
  var today = new Date();
  var dayOfWeek = today.getDay();
  var s2End = new Date(today);
  if (dayOfWeek === 0) {
    s2End.setDate(today.getDate() - 1);
  } else {
    s2End.setDate(today.getDate() - dayOfWeek);
  }
  var s2Start = new Date(s2End);
  s2Start.setDate(s2End.getDate() - 6);
  var s1End = new Date(s2Start);
  s1End.setDate(s2Start.getDate() - 1);
  var s1Start = new Date(s1End);
  s1Start.setDate(s1End.getDate() - 6);
  function fmt(d) {
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }
  function fmtShort(d) {
    var m = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return d.getDate() + ' ' + m[d.getMonth()];
  }
  return {
    s1Start: fmt(s1Start), s1End: fmt(s1End),
    s2Start: fmt(s2Start), s2End: fmt(s2End),
    s1Label: fmtShort(s1Start) + ' al ' + fmtShort(s1End),
    s2Label: fmtShort(s2Start) + ' al ' + fmtShort(s2End)
  };
}

/**
 * Actualiza la visualizacion de fechas en la interfaz.
 * Si hay datos de Google Sheets, usa las etiquetas del servidor;
 * de lo contrario calcula las semanas automaticamente.
 */
function updateDateDisplay() {
  var w1 = document.getElementById('week1-display');
  var w2 = document.getElementById('week2-display');
  var hdr = document.getElementById('header-date-range');

  // If DATA has labels from Google Sheets, use those
  if (DATA && DATA.metadata && DATA.metadata.semana1_label && sheetsConnected) {
    if (w1) w1.textContent = 'Semana 1: ' + DATA.metadata.semana1_label;
    if (w2) w2.textContent = 'Semana 2: ' + DATA.metadata.semana2_label;
    if (hdr) hdr.textContent = DATA.metadata.semana1_label + '  \u2192  ' + DATA.metadata.semana2_label;
  } else {
    var weeks = calculateAutoWeeks();
    if (w1) w1.textContent = 'Semana 1: ' + weeks.s1Label;
    if (w2) w2.textContent = 'Semana 2: ' + weeks.s2Label;
    if (hdr) hdr.textContent = weeks.s1Label + '  \u2192  ' + weeks.s2Label;
  }
  // Update footer timestamp
  var footerTs = document.getElementById('footer-timestamp');
  if (footerTs) footerTs.textContent = new Date().toLocaleString('es-DO');
}

/**
 * Establece las fechas automaticas en los campos de entrada.
 * Prioriza los datos reales de Google Sheets sobre la fecha actual.
 */
function setAutoDates() {
  // If connected to Google Sheets with raw records, calculate from actual data
  if (rawSheetRecords.length > 0) {
    var dateList = [];
    for (var i = 0; i < rawSheetRecords.length; i++) {
      dateList.push(rawSheetRecords[i].date.getTime());
    }
    if (dateList.length > 0) {
      var maxTime = Math.max.apply(null, dateList);
      var maxDate = new Date(maxTime);
      var s2Sunday = new Date(maxDate);
      s2Sunday.setDate(maxDate.getDate() - maxDate.getDay());
      s2Sunday.setHours(0, 0, 0, 0);
      var s2Saturday = new Date(s2Sunday);
      s2Saturday.setDate(s2Sunday.getDate() + 6);
      s2Saturday.setHours(23, 59, 59, 999);
      var s1Sunday = new Date(s2Sunday);
      s1Sunday.setDate(s2Sunday.getDate() - 7);
      var s1Saturday = new Date(s1Sunday);
      s1Saturday.setDate(s1Sunday.getDate() + 6);
      s1Saturday.setHours(23, 59, 59, 999);

      function fmtAuto(d) {
        return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
      }
      var els = ['s1-start','s1-end','s2-start','s2-end'];
      var vals = [fmtAuto(s1Sunday), fmtAuto(s1Saturday), fmtAuto(s2Sunday), fmtAuto(s2Saturday)];
      for (var j = 0; j < els.length; j++) {
        var el = document.getElementById(els[j]);
        if (el) el.value = vals[j];
      }
      updateDateDisplay();
      return;
    }
  }
  // Fallback: use today-based calculation
  var weeks = calculateAutoWeeks();
  var els = ['s1-start','s1-end','s2-start','s2-end'];
  var vals = [weeks.s1Start, weeks.s1End, weeks.s2Start, weeks.s2End];
  for (var i = 0; i < els.length; i++) {
    var el = document.getElementById(els[i]);
    if (el) el.value = vals[i];
  }
  updateDateDisplay();
}

/**
 * Alterna entre tema oscuro y claro.
 */
function toggleTheme() { isDarkTheme = !isDarkTheme; applyTheme(isDarkTheme ? 'dark' : 'light'); }

/**
 * Aplica el tema especificado al dashboard y lo guarda en localStorage.
 * @param {string} theme - 'dark' o 'light'
 */
function applyTheme(theme) {
  var spThemeIcon = document.getElementById('sp-theme-icon');
  if (theme === 'light') { document.body.classList.add('light-theme'); isDarkTheme = false; if (spThemeIcon) spThemeIcon.className = 'fa-solid fa-sun'; }
  else { document.body.classList.remove('light-theme'); isDarkTheme = true; if (spThemeIcon) spThemeIcon.className = 'fa-solid fa-moon'; }
  try { localStorage.setItem('dn-z45-theme', theme); } catch(e) {}
  applyChartDefaults(); initCharts();
}

/**
 * Alterna el panel de notificaciones.
 */
function toggleNotifications() { var panel = document.getElementById('notif-panel'); if (!panel) return; panel.classList.toggle('open'); }

/**
 * Agrega una nueva notificacion a la lista.
 * @param {string} message - Mensaje de la notificacion
 * @param {string} [type='info'] - Tipo de notificacion
 */
function addNotification(message, type) { type = type || 'info'; notifications.unshift({ id: Date.now(), message: message, type: type, time: new Date(), read: false }); renderNotificationList(); updateSidePanelNotifDot(); }

/**
 * Marca todas las notificaciones como leidas.
 */
function clearNotifications() { for (var i = 0; i < notifications.length; i++) { notifications[i].read = true; } renderNotificationList(); updateSidePanelNotifDot(); showToast('Notificaciones marcadas como leidas', 'info'); }

/**
 * Elimina todas las notificaciones.
 */
function clearAllNotifications() { notifications = []; renderNotificationList(); updateSidePanelNotifDot(); showToast('Notificaciones eliminadas', 'info'); }

/**
 * Renderiza la lista de notificaciones en el panel.
 */
function escapeNotificationText(value) {
  var span = document.createElement('span');
  span.textContent = String(value == null ? '' : value);
  return span.innerHTML;
}

function renderNotificationList() {
  var listEl = document.getElementById('notif-list'); if (!listEl) return;
  if (notifications.length === 0) { listEl.innerHTML = '<div style="text-align:center;padding:20px;color:rgba(255,255,255,0.4)"><i class="fa-solid fa-bell-slash" style="font-size:24px;margin-bottom:8px;display:block"></i>Sin notificaciones</div>'; return; }
  var html = ''; var typeIcons = { info: 'fa-circle-info', warning: 'fa-triangle-exclamation', success: 'fa-circle-check', error: 'fa-circle-xmark' }; var typeColors = { info: '#118dff', warning: '#d4a017', success: '#61d800', error: '#fd625e' };
  for (var i = 0; i < Math.min(notifications.length, 20); i++) { var n = notifications[i]; var icon = typeIcons[n.type] || 'fa-circle-info'; var color = typeColors[n.type] || '#118dff'; html += '<div class="notif-item' + (n.read ? ' read' : '') + '"><i class="fa-solid ' + icon + '" style="color:' + color + '"></i><div class="notif-text">' + escapeNotificationText(n.message) + '</div><div class="notif-time">' + n.time.toLocaleTimeString('es-DO') + '</div></div>'; }
  listEl.innerHTML = html;
}

// --- Keyboard Shortcuts ---
/**
 * Muestra el modal de atajos de teclado.
 */
function showShortcuts() { var modal = document.getElementById('shortcuts-modal'); if (modal) { modal.style.display = 'flex'; modal.classList.add('active'); } }

/**
 * Cierra el modal de atajos de teclado.
 */
function closeShortcuts() { var modal = document.getElementById('shortcuts-modal'); if (modal) { modal.style.display = 'none'; modal.classList.remove('active'); } }

// --- URL State ---
/**
 * Guarda el estado actual del dashboard en la URL (departamento, fuente, busqueda).
 */
function saveStateToUrl() { try { var params = new URLSearchParams(); if (selectedDept !== 'ALL') params.set('dept', selectedDept); /* Source URLs and searches are not written to the address bar. */ var newUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : ''); window.history.replaceState({}, '', newUrl); } catch (e) {} }

/**
 * Carga el estado del dashboard desde los parametros de la URL.
 */
function loadStateFromUrl() { try { var params = new URLSearchParams(window.location.search); var dept = params.get('dept'); if (dept && DEPARTMENTS.indexOf(dept) !== -1) { selectedDept = dept; } /* Do not trust inbound source or search parameters; require user entry. */ if (params.has('sheets') || params.has('q')) { params.delete('sheets'); params.delete('q'); window.history.replaceState({}, '', window.location.pathname + (params.toString() ? '?' + params.toString() : '')); } } catch (e) {} }

