/* ================================================================
   UTILITIES — Helper functions: debounce, throttle, formatters, DOM cache, data accessors
   ================================================================ */

// ═══════════════════════════════════════════════════════════
// ║  SECTION 1: CONFIG & CONSTANTS                          ║
// ═══════════════════════════════════════════════════════════

/**
 * Crea una funcion debounce que retrasa la ejecucion hasta que
 * pase el tiempo especificado sin llamadas adicionales.
 * @param {Function} fn - Funcion a debounce
 * @param {number} delay - Milisegundos de espera
 * @returns {Function} Funcion con debounce aplicado
 */
function debounce(fn, delay) {
  var timer = null;
  return function() {
    var boundArgs = arguments;
    if (timer) clearTimeout(timer);
    timer = setTimeout(function() { fn.apply(null, boundArgs); }, delay);
  };
}

/**
 * Crea una funcion throttle que ejecuta como maximo una vez
 * cada delay milisegundos.
 * @param {Function} fn - Funcion a throttle
 * @param {number} delay - Milisegundos minimos entre ejecuciones
 * @returns {Function} Funcion con throttle aplicado
 */
function throttle(fn, delay) {
  var lastCall = 0;
  return function() {
    var now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      fn.apply(this, arguments);
    }
  };
}

/**
 * Registro centralizado de consultas DOM frecuentes.
 * Evita busquedas repetidas del mismo elemento.
 * @type {Object<string, Element>}
 */
var _domCache = {};

/**
 * Obtiene un elemento del DOM con cache.
 * La cache se invalida automaticamente en cada actualizacion del dashboard.
 * @param {string} id - ID del elemento a buscar
 * @returns {Element|null} Elemento encontrado o null
 */
function $(id) {
  if (!_domCache[id]) {
    _domCache[id] = document.getElementById(id);
  }
  return _domCache[id];
}

/**
 * Limpia la cache de elementos DOM. Llamar despues de
 * operaciones que modifican el DOM significativamente.
 */
function clearDomCache() {
  _domCache = {};
}

/**
 * Registro auxiliar para logging condicional.
 * Solo muestra mensajes cuando DEV_MODE es true.
 * @param {...*} args - Argumentos para console.log
 */
function devLog() {
  if (DEV_MODE) console.log.apply(console, arguments);
}

/**
 * Registro auxiliar para advertencias condicionales.
 * Solo muestra mensajes cuando DEV_MODE es true.
 * @param {...*} args - Argumentos para console.warn
 */
function devWarn() {
  if (DEV_MODE) console.warn.apply(console, arguments);
}

// ═══════════════════════════════════════════════════════════
// ║  SECTION 2: STATE MANAGEMENT                            ║
// ═══════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════
// ║  SECTION 3: UTILITIES (formatters, DOM cache, trends)    ║
// ═══════════════════════════════════════════════════════════
/**
 * Calcula el porcentaje de cambio entre dos valores.
 * @param {number} s1 - Valor del periodo anterior (Semana 1)
 * @param {number} s2 - Valor del periodo actual (Semana 2)
 * @returns {number} Porcentaje de cambio (positivo = aumento, negativo = disminucion)
 */
function pctChange(s1, s2) {
  if (s1 === 0 && s2 === 0) return 0;
  if (s1 === 0) return 100;
  return ((s2 - s1) / s1) * 100;
}

/**
 * Formatea un numero usando Intl.NumberFormat para locale dominicano.
 * Reutiliza la instancia _numberFormatter para mejor rendimiento.
 * @param {number} n - Numero a formatear
 * @returns {string} Numero formateado (ej: "1,234")
 */
function fmtNum(n) {
  if (typeof n !== 'number') return n;
  return _numberFormatter.format(n);
}

/**
 * Formatea un porcentaje con signo y un decimal.
 * @param {number} n - Porcentaje a formatear
 * @returns {string} Porcentaje formateado (ej: "+12.3%" o "-5.6%")
 */
function fmtPct(n) {
  if (n === 0) return '0.0%';
  return (n >= 0 ? '+' : '') + n.toFixed(1) + '%';
}

/**
 * Determina la clase CSS de tendencia segun el porcentaje.
 * @param {number} pct - Porcentaje de cambio
 * @returns {string} 'up', 'down' o 'neutral'
 */
function trendClass(pct) {
  if (pct > 0) return 'up';
  if (pct < 0) return 'down';
  return 'neutral';
}

/**
 * Devuelve una flecha Unicode segun la tendencia.
 * @param {number} pct - Porcentaje de cambio
 * @returns {string} Flecha ▲, ▼ o ━
 */
function trendArrow(pct) {
  if (pct > 0) return '\u25B2';
  if (pct < 0) return '\u25BC';
  return '\u2501';
}

