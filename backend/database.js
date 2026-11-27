/**
 * Archivo: backend/database.js
 * Patrón: Singleton (Creacional)
 * Propósito: Gestionar una única conexión persistente hacia la base de datos SQLite (washed.db)
 * garantizando integridad transaccional e inicialización de esquemas.
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class DatabaseManager {
    constructor() {
        if (DatabaseManager.instance) {
            return DatabaseManager.instance;
        }

        const dbPath = path.resolve(__dirname, 'washed.db');
        this.db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error("Error al conectar con la base de datos:", err.message);
            } else {
                console.log("Conectado a la base de datos SQLite Washed (Singleton).");
            }
        });

        this.initialized = false;
        DatabaseManager.instance = this;
    }

    static getInstance() {
        if (!DatabaseManager.instance) {
            DatabaseManager.instance = new DatabaseManager();
        }
        return DatabaseManager.instance;
    }

    getDb() {
        return this.db;
    }

    async inicializarDB() {
        if (this.initialized) return;

        return new Promise((resolve, reject) => {
            this.db.serialize(() => {
                // 1. Tabla de PYMEs (Secadoras para el Match)
                this.db.run(`
                    CREATE TABLE IF NOT EXISTS pymes (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        nombre TEXT NOT NULL,
                        cuit TEXT UNIQUE NOT NULL,
                        capacidad_maxima REAL NOT NULL,
                        activa INTEGER DEFAULT 1,
                        alias_publico TEXT,
                        rubro TEXT,
                        provincia TEXT,
                        resena TEXT,
                        calificacion REAL DEFAULT 5.0,
                        antiguedad_anios INTEGER DEFAULT 1,
                        nivel TEXT DEFAULT 'Basico'
                    )
                `);

                // 2. Tabla de Transacciones (Operaciones de lavado)
                this.db.run(`
                    CREATE TABLE IF NOT EXISTS transacciones (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        transaccion_id TEXT UNIQUE NOT NULL,
                        cliente_usuario TEXT,
                        monto_original REAL NOT NULL,
                        comision_plataforma REAL NOT NULL,
                        pozo REAL NOT NULL,
                        retorno_pymes_total REAL NOT NULL,
                        retorno_cliente REAL NOT NULL,
                        plazo_meses INTEGER NOT NULL,
                        metodo_pago TEXT DEFAULT 'Efectivo',
                        estado TEXT DEFAULT 'completada',
                        hash_anonimo TEXT,
                        fecha DATETIME DEFAULT CURRENT_TIMESTAMP
                    )
                `);

                // 3. Tabla de Asignaciones (Fragmentos del pozo asignados a cada PYME)
                this.db.run(`
                    CREATE TABLE IF NOT EXISTS asignaciones (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        transaccion_id TEXT,
                        pyme_id INTEGER,
                        monto_asignado REAL NOT NULL,
                        retorno_pyme REAL NOT NULL,
                        plazo_meses INTEGER NOT NULL,
                        estado TEXT DEFAULT 'pendiente',
                        fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (pyme_id) REFERENCES pymes(id)
                    )
                `);

                // 4. Tabla de Membresías (Suscripciones de clientes y PYMEs)
                this.db.run(`
                    CREATE TABLE IF NOT EXISTS membresias (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        tipo TEXT NOT NULL CHECK(tipo IN ('cliente', 'pyme')),
                        referencia TEXT NOT NULL,
                        nivel TEXT NOT NULL CHECK(nivel IN ('Basico', 'Plus', 'Premium')),
                        precio_usd REAL NOT NULL,
                        estado TEXT DEFAULT 'activa',
                        fecha_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
                        fecha_fin DATETIME
                    )
                `);

                // 5. Tabla de Pagos de Membresía
                this.db.run(`
                    CREATE TABLE IF NOT EXISTS pagos_membresia (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        membresia_id INTEGER NOT NULL,
                        monto_usd REAL NOT NULL,
                        fecha_pago DATETIME DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (membresia_id) REFERENCES membresias(id)
                    )
                `, (err) => {
                    if (err) {
                        console.error("Error al inicializar tablas:", err);
                        reject(err);
                    } else {
                        this.initialized = true;
                        resolve();
                    }
                });
            });
        });
    }
}

const dbManager = DatabaseManager.getInstance();
module.exports = {
    DatabaseManager,
    dbManager,
    db: dbManager.getDb(),
    inicializarDB: () => dbManager.inicializarDB()
};
