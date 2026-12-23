/**
 * Empresa: Bioparque Buinzoo
 * ==========================
 * Identidad, textos de la portada y datos de demostración.
 * Los locales inventados, precios y números son FICTICIOS. Los nombres de personas también,
 * salvo el colaborador del ejemplo de beneficio, que Buinzoo pidió mostrar.
 * Para otra empresa: copiar esta carpeta y reemplazar este archivo (ver docs/Tema-y-marca.md).
 */
import type { ComandaPapel, Cliente, Fotograma, Mesa, Modal, PlanoSalon, Producto } from '../tipos';

/* ------------------------------------------------- Catálogos de ejemplo */

const tienda: Producto[] = [
  { nombre: 'Peluche jaguar', precio: 12990, categoria: 3, grupo: 'Peluches', etiqueta: '18 en stock' },
  { nombre: 'Polera del parque', precio: 14990, categoria: 4, grupo: 'Vestuario', etiqueta: '24 en stock' },
  { nombre: 'Botella reutilizable', precio: 8990, categoria: 1, grupo: 'Accesorios', etiqueta: '12 en stock' },
  { nombre: 'Gorro safari', precio: 9990, categoria: 2, grupo: 'Vestuario', etiqueta: 'Quedan 3' },
  { nombre: 'Libro para colorear', precio: 5990, categoria: 5, grupo: 'Librería', etiqueta: '30 en stock' },
  { nombre: 'Llavero de tigre', precio: 3490, categoria: 6, grupo: 'Accesorios', etiqueta: '41 en stock' },
];
const gruposTienda = ['Todos', 'Peluches', 'Vestuario', 'Accesorios', 'Librería'];

const meson: Producto[] = [
  { nombre: 'Combo hamburguesa', precio: 8900, categoria: 2, grupo: 'Combos' },
  { nombre: 'Completo italiano', precio: 3900, categoria: 6, grupo: 'Sándwiches' },
  { nombre: 'Papas fritas', precio: 3500, categoria: 1, grupo: 'Acompañamientos' },
  { nombre: 'Bebida 500 ml', precio: 2200, categoria: 4, grupo: 'Bebidas' },
  { nombre: 'Helado de mora', precio: 2500, categoria: 5, grupo: 'Postres' },
  { nombre: 'Agua mineral', precio: 1500, categoria: 3, grupo: 'Bebidas' },
];
const gruposMeson = ['Todos', 'Combos', 'Sándwiches', 'Bebidas', 'Postres'];

const salon: Producto[] = [
  { nombre: 'Lomo vetado', precio: 15900, categoria: 2, grupo: 'Parrilla' },
  { nombre: 'Pollo grillado', precio: 11900, categoria: 1, grupo: 'Parrilla' },
  { nombre: 'Ensalada de la casa', precio: 6900, categoria: 3, grupo: 'Entradas' },
  { nombre: 'Limonada menta', precio: 3900, categoria: 4, grupo: 'Bebidas' },
  { nombre: 'Pie de limón', precio: 4500, categoria: 5, grupo: 'Postres' },
  { nombre: 'Menú infantil', precio: 7900, categoria: 6, grupo: 'Infantil' },
];
const gruposSalon = ['Todos', 'Entradas', 'Parrilla', 'Bebidas', 'Postres'];

/* --------------------------------------------- Bases de cada pantalla */

const cajaTienda: Fotograma = {
  modo: 'retail',
  local: 'Retail',
  caja: 'Caja 1',
  operador: 'Camila Rojas',
  conexion: 'en-linea',
  folios: 412,
  ticket: 'Boleta',
  ticketDetalle: 'Cliente sin RUT',
  catalogo: tienda,
  grupos: gruposTienda,
  lineas: [],
};

const cajaMeson: Fotograma = {
  ...cajaTienda,
  modo: 'meson',
  local: 'AABB · Fast Food',
  operador: 'Martín Pérez',
  ticket: 'Pedido 47',
  ticketDetalle: 'Para servir',
  catalogo: meson,
  grupos: gruposMeson,
};

const cajaSalon: Fotograma = {
  ...cajaTienda,
  modo: 'salon',
  local: 'Restaurante',
  caja: 'Salón',
  operador: 'Diego Muñoz',
  ticket: 'Mesa 7',
  ticketDetalle: 'Garzón Diego · 2 personas',
  catalogo: salon,
  grupos: gruposSalon,
  accion: 'Enviar ronda',
};

