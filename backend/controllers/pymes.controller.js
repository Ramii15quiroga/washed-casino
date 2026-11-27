/**
 * Archivo: backend/controllers/pymes.controller.js
 * Patrón: Controller (MVC).
 * Por qué: Desacopla la gestión de solicitudes HTTP de Secadoras/PYMEs de la persistencia y reglas de negocio.
 */

function normalizarCuit(cuitRaw) {
    if (!cuitRaw) return '';
    const limpio = String(cuitRaw).replace(/\D/g, '');
    if (limpio.length === 11) {
        return `${limpio.substring(0, 2)}-${limpio.substring(2, 10)}-${limpio.substring(10, 11)}`;
    }
    return cuitRaw;
}

function validarFormatoCuit(cuit) {
    const regex = /^\d{2}-\d{8}-\d{1}$/;
    return regex.test(cuit);
}

function createPymesController({ pymesRepo, asignacionesRepo, membresiasService, eventBus }) {
    return {
        // T5: Secadoras disponibles para el Swipe (nunca expone razón social ni CUIT al cliente)
        async getDisponibles(req, res) {
            try {
                const secadoras = await pymesRepo.findAllActivasParaSwipe();
                return res.status(200).json(secadoras);
            } catch (error) {
                return res.status(500).json({ error: "Error al cargar la red de Secadoras." });
            }
        },

        // T4: Registro de una nueva PYME con CUIT único y membresía
        async registrar(req, res) {
            try {
                const { nombre, cuit, rubro, provincia, resena, capacidad_maxima, nivel } = req.body;

                if (!nombre || !cuit || !capacidad_maxima) {
                    return res.status(400).json({ error: "Nombre, CUIT y Capacidad Máxima son obligatorios." });
                }

                const cuitNormalizado = normalizarCuit(cuit);
                if (!validarFormatoCuit(cuitNormalizado)) {
                    return res.status(400).json({ error: "Formato de CUIT inválido. Debe ser XX-XXXXXXXX-X." });
                }

                // Validar CUIT único
                const existente = await pymesRepo.findByCuit(cuitNormalizado);
                if (existente && existente.activa) {
                    return res.status(409).json({ error: "Ya existe una PYME activa con ese CUIT." });
                }

                const capacidadNum = parseFloat(capacidad_maxima);
                if (isNaN(capacidadNum) || capacidadNum <= 0) {
                    return res.status(400).json({ error: "La capacidad máxima debe ser mayor a 0." });
                }

                const nivelElegido = nivel || 'Basico';

                const aliasSugerido = `Lavandería ${provincia || 'Industrial'} #${Math.floor(10 + Math.random() * 90)}`;

                const nuevaPyme = await pymesRepo.create({
                    nombre,
                    cuit: cuitNormalizado,
                    capacidad_maxima: capacidadNum,
                    alias_publico: aliasSugerido,
                    rubro: rubro || 'Lavado Textil y Sanitario',
                    provincia: provincia || 'Buenos Aires',
                    resena: resena || 'Servicio de lavado industrial de alta capacidad.',
                    calificacion: 4.8,
                    antiguedad_anios: 3,
                    nivel: nivelElegido
                });

                // Suscripción de membresía para la PYME (T8)
                await membresiasService.suscribir({
                    tipo: 'pyme',
                    referencia: cuitNormalizado,
                    nivel: nivelElegido
                });

                return res.status(201).json({
                    mensaje: "PYME registrada exitosamente en la red Washed.",
                    pyme_id: nuevaPyme.id,
                    cuit: cuitNormalizado,
                    alias_publico: aliasSugerido,
                    nivel: nivelElegido
                });
            } catch (error) {
                return res.status(500).json({ error: error.message || "Error al registrar la PYME." });
            }
        },

        // Consulta de saldo y deudas de la PYME (Portal PYME)
        async getSaldo(req, res) {
            try {
                const cuitParam = req.params.cuit;
                const cuitNormalizado = normalizarCuit(cuitParam);

                if (!validarFormatoCuit(cuitNormalizado)) {
                    return res.status(400).json({ error: "Formato de CUIT inválido. Debe ser XX-XXXXXXXX-X." });
                }

                const pyme = await pymesRepo.findByCuit(cuitNormalizado);
                if (!pyme) {
                    return res.status(404).json({ error: "No se encontró ninguna PYME registrada con ese CUIT." });
                }

                const asignaciones = await asignacionesRepo.findByCuit(cuitNormalizado);
                const pendientes = asignaciones.filter(a => a.estado === 'pendiente');
                const saldoPendiente = pendientes.reduce((acc, a) => acc + (Number(a.retorno_pyme) || Number(a.monto_asignado) || 0), 0);

                return res.status(200).json({
                    pyme: {
                        id: pyme.id,
                        nombre: pyme.nombre,
                        cuit: pyme.cuit,
                        activa: !!pyme.activa,
                        capacidad_maxima: pyme.capacidad_maxima,
                        nivel: pyme.nivel
                    },
                    saldo_pendiente: parseFloat(saldoPendiente.toFixed(2)),
                    saldo_acumulado: parseFloat(saldoPendiente.toFixed(2)),
                    asignaciones_pendientes: pendientes.length,
                    asignaciones: asignaciones
                });
            } catch (error) {
                return res.status(500).json({ error: "Error al consultar saldo de la PYME." });
            }
        },

        // T7: Pagar deuda / Cobrar comisiones
        async pagar(req, res) {
            try {
                const { asignacion_id, cuit } = req.body;
                if (!asignacion_id && !cuit) {
                    return res.status(400).json({ error: "Debe indicar la asignacion_id o el CUIT de la Secadora a liquidar." });
                }

                // Liquidación global de comisiones por CUIT (Portal Secadoras)
                if (cuit) {
                    const cuitNormalizado = normalizarCuit(cuit);
                    const asignaciones = await asignacionesRepo.findByCuit(cuitNormalizado);
                    const pendientes = asignaciones.filter(a => a.estado === 'pendiente');
                    if (pendientes.length === 0) {
                        return res.status(400).json({ error: "No hay comisiones de lavado pendientes para cobrar en esta Secadora." });
                    }
                    let totalLiquidado = 0;
                    for (const asig of pendientes) {
                        await asignacionesRepo.marcarComoPagada(asig.id);
                        totalLiquidado += (Number(asig.retorno_pyme) || Number(asig.monto_asignado) || 0);
                        eventBus.emit('pago:registrado', {
                            asignacion_id: asig.id,
                            pyme_id: asig.pyme_id,
                            monto: asig.monto_asignado
                        });
                    }
                    return res.status(200).json({
                        mensaje: `¡Comisiones cobradas con éxito! Se liquidaron ${pendientes.length} cuotas de lavado por un total de $${totalLiquidado.toLocaleString('es-AR')}.`,
                        cuotas_liquidadas: pendientes.length,
                        total: totalLiquidado
                    });
                }

                // Liquidación individual por ID de asignación
                const asignacion = await asignacionesRepo.findById(asignacion_id);
                if (!asignacion) {
                    return res.status(404).json({ error: `La asignación #${asignacion_id} no existe.` });
                }

                if (asignacion.estado === 'pagado') {
                    return res.status(409).json({ error: "Esta cuota de asignación ya fue cubierta y pagada anteriormente." });
                }

                await asignacionesRepo.marcarComoPagada(asignacion_id);

                eventBus.emit('pago:registrado', {
                    asignacion_id: asignacion_id,
                    pyme_id: asignacion.pyme_id,
                    monto: asignacion.monto_asignado
                });

                return res.status(200).json({
                    mensaje: "¡Comisión liquidada! Los fondos fueron procesados y la cuota cancelada.",
                    asignacion_id: asignacion_id
                });
            } catch (error) {
                return res.status(500).json({ error: "Error al procesar el pago de la cuota." });
            }
        }
    };
}

module.exports = { createPymesController };
