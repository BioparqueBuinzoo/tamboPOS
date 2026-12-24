/**
 * Empresa: Bioparque Buinzoo
 * ==========================
 * Identidad, textos de la portada y datos de demostración.
 * Los locales inventados, precios y números son FICTICIOS. Los nombres de personas también,
 * salvo el colaborador del ejemplo de beneficio, que Buinzoo pidió mostrar.
 * Para otra empresa: copiar esta carpeta y reemplazar este archivo (ver docs/Tema-y-marca.md).
 */
import type {
  ComandaPapel, Cliente, Fotograma, Gestion, Maquina, MaquinaGetnet, Mesa, Modal, PlanoSalon, Producto, SolicitudTraspaso, Telefono, VistaFinanzas, VistaSolicitud,
} from '../tipos';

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
/* Mesa 9: una comanda por estación (Pastas, Parrilla y Postres) y la de armado, que junta todo. */
const comandaMesa9 = { mesa: 'Mesa 9', ronda: 'Ronda 1', garzon: 'Camila', hora: '13:44' };
const itemsPastas = [ { cantidad: 1, nombre: 'Fettuccine Alfredo', notas: ['Sin champiñones'] } ];
const itemsParrilla = [ { cantidad: 2, nombre: 'Lomo vetado', notas: ['1 a punto', '1 tres cuartos'] } ];
const itemsPostres = [ { cantidad: 2, nombre: 'Leche asada' }, { cantidad: 1, nombre: 'Helado de mora' } ];
const comandasEstaciones: ComandaPapel[] = [
  { ...comandaMesa9, numero: '0184', local: 'Restaurante · Pastas', estacion: 'Pastas', items: itemsPastas },
  { ...comandaMesa9, numero: '0185', local: 'Restaurante · Parrilla', estacion: 'Parrilla', items: itemsParrilla },
  { ...comandaMesa9, numero: '0186', local: 'Restaurante · Postres', estacion: 'Postres', items: itemsPostres },
];
const comandaArmado: ComandaPapel = {
  ...comandaMesa9, numero: '0187', local: 'Restaurante · Armado', estacion: 'Armado',
  items: [...itemsPastas, ...itemsParrilla, ...itemsPostres],
};

/* -------------------------------------------- Bodega, administración y Finanzas */

const menuBodega: Gestion['menu'] = [
  { grupo: 'Resumen', items: [ { texto: 'Tablero', ico: 'grafico' } ] },
  { grupo: 'Inventario', items: [
    { texto: 'Productos', ico: 'caja2' }, { texto: 'Movimientos', ico: 'camion' },
    { texto: 'Kardex', ico: 'lista' }, { texto: 'Reposición', ico: 'alerta' } ] },
];
const menuAdmin: Gestion['menu'] = [
  { grupo: 'Resumen', items: [ { texto: 'Tablero', ico: 'grafico' } ] },
  { grupo: 'Inventario', items: [ { texto: 'Productos', ico: 'caja2' }, { texto: 'Reposición', ico: 'alerta' } ] },
  { grupo: 'Administración', items: [
    { texto: 'Puesta en marcha', ico: 'caja' }, { texto: 'Usuarios y accesos', ico: 'lista' },
    { texto: 'Alertas de folios', ico: 'alerta' } ] },
];
const menuFinanzas: Gestion['menu'] = [
  { grupo: 'Resumen', items: [ { texto: 'Tablero', ico: 'grafico' } ] },
  { grupo: 'Dinero', items: [
    { texto: 'Turnos por revisar', ico: 'billete' }, { texto: 'Cuadre', ico: 'lista' }, { texto: 'Caja fuerte', ico: 'caja2' } ] },
  { grupo: 'Reportes', items: [ { texto: 'Ventas', ico: 'grafico' } ] },
];

/* Movimientos de la Bodega central y traspaso del día (Bodega central → Retail). */
const bodegaCentral: Gestion = {
  tipo: 'gestion', area: 'Bodega central', menu: menuBodega, activo: 'Movimientos',
  titulo: 'Movimientos', subtitulo: 'Bodega central · Entradas, traslados y mermas',
  operador: { nombre: 'Ana Morales', rol: 'Bodega' },
  vista: {
    tipo: 'movimientos',
    transito: [ { ruta: 'Bodega central → AABB · Fast Food', detalle: '3 productos · 40 piezas · despachó Ana · salió ayer 15:02', accion: 'Ver detalle' } ],
    recientes: [
      { tipo: 'Entrada de mercancía', ruta: 'Proveedor → Bodega central', cantidad: 108, quien: 'Ana Morales', hora: 'Ayer 17:20' },
      { tipo: 'Traslado', ruta: 'Bodega central → AABB', cantidad: -40, quien: 'Ana Morales', hora: 'Ayer 15:02' },
      { tipo: 'Merma · se rompió', ruta: 'Bodega central', cantidad: -2, quien: 'Ana Morales', hora: 'Ayer 11:10' },
    ],
  },
};
/* En Retail: el traspaso llega y se cuenta. */
const bodegaRetail: Gestion = {
  ...bodegaCentral, area: 'Retail', subtitulo: 'Retail · Lo que llega y lo que sale',
  operador: { nombre: 'Camila Rojas', rol: 'Retail' },
  vista: {
    tipo: 'movimientos',
    transito: [ { ruta: 'Traslado Bodega central → Retail', detalle: '2 productos · 36 piezas · despachó Ana · salió hoy 09:34', accion: 'Contar lo recibido' } ],
    recientes: [
      { tipo: 'Ventas del día', ruta: 'Retail', cantidad: -2, quien: 'Caja 1', hora: 'Hoy 08:02' },
      { tipo: 'Merma · llegó dañado', ruta: 'Retail', cantidad: -2, quien: 'Camila Rojas', hora: 'Ayer 18:40' },
      { tipo: 'Traslado', ruta: 'Bodega central → Retail', cantidad: 60, quien: 'Camila Rojas', hora: '12 dic 10:05' },
    ],
  },
};

