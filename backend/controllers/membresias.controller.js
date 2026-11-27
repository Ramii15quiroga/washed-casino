/**
 * Archivo: backend/controllers/membresias.controller.js
 * Patrón: Controller (MVC).
 * Por qué: Gestiona endpoints de planes, suscripción y cancelación reglamentada de membresías (T8 y T10).
 */

function createMembresiasController({ membresiasService }) {
    return {
        getPlanes(req, res) {
            try {
                const planes = membresiasService.getPlanes();
                return res.status(200).json(planes);
            } catch (error) {
                return res.status(500).json({ error: "Error al obtener planes de membresía." });
            }
        },

        async getEstado(req, res) {
            try {
                const { tipo, referencia } = req.params;
                const estado = await membresiasService.getEstado(tipo, referencia);
                return res.status(200).json(estado);
            } catch (error) {
                return res.status(500).json({ error: "Error al consultar estado de membresía." });
            }
        },

        async suscribir(req, res) {
            try {
                const { tipo, referencia, nivel } = req.body;
                if (!tipo || !referencia || !nivel) {
                    return res.status(400).json({ error: "tipo ('cliente' o 'pyme'), referencia y nivel son obligatorios." });
                }
                const resultado = await membresiasService.suscribir({ tipo, referencia, nivel });
                return res.status(200).json(resultado);
            } catch (error) {
                const status = error.status || 500;
                return res.status(status).json({ error: error.message });
            }
        },

        // T10: Cancelación reglamentada
        async cancelar(req, res) {
            try {
                const { cuit } = req.body;
                if (!cuit) {
                    return res.status(400).json({ error: "Debe indicar el CUIT de la PYME a cancelar." });
                }
                const resultado = await membresiasService.cancelarPyme(cuit);
                return res.status(200).json(resultado);
            } catch (error) {
                const status = error.status || 500;
                return res.status(status).json({ error: error.message });
            }
        }
    };
}

module.exports = { createMembresiasController };
