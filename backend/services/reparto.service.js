/**
 * Archivo: backend/services/reparto.service.js
 * Patrón: Dependency Injection.
 * Por qué: Recibe repositorios, configuración y colaboradores por inyección externa en lugar
 * de acoplarse directamente a módulos concretos. Esto simplifica pruebas unitarias, mocking
 * y control del ciclo de vida.
 */

function createRepartoService({
    config,
    pymesRepo,
    asignacionesRepo,
    transaccionesRepo,
    membresiasRepo,
    comisionesService,
    eventBus,
    db
}) {
    // Generador de ID único de transacción Tx#NNNN
    async function generarTxIdUnico() {
        let txId = '';
        let existe = true;
        let intentos = 0;
        while (existe && intentos < 20) {
            const randomNum = Math.floor(1000 + Math.random() * 9000);
            txId = `Tx#${randomNum}`;
            existe = await transaccionesRepo.exists(txId);
            intentos++;
        }
        return txId;
    }

    // Algoritmo para cálculo de plazo de espera según disponibilidad y factores estacionales
    async function calcularPlazoMeses() {
        const totalActivas = await pymesRepo.contarActivas();
        // Fórmula del PO / desarrollo: entre PLAZO_MIN y PLAZO_MAX según carga
        const base = Math.min(
            config.PLAZO_MAX,
            Math.max(config.PLAZO_MIN, Math.ceil(totalActivas * config.FACTOR_ESTACIONAL * 10))
        );
        // Garantizamos rango 1 a 6 meses
        return Math.min(config.PLAZO_MAX, Math.max(config.PLAZO_MIN, base || 3));
    }

    return {
        async procesarReparto({ monto, metodo_pago = 'Efectivo', cliente_usuario, pyme_ids }) {
            // 1. Validaciones básicas de monto (T2)
            const montoFloat = parseFloat(monto);
            if (!montoFloat || isNaN(montoFloat) || !isFinite(montoFloat)) {
                const err = new Error("El monto debe ser un número válido.");
                err.status = 400;
                throw err;
            }

            // Usamos la parte entera del monto (el .125 es el disparador secreto de la fachada)
            const montoOperacion = Math.floor(montoFloat);
            if (montoOperacion < config.MONTO_MIN || montoOperacion > config.MONTO_MAX) {
                const err = new Error(`El monto debe estar entre USD ${config.MONTO_MIN.toLocaleString('es-AR')} y USD ${config.MONTO_MAX.toLocaleString('es-AR')}.`);
                err.status = 400;
                throw err;
            }

            // Validar método de pago permitido
            const metodoNormalizado = config.METODOS_PAGO.includes(metodo_pago) ? metodo_pago : config.METODO_DEFECTO;

            // 2. Validación de Membresía del Cliente (T2 & T8)
            const usuarioCliente = cliente_usuario || 'usuario_demo';
            const membresiaCliente = await membresiasRepo.findActiva('cliente', usuarioCliente);
            if (!membresiaCliente) {
                const err = new Error("Necesitás una membresía activa para operar.");
                err.status = 403;
                throw err;
            }

            const topeCliente = config.TOPE_OPERACION_CLIENTE[membresiaCliente.nivel] || config.TOPE_OPERACION_CLIENTE.Basico;
            if (montoOperacion > topeCliente) {
                const err = new Error(`Tu membresía ${membresiaCliente.nivel} permite operar hasta USD ${topeCliente.toLocaleString('es-AR')}.`);
                err.status = 403;
                throw err;
            }

            // 3. Validación de PYMEs seleccionadas (T5)
            if (!Array.isArray(pyme_ids) || pyme_ids.length === 0) {
                const err = new Error("Debes seleccionar al menos una Secadora en el swipe.");
                err.status = 400;
                throw err;
            }

            // Eliminar duplicados si los hubiera
            const idsUnicos = [...new Set(pyme_ids)];
            const pymesSeleccionadas = [];
            for (const pid of idsUnicos) {
                const p = await pymesRepo.findById(pid);
                if (p && p.activa) {
                    pymesSeleccionadas.push(p);
                }
            }

            if (pymesSeleccionadas.length === 0) {
                const err = new Error("Ninguna de las Secadoras seleccionadas se encuentra activa.");
                err.status = 400;
                throw err;
            }

            // 4. Cálculo de Comisión de Plataforma (3% fija) y Pozo (T9)
            const comisionPlataforma = comisionesService.calcularComisionPlataforma(montoOperacion);
            const pozo = parseFloat((montoOperacion - comisionPlataforma).toFixed(2));

            // Suma de capacidades de las PYMEs elegidas
            const capacidadTotalElegidas = pymesSeleccionadas.reduce((acc, p) => acc + (p.capacidad_maxima || 0), 0);
            if (capacidadTotalElegidas < pozo) {
                const err = new Error(`Capacidad insuficiente: Las Secadoras seleccionadas suman USD ${capacidadTotalElegidas.toLocaleString('es-AR')} y el pozo a repartir es USD ${pozo.toLocaleString('es-AR')}. Elige más Secadoras.`);
                err.status = 400;
                throw err;
            }

            // 5. Asignación Proporcional a la capacidad de cada PYME (T9)
            // asignado_i = pozo * capacidad_i / suma_capacidades_elegidas
            const asignaciones = [];
            let acumuladoAsignado = 0;
            let acumuladoRetornoPymes = 0;

            for (let i = 0; i < pymesSeleccionadas.length; i++) {
                const p = pymesSeleccionadas[i];
                let montoAsignado = 0;

                if (i === pymesSeleccionadas.length - 1) {
                    // Ajuste de centavos al último para exactitud matemática estricta
                    montoAsignado = parseFloat((pozo - acumuladoAsignado).toFixed(2));
                } else {
                    const proporcion = p.capacidad_maxima / capacidadTotalElegidas;
                    montoAsignado = parseFloat((pozo * proporcion).toFixed(2));
                    acumuladoAsignado += montoAsignado;
                }

                // Cálculo de retorno por nivel de la PYME (Strategy)
                let { tasa, retorno } = comisionesService.calcularRetornoPyme(montoAsignado, p.nivel);

                // Si todas tienen el mismo nivel, aseguramos que la suma de retornos coincida con pozo * tasa exacta
                if (i === pymesSeleccionadas.length - 1) {
                    const todosMismoNivel = pymesSeleccionadas.every(x => x.nivel === p.nivel);
                    if (todosMismoNivel) {
                        retorno = parseFloat((parseFloat((pozo * tasa).toFixed(2)) - acumuladoRetornoPymes).toFixed(2));
                    }
                }

                acumuladoRetornoPymes = parseFloat((acumuladoRetornoPymes + retorno).toFixed(2));

                asignaciones.push({
                    pyme_id: p.id,
                    alias_publico: p.alias_publico || `Secadora #${p.id}`,
                    nivel: p.nivel,
                    tasa_pyme_pct: (tasa * 100).toFixed(1) + '%',
                    capacidad_maxima: p.capacidad_maxima,
                    monto_asignado: montoAsignado,
                    retorno_pyme: retorno
                });
            }

            // 6. Retorno final al cliente (T9)
            const retornoCliente = parseFloat((pozo - acumuladoRetornoPymes).toFixed(2));

            // 7. Estimación de plazo (meses)
            const plazoMeses = await calcularPlazoMeses();

            // 8. Generación de transacción e inserción atómica en Base de Datos (T7)
            const transaccionId = await generarTxIdUnico();

            await new Promise((resolve, reject) => {
                db.serialize(() => {
                    db.run("BEGIN TRANSACTION", (err) => {
                        if (err) return reject(err);
                    });

                    // Insertar transacción principal
                    const sqlTx = `
                        INSERT INTO transacciones (transaccion_id, cliente_usuario, monto_original, comision_plataforma, pozo, retorno_pymes_total, retorno_cliente, plazo_meses, metodo_pago, estado)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendiente')
                    `;
                    db.run(sqlTx, [
                        transaccionId,
                        usuarioCliente,
                        montoFloat,
                        comisionPlataforma,
                        pozo,
                        acumuladoRetornoPymes,
                        retornoCliente,
                        plazoMeses,
                        metodoNormalizado
                    ], (errTx) => {
                        if (errTx) {
                            db.run("ROLLBACK");
                            return reject(errTx);
                        }
                    });

                    // Insertar asignaciones hijas
                    const sqlAsig = `
                        INSERT INTO asignaciones (pyme_id, transaccion_id, monto_asignado, retorno_pyme, plazo_meses, estado)
                        VALUES (?, ?, ?, ?, ?, 'pendiente')
                    `;
                    for (const asig of asignaciones) {
                        db.run(sqlAsig, [asig.pyme_id, transaccionId, asig.monto_asignado, asig.retorno_pyme, plazoMeses], (errAsig) => {
                            if (errAsig) {
                                db.run("ROLLBACK");
                                return reject(errAsig);
                            }
                        });
                    }

                    db.run("COMMIT", (errCommit) => {
                        if (errCommit) {
                            db.run("ROLLBACK");
                            return reject(errCommit);
                        }
                        resolve();
                    });
                });
            });

            // 9. Notificación mediante Observer (EventBus)
            const resultado = {
                transaccion_id: transaccionId,
                cliente_usuario: usuarioCliente,
                monto_original: montoFloat,
                comision_plataforma: comisionPlataforma,
                pozo: pozo,
                retorno_pymes_total: acumuladoRetornoPymes,
                retorno_cliente: retornoCliente,
                plazo_meses: plazoMeses,
                metodo_pago: metodoNormalizado,
                asignaciones: asignaciones
            };

            eventBus.emit('reparto:completado', resultado);

            return resultado;
        }
    };
}

module.exports = { createRepartoService };