/* Devolución de una venta de ayer, pagada con tarjeta: el reembolso es un reverso. */
const devolucion = (estado: 'eligiendo' | 'autorizando' | 'nota'): Modal => ({
  tipo: 'devolucion', estado,
  boleta: 'Boleta 000119 · Caja 1',
  detalle: '20/12/26 · 17:41 · $12.990 · Débito · Cobrada en Retail',
  vuelve: [ { nombre: 'Peluche jaguar', precio: 12990, cantidad: 1, maximo: 1 } ],
  reembolso: 'Reverso en tarjeta',
  motivo: 'Regalo repetido',
  supervisor: estado === 'eligiendo' ? undefined : 'paula.soto',
  nota: estado === 'nota'
    ? { folio: 'Nota de crédito 000041', fecha: '21/12/26 12:43', atendio: 'Camila Rojas', autorizo: 'Paula Soto · Supervisora', bodega: 'Retail' }
    : undefined,
});

/* Retiro de efectivo a la caja fuerte (no muestra saldo de la caja). */
const retiro = (paso: 'pendiente' | 'pidiendo' | 'autorizado'): Modal => ({
  tipo: 'efectivo', sentido: 'Retiro', monto: 40000,
  motivos: ['Retiro a caja fuerte'], motivo: 'Retiro a caja fuerte',
  ruta: 'Caja 1 → Caja fuerte de Retail', responsable: 'Camila Rojas', registrado: paso === 'autorizado',
  autorizacion: { supervisor: 'paula.soto', cajero: 'camila.rojas', estado: paso },
  registro: paso === 'autorizado' ? [ { hora: '17:31', motivo: 'Retiro a caja fuerte', monto: -40000 } ] : [],
});

/* Revisión de Finanzas del turno de Caja 1. Una venta con débito quedó como efectivo. */
const ventasTurno: VistaFinanzas['ventas'] = [
  { hora: '18:12', numero: '#1094', medio: 'Efectivo', monto: 9990 },
  { hora: '17:05', numero: '#1088', medio: 'Tarjeta', monto: 25980 },
  { hora: '16:12', numero: '#1074', medio: 'Tarjeta', monto: 22384 },
  { hora: '14:47', numero: '#1063', medio: 'Efectivo', monto: 3490 },
  { hora: '11:46', numero: '#1051', medio: 'Pago offline', monto: 9990 },
  { hora: '08:02', numero: '#1032', medio: 'Efectivo', monto: 21980 },
];
const finanzas = (estado: VistaFinanzas['estado']): Gestion => {
  // La fila se marca al elegir el nuevo medio; los totales cambian solo cuando el Supervisor autoriza.
  const marcada = estado !== 'revisando';
  const corregida = estado === 'autorizada';
  return {
    tipo: 'gestion', area: 'Finanzas', menu: menuFinanzas, activo: 'Turnos por revisar',
    titulo: 'Revisión del turno', subtitulo: 'Retail · Caja 1 · Camila Rojas · 08:00 a 18:36',
    operador: { nombre: 'Rosa Fuentes', rol: 'Finanzas' },
    acciones: ['Resumen impreso'],
    vista: {
      tipo: 'finanzas', estado,
      turno: 'Retail · Caja 1 · Turno mañana y tarde',
      fondo: 20000,
      ventasEfectivo: corregida ? { monto: 68950, ventas: 6 } : { monto: 72440, ventas: 7 },
      salidas: [ { motivo: 'Retiro a caja fuerte', monto: 40000 } ],
      contado: 48450,
      medios: [
        corregida ? { medio: 'Efectivo', monto: 68950, ventas: 6 } : { medio: 'Efectivo', monto: 72440, ventas: 7 },
        corregida ? { medio: 'Tarjeta', monto: 99840, ventas: 10 } : { medio: 'Tarjeta', monto: 96350, ventas: 9 },
        { medio: 'Transferencia', monto: 0, ventas: 0 },
      ],
      externos: [ { medio: 'Pago offline · 000123', monto: 9990 } ],
      ventas: ventasTurno.map((v) => (marcada && v.numero === '#1063' ? { ...v, medio: 'Tarjeta', antes: 'Efectivo' } : v)),
    },
  };
};

