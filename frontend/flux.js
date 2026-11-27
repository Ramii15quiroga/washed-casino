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

    // Chats Tinder
    ABRIR_CHAT: 'ABRIR_CHAT',
    CERRAR_CHAT: 'CERRAR_CHAT',
    ENVIAR_MENSAJE_CHAT: 'ENVIAR_MENSAJE_CHAT',
    RECIBIR_MENSAJE_CHAT: 'RECIBIR_MENSAJE_CHAT',

    // Portal PyME
    LOGIN_PYME_SUCCESS: 'LOGIN_PYME_SUCCESS',
    LOGOUT_PYME: 'LOGOUT_PYME',
    PAGAR_PYME_SUCCESS: 'PAGAR_PYME_SUCCESS',
    CANCELAR_PYME_SUCCESS: 'CANCELAR_PYME_SUCCESS',

    // Sistema de Notificaciones (Toasts)
    MOSTRAR_TOAST: 'MOSTRAR_TOAST',
    OCULTAR_TOAST: 'OCULTAR_TOAST'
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
        console.log(`[FLUX DISPATCHER] ${action.type}`, action.payload || {});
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

        // Estado inicial inmutable
        this._state = {
            pestanaActual: 'lavado', // 'lavado' | 'chats' | 'notificaciones' | 'membresia' | 'pyme'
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

            // Chats Tinder con Secadoras
            chatActivoId: null,
            chats: [
                {
                    id: 'chat-1',
                    pymeId: 1,
                    alias: 'Burbuja Misteriosa #15',
                    rubro: 'Servicios de Lavado Automático',
                    avatar: '🏢',
                    foto: 'https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=150',
                    online: true,
                    noLeidos: 1,
                    ultimoMensaje: '¡Hicimos Match! Factura y capacidad listas para tu lote 🔥',
                    hora: '14:28',
                    mensajes: [
                        { id: 1, emisor: 'secadora', texto: '¡Hola socio! Vimos que nos diste Match para tu lote de lavado 🔥', hora: '14:25' },
                        { id: 2, emisor: 'secadora', texto: 'Tenemos capacidad operativa disponible para procesar tus fondos de manera legal.', hora: '14:26' },
                        { id: 3, emisor: 'cliente', texto: 'Excelente, ¿cuándo estarían listos los comprobantes?', hora: '14:27' },
                        { id: 4, emisor: 'secadora', texto: '¡Hicimos Match! Factura y capacidad listas para tu lote 🔥', hora: '14:28' }
                    ]
                },
                {
                    id: 'chat-2',
                    pymeId: 2,
                    alias: 'Textil Sanitario #88',
                    rubro: 'Sanitización y Esterilización',
                    avatar: '👔',
                    foto: 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?w=150',
                    online: true,
                    noLeidos: 0,
                    ultimoMensaje: 'Tu retorno fue asignado al 100% de la cuota acordada.',
                    hora: '13:10',
                    mensajes: [
                        { id: 1, emisor: 'secadora', texto: 'Hola socio. Operación textil aprobada y justificada comercialmente.', hora: '13:05' },
                        { id: 2, emisor: 'secadora', texto: 'Tu retorno fue asignado al 100% de la cuota acordada.', hora: '13:10' }
                    ]
                },
                {
                    id: 'chat-3',
                    pymeId: 3,
                    alias: 'Lavandería Central #07',
                    rubro: 'Tintorería y Secado Rápido',
                    avatar: '🧺',
                    foto: 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=150',
                    online: false,
                    noLeidos: 0,
                    ultimoMensaje: 'Plazo en curso. Gracias por elegirnos.',
                    hora: 'Ayer',
                    mensajes: [
                        { id: 1, emisor: 'secadora', texto: 'Hola. El ciclo de blanqueo comenzó exitosamente.', hora: 'Ayer' },
                        { id: 2, emisor: 'secadora', texto: 'Plazo en curso. Gracias por elegirnos.', hora: 'Ayer' }
                    ]
                }
            ],

            // Notificaciones del Sistema
            notificaciones: [
                { id: 1, tipo: 'match', titulo: '¡Nuevo Match en la red!', desc: 'Hiciste match con secadoras de alta capacidad.', hora: 'Hace 5 min', icono: '🔥' },
                { id: 2, tipo: 'seguridad', titulo: 'Anonimato Garantizado', desc: 'Tu última operación fue anonimizada mediante SHA-256.', hora: 'Hace 25 min', icono: '🛡️' },
                { id: 3, tipo: 'vip', titulo: 'Beneficio Nivel Activo', desc: 'Tenés prioridad de asignación y comisiones optimizadas.', hora: 'Hoy', icono: '👑' }
            ],

            // Membresía
            planesMembresia: [],
            membresiaCliente: { nivel: 'Premium', topeLavadoUsd: 500000 },

            // Portal PyME
            pymeLogueada: null,
            saldoPyme: null,
            cargandoPyme: false,

            // Sistema de Notificaciones Toast
            toast: {
                visible: false,
                mensaje: '',
                tipo: 'info' // 'info' | 'success' | 'warning' | 'error'
            }
        };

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

                // Añadir secadoras matcheadas a los chats
                if (action.payload.secadorasAsignadas && action.payload.secadorasAsignadas.length > 0) {
                    const ahora = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
                    action.payload.secadorasAsignadas.forEach(sec => {
                        const chatId = `chat-sec-${sec.pymeId}`;
                        let existente = this._state.chats.find(c => c.id === chatId || c.pymeId === sec.pymeId);
                        if (!existente) {
                            this._state.chats.unshift({
                                id: chatId,
                                pymeId: sec.pymeId,
                                alias: sec.aliasPublico || `Secadora #${sec.pymeId}`,
                                rubro: 'Servicios Industriales Washed',
                                avatar: '🧺',
                                online: true,
                                noLeidos: 1,
                                ultimoMensaje: `¡Match en Tx#${action.payload.transaccionId}! Cuota en proceso 🔥`,
                                hora: ahora,
                                mensajes: [
                                    {
                                        id: Date.now() + Math.random(),
                                        emisor: 'secadora',
                                        texto: `¡Hicimos Match! 🔥 Recibimos tu asignación de fondos por USD ${(sec.montoAsignado || 0).toLocaleString('es-AR')}. Capacidad operativa reservada.`,
                                        hora: ahora
                                    }
                                ]
                            });
                        } else {
                            existente.mensajes.push({
                                id: Date.now() + Math.random(),
                                emisor: 'secadora',
                                texto: `¡Nueva operación matcheada! Asignamos USD ${(sec.montoAsignado || 0).toLocaleString('es-AR')} con plazo de ${sec.plazoMeses || 3} meses.`,
                                hora: ahora
                            });
                            existente.ultimoMensaje = `¡Nuevo Match! Asignación en proceso 🔥`;
                            existente.hora = ahora;
                            existente.noLeidos = (existente.noLeidos || 0) + 1;
                        }
                    });
                }

                // Añadir notificación de sistema
                this._state.notificaciones.unshift({
                    id: Date.now(),
                    tipo: 'match',
                    titulo: `Operación ${action.payload.transaccionId} sellada`,
                    desc: `Se asignaron USD ${(action.payload.montoOriginal || 0).toLocaleString('es-AR')} a ${action.payload.secadorasAsignadas ? action.payload.secadorasAsignadas.length : 0} secadora(s).`,
                    hora: 'Recién',
                    icono: '💸'
                });

                this._emitChange();
                break;

            case WashedActionTypes.EJECUTAR_LAVADO_ERROR:
                this._state.ejecutandoLavado = false;
                this._emitChange();
                break;

            case WashedActionTypes.RETIRAR_FONDOS_SUCCESS:
                if (this._state.transaccionActual) {
                    this._state.transaccionActual.estado = 'retirado';
                }
                this._state.notificaciones.unshift({
                    id: Date.now(),
                    tipo: 'retiro',
                    titulo: 'Fondos Blanqueados Retirados',
                    desc: 'El retorno limpio fue transferido a tu cuenta bancaria justificada.',
                    hora: 'Recién',
                    icono: '✅'
                });
                this._emitChange();
                break;

            case WashedActionTypes.ABRIR_CHAT:
                this._state.chatActivoId = action.payload;
                const chatAbierto = this._state.chats.find(c => c.id === action.payload);
                if (chatAbierto) chatAbierto.noLeidos = 0;
                this._emitChange();
                break;

            case WashedActionTypes.CERRAR_CHAT:
                this._state.chatActivoId = null;
                this._emitChange();
                break;

            case WashedActionTypes.ENVIAR_MENSAJE_CHAT: {
                const { chatId, texto } = action.payload;
                const chat = this._state.chats.find(c => c.id === chatId);
                if (chat) {
                    const ahora = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
                    chat.mensajes.push({
                        id: Date.now(),
                        emisor: 'cliente',
                        texto,
                        hora: ahora
                    });
                    chat.ultimoMensaje = texto;
                    chat.hora = ahora;
                }
                this._emitChange();
                break;
            }

            case WashedActionTypes.RECIBIR_MENSAJE_CHAT: {
                const { chatId, texto } = action.payload;
                const chat = this._state.chats.find(c => c.id === chatId);
                if (chat) {
                    const ahora = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
                    chat.mensajes.push({
                        id: Date.now(),
                        emisor: 'secadora',
                        texto,
                        hora: ahora
                    });
                    chat.ultimoMensaje = texto;
                    chat.hora = ahora;
                    if (this._state.chatActivoId !== chatId) {
                        chat.noLeidos = (chat.noLeidos || 0) + 1;
                    }
                }
                this._emitChange();
                break;
            }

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
                    this._state.saldoPyme.saldo_pendiente = 0;
                    if (this._state.saldoPyme.asignaciones) {
                        this._state.saldoPyme.asignaciones.forEach(a => a.estado = 'pagado');
                    }
                }
                this._emitChange();
                break;

            case WashedActionTypes.CANCELAR_PYME_SUCCESS:
                if (this._state.pymeLogueada) {
                    this._state.pymeLogueada.activa = 0;
                }
                this._emitChange();
                break;

            case WashedActionTypes.MOSTRAR_TOAST:
                this._state.toast = {
                    visible: true,
                    mensaje: action.payload.mensaje,
                    tipo: action.payload.tipo || 'info'
                };
                this._emitChange();
                break;

            case WashedActionTypes.OCULTAR_TOAST:
                this._state.toast.visible = false;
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

        const pozoEstimado = this._state.montoLavado * 0.97;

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
let toastTimeout = null;

