/**
 * Archivo: backend/routes/depositos.routes.js
 * Patrón: Controller/Router (MVC).
 */

const express = require('express');

function createDepositosRouter({ depositosController }) {
    const router = express.Router();

    // Depósito y ejecución de reparto
    router.post('/depositar', (req, res) => depositosController.depositar(req, res));

    // Retiro de fondos justificados por cliente
    router.post('/cliente/retirar', (req, res) => depositosController.retirar(req, res));

    return router;
}

module.exports = { createDepositosRouter };
