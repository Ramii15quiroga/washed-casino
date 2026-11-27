/**
 * Archivo: backend/controllers/config.controller.js
 * Patrón: Controller (MVC).
 * Por qué: Expone la configuración pública del sistema para que el frontend no tenga valores mágicos en duro.
 */

const config = require('../config');

function getPublicConfig(req, res) {
    res.status(200).json({
        moneda: config.MONEDA,
        monto_min: config.MONTO_MIN,
        monto_max: config.MONTO_MAX,
        comision_fija: config.COMISION_PLATAFORMA,
        disparador: config.DISPARADOR,
        metodos_pago: config.METODOS_PAGO,
        metodo_defecto: config.METODO_DEFECTO,
        niveles: config.NIVELES,
        topes_cliente: config.TOPE_OPERACION_CLIENTE,
        retornos_pyme: config.RETORNO_PYME,
        precios_membresia: config.PRECIOS_MEMBRESIA
    });
}

module.exports = { getPublicConfig };
