/**
 * Archivo: backend/config.js
 * Patrón: Singleton (Creacional)
 * Propósito: Centralizar todas las reglas de negocio, parámetros operativos y constantes del sistema en una única instancia global.
 */

class Config {
    constructor() {
        if (Config.instance) {
            return Config.instance;
        }

        // Configuración operativa y monetaria
        this.MONEDA = 'USD';
        this.MONTO_MIN = 10000;
        this.MONTO_MAX = 500000;
        this.COMISION_PLATAFORMA = 0.03; // 3% fija que abona el cliente
        this.METODOS_PAGO = ['Efectivo', 'Cripto Anónimo', 'Transferencia Suiza'];
        this.METODO_DEFECTO = 'Efectivo';
        this.DISPARADOR = '.125';

        // Plazos de espera de lavado y retorno (meses)
        this.PLAZO_MIN = 1;
        this.PLAZO_MAX = 6;
        this.FACTOR_ESTACIONAL = 0.005;
        this.TOPE_PYME_PCT = null; // Sin tope por PYME

        // Membresías y niveles
        this.NIVELES = ['Basico', 'Plus', 'Premium'];

        // Topes de operación por nivel para el cliente
        this.TOPE_OPERACION_CLIENTE = {
            Basico: 50000,
            Plus: 200000,
            Premium: 500000
        };

        // Retorno porcentual de la PYME según su membresía (máx 5%)
        this.RETORNO_PYME = {
            Basico: 0.02,   // 2%
            Plus: 0.035,   // 3.5%
            Premium: 0.05   // 5%
        };

        // Costos de suscripción mensual simulada (en USD)
        this.PRECIOS_MEMBRESIA = {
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
        };

        this.PORT = process.env.PORT || 3000;
        Config.instance = this;
    }

    static getInstance() {
        if (!Config.instance) {
            Config.instance = new Config();
        }
        return Config.instance;
    }
}

// Exportamos la instancia única (Singleton) y la clase
const configInstance = Config.getInstance();
configInstance.Config = Config;
module.exports = configInstance;