/* Administración: tablero del día, productos y puesta en marcha. */
const filasProductos: Extract<Gestion['vista'], { tipo: 'productos' }>['filas'] = [
  { producto: 'Peluche jaguar', local: 'Retail', precio: 12990, stock: 47, estado: 'Activo' },
  { producto: 'Polera del parque', local: 'Retail', precio: 14990, stock: 24, estado: 'Activo' },
  { producto: 'Gorro safari', local: 'Retail', precio: 9990, stock: 3, estado: 'Stock bajo' },
  { producto: 'Botella reutilizable', local: 'Retail', precio: 8990, stock: 12, estado: 'Activo' },
  { producto: 'Libro para colorear', local: 'Retail', precio: 5990, stock: 30, estado: 'Precio programado' },
  { producto: 'Llavero de tigre', local: 'Retail', precio: 3490, stock: 41, estado: 'Activo' },
];
const administracion: Omit<Gestion, 'vista' | 'activo' | 'titulo' | 'subtitulo'> = {
  tipo: 'gestion', area: 'Administración', menu: menuAdmin, operador: { nombre: 'Paula Soto', rol: 'Supervisora' },
};
const tableroDia: Gestion = {
  ...administracion, activo: 'Tablero', titulo: 'Tablero', subtitulo: 'Lunes 21 de diciembre · Todos los locales',
  acciones: ['Acomodar', '+ Agregar gráfica'],
  vista: {
    tipo: 'tablero', fecha: 'Lunes 21 de diciembre', categoria: 'Todas',
    actualizado: 'Últimos datos recibidos a las 21:05 · Todas las cajas al día',
    categorias: [
      { nombre: 'Todas', cantidad: 12 }, { nombre: 'Ventas', cantidad: 8 }, { nombre: 'Inventario', cantidad: 6 },
      { nombre: 'Dinero', cantidad: 7 }, { nombre: 'Operación', cantidad: 5 }, { nombre: 'Clientes', cantidad: 4 },
    ],
    tarjetas: [
      { titulo: 'Venta de hoy', texto: 'Por hora, todos los locales', periodo: 'Hoy', valor: '$4.812.600', categoria: 1,
        cambio: { texto: '6,1 % frente al lunes pasado', sube: true },
        grafico: { tipo: 'serie', valores: [2, 4, 7, 9, 12, 18, 15, 11, 13, 16, 10, 5], destacado: 5 } },
      { titulo: 'Ventas por local', texto: 'Cada local con su color', periodo: 'Hoy', valor: '3 locales', categoria: 1,
        grafico: { tipo: 'barras', filas: [
          { nombre: 'Retail', valor: 1948300, texto: '$1.948.300' },
          { nombre: 'AABB · Fast Food', valor: 1702900, texto: '$1.702.900' },
          { nombre: 'Restaurante', valor: 1161400, texto: '$1.161.400' } ] } },
      { titulo: 'Ticket promedio', texto: 'Venta dividida por boletas', periodo: '30 días', valor: '$9.870', categoria: 1,
        cambio: { texto: '2,4 % frente al mes anterior', sube: true },
        grafico: { tipo: 'serie', valores: [8, 9, 8, 10, 9, 11, 10, 12, 11, 12, 13, 12] } },
      { titulo: 'Salud del inventario', texto: 'Artículos según su mínimo', periodo: 'Hoy', valor: '208 artículos', categoria: 2,
        grafico: { tipo: 'apilada', partes: [
          { nombre: 'Bien', valor: 182, tono: 'ok' }, { nombre: 'Bajo su mínimo', valor: 14, tono: 'aviso' },
          { nombre: 'Sin existencia', valor: 3, tono: 'error' }, { nombre: 'Sin mínimo', valor: 9, tono: 'tenue' } ] } },
      { titulo: 'Traspasos', texto: 'En tránsito y con diferencia', periodo: 'Hoy', valor: '1 en camino', categoria: 2,
        grafico: { tipo: 'lista', filas: [
          { texto: 'Bodega central → AABB · 40 piezas', valor: 'En tránsito', tono: 'aviso' },
          { texto: 'Bodega central → Retail · 36 piezas', valor: 'Faltan 2', tono: 'error' },
          { texto: 'Bodega central → Restaurante · 18 piezas', valor: '✓ Completo', tono: 'ok' } ] } },
      { titulo: 'Cortes recientes', texto: 'Solo Finanzas y Supervisor', periodo: 'Hoy', valor: '3 turnos', categoria: 4,
        grafico: { tipo: 'lista', filas: [
          { texto: 'Retail · Caja 1 · Camila', valor: '▼ Falta $500', tono: 'error' },
          { texto: 'AABB · Caja 1 · Martín', valor: '✓ Cuadra', tono: 'ok' },
          { texto: 'Restaurante · Salón · Diego', valor: '▲ Sobra $1.200', tono: 'aviso' } ] } },
    ],
  },
};
const productosAdmin: Gestion = {
  ...administracion, activo: 'Productos', titulo: 'Productos y precios', subtitulo: 'Todos los locales',
  acciones: ['Exportar', 'Nuevo producto'], vista: { tipo: 'productos', filas: filasProductos },
};
const puestaEnMarcha: Gestion = {
  ...administracion, activo: 'Puesta en marcha', titulo: 'Puesta en marcha', subtitulo: 'Retail · Caja 3 · Equipo nuevo',
  vista: {
    tipo: 'puesta', caja: 'Retail · Caja 3',
    pasos: [
      { pregunta: '¿Qué local es?', estado: 'hecho', detalle: 'Retail · Caja 3' },
      { pregunta: '¿Qué terminal Getnet usa?', estado: 'hecho', detalle: 'Terminal 4471-03 · cobro de prueba aprobado 10:31' },
      { pregunta: '¿Qué impresoras tiene?', estado: 'hecho', detalle: 'Impresión de prueba enviada 10:42' },
      { pregunta: '¿Está activo DTE Monitor?', estado: 'problema', detalle: 'DTE Monitor no responde en este equipo' },
      { pregunta: '¿Hay folios disponibles?', estado: 'pendiente' },
      { pregunta: '¿Quién trabaja en esta caja?', estado: 'pendiente' },
    ],
  },
};

