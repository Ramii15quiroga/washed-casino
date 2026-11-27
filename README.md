# Washed · Suerte 777 (Desarrollo y Diseño de Software)

Sistema de simulación financiera y blanqueo estructurado con fachada lúdica (Casino Suerte 777), arquitectura desacoplada en capas (MVC, MVVM, Dependency Injection, Strategy, Observer, Repository) y experiencia de usuario alineada con los apuntes de cátedra y mockups del PO.

---

## 🚀 Cómo Levantar el Proyecto

En una terminal limpia dentro de este directorio:

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor (inicializa y siembra la base de datos automáticamente)
npm start
```

Abrir en el navegador: **`http://localhost:3000`**

---

## 👥 Usuarios de Evaluación (Demo EGI)

El sistema viene preconfigurado con 3 clientes y 10 PYMEs bizarras sembrados automáticamente de forma idempotente (`backend/seed.js`):

| Usuario | Contraseña | Nivel de Membresía | Tope por Operación | Saldo Inicial |
| :--- | :--- | :--- | :--- | :--- |
| **Sr. Turbio** | `turbio123` | **Básico** | USD 50.000 | USD 150.000 |
| **Sr. Sucio** | `sucio123` | **Plus** | USD 200.000 | USD 250.000 |
| **Doña Bruma** | `bruma123` | **Premium** | USD 500.000 | USD 500.000 |

> **Acceso Rápido:** En la pantalla de login del Casino podés hacer clic directamente en cualquiera de las píldoras de acceso rápido para autenticarte al instante sin tipear.

### Credenciales Corporativas Washed
* **Usuario:** `ADMIN`
* **Contraseña:** `washed2026`

---

## 🔄 Flujo Completo del Sistema

1. **Casino Suerte 777 (Fachada):** Jugá a las tragamonedas o realizá apuestas normales en USD.
2. **Disparador Secreto:** Hacé clic en **"Depositar"** e ingresá un monto que finalice con `.125` (ejemplo: `100000.125`).
3. **Paso 1 Washed (Fondos):** Detección de fondos, cálculo automático de comisión de plataforma (3% fija) y pozo neto (97%), con validación contra el tope de la membresía del cliente.
4. **Paso 2 Washed (Elegir Secadoras - Mockup PO con 5 Estados):**
   * **Ideal:** Tarjetas con avatar, alias anónimo, calificación ★, insignia de nivel y capacidad.
   * **Cargando:** Silueta skeleton shimmer.
   * **Vacío:** Canasto 🧺 al agotarse las tarjetas sin alcanzar la capacidad, con opción de recuperar descartadas.
   * **Capacidad Completa:** Barra dorada al 100% y activación del botón *"Ejecutar reparto"*.
   * **Error:** Banner amigable de desconexión sin pérdida de selección previa y con botón de reintento.
   * **Interactividad:** Swipe con el mouse o dedo en celular (pointer events), botones táctiles y atajos de teclado (`←`, `→`, `Z`).
   * **Selector de Dispositivo:** Alterná entre la vista celular mobile-first (390 × 844 px) y la vista expandida de escritorio.
5. **Paso 3 Washed (Resultado):** Mapeo ciego con `Tx#`, comisiones exactas, tabla anonimizada y botón para simular el paso del tiempo.
6. **Cobro Limpio:** Al simular el paso del tiempo, hacé un giro en cualquier tragamonedas del casino para recibir el **Mega Jackpot** justificando el retorno limpio de tu dinero.
7. **Portal PYME (Tema Oscuro):**
   * Consulta de deuda en rojo con CUIT (ej: `30-71789012-7`).
   * Botón *"Jugar y Cubrir Deuda"* para simular el pago de la cuota.
   * Botón *"Cancelar Suscripción"* que respeta la regla de negocio: **rechaza si tiene lavados pendientes** y **permite la cancelación** una vez cubierta la deuda.
   * Pestaña *"Registrar mi Empresa"* para afiliar nuevas secadoras con CUIT único.

---

## 📄 Documentación y Guías Entregables

1. 👉 **`Guia_Completa_Casino_y_Washed.pdf`**:
   Documento PDF completo de 12 páginas con **18 capturas reales** tomadas en vivo desde la aplicación. Cubre todas las pantallas del Casino, animación de rodillos, Gateway corporativo, los 3 pasos de Washed, los 5 estados de pantalla del mockup, el retorno por Jackpot y el Portal PYME.

2. 👉 **`patrones_y_relaciones_washed.drawio`**:
   Diagrama formal UML en 4 capas verticales que modela los patrones de diseño (MVC, MVVM, DI, Strategy, Observer, Repository) y relaciones entre objetos.

3. 👉 **`documentacion_proceso.md`**:
   Bitácora técnica con la cronología completa de decisiones de diseño, algoritmos y justificaciones.

---

## 📐 Diagrama de Arquitectura y Patrones en Draw.io

El archivo con el modelado formal de todos los patrones y relaciones entre objetos es:
👉 **`patrones_y_relaciones_washed.drawio`**

Podés abrirlo directamente en [draw.io](https://app.diagrams.net/), en la extensión Draw.io de VS Code / Antigravity, o importarlo como XML.

### Patrones Implementados y Documentados:
* **MVC (Model-View-Controller):** Backend estructurado en `repositories` (Modelo), `controllers`/`routes` (Controlador) y Frontend reactivo (Vista).
* **MVVM (Model-View-ViewModel):** En el frontend Vue 3, con enlace bidireccional de datos (`v-model`), directivas reactivas y aislamiento del DOM.
* **Dependency Injection:** En `server.js` y `reparto.service.js`, inyectando repositorios y servicios colaboradores vía constructor/fábrica para bajo acoplamiento.
* **Strategy:** En `comisiones.service.js`, con estrategias intercambiables para comisiones fijas de plataforma y retornos variables por nivel de PYME (`FijaPlatformCommissionStrategy` y `NivelPymeReturnStrategy`).
* **Observer:** En `events.js` y `audit.observer.js` mediante `EventEmitter`, desacoplando la auditoría de eventos de negocio (`reparto:completado`, `pago:registrado`, `membresia:cambiada`).
* **Repository:** En `repositories/`, aislando las sentencias SQL y transacciones atómicas de la lógica de negocio.

---

## 📂 Material de Apoyo y Documentación Externa

Todo el material teórico y fuentes originales se encuentra organizado en:
👉 **`documentacion_y_material_apoyo/`**
* `apuntes/`: PDFs de la cátedra (MVC, Dependency Injection, Observer, Relaciones entre Objetos, HCI, UX, Prompt Mockup).
* `correcciones_y_cambios_pedidos_por_el_po/`: Guía técnica y mockup HTML entregados por el PO.
* `especificaciones_originales/`: Documentos Word y especificaciones iniciales del algoritmo.
* `scripts_auxiliares/`: Scripts Python que automatizaron la generación del diagrama `.drawio`.
* `legacy_code/`: Scripts y módulos procedimentales previos que fueron reemplazados por la arquitectura en capas.
