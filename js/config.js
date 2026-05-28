/* ================================================================
   CONFIG & CONSTANTS — Global configuration, shared state, and color/indicator definitions
   ================================================================ */

/* ================================================================
   OPERATIVIDAD DN Z45 — DASHBOARD JAVASCRIPT v2.0
   Policia Nacional Dominicana — Centro de Comando Tactico
   Chart.js 4 + PptxGenJS + XLSX + GSAP — Premium Executive Dashboard
   Optimizado para produccion — JSDoc, debounce, rAF, error boundary
   ================================================================ */

/**
 * Modo desarrollo — solo se muestran console.log/warn cuando es true.
 * En produccion debe ser false para limpiar la consola.
 * @type {boolean}
 */
var DEV_MODE = false;

/**
 * Registro auxiliar para cancelar animaciones requestAnimationFrame
 * @type {Object<number, number>}
 */
var _rafIds = {};

/**
 * Formateador de numeros para locale dominicano (es-DO)
 * Reutiliza la instancia para evitar creaciones repetidas.
 * @type {Intl.NumberFormat}
 */
var _numberFormatter = new Intl.NumberFormat('es-DO');

var DATA = null;
var selectedDept = 'ALL';
var chartInstances = {};
var countdownSeconds = 7200;
var sortCol = null;
var sortAsc = true;
var notifications = [];
var isDarkTheme = true;
var countdownInterval = null;
var sheetsConnected = false;
var sheetsUrl = '';
var sheetsAutoRefreshTimer = null;
var reportSelectedDept = 'ALL';
var reportSelectedFormat = 'excel';
var scrollRevealObserver = null;
var glowPulseTimer = null;
/**
 * Filtro de categoria activo para los chips de indicadores.
 * 'ALL' muestra todos, cualquier otro valor filtra por categoria.
 * @type {string}
 */
var activeCategoryFilter = 'ALL';
/**
 * Bandera para evitar notificacion de 30s duplicada por ciclo de countdown.
 * @type {boolean}
 */
var countdown30sNotified = false;
/**
 * Registros crudos de Google Sheets almacenados para re-agregacion
 * cuando el usuario cambia el filtro de fechas.
 * @type {Array<{date: Date, dept: string, values: Object}>}
 */
var rawSheetRecords = [];

var DEPARTMENTS = ['C-1','C-2','C-3','C-4','C-5','C-6','C-7','C-8','C-9'];

var DEPT_COLORS = {
  'C-1': '#118dff', 'C-2': '#d4a017', 'C-3': '#61d800',
  'C-4': '#fd625e', 'C-5': '#a669c2', 'C-6': '#00b7c3',
  'C-7': '#f59e0b', 'C-8': '#ef4444', 'C-9': '#8b5cf6'
};

var PRIORITY_INDICATORS = [
  { id: 'ordenes', label: 'Ordenes ejecutadas', icon: 'fa-solid fa-gavel', category: 'legal' },
  { id: 'profugos', label: 'Profugos depurados', icon: 'fa-solid fa-user-slash', category: 'legal' },
  { id: 'fiscalia', label: 'Enviados a fiscalia', icon: 'fa-solid fa-building-columns', category: 'legal' },
  { id: 'allanamientos', label: 'Allanamientos realizados', icon: 'fa-solid fa-door-open', category: 'operaciones' },
  { id: 'armas_fuego', label: 'Armas de fuego ocupadas', icon: 'fa-solid fa-gun', category: 'decomisos' },
  { id: 'armas_blancas', label: 'Armas blancas ocupadas', icon: 'fa-solid fa-scissors', category: 'decomisos' },
  { id: 'puntos_droga', label: 'Puntos de droga desmantelados', icon: 'fa-solid fa-pills', category: 'decomisos' },
  { id: 'sustancias', label: 'Sustancias controladas ocupadas', icon: 'fa-solid fa-flask', category: 'decomisos' },
  { id: 'detenidos', label: 'Detenidos operativos', icon: 'fa-solid fa-handcuffs', category: 'operaciones' },
  { id: 'migracion', label: 'Nac. haitianos enviados a migracion', icon: 'fa-solid fa-passport', category: 'operaciones' },
  { id: 'bocinas', label: 'Bocinas cont. sonica ocupadas', icon: 'fa-solid fa-volume-high', category: 'operaciones' },
  { id: 'motores_rec', label: 'Motores recuperados', icon: 'fa-solid fa-motorcycle', category: 'vehiculos' },
  { id: 'motores_ret', label: 'Motores retenidos', icon: 'fa-solid fa-motorcycle', category: 'vehiculos' },
  { id: 'vehiculos_ret', label: 'Vehiculos retenidos', icon: 'fa-solid fa-car', category: 'vehiculos' },
  { id: 'vehiculos_rec', label: 'Vehiculos recuperados', icon: 'fa-solid fa-car-rear', category: 'vehiculos' },
  { id: 'manifestaciones', label: 'Manifestaciones / huelgas', icon: 'fa-solid fa-bullhorn', category: 'eventos' },
  { id: 'total_consultas', label: 'Total consultas DEBI', icon: 'fa-solid fa-desktop', category: 'consultas' },
  { id: 'consulta_vehiculo', label: 'Consulta de Vehículo DEBI', icon: 'fa-solid fa-car', category: 'consultas' },
  { id: 'consulta_arma', label: 'Consulta de Arma DEBI', icon: 'fa-solid fa-gun', category: 'consultas' },
  { id: 'consulta_persona', label: 'Consulta de Persona DEBI', icon: 'fa-solid fa-user-check', category: 'consultas' },
  { id: 'casos_resuelto_dicrim', label: 'Casos resueltos DICRIM', icon: 'fa-solid fa-scale-balanced', category: 'legal' }
];

