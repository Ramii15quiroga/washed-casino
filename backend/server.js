/**
 * Archivo: backend/server.js
 * Propósito: Punto de entrada del servidor Express.
 * Patrón: Ensamblador de Inyección de Dependencias (Dependency Injection Root) y Router MVC.
 * Por qué: Configura middlewares, inicializa repositorios y servicios inyectándoles sus dependencias,
 * monta las rutas y levanta el servidor web.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

const config = require('./config');
const { db, inicializarDB } = require('./database');
const { sembrarDatos } = require('./seed');

// Repositorios
const PymesRepository = require('./repositories/pymes.repo');
const AsignacionesRepository = require('./repositories/asignaciones.repo');
const MembresiasRepository = require('./repositories/membresias.repo');
const TransaccionesRepository = require('./repositories/transacciones.repo');

// Servicios y Patrones
const { ComisionesService, FijaPlatformCommissionStrategy, NivelPymeReturnStrategy } = require('./services/comisiones.service');
const eventBus = require('./services/events');
const { registrarObservadoresAuditoria } = require('./services/audit.observer');
const { createRepartoService } = require('./services/reparto.service');
const { createMembresiasService } = require('./services/membresias.service');

// Controladores
const { createDepositosController } = require('./controllers/depositos.controller');
const { createPymesController } = require('./controllers/pymes.controller');
const { createMembresiasController } = require('./controllers/membresias.controller');

// Rutas
const { createDepositosRouter } = require('./routes/depositos.routes');
const { createPymesRouter } = require('./routes/pymes.routes');
const { createMembresiasRouter } = require('./routes/membresias.routes');
const { createConfigRouter } = require('./routes/config.routes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Inicializar observador de auditoría (Observer Pattern)
registrarObservadoresAuditoria();

// Ensamblado de dependencias (Dependency Injection Container)
const pymesRepo = new PymesRepository(db);
const asignacionesRepo = new AsignacionesRepository(db);
const membresiasRepo = new MembresiasRepository(db);
const transaccionesRepo = new TransaccionesRepository(db);

const comisionesService = new ComisionesService({
    platformStrategy: new FijaPlatformCommissionStrategy(config.COMISION_PLATAFORMA),
    pymeStrategy: new NivelPymeReturnStrategy(config.RETORNO_PYME)
});

const repartoService = createRepartoService({
    config,
    pymesRepo,
    asignacionesRepo,
    transaccionesRepo,
    membresiasRepo,
    comisionesService,
    eventBus,
    db
});

const membresiasService = createMembresiasService({
    config,
    membresiasRepo,
    asignacionesRepo,
    pymesRepo,
    eventBus
});

const depositosController = createDepositosController({
    repartoService,
    transaccionesRepo,
    eventBus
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

// Middleware centralizado de errores
app.use((err, req, res, next) => {
    console.error('[SERVER ERROR]', err);
    res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor.' });
});

// Inicialización de DB y servidor
async function startServer() {
    try {
        await sembrarDatos();
        app.listen(config.PORT, () => {
            console.log(`===============================================`);
            console.log(` Washed & Casino Suerte 777 - Servidor Activo `);
            console.log(` Puerto: http://localhost:${config.PORT}            `);
            console.log(` Moneda oficial: ${config.MONEDA}                     `);
            console.log(`===============================================`);
        });
    } catch (error) {
        console.error('Error al arrancar el servidor:', error);
    }
}

startServer();

module.exports = app;
