# DN Z45 Dashboard

Dashboard ejecutivo y centro de comando operativo para la Dirección Central de Análisis y Documentación Delictiva, P.N. (Distrito Nacional Z45).

## 📌 Descripción general

Este proyecto es una aplicación web estática de alta visualización para monitorear indicadores operativos, comparar periodos semanales, filtrar por departamento y exportar reportes de gestión.

La interfaz está construida con HTML, CSS y JavaScript puro, con librerías externas para gráficos, exportación, animaciones y renderizado avanzado:

- **Chart.js** para visualizaciones de barras, líneas, donuts, radar, dispersión, polar y calor.
- **Font Awesome** para iconografía institucional.
- **PptxGenJS** para generación de presentaciones PowerPoint.
- **SheetJS (XLSX)** para exportación/importación de Excel.
- **html2canvas** para capturas/exportaciones visuales.
- **GSAP** (a través del entorno de la app) para animaciones de entrada.

El dashboard está pensado para operar como una aplicación de producción con datos locales, directamente desde Google Sheets o mediante caída a datos embebidos.

## 🧱 Estructura del proyecto

### Archivos principales
- `index.html`  
  Contiene la estructura del dashboard, layouts, overlays, modales, footer, secciones de visualización, tablas, ranking, heatmap, upload y elementos de UI completos.

- `serve.js`  
  Servidor HTTP simple que sirve el proyecto desde la raíz y expone la app en `http://localhost:3000`.

### Carpetas de assets
- `assets/logos/`  
  Logotipos institucionales (`logo-pn.png`, `logo-adl.png`).

### Carpetas de estilos
- `css/`  
  Archivos modularizados de estilos por dominio:
  - `variables.css`, `reset.css` → base visual y tema.
  - `animations.css`, `loading.css` → overlays, cargas, animaciones.
  - `header.css`, `sidebar.css`, `footer.css` → estructura global.
  - `filters.css`, `cards.css`, `charts.css`, `tables.css` → componentes del dashboard.
  - `modals.css`, `monitoring.css`, `incidence.css` → overlays, centro de monitoreo, modal de incidencias.
  - `utilities.css`, `enhancements.css` → mejoras de UX.
  - `responsive.css` → adaptabilidad móvil.

### Carpetas de datos
- `data/datos.json`  
  Dataset local de respaldo.

### Carpetas JavaScript
- `js/config.js`  
  Define constantes globales, indicadores, categorías, colores, estado compartido, calendario semanal y configuración base.

- `js/utils.js`  
  Utilidades generales: debounce, throttle, formateo numérico, cálculos de tendencia, helper de exportación, acceso a indicadores, animación de contadores.

- `js/ui-utils.js`  
  Notificaciones toast, toggles de tema, fechas, calendario semanal, panel de notificaciones, atajos, guardado de estado en la URL.

- `js/data.js`  
  Capa de datos. Carga desde Google Sheets (CSV/API), aplica parser robusto, re-agrega registros por semana, hace fallback a `data/datos.json` y a datos embebidos.

- `js/dashboard.js`  
  Renderiza el resumen ejecutivo, tarjetas prioritarias, KPI cards, filtros, ranking, tabla ejecutiva, snapshots y actualización general del dashboard.

- `js/charts.js`  
  Renderiza todos los gráficos con Chart.js, aplica temas, cambia vistas y reutiliza instancias de charts.

- `js/components.js`  
  Partículas animadas, pantalla de carga, reloj en vivo, panel lateral, barra lateral de departamentos, countdown, upload de archivos y drag & drop.

- `js/effects.js`  
  Efectos visuales: tilt sobre tarjetas, glow, animaciones GSAP, reveal al hacer scroll, ranking de departamentos y cálculo de puntuación.

- `js/fullscreen.js`  
  Vista completa de elementos, overlays de expansión, doble clic, modales de pantalla completa y vistas enriquecidas de indicadores.

- `js/export.js`  
  Exportación a CSV, JSON, Excel, imagen/PDF y generación de PowerPoint premium; también genera reportes y modales de exportación.