/**
 * Devuelve la clase CSS de tendencia completa para estilos.
 * @param {number} pct - Porcentaje de cambio
 * @returns {string} 'trend-up', 'trend-down' o 'trend-neutral'
 */
function trendLabel(pct) {
  if (pct > 0) return 'trend-up';
  if (pct < 0) return 'trend-down';
  return 'trend-neutral';
}

/**
 * Formatea un valor de cambio manejando casos especiales.
 * @param {number} val - Valor de cambio a formatear
 * @returns {string} Cambio formateado, 'Nuevo'/'Eliminado' para infinitos
 */
function formatChange(val) {
  if (val === 0) return '0.0%';
  if (!isFinite(val)) return val > 0 ? 'Nuevo' : 'Eliminado';
  return fmtPct(val);
}

/**
 * Genera un sufijo de nombre de archivo con el departamento y rango de fechas activos.
 * Formato: _DEPT_START_to_END (ej: "_C-1_2026-05-17_to_2026-05-30")
 * @returns {string} Sufijo para nombre de archivo
 */
function getExportFileSuffix() {
  var dept = selectedDept === 'ALL' ? 'ALL' : selectedDept;
  var s1Start = document.getElementById('s1-start');
  var s2End = document.getElementById('s2-end');
  var startStr = s1Start && s1Start.value ? s1Start.value : new Date().toISOString().split('T')[0];
  var endStr = s2End && s2End.value ? s2End.value : new Date().toISOString().split('T')[0];
  return '_' + dept + '_' + startStr + '_to_' + endStr;
}

/**
 * Obtiene los datos de un indicador especifico.
 * @param {string} indId - ID del indicador
 * @returns {Object|null} Datos del indicador por departamento y semana, o null
 */
function getIndicatorData(indId) {
  if (!DATA || !DATA.indicators[indId]) return null;
  return DATA.indicators[indId].data;
}

/**
 * Suma los valores de un indicador para los departamentos seleccionados.
 * @param {string} indId - ID del indicador
 * @param {number} weekIdx - Indice de semana (0=S1, 1=S2)
 * @returns {number} Suma agregada del indicador
 */
function getAggregated(indId, weekIdx) {
  var d = getIndicatorData(indId);
  if (!d) return 0;
  var depts = selectedDept === 'ALL' ? DEPARTMENTS : [selectedDept];
  var sum = 0;
  for (var i = 0; i < depts.length; i++) {
    if (d[depts[i]]) sum += d[depts[i]][weekIdx] || 0;
  }
  return sum;
}

/**
 * Obtiene el valor agregado de la Semana 1 para un indicador.
 * @param {string} indId - ID del indicador
 * @returns {number} Valor agregado S1
 */
function getS1(indId) { return getAggregated(indId, 0); }

/**
 * Obtiene el valor agregado de la Semana 2 para un indicador.
 * @param {string} indId - ID del indicador
 * @returns {number} Valor agregado S2
 */
function getS2(indId) { return getAggregated(indId, 1); }

/**
 * Obtiene el valor de un indicador para un departamento y semana especificos.
 * @param {string} indId - ID del indicador
 * @param {string} dept - Departamento (ej: 'C-1')
 * @param {number} weekIdx - Indice de semana (0=S1, 1=S2)
 * @returns {number} Valor del indicador
 */
function getDeptValue(indId, dept, weekIdx) {
  var d = getIndicatorData(indId);
  if (!d || !d[dept]) return 0;
  return d[dept][weekIdx] || 0;
}

/**
 * Anima un contador numerico desde 0 hasta el valor objetivo usando requestAnimationFrame.
 * Incluye cancelacion de animaciones previas en el mismo elemento para evitar conflictos.
 * Usa easing cubico para una transicion suave.
 * @param {Element} el - Elemento DOM donde mostrar el contador
 * @param {number} target - Valor objetivo al que animar
 * @param {number} [duration=1200] - Duracion de la animacion en ms
 */
function animateCounter(el, target, duration) {
  duration = duration || 1200;
  // Cancelar animacion previa en este elemento si existe
  var elId = el.dataset.rafId;
  if (elId && _rafIds[elId]) {
    cancelAnimationFrame(_rafIds[elId]);
    delete _rafIds[elId];
  }
  var start = 0;
  var startTime = performance.now();
  var newId = String(Date.now()) + '_' + String(Math.random()).slice(2, 8);
  el.dataset.rafId = newId;
  function step(now) {
    var elapsed = now - startTime;
    var progress = Math.min(elapsed / duration, 1);
    // Easing cubico suave (ease-out)
    var eased = 1 - Math.pow(1 - progress, 3);
    var current = Math.round(start + (target - start) * eased);
    el.textContent = fmtNum(current);
    if (progress < 1) {
      _rafIds[newId] = requestAnimationFrame(step);
    } else {
      delete _rafIds[newId];
    }
  }
  _rafIds[newId] = requestAnimationFrame(step);
}

