/**
 * Archivo: backend/services/comisiones.service.js
 * Patrón: Strategy.
 * Por qué: Permite encapsular los algoritmos de cálculo de comisiones (plataforma) y retornos
 * (PYMEs según nivel de membresía) como familias de estrategias intercambiables, haciendo extensible
 * el sistema sin modificar la lógica del reparto (cumpliendo Open/Closed Principle).
 */

const config = require('../config');

// --- Estrategias de Comisión de Plataforma ---
class BasePlatformCommissionStrategy {
    calcular(monto) {
        throw new Error("Método calcular() debe ser implementado.");
    }
}

class FijaPlatformCommissionStrategy extends BasePlatformCommissionStrategy {
    constructor(tasaFija = config.COMISION_PLATAFORMA) {
        super();
        this.tasaFija = tasaFija; // 0.03 (3%)
    }

    calcular(monto) {
        return parseFloat((monto * this.tasaFija).toFixed(2));
    }
}

// --- Estrategias de Retorno de PYME ---
class BasePymeReturnStrategy {
    calcular(montoAsignado, nivel) {
        throw new Error("Método calcular() debe ser implementado.");
    }
}

class NivelPymeReturnStrategy extends BasePymeReturnStrategy {
    constructor(tablaRetornos = config.RETORNO_PYME) {
        super();
        this.tablaRetornos = tablaRetornos;
    }

    calcular(montoAsignado, nivel) {
        const tasa = this.tablaRetornos[nivel] || this.tablaRetornos.Basico || 0.02;
        return {
            tasa,
            retorno: parseFloat((montoAsignado * tasa).toFixed(2))
        };
    }
}

// --- Contexto Strategy: ComisionesService ---
class ComisionesService {
    constructor({ platformStrategy, pymeStrategy } = {}) {
        this.platformStrategy = platformStrategy || new FijaPlatformCommissionStrategy();
        this.pymeStrategy = pymeStrategy || new NivelPymeReturnStrategy();
    }

    setPlatformStrategy(strategy) {
        this.platformStrategy = strategy;
    }

    setPymeStrategy(strategy) {
        this.pymeStrategy = strategy;
    }

    calcularComisionPlataforma(monto) {
        return this.platformStrategy.calcular(monto);
    }

    calcularRetornoPyme(montoAsignado, nivel) {
        return this.pymeStrategy.calcular(montoAsignado, nivel);
    }
}

module.exports = {
    ComisionesService,
    FijaPlatformCommissionStrategy,
    NivelPymeReturnStrategy
};