const peluche = { nombre: 'Peluche jaguar', cantidad: 1, precio: 12990 };
const botella = { nombre: 'Botella reutilizable', cantidad: 1, precio: 8990 };
const polera = { nombre: 'Polera del parque', detalle: 'Talla M', cantidad: 1, precio: 14990 };
const gorro = { nombre: 'Gorro safari', cantidad: 1, precio: 9990 };
/** Colaborador real del ejemplo de beneficio (pedido por Buinzoo). */
const colaborador = 'David Pavez - Subgerencia TI';

/** Correo de la cajera de ejemplo (persona ficticia). */
const correoCajera = 'camila.rojas@tambopos.app';

/* Apertura de caja: billetes y monedas que cuenta la cajera (suman $20.000). */
const conteoParcial = [
  { valor: 20000, cantidad: 0 }, { valor: 10000, cantidad: 1 }, { valor: 5000, cantidad: 1 },
  { valor: 2000 }, { valor: 1000 }, { valor: 500 }, { valor: 100 },
];
const conteoCompleto = [
  { valor: 20000, cantidad: 0 }, { valor: 10000, cantidad: 1 }, { valor: 5000, cantidad: 1 },
  { valor: 2000, cantidad: 1 }, { valor: 1000, cantidad: 2 }, { valor: 500, cantidad: 1 }, { valor: 100, cantidad: 5 },
];
const apertura = (billetes: { valor: number; cantidad?: number }[], estado: 'contando' | 'lista'): Modal =>
  ({ tipo: 'apertura', turno: 'Turno mañana', billetes, estado });

const rondaUno = [
  { nombre: 'Ensalada de la casa', cantidad: 2, precio: 6900, estado: 'enviada' as const },
  { nombre: 'Limonada menta', cantidad: 2, precio: 3900, estado: 'enviada' as const },
];
const rondaDos = [
  { nombre: 'Lomo vetado', detalle: 'A punto · Papas rústicas', cantidad: 1, precio: 15900, estado: 'nueva' as const },
  { nombre: 'Pollo grillado', detalle: 'Sin salsa', cantidad: 1, precio: 11900, estado: 'nueva' as const },
];

const pedidoMeson = [
  { nombre: 'Combo hamburguesa', detalle: 'Sin pepinillos · Bebida 500 ml', cantidad: 2, precio: 8900 },
  { nombre: 'Helado de mora', cantidad: 2, precio: 2500 },
];

/* Voucher de ejemplo del terminal externo (Pago offline). Datos inventados. */
const voucherEjemplo = {
  titulo: 'Comprobante de venta',
  comercio: 'Retail',
  terminal: '4471-02',
  fecha: '21/12/26 11:46',
  tarjeta: 'Débito ****4821',
  autorizacion: '58A2C1',
};

/* Plano del restaurante (área de 836×528 px): 10 mesas, dos árboles y la barra con 6 asientos. */
type EstadoMesa = Pick<Mesa, 'estado' | 'servidaHace' | 'detalle' | 'seleccionada'>;
const mesasRestaurante: Omit<Mesa, keyof EstadoMesa>[] = [
  { numero: 1, x: 176, y: 120, forma: 'redonda', puestos: 4 },
  { numero: 2, x: 86, y: 262, forma: 'redonda', puestos: 4 },
  { numero: 3, x: 190, y: 330, forma: 'cuadrada', puestos: 4 },
  { numero: 4, x: 350, y: 190, forma: 'cuadrada', puestos: 4 },
  { numero: 5, x: 476, y: 190, forma: 'redonda', puestos: 4 },
  { numero: 6, x: 602, y: 190, forma: 'cuadrada', puestos: 4 },
  { numero: 7, x: 736, y: 190, forma: 'redonda', puestos: 2 },
  { numero: 8, x: 372, y: 380, forma: 'larga', puestos: 6 },
  { numero: 9, x: 552, y: 380, forma: 'cuadrada', puestos: 4 },
  { numero: 10, x: 728, y: 380, forma: 'larga', puestos: 6 },
];
/** Arma el plano con el estado de cada mesa (por número). Las que no se nombran quedan libres. */
const planoRestaurante = (estados: Record<number, EstadoMesa>): PlanoSalon => ({
  tipo: 'plano',
  local: 'Restaurante',
  operador: 'Diego Muñoz',
  zonas: [
    { nombre: 'Terraza', tipo: 'terraza', x: 6, y: 6, w: 256, h: 516 },
    { nombre: 'Salón', tipo: 'salon', x: 274, y: 6, w: 556, h: 516 },
  ],
  arboles: [ { x: 62, y: 84, r: 32 }, { x: 196, y: 448, r: 34 } ],
  plantas: [ { x: 300, y: 500 }, { x: 812, y: 280 } ],
  barra: { x: 540, y: 30, w: 270, h: 40, pisos: 6 },
  entrada: { x: 552, y: 520 },
  mesas: mesasRestaurante.map((m) => ({ ...m, ...(estados[m.numero] ?? { estado: 'libre' }) })),
});

