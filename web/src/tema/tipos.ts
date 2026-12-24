/**
 * Contrato que cumple cada empresa (src/tema/<empresa>/cliente.ts).
 * Todo lo que cambia entre empresas está aquí: nombre, logo, moneda, textos de la portada
 * y datos ficticios de las maquetas. Los componentes no deben tener nada de esto escrito.
 * Guía: docs/Tema-y-marca.md
 */

export interface Cliente {
  /** Nombre del producto. Se muestra como marca de texto en la portada (sin logo). */
  producto: string;
  /** Dominio público, sin protocolo. */
  dominio: string;
  /** Empresa que usa el producto. Solo se nombra y se muestra su logo tras iniciar sesión. */
  empresa: string;
  logo: { src: string; ancho: number; alto: number };
  /** Formato de dinero. */
  moneda: { locale: string; codigo: string; decimales: number };
  impuesto: { nombre: string; tasa: number; incluidoEnPrecio: boolean };
  /** Color de la barra del navegador en móviles (meta theme-color). */
  colorNavegador: string;
  portada: ContenidoPortada;
  acceso: ContenidoAcceso;
}

/* ---------------------------------------------------------------- Portada */

export interface ContenidoPortada {
  tituloPagina: string;
  descripcionPagina: string;
  navegacion: { texto: string; ancla: string }[];
  /** pantalla: lo que muestra la maqueta en la apertura, antes de empezar el recorrido. */
  intro: { antetitulo: string; titulo: string; bajada: string; enlace: string; pantalla: Pantalla };
  /** Escenas del recorrido «Un día». */
  dia: Escena[];
  puente: string;
  inventario: BloqueInventario;
  dinero: BloqueDinero;
  tablero: BloqueTablero;
  loQueHace: { antetitulo: string; titulo: string; bajada: string; grupos: GrupoFunciones[] };
  rubros: { titulo: string; lista: Rubro[] };
  preguntas: { titulo: string; lista: { pregunta: string; respuesta: string }[] };
  cierre: { titulo: string; tarjetas: { antetitulo: string; titulo: string; texto: string; boton: string; destino: 'ingresar' | 'preguntas' }[] };
  pie: { enlaces: { texto: string; ancla: string }[] };
}

export interface Escena {
  hora: string; // «08:00»
  horaFin: string; // hora al terminar la escena (el reloj avanza entre ambas)
  lugar: string;
  titulo: string;
  texto: string;
  /** Estados de la maqueta que se suceden al desplazarse dentro de la escena. */
  pasos: Pantalla[];
}

export interface Producto {
  nombre: string;
  precio: number;
  categoria: 1 | 2 | 3 | 4 | 5 | 6;
  etiqueta?: string; // p. ej. «18 en stock»
  grupo: string; // categoría del catálogo
}

export interface Linea {
  nombre: string;
  detalle?: string;
  cantidad: number;
  precio: number; // unitario
  estado?: 'nueva' | 'enviada';
}

export type Modal =
  | { tipo: 'cobro'; medio: 'Efectivo' | 'Getnet' | 'Pago offline' | 'Voucher del garzón'; recibido?: number; comprobante?: string; voucher?: Voucher; estado: 'ingresando' | 'listo' | 'esperando' | 'aprobado' }
  | Resultado
  /** Apertura de caja: el cajero cuenta el efectivo del cajón y declara el fondo. */
  | { tipo: 'apertura'; turno: string; billetes: { valor: number; cantidad?: number }[]; estado: 'contando' | 'lista' }
  | { tipo: 'sincronizar'; pendientes: number; total: number }
  | { tipo: 'kds'; estacion: string; pedidos: { titulo: string; detalle: string[]; estado: 'Confirmado' | 'En preparación' | 'Preparado'; minutos: number }[] }
  /** Cierre ciego. confirmar: pide confirmar lo contado antes de enviarlo (no se puede cambiar después). */
  | { tipo: 'cierre'; contado?: number; confirmar?: boolean; enviado: boolean }
  | Devolucion
  | MovimientoEfectivo;

/**
 * Devolución de una venta anterior. Siempre pide permiso de Supervisor y genera una nota de crédito
 * unida a la boleta original. estado: eligiendo → autorizando → nota.
 */