- `js/monitoring.js`  
  Centro de monitoreo operativo por departamento, overlay full-screen, KPI por depto., DEBI, tablas, análisis automático, gráficos por departamento y herramientas de exportación del panel.

- `js/incidence.js`  
  Modal de detalle de incidencias con análisis individual, graduación de tendencia y cierre con teclado.

- `js/app.js`  
  Inicialización final del dashboard, atajos de teclado, bootstrap al cargar DOM, manejo de errores y arranque del sistema.

## 🚀 Cómo funciona

### Flujo de inicialización
1. `index.html` carga las librerías externas y los scripts JavaScript en orden.
2. `js/config.js` define los indicadores, categorías, colores, estado global y constantes compartidas.
3. `js/utils.js`, `js/ui-utils.js` y `js/data.js` preparan utilidades, fechas y datos.
4. `js/dashboard.js`, `js/charts.js`, `js/components.js`, `js/effects.js` y `js/fullscreen.js` pintan la interfaz, animan y conectan interacciones.
5. `js/export.js`, `js/monitoring.js`, `js/incidence.js` agregan exportaciones, overlays, centro de monitoreo y paneles detallados.
6. `js/app.js` arranca todo en `DOMContentLoaded` y habilita atajos, reloj, load screen, filtros y refresco.

### Carga de datos
El proyecto soporta múltiples fuentes:

- **Google Sheets**: se conecta con una URL de Sheets, se opera por CSV con fallback al API.
- **Archivo local `data/datos.json`**: fallback inmediato.
- **Datos embebidos**: respaldo automático si no hay datos externos ni locales.

La capa de datos convierte filas en indicadores por departamento y los agrega en dos periodos semanales (`S1` y `S2`), permitiendo comparativas.

### Funcionalidades de la UI
- Resumen ejecutivo con badges animados y contadores.
- KPIs principales y métricas comparativas.
- Incidencias prioritarias con filtros por categoría.
- Gráficos dinámicos para diferentes vistas analíticas.
- Ranking de departamentos y mapa de calor operativo.
- Tabla ejecutiva detallada.
- Snapshot semanal.
- Importación masiva de Excel/CSV.
- Conexión a Google Sheets.
- Panel de notificaciones.
- Tema claro/oscuro.
- Centro de monitoreo operativo por departamento.
- Modales de detalle y pantalla completa.
- Exportación en CSV, Excel, PDF, PPT, imagen y reportes.

## 🛠️ Ejecución local

### Opción 1: Servidor Node.js
```bash
node serve.js
```

Abrir en el navegador:
- `http://localhost:3000`

### Opción 2: abrir directamente HTML
Puedes abrir `index.html` en un navegador, aunque algunas funciones (como la carga de datos desde rutas relativas o recursos estáticos) funcionan mejor con el servidor.

## 📦 Datos y formatos esperados

### Estructura de datos de Google Sheets
La app espera columnas como:
- `FECHA`
- `DEPARTAMENTO`
- indicadores como `ÓRDENES EJECUTADAS`, `ALLANAMIENTOS REALIZADOS`, `DETENIDOS OPERATIVOS`, `CONSULTA DE PERSONA`, etc.

### Importación manual
El upload acepta `.xlsx`, `.xls` o `.csv` con formato de indicador + valores por departamento para `S1` y `S2`.

## 🔧 Atajos de teclado

- `E` → Exportar Excel
- `P` → Exportar PDF/imagen
- `G` → Generar PowerPoint
- `F` → Pantalla completa
- `R` → Refrescar datos
- `?` → Mostrar atajos
- `T` → Cambiar tema
- `Q` → Imprimir reporte
- `Esc` → Cerrar modales
- `0-9` → Seleccionar departamento

## ✅ Resultado esperado

El dashboard presenta un entorno ejecutivo premium, con visualización avanzada de operatividad policial, comparación semanal, análisis automático por departamento, exportación de reportes y conexión flexible a datos externos o locales.