/* Plano que se ve en Rubros: mesas en distintos estados y relojes de servido. */
const planoRubro = planoRestaurante({
  2: { estado: 'servida', servidaHace: 760 },
  3: { estado: 'ocupada', detalle: 'Ronda 1 en cocina' },
  5: { estado: 'servida', servidaHace: 185 },
  6: { estado: 'precuenta' },
  7: { estado: 'servida', servidaHace: 370 },
  8: { estado: 'servida', servidaHace: 1102 },
  9: { estado: 'ocupada', detalle: 'Ronda 1 en cocina' },
  10: { estado: 'ocupada', detalle: '4 personas · Ronda 2 en cocina', seleccionada: true },
});

/* Plano del recorrido: el garzón abre la mesa 7. */
const salonDelDia: Record<number, EstadoMesa> = {
  1: { estado: 'servida', servidaHace: 540 },
  3: { estado: 'ocupada', detalle: 'Ronda 1 en cocina' },
  5: { estado: 'servida', servidaHace: 210 },
  4: { estado: 'ocupada' },
  6: { estado: 'ocupada' },
  8: { estado: 'servida', servidaHace: 905 },
  9: { estado: 'precuenta' },
  10: { estado: 'ocupada', detalle: 'Ronda 1 en cocina' },
};
const planoAbrirMesa = planoRestaurante({ ...salonDelDia, 7: { estado: 'libre', detalle: 'Libre · 2 puestos', seleccionada: true } });
const planoMesaAbierta = planoRestaurante({ ...salonDelDia, 7: { estado: 'ocupada', detalle: '2 personas · Ronda 2 en cocina', seleccionada: true } });

/* Comandas impresas de la parrilla. */
const comandasParrilla: ComandaPapel[] = [
  { numero: '0181', local: 'Restaurante · Parrilla', mesa: 'Mesa 7', ronda: 'Ronda 1', garzon: 'Diego', hora: '13:31',
    items: [ { cantidad: 2, nombre: 'Menú infantil', notas: ['Sin cebolla'] } ] },
  { numero: '0182', local: 'Restaurante · Parrilla', mesa: 'Mesa 3', ronda: 'Ronda 1', garzon: 'Diego', hora: '13:39',
    items: [ { cantidad: 2, nombre: 'Pollo grillado' }, { cantidad: 1, nombre: 'Ensalada de la casa', notas: ['Aliño aparte'] } ] },
  { numero: '0183', local: 'Restaurante · Parrilla', mesa: 'Mesa 10', ronda: 'Ronda 2', garzon: 'Diego', hora: '13:41',
    items: [ { cantidad: 1, nombre: 'Lomo vetado', notas: ['A punto', 'Papas rústicas'] }, { cantidad: 1, nombre: 'Pollo grillado', notas: ['Sin salsa'] } ] },
];
const comandaMesa9: ComandaPapel = {
  numero: '0184', local: 'Restaurante · Parrilla', mesa: 'Mesa 9', ronda: 'Ronda 1', garzon: 'Camila', hora: '13:44',
  items: [ { cantidad: 2, nombre: 'Lomo vetado', notas: ['1 a punto', '1 tres cuartos'] }, { cantidad: 1, nombre: 'Menú infantil' } ],
};

/* ------------------------------------------------------------- Cliente */

