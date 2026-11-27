/**
 * Archivo: frontend/flux.js
 * Patrón: Flux (Arquitectura unidireccional de datos para interfaces reactivas)
 * Cumple estrictamente con el apunte de cátedra 'Flux_Apunte.pdf'.
 *
 * Flujo: View -> Action Creator -> Dispatcher -> Store -> View (vía Change Event)
 */

// ==========================================
// 1. ACTION TYPES
// ==========================================
const WashedActionTypes = {
    // Navegación
    CAMBIAR_PESTANA: 'CAMBIAR_PESTANA',
    CAMBIAR_PASO_LAVADO: 'CAMBIAR_PASO_LAVADO',

    // Paso 1: Configurar Lavado
    SET_MONTO_LAVADO: 'SET_MONTO_LAVADO',
    SET_METODO_PAGO: 'SET_METODO_PAGO',
    INICIAR_SWIPE: 'INICIAR_SWIPE',

    // Paso 2: Tinder Swipe de Secadoras
    CARGAR_SECADORAS_REQUEST: 'CARGAR_SECADORAS_REQUEST',
    CARGAR_SECADORAS_SUCCESS: 'CARGAR_SECADORAS_SUCCESS',
    CARGAR_SECADORAS_ERROR: 'CARGAR_SECADORAS_ERROR',
    SWIPE_ELEGIR: 'SWIPE_ELEGIR',
    SWIPE_DESCARTAR: 'SWIPE_DESCARTAR',
    SWIPE_DESHACER: 'SWIPE_DESHACER',
    SWIPE_REINICIAR_DESCARTADAS: 'SWIPE_REINICIAR_DESCARTADAS',
    SET_ESTADO_MOCKUP: 'SET_ESTADO_MOCKUP',

    // Paso 3: Liquidación & Ejecución
    EJECUTAR_LAVADO_REQUEST: 'EJECUTAR_LAVADO_REQUEST',
    EJECUTAR_LAVADO_SUCCESS: 'EJECUTAR_LAVADO_SUCCESS',
    EJECUTAR_LAVADO_ERROR: 'EJECUTAR_LAVADO_ERROR',
    RETIRAR_FONDOS_SUCCESS: 'RETIRAR_FONDOS_SUCCESS',

    // Membresías
    CARGAR_PLANES_SUCCESS: 'CARGAR_PLANES_SUCCESS',
    CAMBIAR_MEMBRESIA_SUCCESS: 'CAMBIAR_MEMBRESIA_SUCCESS',

    // Portal PyME
    LOGIN_PYME_SUCCESS: 'LOGIN_PYME_SUCCESS',
    LOGOUT_PYME: 'LOGOUT_PYME',
    PAGAR_PYME_SUCCESS: 'PAGAR_PYME_SUCCESS'
};

// ==========================================
// 2. DISPATCHER (Flux Dispatcher Central)
// ==========================================
class WashedDispatcher {
    constructor() {
        this._callbacks = [];
    }

    register(callback) {
        this._callbacks.push(callback);
    }

    dispatch(action) {
        console.log(`[FLUX DISPATCHER] Accion despachada: ${action.type}`, action.payload || {});
        for (const cb of this._callbacks) {
            cb(action);
        }
    }
}

const dispatcher = new WashedDispatcher();

// ==========================================
// 3. STORE (Estado Único Reactivo)
// ==========================================
class WashedStore {
    constructor(disp) {
        this._dispatcher = disp;
        this._listeners = [];

        // Estado inicial
        this._state = {
            pestanaActual: 'lavado', // 'lavado' | 'historial' | 'membresia' | 'pyme'
            pasoLavado: 1, // 1: Cita financiera, 2: Swipe Secadoras, 3: Match completado

            // Paso 1
            montoLavado: 100000,
            metodoPago: 'Efectivo',
            comisionPlataformaPct: 3,

            // Paso 2: Swipe Tinder
            estadoMockup: 'ideal', // 'ideal' | 'cargando' | 'vacio' | 'completa' | 'error'
            secadorasDisponibles: [],
            secadorasPila: [],
            secadorasElegidas: [],
            secadorasDescartadas: [],
            historialAcciones: [],
            capacidadElegidaTotal: 0,
            cargandoSecadoras: false,
            errorSecadoras: null,

            // Paso 3: Liquidación y Resultado
            ejecutandoLavado: false,
            transaccionActual: null,
            historialTransacciones: [],

            // Membresía
            planesMembresia: [],
            membresiaCliente: { nivel: 'Premium', topeLavadoUsd: 500000 },

            // Portal PyME
            pymeLogueada: null,
            saldoPyme: null,
            cargandoPyme: false
        };

        // Registrar el Store en el Dispatcher
        this._dispatcher.register(this._handleAction.bind(this));
    }

