/**
 * Archivo: backend/services/membresias.service.js
 * Patrones aplicados: Factory Method + Dependency Injection + Observer
 * Propósito: Gestionar el ciclo de vida de membresías y suscripciones
 * delegando la instanciación de planes en MembresiaFactory.
 */

const { MembresiaFactory } = require('./membresia.factory');

class MembresiasService {
    constructor(membresiasRepo, eventBus, asignacionesRepo = null, pymesRepo = null) {
        this.membresiasRepo = membresiasRepo;
        this.eventBus = eventBus;
        this.asignacionesRepo = asignacionesRepo;
        this.pymesRepo = pymesRepo;
    }

    getPlanes() {
        return MembresiaFactory.listarPlanes();
    }

    obtenerPlanesDisponibles() {
        return this.getPlanes();
    }

    async getEstado(tipo, referencia) {
        return this.obtenerMembresiaActual(tipo, referencia);
    }

    async obtenerMembresiaActual(tipo, referencia) {
        const mem = await this.membresiasRepo.findByReferencia(tipo, referencia);
        if (!mem) {
            const basica = MembresiaFactory.obtenerMembresia('Basico');
            return {
                tipo,
                referencia,
                nivel: 'Basico',
                estado: 'activa',
                ...basica.obtenerDetalles()
            };
        }

        const producto = MembresiaFactory.obtenerMembresia(mem.nivel);
        return {
            ...mem,
            ...producto.obtenerDetalles()
        };
    }

    async suscribir({ tipo, referencia, nivel }) {
        const producto = MembresiaFactory.obtenerMembresia(nivel);
        const precio = tipo === 'cliente' ? producto.precioClienteUsd : producto.precioPymeUsd;

        const resultado = await this.membresiasRepo.cambiarNivel(tipo, referencia, nivel, precio);

        if (this.eventBus) {
            this.eventBus.emit('membresia:cambiada', { tipo, referencia, nivel, precio });
        }

        return {
            ...resultado,
            detallesPlan: producto.obtenerDetalles()
        };
    }

    async cancelarPyme(cuit) {
        if (this.asignacionesRepo) {
            const asignaciones = await this.asignacionesRepo.findByCuit(cuit);
            const pendientes = asignaciones.filter(a => a.estado === 'pendiente');
            if (pendientes.length > 0) {
                const err = new Error(`No se puede cancelar la suscripción de la Secadora: posee ${pendientes.length} asignación(es) de lavado pendiente(s) de liquidar.`);
                err.status = 400;
                throw err;
            }
        }
        const resultado = await this.cancelar('pyme', cuit);
        if (this.pymesRepo) {
            await this.pymesRepo.desactivarPorCuit(cuit);
        }
        return resultado;
    }

    async cancelar(tipo, referencia) {
        const resultado = await this.membresiasRepo.cancelar(tipo, referencia);
        if (this.eventBus) {
            this.eventBus.emit('membresia:cambiada', { tipo, referencia, nivel: 'Cancelada', estado: 'cancelada' });
        }
        return resultado;
    }
}

module.exports = MembresiasService;
