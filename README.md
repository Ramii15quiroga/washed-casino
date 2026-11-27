# Washed · Swipe. Match. Wash. (App Mobile de Blanqueo)

Aplicación móvil tipo Tinder de dos partes para blanqueo de capitales mediante "Matches con Secadoras (PyMEs lavadoras)", con diseño centrado en el mockup oficial (390 × 844 px) y arquitectura desacoplada basada estrictamente en los **7 patrones de diseño autorizados por la cátedra**.

---

## 🚀 Cómo Levantar el Proyecto

En una terminal dentro del directorio:

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor (inicializa y siembra la base de datos automáticamente)
npm start
```

Abrir en el navegador: **`http://localhost:3000`**

---

## 🏛️ Los 7 Patrones de Diseño Implementados

Cumpliendo estrictamente con la consigna de cátedra, el sistema utiliza única y exclusivamente:

1. **Factory Method (Creacional):**
   - `MembresiaFactory`, creador abstracto `MembresiaCreator` y subclases concretas (`BasicaCreator`, `PlusCreator`, `PremiumCreator`) que instancian los productos de membresía (`MembresiaBasica`, `MembresiaPlus`, `MembresiaPremium`) sin acoplar al cliente.
2. **Decorator (Estructural):**
   - Pipeline de cálculo de liquidación (`LiquidacionBase`) decorado dinámicamente con `ComisionPlataformaDecorator` (3% fijo de Washed), `RetornoPymesDecorator` (2%, 3.5% o 5% según membresía de la secadora) y `AnonimizacionHashDecorator` (cifrado con hash SHA-256 y token `Tx#`).
3. **Observer (Comportamiento):**
   - `WashedEventBus` (Subject) y `AuditObserver` (Observer) para auditoría desacoplada de eventos de lavado completado, matches de secadoras y cobros.
4. **Dependency Injection:**
   - Ensamblador central `ServerDI` (`server.js`) que inyecta repositorios, decoradores y bus de eventos por constructor a servicios y controladores.
5. **MVC (Arquitectural Backend):**
   - Modelos/Repositorios SQLite, Controladores Express y Vistas API JSON.
6. **Flux (Arquitectural Frontend):**
   - Flujo unidireccional estricto en la interfaz móvil: `MobileView ──> WashedActions ──> WashedDispatcher ──> WashedStore ──> MobileView`.
7. **Singleton (Creacional):**
   - Instancias únicas globales para `Config.getInstance()`, `DatabaseManager.getInstance()` y `WashedEventBus.getInstance()`.

---

## 📱 Flujo de la Aplicación Mobile (Tinder de Secadoras)

La aplicación corre en formato smartphone (390 × 844) e incluye barra inferior (*Bottom Navigation Bar*):

1. **Paso 1: Tu Cita Financiera (Configuración de Monto):**
   - Selección de monto en USD a lavar (ej. USD 100.000) y método de canalización (Efectivo, Cripto o Banca Suiza).
   - Cálculo automático del 3% de comisión de Washed y determinación del pozo neto.
2. **Paso 2: Tinder Swipe de Secadoras (Mockup con 5 Estados):**
   - **1 · Ideal:** Navegación por tarjetas de secadoras con avatar con gradiente, estrellas ★, badge de nivel, capacidad máxima y reseñas humorísticas. Botones: `✕ Descartar`, `↺ Deshacer`, `✓ Match / Elegir`.
   - **2 · Cargando:** Animación con esqueleto resplandeciente (*skeleton shimmer*).
   - **3 · Vacío:** Estado cuando se acaban las secadoras sin cubrir el pozo, con botón para recuperar las descartadas.
   - **4 · Capacidad Completa:** Barra dorada al 100% y activación del botón *"Ejecutar reparto"* con glow pulsante.
   - **5 · Error:** Banner explicativo con botón de reintento.
3. **Paso 3: ¡It's a Match! & Reparto:**
   - Pantalla de celebración estilo Tinder con código de transacción anónimo `Tx#XXXX`, desglose de secadoras asignadas y botón para retirar los fondos blanqueados.
4. **👑 Membresías:**
   - Visualización de planes Básico (hasta USD 50k), Plus (hasta USD 200k) y Premium (hasta USD 500k) generados por el Factory Method.
5. **🏢 Portal Secadora (PyME):**
   - Consulta con CUIT de saldo acumulado de comisiones y cobros pendientes, con opción de liquidación y cobro.

---

## 💾 Backups

La versión anterior (con temática de casino) fue completamente resguardada en:
- Directorio local: `backup_version_casino/`
- Rama Git: `backup-version-casino`
- Tag Git: `v1.0.0-casino`