/* Bodega en Rubros: merma, kardex y reposición sugerida. */
const mermaRetail: Gestion = {
  ...bodegaRetail, activo: 'Movimientos',
  dialogo: {
    tipo: 'merma', bodega: 'Retail', motivo: 'Se rompió', motivos: ['Se rompió', 'Venció', 'Llegó dañado'],
    lineas: [
      { nombre: 'Botella reutilizable', codigo: 'BR-0031', hay: 12, cantidad: 1 },
      { nombre: 'Llavero de tigre', codigo: 'LT-0450', hay: 41, cantidad: 2 },
    ],
  },
};
const kardexRetail: Gestion = {
  ...bodegaRetail, activo: 'Kardex', titulo: 'Kardex', subtitulo: 'Retail · Por qué hay lo que hay',
  vista: {
    tipo: 'kardex', articulo: 'Peluche jaguar', bodega: 'Retail', cantidad: 47,
    movimientos: [
      { motivo: 'Traspaso desde Bodega central', cantidad: 60, detalle: 'Bodega central → Retail · 12 dic · Traslado T-0291' },
      { motivo: 'Ventas', cantidad: -11, detalle: 'Retail · 13 al 20 dic · 11 boletas' },
      { motivo: 'Merma · llegó dañado', cantidad: -2, detalle: 'Retail · 13 dic · Merma M-0087' },
    ],
    minimo: { actual: 9, sugerido: 14, explicacion: 'Vende 1,6 al día, 30 % más que el mes pasado. Tu mínimo se queda corto.', estado: 'pendiente' },
  },
};
const reposicionRetail: Gestion = {
  ...bodegaRetail, activo: 'Reposición', titulo: 'Qué reponer', subtitulo: 'Retail · AABB · Restaurante',
  acciones: ['Revisar mínimos', 'Exportar CSV'],
  vista: {
    tipo: 'reposicion', aviso: '3 mínimos se quedan cortos · según lo que se vende esta semana',
    filas: [
      { codigo: 'GS-0118', producto: 'Gorro safari', bodega: 'Retail', minimo: 12, origen: 'Tuyo', hay: 3, enCamino: 0, reponer: 9 },
      { codigo: 'PP-0207-M', producto: 'Polera del parque · Talla M', bodega: 'Retail', minimo: 16, origen: 'Sugerido', hay: 10, enCamino: 0, reponer: 6 },
      { codigo: 'HM-0012', producto: 'Helado de mora', bodega: 'AABB', minimo: 40, origen: 'Sugerido', hay: 22, enCamino: 0, reponer: 18 },
      { codigo: 'BR-0031', producto: 'Botella reutilizable', bodega: 'Retail', minimo: 20, origen: 'Tuyo', hay: 11, enCamino: 6, reponer: 3 },
      { codigo: 'LC-0009', producto: 'Libro para colorear', bodega: 'Retail', minimo: 8, origen: 'Sugerido', hay: 6, enCamino: 0, reponer: 2 },
    ],
  },
};

/* Vistas en el celular. */
const telefonosGestion: Telefono[] = [
  { titulo: 'Tablero', lugar: 'Retail', operador: 'Paula Soto', conexion: 'en-linea',
    vista: { tipo: 'autorizacion', accion: 'Nota de crédito · Retail · Caja 1', quedan: '4:32', ventaHoy: '$4.812.600',
      filas: [ { etiqueta: 'Boleta original', valor: 'Boleta 000119' }, { etiqueta: 'Devuelve', valor: 'Peluche jaguar · $12.990' },
        { etiqueta: 'Reembolso', valor: 'Reverso en tarjeta' }, { etiqueta: 'Lo pide', valor: 'Camila Rojas' } ],
      nota: 'La nota de crédito queda unida a la boleta original.' } },
  { titulo: 'Tablero', lugar: 'Todos los locales', operador: 'Paula Soto', conexion: 'en-linea',
    vista: { tipo: 'tablero', ventaHoy: '$4.812.600', cambio: '▲ 6,1 % frente al lunes pasado',
      locales: [
        { nombre: 'Retail', valor: 1948300, texto: '$1.948.300' },
        { nombre: 'AABB · Fast Food', valor: 1702900, texto: '$1.702.900' },
        { nombre: 'Restaurante', valor: 1161400, texto: '$1.161.400' } ],
      reponer: [ { nombre: 'Gorro safari', hay: 3, reponer: 9 }, { nombre: 'Helado de mora', hay: 22, reponer: 18 } ] } },
];

/* Restaurante: el garzón toma el pedido en la máquina Getnet. */
const getnetGarzon = { local: 'Restaurante', equipo: 'Getnet 1', operador: 'Diego Muñoz', conexion: 'en-linea' as const };
const rondaMesaDoce = [
  { nombre: 'Pollo grillado', cantidad: 2, precio: 11900 },
  { nombre: 'Limonada menta', cantidad: 2, precio: 3900 },
];
const garzonEnGetnet = (vista: Maquina['vista'], hora: string): MaquinaGetnet => ({ tipo: 'getnet', maquinas: [{ ...getnetGarzon, hora, vista }] });
const mesasDeDiego: Extract<Maquina['vista'], { tipo: 'asignadas' }>['mesas'] = [
  { nombre: 'Mesa 3', estado: 'ocupada', detalle: '2 personas · Ronda 1', total: 30700 },
  { nombre: 'Mesa 7', estado: 'ocupada', detalle: '2 personas · Ronda 2 en cocina', total: 49400 },
  { nombre: 'Mesa 10', estado: 'ocupada', detalle: '2 personas · Ronda 2', total: 43600 },
  { nombre: 'Mesa 12', estado: 'libre', detalle: 'Libre · 4 puestos', seleccionada: true },
];

/* El cajero cierra la mesa con el voucher del cobro del garzón. */
const voucherGarzon = {
  titulo: 'Comprobante de venta',
  comercio: 'Restaurante',
  terminal: 'Getnet 1',
  fecha: '24/12/26 15:04',
  tarjeta: 'Crédito ****2231',
  autorizacion: '208417',
};
const cajaCierreMesa: Fotograma = {
  ...cajaSalon, operador: 'Isidora León', ticket: 'Mesa 7', ticketDetalle: 'Garzón Diego · 2 personas',
  lineas: [...rondaUno, ...rondaDos.map((l) => ({ ...l, estado: 'enviada' as const }))],
};

/* App de tamboPOS en la máquina Getnet (App to App). */
const combo = { nombre: 'Combo hamburguesa', detalle: 'Bebida 500 ml', cantidad: 1, precio: 8900 };
const papas = { nombre: 'Papas fritas', cantidad: 1, precio: 3500 };
const helados = { nombre: 'Helado de mora', cantidad: 2, precio: 2500 };
const pedidoGetnet = [combo, papas, helados];
const getnetMeson = { local: 'AABB · Fast Food', equipo: 'Getnet 2', operador: 'Valentina Díaz', conexion: 'en-linea' as const };
const getnetSalon = { local: 'Restaurante', equipo: 'Getnet 1', operador: 'Diego Muñoz', conexion: 'en-linea' as const };

