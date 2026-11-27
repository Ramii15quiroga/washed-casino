/**
 * Archivo: backend/config.js
 * Propósito: Centralizar todas las reglas de negocio, parámetros operativos y constantes del sistema.
 * Principio: Single Source of Truth (SSOT). Modificar aquí permite ajustar reglas de negocio sin alterar la lógica de los servicios.
 */

module.exports = {
    // Configuración operativa y monetaria
    MONEDA: 'USD',
    MONTO_MIN: 10000,
    MONTO_MAX: 500000,
    COMISION_PLATAFORMA: 0.03, // 3% fija que abona el cliente
    METODOS_PAGO: ['Efectivo', 'Virtual'],
    METODO_DEFECTO: 'Efectivo',
    DISPARADOR: '.125',

    // Plazos de espera de lavado y retorno (meses)
    PLAZO_MIN: 1,
    PLAZO_MAX: 6,
    FACTOR_ESTACIONAL: 0.005,
    TOPE_PYME_PCT: null, // Sin tope por PYME

    // Membresías y niveles
    NIVELES: ['Basico', 'Plus', 'Premium'],

    // Topes de operación por nivel para el cliente
    TOPE_OPERACION_CLIENTE: {
        Basico: 50000,
        Plus: 200000,
        Premium: 500000
    },

    // Retorno porcentual de la PYME según su membresía (máx 5%)
    RETORNO_PYME: {
        Basico: 0.02,   // 2%
        Plus: 0.035,   // 3.5%
        Premium: 0.05  // 5%
    },

    // Costos de suscripción mensual simulada (en USD)
    PRECIOS_MEMBRESIA: {
        cliente: {
            Basico: 99,
            Plus: 249,
            Premium: 499
        },
        pyme: {
            Basico: 49,
            Plus: 99,
            Premium: 199
        }
    },

    // Puerto del servidor
    PORT: process.env.PORT || 3000
};
