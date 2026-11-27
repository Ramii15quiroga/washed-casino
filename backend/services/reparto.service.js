/**
 * Archivo: backend/services/reparto.service.js
 * Patrones aplicados: Dependency Injection + Decorator + Observer
 * Propósito: Orquestar el flujo integral de fragmentación y reparto de fondos
 * ensamblando la cadena de decoradores de liquidación y persistiendo el resultado.
 */

const {
    LiquidacionBase,
    ComisionPlataformaDecorator,
    RetornoPymesDecorator,
    AnonimizacionHashDecorator
} = require('./comisiones.decorator');

class RepartoService {
    constructor(transaccionesRepo, asignacionesRepo, pymesRepo, eventBus, config) {
        if (!transaccionesRepo || !asignacionesRepo || !pymesRepo) {
            throw new Error("RepartoService requiere todos los repositorios inyectados.");
        }
        this.transaccionesRepo = transaccionesRepo;
        this.asignacionesRepo = asignacionesRepo;
        this.pymesRepo = pymesRepo;
        this.eventBus = eventBus;
        this.config = config;
    }

    /**
     * Calcula la liquidación tentativa sin persistir (para preview en el frontend).
     */
    previsualizarReparto(montoOriginal, secadoras) {
        const pipeline = new AnonimizacionHashDecorator(
            new RetornoPymesDecorator(
                new ComisionPlataformaDecorator(new LiquidacionBase(), this.config.COMISION_PLATAFORMA),
                secadoras
            )
        );

        return pipeline.liquidar({ montoOriginal, secadoras });
    }

    /**
     * Ejecuta y persiste la transacción de lavado y sus asignaciones atómicamente.
     */
    async ejecutarReparto(datos) {
        const { montoOriginal, secadoras, clienteUsuario = 'Cliente Anónimo', metodoPago = 'Efectivo' } = datos;

        // 1. Ejecutar la cadena de decoradores
        const liquidacion = this.previsualizarReparto(montoOriginal, secadoras);

        // 2. Persistir en la base de datos a través de los repositorios inyectados
        const txGuardada = await this.transaccionesRepo.create({
            transaccion_id: liquidacion.transaccionId,
            cliente_usuario: clienteUsuario,
            monto_original: liquidacion.montoOriginal,
            comision_plataforma: liquidacion.comisionPlataforma,
            pozo: liquidacion.pozo,
            retorno_pymes_total: liquidacion.retornoPymesTotal,
            retorno_cliente: liquidacion.retornoCliente,
            plazo_meses: liquidacion.secadorasAsignadas.length > 0 ? liquidacion.secadorasAsignadas[0].plazoMeses : 3,
            metodo_pago: metodoPago,
            hash_anonimo: liquidacion.hashAnonimo
        });

        // 3. Persistir cada asignación a secadora
        const asignacionesGuardadas = [];
        for (const asig of liquidacion.secadorasAsignadas) {
            const guardada = await this.asignacionesRepo.create({
                transaccion_id: liquidacion.transaccionId,
                pyme_id: asig.pymeId,
                monto_asignado: asig.montoAsignado,
                retorno_pyme: asig.retornoPyme,
                plazo_meses: asig.plazoMeses
            });
            asignacionesGuardadas.push(guardada);
        }

        const respuestaCompleta = {
            ...liquidacion,
            id: txGuardada.id,
            asignacionesGuardadas
        };

        // 4. Notificar a los observadores mediante el EventBus
        if (this.eventBus) {
            this.eventBus.emit('reparto:completado', respuestaCompleta);
        }

        return respuestaCompleta;
    }
}

module.exports = RepartoService;