export interface Devolucion {
  tipo: 'devolucion';
  boleta: string; // «Boleta 000119 · Caja 1»
  detalle: string; // fecha, monto y medio de la venta original
  vuelve: { nombre: string; precio: number; cantidad: number; maximo: number }[];
  reembolso: 'Efectivo' | 'Reverso en tarjeta';
  motivo: string;
  estado: 'eligiendo' | 'autorizando' | 'nota';
  supervisor?: string;
  /** Nota de crédito emitida (estado «nota»). */
  nota?: { folio: string; fecha: string; atendio: string; autorizo: string; bodega: string };
}

/** Retiro o ingreso de efectivo del turno. Nunca muestra saldo ni efectivo esperado. */
export interface MovimientoEfectivo {
  tipo: 'efectivo';
  sentido: 'Retiro' | 'Ingreso';
  monto?: number;
  motivos: string[];
  motivo?: string;
  ruta: string; // «Caja 1 → Caja fuerte de Retail»
  responsable: string;
  registrado: boolean;
  /** Retiro: usuario y clave del Supervisor y del cajero que trabaja en la caja. */
  autorizacion?: { supervisor: string; cajero: string; estado: 'pendiente' | 'pidiendo' | 'autorizado' };
  /** Movimientos de este turno (solo este turno). */
  registro: { hora: string; motivo: string; monto: number }[];
}

/** Estado de una píldora del encabezado. alerta: muestra un signo de exclamación en vez del punto. */
export interface EstadoPildora {
  texto: string;
  tono: 'ok' | 'aviso' | 'error';
  alerta?: boolean;
}

export interface Fotograma {
  modo: 'retail' | 'meson' | 'salon';
  local: string;
  caja: string;
  operador: string;
  conexion: 'en-linea' | 'sin-conexion' | 'sincronizando';
  folios?: number;
  pendientes?: number;
  /**
   * Estados que se repiten solos, cada pocos segundos, en las píldoras de conexión y de folios
   * (las dos listas avanzan juntas). Reemplazan a conexion y folios en el encabezado.
   */
  ciclo?: { conexion: EstadoPildora[]; folios: EstadoPildora[] };
  /** Encabezado del ticket: «Boleta», «Pedido 47», «Mesa 12 · Ronda 2»… */
  ticket: string;
  ticketDetalle?: string;
  catalogo: Producto[];
  grupos: string[];
  lineas: Linea[];
  descuento?: { nombre: string; monto: number };
  /** Colaborador identificado en la venta (beneficio). nombre: «Nombre - Área». */
  colaborador?: { nombre: string; nota: string };
  guia?: 'buscador' | 'cobrar' | 'descuento';
  aviso?: { tipo: 'aviso' | 'ok' | 'info'; texto: string };
  accion?: string; // texto del botón principal (por defecto «Cobrar»)
  modal?: Modal;
}

export interface BloqueInventario {
  antetitulo: string;
  titulo: string;
  texto: string;
  articulo: string;
  cantidad: number;
  pregunta: string;
  movimientos: { motivo: string; cantidad: number }[];
  /** Pasos de una solicitud de traspaso: bandeja, fila que se abre y detalle. Se muestran en una sola maqueta. */
  solicitud: Pantalla[];
}

export interface BloqueDinero {
  antetitulo: string;
  titulo: string;
  texto: string;
  pasos: { titulo: string; texto: string }[];
  /** Números del ejemplo del cierre ciego */
  ejemplo: { fondo: number; ventasEfectivo: number; retiros: number; declarado: number };
}

export interface BloqueTablero {
  antetitulo: string;
  titulo: string;
  texto: string;
  tarjetas: { titulo: string; detalle: string; valor: string; nota: string; serie?: number[] }[];
}

export interface GrupoFunciones {
  titulo: string;
  items: { titulo: string; texto: string }[];
}

/** Venta registrada: siempre muestra boleta, pedido, medio de pago e impresiones. */
export interface Resultado {
  tipo: 'resultado';
  titulo: string; // «Venta registrada»
  boleta: string; // «Boleta 000124»
  pedido: string;
  pagadoCon: string;
  /** Solo si se pagó en efectivo. */
  vuelto?: number;
  /** «Impresión de boleta» 1/1, «Impresión de comandas» 2/2… */
  impresiones: { nombre: string; hechas: number; total: number }[];
  nota?: string;
}

/** Pantalla de inicio de sesión de la caja. */
export interface Ingreso {
  tipo: 'ingreso';
  local: string;
  caja: string;
  correo: string;
  /** Cantidad de puntos escritos en la contraseña (0 = vacía). */
  clave: number;
  /** El botón Entrar se ve presionado. */
  entrando?: boolean;
}

