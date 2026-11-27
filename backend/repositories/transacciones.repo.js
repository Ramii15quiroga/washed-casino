/**
 * Archivo: backend/repositories/transacciones.repo.js
 * Patrón: Repository. Por qué: Encapsula el ciclo de vida de las operaciones anónimas (Tx#) del cliente.
 */

class TransaccionesRepository {
    constructor(db) {
        this.db = db;
    }

    create({ transaccion_id, cliente_usuario, monto_original, comision_plataforma, pozo, retorno_pymes_total, retorno_cliente, plazo_meses, metodo_pago }) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO transacciones (transaccion_id, cliente_usuario, monto_original, comision_plataforma, pozo, retorno_pymes_total, retorno_cliente, plazo_meses, metodo_pago, estado)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendiente')
            `;
            this.db.run(sql, [
                transaccion_id,
                cliente_usuario,
                monto_original,
                comision_plataforma,
                pozo,
                retorno_pymes_total,
                retorno_cliente,
                plazo_meses,
                metodo_pago
            ], function(err) {
                if (err) return reject(err);
                resolve({ transaccion_id });
            });
        });
    }

    findById(transaccionId) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT * FROM transacciones WHERE transaccion_id = ?`, [transaccionId], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    }

    marcarComoRetirada(transaccionId) {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE transacciones SET estado = 'retirado' WHERE transaccion_id = ?`;
            this.db.run(sql, [transaccionId], function(err) {
                if (err) return reject(err);
                resolve(this.changes > 0);
            });
        });
    }

    exists(transaccionId) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT 1 FROM transacciones WHERE transaccion_id = ?`, [transaccionId], (err, row) => {
                if (err) return reject(err);
                resolve(!!row);
            });
        });
    }
}

module.exports = TransaccionesRepository;
