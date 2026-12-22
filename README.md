# Operatividad · Dashboard de indicadores

Aplicación web estática de visualización de indicadores y comparación de resultados entre períodos, orientada al análisis de información agregada. Esta documentación explica una recreación **con datos sintéticos**, no procesos ni información institucional.

## Arquitectura y tecnologías

- **HTML5:** estructura semántica de la interfaz.
- **CSS3:** diseño modular, temas claro/oscuro, tarjetas, tablas, gráficos y adaptación.
- **JavaScript:** procesamiento de información agregada, filtros, interacción, gráficos y exportaciones.
- **Node.js:** servidor HTTP de desarrollo. Chart.js proporciona visualizaciones; SheetJS, PptxGenJS y html2canvas apoyan exportaciones.

| Componente | Función |
| --- | --- |
| `index.html` | Interfaz principal |
| `css/` | Estilos y temas |
| `js/` | Interfaz, gráficos, procesamiento y exportación |
| `assets/` | Recursos visuales |
| `serve.js` | Servidor local de desarrollo |

## CSS explicado

`variables.css` centraliza tokens como `--bg`, `--accent-blue`, `--accent-gold`, `--text-primary` y `--text-muted`, además de bordes, radios, sombras y transiciones. Editar los tokens permite mantener coherencia entre los componentes. `reset.css` normaliza los estilos base. `header.css`, `sidebar.css` y `footer.css` estructuran la página; `filters.css`, `cards.css`, `charts.css`, `tables.css` y `modals.css` controlan componentes. `animations.css`, `loading.css`, `utilities.css` y `enhancements.css` completan estados e interacción.

`cards.css` utiliza CSS Grid con configuraciones de 3, 4 y 6 columnas y `repeat(auto-fill,minmax(280px,1fr))`; distintas barras y módulos usan Flexbox. `responsive.css` contempla anchos de hasta 1200, 900, 768 y 480 px, los rangos 768–1023 y 1024–1439 y 1440 px en adelante. Incorpora preferencias de movimiento reducido e impresión.

Para recrear: establecer primero las variables, crear componentes independientes, ajustar la rejilla por ancho de pantalla y comprobar contraste, navegación por teclado, tablas y estado de carga.

## Requisitos y ejecución

Usar un navegador actualizado y Node.js. Evaluar únicamente una copia de demostración depurada, sin datos, recursos, conectores o configuraciones institucionales. Desde la raíz de esa copia ejecutar:

```sh
node serve.js
```

Abrir http://localhost:3000. Finalizar con Ctrl+C. No utilizar el servidor como servicio público de producción.

### Recrear una demostración
1. Crear una copia independiente de la estructura de interfaz.
2. Preparar datos ficticios con columnas genéricas período, categoría y valor.
3. Implementar filtros y agregaciones en JavaScript, contrastar con cálculos manuales.
4. Representar indicadores y gráficos, adaptar con CSS.
5. Validar las exportaciones y conservar solo recursos autorizados.

## Pruebas y mantenimiento

Comprobar cálculos y filtros, casos vacíos, valores inválidos, diseño móvil/escritorio y exportaciones. Revisar errores de consola. Publicar exclusivamente una demostración previamente depurada y autorizada; revisar dependencias y registrar cambios en Git.

**Servicios:** GitHub para conservar versiones del código. Las bibliotecas se usan para visualización/exportación. Cualquier integración con datos reales, procedimiento institucional o servicio privado queda fuera de este README público.

**Autor:** José Manuel Martínez Silverio.

## Inventario técnico auditado
Corte público main, commit 7c6d399b, anterior a este inventario. Recuento de líneas físicas (incluye comentarios y líneas vacías), no de instrucciones ejecutables. Por privacidad, los archivos que puedan contener o describir información institucional se agrupan por formato sin publicar nombres ni contenido.

| Lenguaje | Archivos auditados | Líneas |
|---|---:|---:|
| HTML | 1 | 1,003 |
| CSS | 15 | 4,850 |
| JavaScript | 10 | 2,866 |
| **Total código auditado** | **26** | **8,719** |

| Archivo | Líneas | Función |
|---|---:|---|
| index.html | 1,003 | Marcado de interfaz |
| serve.js | 93 | Servidor de desarrollo |
| css/animations.css | 263 | Animaciones |
| css/cards.css | 741 | Tarjetas y rejillas |
| css/charts.css | 118 | Presentación gráfica |
| css/enhancements.css | 714 | Mejoras visuales |
| css/filters.css | 211 | Controles y filtros |
| css/footer.css | 158 | Pie de página |
| css/header.css | 388 | Encabezado |
| css/loading.css | 180 | Estados de carga |
| css/modals.css | 262 | Ventanas y diálogos |
| css/reset.css | 96 | Estilos base |
| css/responsive.css | 382 | Adaptación a pantallas |
| css/sidebar.css | 338 | Navegación lateral |
| css/tables.css | 359 | Presentación de tablas |
| css/utilities.css | 531 | Clases auxiliares |
| css/variables.css | 109 | Tokens de diseño |
| js/app.js | 152 | Inicialización |
| js/charts.js | 132 | Representaciones gráficas |
| js/components.js | 407 | Componentes de interfaz |
| js/dashboard.js | 454 | Composición de la interfaz |
| js/effects.js | 199 | Efectos visuales |
| js/export.js | 393 | Herramientas de exportación |
| js/fullscreen.js | 542 | Vistas ampliadas |
| js/ui-utils.js | 219 | Ayudas de interfaz |
| js/utils.js | 275 | Utilidades JavaScript |

Árbol general: raíz index.html, serve.js y README; carpetas css/ y js/ con los módulos de la tabla y recursos agrupados. Inventario excluido (metadata únicamente): 2 CSS, 4 JS, 1 JSON y 2 imágenes PNG. Total de 36 archivos en el corte (26 archivos de código auditados + README + 9 agrupados). El conteo de 8,719 líneas no representa todo el repositorio. Los datos y configuraciones institucionales deben mantenerse fuera de las guías públicas.