/** Voucher ficticio del terminal externo. El número de operación es el «comprobante» del cobro. */
export interface Voucher {
  titulo: string; // «Comprobante de venta»
  comercio: string;
  terminal: string;
  fecha: string; // «21/12/26 11:46»
  tarjeta: string; // «Débito ****4821»
  autorizacion: string;
}

/** Lo que puede dibujar la maqueta. */
export type Pantalla =
  | Fotograma
  | { tipo: 'kds'; modal: Modal & { tipo: 'kds' } }
  | Gestion
  | Movil
  | MaquinaGetnet
  | PlanoSalon
  | ComandasImpresas
  | Ingreso;

export type Rubro = {
  nombre: string;
  titulo: string;
  puntos: string[];
} & (
  | { pantalla: Pantalla }
  /** Varias formas de trabajar (p. ej. cocina con pantalla o con papel): se elige con un selector. */
  | { vistas: { nombre: string; pantalla: Pantalla }[] }
);

/* Plano del restaurante: coordenadas en px dentro del área del plano (836×528). */
export interface PlanoSalon {
  tipo: 'plano';
  local: string;
  operador: string;
  /** Zonas del piso: la terraza lleva árboles; el salón, piso de madera. */
  zonas: { nombre: string; tipo: 'terraza' | 'salon'; x: number; y: number; w: number; h: number }[];
  arboles: { x: number; y: number; r: number }[];
  plantas: { x: number; y: number }[];
  barra?: { x: number; y: number; w: number; h: number; pisos: number };
  entrada?: { x: number; y: number };
  mesas: Mesa[];
}

export interface Mesa {
  numero: number;
  x: number; // centro
  y: number;
  forma: 'redonda' | 'cuadrada' | 'larga';
  puestos: 2 | 4 | 6;
  estado: 'libre' | 'ocupada' | 'servida' | 'precuenta';
  /** Segundos desde que se sirvió (solo «servida»). El reloj sigue avanzando en la página. */
  servidaHace?: number;
  detalle?: string; // «Ronda 2 en cocina», «4 personas»…
  seleccionada?: boolean;
}

/* Comandas impresas en la cocina (alternativa a la pantalla de cocina). */
export interface ComandasImpresas {
  tipo: 'comandas';
  estacion: string;
  comandas: ComandaPapel[];
  /** La comanda que va saliendo de la impresora. */
  imprimiendo?: ComandaPapel;
}

export interface ComandaPapel {
  numero: string;
  local: string;
  mesa: string;
  ronda?: string;
  garzon: string;
  hora: string;
  /** Estación que la recibe (Pastas, Parrilla, Postres, Armado…). Si falta, la de la pantalla. */
  estacion?: string;
  items: { cantidad: number; nombre: string; notas?: string[] }[];
}

export interface FilaAdmin {
  producto: string;
  local: string;
  precio: number;
  stock: number;
  estado: 'Activo' | 'Stock bajo' | 'Precio programado';
}

/* --------------------------------------------- Gestión: bodega, administración y Finanzas */

export type Icono = 'caja' | 'lista' | 'caja2' | 'camion' | 'alerta' | 'grafico' | 'billete';

/** Pantalla de gestión: menú lateral, encabezado, una vista y, a veces, un diálogo encima. */
export interface Gestion {
  tipo: 'gestion';
  /** Lo que se lee bajo la marca: «Bodega central», «Administración», «Finanzas». */
  area: string;
  menu: { grupo: string; items: { texto: string; ico: Icono }[] }[];
  activo: string;
  titulo: string;
  subtitulo: string;
  operador: { nombre: string; rol: string };
  /** Botones del encabezado. El último va en color de acción. */
  acciones?: string[];
  vista: VistaGestion;
  dialogo?: DialogoGestion;
}

export type VistaGestion =
  | { tipo: 'productos'; filas: FilaAdmin[] }
  | VistaMovimientos
  | VistaKardex
  | VistaReposicion
  | VistaTablero
  | VistaPuesta
  | VistaFinanzas
  | VistaSolicitudes
  | VistaSolicitud;

