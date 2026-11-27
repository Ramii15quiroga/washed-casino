/**
 * Archivo: backend/services/audit.observer.js
 * Patrón: Observer (Comportamiento)
 * Propósito: Observador concreto que escucha eventos del WashedEventBus
 * y registra en bitácora de auditoría las operaciones financieras críticas.
 */

class AuditObserver {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.historial = [];
        this.iniciarSuscripciones();
    }

    iniciarSuscripciones() {
        this.eventBus.on('reparto:completado', (datos) => this.onRepartoCompletado(datos));
        this.eventBus.on('match:secadora', (datos) => this.onMatchSecadora(datos));
        this.eventBus.on('pago:registrado', (datos) => this.onPagoRegistrado(datos));
        this.eventBus.on('membresia:cambiada', (datos) => this.onMembresiaCambiada(datos));
    }

    onRepartoCompletado(tx) {
        const registro = {
            tipo: 'REPARTO_LAVADO',
            txId: tx.transaccion_id,
            monto: tx.monto_original,
            pozo: tx.pozo,
            comisionPlataforma: tx.comision_plataforma,
            retornoPymes: tx.retorno_pymes_total,
            retornoCliente: tx.retorno_cliente,
            secadorasAsignadas: tx.asignaciones ? tx.asignaciones.length : 0,
            timestamp: new Date().toISOString()
        };
        this.historial.push(registro);
        console.log(`[AUDIT OBSERVER] 🧺 Lavado Ejecutado: ${tx.transaccion_id} | Pozo: USD ${tx.pozo} | Asignado a ${registro.secadorasAsignadas} secadoras.`);
    }

    onMatchSecadora(datos) {
        console.log(`[AUDIT OBSERVER] 💖 Match Secadora: PyME CUIT ${datos.pymeCuit} agregada al carrito de lavado.`);
    }

    onPagoRegistrado(pago) {
        console.log(`[AUDIT OBSERVER] 💰 Pago a Secadora Registrado: Asignación #${pago.asignacionId} | Monto: USD ${pago.monto}`);
    }

    onMembresiaCambiada(m) {
        console.log(`[AUDIT OBSERVER] 👑 Membresía Actualizada: ${m.tipo} [${m.referencia}] -> Nivel: ${m.nivel}`);
    }

    getHistorial() {
        return [...this.historial];
    }
}

module.exports = AuditObserver;
