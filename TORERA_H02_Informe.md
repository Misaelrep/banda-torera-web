# Torera — H02 · El archivo vivo
**Ronda:** prototipo P01 / H02 — 18 de diciembre de 2026  
**Estado:** implementación local, lista para revisión creativa. Sin merge con main, sin push, sin despliegue.

## Identidad y trazabilidad
- Repositorio: Misaelrep/banda-torera-web.
- Rama local: torera/prototipo-p01.
- Base recuperada del bundle P01 original: `ffcface586be0c65f75a12ec5a61c0a60bd4991a`.
- Commit H02: `601b9a742d719b7b293cc4d2a17c10bcf82afbdf` (padre exacto P01).
- Main remoto observado: `dcb08f3fd2ae12ee3a70443bc81064fe98317ff9`, sin alteración.
- Referencia H02: código de la versión publicada 2 del laboratorio de composición, commit `a29625ac912b813dfedb669e507c632042cbd0dc`, consultado en solo lectura a través de su repositorio de Sites. El URL privado devolvió HTTP 401 a la consulta directa; se recuperó la referencia desde su fuente autorizada. No se modificó el laboratorio.
- Bundle: transporta P01 + H02 a partir de V2 de Claude (b1172b7aa585b0cf9b2233ffaa436f92163b6158), SHA-256 `bf3cc113075be3c623aee6b94dab21307e660ba6fb4d530cbfbc8ee3613d0187`. La rama solicitada no estaba publicada en GitHub y el entorno no cuenta con autorización de escritura en GitHub. Se entrega un commit importable localmente.

## Decisiones técnicas y creativas
| Requisito | Ejecución |
|---|---|
| C05 dominante | Exposición con perspectiva CSS, planos de profundidad, escala diferenciada, luz y sombras entre objetos. La portada central se acerca y crece al seleccionarla. |
| C06 secundaria | Órbita elíptica sutil y recomposición de los cuatro puntos; referencia H02 respetada en el esquema frente/laterales/fondo. |
| MAT05 | Fundas de papel con canto y luz rasante; ficha de archivo en papel con sello y catálogo existentes. |
| MAT07 | Marco/bisel de cristal que aparece únicamente en la portada seleccionada. La imagen no se tiñe ni se recorta. |
| MAT08 | Fondo de trama acústica y campo de perspectiva construido con gradientes CSS, sin activos externos adicionales. |
| MAT06 | Línea de esmalte rojo, indicador de selección y borde de ficha/índice. |
| L05 / L02 / L01 | Foco museográfico cálido, iluminación rasante de cantos y bisel, ambiente oscuro de soporte. |
| TR02 / F09 | Los cuatro botones/portadas tienen keys estables por año; cada elemento conserva su imagen y nodo al recomponerse. Transiciones de posición, ancho y profundidad de 780 ms. Sin clon, carrusel ni modal. |
| F02 | Una huella de luz roja se disipa alrededor del marco seleccionado durante 860 ms; no es un ciclo permanente ni una reproducción musical. |
| Accesibilidad | Botones nativos, etiquetas descriptivas, aria-pressed en portada e índice, aria-live en ficha, Enter/Tab, Escape, retorno explícito con foco al título. CSS prefers-reduced-motion elimina animación y transiciones de H02. |
| Móvil | Misma composición en columna, portadas a varios niveles; ficha y controles debajo. Desplazamiento natural; no gesto obligatorio, scroll lock ni sonido. |
| Datos | Cuatro JPG sin editar, mismos años, sellos, títulos y catálogos del archivo existente. No hay catálogo de canciones ni fechas adicionales. |

## Archivos modificados
- `components/p01/HomeTorera.tsx`: sustituye solo el bloque historial por LiveArchive; resto intacto.
- `components/p01/home.module.css`: elimina los selectores específicos del archivo anterior.
- `components/p01/LiveArchive.tsx`: exposición, estados, controles, ficha y retorno.
- `components/p01/liveArchive.module.css`: disposición espacial, materias, luces y adaptación.
Sin cambios en dependencias, fuentes, datos, portadas, app, ruta /archivo-anterior ni las restantes escenas. 

## Validación efectuada
| Prueba | Resultado |
|---|---|
| npm ci | Instalación correcta; advertencias previas de npm de config/proxy y dependencia obsoleta. |
| npm run lint | OK, salida 0 (versión final). |
| npm run build | OK, salida 0 (Next 16.3.4, TypeScript y rutas estáticas). |
| Escritorio Chromium, viewport 1363 × 936; contenido 1348 px de ancho | 4/4 selecciones directas y 4/4 por índice, ficha correcta y slot frontal 0. Las cuatro imágenes originales cargan cuadradas. Sin recortes en estados asentados ni desbordamiento horizontal. |
| Móvil layout Chromium, iframe 390 × 844 (375 px de contenido con scrollbar) | 4/4 selecciones directas y selección por índice; fichas correctas, sin recortes al acabar las transiciones, sin desbordamiento horizontal. |
| Móvil estrecho, iframe 320 × 844 | Selección 2000 correcta; sin recortes ni desbordamiento horizontal. |
| Controles | Anterior/siguiente, volver al archivo, Enter y Escape verificados en escritorio y móvil. En retorno final, foco al encabezado archive-title, visible y operable. |
| Continuidad del resto | Se verificó desplazamiento a Experiencias y selección de Personalidad musical. El diff confirma que las escenas restantes, librería histórica y portadas no cambiaron. |
| Consola | Cero errores/advertencias de la aplicación en la captura de logs del navegador. Se observan mensajes ajenos a la aplicación de una extensión del navegador (chrome-extension://). |
| Movimiento reducido | Regla @media (prefers-reduced-motion: reduce) verificada presente en CSS servido por el build; no fue posible emular la preferencia del sistema en el navegador gestionado. |
| Sin audio | No hay audio/video en H02 ni reproducción automática. |
| Integridad de Git | Parent exacto, diff acotado a cuatro archivos, git diff --check correcto y rama limpia. Importación reproducida en un clon limpio del remoto: bundle verificado, HEAD exacto, y diff nulo en portadas, datos, app y archivo anterior. |

Notas de prueba: una selección de 2001 por locator en la primera revisión no activó el botón, pero el clic directo sobre la portada y las selecciones posteriores produjeron la ficha correcta. En un primer muestreo móvil 1998 se detectó geometría transitoria fuera del rectángulo; una nueva selección con la transición asentada confirmó ausencia de recortes. Se ajustó el título para no competir con el disco, los planos laterales móviles para que no tapen las etiquetas y el retorno para que el foco regrese a un encabezado visible. 

## Límites de esta ronda
- La materialidad y luces son una interpretación CSS con profundidad y marco de cristal simulado, no una escena fotorealista WebGL. No hay rotación automática ni sonido.
- Se mantuvo una portada protagonista por defecto (1998) en el archivo general, sin marcarla como seleccionada hasta la acción del visitante. Ficha sin metadatos inexistentes.
- El diseño móvil requiere desplazamiento normal para leer ficha e índice; pruebas en viewport de iframe, no dispositivo iPhone físico/Safari. Pendiente evaluar fluidez en dispositivo real y activar movimiento reducido desde el sistema.
- El primer ejecutable Chromium local no estaba instalado completamente; la revisión del build final se hizo en navegador gestionado con un adaptador QA temporal fuera del repositorio. No se añadió ningún código de QA, credencial ni cambio de configuración al proyecto.
- El sitio oficial no fue desplegado. Esta entrega no es aprobación creativa final ni autorización para avanzar a H01/H03 u otras escenas.