/** Solicitud de traspaso entre bodegas, tal como viene del registro (cantidades y folios como texto). */
export interface SolicitudTraspaso {
  folio: string; // «6,629»
  creada: string; // «2026-12-12 13:27:02»
  estado: 'ABIERTA' | 'ENVIADA' | 'EN PROCESO' | 'DESPACHADA' | 'RECEPCIONADA';
  solicita: string;
  usuarioPide: string;
  despacha: string;
  usuarioEntrega: string;
  despachada: string;
  compSalida: string;
  compEntrada: string;
  carga: string;
}

/** Bandeja de solicitudes de traspaso: una fila por solicitud. abriendo: folio de la fila que se está abriendo. */
export interface VistaSolicitudes {
  tipo: 'solicitudes';
  filas: SolicitudTraspaso[];
  abriendo?: string;
}

/** Detalle de una solicitud: bodegas, observaciones, log de eventos y líneas. */
export interface VistaSolicitud {
  tipo: 'solicitud';
  solicitud: SolicitudTraspaso;
  observaciones: string;
  /** Un evento por estado. Sin fecha ni usuario cuando el registro no los trae. */
  eventos: { estado: SolicitudTraspaso['estado']; fecha?: string; usuario?: string }[];
  totalLineas: number;
  lineas: { codigo: string; articulo: string; categoria: string; um: string; solicitada: string; despachada: string; recepcionada: string }[];
}

/** Movimientos de inventario de una bodega: acciones, lo que está en tránsito y lo reciente. */
export interface VistaMovimientos {
  tipo: 'movimientos';
  transito: { ruta: string; detalle: string; accion: string }[];
  recientes: { tipo: string; ruta: string; cantidad: number; quien: string; hora: string }[];
}

/** Explicación del saldo de un artículo y sugerencia de mínimo. */
export interface VistaKardex {
  tipo: 'kardex';
  articulo: string;
  bodega: string;
  cantidad: number;
  movimientos: { motivo: string; cantidad: number; detalle: string }[];
  minimo: { actual: number; sugerido: number; explicacion: string; estado: 'pendiente' | 'aceptada' };
}

export interface VistaReposicion {
  tipo: 'reposicion';
  aviso: string;
  filas: { codigo: string; producto: string; bodega: string; minimo: number; origen: 'Tuyo' | 'Sugerido'; hay: number; enCamino: number; reponer: number }[];
}

export interface VistaTablero {
  tipo: 'tablero';
  fecha: string;
  actualizado: string;
  categoria: string;
  categorias: { nombre: string; cantidad: number }[];
  tarjetas: TarjetaTablero[];
}

export interface TarjetaTablero {
  titulo: string;
  texto: string;
  periodo: string;
  valor: string;
  categoria: 1 | 2 | 3 | 4 | 5 | 6;
  ancha?: boolean;
  /** Comparación con el periodo anterior. */
  cambio?: { texto: string; sube: boolean };
  grafico?:
    | { tipo: 'barras'; filas: { nombre: string; valor: number; texto: string; aviso?: string }[] }
    | { tipo: 'serie'; valores: number[]; destacado?: number }
    | { tipo: 'apilada'; partes: { nombre: string; valor: number; tono: 'ok' | 'aviso' | 'error' | 'tenue' }[] }
    | { tipo: 'lista'; filas: { texto: string; valor: string; tono?: 'ok' | 'aviso' | 'error' }[] };
}

/** Asistente de puesta en marcha de una caja. */
export interface VistaPuesta {
  tipo: 'puesta';
  caja: string;
  pasos: { pregunta: string; estado: 'hecho' | 'actual' | 'pendiente' | 'problema'; detalle?: string }[];
}

/** Revisión de Finanzas de un turno: esperado frente a contado y corrección del medio de pago. */
export interface VistaFinanzas {
  tipo: 'finanzas';
  turno: string; // «Retail · Caja 1 · Camila Rojas · 08:00 a 18:36»
  fondo: number;
  ventasEfectivo: { monto: number; ventas: number };
  salidas: { motivo: string; monto: number }[];
  contado: number;
  medios: { medio: string; monto: number; ventas: number }[];
  externos: { medio: string; monto: number }[];
  ventas: { hora: string; numero: string; medio: string; monto: number; antes?: string }[];
  estado: 'revisando' | 'cambiada' | 'autorizada';
}

export type DialogoGestion = Traspaso | ConteoTraspaso | Merma;

/** Traspaso entre bodegas: lo despachado queda en tránsito hasta que el destino lo cuenta. */
export interface Traspaso {
  tipo: 'traspaso';
  origen: string;
  destino: string;
  sugeridos: { nombre: string; agregado: boolean }[];
  lineas: { nombre: string; codigo: string; hay: number; cantidad: number }[];
  estado: 'preparando' | 'despachado';
}

