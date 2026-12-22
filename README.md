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
