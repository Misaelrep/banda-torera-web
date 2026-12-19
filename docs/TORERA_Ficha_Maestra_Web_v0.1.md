# BANDA TORERA DEL VALLE — Ficha maestra de diseño y experiencias web

**Versión:** 0.1, revisión 17 · 18 de diciembre de 2026  
**Estado:** documento de trabajo; decisiones creativas parcialmente seleccionadas; no es una especificación de producción ni una aprobación del propietario de la banda.  
**Método rector:** OLYUM — Sistema Maestro de Diseño y Experiencias Web.  
**Proyecto independiente:** Banda Torera del Valle; no confundir con Lago Music.

## 1. Fuentes y criterio de continuidad

- [Manual maestro de aplicación web v1.0](https://docs.google.com/document/d/1-bRiP37_pGOWBJs-YeHysCw12tAabxq_NgVOladaK3E/edit?usp=drivesdk).
- [Plantilla operativa y prompt de inicio v1.0](https://docs.google.com/document/d/1V6LtAZG8eZ8By88rogA1wA3_Jn19Bvq8vWD4gFK8RYM/edit?usp=drivesdk).
- [Caso de referencia ZEN Skin Care v0.1](https://docs.google.com/document/d/1k9LRNW4B_-w3dnRye7hdh2mRUfZkd5XIwivNlTIC2Z4/edit?usp=drivesdk): precedente metodológico, no identidad que copiar.
- Conversación de desarrollo web de Banda Torera del Valle: requisitos de contratación, relato discográfico, selección de experiencias, territorio artístico e interacciones. Material visual conceptual generado en las rondas anteriores: «Archivo vivo», «Estación Torera», «Lo que nos une» y comparación editorial/cinematográfica/cultural.
- [Página de Facebook indicada por el usuario](https://www.facebook.com/BandaToreraDelValle1): referencia de la marca; no constituye por sí sola una auditoría actual de contenido, identidad o derechos.

**Estados:** pendiente → exploración → candidato → seleccionado por el usuario → aprobado para producción → implementado → probado. También descartado/sustituido. Una instrucción de avanzar no equivale a aprobar todas las opciones propuestas. La selección de una experiencia no implica autorizar su implementación, publicación o tratamiento de datos.

## 2. Fase 0 — Encuadre estratégico

### Confirmado por el usuario

- Marca: Banda Torera del Valle, banda de música regional mexicana.
- Tipos de eventos: bailes en lienzos charros, palenques y ferias; bodas; teatros y fiestas de pueblos.
- Clientes de contratación: principalmente particulares o municipios; no limitar de forma artificial el público.
- Dirección narrativa elegida: nostalgia y reencuentro.
- Mecánica narrativa central elegida: experiencia combinada de discos, música y recuerdos.
- Temporada inaugural elegida: la rocola de los sentimientos, Personalidad musical, Dos personas, una canción. La intención es renovar las experiencias tras algunos meses, sin descartar el resto del catálogo.
- El usuario dispone de Claude Code y ha trabajado anteriormente en una web de Torera con GitHub/Codespaces. La conversación menciona `misaelrep/banda-torera-web`; no se ha verificado el estado actual del repositorio ni del despliegue en esta fase.

### Hipótesis estratégicas y arquitectura provisional

Dos recorridos complementarios:
1. **Institucional/comercial**: reconocer a Torera → conocer su trayectoria y formatos de evento → consultar disponibilidad/solicitar contratación → contacto.
2. **Emocional/comunidad**: explorar música → elegir/recordar → personalizar → compartir voluntariamente → regresar en próximas temporadas.

Intención creativa candidata: «Que quien llega a Torera reconozca una banda con historia y pueda hacer su música parte de sus propias historias». La frase es una hipótesis interna, no un eslogan oficial.
Concepto de sistema candidato: **Memoria en movimiento**.
CTA principal de trabajo: «Consultar disponibilidad». CTA secundario candidato: «Descubrir experiencias». Mantener acceso directo al contacto sin obligar al usuario a participar en experiencias.
Mapa provisional: Inicio · Historia/discografía · Experiencias de temporada · Presentaciones/contrataciones · Contacto. Los nombres y la jerarquía finales se definirán en M08/M10.

Criterios de éxito por definir con el negocio: comprensión rápida de oferta; consultas válidas; finalización voluntaria de experiencias; dedicatorias compartidas/abiertas; retorno a una temporada posterior. No hay datos de línea base ni umbrales confirmados. No inferir causalidad sin evidencia.

### Pendientes del cliente / restricciones

- Confirmar responsables de contenido y publicación, contacto y canal de contratación, formatos y territorios reales, fechas futuras si existen, pruebas comerciales/fotografías autorizadas, relato histórico y discografía completos.
- El usuario compartió previamente un logo oficial y una imagen de Torera; Claude identificó cuatro portadas históricas (1998–2001). Su presencia en el repositorio actual, nombres definitivos, resolución, autenticidad y permisos de explotación deberán comprobarse. No usar fotos generadas como integrantes reales, presentaciones reales, portadas oficiales ni testimonios.
- Confirmar catálogo musical, autores/titulares y recursos de reproducción autorizados antes de publicar música o fragmentos; plantear enlace a fuentes oficiales o lectura silenciosa mientras no haya autorización. No inferir historial de escucha del visitante.
- Confirmar presupuesto, plazo, mantenimiento, analítica, datos mínimos y flujo de consentimiento/privacidad. No exponer textos privados en galerías ni enviar dedicatorias a destinatarios sin acción/decisión válida. Evitar pedir correo si un enlace compartido por el usuario basta.
- Prototipos de escritorio/móvil, teclado, foco visible, reducción de movimiento, texto accesible y sonido voluntario. Evitar autoplay, navegación dependiente de hover, scroll secuestrado y animaciones que retrasen contratación.
- No se ha inspeccionado código ni se ha implementado, probado o publicado ningún cambio en esta fase.

## 3. Registro de módulos

| Módulo | Estado | Consta / resultado de trabajo | Pendiente |
|---|---|---|---|
| Fase 0 | Parcial | Eventos, públicos sin restricción artificial, dos recorridos propuestos, CTA de trabajo | Contacto, activos, contenido y criterio de éxito verificados |
| M01 Estética | Territorios seleccionados | Neoanalógico, editorial experimental, gráfica popular mexicana, minimalismo cinematográfico, identidad cinética/generativa, retrofuturismo, diseño poético interactivo | Dominante y acentos definidos por sección; combinación final |
| M02 Composición | Selección creativa de familias y combinaciones | C03 monumental, C05 perspectiva profunda y C06 orbital; usuario acuerda conservar H01 El umbral, H02 El archivo vivo y H03 La constelación musical | Retícula, jerarquía, adaptación móvil y validación posterior; no aprobado para producción |
| M03 Materialidad | Selección creativa de materiales; aplicación en exploración | MAT05 papel de archivo, MAT06 esmalte rojo, MAT07 cristal óptico, MAT08 membrana acústica; hipótesis de roles por H01–H03 | Validar combinación visual, especificar materiales/roles definitivos, límites de realismo y rendimiento |
| M04 Iluminación | Jerarquía seleccionada creativamente | Base L01/L05; detalle L02; reacción L06; momentos excepcionales L03/L04 | Aplicar por escena, validar legibilidad, intensidad, movimiento y alternativa estática |
| M05 Tipografía | T04 seleccionado creativamente | Space Grotesk, Cormorant Garamond y DM Mono; otras direcciones en reserva | Verificar licencias/archivos, jerarquía, lectura móvil y uso de mono restringido |
| M06 Fenómenos | Cuatro seleccionados creativamente; prueba animada de movimiento | F02 reverberación, F08 convergencia, F09 recomposición, F13 vibración; GIF conceptual | Revisar la coreografía y asignar usos, límites, alternativas; otros diez fenómenos en reserva |
| M07 Interacción | Recursos y modelo híbrido seleccionados creativamente | Diegética, materialidad digital, ceremonial, morphing, transición de elemento compartido, tipografía cinética, identidad sonora interactiva, generativa, asincrónica, coleccionables; reglas candidatas y tres storyboards; modelo C | Validar gestos, estados, errores, accesibilidad y pruebas |
| M08 Navegación | Arquitectura creativa confirmada | Una entrada principal, tres recorridos (patrimonio, comunidad, contratación) y entrada por enlace compartido; menú y CTA candidatos | Validar orden final/agenda, rutas, acceso directo, retorno, contenidos y contacto real |
| M09 Transiciones | Cinco seleccionadas creativamente | TR01 línea continua, TR02 objeto compartido, TR03 transformación orbital, TR04 reverberación y TR05 corte limpio | Validar coreografía, estados, duración, retorno y versión reducida |
| M10 Narrativa | Arquitectura revisada seleccionada creativamente | Nostalgia y reencuentro; cinco escenas de portada + resultado N05 reservado a experiencia; H03 con disco central y objetos propios; lámina revisada | Validar textos, activos, contenido factual, jerarquía visual/CTA, movimiento y móvil |
| M11 Experiencias | Auditoría y refinamiento activo E01 | Temporada inaugural E01–E03; flujo E01 v0.1 y propuesta v0.2 de aparición ceremonial y guía adaptativa; ocho experiencias reservadas | Validar coreografía, primera pregunta, rutas alternativas y flujo E01; refinar E02/E03, prototipos y criterios de aceptación |
| M12 Ambiente | Candidato | Carbón, rojo, marfil, latón, grafito, azul tinta; paletas emocionales propuestas | Ajustar a marca real, fotografía, contraste, textura y sonido opcional |
| M13 Infraestructura | Pendiente | Herramientas anteriores mencionadas, sin auditoría vigente | Decidir por riesgo, requisitos, mantenimiento, rendimiento; prototipos |
| M14 Validación | Pendiente | Principios de claridad/privacidad/accesibilidad | Casos de prueba, umbrales, pruebas observadas y correcciones |
| M15 Producción | Pendiente | Mantener continuidad y control de versiones | Especificación, aprobación, revisión, despliegue autorizado y mantenimiento |

## 4. Temporada inaugural (M11)

Las siguientes tres experiencias están elegidas como conceptos. Flujos y detalles abajo son propuestas de refinamiento, no implementación aprobada.

| ID | Experiencia | Mecánica candidata | Resultado y valor | Riesgo/pendiente |
|---|---|---|---|---|
| E01 | La rocola de los sentimientos | Elegir canción → persona → intención o dedicatoria → revisar → generar enlace | Pieza musical emotiva que el remitente puede compartir | Derechos musicales, datos mínimos, edición, enlace privado, consentimiento y control del contenido |
| E02 | Personalidad musical | Elegir canciones/emociones → resultante gráfica y texto editorial lúdico | Portada/firma personalizada y compartible | No presentar como diagnóstico o hecho psicológico; no inventar historial de escucha; probar variedad y calidad |
| E03 | Dos personas, una canción | Primera persona elige → comparte invitación → segunda contesta independientemente → resultado conjunto | Canción/recuerdo compartido y objeto digital común | Estado de espera/expiración/reintento, coincidencias, privacidad; resultado no afirma compatibilidad real |

Reserva de futuras temporadas (no descartada): E04 Tu portada Torera; E05 ¿En qué época habrías vivido?; E06 La máquina de los recuerdos; E07 La cabina de las cosas que nunca dijimos; E08 El álbum de tu vida; E09 El oráculo musical; E10 El boleto para volver; E11 El museo de las historias.

Hipótesis de conexión con contenido de redes: recuperar dedicatorias solo cuando participantes autoricen de forma específica su selección y publicación; plantear la página como herramienta de participación y canal de retorno. No ejecutar ni prometer este proceso sin validación.

## 5. M02 — Laboratorio de composición y arquitectura espacial

**Pregunta:** ¿cómo se organiza el espacio para conducir la atención, reconocer a la banda, explorar su patrimonio y actuar sin pérdida de orientación?
**Variable de comparación:** relación espacial entre una fotografía editorial conceptual, palabra TORERA, frase provisional «La historia volvió a sonar», CTA de exploración y contratación y cuatro hitos de discografía (1998, 1999, 2000, 2001). Mantener universo visual carbón/marfil/rojo y tratamiento tipográfico similares. Las escenas conceptuales ilustran composición; no representan fotos ni portadas verificadas. No son prueba funcional ni una plantilla final.

| ID | Composición | Qué cambia y qué comunica | Aplicación candidata | Riesgo / versión móvil |
|---|---|---|---|---|
| C01 | Asimétrica | Desequilibrio controlado: una mitad concentra texto, otra imagen; autoridad editorial y tensión | Hero y presentación | Demasiada información en un lado; apilar texto y foto |
| C02 | Estratificada | Planos superpuestos con jerarquía y profundidad; simultaneidad entre recuerdos | Historia, transición álbum→presente | Capas ocultan texto; reducir a dos planos y preservar lectura |
| C03 | Monumental | Una gran escala y pocos elementos pequeños; presencia y trayectoria | Hero, hitos y momentos de revelación | Título desplaza CTA; jerarquía adaptable y acción visible |
| C04 | Reticular editorial | Retícula flexible, alineación y relación de módulos; orden y consulta | Discografía, evidencia, contratación | Rigidez o tarjetas repetitivas; columnas adaptables |
| C05 | Perspectiva profunda | Secuencia de objetos hacia un punto de fuga; viaje temporal y descubrimiento | Recorrido histórico, transición hacia presente | Oculta otros álbumes o provoca mareo; listado horizontal/vertical directo |
| C06 | Orbital | Elementos alrededor de una pieza focal; exploración alrededor de una canción o disco | Rocola, selección musical, experiencias | Arrastre difícil y etiquetas ocultas; lista/botones, sin gesto obligatorio |
| C07 | Fragmentada | Partes de una imagen o elemento editorial componen un todo; recuerdos que se reúnen | Entrada narrativa y revelación de resultados | Lectura confusa; fragmentos solo en imagen conceptual, nunca distorsionar evidencia |
| C08 | Secuencial | Orden visible en el espacio, con principio y continuación; trayectoria y orientación | Línea temporal, dedicatoria y pasos de una experiencia | Imponer un recorrido a todos; índice y acceso directo |

**Selección del usuario (18/12/2026):** C03 monumental, C05 perspectiva profunda y C06 orbital. Fuente: mensaje «me gustaron la 03, 05 y 06» tras consultar el laboratorio visual. Las demás familias no se seleccionaron para protagonismo en esta ronda; no se descartan como recursos funcionales de soporte. No es una aprobación de diseños definitivos.

### Combinaciones H01–H03 seleccionadas creativamente

| ID | Nombre | Composiciones | Significado y aplicación tentativa | Límite |
|---|---|---|---|---|
| H01 | El umbral | C03 dominante + C05 secundaria | Presencia monumental → la escala cede a un recorrido de discos. Hero y transición al archivo | Acceso directo a contratación, alternativa estática, no obligar a recorrer el archivo |
| H02 | El archivo vivo | C05 dominante + C06 secundaria | Objetos distribuidos en profundidad; elegir uno lo acerca al foco. Discografía y archivo histórico | Etiquetas e índice convencional; portadas reales sin distorsión; evitar mareo y manipulación exclusiva por arrastre |
| H03 | La constelación musical | C06 dominante + C03 secundaria | Objeto musical central articula las tres experiencias; marca monumental como campo de identidad | Botones y lista de acceso directo; los efectos no sustituyen los nombres ni impiden seleccionar |

Laboratorio de comparación (privado, independiente de la web oficial): [composiciones iniciales](https://torera-laboratorio-composicion.mutedblueberry256.chatgpt.site) y [combinaciones H01–H03](https://torera-laboratorio-composicion.mutedblueberry256.chatgpt.site/combinaciones.html). Los comportamientos son representaciones conceptuales; no validación técnica del sitio definitivo. **Decisión del usuario (18/12/2026):** «va estoy de acuerdo en conservar las 3. continua». Se conservan H01, H02 y H03 como composiciones creativas hacia las aplicaciones tentativas indicadas. Se abre M03. La aceptación no es aprobación para producción de los mockups ni de sus movimientos, CTA o activos provisionales.

**Criterios de evaluación:** claridad, coherencia, singularidad, atención, viabilidad, accesibilidad/adaptación (escala de discusión 1–5; no puntuación científica ni prueba de usabilidad). La acción esencial comprensible y disponible prevalece sobre cualquier efecto.

## 5.1. M03 — Laboratorio de materialidad digital

**Pregunta:** ¿de qué parecen estar hechos los objetos de Torera y cómo refuerzan nostalgia, reencuentro, música en vivo y prestigio, sin afectar claridad?
**Método:** láminas conceptuales comparando un objeto circular inspirado en el CD dentro de un marco cuadrado, con cámara, geometría e iluminación neutra aproximadamente constantes. Los identificadores MAT01–MAT08 corresponden a M01–M08 en las láminas; no confundir con los módulos del manual. Son representaciones generadas para explorar percepción, no mediciones físicas ni material real aprobado.
**Principio:** diferenciar una materia dominante, una o dos de soporte y acentos reservados. No convertir todas las superficies de la web en objetos 3D ni aplicar reflejos a textos o a evidencias.

| ID | Material | Propiedades exploradas | Idea / aplicación candidata | Riesgo |
|---|---|---|---|---|
| MAT01 | Latón pulido | Metal cálido, reflexión especular, patina sutil, superficie opaca | Instrumentos, presencia en vivo, legado; reflejos controlados en H01 | Acabado dorado genérico o excesivamente lujoso |
| MAT02 | Cromo satinado | Metal frío, brillo moderado, grano direccional fino, bordes definidos | Precisión y control físico de rocola; detalles de herrajes | Apariencia tecnológica fría si domina |
| MAT03 | Acrílico rojo | Transparencia coloreada, espesor, biseles pulidos, transmisión | La señal roja adquiere cuerpo; rocola, elementos interactivos y vínculo | Glassmorphism genérico, mala legibilidad |
| MAT04 | Policarbonato iridiscente | Disco óptico con capas reflectantes y difracción; reflejos de espectro según ángulo | Archivo de CD, memoria musical y resultado generativo | Holografía excesiva; no alterar portadas oficiales |
| MAT05 | Papel de archivo | Opaco, mate, fibra fina, relieve y desgaste moderado | Memoria, cubiertas, dedicatorias y texto personal | Estética nostálgica cliché si se exagera envejecimiento |
| MAT06 | Esmalte rojo | Metal con acabado opaco, brillo de superficie, color profundo | Carcasa de rocola y objeto ceremonial; robustez y carácter | Plasticidad o nostalgia de diner si se exagera |
| MAT07 | Cristal óptico | Transparencia, espesor, biseles y refracción controlada | Umbral, revelación selectiva, caja protectora del archivo | Distorsión de contenido; no usar como fondo funcional |
| MAT08 | Membrana acústica | Trama fina mate, absorción visual y tensión de superficie | Reposo, silencios, sonido como materia, fondo de la rocola | Texturas repetitivas / ruido visual |

**Selección del usuario (18/12/2026):** MAT05 papel de archivo, MAT06 esmalte rojo y MAT08 membrana acústica. Fuente: «yo eligiria papel de archivo, esmalte rojo y membrana acustica». El usuario añade explícitamente MAT07 cristal óptico antes de abrir M04 («antes de avanzar agrega cristal optico»). Los otros cuatro materiales quedan en reserva, no como protagonistas de la gramática. El criterio de selección no implica aprobación de renders, tratamientos de luz o implementación.

### Hipótesis de gramática material: materia que guarda, materia que identifica, materia que revela, materia que suena

| Material | Función semántica candidata | Propiedades y uso | Límites / alternativa |
|---|---|---|---|
| MAT05 · Papel de archivo | Lo que permanece: memoria y patrimonio | Marfil cálido, fibra fina no amarillenta, mate opaco, cantos discretos; fundas, fichas, mensajes, dedicatorias y resultados coleccionables | Sin manchas artificiales excesivas ni tipografía desgastada; conservar reproducción intacta de las portadas oficiales; papel representado en CSS ligero o imagen estática |
| MAT06 · Esmalte rojo | Lo que identifica y activa: presencia y energía | Rojo profundo y opaco sobre metal, brillo controlado, borde redondeado y sombras de contacto; carcasa y selector de rocola, una pieza escultórica en hero, acentos de identidad | No todo rojo ni botones brillantes genéricos; no alterar logotipo oficial; alternativa gráfica plana y contrastada |
| MAT07 · Cristal óptico | Lo que se revela: descubrimiento y protección del recuerdo | Cristal incoloro con espesor perceptible, cantos pulidos, reflejos precisos y refracción localizada; vitrinas, visor de rocola y revelaciones de piezas personales | Reservado a objetos focales; evitar glassmorphism generalizado y distorsión de textos/portadas; alternativa transparente sin refracción o marco estático |
| MAT08 · Membrana acústica | Lo que transmite: sonido, silencio y profundidad | Tejido o malla acústica carbón, microtrama fina de densidad uniforme, mate y absorbente, tensión sutil; fondo, carcasa, plano de apoyo | Sin trama gruesa que interfiera con la lectura; eliminar textura bajo textos; no simular audio activo sin permiso; alternativa carbón uniforme |

### Combinación por escena (hipótesis para revisión visual)

| Composición conservada | Materia protagonista | Soporte y acento | Aplicación |
|---|---|---|---|
| H01 · El umbral | MAT08 membrana acústica | MAT06 esmalte rojo, MAT05 papel en zonas de lectura puntual; MAT07 como lente puntual de revelación | Campo oscuro, pieza roja monumental como presencia, sobriedad y contraste; mantener contratación visible |
| H02 · El archivo vivo | MAT05 papel de archivo | MAT08 fondo, MAT06 línea/marcador y MAT07 marco protector | Fundas y fichas en perspectiva, recuerdos conservados y seleccionables; el cristal puede enmarcar una portada activa sin distorsionarla; portadas reales intactas |
| H03 · La constelación musical | MAT06 esmalte rojo | MAT08 cuerpo acústico, MAT05 objetos/resultados personales y MAT07 visor | Rocola contemporánea como centro orbital, cristal como visor de selección y posible marco de revelación de resultados, accesos claros a E01–E03, mensajes y piezas coleccionables en papel digital |

La combinación debe parecer una misma identidad y no tres sitios. La rocola se entiende como instrumento contemporáneo inspirado en sus materiales, no réplica de una máquina vintage. Movimiento, iluminación y sonido deberán cumplir los módulos M04/M06/M07. Todos los tratamientos anteriores son propuestas; no se ha implementado ningún material en la web ni validado rendimiento.

## 5.2. M04 — Laboratorio de iluminación

**Pregunta:** ¿cómo hace la luz visibles los cuatro materiales seleccionados (MAT05, MAT06, MAT07, MAT08) y dirige la atención hacia memoria, identidad, sonido y descubrimiento?
**Método:** comparar seis lenguajes en una lámina conceptual con la misma rocola de esmalte rojo, cristal óptico, papel de archivo y membrana acústica. Conservar aproximadamente encuadre, geometría, color y fondo; cambiar la dirección, intensidad, difusión y localización de la luz. No son simulaciones físicas calibradas; la reacción a una acción en L06 se representa como un estado estático, no como interacción implementada.
 
| ID | Lenguaje | Propiedad / función | Aplicación candidata | Límite |
|---|---|---|---|---|
| L01 | Claroscuro cinematográfico | Contraste fuerte, sombras amplias, luz lateral selectiva; presencia y expectativa | H01, introducción monumental y momentos de revelación | Mantener lectura, acción y navegación contrastadas |
| L02 | Luz rasante | Luz de ángulo bajo que hace aparecer relieve y microtextura | Papel revelado, esmalte, trama acústica y biseles del cristal | Acento local; no aumentar el ruido visual del texto |
| L03 | Iluminación volumétrica | Haz perceptible en una atmósfera tenue y profundidad entre planos | Paso al archivo o al presente, evocación de escenario | Muy localizada, sin humo permanente ni pérdida de lectura |
| L04 | Contraluz escénico | Silueta y borde iluminados por detrás; energía y presencia en vivo | Presentación actual, umbral o transición a música | No oscurecer información ni usar destellos espectaculares por defecto |
| L05 | Luz museográfica | Foco controlado y suave sobre un objeto, color fiel y detalles visibles | H02, portadas oficiales y fichas; dedicatoria como pieza de colección | No crear reflejos sobre texto, no alterar portadas |
| L06 | Iluminación reactiva | Cambio local de luz o reflejo causado por selección, foco o interacción explícita | H03, visor de cristal, elección de canción y revelación del resultado | Mostrar estado también con texto/forma; teclado y tacto, sin flashes, alternativa estática o transición reducida |

**Hipótesis (no seleccionada):** L01 y L05 como lenguajes de base; L02 como acento material; L06 como respuesta funcional; L03/L04 reservadas para escenas excepcionales. Evitar hacer todas las secciones oscuras o dramáticas. Las alternativas pueden combinarse por función, no como seis estilos independientes en competencia. El visitante siempre puede leer y actuar sin necesitar efectos. **Decisión del usuario (18/12/2026):** «ok me gusta tu recomendacion» tras la comparativa de las seis luces y la propuesta de conservarlas en jerarquía. Se seleccionan creativamente las seis: dominantes L01/L05; detalle L02; interactiva L06; momentos especiales L03/L04. La aplicación específica en H01–H03, intensidades, rendimiento y accesibilidad quedan por validar. Se abre M05.

## 5.3. M05 — Laboratorio tipográfico

**Pregunta:** ¿qué sistema combina presencia, memoria y legibilidad, manteniendo la identidad oficial de Torera? Se comparan cuatro sistemas en una lámina con idénticas palabras, fecha, acción y paleta. Se han renderizado los archivos TTF disponibles de las familias indicadas, no aproximaciones visuales de IA. El rótulo TORERA es un estudio editorial, no el logotipo oficial. No hay implementación web ni prueba móvil todavía.

| ID | Dirección | Titulares | Voz narrativa | Interfaz | Carácter y riesgo |
|---|---|---|---|---|---|
| T01 | Monumental cinematográfico | Oswald Bold | Cormorant Garamond Italic | IBM Plex Sans | Contraste de contundencia e intimidad; reservar titular condensado para escalas grandes |
| T02 | Editorial de colección | Bodoni Moda | Bodoni Moda Italic | DM Sans | Refinamiento y contemplación; trazos finos pueden perderse sobre fondos complejos |
| T03 | Patrimonio expresivo | Eczar Bold | Lora Italic | IBM Plex Sans | Formas expresivas y robustas, cercanía editorial; evitar imponer una estética folclórica ajena a la marca |
| T04 | Retrofuturismo sonoro | Space Grotesk Bold | Cormorant Garamond Italic | DM Mono (muestra) | Precisión, carácter de instrumento; en producción usar monoespaciada solo para datos/controles puntuales y elegir sans legible para texto extenso |

Lámina: [TORERA_M05_Comparativa_Tipografica.png](https://chatgpt.com/library?file_id=libfile_f6090aec81648191a5b17b90664c136d&account_id=personal). Las fuentes previas Antonio e Instrument Sans/Serif, Sofia Sans Extra Condensed, Archivo Black e IBM Plex Mono no se han sustituido ni descartado; esta comparación usa las fuentes disponibles localmente. Los archivos instalados de las familias mostradas incluyen OFL.txt, cuya correspondencia y condiciones para producción deben revisarse antes de distribuir. Hipótesis: elegir un sistema dominante y un recurso secundario puntual, no cuatro tipografías protagonistas distintas. T01 como base, con T04 para información de carácter técnico; T02 o T03 si se quiere reforzar relato editorial/patrimonial. **Decisión del usuario (18/12/2026):** «T04». Se conserva T04 como sistema principal, sin aprobar la combinación T01/T02 sugerida anteriormente. Hipótesis funcional: Space Grotesk Bold para encabezados (incluida palabra editorial TORERA), Space Grotesk Regular para lectura/acciones, Cormorant Garamond Italic para voz personal y DM Mono para códigos, años, metadatos y controles puntuales. Mantener logotipo oficial intacto y no usar monoespaciada en textos extensos. Las restantes familias siguen en reserva; validación de archivos, licencia, contraste, espaciado y móvil pendiente. Se abre M06.

## 6. Léxico candidato de fenómenos (M06)

F01 resonancia = permanencia emocional; F02 reverberación = huella que persiste; F03 sincronización = coincidencia; F04 propagación = mensaje que llega; F05 inscripción = sentimiento que deja una huella; F06 reproducción = volver a experimentar; F07 sintonización = elegir aquello con lo que se conecta; F08 convergencia = historias que se encuentran; F09 recomposición = reconstruir un recuerdo; F10 silencio = pausa/ausencia/expectativa; F11 distorsión = cambio subjetivo del recuerdo, jamás alterar una evidencia; F12 superposición = momentos coexistentes; F13 vibración = emoción; F14 amplificación = intensificar un sentimiento.

Ejemplos candidatos:
- E01 inscripción: texto elegido → organización en surcos → pieza personal, con lectura convencional y revisión antes de compartir.
- Historia/reverberación: álbum anterior → huella sutil → aparición del siguiente, con lista cronológica y sin deformar portadas reales.
- E03 sincronización/convergencia: dos resultados parciales → coincidencia → pieza común, con mensaje claro si aún falta la otra persona y versión sin animación.

**Gramática a formular después de seleccionar:** idea → fenómeno → objeto → materia/luz → composición → acción → respuesta → comprensión/tarea. Cada regla incluirá inicio, detonante, cambio, final, uso, antiuso y versión accesible.

### 6.1. Primera comparación de fenómenos

Se exploran seis fenómenos prioritarios por relación con la identidad y las experiencias elegidas. Los ocho restantes continúan en el repertorio; no es una eliminación. La lámina conceptual compara estados antes/después, no velocidad, animación real ni código aprobado.

| ID | Fenómeno | Inicio → cambio → resultado | Candidato a uso |
|---|---|---|---|
| F01 | Resonancia | Membrana quieta → ondas localizadas → huella que se atenúa | La música deja huella, respuesta al activar un fragmento autorizado; cierre |
| F04 | Propagación | Tarjeta con mensaje → pulso red por trayectoria → recepción visual | Envío voluntario de dedicatoria, sin afirmar entrega hasta confirmarla |
| F05 | Inscripción | Papel limpio → aparición de surcos/marca → tarjeta personal legible | E01 y E02; resultado tangible de las elecciones |
| F07 | Sintonización | Surcos desalineados → giro/ajuste → selección nítida | Elección de canción en rocola |
| F08 | Convergencia | Dos objetos parciales → acercamiento → pieza compartida | E03; conservar estado de espera si no hay segunda respuesta |
| F09 | Recomposición | Fragmentos → reunión → imagen/objeto legible | Archivo histórico y memoria; no fragmentar evidencia real de forma que impida leerla |

**Regla:** el movimiento debe expresar algo específico (por ejemplo, convergencia indica reunión de aportaciones reales, no un indicador decorativo). F10 silencio se mantiene como recurso de ritmo; alternar momentos en reposo, no activar movimientos por defecto en simultáneo. Ningún fenómeno sustituye el estado textual ni la acción. Requerir versiones estáticas, sin destellos y con reducción de movimiento; no iniciar audio automáticamente. Asignaciones propuestas, no selección ni implementación. La visualización de estados no demuestra transición funcional.

### 6.2. Selección parcial y segunda comparación

**Decisión del usuario (18/12/2026):** «me gusta F08 y F09 pero me gustaria explorar mas fenomenos». Se conservan creativamente F08 y F09, sin aprobar ni descartar otros fenómenos. Se exploran los ocho del repertorio aún no presentados visualmente, con las mismas materias y estados conceptuales. No son prototipos animados.

| ID | Fenómeno | Inicio → cambio → resultado | Sentido y aplicación candidata |
|---|---|---|---|
| F02 | Reverberación | Línea se desplaza → quedan huellas residuales → se disipan | Las épocas dejan rastro incluso al avanzar: transición de discos en H02, sin replicar contenido histórico |
| F03 | Sincronización | Dos indicadores en fases distintas → se alinean en el tiempo → permanecen coordinados | Sentirse en la misma sintonía: E03 como momento de encuentro (solo con aportaciones reales); no confundir con convergencia, que reúne objetos |
| F06 | Reproducción | Inscripción original → copia fiel → dos piezas legibles | Volver a escuchar o entregar una copia personal de una dedicatoria; sin afirmar reproducción de audio no autorizada |
| F10 | Silencio | Onda fluctuante → amplitud desciende → línea inmóvil | Pausa deliberada antes de abrir una dedicatoria o revelar el resultado; no introducir espera obligatoria |
| F11 | Distorsión | Línea recta → cristal la refracta localmente → vuelve a línea recta | Cambio de perspectiva: explorar objeto conceptual bajo lente; no deformar evidencia, texto o portada oficial |
| F12 | Superposición | Dos planos separados → ocupan profundidad común → ambos siguen reconocibles | Pasado y presente coexistentes; combinar capas de dos elecciones en E03 sin fusionarlas |
| F13 | Vibración | Superficie quieta → oscilación limitada → reposo | Presencia física del sonido y respuesta de rocola a acción explícita; no equivale a medir audio real |
| F14 | Amplificación | Onda pequeña → magnifica amplitud → vuelve a reposo | Potenciar una emoción elegida por visitante, no inferir intensidad psicológica real; sin destello ni escalado que obstruya controles |

**Límites / diferenciación:** F01 resonancia = permanencia/eco; F02 reverberación = huellas residuales en el espacio/tiempo; F13 vibración = oscilación local; F14 amplificación = aumento de una magnitud visual. F03 sincroniza tiempos sin fusionar objetos, F08 los reúne; F12 conserva capas coexistentes, F09 reconstruye la unidad. F10 es recurso de reposo y dramaturgia, no retraso gratuito. No usar datos sensibles inferidos ni reproducción musical automática. La selección sigue abierta.

### 6.3. Selección ampliada y prueba de movimiento

**Decisión del usuario (18/12/2026):** «vibracion me gusta y reverberacion». Se incorporan F13 vibración y F02 reverberación a F08 convergencia y F09 recomposición; cuatro seleccionados creativamente. Los otros diez quedan en reserva, no descartados.

Prueba de movimiento, esquemática y sin sonido: [TORERA_M06_Fenomenos_Animados.gif](https://chatgpt.com/library?file_id=libfile_1caf545abc988191b17cbe368436baf6&account_id=personal). Alternativa estática: [TORERA_M06_Fenomenos_Estado.png](https://chatgpt.com/library?file_id=libfile_8518bd7bab7881918baf54f4584ace40&account_id=personal). GIF de demostración de unos 4,55 segundos en bucle, con cuatro secuencias conceptuales simultáneas; esta simultaneidad es solo para comparar y no es recomendación de ejecución web. No son materiales 3D finales, audio real, código web ni prueba de accesibilidad o rendimiento.

**Roles propuestos:** F08 = encuentro (E03); F09 = reconstrucción de memoria (H02 y un resultado personal); F02 = huella residual entre etapas/selecciones; F13 = respuesta local de la rocola a acción explícita. Las transiciones de retorno del GIF sirven solo para repetir la muestra, no deben deshacer un estado confirmado en una experiencia real. Los tiempos se ajustarán al uso (no forzar esperas), con reposo y alternativas accesibles. Próximo paso: usuario revisa la animación; concretar aplicación, luego M07.

## 6.4. M07 — Gramática interactiva

**Objetivo:** traducir las decisiones creativas M01–M06 y las diez técnicas previamente elegidas en acciones comprensibles, respuesta perceptible, consecuencias y alternativas. No elegir de nuevo técnicas ya seleccionadas; definir cuándo tienen sentido. El laboratorio presenta tres microhistorias visuales para explorar comportamientos, no flujos completos de producción (M11), ni interacción probada.

### Matriz de recursos y comportamiento

| Recurso seleccionado | Acción del visitante | Respuesta candidata / uso | Límite y alternativa |
|---|---|---|---|
| Interfaz diegética | Escoger canción con disco/dial de rocola | Visor muestra selección inequívoca y título real; F13 al activar | Lista y botones siguiente/anterior, foco y selección visible; sin giro obligatorio |
| Materialidad digital | Examinar una pieza o tocar una ficha | Cristal revela, papel despliega, metal recibe luz local L02/L06 | Mantener contenido disponible por toque/foco, no depender del cursor |
| Diseño ceremonial | Confirmar voluntariamente dedicatoria | Breve apertura de tarjeta, pausa y revelación del recuerdo | Saltar o revelar inmediatamente, no retraso forzoso |
| Morphing | Confirmar elecciones de personalidad musical | Formas abstractas se reorganizan en firma gráfica (F09) | Conservar lectura del resultado; sin deformar portada real ni persona |
| Shared element transitions | Seleccionar una portada del archivo | La misma pieza se aproxima del recorrido H02 a ficha de detalle | Retorno a posición anterior; sin perder foco; transición instantánea alternativa |
| Tipografía cinética | Abrir mensaje personalizado | Aparición breve de texto completo, jerarquía T04 | Texto íntegro accesible desde inicio; no letra por letra obligatoria |
| Identidad sonora interactiva | Activar reproducción y controlar volumen/pausa | Membrana F13 y huella F02 como representación de estado | Audio opcional, autorizado; texto equivalente y silencio predeterminado |
| Diseño generativo | Seleccionar canciones o emociones | F02/F09 combinan elecciones en arte y texto lúdico | No inventar historial ni diagnóstico; revisar y regenerar si procede |
| Interacción asincrónica | Crear invitación, otra persona responde | Mostrar pendiente, luego encuentro F08 al recibir ambas aportaciones | No fingir respuesta, permitir cancelar/expirar; permisos y privacidad |
| Objetos digitales coleccionables | Confirmar resultado y decidir conservar o compartir | Tarjeta, firma musical o medallón con contexto | Vista previa y opción de descarga si viable; evitar NFT, datos públicos por defecto o compra obligatoria |

### Tres coreografías candidatas

| Experiencia | Detonante → respuesta → significado | Estados y recuperación |
|---|---|---|
| E01 · La rocola de los sentimientos | Elegir título con selector/lista → visor ilumina selección, membrana vibra solo con acción de reproducción → introducir dedicatoria → revisar → emerge papel personal → enlace voluntario. F13 + F02; ceremonia | Sin selección, elección, edición, vista previa, confirmación, error, regreso o compartir. No afirmar entrega de enlace; no enviar datos a terceros sin autorización. |
| E02 · Personalidad musical | Elegir varias canciones/emociones → cada elección deja una huella F02 → huellas se recomponen F09 → firma y mensaje lúdico | Vacío, elecciones editables, resultado generado, revisión, guardar/compartir voluntario. No perfilar personalidad real ni fingir datos de escucha. |
| E03 · Dos personas, una canción | Primera aportación → medio medallón → invitación → en espera, otra persona aporta → dos piezas se encuentran F08 → resultado común | Incompleto, enlace creado, pendiente, recibido, resultado, cancelado/expirado/error; estado textual y opciones válidas. No fabricar segunda aportación ni afirmar compatibilidad. |

### Arquitectura de control

- A. **Exploración libre:** el visitante navega entre objetos y descubre acciones; riqueza espacial, menor orientación para tareas concretas.
- B. **Recorrido guiado:** pasos explícitos y secuenciales; facilidad de uso, menor sentido de descubrimiento.
- C. **Modelo híbrido (recomendación):** libre para explorar archivo e identificar experiencias, guiado y reversible para completar una dedicatoria, firma o interacción asincrónica; acceso directo permanente a contratación. Cada gesto diegético tiene control convencional equivalente; no usar arrastre, scroll, cursor o sonido como requisito.
 
**Decisión del usuario (18/12/2026):** «me quedo con el hibrido». Se conserva C modelo híbrido como arquitectura de control (libre para explorar, guiada y reversible dentro de experiencias, acceso de contratación directo). Las reglas de detalle, pruebas de usabilidad y producción continúan pendientes. Se abre M08.

**Estados transversales:** reposo, indicación de acción, selección, procesamiento únicamente si es real, resultado, error recuperable y retorno. La confirmación de una acción se presenta también en texto/forma, no solo por color, iluminación o sonido. Mantener ritmo breve, no secuestrar scroll, proteger foco, datos mínimos y reducción de movimiento. Antes de producción, especificar criterios de aceptación de cada flujo M11/M14. No hay código web, métricas de uso, ni interacción funcional implementada en este módulo.

## 6.5. M08 — Arquitectura de navegación (propuesta)

**Pregunta:** ¿cómo conectar la historia de Torera, experiencias emocionales y contratación sin sacrificar el modelo híbrido? Diferenciar navegación global de interacciones locales, y visitantes nuevos de quienes reciben enlaces.

Lámina [TORERA_M08_Arquitectura_Navegacion.png](https://chatgpt.com/library?file_id=libfile_906beae5241c8191915dc7327fe81080&account_id=personal). Es un mapa conceptual y no una interfaz implementada.

| Destino lógico | Ruta candidata (no implementada) | Función y acceso |
|---|---|---|
| Inicio · El umbral H01 | / | Impacto y reconocimiento, acceso directo a historia, experiencias y contratación. Escenas de presentación H01–H03 como síntesis que enlaza a cada área, sin obligar a recorrerlas |
| Historia y discografía · El archivo vivo H02 | /historia | Exploración libre de portadas reales y cronología, cada disco con ficha accesible y regreso al punto de selección. No afirmar hitos sin material verificado |
| Experiencias · La constelación musical H03 | /experiencias | Programa estacional, selector de las tres experiencias activas; cada experiencia inicia un recorrido guiado y reversible |
| Rocola, personalidad, dos personas | /experiencias/rocola, /experiencias/personalidad, /experiencias/dos-personas | Entrada directa y salida clara; estado de progreso, revisión, resultado; sin registro obligatorio para explorar |
| Contratación | /contrataciones | CTA «Consultar disponibilidad», acceso global directo; formatos reales, fecha/ciudad/tipo de evento y contacto o solicitud revisable. No prometer disponibilidad/confirmación automática. Canal oficial pendiente |
| Recuerdo / invitación compartidos | /r/[token] (hipótesis técnica) | Abrir directamente resultado o invitación autorizada, sin intro obligatoria; posibilidad voluntaria de visitar la marca o crear experiencia. Token opaco no adivinable, alcance, caducidad y revocación por definir; evitar indexación o exposición no autorizada de datos y textos |
| Agenda y redes | A confirmar | Agenda solo si es posible mantener fechas verificadas; mientras no existan, no inventar eventos ni crear una sección vacía. Redes y contacto oficial en pie persistente; verificar destinos |

**Tres recorridos:** patrimonio libre (H01→H02→ficha→regreso); comunidad libre en menú y guión reversible dentro de E01–E03 (H01/H03→experiencia→resultado→guardar/compartir/volver); comercial (CTA persistente y enlace directo a contratación desde cualquier vista útil). Quien recibe un enlace tiene un cuarto punto de entrada, no una obligación de visitar inicio antes de acceder a su contenido. La expiración/enlaces de temporadas anteriores se definirán en M11/M13; conservar recuerdos entregados según reglas que se acuerden, no romper enlaces por rotación.

**Menú candidato:** Inicio · Historia · Experiencias · Consultar disponibilidad. Pie: redes verificadas, contacto oficial, privacidad y condiciones pertinentes. En móvil mantener acceso visible a contratación con menú compacto sin tapar contenido; acceso a Inicio, retorno e historial del navegador; no scroll forzado, sin audio automático. CTA puede quedar dentro de un menú compacto en pantallas de experiencia activa si hay navegación explícita y alternativa directa; no distraer de un recuerdo recibido.

**Decisión pendiente:** confirmar esta arquitectura y la prioridad de experiencias vs. historia en la portada. Se recomienda que el hero reconozca primero a la banda, luego entrada a ambas rutas desde el primer bloque visible y CTA de contratación directo. Agenda no obligatoria en primera entrega; añadir solo con fechas reales y mantenimiento definido. No se ha creado la arquitectura ni las rutas en código; no se ha confirmado infraestructura, contacto ni contenidos comerciales.

**Confirmación creativa (18/12/2026):** tras presentar M08 y solicitar confirmación para avanzar, el usuario indicó «ok avanza». Se conserva la arquitectura propuesta de tres recorridos y acceso por enlace; los nombres, rutas, orden exacto de portada, CTA, agenda y detalles técnicos siguen sujetos a validación y contenidos reales. Se abre M09.

## 6.6. M09 — Laboratorio de transiciones

**Pregunta:** ¿cómo pasar entre escenas y estados conservando orientación, significado y continuidad? Un fenómeno (M06) describe lo que significa el movimiento; una transición especifica cómo cambia la escena (estado inicial, elemento conservado, desencadenante, destino, retorno). No convertir cada navegación en una animación obligatoria.

| ID | Transición | Inicio → ancla visual → destino | Detonante / tiempo candidato | Uso / antiuso / alternativa |
|---|---|---|---|---|
| TR01 | Línea continua | H01 TORERA monumental → línea roja subrayado → eje de fechas H02 | Desplazamiento natural o enlace «Historia»; transición local ~450–700 ms si animada | La línea representa continuidad temporal; no imponer duración de scroll, enlaces profundos abren directamente |
| TR02 | Objeto compartido | H02 una portada en perspectiva → misma portada crece/acerca sin deformarse → ficha de disco con marco de cristal | Selección explícita; ~250–400 ms | Mantener imagen, proporción, título y foco; volver a posición de origen si existe; alternativa instantánea |
| TR03 | Transformación orbital | Línea/eje de archivo o nodo circular → curva hacia órbita → H03 constelación con rocola y accesos | Entrada a experiencias desde inicio o scroll natural en home; ~450–700 ms local | Evocar paso de patrimonio a participación; etiquetas accesibles; no obligar a pasar por H02 al entrar directo a H03 |
| TR04 | Reverberación y recomposición | Elecciones E02 → sus huellas visuales permanecen → pieza personal legible | Confirmar elecciones; ~450–700 ms, resultado accesible al estar preparado | F02/F09; no inferir personalidad real; permitir edición/retorno, no falsa espera |
| TR05 | Corte limpio | Cualquier vista → destino inmediato de navegación comercial o enlace recibido | Acción explícita, instantáneo o discreto fundido ≤150 ms | Contratación, regreso, errores y enlaces profundos; nunca retrasar consulta o recuerdo recibido con un efecto ceremonial. |

Los tiempos son propuestas de prueba, no mediciones. M06 F08 convergencia y F13 vibración conservan sus roles dentro de las experiencias: E03 une las piezas cuando ambas aportaciones existen; F13 comunica respuesta local al control musical. No necesitan intervenir en cada salto de navegación. El estado anterior y el destino deben ser legibles; mantener foco e historial, reducir o eliminar transición con preferencias del sistema, sin exigir scroll/cursor/audio. La línea roja no es indicador de carga ni prueba de envío.

**Lámina conceptual:** TR01–TR03 ilustran continuidad entre tres estados; no son animaciones, código ni prototipo funcional. Pendiente seleccionar/ajustar repertorio y después abrir M10, donde se ordenará la narración y se determinará qué contenidos reales necesita la portada. Los accesos comerciales y privados son prioritarios frente a cualquier efecto.

**Decisión del usuario (18/12/2026):** «ok confirmado. avanza» después de la recomendación de conservar las cinco TR01–TR05. Se conservan como decisiones creativas con aplicaciones tentativas. No se aprueban automáticamente tiempos, implementación o intensidad. Se abre M10.

## 6.7. M10 — Arquitectura narrativa

**Dirección creativa seleccionada previamente:** nostalgia y reencuentro. **Mecánica:** discos, música y recuerdos. **Tesis narrativa candidata:** el patrimonio musical de Torera no es solamente un archivo de la banda; puede volver a formar parte de las historias personales de quienes la escuchan. Concepto de trabajo «Memoria en movimiento». Textos provisionales, no un eslogan aprobado y no afirmar retorno/disolución/continuidad histórica sin verificar.

**Principio de dramaturgia:** reconocimiento → descubrimiento → actualización → participación opcional → recuerdo personal → oportunidad de vivir la música en directo. En la portada, reconocimiento, síntesis histórica, presente, invitación a experiencias y contratación son las escenas del recorrido ordinario. El recuerdo personal solo existe después de elegir y completar una experiencia; no se muestra como resultado del visitante a quien no participó. La navegación híbrida permite saltar escenas, llegar por enlace y consultar contratación en cualquier momento.

| Momento | Pregunta del visitante / función | Composición, materia, luz y transición | Contenido indispensable |
|---|---|---|---|
| N01 Presencia (El umbral) | ¿Quién es Torera? Reconocimiento al primer vistazo y presencia | H01 monumental; MAT06/MAT08; L01/L04 controladas. Palabra editorial T04 y logo oficial diferenciados; línea roja inicia TR01, CTA directo TR05 | Nombre/logo oficial, imagen actual autorizada o alternativa honesta, categoría regional mexicana, CTA de disponibilidad |
| N02 Memoria (El archivo vivo) | ¿Qué historia tiene? Reconocer repertorio y legado | H02 perspectiva profunda; MAT05/MAT07 con MAT08; L05/L02; TR01 y TR02; F02 huella localizada, F09 conceptual | Portadas originales y títulos/fechas comprobados (1998–2001 mencionados, por verificar); fichas legibles y acceso directo |
| N03 Presente | ¿Qué es Torera hoy? Pasar del archivo a presencia actual, no quedar anclado en nostalgia | H01 escala y fotografía; L04 o L03 reservada, corte limpio cuando convenga; línea roja permanece | Fotografía/video real autorizado, descripción de trayectoria y configuración actual confirmadas; no inventar un regreso, audiencia, fechas o logros |
| N04 Participación (La constelación musical) | ¿Qué puedo hacer con su música? Elegir libremente una experiencia | H03 orbital; MAT06/MAT07/MAT08; L06/L05; TR03; menú E01–E03 visible; F13 solo con activación explícita | Tres experiencias, títulos/expectativas claras, opción de no participar, derechos musicales por resolver |
| N05 Recuerdo personal (rama opcional) | ¿Qué puedo conservar o compartir? Resultado real de mi elección | MAT05/MAT07, L05; F02/F09 o F08 según experiencia; TR04 / rito breve no obligatorio | Vista previa editable, mensaje o firma lúdica, pieza personal, compartir voluntario, estados pendientes y privacidad; no crear falsas respuestas |
| N06 En vivo / contratación | ¿Cómo puedo llevar esta música a un evento? Conversión sin fricción | Corte TR05 directo; base clara/legible, tono editorial T04, sin ambientación obligatoria | Formatos confirmados, ciudad/fecha/tipo para consulta, canal real, no asegurar disponibilidad sin proceso; agenda solo con fechas actuales mantenidas |

**Copy candidato para discutir, no afirmaciones oficiales:** N01 «Banda Torera del Valle» + descripción de música regional mexicana; N02 «Hay canciones que no se quedan en el pasado.»; N03 «Torera en el presente.» (evitar «volvió» hasta confirmar el relato); N04 «Haz de nuestra música parte de tu historia.»; N05 mensaje basado en elecciones; N06 «Torera en vivo» + «Consultar disponibilidad». Usar textos solo cuando aporten función o emoción necesaria; evitar encabezados de capítulo decorativos en interfaz final. Priorizar contenido comprobado.

**Storyboard:** seis escenas conceptuales con imágenes de instrumentos (no integrantes ni presentaciones reales), portadas abstractas y tipografía editorial provisional; N05 rama opcional, no paso requerido. No son capturas de una web, activos de producción ni una historia verificada. Pendiente aprobar la secuencia y obtener material real. Los recorridos de contratación y de abrir un recuerdo recibido siguen siendo directos.

### 6.7.1. Auditoría crítica de M10 (propuesta de ajuste, no aprobación)

Solicitud del usuario: «haz una auditoria para que analices si en alguno de esos momentos conviene añadir otro elemento en su lugar». Auditoría conceptual de la lámina y especificación vigentes, no auditoría del sitio real, del negocio ni prueba de usuarios. Criterios: función narrativa diferenciada, evidencia de marca real, interés emocional, claridad de acción, valor comercial, coherencia de sistema y carga de producción. No cambiar M01–M09 ni cerrar M10 sin aprobación.

| Momento | Hallazgo | Intervención propuesta |
|---|---|---|
| N01 Presencia | Un rótulo gigante y campana genérica pueden comunicar diseño, pero no por sí mismos prestigio de esta banda; la escultura puede competir con el logo | Mantener presencia monumental y línea roja, **sustituir foco genérico por fotografía/video real autorizado del conjunto**, con nombre/logo oficial y consulta visible. Si no hay video, fotografía estática de calidad; sin falsa prueba |
| N02 Memoria | Una fila de portadas en papel atractivo puede verse como museo silencioso, cuando la materia esencial es música | Mantener archivo vivo y portadas originales; añadir una **decisión auditiva voluntaria por disco**, «Escuchar» o vínculo oficial con información legible. Si no hay fragmentos autorizados, enlace externo oficial; no reproducir por defecto ni inventar catálogo. El papel enmarca, no reemplaza la portada |
| N03 Presente | Micrófono e instrumentos sin personas repiten códigos del hero y de N06; no demuestran cómo es Torera hoy. Es el punto más débil de la secuencia | Sustituir imagen genérica por **El reencuentro: del disco al escenario**, una actuación real/registro autorizado y una transición histórica→actual si hay activos comparables. Mostrar integrantes/interpretación reales solo con permiso y contexto verificable; no atribuir hechos sin respaldo. Opción con fotografía si falta video |
| N04 Participación | Poner la rocola en el centro de las tres experiencias confunde un concepto específico con el acceso al programa estacional y reduce modularidad | Mantener H03 constelación orbital; cambiar foco central a un **disco/surco común de Torera** (objeto neutral no oficial) y tres objetos con roles propios: rocola E01, firma/prisma E02, dos mitades de cristal E03. Etiquetas y accesos convencionales. Mostrar en cada experiencia qué se hace y qué se obtiene, con ejemplo genérico explícito |
| N05 Tu recuerdo | El resultado no existe para quien solo explora portada; incluirlo como paso principal puede duplicar N04 o inventar personalización | Sacar N05 de portada; conservarlo como clímax interno de las tres experiencias. Incorporar pequeñas muestras identificadas en N04, no resultados falsos. Posible módulo posterior «El eco de Torera»: dedicatorias/historias autorizadas y curadas, solo cuando existan contenido y consentimiento específicos; no fabricar comunidad |
| N06 En vivo | Una foto genérica de escenario y CTA reiteran N01/N03; no reducen incertidumbre de contratación | **Sustituir el cierre genérico por un módulo de contratación con evidencia y opciones reales**: bailes en lienzos charros/palenques/ferias, bodas, teatros/fiestas de pueblo (tipos expresados por usuario). Fotos/videos por contexto si verificables, fecha/ciudad/tipo, consulta directa a canal oficial. No confundir con venta de tickets, agenda o disponibilidad confirmada |

**Recomendación de arquitectura revisada (pendiente):** cinco momentos en portada: N01 La presencia → N02 La memoria que suena → N03 El reencuentro → N04 La constelación de experiencias (muestras opcionales explícitas) → N06 Lleva Torera a tu evento. N05 «Tu recuerdo» se activa exclusivamente dentro de cada experiencia o en enlace recibido. H01/H02/H03 y sus funciones se conservan; cambiar el objeto central H03 es una propuesta específica de esta auditoría, no reaprobación de composición. El principal salto de valor sería obtener y curar evidencia real de la banda (foto actual, registro de actuación, portadas y enlaces oficiales). La capa de experiencias invita a los fans sin obstaculizar el camino comercial. No incrementar cantidad de secciones ni ambición técnica antes de verificar activos y derechos.

**Decisión del usuario (18/12/2026):** «ok apruebo esta arquitectura. muestrame». Queda seleccionada creativamente la arquitectura revisada de cinco momentos: presencia, memoria que suena, reencuentro, constelación de experiencias, contratación en vivo; N05 resultado personal se conserva dentro de las experiencias. Se conserva H03 orbital con un disco como foco neutral y tres objetos propios. El módulo futuro de historias de seguidores queda en reserva, condicionado a contenido real y permiso. Aprobación de arquitectura, no de la maquetación ni del copy.

**Representación visual:** [TORERA_M10_Portada_Arquitectura_Revisada.png](https://chatgpt.com/library?file_id=libfile_6bc216edf67081919ef0ee29f1292314&account_id=personal). La lámina integra íntegramente la imagen promocional y el logo que aportó el usuario (archivos «foto torera logo new.png» e «IMG_5712 (1).png») sin generar ni modificar rostros; son piezas proporcionadas, no fotografía de una actuación actual comprobada. Se usaría una foto limpia del conjunto si está disponible. El archivo histórico muestra cubiertas abstractas provisionales; el escenario de reencuentro indica video oficial pendiente, no una actuación documentada; los tres objetos y la escena de contratación son ilustración conceptual. El titular de la portada y las llamadas son copy de exploración, no aprobación de marca. El CTA de contratación sigue directamente visible en encabezado y cierre; la lámina explora la prominencia simultánea del acceso a experiencias en hero. La línea roja, transiciones, efectos, estados de navegación y audio aún no están implementados. No hay diseño móvil ni aprobación de producción. Próximo paso M11, desarrollo de las tres experiencias.

**Ajuste del usuario sobre identidad de portada (18/12/2026):** «en cuanto a logo yo lo utilizaria unicamente en las esquinas y solo el texto. de hero dejaria torera asi se ve mas sofisticado». Se conserva el logotipo oficial de texto/wordmark únicamente en posiciones periféricas discretas (esquina de cabecera y, si procede, pie); se evita convertirlo en elemento protagonista o superponer la composición promocional con logo grande. En el hero se utiliza **TORERA** como palabra editorial monumental en el lenguaje T04, no rediseño del logotipo oficial; fotografía limpia autorizada del conjunto como posible apoyo, no el montaje promocional con logo grande. Mantener nombre legal/completo disponible en contenido accesible y contexto de marca. Diseño de hero ajustado como decisión creativa, no maquetación final ni activo real adicional obtenido.

## 6.8. M11 — Diseño de experiencias

### E01 · La rocola de los sentimientos — Propuesta de flujo v0.1

**Idea central:** regalar una canción junto con un mensaje que tenga significado para quien la recibe. La rocola es un instrumento digital que transforma decisiones voluntarias en una tarjeta personal, no una reproducción de una rocola real ni un intermediario obligatorio para escuchar música. E01 tiene dos recorridos: quien crea y quien recibe. Nada se envía por defecto.

| Estado / paso | Acción del usuario | Respuesta, materia y lenguaje | Salida / alternativa |
|---|---|---|---|
| 0. Entrada | Abrir E01 desde H03 o desde ficha de canción | Rocola central, breve propósito «Dedica una canción» y acceso visible. Cristal MAT07, esmalte MAT06 y membrana MAT08; L01/L06 | Entrar o regresar a explorar; si llega desde discografía preseleccionar canción real, editable |
| 1. Elección musical | Buscar por título o navegar catálogo real; seleccionar canción | La óptica revela ficha y selección (texto y forma, no solo iluminación); F13 solo cuando se activa reproducción autorizada. Alternativa lista convencional | Cambiar canción o continuar; si no hay audio autorizado, enlace oficial; nunca autoplay ni datos de escucha inventados |
| 2. Destinatario | Introducir nombre, apodo o «Para ti»; remitente opcional | Papel MAT05 aparece como formulario breve, foco visible. Sin correo de destinatario requerido | Volver, editar u omitir nombre específico usando texto neutro |
| 3. Intención y mensaje | Elegir intención opcional (p. ej. te extraño, gracias, te quiero, recordar juntos, otra) y escribir mensaje propio o solicitar ayuda | Cada elección puede dejar huella F02; sugerencias de texto originales basadas solo en elección y datos voluntarios, editables. No copiar letras, no afirmar emociones del destinatario ni generar mensajes que simulen consentimiento | Escribir, cambiar, elegir sugerencia revisada o continuar sin texto extra si basta canción; validación de longitud y contenido por definir |
| 4. Revisión | Leer tarjeta final con canción, nombre, mensaje y remitente opcional; revisar reglas de enlace | Papel marfil, firma gráfica abstracta F02/F09 como composición según elecciones, no audio biométrico ni lectura psicológica; T04 jerarquía | Editar cualquier campo, confirmar, cancelar. No publicar/crear enlace hasta acción explícita |
| 5. Entrega | Confirmar «Crear dedicatoria»; elegir copiar enlace, compartir voluntariamente o conservar si se habilita | Breve ceremonia de papel que emerge y luz museográfica; mostrar resultado inmediatamente accesible y enlace real cuando esté creado. Estado textual, recuperación de errores, sin espera teatral obligatoria | Copiar/un sistema de compartir conforme a soporte; confirmar copia, no afirmar envío/lectura. Token no adivinable, alcance, caducidad/revocación por definir. No recolectar email/WhatsApp del destinatario en V1 |
| 6. Recibir | Enlace recibido abre directamente la dedicatoria | Nombre y mensaje centrales, luego «Escuchar canción» con destino/reproducción autorizada; disco y membrana solo reaccionan a acción voluntaria. El logo queda periférico y la marca no invade el mensaje | Escuchar, volver a leer, crear la propia dedicatoria/explorar Torera opcionalmente; sin registro obligatorio ni redirección previa. Mostrar estado claro si enlace inválido/expirado, no exponer contenido |

**Diferenciador candidato:** cada dedicatoria puede incluir una composición de surcos roja abstracta (una huella gráfica de la canción elegida y la intención declarada, determinada por datos del flujo y no por un análisis musical inexistente). Salida gráfica de papel, vista previa y enlace personal; futura descarga/tarjeta de colección si es viable. Opcional «Ayúdame a decirlo»: texto sugerido corto y original, con revisión/edición humana antes de confirmar. Se puede lograr mediante plantillas en MVP; IA generativa es opción posterior, no requisito, y no se usa con información innecesaria ni se comparte texto fuera del flujo sin revisión. No inventar títulos, catálogo, letras, vínculos, derechos, envío automático ni estadística de escucha.

**Criterios de aceptación candidatos:** identificar canción y destino auténticos; navegación hacia atrás preserva elecciones; editar mensaje y destinatario; no crear ni compartir enlace hasta confirmar; estado de enlace y error veraz; apertura directa en móvil; sonido voluntario, lectura accesible y reducción de movimiento; privacidad y manejo de contenido definidos antes de activar enlaces reales. Establecer duración/consentimiento del enlace, moderación si se publica o comparte, política de eliminación, alcance de almacenamiento e infraestructura en M11/M13/M14. No usar resultados como testimonios sin permiso específico.

**Storyboard visual:** seis estados esquemáticos (elige, destinatario, intención, revisión, compartir, recibir), nombres/mensaje demostrativos y títulos de canción marcados como marcador conceptual. No es interfaz implementada, flujo funcional, prueba técnica, catálogo ni aprobación de textos. Próxima decisión: confirmar flujo, prioridad de mensaje escrito vs. asistido y entrega inicial por enlace; luego E02.

### E01 · Auditoría y evolución v0.2 — La rocola despierta

Solicitud expresa del usuario: «antes audita la propuesta. quiero que establezcamos como se presentara la rocola pues para mi es importante la forma en la que la rocola aparece. no quiero que simplemente al hacer clic vea una rocola y ya sino que sea una secuencia donde se va presentando esta idea para que el usuario perciba que esta ante una rocola inteligente que lo va guiando».

**Hallazgos de v0.1:** (1) la aparición instantánea funciona como apertura de pantalla, no como acontecimiento narrativo; (2) la rocola queda demasiado decorativa, los controles podrían ser un formulario convencional; (3) asumir que todo visitante conoce el título de la canción bloquea la exploración; (4) el flujo lineal no manifiesta respuesta contextual de un objeto que guía; (5) repetir ceremonias largas o forzar audio perjudicaría claridad y accesibilidad. Conservar dedicatoria, revisión, huella, enlace y destinatario; evolucionar entrada y guía. No se aprueba v0.2 hasta validación del usuario.

**Concepto candidato: «La rocola despierta».** La máquina se presenta gradualmente y su comportamiento responde a las decisiones, sin simular una inteligencia capaz de leer emociones. La entrada se corresponde con H03, TR02 compartido, TR03 orbital, F09 recomposición, MAT05–MAT08, L01/L02/L05/L06 y T04.

| Beat | Estado inicial → evento → resultado | Función narrativa / límite |
|---|---|---|
| R01 La llamada | En H03, activar «La rocola de los sentimientos» con botón/toque/teclado → órbita conserva disco y aparece un reflejo local en su objeto | Elegir la experiencia de manera explícita, mantener navegación y botón de volver |
| R02 Aproximación | Los otros objetos ceden espacio → la línea roja conecta con el visor → se acerca el mismo objeto seleccionado | TR02/TR03 continuidad espacial, no cambio aleatorio de escena ni scroll forzado |
| R03 Recomposición | Relación de carcasa esmalte, cristal, membrana y papel se revela en planos alineados → reúnen forma completa | F09 y luz rasante: revelar arquitectura del objeto. No insistir en explosión de piezas literal si resulta forzada; reducir al montaje de capas |
| R04 Despertar | Reposo oscuro → luz localizada del visor y respuesta visual breve → estado listo | La luz muestra preparación, no carga ficticia; no vibración sonora si no hay reproducción activada. Sonido voluntario, apagado por defecto |
| R05 Primera pregunta | La tarjeta emerge y muestra «¿Ya sabes qué canción dedicar?» | Dos rutas explícitas: «Sí, buscar canción» / «Ayúdame a elegir». Controles HTML claros, no obligar interacción con objeto, texto completo legible y accesible. Salir o saltar intro; sin retraso deliberado |
| R06 Respuesta contextual | Ruta A: visor/lista de catálogo real y búsqueda. Ruta B: muestra pregunta «¿Qué quieres expresar?» con intenciones y catálogo curado/etiquetado verificable, permite oír recursos autorizados o acceder a enlaces oficiales | Adaptar a la elección, no fingir análisis emocional o resultado de IA; permitir cambiar ruta y volver. Sugerencias explicables por intención seleccionada; si no hay datos curados, mostrar catálogo con ayuda descriptiva, sin clasificación inventada |

**Gramática de objeto inteligente:** visor = selección/recomendación y estado visible; papel = preguntas breves, escritura, revisión y entrega; membrana = reacción exclusivamente a audio activado voluntariamente (F13), otros estados con luz/texto; esmalte = soporte e identidad, no botones ornamentales ambiguos. Cada respuesta registra elección con confirmación inmediata y huella F02 opcional, presenta una pregunta siguiente pertinente; mensaje propio o asistido y revisión siguen E01 v0.1. Evitar chat flotante, voz obligatoria, antropomorfismo, o pretender que la rocola escucha/entiende a quien no ha dado información. Reutilizar intención declarada para sugerencias, la firma gráfica y el copy; no inferir sentimientos reales. La IA generativa no es necesaria para simular esta guía: máquina de estados, catálogo curado y reglas bastan para MVP; sugerencia textual opcional posterior y siempre editable.

**Duración candidata y acceso:** un recorrido breve (~1,5–2,5 s total como hipótesis para primera entrada, con solapamiento de beats, pruebas necesarias), primera pregunta accesible sin esperar a que termine; opción «Ir a elegir canción» / salto de intro, retorno inmediato, enlaces profundos al catálogo con preselección y sin repetición obligatoria. Visita de destinatario entra directamente a la tarjeta, no exige reconstrucción ni cuestionario; microrevelación opcional. Reducir movimiento con corte TR05, no audio predeterminado, dispositivos/teclado/táctil, impedir que elemento animado cubra controles. No animar interacción funcional sobre una perspectiva que haga ilegibles campos.

**Storyboard de aparición:** seis estados conceptuales R01–R06 (H03 → lente → partes → objeto preparado → primera pregunta → ruta guiada). No es animación funcional ni simulación física y la lámina no implica audio activo. Próximo: validar concepto y primera pregunta, luego una prueba animada de apertura, y revisar E01 completo antes de E02.

### E01 · Prueba de movimiento 01 — La rocola despierta

**Estado:** prueba conceptual elaborada por solicitud del usuario, pendiente de validación. [TORERA_M11_La_Rocola_Despierta.mp4](https://chatgpt.com/library?file_id=libfile_1062c8ec0b688191ab08a93d15f9a8a0&account_id=personal) · 9 segundos, 1280 × 720, sin audio. [TORERA_M11_Rocola_Fuentes.zip](https://chatgpt.com/library?file_id=libfile_5855a6b5723c8191bf126c91ec519e36&account_id=personal) contiene escena Blender editable, script de composición e instrucciones.

La secuencia muestra H03 con disco neutral; aproximación y recomposición real de piezas 3D de la rocola; despertar y aparición del papel; primera pregunta «¿Ya sabes qué canción dedicar?» (buscar canción / ayúdame a elegir); selección simulada de ayuda y respuesta contextual «¿Qué quieres expresar?». La prueba permite juzgar el movimiento y el orden de descubrimiento, no el acabado de producción. Render Workbench simplificado (cristal sin refracción física, materiales/iluminación de prueba, muestreo 8 fps); controles simulados, no interactivos. No hay audio, IA conversacional, integración musical ni envío. La primera pregunta aparece a ~3,9 s solo para hacer legible la demostración; para web se propone apertura de 1,5–2,5 s, saltar/reducir movimiento y evitar repetirla en cada visita. Revisar claridad y relación material papel/pregunta antes de cerrar E01. 

## 7. Reglas invariantes candidatas y límites

- Logotipo oficial y archivo histórico real; no recreaciones interpretativas como identidad final.
- Consulta de contratación visible y directa. Participación voluntaria; no exigir registro para conocer la oferta.
- Reserva de recursos de máxima intensidad para una escena significativa o un objeto protagonista; dar descanso a secciones informativas.
- Sonido apagado hasta que el visitante decida activarlo; control de volumen/pausa.
- Mantener texto funcional contrastado; no transmitir estados solo por color o audio.
- Retorno al estado anterior, alternativas de toque/teclado, reducción de movimiento; no menoscabar el objetivo esencial por estética.
- El movimiento se aplica al marco o a objetos conceptuales, no cambia hechos ni evidencia.
- Separar lo permanente (marca, oferta, historia) del programa estacional (experiencias, contenidos y piezas coleccionables).

## 8. Próximo paso y evolución

**Ronda activa:** M11. M02 conserva C03/C05/C06 y H01–H03; M03 conserva MAT05–MAT08; M04 conserva L01–L06 con jerarquía aprobada creativamente; M05 conserva T04; M06 conserva F02, F08, F09 y F13; M07 conserva modelo híbrido C. M08 conserva arquitectura de tres recorridos y entrada por enlace compartido. M09 conserva TR01–TR05. M10 conserva arquitectura revisada aprobada creativamente de cinco escenas de portada + rama N05, con representación visual y activos pendientes. M11 refina E01 v0.2 tras auditoría: validar la prueba animada «La rocola despierta», primera pregunta y guía adaptativa; refinar el flujo completo; después E02/E03, M12, M13–M14 y M15.

| Fecha | Cambio | Estado | Evidencia | Próxima acción |
|---|---|---|---|---|
| 18/12/2026 | Recuperación de selección narrativa, experiencias, recursos interactivos y lenguajes estéticos de la conversación de Torera | Selecciones creativas del usuario | Mensajes expresos del usuario | No expandir selección a decisiones de producción |
| 18/12/2026 | Adopción del Sistema Maestro de OLYUM como método de desarrollo; consolidación de ficha independiente | Propuesta operativa en curso | Solicitud de leer carpeta y «ok avanza» | M02 |
| 18/12/2026 | Repertorio C01–C08 | Exploración | Descripciones y comparación visual, con laboratorio privado interactivo | Selección realizada en la ronda siguiente |
| 18/12/2026 | Selección C03, C05 y C06 | Seleccionado por el usuario | Mensaje «me gustaron la 03, 05 y 06» | Comparar H01–H03 |
| 18/12/2026 | Combinaciones H01–H03 | Seleccionadas creativamente | Laboratorio y mensaje «va estoy de acuerdo en conservar las 3. continua» | Abrir M03; concreción visual y pruebas posteriores |
| 18/12/2026 | Materiales MAT01–MAT08 | Exploración | Láminas conceptuales comparativas con geometría semejante | Elección de materiales y combinaciones aplicadas a H01–H03 |
| 18/12/2026 | Selección MAT05, MAT06 y MAT08 | Seleccionados creativamente | Mensaje «yo eligiria papel de archivo, esmalte rojo y membrana acustica» | Revisar combinación H01–H03; después M04 iluminación |
| 18/12/2026 | Incorporación MAT07 cristal óptico a los tres materiales anteriores | Seleccionado creativamente | Mensaje «antes de avanzar agrega cristal optico» | Evaluar los cuatro materiales en M04 con roles y tratamientos diferenciados |
| 18/12/2026 | Apertura del laboratorio M04 | Exploración, no selección | Mensaje «vale avancemos» tras la imagen de rocola con cuatro materiales | Seleccionar L01–L06 y asignar roles |
| 18/12/2026 | Jerarquía M04 L01–L06 | Seleccionada creativamente | Mensaje «ok me gusta tu recomendacion» tras recomendación explícita | M05; aplicar luces por función posteriormente |
| 18/12/2026 | M05 T01–T04 | Exploración | Comparación con fuentes TTF reales | Elegir sistema tipográfico |
| 18/12/2026 | T04 retrofuturismo sonoro | Seleccionado creativamente | Mensaje «T04» | M06; concretar jerarquía y validar fuentes en fases posteriores |
| 18/12/2026 | Primera comparación de seis fenómenos M06 | Exploración | Esquema visual de estados y aplicaciones propuestas | Selección de fenómenos |
| 18/12/2026 | Selección parcial F08/F09; segunda ronda de fenómenos | Seleccionados creativamente; exploración de ocho restantes | Mensaje «me gusta F08 y F09 pero me gustaria explorar mas fenomenos» | Comparar F02/F03/F06/F10–F14; conservar alternativas |
| 18/12/2026 | Ampliación F02/F13 y prueba de movimiento de cuatro fenómenos | Seleccionados creativamente; prueba conceptual | Mensaje «vibracion me gusta y reverberacion»; GIF y alternativa estática | Revisar coreografía y concretar aplicación |
| 18/12/2026 | Apertura M07: gramática interactiva | Exploración de aplicaciones de recursos elegidos | Mensaje «ok avanza»; tres coreografías candidatas | Elegir modelo de control y refinar estados |
| 18/12/2026 | Selección modelo C híbrido | Seleccionado creativamente | Mensaje «me quedo con el hibrido» | M08 arquitectura de navegación |
| 18/12/2026 | M08 mapa de navegación | Propuesta | Lámina de tres recorridos y entrada por enlace | Confirmar mapa, CTA y orden de portada |
| 18/12/2026 | Confirmación creativa de M08 y apertura M09 | Arquitectura conservada; transiciones en exploración | Mensaje «ok avanza» después de solicitud de confirmar | Evaluar TR01–TR05 y luego M10 narrativa |
| 18/12/2026 | TR01–TR05 confirmadas y apertura M10 | Selección creativa; narrativa en exploración | Mensaje «ok confirmado. avanza» después de recomendar conservar cinco | Confirmar narrativa N01–N06 y preparar M11 |
| 18/12/2026 | Auditoría de cinco escenas + resultado opcional de M10 | Propuesta pendiente | Solicitud expresa del usuario; contraste de funciones narrativa/estratégica y material real | Confirmar cambios antes de M11 |
| 18/12/2026 | Arquitectura narrativa revisada seleccionada | Selección creativa | Mensaje «ok apruebo esta arquitectura. muestrame»; lámina con imagen promocional aportada | M11 diseño detallado de experiencias |
| 18/12/2026 | Ajuste identidad de hero y apertura E01 M11 | Logo periférico y TORERA editorial seleccionados; flujo E01 en exploración | Mensaje del usuario «en cuanto a logo yo lo utilizaria unicamente en las esquinas y solo el texto. de hero dejaria torera asi se ve mas sofisticado. avanza» | Confirmar flujo E01 y refinar E02 |
| 18/12/2026 | Auditoría E01 v0.1; propuesta «La rocola despierta» | Exploración, no aprobada | Solicitud de aparición secuencial y sensación de guía inteligente | Validar coreografía, primera pregunta y ruta adaptativa |

| 18/12/2026 | M11 E01 prueba de movimiento 01 | Prototipo de coreografía, pendiente de validación | MP4 9 s y fuentes Blender | Revisar aparición, primera pregunta y guía adaptativa antes de E02 |

No se han alterado la carpeta maestra de OLYUM, el caso ZEN, el repositorio ni la web oficial de Torera en esta fase. El laboratorio privado es un recurso de exploración independiente.
