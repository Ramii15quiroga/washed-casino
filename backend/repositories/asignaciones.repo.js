/**
 * Archivo: backend/repositories/asignaciones.repo.js
 * Patrón: Repository. Por qué: Encapsula el acceso y persistencia de las asignaciones de fondos a PYMEs.
 */

class AsignacionesRepository {
    constructor(db) {
        this.db = db;
    }

    create({ pyme_id, transaccion_id, monto_asignado, retorno_pyme, plazo_meses }) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO asignaciones (pyme_id, transaccion_id, monto_asignado, retorno_pyme, plazo_meses, estado)
                VALUES (?, ?, ?, ?, ?, 'pendiente')
            `;
            this.db.run(sql, [pyme_id, transaccion_id, monto_asignado, retorno_pyme, plazo_meses], function(err) {
                if (err) return reject(err);
                resolve({ id: this.lastID });
            });
        });
    }

    findById(id) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT * FROM asignaciones WHERE id = ?`, [id], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    }

    findByTransaccionId(transaccionId) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT a.*, p.alias_publico, p.nivel 
                FROM asignaciones a
                JOIN pymes p ON a.pyme_id = p.id
                WHERE a.transaccion_id = ?
            `;
            this.db.all(sql, [transaccionId], (err, rows) => {
                if (err) return reject(err);
                resolve(rows || []);
            });
        });
    }

    findByCuit(cuit) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT a.id, a.transaccion_id, a.monto_asignado, a.retorno_pyme, a.plazo_meses, a.estado
                FROM asignaciones a
                INNER JOIN pymes p ON a.pyme_id = p.id
                WHERE p.cuit = ?
                ORDER BY a.id DESC
            `;
            this.db.all(sql, [cuit], (err, rows) => {
                if (err) return reject(err);
                resolve(rows || []);
            });
        });
    }

    contarPendientesPorPymeId(pymeId) {
        return new Promise((resolve, reject) => {
            const sql = `SELECT COUNT(*) as pendientes FROM asignaciones WHERE pyme_id = ? AND estado = 'pendiente'`;
            this.db.get(sql, [pymeId], (err, row) => {
                if (err) return reject(err);
                resolve(row ? row.pendientes : 0);
            });
        });
    }

    marcarComoPagada(id) {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE asignaciones SET estado = 'pagado' WHERE id = ?`;
            this.db.run(sql, [id], function(err) {
                if (err) return reject(err);
                resolve(this.changes > 0);
            });
        });
    }
}

module.exports = AsignacionesRepository;