export const cliente: Cliente = {
  producto: 'tamboPOS',
  dominio: 'tambopos.app',
  empresa: 'Bioparque Buinzoo',
  logo: { src: '/tema/buinzoo/logo.png', ancho: 437, alto: 102 },
  moneda: { locale: 'es-CL', codigo: 'CLP', decimales: 0 },
  impuesto: { nombre: 'IVA', tasa: 0.19, incluidoEnPrecio: true },
  colorNavegador: '#003c33',

  portada: {
    tituloPagina: 'tamboPOS · Punto de venta que sigue vendiendo sin internet',
    descripcionPagina:
      'Caja, bodega, cocina y cierre en un solo sistema. tamboPOS sigue vendiendo sin internet y lo envía todo una sola vez al volver la conexión.',
    navegacion: [
      { texto: 'Un día', ancla: 'dia' },
      { texto: 'Lo que hace', ancla: 'inventario' },
      { texto: 'Rubros', ancla: 'rubros' },
      { texto: 'Preguntas', ancla: 'preguntas' },
    ],
    intro: {
      antetitulo: 'Punto de venta con boleta electrónica',
      titulo: 'Un día de todo el negocio.',
      bajada: 'Lo que pasa en las tiendas, en los mesones, en la cocina y en la bodega, desde que abre la caja hasta el cierre.',
      enlace: 'Iniciar sesión',
      pantalla: {
        ...cajaTienda,
        lineas: [peluche, polera, botella],
        // La caja pierde la conexión, pasa horas sin ella y vuelve; los folios bajan y se reponen.
        ciclo: {
          conexion: [
            { texto: 'Sin conexión', tono: 'aviso' },
            { texto: 'Sin conexión hace 3 horas', tono: 'error', alerta: true },
            { texto: 'En línea', tono: 'ok' },
          ],
          folios: [
            { texto: 'Quedan 40 folios', tono: 'aviso' },
            { texto: 'Quedan 5 folios', tono: 'error', alerta: true },
            { texto: '412 folios', tono: 'ok' },
          ],
        },
      },
    },

    dia: [
      {
        hora: '08:00', horaFin: '08:01', lugar: 'Retail',
        titulo: 'El cajero entra y declara con cuánto efectivo abre.',
        texto: 'Inicia sesión con su cuenta, cuenta el efectivo del cajón y abre la caja. Desde ese momento el turno queda a su nombre.',
        pasos: [
          { tipo: 'ingreso', local: 'Retail', caja: 'Caja 1', correo: correoCajera, clave: 0 },
          { tipo: 'ingreso', local: 'Retail', caja: 'Caja 1', correo: correoCajera, clave: 10, entrando: true },
          { ...cajaTienda, modal: apertura(conteoParcial, 'contando') },
          { ...cajaTienda, modal: apertura(conteoCompleto, 'lista') },
        ],
      },
      {
        hora: '08:01', horaFin: '08:02', lugar: 'Retail',
        titulo: 'La caja abre y vende en el primer minuto.',
        texto: 'El cajero ve su local, su turno y los folios disponibles. Escanea, suma y el total queda siempre a la vista.',
        pasos: [
          { ...cajaTienda, guia: 'buscador', aviso: { tipo: 'ok', texto: 'Caja 1 abierta · Efectivo declarado $20.000' } },
          { ...cajaTienda, lineas: [peluche] },
          { ...cajaTienda, lineas: [peluche, botella] },
          { ...cajaTienda, lineas: [peluche, botella], guia: 'cobrar' },
        ],
      },
      {
        hora: '08:02', horaFin: '08:03', lugar: 'Retail',
        titulo: 'Cobra, entrega el vuelto y sigue con el siguiente cliente.',
        texto: 'El pago, la boleta y la impresión tienen su propio estado. Si la impresora falla, se reimprime la misma venta.',
        pasos: [
          { ...cajaTienda, lineas: [peluche, botella], modal: { tipo: 'cobro', medio: 'Efectivo', recibido: 20000, estado: 'ingresando' } },
          { ...cajaTienda, lineas: [peluche, botella], modal: { tipo: 'cobro', medio: 'Efectivo', recibido: 30000, estado: 'listo' } },
          { ...cajaTienda, lineas: [peluche, botella],
            modal: { tipo: 'resultado', titulo: 'Venta registrada', boleta: 'Boleta 000124', pedido: '1032', pagadoCon: 'Efectivo', vuelto: 8020,
              impresiones: [ { nombre: 'Impresión de boleta', hechas: 1, total: 1 } ] } },
        ],
      },
      {
        hora: '11:42', horaFin: '11:50', lugar: 'Retail',
        titulo: 'Se corta internet y la fila sigue avanzando.',
        texto: 'La caja guarda cada venta en el equipo. Emite boletas y cobra con Pago offline: el cajero anota el número de operación del voucher.',
        pasos: [
          { ...cajaTienda, conexion: 'sin-conexion', pendientes: 2, lineas: [gorro], aviso: { tipo: 'aviso', texto: 'Sin conexión · 2 ventas guardadas en el equipo · 410 folios' } },
          { ...cajaTienda, conexion: 'sin-conexion', pendientes: 2, lineas: [gorro], aviso: { tipo: 'aviso', texto: 'Sin conexión · 2 ventas guardadas en el equipo · 410 folios' },
            modal: { tipo: 'cobro', medio: 'Pago offline', comprobante: '000123', estado: 'listo', voucher: voucherEjemplo } },
          { ...cajaTienda, conexion: 'sin-conexion', pendientes: 3, lineas: [gorro], aviso: { tipo: 'aviso', texto: 'Sin conexión · 3 ventas guardadas en el equipo · 409 folios' },
            modal: { tipo: 'resultado', titulo: 'Venta registrada', boleta: 'Boleta 000127', pedido: '1051', pagadoCon: 'Pago offline · N° operación 000123',
              impresiones: [ { nombre: 'Impresión de boleta', hechas: 1, total: 1 } ], nota: 'Guardada en la caja. Se enviará al volver la conexión.' } },
        ],
      },
      {
        hora: '12:25', horaFin: '12:26', lugar: 'Retail',
        titulo: 'Vuelve la conexión y todo se envía una sola vez.',
        texto: 'Cada envío confirmado baja el contador. Repetir un envío no duplica ventas, cobros ni movimientos de bodega.',
        pasos: [
          { ...cajaTienda, conexion: 'sincronizando', pendientes: 3, modal: { tipo: 'sincronizar', pendientes: 3, total: 3 } },
          { ...cajaTienda, conexion: 'sincronizando', pendientes: 2, modal: { tipo: 'sincronizar', pendientes: 2, total: 3 } },
          { ...cajaTienda, conexion: 'sincronizando', pendientes: 1, modal: { tipo: 'sincronizar', pendientes: 1, total: 3 } },
          { ...cajaTienda, pendientes: 0, aviso: { tipo: 'ok', texto: 'En línea · Sin ventas pendientes' }, modal: { tipo: 'sincronizar', pendientes: 0, total: 3 } },
        ],
      },
      {
        hora: '13:05', horaFin: '13:08', lugar: 'AABB · Fast Food',
        titulo: 'En el mesón, el pago confirmado envía el pedido a cocina.',
        texto: 'El cliente paga en la máquina Getnet y recibe su número. Cocina y armado reciben cada uno su comanda.',
        pasos: [
          { ...cajaMeson, lineas: pedidoMeson },
          { ...cajaMeson, lineas: pedidoMeson, modal: { tipo: 'cobro', medio: 'Getnet', estado: 'esperando' } },
          { ...cajaMeson, lineas: pedidoMeson, modal: { tipo: 'cobro', medio: 'Getnet', estado: 'aprobado' } },
          { ...cajaMeson, lineas: pedidoMeson,
            modal: { tipo: 'resultado', titulo: 'Venta registrada', boleta: 'Boleta 000318', pedido: '47', pagadoCon: 'Getnet · Tarjeta de débito',
              impresiones: [ { nombre: 'Impresión de boleta', hechas: 1, total: 1 }, { nombre: 'Impresión de comandas', hechas: 2, total: 2 } ],
              nota: 'Llamar al pedido 47 en el mesón.' } },
        ],
      },
      {
        hora: '13:40', horaFin: '13:52', lugar: 'Restaurante',
        titulo: 'El garzón abre la mesa y envía las rondas a cocina.',
        texto: 'Abre la mesa desde el plano, envía la primera ronda y después la segunda. Solo viaja lo nuevo y las rondas enviadas siguen en la cuenta.',
        pasos: [
          planoAbrirMesa,
          { ...cajaSalon, ticket: 'Mesa 7 · Ronda 1', lineas: rondaUno.map((l) => ({ ...l, estado: 'nueva' as const })) },
          { ...cajaSalon, ticket: 'Mesa 7 · Ronda 1', lineas: rondaUno, aviso: { tipo: 'ok', texto: 'Ronda 1 enviada · Comandas a cocina y barra' } },
          { ...cajaSalon, ticket: 'Mesa 7 · Ronda 2', lineas: [...rondaUno, ...rondaDos] },
          { ...cajaSalon, ticket: 'Mesa 7 · Ronda 2', lineas: [...rondaUno, ...rondaDos.map((l) => ({ ...l, estado: 'enviada' as const }))],
            modal: { tipo: 'kds', estacion: 'Parrilla', pedidos: [
              { titulo: 'Mesa 7 · Ronda 2', detalle: ['1 Lomo vetado · A punto', '1 Pollo grillado · Sin salsa'], estado: 'Confirmado', minutos: 0 },
              { titulo: 'Mesa 10 · Ronda 1', detalle: ['2 Menú infantil'], estado: 'En preparación', minutos: 6 } ] } },
          planoMesaAbierta,
        ],
      },
      {
        hora: '16:10', horaFin: '16:12', lugar: 'Retail',
        titulo: 'El beneficio se reserva antes de cobrar.',
        texto: 'La caja aplica el descuento del colaborador y cobra solo el neto. Un pago dudoso se recupera sin descontar dos veces.',
        pasos: [
          { ...cajaTienda, operador: 'Tomás Vera', lineas: [polera, peluche] },
          { ...cajaTienda, operador: 'Tomás Vera', lineas: [polera, peluche], ticketDetalle: 'Colaborador identificado',
            colaborador: { nombre: colaborador, nota: 'Beneficio disponible · 20 % de descuento' } },
          { ...cajaTienda, operador: 'Tomás Vera', lineas: [polera, peluche], ticketDetalle: 'Colaborador identificado',
            colaborador: { nombre: colaborador, nota: 'Beneficio reservado · Quedan 3 usos este mes' },
            descuento: { nombre: 'Descuento colaborador 20 %', monto: 5596 } },
        ],
      },
      {
        hora: '18:30', horaFin: '18:36', lugar: 'Retail',
        titulo: 'Cierre ciego: el cajero cuenta y Finanzas ve la diferencia.',
        texto: 'El cajero declara lo que contó sin ver lo esperado. Los comprobantes externos se informan aparte y no suman efectivo.',
        pasos: [
          { ...cajaTienda, modal: { tipo: 'cierre', contado: 27500, externos: [{ medio: 'Pago offline · 000123', monto: 7000 }], enviado: false } },
          { ...cajaTienda, modal: { tipo: 'cierre', contado: 27500, externos: [{ medio: 'Pago offline · 000123', monto: 7000 }], enviado: true } },
        ],
      },
    ],

    puente:
      'Eso fue un día en la caja. tamboPOS también lleva la bodega, el efectivo, los permisos de cada persona y los números de cada local.',

    inventario: {
      antetitulo: 'Inventario',
      titulo: 'Sabes dónde está cada artículo, hasta el que va en camino.',
      texto: 'Cada recepción, venta, traspaso y merma queda escrita con su motivo.',
      articulo: 'Peluche jaguar · Retail',
      cantidad: 47,
      pregunta: '¿Por qué hay 47?',
      movimientos: [
        { motivo: 'Traspaso desde Bodega central', cantidad: 60 },
        { motivo: 'Ventas del día', cantidad: -11 },
        { motivo: 'Merma · llegó dañado', cantidad: -2 },
      ],
    },

    dinero: {
      antetitulo: 'Dinero',
      titulo: 'Sabes dónde está cada peso, de cada caja al cierre.',
      texto: 'El cierre es ciego, los comprobantes externos van aparte y solo Finanzas ve las diferencias.',
      pasos: [
        { titulo: 'Cierre ciego', texto: 'El cajero declara el efectivo que contó sin ver el monto esperado.' },
        { titulo: 'Comprobantes externos', texto: 'Los pagos con terminal externo durante un corte se informan con su número y no suman efectivo.' },
        { titulo: 'Revisión de Finanzas', texto: 'Finanzas compara lo esperado con lo declarado y ve el faltante o sobrante de cada turno.' },
      ],
      ejemplo: { fondo: 20000, ventasEfectivo: 8000, externos: 7000, declarado: 27500 },
    },

    tablero: {
      antetitulo: 'Administración',
      titulo: 'Cada local, cada caja y cada turno, en un tablero.',
      texto: 'Menús, precios, usuarios y alertas por local. Los números de esta página son de ejemplo.',
      tarjetas: [
        { titulo: 'Ventas de hoy', detalle: 'Todos los locales', valor: '$4.812.600', nota: '+6,1 % contra el sábado pasado', serie: [3, 5, 4, 6, 8, 7, 9, 12, 10, 13, 15, 14] },
        { titulo: 'Folios disponibles', detalle: 'Boletas por caja', valor: '412', nota: '2 cajas bajo el mínimo' },
        { titulo: 'Pendientes de envío', detalle: 'Cajas sin conexión', valor: '0', nota: 'Todas las cajas al día' },
        { titulo: 'Ticket promedio', detalle: 'Retail · AABB · Restaurante', valor: '$9.870', nota: 'Últimos 30 días', serie: [8, 9, 8, 10, 9, 11, 10, 12, 11, 12, 13, 12] },
      ],
    },

    loQueHace: {
      antetitulo: 'Lo que hace',
      titulo: 'Lo que tamboPOS hace por ti.',
      bajada: 'Lo que trabaja mientras atiendes a los visitantes.',
      grupos: [
        { titulo: 'Caja', items: [
          { titulo: 'Venta sin internet', texto: 'Boletas y Pago offline con el comprobante del terminal externo. Al volver la conexión se envía una sola vez.' },
          { titulo: 'Pagos con Getnet', texto: 'App to App en la máquina y C2C desde la caja, con estados separados de pago, boleta e impresión.' },
          { titulo: 'Devoluciones con permiso', texto: 'El ajuste queda unido a la venta original y al movimiento de inventario.' },
        ] },
        { titulo: 'Bodega', items: [
          { titulo: 'Traspasos en tránsito', texto: 'Lo despachado queda en camino hasta que el local de destino lo cuenta.' },
          { titulo: 'Recetas y producción', texto: 'La venta de un plato rebaja sus ingredientes y deja ver el margen.' },
        ] },
        { titulo: 'Cocina', items: [
          { titulo: 'Comandas por estación', texto: 'Cada estación recibe solo lo suyo, impreso y en la pantalla de cocina.' },
          { titulo: 'Rondas sin repetir', texto: 'El garzón envía lo nuevo y las rondas anteriores siguen en la cuenta.' },
          { titulo: 'Estado de cada pedido', texto: 'Confirmado, En preparación y Preparado, en la pantalla de cocina.' },
        ] },
        { titulo: 'Control', items: [
          { titulo: 'Accesos por módulo y local', texto: 'Cada persona ve solo los módulos, locales y estaciones que tiene asignados.' },
          { titulo: 'Cierre ciego', texto: 'El cajero declara sin ver lo esperado. Las diferencias las ve Finanzas.' },
          { titulo: 'Ventas hacia la ETL', texto: 'Las ventas llegan a la ETL y a Softland sin duplicar documentos.' },
        ] },
      ],
    },

    rubros: {
      titulo: 'Mira cómo se ve tamboPOS en cada local.',
      lista: [
        { nombre: 'Retail', titulo: 'Tiendas del parque', puntos: ['Escanea el código y cobra.', 'Devoluciones con autorización.', 'Sigue vendiendo sin internet.'],
          pantalla: { ...cajaTienda, lineas: [peluche, polera, botella] } },
        { nombre: 'AABB · Fast Food', titulo: 'Mesones de comida', puntos: ['Combos con opciones y extras.', 'Número de pedido al confirmar el pago.', 'Comandas para cocina y armado.'],
          pantalla: { ...cajaMeson, lineas: [ { nombre: 'Combo hamburguesa', detalle: 'Sin pepinillos · Bebida 500 ml', cantidad: 1, precio: 8900 }, { nombre: 'Papas fritas', detalle: 'Agrandadas', cantidad: 1, precio: 3500 }, { nombre: 'Helado de mora', cantidad: 2, precio: 2500 } ] } },
        { nombre: 'Restaurante', titulo: 'Salón y terraza', puntos: ['Plano del salón y la terraza.', 'Tiempo desde que se sirvió cada mesa.', 'Precuenta y propina aparte.'],
          pantalla: planoRubro },
        { nombre: 'Cocina', titulo: 'Cocina', puntos: ['En pantalla o con comandas impresas.', 'Cada estación recibe solo lo suyo.', 'Respaldo en papel si se corta la red.'],
          vistas: [
            { nombre: 'Comandas impresas', pantalla: { tipo: 'comandas', estacion: 'Parrilla', comandas: comandasParrilla, imprimiendo: comandaMesa9 } },
            { nombre: 'Pantalla de cocina', pantalla: { tipo: 'kds', modal: { tipo: 'kds', estacion: 'Parrilla', pedidos: [
              { titulo: 'Mesa 10 · Ronda 2', detalle: ['1 Lomo vetado · A punto', '1 Pollo grillado · Sin salsa'], estado: 'En preparación', minutos: 4 },
              { titulo: 'Mesa 7 · Ronda 1', detalle: ['2 Menú infantil'], estado: 'Preparado', minutos: 11 },
              { titulo: 'Mesa 3 · Ronda 1', detalle: ['2 Pollo grillado', '1 Ensalada de la casa'], estado: 'Confirmado', minutos: 1 } ] } } },
          ] },
        { nombre: 'Administración', titulo: 'Administración', puntos: ['Menús, precios y productos por local.', 'Usuarios, cajas e impresoras.', 'Alertas de folios y pendientes.'],
          pantalla: { tipo: 'admin', filas: [
            { producto: 'Peluche jaguar', local: 'Retail', precio: 12990, stock: 47, estado: 'Activo' },
            { producto: 'Polera del parque', local: 'Retail', precio: 14990, stock: 24, estado: 'Activo' },
            { producto: 'Gorro safari', local: 'Retail', precio: 9990, stock: 3, estado: 'Stock bajo' },
            { producto: 'Botella reutilizable', local: 'Retail', precio: 8990, stock: 12, estado: 'Activo' },
            { producto: 'Libro para colorear', local: 'Retail', precio: 5990, stock: 30, estado: 'Precio programado' },
            { producto: 'Llavero de tigre', local: 'Retail', precio: 3490, stock: 41, estado: 'Activo' },
          ] } },
      ],
    },

    preguntas: {
      titulo: 'Lo que nos preguntan antes de empezar.',
      lista: [
        { pregunta: '¿Necesito internet para vender?', respuesta: 'Para vender no. Durante un corte la caja emite boletas y registra los pagos con Pago offline y el número de comprobante del terminal externo. Todo se envía al volver la conexión.' },
        { pregunta: '¿Qué pasa si la caja se queda sin folios?', respuesta: 'La caja muestra sus folios disponibles. Si llegan a cero, bloquea la venta siguiente antes de cobrar.' },
        { pregunta: '¿Se pueden duplicar ventas al reconectar?', respuesta: 'No. Cada venta tiene una clave propia: repetir el envío no crea otra venta, otro cobro ni otro movimiento de bodega.' },
        { pregunta: '¿Cómo se emite la boleta?', respuesta: 'Cada caja tiene su propia instalación de DTE Monitor. Las ventas cobradas en la máquina Getnet imprimen la boleta en esa misma máquina.' },
        { pregunta: '¿Quién ve las diferencias del cierre?', respuesta: 'El cajero declara lo que contó sin ver lo esperado. La diferencia la revisa Finanzas.' },
        { pregunta: '¿Cocina necesita papel?', respuesta: 'Cocina trabaja en su pantalla. Si se corta la red del local, sigue con las comandas impresas y se concilia al volver.' },
        { pregunta: '¿Cómo entro a mi módulo?', respuesta: 'Con Iniciar sesión. Si tienes un solo acceso, entras directo. Si tienes varios, eliges dónde quieres entrar.' },
        { pregunta: '¿Cómo accedo al sistema?', respuesta: 'Comunícate con el líder de tu área para que realice una solicitud interna al departamento de TI de la compañía.' },
      ],
    },

    cierre: {
      titulo: 'Entra a tu caja.',
      tarjetas: [
        { antetitulo: 'Con tu cuenta', titulo: 'Inicia sesión en tamboPOS.', texto: 'Entras directo a tu módulo o eliges dónde trabajar hoy.', boton: 'Iniciar sesión', destino: 'ingresar' },
        { antetitulo: '¿Sin acceso?', titulo: 'Habla con el líder de tu área.', texto: 'Tu líder hace la solicitud interna a TI con el módulo, el local y, en cocina, la estación.', boton: 'Ver preguntas', destino: 'preguntas' },
      ],
    },

    pie: {
      enlaces: [
        { texto: 'Un día', ancla: 'dia' },
        { texto: 'Lo que hace', ancla: 'inventario' },
        { texto: 'Rubros', ancla: 'rubros' },
        { texto: 'Preguntas', ancla: 'preguntas' },
      ],
    },
  },

  acceso: {
    titulo: 'Inicia sesión en tamboPOS',
    bajada: 'Con tu correo y tu contraseña.',
    errorUsuario: 'Este usuario no existe en el sistema.',
    ayuda: '¿No tienes acceso? Habla con el líder de tu área.',
  },
};
