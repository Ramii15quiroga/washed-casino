/**
 * Archivo: backend/services/events.js
 * Patrón: Observer (Subject / Bus de eventos).
 * Por qué: Desacopla la lógica de negocio central (reparto, pagos, suscripciones)
 * de los observadores suscritos a los cambios de estado.
 */

const EventEmitter = require('events');

class WashedEventBus extends EventEmitter {}

const eventBus = new WashedEventBus();

module.exports = eventBus;
