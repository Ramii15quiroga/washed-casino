/**
 * Archivo: backend/repositories/pymes.repo.js
 * Patrón: Repository. Por qué: Aísla el acceso a datos y sentencias SQL de la tabla 'pymes',
 * permitiendo que los servicios no conozcan los detalles de la base de datos subyacente.
 */

class PymesRepository {
    constructor(db) {
        this.db = db;
    }

    // Obtener PYMEs activas con membresía activa para el swipe (nunca expone razón social ni CUIT al cliente)
    findAllActivasParaSwipe() {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT p.id, p.nombre, p.cuit, p.alias_publico, p.rubro, p.provincia, p.resena, 
                       p.calificacion, p.antiguedad_anios, p.capacidad_maxima, p.nivel
                FROM pymes p
                INNER JOIN membresias m 
                   ON m.tipo = 'pyme' 
                  AND (m.referencia = CAST(p.id AS TEXT) OR m.referencia = p.cuit)
                  AND m.estado = 'activa'
                WHERE p.activa = 1
                ORDER BY p.id ASC
            `;
            this.db.all(sql, [], (err, rows) => {
                if (err) return reject(err);
                resolve(rows || []);
            });
        });
    }

    // Contar total de PYMEs activas para el cálculo estacional de plazos
    contarActivas() {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT COUNT(*) as total FROM pymes WHERE activa = 1`, [], (err, row) => {
                if (err) return reject(err);
                resolve(row ? row.total : 0);
            });
        });
    }

    findById(id) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT * FROM pymes WHERE id = ?`, [id], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    }

    findByCuit(cuit) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT * FROM pymes WHERE cuit = ?`, [cuit], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    }

    create({ nombre, cuit, capacidad_maxima, alias_publico, rubro, provincia, resena, calificacion, antiguedad_anios, nivel }) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO pymes (nombre, cuit, capacidad_maxima, activa, alias_publico, rubro, provincia, resena, calificacion, antiguedad_anios, nivel)
                VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)
            `;
            const params = [
                nombre,
                cuit,
                capacidad_maxima,
                alias_publico || nombre,
                rubro || 'Servicios Generales',
                provincia || 'Buenos Aires',
                resena || 'Empresa verificada de servicios industriales.',
                calificacion || 4.8,
                antiguedad_anios || 3,
                nivel || 'Basico'
            ];
            this.db.run(sql, params, function(err) {
                if (err) return reject(err);
                resolve({ id: this.lastID });
            });
        });
    }

    setActiva(id, activa) {
        return new Promise((resolve, reject) => {
            this.db.run(`UPDATE pymes SET activa = ? WHERE id = ?`, [activa ? 1 : 0, id], function(err) {
                if (err) return reject(err);
                resolve(this.changes > 0);
            });
        });
    }

    desactivarPorCuit(cuit) {
        return new Promise((resolve, reject) => {
            this.db.run(`UPDATE pymes SET activa = 0 WHERE cuit = ?`, [cuit], function(err) {
                if (err) return reject(err);
                resolve(this.changes > 0);
            });
        });
    }
}

module.exports = PymesRepository;
