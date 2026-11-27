/**
 * Archivo: backend/routes/membresias.routes.js
 * Patrón: Controller/Router (MVC).
 */

const express = require('express');

function createMembresiasRouter({ membresiasController }) {
    const router = express.Router();

    router.get('/membresias/planes', (req, res) => membresiasController.getPlanes(req, res));
    router.get('/membresias/:tipo/:referencia', (req, res) => membresiasController.getEstado(req, res));
    router.post('/membresias/suscribir', (req, res) => membresiasController.suscribir(req, res));
    router.post('/membresias/cancelar', (req, res) => membresiasController.cancelar(req, res));

    return router;
}

module.exports = { createMembresiasRouter };
