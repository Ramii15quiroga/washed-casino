/**
 * Archivo: backend/database.js
 * Propósito: Gestionar la conexión a SQLite y la inicialización/migración de tablas del sistema.
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'washed.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error al conectar con SQLite:', err.message);
    } else {
        console.log('Conectado a la base de datos SQLite Washed.');
    }
});

// Inicialización de esquemas y migraciones
const inicializarDB = () => {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            // 1. Tabla de PYMEs (Secadoras)
            db.run(`CREATE TABLE IF NOT EXISTS pymes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                cuit TEXT UNIQUE NOT NULL,
                capacidad_maxima REAL NOT NULL,
                activa BOOLEAN DEFAULT 1,
                alias_publico TEXT,
                rubro TEXT,
                provincia TEXT,
                resena TEXT,
                calificacion REAL DEFAULT 5.0,
                antiguedad_anios INTEGER DEFAULT 3,
                nivel TEXT DEFAULT 'Basico'
            )`, (err) => {
                if (err) console.error("Error en tabla pymes:", err);
            });

            // Migración defensiva: asegurar columnas nuevas si la tabla existía previamente
            const nuevasColumnasPymes = [
                { nombre: 'alias_publico', tipo: 'TEXT' },
                { nombre: 'rubro', tipo: 'TEXT' },
                { nombre: 'provincia', tipo: 'TEXT' },
                { nombre: 'resena', tipo: 'TEXT' },
                { nombre: 'calificacion', tipo: 'REAL DEFAULT 5.0' },
                { nombre: 'antiguedad_anios', tipo: 'INTEGER DEFAULT 3' },
                { nombre: 'nivel', tipo: 'TEXT DEFAULT "Basico"' }
            ];

            nuevasColumnasPymes.forEach(col => {
                db.run(`ALTER TABLE pymes ADD COLUMN ${col.nombre} ${col.tipo}`, (alterErr) => {
                    // Si ya existe la columna, SQLite devuelve error de columna duplicada, lo cual ignoramos
                });
            });

            // 2. Tabla de Asignaciones (Mapeo ciego por cuotas a PYMEs)
            db.run(`CREATE TABLE IF NOT EXISTS asignaciones (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pyme_id INTEGER NOT NULL,
                transaccion_id TEXT NOT NULL,
                monto_asignado REAL NOT NULL,
                retorno_pyme REAL NOT NULL,
                plazo_meses INTEGER NOT NULL,
                estado TEXT DEFAULT 'pendiente',
                FOREIGN KEY (pyme_id) REFERENCES pymes(id)
            )`, (err) => {
                if (err) console.error("Error en tabla asignaciones:", err);
            });

            // 3. Tabla de Transacciones principales
            db.run(`CREATE TABLE IF NOT EXISTS transacciones (
                transaccion_id TEXT PRIMARY KEY,
                cliente_usuario TEXT NOT NULL,
                monto_original REAL NOT NULL,
                comision_plataforma REAL NOT NULL,
                pozo REAL NOT NULL,
                retorno_pymes_total REAL NOT NULL,
                retorno_cliente REAL NOT NULL,
                plazo_meses INTEGER NOT NULL,
                metodo_pago TEXT DEFAULT 'Efectivo',
                estado TEXT DEFAULT 'pendiente',
                fecha TEXT DEFAULT CURRENT_TIMESTAMP
            )`, (err) => {
                if (err) console.error("Error en tabla transacciones:", err);
            });

            // 4. Tabla de Membresías (Clientes y PYMEs)
            db.run(`CREATE TABLE IF NOT EXISTS membresias (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tipo TEXT NOT NULL, -- 'cliente' | 'pyme'
                referencia TEXT NOT NULL, -- usuario o pyme_id
                nivel TEXT NOT NULL, -- 'Basico' | 'Plus' | 'Premium'
                precio_usd REAL NOT NULL,
                estado TEXT DEFAULT 'activa', -- 'activa' | 'cancelada'
                fecha_inicio TEXT DEFAULT CURRENT_TIMESTAMP,
                fecha_fin TEXT
            )`, (err) => {
                if (err) console.error("Error en tabla membresias:", err);
            });

            // 5. Tabla de Pagos de Membresía
            db.run(`CREATE TABLE IF NOT EXISTS pagos_membresia (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                membresia_id INTEGER NOT NULL,
                monto_usd REAL NOT NULL,
                fecha TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (membresia_id) REFERENCES membresias(id)
            )`, (err) => {
                if (err) {
                    console.error("Error en tabla pagos_membresia:", err);
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    });
};

module.exports = { db, inicializarDB };
