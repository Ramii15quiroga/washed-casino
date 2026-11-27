/**
 * Archivo: backend/seed.js
 * Propósito: Sembrado idempotente de datos iniciales para la demo (T11).
 * Garantiza: 3 Clientes (uno por nivel) y 10 PYMEs 'bizarras' con variedad de niveles y capacidades,
 * más una PYME con asignación pendiente para probar la regla de cancelación (T10).
 * Ejecutarlo dos veces NO duplica datos.
 */

const { db, inicializarDB } = require('./database');
const config = require('./config');

async function sembrarDatos() {
    await inicializarDB();

    return new Promise((resolve, reject) => {
        db.serialize(async () => {
            console.log("[SEED] Verificando e inicializando datos de prueba...");

            // 1. Clientes de Demo (Registrados en tabla membresias)
            const clientesDemo = [
                { usuario: 'Sr. Turbio', nivel: 'Basico', precio: config.PRECIOS_MEMBRESIA.cliente.Basico },
                { usuario: 'Sr. Sucio', nivel: 'Plus', precio: config.PRECIOS_MEMBRESIA.cliente.Plus },
                { usuario: 'Doña Bruma', nivel: 'Premium', precio: config.PRECIOS_MEMBRESIA.cliente.Premium }
            ];

            for (const c of clientesDemo) {
                const existe = await new Promise(res => {
                    db.get(`SELECT id FROM membresias WHERE tipo = 'cliente' AND referencia = ?`, [c.usuario], (err, row) => {
                        res(!!row);
                    });
                });

                if (!existe) {
                    db.run(
                        `INSERT INTO membresias (tipo, referencia, nivel, precio_usd, estado) VALUES ('cliente', ?, ?, ?, 'activa')`,
                        [c.usuario, c.nivel, c.precio],
                        function(err) {
                            if (!err) {
                                db.run(`INSERT INTO pagos_membresia (membresia_id, monto_usd) VALUES (?, ?)`, [this.lastID, c.precio]);
                            }
                        }
                    );
                }
            }

            // 2. 10 PYMEs Bizarras (4 Básicas, 3 Plus, 3 Premium, capacidades que suman > 700.000 USD)
            const pymesBizarras = [
                {
                    nombre: "Burbuja Misteriosa S.A.",
                    cuit: "30-71123456-1",
                    alias_publico: "Burbuja Misteriosa #01",
                    rubro: "Lavandería Textil Industrial",
                    provincia: "Mendoza",
                    resena: "“Planchado de precisión con vapor de montaña y secado ultra rápido.”",
                    calificacion: 4.8,
                    antiguedad_anios: 5,
                    capacidad_maxima: 120000,
                    nivel: "Premium"
                },
                {
                    nombre: "El Vórtice Cuántico SRL",
                    cuit: "30-71234567-2",
                    alias_publico: "Lavandería Cuántica El Vórtice",
                    rubro: "Lavado Criogénico",
                    provincia: "Córdoba",
                    resena: "“Nuestras medias nunca se pierden: se mudan temporalmente de dimensión.”",
                    calificacion: 4.9,
                    antiguedad_anios: 7,
                    capacidad_maxima: 140000,
                    nivel: "Premium"
                },
                {
                    nombre: "Abuela Ninja Planchados",
                    cuit: "30-71345678-3",
                    alias_publico: "Planchado Express de la Abuela Ninja",
                    rubro: "Vaporizado Táctico",
                    provincia: "Buenos Aires",
                    resena: "“Silenciosas, invisibles e implacables con las arrugas más rebeldes.”",
                    calificacion: 5.0,
                    antiguedad_anios: 12,
                    capacidad_maxima: 150000,
                    nivel: "Premium"
                },
                {
                    nombre: "Tintorería Galáctica Astral",
                    cuit: "30-71456789-4",
                    alias_publico: "Tintorería Galáctica Astral",
                    rubro: "Lavado de Telas Pesadas",
                    provincia: "Santa Fe",
                    resena: "“Desmanchado estelar a base de ozono purificado y centrifugado centrípeto.”",
                    calificacion: 4.6,
                    antiguedad_anios: 4,
                    capacidad_maxima: 90000,
                    nivel: "Plus"
                },
                {
                    nombre: "LavaRápido El Camello Sediento",
                    cuit: "30-71567890-5",
                    alias_publico: "Lavado Seco El Camello",
                    rubro: "Limpieza en Seco",
                    provincia: "San Juan",
                    resena: "“Gastamos menos agua que un cactus en verano; máxima ecología y discreción.”",
                    calificacion: 4.5,
                    antiguedad_anios: 6,
                    capacidad_maxima: 80000,
                    nivel: "Plus"
                },
                {
                    nombre: "Espuma Espacial Patagonia",
                    cuit: "30-71678901-6",
                    alias_publico: "Espuma Espacial del Sur",
                    rubro: "Sanitización Textil",
                    provincia: "Neuquén",
                    resena: "“Agua de deshielo andino para que tus prendas queden transparentes y puras.”",
                    calificacion: 4.7,
                    antiguedad_anios: 3,
                    capacidad_maxima: 75000,
                    nivel: "Plus"
                },
                {
                    nombre: "Planchaduría El Rayo Veloz",
                    cuit: "30-71789012-7",
                    alias_publico: "El Rayo Veloz #42",
                    rubro: "Tintorería y Planchado",
                    provincia: "Tucumán",
                    resena: "“Entregas en tiempo récord: la ropa entra sucia y sale deslumbrante.”",
                    calificacion: 4.3,
                    antiguedad_anios: 2,
                    capacidad_maxima: 45000,
                    nivel: "Basico"
                },
                {
                    nombre: "Limpieza Profunda Submarina",
                    cuit: "30-71890123-8",
                    alias_publico: "Lavandería Submarina Neptuno",
                    rubro: "Lavado de Blancos y Hotelería",
                    provincia: "Mar del Plata",
                    resena: "“Presión hidrostática controlada para remover manchas de salitre e historias.”",
                    calificacion: 4.4,
                    antiguedad_anios: 8,
                    capacidad_maxima: 50000,
                    nivel: "Basico"
                },
                {
                    nombre: "Centrifugados Los Amigos",
                    cuit: "30-71901234-9",
                    alias_publico: "Centrifugado Los Amigos",
                    rubro: "Lavandería Comercial",
                    provincia: "Salta",
                    resena: "“Giramos a 3.000 RPM para que no quede ni una sola gota sospechosa.”",
                    calificacion: 4.2,
                    antiguedad_anios: 4,
                    capacidad_maxima: 40000,
                    nivel: "Basico"
                },
                {
                    nombre: "Jabones y Burbujas del Valle",
                    cuit: "30-72012345-0",
                    alias_publico: "Jabón & Niebla del Valle",
                    rubro: "Lavandería Artesanal",
                    provincia: "Río Negro",
                    resena: "“Fragancias silvestres que eliminan cualquier rastro del pasado.”",
                    calificacion: 4.5,
                    antiguedad_anios: 5,
                    capacidad_maxima: 40000,
                    nivel: "Basico"
                }
            ];

            let pymeConPendienteId = null;

            for (const p of pymesBizarras) {
                const row = await new Promise(res => {
                    db.get(`SELECT id FROM pymes WHERE cuit = ?`, [p.cuit], (err, r) => res(r));
                });

                let pymeId = row ? row.id : null;

                if (!pymeId) {
                    pymeId = await new Promise((res, rej) => {
                        db.run(`
                            INSERT INTO pymes (nombre, cuit, capacidad_maxima, activa, alias_publico, rubro, provincia, resena, calificacion, antiguedad_anios, nivel)
                            VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)
                        `, [p.nombre, p.cuit, p.capacidad_maxima, p.alias_publico, p.rubro, p.provincia, p.resena, p.calificacion, p.antiguedad_anios, p.nivel], function(err) {
                            if (err) rej(err);
                            else res(this.lastID);
                        });
                    });
                } else {
                    // Actualizar campos si ya existía para asegurar datos ricos del perfil
                    db.run(`
                        UPDATE pymes SET alias_publico = ?, rubro = ?, provincia = ?, resena = ?, calificacion = ?, antiguedad_anios = ?, nivel = ?, capacidad_maxima = ?, activa = 1
                        WHERE id = ?
                    `, [p.alias_publico, p.rubro, p.provincia, p.resena, p.calificacion, p.antiguedad_anios, p.nivel, p.capacidad_maxima, pymeId]);
                }

                // Asignar o renovar membresía activa para la PYME
                const memRow = await new Promise(res => {
                    db.get(`SELECT id FROM membresias WHERE tipo = 'pyme' AND referencia = ? AND estado = 'activa'`, [p.cuit], (err, r) => res(r));
                });
                if (!memRow) {
                    const precio = config.PRECIOS_MEMBRESIA.pyme[p.nivel] || 49;
                    db.run(`INSERT INTO membresias (tipo, referencia, nivel, precio_usd, estado) VALUES ('pyme', ?, ?, ?, 'activa')`, [p.cuit, p.nivel, precio], function() {
                        db.run(`INSERT INTO pagos_membresia (membresia_id, monto_usd) VALUES (?, ?)`, [this.lastID, precio]);
                    });
                }

                if (!pymeConPendienteId && p.cuit === "30-71789012-7") {
                    pymeConPendienteId = pymeId;
                }
            }

            // 3. Crear una asignación pendiente de demo para 'El Rayo Veloz' (30-71789012-7) para demostrar T10
            if (pymeConPendienteId) {
                const asigExistente = await new Promise(res => {
                    db.get(`SELECT id FROM asignaciones WHERE pyme_id = ? AND estado = 'pendiente'`, [pymeConPendienteId], (err, r) => res(r));
                });
                if (!asigExistente) {
                    const txId = 'Tx#8490';
                    // Crear transacción de respaldo si no existe
                    db.run(`
                        INSERT OR IGNORE INTO transacciones (transaccion_id, cliente_usuario, monto_original, comision_plataforma, pozo, retorno_pymes_total, retorno_cliente, plazo_meses, metodo_pago, estado)
                        VALUES (?, 'Sr. Turbio', 30000, 900, 29100, 582, 28518, 3, 'Efectivo', 'pendiente')
                    `, [txId]);

                    db.run(`
                        INSERT INTO asignaciones (pyme_id, transaccion_id, monto_asignado, retorno_pyme, plazo_meses, estado)
                        VALUES (?, ?, 29100, 582, 3, 'pendiente')
                    `, [pymeConPendienteId, txId]);
                    console.log(`[SEED] Asignación pendiente cargada para PYME ID ${pymeConPendienteId} (para probar cancelación T10).`);
                }
            }

            console.log("[SEED] Datos iniciales verificados con éxito.");
            resolve();
        });
    });
}

// Si se ejecuta directamente vía CLI: node backend/seed.js
if (require.main === module) {
    sembrarDatos().then(() => {
        console.log("[SEED] Proceso finalizado.");
        process.exit(0);
    }).catch(err => {
        console.error("[SEED] Error:", err);
        process.exit(1);
    });
}

module.exports = { sembrarDatos };
