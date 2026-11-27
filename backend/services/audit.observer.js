/**
 * Archivo: backend/services/audit.observer.js
 * Patrón: Observer (Concrete Observer).
 * Por qué: Escucha eventos del sistema ('reparto:completado', 'pago:registrado', 'membresia:cambiada')
 * y genera registros de auditoría y métricas sin interferir en el flujo de ejecución principal.
 */

const eventBus = require('./events');

function registrarObservadoresAuditoria() {
    eventBus.on('reparto:completado', (datos) => {
        console.log(`[OBSERVER - AUDITORÍA] Reparto ejecutado exitosamente:
         - Tx ID: ${datos.transaccion_id}
         - Cliente: ${datos.cliente_usuario}
         - Monto original: USD ${datos.monto_original}
         - Pozo distribuido: USD ${datos.pozo}
         - Secadoras participantes: ${datos.asignaciones.length}
         - Plazo asignado: ${datos.plazo_meses} meses`);
    });

    eventBus.on('pago:registrado', (datos) => {
        console.log(`[OBSERVER - AUDITORÍA] Deuda de lavado cubierta por PYME:
         - Asignación ID: ${datos.asignacion_id}
         - CUIT / PYME: ${datos.pyme_nombre || datos.pyme_id}
         - Estado: Pagado (Lavado completado)`);
    });

    eventBus.on('membresia:cambiada', (datos) => {
        console.log(`[OBSERVER - AUDITORÍA] Cambio en membresía:
         - Tipo: ${datos.tipo}
         - Referencia: ${datos.referencia}
         - Nuevo Estado/Nivel: ${datos.estado || datos.nivel}
         - Evento: ${datos.accion}`);
    });
}

module.exports = { registrarObservadoresAuditoria };
