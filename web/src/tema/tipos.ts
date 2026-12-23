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
  | { tipo: 'cobro'; medio: 'Efectivo' | 'Getnet' | 'Pago offline'; recibido?: number; comprobante?: string; voucher?: Voucher; estado: 'ingresando' | 'listo' | 'esperando' | 'aprobado' }
  | Resultado
  /** Apertura de caja: el cajero cuenta el efectivo del cajón y declara el fondo. */
  | { tipo: 'apertura'; turno: string; billetes: { valor: number; cantidad?: number }[]; estado: 'contando' | 'lista' }
  | { tipo: 'entrada'; documento: string; origen: string; destino: string; lineas: { nombre: string; esperado: number; recibido: number }[]; estado: 'revisando' | 'registrada' }
  | { tipo: 'sincronizar'; pendientes: number; total: number }
  | { tipo: 'kds'; estacion: string; pedidos: { titulo: string; detalle: string[]; estado: 'Confirmado' | 'En preparación' | 'Preparado'; minutos: number }[] }
  | { tipo: 'cierre'; contado?: number; externos: { medio: string; monto: number }[]; enviado: boolean };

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
  guia?: 'buscador' | 'cobrar';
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
}

export interface BloqueDinero {
  antetitulo: string;
  titulo: string;
  texto: string;
  pasos: { titulo: string; texto: string }[];
  /** Números del ejemplo del cierre ciego */
  ejemplo: { fondo: number; ventasEfectivo: number; externos: number; declarado: number };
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
  | { tipo: 'admin'; filas: FilaAdmin[] }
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
  items: { cantidad: number; nombre: string; notas?: string[] }[];
}

export interface FilaAdmin {
  producto: string;
  local: string;
  precio: number;
  stock: number;
  estado: 'Activo' | 'Stock bajo' | 'Precio programado';
}

/* ----------------------------------------------------------------- Acceso */

export interface ContenidoAcceso {
  titulo: string;
  bajada: string;
  /** Respuesta al presionar «Entrar». Por ahora el ingreso nunca deja entrar. */
  errorUsuario: string;
  ayuda: string;
}