const maquinaCatalogo = (lineas: typeof pedidoGetnet, hora: string): Maquina => ({
  ...getnetMeson, hora, vista: { tipo: 'catalogo', cuenta: 'Pedido 48', grupos: gruposMeson, productos: meson, lineas } });
const maquinaCuenta: Maquina = { ...getnetMeson, hora: '13:21', vista: { tipo: 'cuenta', cuenta: 'Pedido 48', detalle: 'Para servir', lineas: pedidoGetnet } };
const maquinaCobrando: Maquina = { ...getnetMeson, hora: '13:22', vista: { tipo: 'cobrando', cuenta: 'Pedido 48', total: 17400 } };
const maquinaAprobada = (impresion: 'imprimiendo' | 'impresa'): Maquina => ({
  ...getnetMeson, hora: '13:22', vista: { tipo: 'aprobado', cuenta: 'Pedido 48', total: 17400, tarjeta: '9605', aprobacion: '145288',
    boleta: 'Boleta 000319', pedido: '48', impresion, lineas: pedidoGetnet } });

/** Lo que pasa en tamboPOS mientras se vende en la máquina; `hechos` pasos ya terminaron. */
const flujoGetnet = (hechos: number): MaquinaGetnet['flujo'] =>
  [
    { texto: 'Cuenta abierta en esta máquina', detalle: 'Queda en AABB · Fast Food, a nombre de quien vende.' },
    { texto: 'Intento de cobro registrado', detalle: 'Antes de pedir el pago. Así nunca se cobra dos veces.' },
    { texto: 'Pago aprobado', detalle: 'Una sola venta, aunque la respuesta llegue dos veces.' },
    { texto: 'Boleta impresa aquí mismo', detalle: 'Sale por la impresora de la máquina que cobró.' },
    { texto: 'Comandas a cocina y armado', detalle: 'Con el número de pedido para llamar al cliente.' },
  ].map((p, i) => ({ ...p, estado: i < hechos ? 'hecho' : i === hechos ? 'actual' : 'pendiente' }));
const getnetDia = (maquina: Maquina, hechos: number): MaquinaGetnet => ({ tipo: 'getnet', maquinas: [maquina], flujo: flujoGetnet(hechos) });

const mesaSiete = [...rondaUno, ...rondaDos].map(({ estado: _, ...l }) => l);
const getnetMesonRubro: MaquinaGetnet = { tipo: 'getnet', maquinas: [
  maquinaCatalogo([combo, papas], '13:20'), maquinaCobrando, maquinaAprobada('impresa') ] };
const getnetRetail = { local: 'Retail', equipo: 'Getnet 3', operador: 'Camila Rojas', conexion: 'en-linea' as const };
const getnetRetailRubro: MaquinaGetnet = { tipo: 'getnet', maquinas: [
  { ...getnetRetail, hora: '11:05', vista: { tipo: 'catalogo', cuenta: 'Boleta', grupos: gruposTienda, productos: tienda, lineas: [peluche, botella] } },
  { ...getnetRetail, hora: '11:06', vista: { tipo: 'cobrando', cuenta: 'Boleta', total: 21980 } },
  { ...getnetRetail, hora: '11:06', vista: { tipo: 'aprobado', cuenta: 'Boleta', total: 21980, tarjeta: '4821', aprobacion: '163502',
    boleta: 'Boleta 000131', impresion: 'impresa', lineas: [peluche, botella] } },
] };
const getnetSalonRubro: MaquinaGetnet = { tipo: 'getnet', maquinas: [
  { ...getnetSalon, hora: '14:05', vista: { tipo: 'mesas', zona: 'Salón', mesas: [
    { nombre: 'Mesa 1', estado: 'libre', detalle: '4 puestos' },
    { nombre: 'Mesa 2', estado: 'ocupada', detalle: '3 personas · Ronda 1', total: 22700 },
    { nombre: 'Mesa 3', estado: 'por-cobrar', detalle: 'Pidió la cuenta', total: 31600 },
    { nombre: 'Mesa 5', estado: 'libre', detalle: '2 puestos' },
    { nombre: 'Mesa 7', estado: 'ocupada', detalle: '2 personas · Ronda 2', total: 49400 },
    { nombre: 'Mesa 8', estado: 'libre', detalle: '6 puestos' },
    { nombre: 'Mesa 9', estado: 'ocupada', detalle: '3 personas · Ronda 1', total: 39700 },
    { nombre: 'Mesa 10', estado: 'por-cobrar', detalle: 'Pidió la cuenta', total: 27600 },
    { nombre: 'Mesa 12', estado: 'libre', detalle: '4 puestos' } ] } },
  { ...getnetSalon, hora: '14:06', vista: { tipo: 'cuenta', cuenta: 'Mesa 7', detalle: 'Diego · 2 personas', lineas: mesaSiete } },
  { ...getnetSalon, hora: '14:07', vista: { tipo: 'aprobado', cuenta: 'Mesa 7', total: 49400, tarjeta: '2231', aprobacion: '208417',
    boleta: 'Pre cuenta Mesa 7', documento: 'precuenta', impresion: 'impresa', lineas: mesaSiete } },
] };

