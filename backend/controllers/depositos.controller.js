/**
 * Archivo: backend/controllers/depositos.controller.js
 * Patrón: Controller (MVC).
 * Por qué: Es el punto de entrada para las acciones del usuario vinculadas a depósitos y retiros.
 * Transforma las solicitudes HTTP en llamadas a los servicios de dominio y devuelve respuestas JSON uniformes.
 */

function createDepositosController({ repartoService, transaccionesRepo, eventBus }) {
    return {
        async depositar(req, res) {
            try {
                const { monto, metodo_pago, cliente_usuario, pyme_ids } = req.body;
                const resultado = await repartoService.procesarReparto({
                    monto,
                    metodo_pago,
                    cliente_usuario,
                    pyme_ids
                });
                return res.status(200).json(resultado);
            } catch (error) {
                const status = error.status || 500;
                return res.status(status).json({ error: error.message || "Error interno al procesar el reparto." });
            }
        },

        async retirar(req, res) {
            try {
                const { transaccion_id } = req.body;
                if (!transaccion_id) {
                    return res.status(400).json({ error: "Debe proveer el ID de transacción a retirar." });
                }

                // T7: Validar que la transacción realmente exista
                const tx = await transaccionesRepo.findById(transaccion_id);
                if (!tx) {
                    return res.status(404).json({ error: `La transacción ${transaccion_id} no fue encontrada en el sistema.` });
                }

                if (tx.estado === 'retirado') {
                    return res.status(409).json({ error: "Esta transacción ya ha sido retirada previamente." });
                }

                await transaccionesRepo.marcarComoRetirada(transaccion_id);
                return res.status(200).json({
                    mensaje: "Retiro procesado con éxito. Fondos blanqueados y acreditados.",
                    transaccion_id: transaccion_id,
                    monto_retirado: tx.retorno_cliente
                });
            } catch (error) {
                return res.status(500).json({ error: "Error al procesar el retiro del cliente." });
            }
        }
    };
}

module.exports = { createDepositosController };
