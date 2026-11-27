/**
 * Archivo: backend/routes/config.routes.js
 * Patrón: Controller/Router (MVC).
 */

const express = require('express');
const { getPublicConfig } = require('../controllers/config.controller');

function createConfigRouter() {
    const router = express.Router();
    router.get('/config', getPublicConfig);
    return router;
}

module.exports = { createConfigRouter };