/** Conteo en destino de un traspaso recibido. */
export interface ConteoTraspaso {
  tipo: 'conteo';
  origen: string;
  documento: string;
  lineas: { nombre: string; codigo: string; despachado: number; contado?: number }[];
  estado: 'contando' | 'declarado';
}

export interface Merma {
  tipo: 'merma';
  bodega: string;
  motivo: string;
  motivos: string[];
  lineas: { nombre: string; codigo: string; hay: number; cantidad: number }[];
}

/* ---------------------------------------------------- Vistas en el celular */

/** Varios teléfonos lado a lado (390×844 cada uno, dibujados a escala). */
export interface Movil {
  tipo: 'movil';
  telefonos: Telefono[];
}

export interface Telefono {
  titulo: string;
  lugar: string; // «Retail · Caja 1»
  operador: string;
  conexion: 'en-linea' | 'sin-conexion';
  pendientes?: number;
  vista:
    | { tipo: 'carro'; lineas: Linea[] }
    | { tipo: 'pago'; total: number; recibido: number }
    | { tipo: 'estado'; ultimoEnvio: string; ventas: { boleta: string; hora: string; monto: number; estado: 'En cola' | 'Enviando' | 'Confirmada' }[] }
    | { tipo: 'autorizacion'; accion: string; filas: { etiqueta: string; valor: string }[]; nota: string; quedan: string; ventaHoy: string }
    | { tipo: 'tablero'; ventaHoy: string; cambio: string; locales: { nombre: string; valor: number; texto: string }[]; reponer: { nombre: string; hay: number; reponer: number }[] }
    | { tipo: 'conteo'; origen: string; lineas: { nombre: string; despachado: number; contado: number }[] };
}

/* ------------------------------------------- App en la máquina Getnet */

/**
 * Máquinas Getnet con la app de tamboPOS (App to App), dibujadas a escala.
 * La pantalla es la misma caja en formato vertical: catálogo, cuenta, cobro y resultado.
 */
export interface MaquinaGetnet {
  tipo: 'getnet';
  maquinas: Maquina[];
  /** Con una sola máquina, lo que pasa en el sistema a su lado (paso hecho, actual o pendiente). */
  flujo?: { texto: string; detalle?: string; estado: 'hecho' | 'actual' | 'pendiente' }[];
}

export interface Maquina {
  local: string; // «AABB · Fast Food»
  equipo: string; // «Getnet 2»
  operador: string;
  hora: string; // reloj de la barra de estado
  conexion: 'en-linea' | 'sin-conexion';
  vista:
    | { tipo: 'catalogo'; cuenta: string; grupos: string[]; productos: Producto[]; lineas: Linea[];
        /** Botón de la barra inferior (por omisión «Ver cuenta ›») y aviso verde sobre ella. */
        accion?: string; aviso?: string }
    /** El garzón se identifica con su ID antes de ver sus mesas. */
    | { tipo: 'identificacion'; digitos: number; largo: number }
    /** Mesas asignadas al garzón, en lista (sin plano). */
    | { tipo: 'asignadas'; mesas: { nombre: string; estado: 'libre' | 'ocupada' | 'por-cobrar'; detalle: string; total?: number; seleccionada?: boolean }[] }
    | { tipo: 'cuenta'; cuenta: string; detalle: string; lineas: Linea[] }
    | { tipo: 'cobrando'; cuenta: string; total: number }
    | { tipo: 'aprobado'; cuenta: string; total: number; tarjeta: string; aprobacion: string; boleta: string; pedido?: string;
        /** Qué imprime la máquina: la boleta (por defecto) o la pre cuenta (Restaurante: la boleta la emite la caja al cerrar la mesa). */
        documento?: 'boleta' | 'precuenta';
        impresion: 'imprimiendo' | 'impresa'; lineas: Linea[] }
    | { tipo: 'mesas'; zona: string; mesas: { nombre: string; estado: 'libre' | 'ocupada' | 'por-cobrar'; detalle: string; total?: number }[] };
}

/* ----------------------------------------------------------------- Acceso */

export interface ContenidoAcceso {
  titulo: string;
  bajada: string;
  /** Respuesta al presionar «Entrar». Por ahora el ingreso nunca deja entrar. */
  errorUsuario: string;
  ayuda: string;
}