const WashedActions = {
    mostrarToast(mensaje, tipo = 'info', duracionMs = 3500) {
        if (toastTimeout) clearTimeout(toastTimeout);
        dispatcher.dispatch({
            type: WashedActionTypes.MOSTRAR_TOAST,
            payload: { mensaje, tipo }
        });
        toastTimeout = setTimeout(() => {
            dispatcher.dispatch({ type: WashedActionTypes.OCULTAR_TOAST });
        }, duracionMs);
    },

    ocultarToast() {
        if (toastTimeout) clearTimeout(toastTimeout);
        dispatcher.dispatch({ type: WashedActionTypes.OCULTAR_TOAST });
    },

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
        const state = store.getState();
        const tope = state.membresiaCliente.topeLavadoUsd || 500000;
        if (state.montoLavado > tope) {
            this.mostrarToast(`El monto excede el tope de tu membresía ${state.membresiaCliente.nivel} (USD ${tope.toLocaleString()}).`, 'warning');
            return;
        }
        dispatcher.dispatch({ type: WashedActionTypes.INICIAR_SWIPE });
        this.mostrarToast("¡Buscando Secadoras compatibles para tu lavado!", "info");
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
            this.mostrarToast("Error al conectar con el catálogo de secadoras.", "error");
        }
    },

    swipeElegir() {
        const state = store.getState();
        if (state.secadorasPila.length > 0) {
            const sec = state.secadorasPila[0];
            dispatcher.dispatch({ type: WashedActionTypes.SWIPE_ELEGIR });
            this.mostrarToast(`Match con ${sec.alias_publico || sec.nombre} (+USD ${Number(sec.capacidad_maxima).toLocaleString()})`, "success", 2000);
        }
    },

    swipeDescartar() {
        const state = store.getState();
        if (state.secadorasPila.length > 0) {
            const sec = state.secadorasPila[0];
            dispatcher.dispatch({ type: WashedActionTypes.SWIPE_DESCARTAR });
            this.mostrarToast(`Descartaste a ${sec.alias_publico || sec.nombre}`, "info", 1500);
        }
    },

    swipeDeshacer() {
        dispatcher.dispatch({ type: WashedActionTypes.SWIPE_DESHACER });
        this.mostrarToast("Acción deshecha. Perfil restaurado a la pila.", "info", 2000);
    },

    swipeReiniciarDescartadas() {
        dispatcher.dispatch({ type: WashedActionTypes.SWIPE_REINICIAR_DESCARTADAS });
        this.mostrarToast("Pila de perfiles recargada con las descartadas.", "info");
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
            this.mostrarToast("🧺 ¡Lavado ejecutado exitosamente con la cadena de Decoradores!", "success", 4000);
        } catch (err) {
            dispatcher.dispatch({ type: WashedActionTypes.EJECUTAR_LAVADO_ERROR, payload: err.message });
            this.mostrarToast(err.message, "error");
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
            this.mostrarToast(`💸 ¡Fondos retirados con éxito! Acreditados USD ${Number(data.monto_retirado).toLocaleString()}`, "success", 4000);
        } catch (err) {
            this.mostrarToast(err.message, "error");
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
            this.mostrarToast(`👑 ¡Membresía actualizada a ${nivel}! Límite: USD ${Number(data.detallesPlan.topeLavadoUsd).toLocaleString()}`, "success", 3500);
        } catch (err) {
            this.mostrarToast(err.message, "error");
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
            this.mostrarToast(`🏢 Conectado como ${pyme.alias_publico || pyme.nombre}`, "info", 2500);
        } catch (err) {
            this.mostrarToast(err.message, "error");
        }
    },

    logoutPyme() {
        dispatcher.dispatch({ type: WashedActionTypes.LOGOUT_PYME });
        this.mostrarToast("Sesión de la Secadora cerrada.", "info");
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
            this.mostrarToast(`💰 ${data.mensaje}`, "success", 3500);
        } catch (err) {
            this.mostrarToast(err.message, "error");
        }
    },

    async cancelarPyme(cuit) {
        try {
            const res = await fetch('/api/membresias/cancelar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cuit })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "No se puede cancelar la membresía.");
            dispatcher.dispatch({ type: WashedActionTypes.CANCELAR_PYME_SUCCESS });
            this.mostrarToast(`✅ Suscripción de Secadora cancelada correctamente.`, "success", 3500);
        } catch (err) {
            this.mostrarToast(`❌ ${err.message}`, "error", 4500);
        }
    },

    // Gestión de Chats y Conversaciones Tinder
    abrirChat(chatId) {
        dispatcher.dispatch({ type: WashedActionTypes.ABRIR_CHAT, payload: chatId });
    },

    cerrarChat() {
        dispatcher.dispatch({ type: WashedActionTypes.CERRAR_CHAT });
    },

    enviarMensajeChat(chatId, texto) {
        if (!texto || !texto.trim()) return;
        const textoLimpio = texto.trim();
        dispatcher.dispatch({
            type: WashedActionTypes.ENVIAR_MENSAJE_CHAT,
            payload: { chatId, texto: textoLimpio }
        });

        // Respuestas inteligentes automáticas de la Secadora
        const respuestas = [
            "Recibido socio, tus comprobantes fiscales y contratos comerciales están en orden 🧺",
            "Capacidad operativa confirmada al 100%. Te mantenemos informado del avance contable 👍",
            "Todo listo. La factura de servicios ya fue generada para respaldar los fondos 💼",
            "Perfecto. Cuando termine el plazo el retorno limpio estará disponible en tu pozo 💰",
            "¡Excelente! Trabajando a plena carga para cumplir los tiempos pactados 🔥"
        ];
        const respuesta = respuestas[Math.floor(Math.random() * respuestas.length)];
        setTimeout(() => {
            dispatcher.dispatch({
                type: WashedActionTypes.RECIBIR_MENSAJE_CHAT,
                payload: { chatId, texto: respuesta }
            });
        }, 800);
    }
};

window.WashedFlux = {
    ActionTypes: WashedActionTypes,
    Dispatcher: dispatcher,
    Store: store,
    Actions: WashedActions
};
