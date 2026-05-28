/* ================================================================
   APP INITIALIZATION — Keyboard shortcuts, initApp, DOMContentLoaded, mobile handlers
   ================================================================ */

/**
 * Inicializa los atajos de teclado del dashboard.
 * Escucha keydown en document con exclusion de inputs/textareas/selects.
 * Atajos: e=Excel, p=PDF, g=PPT, f=fullscreen, r=refresh, ?=shortcuts,
 * t=theme, Escape=close modals, 0-9=departments, /=focus search.
 */
function initKeyboardShortcuts() {
  document.addEventListener('keydown', function(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') { if (e.key === 'Escape') { e.target.blur(); } return; }
    switch(e.key.toLowerCase()) {
      case 'e': exportExcel(); break;
      case 'p': exportPDF(); break;
      case 'g': generatePPT(); break;
      case 'f': toggleFullscreen(); break;
      case 'r': refreshData(); break;
      case '?': showShortcuts(); break;
      case 't': toggleTheme(); break;
      case 'q': printReport(); break;
      case 'escape':
        closeShortcuts(); closeFullscreen(); closeReportModal();
        var notifPanel = document.getElementById('notif-panel');
        if (notifPanel) notifPanel.classList.remove('open');
        break;
      default:
        // Department shortcuts (0-9)
        if (e.key === '0') { filterByDepartment('ALL'); }
        else if (e.key >= '1' && e.key <= '9') { var idx = parseInt(e.key) - 1; if (idx < DEPARTMENTS.length) { filterByDepartment(DEPARTMENTS[idx]); } }
        else if (e.key === '/') { e.preventDefault(); var si = document.getElementById('search-input'); if (si) si.focus(); }
        break;
    }
  });
}

// --- Main Init ---
/**
 * Funcion principal de inicializacion de la aplicacion.
 * Carga datos, inicializa componentes y renderiza el dashboard.
 * Incluye manejo de errores de produccion.
 */
async function initApp() {
  try {
  // 1. Loading screen
  initLoadingScreen();

  // 2. Load state from URL
  loadStateFromUrl();

  // 3. Load data
  await loadData();

  // 4. Init particles
  initParticles();

  // 5. Init clock
  initClock();

  // 6. Init side panel
  initSidePanel();

  // 7. Init department sidebar
  renderDeptSidebar();

  // 8. Init countdown
  initCountdown();

  // 9. Init drag & drop
  initDragDrop();

  // 10. Set auto dates
  setAutoDates();

  // 11. Init GSAP animations
  initGSAPAnimations();

  // 12. Init scroll reveal
  initScrollReveal();

  // 13. Init dynamic effects (card tilt, glow pulse)
  initDynamicEffects();

  // 14. Init scroll handler (header compact)
  initScrollHandler();

  // 15. Init keyboard shortcuts
  initKeyboardShortcuts();

  // 16. Init double-click fullscreen
  initDoubleClickFullscreen();

  // 17. Update dashboard
  updateDashboard();

  // 18. Re-apply expand overlays after dashboard renders
  setTimeout(function() { addExpandOverlays(); }, 500);

  // 19. Welcome notification
  addNotification('Dashboard Operatividad DN Z45 inicializado', 'success');
  addNotification('Presiona ? para ver atajos de teclado', 'info');

  // 18. Update last-updated
  var luEl = document.getElementById('last-updated');
  if (luEl) luEl.textContent = new Date().toLocaleTimeString('es-DO');

  devLog('[DN Z45] Dashboard v10.0 initialized successfully');
  } catch (initError) {
    // Error boundary de produccion: mostrar mensaje amigable al usuario
    devWarn('[DN Z45] Error durante la inicializacion:', initError);
    var errorOverlay = document.createElement('div');
    errorOverlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(10,14,23,0.95);display:flex;align-items:center;justify-content:center;z-index:99999;color:#e8e8e8;font-family:Segoe UI,sans-serif;text-align:center;padding:40px';
    errorOverlay.innerHTML = '<div><div style="font-size:3rem;margin-bottom:20px">\uD83D\uDEE1\uFE0F</div><h2 style="font-size:1.5rem;color:#d4a017;margin-bottom:12px">Error de Inicializacion</h2><p style="color:rgba(255,255,255,0.6);max-width:400px;margin-bottom:20px">El dashboard no pudo iniciar correctamente. Por favor, recargue la pagina.</p><button onclick="location.reload()" style="padding:12px 24px;background:#d4a017;color:#000;border:none;border-radius:8px;font-size:1rem;cursor:pointer;font-weight:700">Recargar Pagina</button></div>';
    document.body.appendChild(errorOverlay);
    // Ocultar pantalla de carga si existe
    var loadingEl = document.getElementById('loading-overlay');
    if (loadingEl) loadingEl.classList.add('hidden');
  }
}

// --- Mobile Bottom Sheet Handler ---
/**
 * Cierra el bottom sheet de departamentos al tocar fuera de el.
 * Task ID: 5a — Mobile UX improvement
 */
document.addEventListener('click', function(e) {
  var deptSidebar = document.getElementById('dept-sidebar');
  var mobileToggle = document.querySelector('.dept-mobile-toggle');
  if (deptSidebar && deptSidebar.classList.contains('mobile-open')) {
    // Close if click is outside the sidebar and not on the toggle button
    if (!deptSidebar.contains(e.target) && (!mobileToggle || !mobileToggle.contains(e.target))) {
      deptSidebar.classList.remove('mobile-open');
    }
  }
});

// --- Bootstrap ---
/**
 * Punto de entrada principal. Espera a que el DOM este listo,
 * restaura el tema guardado e inicia la aplicacion.
 */
document.addEventListener('DOMContentLoaded', function() {
  // Restaurar tema guardado con persistencia completa (icono + clase)
  try {
    var savedTheme = localStorage.getItem('dn-z45-theme');
    if (savedTheme) {
      applyTheme(savedTheme);
    }
  } catch(e) {}
  initApp();
});