/* Inventario: solicitud de traspaso 6629 de Karibu, con los datos del registro. */
const solicitud6629: SolicitudTraspaso = {
  folio: '6,629', creada: '2026-12-12 13:27:02', estado: 'RECEPCIONADA',
  solicita: 'RESTAURANT KARIBU', usuarioPide: '190 · Valentina Araya',
  despacha: 'BODEGA CENTRAL KARIBU', usuarioEntrega: '162 · Rodrigo Pérez', despachada: '2026-12-12 13:54:29',
  compSalida: '0000000000463', compEntrada: '0000000000434', carga: '2026-12-15 11:07:21',
};
const lineas6629: VistaSolicitud['lineas'] = [
  { codigo: 'ABA-SAL-013', articulo: 'MAYONESA REAL KRAFT 48OZ 1.26KG', categoria: 'ABARROTES', um: 'KG', solicitada: '6', despachada: '7.56', recepcionada: '7.56' },
  { codigo: 'ABA-CON-025', articulo: 'PALMITOS EN CONSERVA', categoria: 'ABARROTES', um: 'KG', solicitada: '3', despachada: '3.2', recepcionada: '3.2' },
  { codigo: 'LAC-LEC-005', articulo: 'LECHE EVAPORADA', categoria: 'LÁCTEOS', um: 'UN', solicitada: '4', despachada: '4', recepcionada: '4' },
  { codigo: 'ABA-ENC-003', articulo: 'PEPINO DULCE CORTE AMERICANO', categoria: 'ABARROTES', um: 'UN', solicitada: '3', despachada: '3', recepcionada: '3' },
  { codigo: 'ABA-ACE-001', articulo: 'ACEITE VEGETAL MARAVILLA', categoria: 'ABARROTES', um: 'UN', solicitada: '12', despachada: '12', recepcionada: '12' },
  { codigo: 'PRO-ART-ASE-001', articulo: 'TOALLA PAPEL CLASICA 23,5G FIBRA LARGA 2X250', categoria: 'ARTÍCULOS DE ASEO', um: 'UN', solicitada: '12', despachada: '12', recepcionada: '12' },
  { codigo: 'UTE-UTE-ASE-003', articulo: 'PAÑOS DE COCINA MICROFIBRA - KARIBU', categoria: 'UTENSILIOS', um: 'UN', solicitada: '10', despachada: '10', recepcionada: '10' },
  { codigo: 'PRO-ART-ASE-002', articulo: 'TRAPERO MICROFIBRA 50x70cm PREMIUM CON OJAL', categoria: 'ARTÍCULOS DE ASEO', um: 'UN', solicitada: '10', despachada: '10', recepcionada: '10' },
  { codigo: 'EQU-PRO-COR-002', articulo: 'GUANTES VINILO L (KARIBU)', categoria: 'EQUIPO DE PROTECCIÓN', um: 'CJ', solicitada: '1', despachada: '1', recepcionada: '1' },
  { codigo: 'PRO-ART-ASE-026', articulo: 'GUANTES VINILO S   (KARIBU)', categoria: 'ARTÍCULOS DE ASEO', um: 'CJ', solicitada: '1', despachada: '1', recepcionada: '1' },
];
const menuTraspasos: Gestion['menu'] = [
  { grupo: 'Inventario', items: [
    { texto: 'Movimientos de bodega', ico: 'camion' }, { texto: 'Productos', ico: 'caja2' }, { texto: 'Kardex', ico: 'lista' } ] },
];
const bodegaKaribu: Omit<Gestion, 'vista'> = {
  tipo: 'gestion', area: 'Bodega central Karibu', menu: menuTraspasos, activo: 'Movimientos de bodega',
  titulo: 'Movimientos de bodega', subtitulo: 'Solicitudes de traspaso',
  operador: { nombre: 'Rodrigo Pérez', rol: '162 · Bodega' },
};
/* Solicitudes de ejemplo para poblar la bandeja (inventadas). La 6629 es la del registro. */
const solicitud = (folio: string, hora: string, estado: SolicitudTraspaso['estado'], solicita: string, usuarioPide: string,
  despacha: string, usuarioEntrega = '', despachada = '', compSalida = '', compEntrada = ''): SolicitudTraspaso =>
  ({ folio, creada: '2026-12-12 ' + hora, estado, solicita, usuarioPide, despacha, usuarioEntrega, despachada, compSalida, compEntrada, carga: '' });
