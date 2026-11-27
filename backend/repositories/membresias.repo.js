/**
 * Archivo: backend/repositories/membresias.repo.js
 * Patrón: Repository. Por qué: Provee abstracción sobre el modelo relacional de suscripciones y pagos.
 */

class MembresiasRepository {
    constructor(db) {
        this.db = db;
    }

    findActiva(tipo, referencia) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT * FROM membresias 
                WHERE tipo = ? AND referencia = ? AND estado = 'activa'
                ORDER BY id DESC LIMIT 1
            `;
            this.db.get(sql, [tipo, String(referencia)], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    }

    create({ tipo, referencia, nivel, precio_usd }) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO membresias (tipo, referencia, nivel, precio_usd, estado)
                VALUES (?, ?, ?, ?, 'activa')
            `;
            this.db.run(sql, [tipo, String(referencia), nivel, precio_usd], function(err) {
                if (err) return reject(err);
                resolve({ id: this.lastID });
            });
        });
    }

    cancelarPorReferencia(tipo, referencia) {
        return new Promise((resolve, reject) => {
            const sql = `
                UPDATE membresias 
                SET estado = 'cancelada', fecha_fin = CURRENT_TIMESTAMP
                WHERE tipo = ? AND referencia = ? AND estado = 'activa'
            `;
            this.db.run(sql, [tipo, String(referencia)], function(err) {
                if (err) return reject(err);
                resolve(this.changes > 0);
            });
        });
    }

    registrarPago({ membresia_id, monto_usd }) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO pagos_membresia (membresia_id, monto_usd) VALUES (?, ?)`;
            this.db.run(sql, [membresia_id, monto_usd], function(err) {
                if (err) return reject(err);
                resolve({ id: this.lastID });
            });
        });
    }
}

module.exports = MembresiasRepository;
