/**
 * Archivo: backend/services/membresia.factory.js
 * Patrón: Factory Method (Creacional)
 * Propósito: Definir una interfaz para crear objetos de membresía,
 * pero permitir que las subclases creadoras decidan qué clase concreta instanciar.
 * Cumple estrictamente con el apunte de cátedra 'Clase_FactoryMethod_Apunte.pdf'.
 */

// ==========================================
// 1. PRODUCTO BASE Y PRODUCTOS CONCRETOS
// ==========================================

class MembresiaProduct {
    constructor(nivel, topeLavadoUsd, retornoPymePct, precioClienteUsd, precioPymeUsd, badgeColor, descripcion) {
        this.nivel = nivel;
        this.topeLavadoUsd = topeLavadoUsd;
        this.retornoPymePct = retornoPymePct;
        this.precioClienteUsd = precioClienteUsd;
        this.precioPymeUsd = precioPymeUsd;
        this.badgeColor = badgeColor;
        this.descripcion = descripcion;
    }

    validarMonto(montoUsd) {
        return montoUsd <= this.topeLavadoUsd;
    }

    obtenerDetalles() {
        return {
            nivel: this.nivel,
            topeLavadoUsd: this.topeLavadoUsd,
            retornoPymePct: this.retornoPymePct,
            precioClienteUsd: this.precioClienteUsd,
            precioPymeUsd: this.precioPymeUsd,
            badgeColor: this.badgeColor,
            descripcion: this.descripcion
        };
    }
}

class MembresiaBasica extends MembresiaProduct {
    constructor() {
        super(
            'Basico',
            50000,
            0.02, // 2%
            99,
            49,
            '#00e5ff',
            'Plan Estándar: Hasta USD 50.000 por operación. Retorno a Secadoras: 2%.'
        );
    }
}

class MembresiaPlus extends MembresiaProduct {
    constructor() {
        super(
            'Plus',
            200000,
            0.035, // 3.5%
            249,
            99,
            '#6aa7ff',
            'Plan Intermedio: Hasta USD 200.000 por operación. Retorno a Secadoras: 3.5%.'
        );
    }
}

class MembresiaPremium extends MembresiaProduct {
    constructor() {
        super(
            'Premium',
            500000,
            0.05, // 5%
            499,
            199,
            '#f9a826',
            'Plan VIP: Hasta USD 500.000 por operación. Retorno a Secadoras: 5.0%.'
        );
    }
}

// ==========================================
// 2. CREADOR ABSTRACTO / BASE Y CONCRETOS (FACTORY METHOD)
// ==========================================

class MembresiaCreator {
    // Factory Method que deben implementar las subclases
    crearMembresia() {
        throw new Error("El método crearMembresia() debe ser implementado por la subclase.");
    }

    // Operación base que aprovecha el producto creado
    obtenerFicha() {
        const membresia = this.crearMembresia();
        return membresia.obtenerDetalles();
    }
}

class BasicaCreator extends MembresiaCreator {
    crearMembresia() {
        return new MembresiaBasica();
    }
}

class PlusCreator extends MembresiaCreator {
    crearMembresia() {
        return new MembresiaPlus();
    }
}

class PremiumCreator extends MembresiaCreator {
    crearMembresia() {
        return new MembresiaPremium();
    }
}

// ==========================================
// 3. REGISTRO Y DESPACHADOR CENTRAL
// ==========================================

class MembresiaFactory {
    static creadores = {
        'Basico': new BasicaCreator(),
        'Plus': new PlusCreator(),
        'Premium': new PremiumCreator()
    };

    static obtenerMembresia(nivel) {
        const creador = this.creadores[nivel] || this.creadores['Basico'];
        return creador.crearMembresia();
    }

    static listarPlanes() {
        return Object.keys(this.creadores).map(nivel => this.creadores[nivel].obtenerFicha());
    }
}

module.exports = {
    MembresiaProduct,
    MembresiaBasica,
    MembresiaPlus,
    MembresiaPremium,
    MembresiaCreator,
    BasicaCreator,
    PlusCreator,
    PremiumCreator,
    MembresiaFactory
};
