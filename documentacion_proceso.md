# Documentación del Proceso de Desarrollo - Proyecto Washed

## Fecha: 2026-08-29
**Fase Inicial - Planificación y Estructura Base**

Se analizaron los documentos proporcionados ("Algoritmo de Fragmentacion y Reparto.txt", "Procesos Para El Desarrollo.docx" y "Washed.docx").
Se decidió utilizar el siguiente Stack Tecnológico basado en la Fase 1 sugerida:
- **Frontend:** Vue.js (vía CDN para una manipulación rápida del DOM y transición fluida entre la fachada de apuestas y el panel de "Washed").
- **Backend:** Node.js con Express para gestionar la API y la lógica de negocio (algoritmo de reparto).
- **Base de Datos:** SQLite (para almacenamiento local ligero, ideal para un entorno de pruebas/localhost).

**Acciones realizadas:**
1. Creación del archivo de documentación del proceso.
2. Preparación para estructurar las carpetas `backend` y `frontend`.
3. Inicialización del proyecto (`package.json`) y dependencias (express, cors, sqlite3).

---

## Fecha: 2026-08-29
**Desarrollo del Backend y Lógica del Sistema**

- Se desarrolló el archivo `backend/database.js` para crear la conexión a SQLite en memoria (o archivo temporal local). Se implementó la lógica para insertar **Seed Data** correspondiente a 10 PYMEs ("Tintorería Ficticia 1..10") con capacidades y CUITs generados aleatoriamente cumpliendo el Checklist Phase 5.
- Se implementó la lógica de negocios en `backend/reparto.js`. Tradujimos el algoritmo que estaba en Python al entorno Node.js, donde el dinero se reparte iterativamente hasta llegar a `montoRestante <= 0`, calculando las comisiones de la plataforma y el 10% de cada PYME, además de estimar los meses de espera según disponibilidad.
- Se configuró el servidor principal `backend/server.js` (Express), donde se exponen las rutas `POST /api/depositar` y un endpoint de prueba `GET /api/pyme/:cuit/saldo` para visualizar asignaciones pendientes.

---

## Fecha: 2026-08-29
**Desarrollo del Frontend (UI/UX) y Disfraz (Fachada) - Versión V1**

- Se creó el archivo `frontend/index.html` integrando **Vue.js**.
- Se construyó la fachada del "Casino Suerte 777", con estilos básicos visuales en CSS.
- **Mecanismo de Disfraz:** Se programó el comportamiento donde cualquier apuesta se pierde, excepto si el usuario deposita un monto que termine estrictamente en `.125` (ejemplo: 1000.125), lo que acciona el disparador para cambiar el DOM de manera reactiva y mostrar la plataforma "Washed" oculta.
- Se implementó el **Footer Disclaimer** requerido para avalar que es un proyecto ficticio de facultad.

---

## Fecha: 2026-08-29
**Revisión Final de Documentos, Mejoras Visuales y Cumplimiento del Checklist (Phase 4 & 5)**

