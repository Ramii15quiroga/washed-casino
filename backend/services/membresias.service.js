/**
 * Archivo: backend/services/membresias.service.js
 * Propósito: Gestionar planes, suscripciones, consultas y la cancelación reglamentada de membresías (T8 y T10).
 */

function createMembresiasService({
    config,
    membresiasRepo,
    asignacionesRepo,
    pymesRepo,
    eventBus
}) {
    return {
        getPlanes() {
            return {
                niveles: config.NIVELES,
                topes_cliente: config.TOPE_OPERACION_CLIENTE,
                retornos_pyme: config.RETORNO_PYME,
                precios: config.PRECIOS_MEMBRESIA
            };
        },

        async getEstado(tipo, referencia) {
            const membresia = await membresiasRepo.findActiva(tipo, referencia);
            return membresia || { tipo, referencia, nivel: null, estado: 'inactiva' };
        },

        async suscribir({ tipo, referencia, nivel }) {
            if (!config.NIVELES.includes(nivel)) {
                const err = new Error(`Nivel inválido. Debe ser uno de: ${config.NIVELES.join(', ')}`);
                err.status = 400;
                throw err;
            }

            const precios = config.PRECIOS_MEMBRESIA[tipo] || {};
            const precioUsd = precios[nivel] || 99;

            // Cancelamos previa activa si existía para actualizar al nuevo nivel
            await membresiasRepo.cancelarPorReferencia(tipo, referencia);

            // Creamos la nueva membresía activa
            const res = await membresiasRepo.create({
                tipo,
                referencia,
                nivel,
                precio_usd: precioUsd
            });

            // Si es PYME, sincronizamos también su columna nivel en tabla pymes
            if (tipo === 'pyme') {
                const pyme = await pymesRepo.findByCuit(referencia) || await pymesRepo.findById(referencia);
                if (pyme) {
                    await new Promise((resolve) => {
                        pymesRepo.db.run(`UPDATE pymes SET nivel = ?, activa = 1 WHERE id = ?`, [nivel, pyme.id], resolve);
                    });
                }
            }

            // Registramos el pago simulado en pagos_membresia (T8)
            await membresiasRepo.registrarPago({
                membresia_id: res.id,
                monto_usd: precioUsd
            });

            eventBus.emit('membresia:cambiada', {
                tipo,
                referencia,
                nivel,
                accion: 'suscripcion_exitosa'
            });

            return { id: res.id, tipo, referencia, nivel, estado: 'activa', precio_usd: precioUsd };
        },

        // T10: Cancelación reglamentada de membresía PYME
        async cancelarPyme(cuit) {
            const pyme = await pymesRepo.findByCuit(cuit);
            if (!pyme) {
                const err = new Error("No se encontró una PYME registrada con ese CUIT.");
                err.status = 404;
                throw err;
            }

            // Contar asignaciones pendientes
            const pendientes = await asignacionesRepo.contarPendientesPorPymeId(pyme.id);
            if (pendientes > 0) {
                const err = new Error(`No podés cancelar: tenés ${pendientes} lavado${pendientes > 1 ? 's' : ''} pendiente${pendientes > 1 ? 's' : ''}.`);
                err.status = 409;
                throw err;
            }

            // Cancelar membresía y desactivar PYME para que no aparezca en el swipe
            await membresiasRepo.cancelarPorReferencia('pyme', pyme.id);
            await membresiasRepo.cancelarPorReferencia('pyme', pyme.cuit);
            await pymesRepo.setActiva(pyme.id, false);

            eventBus.emit('membresia:cambiada', {
                tipo: 'pyme',
                referencia: pyme.cuit,
                estado: 'cancelada',
                accion: 'cancelacion_suscripcion'
            });

            return {
                mensaje: "Membresía cancelada con éxito. La PYME fue desactivada de la red de Secadoras.",
                pyme_id: pyme.id,
                activa: false
            };
        }
    };
}

module.exports = { createMembresiasService };
