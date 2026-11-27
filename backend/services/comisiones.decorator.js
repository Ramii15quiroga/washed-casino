/**
 * Archivo: backend/services/comisiones.decorator.js
 * Patrón: Decorator (Estructural)
 * Propósito: Agregar dinámicamente responsabilidades y cálculos adicionales al proceso de liquidación
 * (comisión fija de plataforma, retención por nivel de secadora y cifrado/anonimización),
 * cumpliendo estrictamente con el apunte de cátedra 'Decorator_Apunte.pdf'.
 */

const crypto = require('crypto');

// ==========================================
// 1. COMPONENTE BASE (INTERFAZ Y CONCRETO)
// ==========================================

class LiquidacionBase {
    liquidar(contexto) {
        const monto = parseFloat(contexto.montoOriginal);
        if (isNaN(monto) || monto <= 0) {
            throw new Error("El monto a lavar debe ser un número positivo.");
        }

        return {
            montoOriginal: monto,
            pozo: monto,
            comisionPlataforma: 0,
            tasaPlataformaPct: 0,
            retornoPymesTotal: 0,
            retornoCliente: monto,
            secadorasAsignadas: [],
            hashAnonimo: null,
            decoradoresAplicados: ['LiquidacionBase: Pozo inicial bruto']
        };
    }
}

// ==========================================
// 2. DECORADOR ABSTRACTO / BASE
// ==========================================

class LiquidacionDecorator {
    constructor(componente) {
        if (!componente) {
            throw new Error("El decorador requiere un componente que implementar.");
        }
        this.componente = componente;
    }

    liquidar(contexto) {
        return this.componente.liquidar(contexto);
    }
}

// ==========================================
// 3. DECORADORES CONCRETOS
// ==========================================

/**
 * Decorador 1: Aplica el 3% de comisión fija de la plataforma Washed sobre el monto bruto.
 */
class ComisionPlataformaDecorator extends LiquidacionDecorator {
    constructor(componente, tasaFija = 0.03) {
        super(componente);
        this.tasaFija = tasaFija;
    }

    liquidar(contexto) {
        const resultado = super.liquidar(contexto);
        const comision = Math.round(resultado.montoOriginal * this.tasaFija * 100) / 100;
        const pozoNeto = Math.round((resultado.montoOriginal - comision) * 100) / 100;

        resultado.comisionPlataforma = comision;
        resultado.tasaPlataformaPct = this.tasaFija * 100;
        resultado.pozo = pozoNeto;
        resultado.retornoCliente = pozoNeto;
        resultado.decoradoresAplicados.push(`ComisionPlataformaDecorator: 3% deducido (USD ${comision})`);

        return resultado;
    }
}

/**
 * Decorador 2: Fragmenta el pozo neto entre las secadoras elegidas y calcula
 * la retención que le corresponde a cada PYME según su membresía (2%, 3.5% o 5%).
 */
class RetornoPymesDecorator extends LiquidacionDecorator {
    constructor(componente, secadorasElegidas = []) {
        super(componente);
        this.secadorasElegidas = secadorasElegidas;
    }

    liquidar(contexto) {
        const resultado = super.liquidar(contexto);
        const pozo = resultado.pozo;
        const secadoras = this.secadorasElegidas.length > 0 ? this.secadorasElegidas : (contexto.secadoras || []);

        if (!secadoras || secadoras.length === 0) {
            throw new Error("Debe seleccionar al menos una Secadora para ejecutar el reparto.");
        }

        // Capacidad total de las secadoras elegidas
        const capacidadTotal = secadoras.reduce((sum, s) => sum + (parseFloat(s.capacidad_maxima) || 0), 0);
        if (capacidadTotal < pozo) {
            throw new Error(`La capacidad total de las secadoras elegidas (USD ${capacidadTotal}) no cubre el pozo a repartir (USD ${pozo}).`);
        }

        let retornoTotalPymes = 0;
        let acumuladoAsignado = 0;

        const asignaciones = secadoras.map((sec, index) => {
            const cap = parseFloat(sec.capacidad_maxima);
            // Proporción de la secadora en el pozo
            let montoAsignado = 0;
            if (index === secadoras.length - 1) {
                // Última secadora absorbe el remanente exacto por redondeos
                montoAsignado = Math.round((pozo - acumuladoAsignado) * 100) / 100;
            } else {
                const fraccion = cap / capacidadTotal;
                montoAsignado = Math.round(pozo * fraccion * 100) / 100;
                acumuladoAsignado += montoAsignado;
            }

            // Tasa de retorno de la PYME según su nivel
            const nivel = sec.nivel || 'Basico';
            let tasaRetorno = 0.02; // Básico 2%
            if (nivel === 'Plus') tasaRetorno = 0.035; // Plus 3.5%
            else if (nivel === 'Premium') tasaRetorno = 0.05; // Premium 5%

            const retornoPyme = Math.round(montoAsignado * tasaRetorno * 100) / 100;
            retornoTotalPymes += retornoPyme;

            // Plazo estacional (1 a 6 meses)
            const plazoMeses = Math.min(6, Math.max(1, Math.round(1 + ((montoAsignado / 10000) * 0.005 * 10))));

            return {
                pymeId: sec.id,
                alias: sec.alias_publico || sec.nombre,
                cuit: sec.cuit,
                nivel: nivel,
                tasaPct: tasaRetorno * 100,
                montoAsignado: montoAsignado,
                retornoPyme: retornoPyme,
                plazoMeses: plazoMeses
            };
        });

        retornoTotalPymes = Math.round(retornoTotalPymes * 100) / 100;
        const retornoClienteFinal = Math.round((pozo - retornoTotalPymes) * 100) / 100;

        resultado.retornoPymesTotal = retornoTotalPymes;
        resultado.retornoCliente = retornoClienteFinal;
        resultado.secadorasAsignadas = asignaciones;
        resultado.decoradoresAplicados.push(`RetornoPymesDecorator: ${asignaciones.length} secadoras calculadas (Retención total: USD ${retornoTotalPymes})`);

        return resultado;
    }
}

/**
 * Decorador 3: Genera hash criptográfico y código de transacción anónimo Tx#
 * para ocultar nombres en el flujo de ciego.
 */
class AnonimizacionHashDecorator extends LiquidacionDecorator {
    constructor(componente) {
        super(componente);
    }

    liquidar(contexto) {
        const resultado = super.liquidar(contexto);
        const seed = `${resultado.montoOriginal}-${Date.now()}-${Math.random()}`;
        const hash = crypto.createHash('sha256').update(seed).digest('hex').substring(0, 16);
        const txId = `Tx#${Math.floor(1000 + Math.random() * 9000)}`;

        resultado.transaccionId = txId;
        resultado.hashAnonimo = hash;
        resultado.decoradoresAplicados.push(`AnonimizacionHashDecorator: Identidad protegida con ${txId} [${hash}]`);

        return resultado;
    }
}

module.exports = {
    LiquidacionBase,
    LiquidacionDecorator,
    ComisionPlataformaDecorator,
    RetornoPymesDecorator,
    AnonimizacionHashDecorator
};
