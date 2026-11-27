/**
 * Archivo: backend/server.js
 * Propósito: Punto de entrada del servidor Express.
 * Patrones aplicados:
 *  - Dependency Injection (DI Root / Assembler)
 *  - Singleton (Database, Config, EventBus)
 *  - MVC (Routers y Controladores)
 *  - Observer (Auditoría suscrita a eventos)
 *  - Factory Method (Instanciación de Membresías)
 *  - Decorator (Pipeline de cálculo de liquidación)
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

// 1. Singletons
const config = require('./config');
const { db } = require('./database');
const { eventBus } = require('./services/events');
const { sembrarDatos } = require('./seed');

// 2. Repositorios (Capa Modelo)
const PymesRepository = require('./repositories/pymes.repo');
const AsignacionesRepository = require('./repositories/asignaciones.repo');
const MembresiasRepository = require('./repositories/membresias.repo');
const TransaccionesRepository = require('./repositories/transacciones.repo');

// 3. Servicios y Patrones (Observer, Decorator, Factory Method)
const AuditObserver = require('./services/audit.observer');
const RepartoService = require('./services/reparto.service');
const MembresiasService = require('./services/membresias.service');

// 4. Controladores (Capa Controlador - MVC)
const { createDepositosController } = require('./controllers/depositos.controller');
const { createPymesController } = require('./controllers/pymes.controller');
const { createMembresiasController } = require('./controllers/membresias.controller');

// 5. Rutas (Capa Router - MVC)
const { createDepositosRouter } = require('./routes/depositos.routes');
const { createPymesRouter } = require('./routes/pymes.routes');
const { createMembresiasRouter } = require('./routes/membresias.routes');
const { createConfigRouter } = require('./routes/config.routes');

const app = express();

// Middlewares estándar
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// ==========================================
// ENSAMBLADOR DE DEPENDENCY INJECTION (DI ROOT)
// ==========================================

// Observador de Auditoría (Observer)
const auditObserver = new AuditObserver(eventBus);

// Instanciación de Repositorios (Model)
const pymesRepo = new PymesRepository(db);
const asignacionesRepo = new AsignacionesRepository(db);
const membresiasRepo = new MembresiasRepository(db);
const transaccionesRepo = new TransaccionesRepository(db);

// Inyección de dependencias en Servicios
const repartoService = new RepartoService(
    transaccionesRepo,
    asignacionesRepo,
    pymesRepo,
    eventBus,
    config
);

const membresiasService = new MembresiasService(
    membresiasRepo,
    eventBus,
    asignacionesRepo,
    pymesRepo
);

// Inyección de dependencias en Controladores (MVC)
const depositosController = createDepositosController({
    repartoService,
    transaccionesRepo,
    pymesRepo
});

const pymesController = createPymesController({
    pymesRepo,
    asignacionesRepo,
    membresiasService,
    eventBus
});

const membresiasController = createMembresiasController({
    membresiasService
});

// Montar Rutas API (MVC)
app.use('/api', createConfigRouter());
app.use('/api', createDepositosRouter({ depositosController }));
app.use('/api', createPymesRouter({ pymesController }));
app.use('/api', createMembresiasRouter({ membresiasController }));

// Ruta de diagnóstico de auditoría
app.get('/api/auditoria', (req, res) => {
    res.json(auditObserver.getHistorial());
});

// Middleware centralizado de errores
app.use((err, req, res, next) => {
    console.error('[SERVER ERROR]', err);
    res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor.' });
});

// Inicialización de la base de datos y arranque del servidor
async function startServer() {
    try {
        await sembrarDatos();
        app.listen(config.PORT, () => {
            console.log(`===============================================`);
            console.log(` WASHED · Swipe. Match. Wash. (App Mobile)   `);
            console.log(` Puerto activo: http://localhost:${config.PORT}      `);
            console.log(` Moneda oficial: ${config.MONEDA}                     `);
            console.log(` Patrones GoF/Arch: Factory Method, Decorator, `);
            console.log(`           Observer, DI, MVC, Flux, Singleton `);
            console.log(`===============================================`);
        });
    } catch (error) {
        console.error('Error al arrancar el servidor Washed:', error);
    }
}

startServer();

module.exports = app;