    getState() {
        return { ...this._state };
    }

    subscribe(listener) {
        this._listeners.push(listener);
        return () => {
            this._listeners = this._listeners.filter(l => l !== listener);
        };
    }

    _emitChange() {
        for (const listener of this._listeners) {
            listener(this.getState());
        }
    }

    // Reducer interno que procesa las acciones
    _handleAction(action) {
        switch (action.type) {
            case WashedActionTypes.CAMBIAR_PESTANA:
                this._state.pestanaActual = action.payload;
                this._emitChange();
                break;

            case WashedActionTypes.CAMBIAR_PASO_LAVADO:
                this._state.pasoLavado = action.payload;
                this._emitChange();
                break;

            case WashedActionTypes.SET_MONTO_LAVADO:
                this._state.montoLavado = Math.max(1000, parseFloat(action.payload) || 0);
                this._recalcularCapacidad();
                this._emitChange();
                break;

            case WashedActionTypes.SET_METODO_PAGO:
                this._state.metodoPago = action.payload;
                this._emitChange();
                break;

            case WashedActionTypes.INICIAR_SWIPE:
                this._state.pasoLavado = 2;
                this._prepararPilaSwipe();
                this._emitChange();
                break;

            case WashedActionTypes.CARGAR_SECADORAS_REQUEST:
                this._state.cargandoSecadoras = true;
                this._state.estadoMockup = 'cargando';
                this._emitChange();
                break;

            case WashedActionTypes.CARGAR_SECADORAS_SUCCESS:
                this._state.secadorasDisponibles = action.payload;
                this._state.cargandoSecadoras = false;
                this._prepararPilaSwipe();
                this._emitChange();
                break;

            case WashedActionTypes.CARGAR_SECADORAS_ERROR:
                this._state.cargandoSecadoras = false;
                this._state.errorSecadoras = action.payload;
                this._state.estadoMockup = 'error';
                this._emitChange();
                break;

            case WashedActionTypes.SWIPE_ELEGIR: {
                if (this._state.secadorasPila.length === 0) return;
                const secadora = this._state.secadorasPila[0];
                this._state.secadorasPila = this._state.secadorasPila.slice(1);
                this._state.secadorasElegidas.push(secadora);
                this._state.historialAcciones.push({ tipo: 'elegir', secadora });
                this._recalcularCapacidad();
                this._emitChange();
                break;
            }

            case WashedActionTypes.SWIPE_DESCARTAR: {
                if (this._state.secadorasPila.length === 0) return;
                const secadora = this._state.secadorasPila[0];
                this._state.secadorasPila = this._state.secadorasPila.slice(1);
                this._state.secadorasDescartadas.push(secadora);
                this._state.historialAcciones.push({ tipo: 'descartar', secadora });
                this._recalcularCapacidad();
                this._emitChange();
                break;
            }

            case WashedActionTypes.SWIPE_DESHACER: {
                if (this._state.historialAcciones.length === 0) return;
                const ultima = this._state.historialAcciones.pop();
                if (ultima.tipo === 'elegir') {
                    this._state.secadorasElegidas = this._state.secadorasElegidas.filter(s => s.id !== ultima.secadora.id);
                } else if (ultima.tipo === 'descartar') {
                    this._state.secadorasDescartadas = this._state.secadorasDescartadas.filter(s => s.id !== ultima.secadora.id);
                }
                this._state.secadorasPila.unshift(ultima.secadora);
                this._recalcularCapacidad();
                this._emitChange();
                break;
            }

            case WashedActionTypes.SWIPE_REINICIAR_DESCARTADAS: {
                this._state.secadorasPila = [...this._state.secadorasDescartadas];
                this._state.secadorasDescartadas = [];
                this._recalcularCapacidad();
                this._emitChange();
                break;
            }

            case WashedActionTypes.SET_ESTADO_MOCKUP:
                this._state.estadoMockup = action.payload;
                this._emitChange();
                break;

            case WashedActionTypes.EJECUTAR_LAVADO_REQUEST:
                this._state.ejecutandoLavado = true;
                this._emitChange();
                break;

            case WashedActionTypes.EJECUTAR_LAVADO_SUCCESS:
                this._state.ejecutandoLavado = false;
                this._state.transaccionActual = action.payload;
                this._state.historialTransacciones.unshift(action.payload);
                this._state.pasoLavado = 3;
                this._emitChange();
                break;

            case WashedActionTypes.EJECUTAR_LAVADO_ERROR:
                this._state.ejecutandoLavado = false;
                alert(action.payload || "Error al ejecutar el lavado.");
                this._emitChange();
                break;

            case WashedActionTypes.RETIRAR_FONDOS_SUCCESS:
                if (this._state.transaccionActual) {
                    this._state.transaccionActual.estado = 'retirado';
                }
                this._emitChange();
                break;

            case WashedActionTypes.CARGAR_PLANES_SUCCESS:
                this._state.planesMembresia = action.payload;
                this._emitChange();
                break;

            case WashedActionTypes.CAMBIAR_MEMBRESIA_SUCCESS:
                this._state.membresiaCliente = action.payload;
                this._emitChange();
                break;

            case WashedActionTypes.LOGIN_PYME_SUCCESS:
                this._state.pymeLogueada = action.payload.pyme;
                this._state.saldoPyme = action.payload.saldo;
                this._emitChange();
                break;

            case WashedActionTypes.LOGOUT_PYME:
                this._state.pymeLogueada = null;
                this._state.saldoPyme = null;
                this._emitChange();
                break;

            case WashedActionTypes.PAGAR_PYME_SUCCESS:
                if (this._state.saldoPyme) {
                    this._state.saldoPyme.asignaciones_pendientes = 0;
                    this._state.saldoPyme.saldo_acumulado = 0;
                }
                this._emitChange();
                break;

            default:
                break;
        }
    }