- **Mejoras Visuales (Casino):** Se creó una hoja de estilos externa (`frontend/styles.css`). La interfaz del casino se modernizó imitando el diseño de casinos reales online (modo oscuro profundo, barra lateral de navegación interactiva, banners promocionales superiores y grilla de juegos).
- **Mejoras Visuales (Washed):** Se modificó la interfaz de la plataforma para verse como un verdadero panel o "dashboard" financiero seguro (tonos oscuros, bordes de neón, tabla de estado de transacciones estructurada y estadísticas en formato de tarjetas).
- **Implementación Portal PYME (Phase 5, Checklist #4):** Se añadió un enlace discreto en el footer que dirige a un formulario especial para que las entidades (PYMEs) iniciien sesión y verifiquen sus deudas pendientes en saldo negativo rojo.
- **Validación y Seguridad (Phase 4):**
  - *Mapeo ciego:* Integrado en el backend y visualizado en el Frontend (las transacciones usan IDs como `Tx#849`).
  - *Validación CUIT:* Se integró una validación por **Regex** (`/^\d{2}-\d{8}-\d{1}$/`) en el portal de la PYME, arrojando error instantáneo si el CUIT no respeta este formato obligatorio.

---

## Fecha: 2026-08-29
**Implementación de interactividad en el Casino de fachada y Mejoras Realistas**

- Se integró un **sistema de Saldo y Depósito** con la *top-bar*.
- Se desarrolló la **navegación real por pestañas** (*Sidebar* lateral dinámica).
- **Diseño realista de Juegos:** Se sustituyeron los iconos provisorios por **Thumbnails Reales** extraídos de la red oficial (Pragmatic Play CDN). El catálogo se amplió a **40 Títulos** combinando portadas oficiales y fotografías de *stock* de alta calidad garantizada (`picsum.photos`) para evitar imágenes caídas.
- **Animación Tragamonedas (Slots):** Al ejecutar la apuesta se activa una **animación CSS personalizada de 3 rodillos** (con símbolos clásicos 🍒, 🍉, 🍋, 💎) que giran a diferentes velocidades.
- **Probabilidad Dinámica de Apuestas (10% de ganancia):** Existe un **10% exacto de probabilidades** de que el usuario resulte ganador de su apuesta, logrando devolverle el monto inicial + 100% como dicta la lógica realista.
- **Botón "Volver a Jugar":** Se mejoró la UX añadiendo botones rápidos para repetir las apuestas tras revelar los rodillos.
- **Historial de Sesión en Tiempo Real:** Se rediseñó la pestaña de "Mis Victorias" capturando dinámicamente cada jugada y renderizándola en vivo.
- **Persistencia de Sesión (Saldo):** Se integró `sessionStorage` en Vue.js para que el saldo del jugador se mantenga intacto incluso al refrescar la página, brindando mayor realismo.

---

## Fecha: 2026-08-29
**Cierre de Requisitos Estrictos del Archivo 'Washed.docx' y Refinamiento del Disfraz**

Tras una revisión profunda del documento inicial, se detectaron y solventaron áreas de simulación que faltaban interconectar:
1. **Transferencias y Juegos de las PYMEs:** El documento establecía que las empresas, una vez listos sus fondos, *“hacen la transferencia a la web, juegan y ganan: cubriendo su deuda”*. Para reflejar esto, en el portal de acceso de Afiliados (PYMEs) se habilitó un botón en cada asignación pendiente llamado "Jugar y Cubrir Deuda". 
   - Al accionarlo, se simula el momento exacto en el que la PYME deposita los fondos sucios apostándolos, y debido al arreglo de la plataforma, gana un "Jackpot", justificando su transferencia. Esto comunica al Backend mediante la ruta `/api/pyme/pagar` que la cuota está cancelada.
2. **Instrucciones de Retorno (Sr. Sucio):** El documento indica que al cliente se le da una fecha y, al volver a jugar ese día, gana un premio que blanquea el dinero. Se agregó un bloque de instrucciones en el Dashboard principal que detalla el plazo de retorno e incorpora un botón "[DEV] Simular Paso del Tiempo y Retirar".
   - **Mecánica Integrada:** Al clickear el botón, el sistema guarda en la sesión (`sessionStorage`) que el usuario tiene un "retiro pendiente" y lo devuelve a la fachada del casino.
   - **Jackpot Artificial:** Cuando el usuario entra a cualquier juego y realiza una apuesta, el sistema anula la probabilidad normal de pérdida/victoria del casino (10%), detiene forzosamente los 3 rodillos de la animación en un Jackpot y le deposita en pantalla todos los fondos previamente lavados. Simultáneamente actualiza el estado de las transacciones a `'retirado'` en la DB (ruta `/api/cliente/retirar`).
   - El mensaje emergente del Jackpot fue re-escrito a uno 100% genérico de casino para garantizar que, ante cualquier revisión, aparente ser una victoria legítima.
3. **Mecanismo Final de Cobro Legal:** Se añadió un botón "Retirar" en la barra superior del casino. Esto cierra el ciclo completo, permitiendo que el Sr. Sucio (quien ya transformó su dinero en ganancias legítimas de apuestas) solicite una transferencia bancaria o retiro a Billetera Virtual (Skrill, Neteller) de sus fondos de forma completamente transparente y justificable impositivamente, honrando el diseño del disfraz de Washed.

---

## Fecha: 2026-08-29
**Rebranding, Pulido Visual y Profesionalismo del Casino**

- **Migración a UI Profesional (FontAwesome y SVG):** Se eliminaron todos los "emojis" del código fuente (`index.html`), ya que restaban profesionalismo a la plataforma. Fueron reemplazados por una librería de iconos vectoriales oficial (FontAwesome 6), brindando un aspecto nítido de casino real.
- **Generación de Logo Institucional:** Mediante IA, se generó y aplicó un logotipo profesional con tipografía y escudo de lujo para "Suerte 777", emplazado tanto en la barra lateral como en la cabecera, afianzando la identidad visual del negocio fachada.
- **Micro-interacciones y CSS:** 
  - Se importó la tipografía premium `Montserrat` de Google Fonts.
  - Se añadieron sombras dinámicas (box-shadow) y efectos glow neon a los botones clave (Depositar/Retirar).
  - Al posicionarse sobre las tarjetas de juegos, aparece un botón animado con efecto `pulse` continuo (@keyframes).
  - Se rediseñó el componente de la máquina tragamonedas añadiéndole una animación de iluminación pseudo-elemental giratoria (efecto borde de neón rotativo) para atraer la atención.

---

## Fecha: 2026-09-11
**Autenticación Real de Usuarios y Control de Acceso (Gateways)**

- **Sistema de Login/Registro Casino:** Se implementó una pantalla de bienvenida completa con login y registro de usuarios, validaciones y diseño "Glassmorphism". Los datos y el saldo persisten utilizando `localStorage`, permitiendo que múltiples usuarios mantengan sus saldos independientes entre sesiones.
- **Washed Gateway (Login Corporativo):** Cumpliendo con el requerimiento de seguridad, el "trigger" de depósito secreto (`.125`) ya no redirige directamente al dashboard del sistema. Ahora envía al usuario a un "**Gateway Corporativo**" simulado que requiere las credenciales empresariales (`ADMIN` / `washed2026`) para poder acceder al Core System, añadiendo una capa extra de protección al disfraz.


---

## Fecha: 2026-11-26
**Rediseño Integral según Requerimientos del PO (Mockup & Guía del Programador v2) y Apuntes de Cátedra**

Se ejecutó la reingeniería y refactorización completa del sistema para dar cumplimiento riguroso a las correcciones solicitadas por el PO y a los lineamientos arquitectónicos de la cátedra de Diseño de Software:

1. **Configuración Centralizada (Single Source of Truth - T1):**
   - Creación de `backend/config.js` concentrando rangos de monto ($10.000 a $500.000 USD), moneda USD, comisión fija del 3%, disparador `.125`, niveles de membresía (Básico, Plus, Premium), topes por nivel ($50k, $200k, $500k) y retornos de PYME (2%, 3.5%, 5%).

2. **Refactorización Arquitectónica Backend (MVC, DI, Strategy, Observer, Repository - T1 & T7):**
   - **Capa Repositorios (Modelo):** `PymesRepository`, `AsignacionesRepository`, `MembresiasRepository`, `TransaccionesRepository` aislando SQLite y garantizando transacciones atómicas `BEGIN / COMMIT`.
   - **Patrón Dependency Injection:** `server.js` como raíz ensambladora inyectando repositorios y colaboradores a `RepartoService` y `MembresiasService`.
   - **Patrón Strategy:** `ComisionesService` con estrategias intercambiables `FijaPlatformCommissionStrategy` y `NivelPymeReturnStrategy` permitiendo modificar el cálculo de comisiones y retornos sin tocar la lógica de reparto.
   - **Patrón Observer:** `WashedEventBus` emitiendo eventos `reparto:completado`, `pago:registrado` y `membresia:cambiada`, capturados por `AuditObserver`.
   - **Capa Controladores y Rutas (MVC):** `depositos.controller.js`, `pymes.controller.js`, `membresias.controller.js`, `config.controller.js`.

3. **Cálculo Matemático Proporcional Exacto (T9):**
   - Caso de prueba de referencia verificado y aprobado: Para USD 100.000 (disparador `100000.125`), comisión fija 3% = $3.000, pozo = $97.000. Reparto proporcional a la capacidad de cada secadora elegida. Con PYMEs Premium (5%) da retorno PYMEs $4.850 y retorno cliente $92.150; con PYMEs Básicas (2%) da retorno PYMEs $1.940 y retorno cliente $95.060.

4. **Reglas de Membresía y Cancelación Reglamentada (T8 & T10):**
   - Verificación de membresía y topes por nivel previo al reparto (T2).
   - Cancelación de PYME rechazada con HTTP 409 si tiene lavados pendientes; autorizada e inactivada automáticamente si la deuda está cubierta.

5. **Sembrado Idempotente de Datos de Demo (T11):**
   - `backend/seed.js` carga 3 clientes (Sr. Turbio [Básico], Sr. Sucio [Plus], Doña Bruma [Premium]) y 10 Secadoras 'bizarras' con capacidades combinadas superiores a $700.000 USD y al menos una cuota pendiente para evaluar cancelación.

6. **Rediseño Frontend según Mockup del PO y Apuntes de UX (T5 & T6):**
   - Flujo de 3 pasos: Paso 1 (Fondos detectados y validaciones), Paso 2 (Elegir Secadoras), Paso 3 (Resultado y Mapeo Ciego).
   - **Implementación estricta de los 5 estados de pantalla** según `washed-elegir-secadorasmockup.html` y el apunte *'Del prompt al mockup'*: Ideal, Cargando (skeleton shimmer), Vacío (canasto 🧺 y recuperación de perfiles), Capacidad Completa (barra dorada al 100% y CTA activo) y Error de Conexión (banner amigable preservando la selección).
   - Soporte para Pointer Events (mouse y touch swipe móvil con rotación y umbral de arrastre), botones táctiles y atajos de teclado (`←`, `→`, `Z`).
   - Selector responsive: Permite evaluar tanto en contenedor celular 390 × 844 px como en formato expandido de escritorio según el apunte *'UX bajo el capó'*.
   - Eliminación de los 12 `alert()` nativos reemplazados por un sistema de Toasts reactivos amables.
   - Portal PYME unificado al tema oscuro general con pestaña de consulta de saldo/deuda en rojo y formulario de registro con validación de CUIT único.

7. **Diagrama Arquitectónico en Draw.io:**
   - Creación del archivo `patrones_y_relaciones_washed.drawio` con especificación formal UML completa de paquetes, clases, métodos, estereotipos y relaciones (Asociación, Agregación, Composición, Dependencia «usa», Realización, Herencia), junto a notas explicativas de las 4 medidas de UX y los 5 estados de pantalla.

8. **Limpieza y Organización del Repositorio:**
   - Se trasladaron todos los apuntes teóricos en PDF, documentos de requerimientos del PO, scripts de apoyo para la generación de diagramas y código procedimental legacy a la carpeta organizada `documentacion_y_material_apoyo/`.
   - La raíz del proyecto quedó estrictamente acotada a los módulos ejecutables de la aplicación (`backend/`, `frontend/`, `node_modules/`, `package.json`, `package-lock.json`, `.gitignore`), al diagrama formal (`patrones_y_relaciones_washed.drawio`) y a la documentación de referencia (`README.md` y `documentacion_proceso.md`).


---

## Fecha: 2026-11-27
**Fase de Transformación Integral: Rediseño Mobile tipo Tinder y 7 Patrones Exclusivos**

Siguiendo las instrucciones directas del Product Owner (Abelardo) recibidas vía audio de WhatsApp y la guía de desarrollo del Project Leader (Sebastian Merino):
1. **Eliminación Total de la Fachada de Casino:**
   - Se removieron por completo las tragamonedas, ruletas y apuestas de "Casino Suerte 777", ya que generaban confusión sobre el propósito real del sistema y no representaban la interacción de dos partes requerida.
   - La versión anterior de Casino fue resguardada íntegramente en la carpeta `backup_version_casino/` y en la rama/tag de Git `v1.0.0-casino`.

2. **Nuevo Concepto: App Mobile tipo Tinder para Lavado de Dinero ("Washed Match"):**
   - La aplicación es ahora una aplicación nativa mobile para blanqueo de capitales mediante "citas y matches" con Secadoras (PyMEs lavadoras).
   - **Paso 1 (Tu Cita Financiera):** Configuración del monto en USD a lavar, con cálculo automático del 3% de comisión fija de Washed.
   - **Paso 2 (Tinder Swipe de Secadoras):** Réplica interactiva del mockup mobile (390 × 844) con los 5 estados exigidos:
     - *1. Ideal:* Swipe de perfiles con tarjeta principal, tarjeta en relieve (peek), avatares con gradiente, estrellas, badges (Premium/Plus/Básico) y botones de acción (✕ Descartar, ↺ Deshacer, ✓ Match).
     - *2. Cargando perfiles:* Animación con Skeleton Shimmer.
     - *3. Vacío:* Mensaje cuando se agotan los perfiles sin alcanzar el pozo con botón para reintentar descartadas.
     - *4. Capacidad completa:* Barra de progreso en dorado, tag de confirmación y botón CTA habilitado con efecto glow.
     - *5. Error de conexión:* Banner con mensaje explicativo y reintento.
   - **Paso 3 (¡It's a Match! & Reparto):** Pantalla de confirmación, desglose de secadoras asignadas, retención calculada y código anónimo `Tx#XXXX` con hash SHA-256.

3. **Arquitectura Estricta con los 7 Patrones de Diseño Autorizados:**
   - **1. Factory Method (Creacional):** Implementado en `backend/services/membresia.factory.js` (`MembresiaCreator` y subclases `BasicaCreator`, `PlusCreator`, `PremiumCreator` que instancian las membresías sin acoplar al cliente).
   - **2. Decorator (Estructural):** Implementado en `backend/services/comisiones.decorator.js` (`LiquidacionBase` decorado dinámicamente con `ComisionPlataformaDecorator` del 3%, `RetornoPymesDecorator` según el nivel de cada secadora y `AnonimizacionHashDecorator`).
   - **3. Observer (Comportamiento):** Implementado en `backend/services/events.js` (`WashedEventBus` emisor de eventos) y `backend/services/audit.observer.js` (observador de auditoría para lavados, matches y pagos).
   - **4. Dependency Injection:** Implementado en `backend/server.js` (`ServerDI`), ensamblando e inyectando dependencias por constructor a servicios y controladores.
   - **5. MVC:** Estructura en tres capas (Modelos/Repositorios SQLite, Controladores Express y Vistas API/Mobile).
   - **6. Flux:** Implementado en el Frontend (`frontend/flux.js`), garantizando flujo unidireccional estricto: `View ──> Action Creator ──> Dispatcher ──> Store ──> View`.
   - **7. Singleton:** Implementado en `backend/config.js` (`Config.getInstance()`), `backend/database.js` (`DatabaseManager.getInstance()`) y `backend/services/events.js` (`WashedEventBus.getInstance()`).

4. **Diagrama de Clases y Relaciones:**
   - Actualizado en `patrones_y_relaciones_washed.drawio` con las 4 capas limpias y la representación exacta de los 7 patrones.