const solicitudesBandeja: SolicitudTraspaso[] = [
  solicitud('6,636', '17:42:10', 'ABIERTA', 'BAR KARIBU', '201 · Matías Fuentes', 'BODEGA CENTRAL KARIBU'),
  solicitud('6,635', '17:05:33', 'ENVIADA', 'RESTAURANT KARIBU', '190 · Valentina Araya', 'BODEGA CENTRAL KARIBU'),
  solicitud('6,634', '16:48:02', 'EN PROCESO', 'CAFETERÍA KARIBU', '175 · Fernanda Díaz', 'MERCADO', '148 · Tomás Vera'),
  solicitud('6,633', '16:20:47', 'DESPACHADA', 'BAR KARIBU', '201 · Matías Fuentes', 'BODEGA CENTRAL KARIBU', '162 · Rodrigo Pérez', '2026-12-12 16:51:12', '0000000000470'),
  solicitud('6,632', '15:31:09', 'RECEPCIONADA', 'CAFETERÍA KARIBU', '175 · Fernanda Díaz', 'BODEGA CENTRAL KARIBU', '162 · Rodrigo Pérez', '2026-12-12 15:58:40', '0000000000468', '0000000000439'),
  solicitud('6,631', '15:02:55', 'RECEPCIONADA', 'RESTAURANT KARIBU', '190 · Valentina Araya', 'MERCADO', '148 · Tomás Vera', '2026-12-12 15:20:18', '0000000000466', '0000000000437'),
  solicitud('6,630', '14:12:30', 'RECEPCIONADA', 'BAR KARIBU', '201 · Matías Fuentes', 'BODEGA CENTRAL KARIBU', '162 · Rodrigo Pérez', '2026-12-12 14:40:05', '0000000000465', '0000000000436'),
  solicitud6629,
  solicitud('6,628', '12:44:16', 'RECEPCIONADA', 'CAFETERÍA KARIBU', '175 · Fernanda Díaz', 'BODEGA CENTRAL KARIBU', '162 · Rodrigo Pérez', '2026-12-12 13:10:51', '0000000000462', '0000000000433'),
  solicitud('6,627', '11:58:03', 'RECEPCIONADA', 'RESTAURANT KARIBU', '190 · Valentina Araya', 'MERCADO', '148 · Tomás Vera', '2026-12-12 12:25:37', '0000000000461', '0000000000432'),
];
const bandeja6629 = (abriendo?: string): Gestion => ({
  ...bodegaKaribu, acciones: ['Escanear solicitud', 'Exportar movimientos', 'Nueva solicitud'],
  vista: { tipo: 'solicitudes', filas: solicitudesBandeja, abriendo },
});
const detalle6629: Gestion = {
  ...bodegaKaribu,
  vista: { tipo: 'solicitud', solicitud: solicitud6629, observaciones: '', totalLineas: 42, lineas: lineas6629,
    eventos: [
      { estado: 'ABIERTA', fecha: '12-12-2026 13:27', usuario: '190 · Valentina Araya' },
      { estado: 'ENVIADA', fecha: '12-12-2026 13:29', usuario: '190 · Valentina Araya' },
      { estado: 'EN PROCESO', fecha: '12-12-2026 13:41', usuario: '162 · Rodrigo Pérez' },
      { estado: 'DESPACHADA', fecha: '12-12-2026 13:54', usuario: '162 · Rodrigo Pérez' },
      { estado: 'RECEPCIONADA', fecha: '15-12-2026 11:07', usuario: '190 · Valentina Araya' },
    ] },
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
        hora: '12:40', horaFin: '12:43', lugar: 'Retail',
        titulo: 'Una devolución pide permiso y deja su nota de crédito.',
        texto: 'El Supervisor autoriza con su usuario. La nota de crédito queda unida a la boleta original y el artículo vuelve a la bodega.',
        pasos: [
          { ...cajaTienda, modal: devolucion('eligiendo') },
          { ...cajaTienda, modal: devolucion('autorizando') },
          { ...cajaTienda, modal: devolucion('nota') },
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
        hora: '13:20', horaFin: '13:23', lugar: 'AABB · Fast Food',
        titulo: 'En la fila, la máquina Getnet también es una caja.',
        texto: 'La app de tamboPOS en la máquina toma el pedido y cobra sin volver a digitar el monto. La boleta sale por la misma máquina.',
        pasos: [
          getnetDia(maquinaCatalogo([combo, papas], '13:20'), 0),
          getnetDia(maquinaCuenta, 1),
          getnetDia(maquinaCobrando, 2),
          getnetDia(maquinaAprobada('imprimiendo'), 3),
          getnetDia(maquinaAprobada('impresa'), 5),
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
        hora: '14:05', horaFin: '14:09', lugar: 'Restaurante',
        titulo: 'El garzón también toma el pedido en la máquina Getnet.',
        texto: 'Se identifica con su ID, ve sus mesas asignadas, abre una mesa y envía la ronda a cocina.',
        pasos: [
          garzonEnGetnet({ tipo: 'identificacion', digitos: 4, largo: 4 }, '14:05'),
          garzonEnGetnet({ tipo: 'asignadas', mesas: mesasDeDiego }, '14:06'),
          garzonEnGetnet({ tipo: 'catalogo', cuenta: 'Mesa 12 · Ronda 1', grupos: gruposSalon, productos: salon, lineas: rondaMesaDoce, accion: 'Enviar ronda' }, '14:08'),
          garzonEnGetnet({ tipo: 'catalogo', cuenta: 'Mesa 12 · Ronda 1', grupos: gruposSalon, productos: salon, lineas: rondaMesaDoce, accion: 'Enviar ronda',
            aviso: 'Ronda 1 enviada · comandas a cocina y barra' }, '14:09'),
        ],
      },
      {
        hora: '15:10', horaFin: '15:12', lugar: 'Restaurante',
        titulo: 'El cajero cierra la mesa con el voucher del garzón.',
        texto: 'El garzón cobró en su máquina Getnet y entrega el voucher. El cajero anota el N° de operación y cierra la mesa.',
        pasos: [
          { ...cajaCierreMesa, modal: { tipo: 'cobro', medio: 'Voucher del garzón', comprobante: '000187', estado: 'listo', voucher: voucherGarzon } },
          { ...cajaCierreMesa, modal: { tipo: 'resultado', titulo: 'Mesa 7 cerrada', boleta: 'Boleta 000321', pedido: '',
            pagadoCon: 'Voucher del garzón · N° operación 000187', impresiones: [ { nombre: 'Impresión de boleta', hechas: 1, total: 1 } ] } },
        ],
      },
      {
        hora: '16:10', horaFin: '16:12', lugar: 'Retail',
        titulo: 'El beneficio se reserva antes de cobrar.',
        texto: 'La caja aplica el descuento del colaborador y cobra solo el neto. Un pago dudoso se recupera sin descontar dos veces.',
        pasos: [
          { ...cajaTienda, operador: 'Tomás Vera', lineas: [polera, peluche], guia: 'descuento' },
          { ...cajaTienda, operador: 'Tomás Vera', lineas: [polera, peluche], ticketDetalle: 'Colaborador identificado', guia: 'descuento',
            colaborador: { nombre: colaborador, nota: 'Beneficio disponible · 20 % de descuento' } },
          { ...cajaTienda, operador: 'Tomás Vera', lineas: [polera, peluche], ticketDetalle: 'Colaborador identificado',
            colaborador: { nombre: colaborador, nota: 'Beneficio reservado · Quedan 3 usos este mes' },
            descuento: { nombre: 'Descuento colaborador 20 %', monto: 5596 } },
        ],
      },
      {
        hora: '17:30', horaFin: '17:32', lugar: 'Retail',
        titulo: 'Retiros de efectivo de caja.',
        texto: 'Para sacar efectivo se piden el usuario y la clave del Supervisor y los del cajero que trabaja en la caja. Cada retiro queda con monto, motivo, destino y responsable.',
        pasos: [
          { ...cajaTienda, modal: retiro('pendiente') },
          { ...cajaTienda, modal: retiro('pidiendo') },
          { ...cajaTienda, modal: retiro('autorizado') },
        ],
      },
      {
        hora: '18:30', horaFin: '18:36', lugar: 'Retail',
        titulo: 'Cierre ciego: el cajero cuenta sin ver lo esperado.',
        texto: 'Declara lo que contó y lo confirma una vez.',
        pasos: [
          { ...cajaTienda, modal: { tipo: 'cierre', contado: 48450, enviado: false } },
          { ...cajaTienda, modal: { tipo: 'cierre', contado: 48450, confirmar: true, enviado: false } },
          { ...cajaTienda, modal: { tipo: 'cierre', contado: 48450, enviado: true } },
        ],
      },
      {
        hora: '18:45', horaFin: '18:52', lugar: 'Finanzas',
        titulo: 'Finanzas ve la diferencia y la explica.',
        texto: 'Una venta con débito quedó como efectivo. Finanzas la corrige con permiso de Supervisor y queda auditada, sin otro cobro.',
        pasos: [ finanzas('revisando'), finanzas('cambiada'), finanzas('autorizada') ],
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
      solicitud: [bandeja6629(), bandeja6629(solicitud6629.folio), detalle6629],
      movimientos: [
        { motivo: 'Traspaso desde Bodega central', cantidad: 60 },
        { motivo: 'Ventas del día', cantidad: -11 },
        { motivo: 'Merma · llegó dañado', cantidad: -2 },
      ],
    },

    dinero: {
      antetitulo: 'Dinero',
      titulo: 'Sabes dónde está cada peso, de cada caja al cierre.',
      texto: 'El cierre es ciego y solo Finanzas ve las diferencias.',
      pasos: [
        { titulo: 'Cierre ciego', texto: 'El cajero declara el efectivo que contó sin ver el monto esperado.' },
        { titulo: 'Revisión de Finanzas', texto: 'Finanzas compara lo esperado con lo declarado y ve el faltante o sobrante de cada turno.' },
      ],
      ejemplo: { fondo: 20000, ventasEfectivo: 68950, retiros: 40000, declarado: 48450 },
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
          vistas: [
            { nombre: 'Caja', pantalla: { ...cajaTienda, lineas: [peluche, polera, botella] } },
            { nombre: 'Venta en POS Pago', pantalla: getnetRetailRubro },
          ] },
        { nombre: 'AABB · Fast Food', titulo: 'Mesones de comida', puntos: ['Combos con opciones y extras.', 'Número de pedido al confirmar el pago.', 'Comandas para cocina y armado.'],
          vistas: [
            { nombre: 'Pedido', pantalla: { ...cajaMeson, lineas: [ { nombre: 'Combo hamburguesa', detalle: 'Sin pepinillos · Bebida 500 ml', cantidad: 1, precio: 8900 }, { nombre: 'Papas fritas', detalle: 'Agrandadas', cantidad: 1, precio: 3500 }, { nombre: 'Helado de mora', cantidad: 2, precio: 2500 } ] } },
            { nombre: 'Venta en POS Pago', pantalla: getnetMesonRubro },
          ] },
        { nombre: 'Restaurante', titulo: 'Salón y terraza', puntos: ['Plano del salón y la terraza.', 'Tiempo desde que se sirvió cada mesa.', 'Precuenta y propina aparte.'],
          vistas: [
            { nombre: 'Salón', pantalla: planoRubro },
            { nombre: 'Venta en POS Pago', pantalla: getnetSalonRubro },
          ] },
        { nombre: 'Cocina', titulo: 'Cocina', puntos: ['En pantalla o con comandas impresas.', 'Cada estación recibe solo lo suyo.', 'Respaldo en papel si se corta la red.'],
          vistas: [
            { nombre: 'Comandas impresas', pantalla: { tipo: 'comandas', estacion: 'Armado', comandas: comandasEstaciones, imprimiendo: comandaArmado } },
            { nombre: 'Pantalla de cocina', pantalla: { tipo: 'kds', modal: { tipo: 'kds', estacion: 'Parrilla', pedidos: [
              { titulo: 'Mesa 10 · Ronda 2', detalle: ['1 Lomo vetado · A punto', '1 Pollo grillado · Sin salsa'], estado: 'En preparación', minutos: 4 },
              { titulo: 'Mesa 7 · Ronda 1', detalle: ['2 Menú infantil'], estado: 'Preparado', minutos: 11 },
              { titulo: 'Mesa 3 · Ronda 1', detalle: ['2 Pollo grillado', '1 Ensalada de la casa'], estado: 'Confirmado', minutos: 1 } ] } } },
          ] },
        { nombre: 'Bodega', titulo: 'Bodega e inventario', puntos: ['Traspasos que quedan en tránsito.', 'Mermas con su motivo.', 'Por qué hay lo que hay y qué reponer.'],
          vistas: [
            { nombre: 'Merma en Local', pantalla: mermaRetail },
            { nombre: 'Kardex', pantalla: kardexRetail },
            { nombre: 'Qué reponer', pantalla: reposicionRetail },
            { nombre: 'Transferencia', pantalla: detalle6629 },
          ] },
        { nombre: 'Administración', titulo: 'Administración', puntos: ['Tablero de todos los locales.', 'Productos, precios y usuarios.', 'Puesta en marcha de cada caja.'],
          vistas: [
            { nombre: 'Tablero', pantalla: tableroDia },
            { nombre: 'Productos', pantalla: productosAdmin },
            { nombre: 'Puesta en marcha', pantalla: puestaEnMarcha },
            { nombre: 'En el celular', pantalla: { tipo: 'movil', telefonos: telefonosGestion } },
          ] },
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