    _prepararPilaSwipe() {
        this._state.secadorasPila = [...this._state.secadorasDisponibles];
        this._state.secadorasElegidas = [];
        this._state.secadorasDescartadas = [];
        this._state.historialAcciones = [];
        this._recalcularCapacidad();
    }

    _recalcularCapacidad() {
        const total = this._state.secadorasElegidas.reduce((sum, s) => sum + (parseFloat(s.capacidad_maxima) || 0), 0);
        this._state.capacidadElegidaTotal = total;

        const pozoEstimado = this._state.montoLavado * 0.97; // Menos 3% de plataforma

        if (this._state.secadorasPila.length === 0 && total < pozoEstimado) {
            this._state.estadoMockup = 'vacio';
        } else if (total >= pozoEstimado && total > 0) {
            this._state.estadoMockup = 'completa';
        } else if (this._state.cargandoSecadoras) {
            this._state.estadoMockup = 'cargando';
        } else {
            this._state.estadoMockup = 'ideal';
        }
    }
}

const store = new WashedStore(dispatcher);

// ==========================================
// 4. ACTION CREATORS (Flux Actions)
// ==========================================
const WashedActions = {
    cambiarPestana(pestana) {
        dispatcher.dispatch({ type: WashedActionTypes.CAMBIAR_PESTANA, payload: pestana });
    },

    cambiarPasoLavado(paso) {
        dispatcher.dispatch({ type: WashedActionTypes.CAMBIAR_PASO_LAVADO, payload: paso });
    },

    setMontoLavado(monto) {
        dispatcher.dispatch({ type: WashedActionTypes.SET_MONTO_LAVADO, payload: monto });
    },

    setMetodoPago(metodo) {
        dispatcher.dispatch({ type: WashedActionTypes.SET_METODO_PAGO, payload: metodo });
    },

    iniciarSwipe() {
        dispatcher.dispatch({ type: WashedActionTypes.INICIAR_SWIPE });
    },

    async cargarSecadoras() {
        dispatcher.dispatch({ type: WashedActionTypes.CARGAR_SECADORAS_REQUEST });
        try {
            const res = await fetch('/api/pymes/disponibles');
            if (!res.ok) throw new Error("Error en la respuesta del servidor.");
            const pymes = await res.json();
            dispatcher.dispatch({ type: WashedActionTypes.CARGAR_SECADORAS_SUCCESS, payload: pymes });
        } catch (err) {
            dispatcher.dispatch({ type: WashedActionTypes.CARGAR_SECADORAS_ERROR, payload: err.message });
        }
    },

    swipeElegir() {
        dispatcher.dispatch({ type: WashedActionTypes.SWIPE_ELEGIR });
    },

    swipeDescartar() {
        dispatcher.dispatch({ type: WashedActionTypes.SWIPE_DESCARTAR });
    },

    swipeDeshacer() {
        dispatcher.dispatch({ type: WashedActionTypes.SWIPE_DESHACER });
    },

    swipeReiniciarDescartadas() {
        dispatcher.dispatch({ type: WashedActionTypes.SWIPE_REINICIAR_DESCARTADAS });
    },

    setEstadoMockup(estado) {
        dispatcher.dispatch({ type: WashedActionTypes.SET_ESTADO_MOCKUP, payload: estado });
    },

    async ejecutarLavado() {
        const state = store.getState();
        dispatcher.dispatch({ type: WashedActionTypes.EJECUTAR_LAVADO_REQUEST });

        try {
            const res = await fetch('/api/depositar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    monto: state.montoLavado,
                    secadoras: state.secadorasElegidas,
                    metodo_pago: state.metodoPago,
                    cliente_usuario: 'Cliente Tinder Washed'
                })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "No se pudo procesar el lavado.");

            dispatcher.dispatch({ type: WashedActionTypes.EJECUTAR_LAVADO_SUCCESS, payload: data });
        } catch (err) {
            dispatcher.dispatch({ type: WashedActionTypes.EJECUTAR_LAVADO_ERROR, payload: err.message });
        }
    },

    async retirarFondos(transaccionId) {
        try {
            const res = await fetch('/api/cliente/retirar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ transaccion_id: transaccionId })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Error al retirar.");
            dispatcher.dispatch({ type: WashedActionTypes.RETIRAR_FONDOS_SUCCESS, payload: data });
            alert(`¡Fondos blanqueados y retirados con éxito! Monto: USD ${data.monto_retirado}`);
        } catch (err) {
            alert(err.message);
        }
    },

    async cargarPlanes() {
        try {
            const res = await fetch('/api/membresias/planes');
            const data = await res.json();
            dispatcher.dispatch({ type: WashedActionTypes.CARGAR_PLANES_SUCCESS, payload: data });
        } catch (err) {
            console.error(err);
        }
    },

    async cambiarMembresia(nivel) {
        try {
            const res = await fetch('/api/membresias/suscribir', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tipo: 'cliente', referencia: 'Cliente Tinder Washed', nivel })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Error al cambiar membresía.");
            dispatcher.dispatch({ type: WashedActionTypes.CAMBIAR_MEMBRESIA_SUCCESS, payload: data.detallesPlan });
            alert(`¡Membresía actualizada a ${nivel}! Límite: USD ${data.detallesPlan.topeLavadoUsd}`);
        } catch (err) {
            alert(err.message);
        }
    },

    async loginPyme(cuit) {
        try {
            const resPymes = await fetch('/api/pymes/disponibles');
            const pymes = await resPymes.json();
            const pyme = pymes.find(p => p.cuit === cuit);
            if (!pyme) throw new Error("No se encontró una PYME activa con ese CUIT.");

            const resSaldo = await fetch(`/api/pyme/${encodeURIComponent(cuit)}/saldo`);
            const saldo = await resSaldo.json();

            dispatcher.dispatch({
                type: WashedActionTypes.LOGIN_PYME_SUCCESS,
                payload: { pyme, saldo }
            });
        } catch (err) {
            alert(err.message);
        }
    },

    logoutPyme() {
        dispatcher.dispatch({ type: WashedActionTypes.LOGOUT_PYME });
    },

    async pagarPyme(cuit) {
        try {
            const res = await fetch('/api/pyme/pagar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cuit })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Error al liquidar cobros.");
            dispatcher.dispatch({ type: WashedActionTypes.PAGAR_PYME_SUCCESS });
            alert(`¡Cobro liquidado! ${data.mensaje}`);
        } catch (err) {
            alert(err.message);
        }
    }
};

window.WashedFlux = {
    ActionTypes: WashedActionTypes,
    Dispatcher: dispatcher,
    Store: store,
    Actions: WashedActions
};
