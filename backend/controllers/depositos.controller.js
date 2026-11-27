/**
 * Archivo: backend/controllers/depositos.controller.js
 * Patrón: Controller (MVC)
 * Propósito: Gestionar solicitudes HTTP para el lavado de dinero, preview de comisiones y retiros seguros.
 */

function createDepositosController({ repartoService, transaccionesRepo, pymesRepo }) {
    return {
        async previsualizar(req, res) {
            try {
                const { monto, secadoras, pyme_ids } = req.body;
                let listaSecadoras = secadoras;

                if ((!listaSecadoras || listaSecadoras.length === 0) && pyme_ids && pyme_ids.length > 0) {
                    listaSecadoras = await pymesRepo.findByIds(pyme_ids);
                }

                const preview = repartoService.previsualizarReparto(monto, listaSecadoras || []);
                return res.status(200).json(preview);
            } catch (error) {
                return res.status(400).json({ error: error.message || "Error al previsualizar la liquidación." });
            }
        },

        async depositar(req, res) {
            try {
                const { monto, secadoras, pyme_ids, cliente_usuario, metodo_pago } = req.body;
                let listaSecadoras = secadoras;

                if ((!listaSecadoras || listaSecadoras.length === 0) && pyme_ids && pyme_ids.length > 0) {
                    listaSecadoras = await pymesRepo.findByIds(pyme_ids);
                }

                const resultado = await repartoService.ejecutarReparto({
                    montoOriginal: monto,
                    secadoras: listaSecadoras,
                    clienteUsuario: cliente_usuario || 'Cliente Anónimo',
                    metodoPago: metodo_pago || 'Efectivo'
                });

                return res.status(200).json(resultado);
            } catch (error) {
                const status = error.status || 400;
                return res.status(status).json({ error: error.message || "Error interno al ejecutar el lavado de fondos." });
            }
        },

        async retirar(req, res) {
            try {
                const { transaccion_id } = req.body;
                if (!transaccion_id) {
                    return res.status(400).json({ error: "Debe proveer el ID de transacción a retirar." });
                }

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
