/**
 * Archivo: backend/services/events.js
 * Patrón: Observer (Comportamiento) + Singleton (Creacional)
 * Propósito: Canal centralizado desacoplado para emitir y suscribirse a eventos de negocio
 * (lavado completado, match de secadora, cobro registrado, cambio de membresía).
 */

const EventEmitter = require('events');

class WashedEventBus extends EventEmitter {
    constructor() {
        super();
        if (WashedEventBus.instance) {
            return WashedEventBus.instance;
        }
        this.setMaxListeners(30);
        WashedEventBus.instance = this;
    }

    static getInstance() {
        if (!WashedEventBus.instance) {
            WashedEventBus.instance = new WashedEventBus();
        }
        return WashedEventBus.instance;
    }
}

const eventBusInstance = WashedEventBus.getInstance();
module.exports = {
    WashedEventBus,
    eventBus: eventBusInstance
};