var CATEGORY_COLORS = {
  legal: { bg: '9C27B0', text: 'FFFFFF', label: 'Legal/Fiscalia', css: '#9c27b0' },
  operaciones: { bg: '118DFF', text: 'FFFFFF', label: 'Operaciones', css: '#118dff' },
  decomisos: { bg: 'D4A017', text: '000000', label: 'Decomisos', css: '#d4a017' },
  vehiculos: { bg: 'A669C2', text: 'FFFFFF', label: 'Vehiculos', css: '#a669c2' },
  eventos: { bg: 'FD625E', text: 'FFFFFF', label: 'Eventos', css: '#fd625e' },
  consultas: { bg: '00B7C3', text: 'FFFFFF', label: 'Consultas DEBI', css: '#00b7c3' }
};

/** Colores de graficos estilo Power BI. @type {Object} */
var CHART_COLORS = { s1: 'rgba(17,141,255,0.8)', s1bg: 'rgba(17,141,255,0.15)', s2: 'rgba(212,160,23,0.8)', s2bg: 'rgba(212,160,23,0.15)', green: 'rgba(97,216,0,0.8)', red: 'rgba(253,98,94,0.8)', purple: 'rgba(166,105,194,0.8)', teal: 'rgba(0,183,195,0.8)', grid: 'rgba(255,255,255,0.04)', text: 'rgba(255,255,255,0.5)' };
/** Opciones por defecto de Chart.js estilo Power BI. @type {Object} */
var CHART_DEFAULTS = {
  responsive: true, maintainAspectRatio: false, animation: { duration: 800, easing: 'easeOutQuart' },
  plugins: {
    legend: { position: 'top', labels: { color: 'rgba(255,255,255,0.55)', font: { size: 11, family: 'Segoe UI', weight: '600' }, padding: 16, usePointStyle: true, pointStyleWidth: 10 } },
    tooltip: { backgroundColor: 'rgba(10,14,23,0.96)', borderColor: 'rgba(212,160,23,0.25)', borderWidth: 1, titleColor: '#d4a017', bodyColor: '#e8e8e8', padding: 14, cornerRadius: 10, titleFont: { size: 12, weight: 'bold', family: 'Segoe UI' }, bodyFont: { size: 11, family: 'Segoe UI' }, displayColors: true, boxPadding: 6, boxShadow: '0 4px 16px rgba(0,0,0,0.4)' }
  },
  scales: { x: { ticks: { color: 'rgba(255,255,255,0.45)', font: { size: 10, family: 'Segoe UI' } }, grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false, lineWidth: 0.5 }, border: { display: false } }, y: { ticks: { color: 'rgba(255,255,255,0.45)', font: { size: 10, family: 'Segoe UI' } }, grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false, lineWidth: 0.5 }, border: { display: false } } }
};

