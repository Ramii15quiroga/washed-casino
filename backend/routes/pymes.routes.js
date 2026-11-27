/**
 * Archivo: backend/routes/pymes.routes.js
 * Patrón: Controller/Router (MVC).
 */

const express = require('express');

function createPymesRouter({ pymesController }) {
    const router = express.Router();

    // T5: Secadoras activas para el Swipe
    router.get('/pymes/disponibles', (req, res) => pymesController.getDisponibles(req, res));

    // T4: Registro de una nueva Secadora
    router.post('/pymes/registro', (req, res) => pymesController.registrar(req, res));

    // Consulta de saldo por CUIT (Portal PYME)
    router.get('/pyme/:cuit/saldo', (req, res) => pymesController.getSaldo(req, res));

    // T7: Pagar deuda / Jugar y cubrir deuda
    router.post('/pyme/pagar', (req, res) => pymesController.pagar(req, res));

    return router;
}

module.exports = { createPymesRouter };
