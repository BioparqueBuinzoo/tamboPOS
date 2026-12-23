# tamboPOS

**El sistema de venta de Bioparque Buinzoo para Retail, AABB y Restaurante Karibu**

[Portal y accesos](#portal) · [Características](#características) · [UX/UI](#ux-ui) · [Getnet y cocina](#getnet-y-cocina) · [DTE Monitor](#facturación-con-blueline) · [Bodegas](#bodegas) · [Descuentos](#buinpass-y-beneficios) · [Prácticas de restaurante](#practicas-restaurante) · [Stack](#stack-tecnológico) · [Sin internet](#operación-sin-internet) · [Arquitectura](#arquitectura) · [Integración ETL](#integración-etl) · [Roadmap](#roadmap) · [Primer sprint](#primer-sprint) · [Decisiones abiertas](#decisiones-abiertas)

> **Etapa actual: levantamiento de requerimientos.** tamboPOS todavía no es un sistema en uso. Este repositorio reúne el diseño v0.6, en revisión desde el 20 de diciembre de 2026, los requisitos por verificar y el plan de desarrollo. Las casillas marcan requisitos que aún deben confirmarse con cada área.
>
> © 2026 Bioparque Buinzoo. Todos los derechos reservados. El repositorio es público para consulta, pero su contenido no se puede usar, copiar ni modificar sin autorización. Ver [LICENSE](LICENSE).

[Resumen para Gerencia](docs/POS_Buinzoo_Gerencia.pdf) · [Pruebas por requisito](docs/Criterios.md) · [Diseño técnico](docs/Arquitectura.md) · [ETL de ventas](docs/ETL-ventas.md) · [Plan de entrega](docs/Plan-de-entrega.md)

[Getnet y APK de cocina](docs/Getnet-y-cocina.md) · [Traspasos](docs/Traspasos.md) · [Entradas Softland](docs/Entradas-Softland.md) · [OpenAPI de bodega](contratos/entradas-bodega.openapi.json) · [Pruebas de la ampliación](docs/Criterios.md#ampliacion)

[Sitio web tambopos.app](web/README.md) · [Tema y marca](docs/Tema-y-marca.md)

<a name="portal"></a>

## Portal y accesos de tamboPOS

El sitio público `tambopos.app` presenta el producto y ofrece **Iniciar sesión**. La portada muestra la caja y un recorrido que cambia de pantalla al desplazarse, con diseño, identidad y ejemplos propios de tamboPOS.

| Dirección prevista | Nombre en pantalla | Para qué se usa |
|---|---|---|
| `tambopos.app` | tamboPOS | Sitio público, presentación del producto e inicio de sesión común. |
| `admin.tambopos.app` | Administración | Gestionar menús, productos, precios y configuración por local. Cada perfil ve sus funciones permitidas. |
| `kds.tambopos.app` | Cocina · KDS | Visualizar pedidos del restaurante por local y estación. El personal autorizado avanza la preparación. |
| `aabb.tambopos.app` | AABB · Mesón | Venta de alimentos y bebidas con entrega en el mesón o llamado por número de pedido. |
| `retail.tambopos.app` | Retail | Venta de artículos de tienda, búsqueda por código y devoluciones sujetas a permiso. |
| `rest.tambopos.app` | Restaurante | Atención de mesas, garzones, rondas, precuentas y cobro en salón. |

**Un solo dominio.** Todos los accesos, incluida Cocina, cuelgan de `tambopos.app`.

### Qué ocurre al iniciar sesión

- **Un destino.** La persona entra directamente a su módulo y local.
- **Varios destinos.** El portal pregunta **¿Dónde quieres entrar?** y muestra únicamente las opciones autorizadas. Por ejemplo, Restaurante · Karibu y Cocina · Karibu · Parrilla.
- **Sin asignaciones.** Se propone mostrar un aviso y permitir cambiar de cuenta. Si falla la consulta, se ofrece reintentar.

Se propone agrupar los permisos del mismo módulo, local y estación para evitar tarjetas repetidas. La API comprueba los permisos al entrar y al operar. En un turno de caja ya habilitado, la pérdida de internet se resuelve en el equipo local.

[Flujo de sesión y selector](docs/tamboPOS-Portal-y-accesos.md#selector) · [Portada y navegación](docs/UX-UI.md#portada) · [12 casos de aceptación](docs/tamboPOS-Portal-y-accesos.md#pruebas)

## Visión del proyecto

Una caja debe poder seguir vendiendo si pierde internet, conservar el detalle de cada operación y recuperar la conexión sin duplicar ventas, cobros ni movimientos de bodega. El objetivo es que cada local reciba sus precios y configuraciones desde la nube y que Finanzas e Inventario puedan reconstruir lo ocurrido en cada turno.

| Operación según el RFP | Locales | Cajas fijas | Qué distingue a la venta |
|---|---:|---:|---|
| 🛍️ Retail | 10 | 20 | Venta de artículos, devolución autorizada y control de existencias. |
| 🍔 Fast Food | 23 | 46 | El pago confirmado activa la preparación y el armado del pedido. |
| 🍽️ Restaurante Karibu | 1 | 2 | El garzón confirma rondas antes del cobro. Se conserva la atribución de la venta y la propina. |
| **Total** | **34** | **68** | Dos cajas fijas por local. El equipamiento móvil se valida por separado. |

La **etapa 1** reúne la venta, los medios de pago, los documentos tributarios electrónicos (DTE), las bodegas, los costos y Softland. Antes de cambiar cada local, proponemos conservar los descuentos que ya ofrece. La **etapa 2** mantiene las ampliaciones del RFP, incluido el cupo mensual por colaborador, la validación por QR y los canjes web.

## Características

El RFP contiene **41 filas base y 2 inserciones de Word**. Se mantienen los 43 códigos de seguimiento. Se proponen 15 pruebas adicionales de pago, cocina y bodegas, 12 de beneficios, 8 de facturación y 8 de contingencia y capacidad. La recepción automática desde Softland queda incluida por solicitud de Sistemas. Se conserva la historia de cambios del documento original.

| Módulo | Lo que deberá poder demostrar el equipo | Hitos |
|---|---|---|
| Caja y venta | Desde una venta simple hasta un cierre ciego con diferencias visibles solo para Finanzas. | M1 a M3 y M5 |
| Salón de Karibu | Pedido incremental, precuenta, pago en mesa y cierre a nombre del garzón. | M6 |
| Inventario y producción | Desde la recepción de una compra hasta el consumo de ingredientes o el traslado de lo producido. | M4 y M5 |
| Costos y rentabilidad | Reconstrucción del costo promedio y del margen de un producto en un local y fecha determinados. | M4 y M5 |
| Comandas y APK de cocina | Impresión por estación y seguimiento digital desde el pedido confirmado hasta que esté preparado. | M5 y M6 |
| Caja autónoma y nube | Descarga de maestros, persistencia local, reinicio sin internet y sincronización posterior. | M1 y M2 |
| Pagos y documentos | Getnet App to App en la máquina, C2C desde caja, Point, comprobantes externos y DTE Monitor con estado propio. | M2 y M3 |
| ETL y Softland | Cinco vistas de ventas hacia la ETL. En el sentido inverso, una API compatible con las entradas enviadas desde las bodegas del ERP. | M1, M3 y M4 |
| Descuentos y ticketera | Mantener las reglas activas por local al migrar. Reservar el último uso antes de cobrar y conciliar la venta. Ampliar después el cupo mensual y el canje web. | M0 a M7 según local, M8 y M9 |

<a name="ux-ui"></a>
## UX/UI del POS

**El diseño de UX/UI de tamboPOS es propio.** Para la primera maqueta, revisar la caja vacía, el detalle de la cuenta, el pago, la confirmación y el aviso de desconexión. Mantener el cobro visible, comunicar el estado de cada operación y adaptar la información al perfil del usuario.

[Guía de UX/UI](docs/UX-UI.md) · [Diseño de pantallas](docs/Diseno-de-pantallas.md) · [Guía visual](docs/UX-UI.md#visual) · [Vistas móviles](docs/UX-UI.md#movil) · [Prueba de la primera maqueta](docs/UX-UI.md#prueba)

La guía visual conserva las reglas de Buinzoo. Cada caja opera de forma independiente durante el corte, el cajero realiza un cierre ciego y los cobros por confirmar se concilian antes de reintentar.

## Getnet y cocina

[Cómo conectar tamboPOS a Getnet](docs/Integracion-Getnet.md) · [Certificación de la APK](docs/Integracion-Getnet.md#certificar-la-apk) · [Operación y cocina](docs/Getnet-y-cocina.md) · [Casos de aceptación](docs/Criterios.md#ampliacion)

**Propuesta de integración · 22 de diciembre de 2026.** Empezar por C2C desde caja con el simulador de Getnet y luego probar el terminal del comercio. En paralelo, declarar los modelos de Android y preparar la certificación App-to-App con Ionetech. Ambos canales requieren pruebas en equipos habilitados. Antes de cerrar el terminal hay que resolver los cobros pendientes, porque el cierre elimina las operaciones que se pueden consultar en la máquina por C2C.

| Canal | Dónde se inicia | Qué debe ocurrir |
|---|---|---|
| **Getnet App to App** · A2A | En la aplicación tamboPOS, desarrollada en Android Studio e instalada en la máquina Getnet. | La cuenta se vincula al local. La app entrega el monto, recibe la respuesta e imprime la boleta en esa misma máquina. |
| **Getnet C2C** · Cloud to Cloud | En la caja POS, con un terminal asignado. | El importe llega a la máquina sin volver a digitarlo. La respuesta se registra en la cuenta que originó la instrucción. |
| **APK de cocina** · KDS | En el Android asignado al local y a la estación. | El equipo recibe el pedido confirmado en paralelo a las comandas de papel y actualiza su estado a **En preparación** y luego **Preparado**. |

**Una cuenta, un solo cobro por saldo.** En ambos canales, la aprobación validada se aplica a la cuenta. Al quedar pagada se cierra automáticamente y se rebaja el stock del local una sola vez, por producto o receta. Si se pierde la respuesta, se bloquea un segundo cobro hasta conciliar el primero. El cierre de turno y la emisión tributaria se mantienen separados.

```mermaid
flowchart TD
    A["App tamboPOS en Getnet"] --> B["App de pago del equipo"]
    C["Caja POS"] --> D["Getnet C2C y máquina asignada"]
    B --> E{"Resultado del intento"}
    D --> E
    E -->|Rechazado| R["Conservar cuenta abierta"]
    E -->|Incierto| U["Bloquear otro cobro y conciliar"]
    E -->|Aprobado| P["Aplicar pago a la cuenta"]
    P -->|Saldo pendiente| R
    P -->|Saldo cero| V["Cerrar y rebajar inventario del local"]
    V -->|Fast Food| F["Pedido confirmado"]
    K["Karibu: confirmar ronda antes de cobrar"] --> F
    F --> I["Comandas impresas"]
    F --> T["APK por estación"]
```

En Fast Food, una confirmación da origen a una preparación, una copia impresa para cocina y dos para armado. En Karibu el garzón envía cada ronda antes de cobrar. El cierre de la mesa no vuelve a pedir los platos. La APK informa el avance al local y permite recuperar la lista tras una desconexión.

## Facturación con Blueline

**Cada caja Windows tendrá su propia instalación de DTE Monitor de Blueline.** La interfaz descrita en el manual es un archivo TXT en `C:\Blueline\xml`. El Monitor genera el XML, gestiona la impresión y carga el documento en el portal. La referencia SOAP/WSDL de RT-DTE-01 queda registrada como antecedente del RFP. Los canales de comercio electrónico que ya usan SOAP continúan por separado.

| Qué ocurre | Qué debe hacer el POS |
|---|---|
| Venta desde caja fija | La caja de origen emplea su propio Monitor. Guardar por separado la referencia del pago y el folio tributario. |
| Venta en máquina Getnet | Imprimir la boleta en esa misma máquina. Validar cómo se obtiene y recupera el documento sin emitirlo dos veces. |
| Aparece el XML o el PDF | Asociarlo a la venta y contrastar folio y estado con Blueline. La copia local por sí sola no acredita aceptación ante el SII. |
| Falta papel o el resultado es incierto | Reimprimir el documento existente o conciliar el intento, según corresponda. Mantener el pago y evitar duplicar la emisión. |

**Pendiente de homologación.** El manual de 2023 cubre pruebas. Solicitar el diseño del TXT y validar rangos por caja, saldo consultable sin internet, firma local y regularización. Contabilidad comprobará el modelo declarado para pagos electrónicos por emisor. Confirmar cuáles de los tipos 33, 34, 39, 52, 56 y 61 necesita cada emisor. Si se requiere el 41, validarlo explícitamente porque no figura en la tabla de pruebas.

[Guía de integración](docs/DTE-Monitor.md) · [Ocho pruebas de facturación](docs/Criterios.md#pruebas-monitor)

## Bodegas

[Flujo e información de traspasos](docs/Traspasos.md) · [Contrato de entradas](docs/Entradas-Softland.md)

### Traspasos internos

**Abierta → Enviada → En proceso → Despachada → Recepcionada.** El local pide, la bodega de origen despacha y la solicitante recibe. La pantalla permite crear, escanear, filtrar y exportar solicitudes. Se registran responsables, horas, comprobantes de salida y entrada, cantidades por etapa y diferencias por artículo.

La solicitud **6629** va de Bodega Central Karibu a Restaurant Karibu. Contiene 42 líneas, 19 marcadas con diferencia de despacho y ninguna con diferencia de recepción. Para saber si existe un faltante hay que verificar las unidades y conversiones. El detalle de mayonesa muestra 6 solicitadas y 7,56 despachadas y recibidas.

### Entradas de compra desde Softland

El primer proceso, `BODEGA_SOFTLAND`, lee las entradas del ERP y deja líneas pendientes en MySQL. El segundo, `BODEGA_API_RESTO`, se autentica y envía una línea por petición al POS. El nuevo sistema debe ofrecer la misma interfaz de recepción.

| Origen del ERP | Control intermedio | Sucursal enviada |
|---|---|---:|
| COMERCIALIZ · AyB | `ifc_bodega_ayb` | 91 |
| KARIBUSPA · BK | `ifc_bodega_karibu` | 38 |

- `POST /satelite/api/buinzoo/login` devuelve `status` y `token`. La siguiente llamada usa la cabecera `X-Token`.
- `POST /satelite/api/buinzoo/entrada` recibe bajo `documentos` una línea de compra con SKU, cantidad y costo. El folio tiene la forma `NroInt 8001 Linea 2`.
- Una línea confirmada devuelve `status = success` y `procesados > 0`. Repetir el mismo envío debe recuperar el acuse sin sumar stock. El cliente también marca como cargados los motivos que incluyen «ya existe». Un conflicto de contenido debe quedar pendiente sin esa expresión.

**Antes del piloto.** Identificar el abastecimiento de Retail, ya que estos proyectos solo muestran las rutas A&B y Karibu. Acordar el mapa de sucursales, bodegas, unidades y costos decimales. Distinguir las entradas de compra de los traspasos internos para evitar dos ingresos del mismo movimiento.

## Buinpass y beneficios

[Decisión técnica y recorrido de datos](docs/Buinpass-y-descuentos.md) · [API de beneficios propuesta](contratos/beneficios.openapi.json) · [Diagnóstico de IFC](pruebas/diagnostico-beneficios.sql) · [12 casos de aceptación](docs/Criterios.md#beneficios-pos)

**Decisión propuesta.** Mantener Buinpass para la emisión de entradas, TICKD para registrar el ingreso y el motor para determinar qué beneficios corresponden. La nueva caja consulta y reserva contra un servicio central. La escritura directa de clientes en Axoft continúa solamente donde siga operando Restô.

```mermaid
flowchart TD
    B["Buinpass"] -->|Emite la orden| T["TICKD"]
    T -->|Quema de entrada| M["Motor de descuentos"]
    K["Padrón de Buk y bloqueos"] --> M
    M --> I[("IFC: beneficios por sucursal")]
    O["Boffice"] <-->|Reglas, retiros e informes| I
    I -->|Locales actuales| R["Adaptador Restô"]
    R <--> A["Axoft por sucursal"]
    I -->|Locales migrados| S["API de beneficios propuesta"]
    S <-->|Reserva y confirmación| P["Caja y aplicación Getnet"]
```

| Beneficio | Hecho que lo habilita | Verificación antes de migrar |
|---|---|---|
| Colaboradores AABB · 103 | Quema de una entrada válida en TICKD. El código de Buinpass se forma con el prefijo 103 y el RUT sin dígito verificador. | Canal, producto, RUT, día de ingreso, porcentaje, cupo y locales de alimentación. |
| Colaboradores Retail · 106 y Consignaciones · 107 | Padrón diario de Buk vía Personal Services y exclusiones de Buinpass. | Sucursales, activación, fecha de sincronización y excepciones por persona. No requieren una quema de entrada. |
| Otros beneficios | Araucana, pase anual, padrinos, cumpleaños, familia y descuentos manuales. | Configuración real en IFC, avisos, comprobantes y retiros desde Boffice. |

**Tres hechos diferentes.** Emitir una entrada genera el código. Validar el ingreso puede habilitar el beneficio. Solo la compra registra el uso comercial. El indicador `discountUsed` del historial actual consulta la orden en la tabla de beneficios. No demuestra que exista una venta ni identifica por sí solo cuál de varios tickets entró.

### Cómo debe cobrar la nueva caja

1. Consultar en el local autorizado y mostrar las opciones vigentes con el importe recalculado para la cuenta.
2. Reservar el uso en un único contador compartido. Proteger la reserva antes de enviar el neto a Getnet o registrar el pago.
3. Confirmar el uso al cerrar la venta. Un rechazo definitivo permite liberar el cupo. Un pago incierto obliga a conciliar primero.
4. Conservar cajero, porcentaje, importe, comprobante y respaldo para Boffice. Una boleta tardía o un reintento no consume otro uso.

**Ejemplo.** Con una regla de prueba del 30 % sobre $10.000, caja informa $3.000 de rebaja y envía $7.000 a la máquina. Si la venta se confirma dos veces, el sistema mantiene un uso y una única venta.

**Condición para el piloto.** El control actual observa los comprobantes después de cobrar. Si una regla limitada alcanza a un local Restô y otro del POS nuevo, el último cupo puede aplicarse dos veces. Antes de separar esos locales, ambos deben reservar en el mismo servicio o migrar juntos para ese beneficio. Mientras se resuelva, mantener un único sistema responsable de su uso.

## Requisitos del RFP

### Listas por módulo

Abre un módulo para ver las funcionalidades y su código de origen. Los dos cambios registrados en Word conservan su identificación.

<details>
<summary><strong>Venta y caja</strong> · Etapa 1 · 7 requisitos</summary>

- [ ] [`RF-POS-01`](docs/Criterios.md#rf-pos-01) Vender desde caja con el perfil Cajero en los tres formatos. (M1)
- [ ] [`RF-POS-02`](docs/Criterios.md#rf-pos-02) Exigir autorización de Supervisor y ajustar el inventario cuando corresponda. (M3)
- [ ] [`RF-POS-03`](docs/Criterios.md#rf-pos-03) Configurar menús, extras, opciones con o sin ingredientes y sugerencias en pantalla. (M5)
- [ ] [`RF-POS-04`](docs/Criterios.md#rf-pos-04) Liberar la comanda al confirmar el pago y entregar al cliente su número de pedido destacado. (M5)
- [ ] [`RF-POS-05`](docs/Criterios.md#rf-pos-05) Tomar pedidos en la app Getnet del local, cobrar por App to App y aplicar el mismo ruteo que en caja. (M5)
- [ ] [`RF-POS-06`](docs/Criterios.md#rf-pos-06) Vender sin internet solo con boleta, medio Pago offline y número de comprobante de una máquina externa. (M2)
- [ ] [`RF-POS-07`](docs/Criterios.md#rf-pos-07) El cajero declara el efectivo contado y Finanzas compara el teórico con lo declarado y entregado. (M1)

</details>

<details>
<summary><strong>Salón de Karibu</strong> · Etapa 1 · 6 requisitos</summary>

- [ ] [`RF-RES-01`](docs/Criterios.md#rf-res-01) El garzón abre mesas y distingue las libres de las ocupadas. (M6)
- [ ] [`RF-RES-02`](docs/Criterios.md#rf-res-02) Enviar sucesivas rondas a las estaciones correspondientes antes del cobro. (M6)
- [ ] [`RF-RES-03`](docs/Criterios.md#rf-res-03) El garzón emite la precuenta y el cajero puede aplicar el descuento autorizado. (M6)
- [ ] [`RF-RES-04`](docs/Criterios.md#rf-res-04) Registrar el cobro no integrado en modo calculadora y remitir pago y precuenta a caja. (M6)
- [ ] [`RF-RES-05`](docs/Criterios.md#rf-res-05) Cerrar en caja a nombre del garzón y separar propina y descuento. (M6)
- [ ] [`RF-RES-06`](docs/Criterios.md#rf-res-06) Tomar pedidos desde Getnet y emitir las comandas de la mesa por estación. (M6)

</details>

<details>
<summary><strong>Inventario, recetas y producción</strong> · Etapa 1 · 6 requisitos</summary>

- [ ] [`RF-INV-01`](docs/Criterios.md#rf-inv-01) Distinguir artículos de compra, venta y compra/venta. (M4)
- [ ] [`RF-INV-02`](docs/Criterios.md#rf-inv-02) Rebajar los insumos según la receta asociada al producto vendido. (M5)
- [ ] [`RF-INV-03`](docs/Criterios.md#rf-inv-03) Registrar el producto terminado donde se produce y transferirlo al local de destino. (M5)
- [ ] [`RF-INV-04`](docs/Criterios.md#rf-inv-04) Escanear, despachar y recibir traspasos con cinco estados, comprobantes y diferencias por línea. (M4)
- [ ] [`RF-INV-05`](docs/Criterios.md#rf-inv-05) Gestionar las bodegas centrales, la de producción y las de cada local. (M4)
- [ ] [`RF-INV-06`](docs/Criterios.md#rf-inv-06) Actualizar el disponible al recibir mercancía y vincular el ingreso con sus consumos. (M4) **Incluido por Sistemas.**

</details>

<details>
<summary><strong>Costos, kardex y rentabilidad</strong> · Etapa 1 · 3 requisitos</summary>

- [ ] [`RF-COS-01`](docs/Criterios.md#rf-cos-01) Calcular costo promedio ponderado y conservar el valor a la fecha de cada movimiento. (M4)
- [ ] [`RF-COS-02`](docs/Criterios.md#rf-cos-02) Consultar costo de cada producto por local y fecha. (M4)
- [ ] [`RF-COS-03`](docs/Criterios.md#rf-cos-03) Cruzar el precio de venta con el costo histórico de compra o receta en cada local. (M5)

</details>

<details>
<summary><strong>Impresión y ruteo de comandas</strong> · Etapa 1 · 3 requisitos</summary>

- [ ] [`RF-IMP-01`](docs/Criterios.md#rf-imp-01) Emitir una copia en cocina y dos en armado. Entregar en paralelo el pedido a la APK. (M5)
- [ ] [`RF-IMP-02`](docs/Criterios.md#rf-imp-02) Distribuir platos y menús en paralelo a armado y a las estaciones configuradas. (M6)
- [ ] [`RF-IMP-03`](docs/Criterios.md#rf-imp-03) Permitir a TI configurar impresoras por local, caja y categoría. (M5)

</details>

<details>
<summary><strong>Beneficios y canjes</strong> · Etapa 2 · 4 requisitos</summary>

- [ ] [`RF-DES-01`](docs/Criterios.md#rf-des-01) Aplicar el beneficio vigente de BUK con un cupo mensual por colaborador. (M8)
- [ ] [`RF-DES-02`](docs/Criterios.md#rf-des-02) Validar por QR la vigencia del beneficio en la ticketera. (M9)
- [ ] [`RF-DES-03`](docs/Criterios.md#rf-des-03) Generar la venta gastronómica al validar el QR de una compra ya pagada, sin medio de pago en caja. (M9)
- [ ] [`RF-DES-04`](docs/Criterios.md#rf-des-04) Solicitar el RUT y vincularlo a la orden para consultas históricas según la regla que se apruebe. (M9) **Código provisional.** En Word figura como RF-DES-03, en una fila añadida para el RUT.

</details>

<details>
<summary><strong>Nube y continuidad</strong> · Etapa 1 · 3 requisitos</summary>

- [ ] [`RT-ARQ-01`](docs/Criterios.md#rt-arq-01) Cada terminal descarga sus maestros y publica transacciones sin un servidor central dentro del parque. (M1)
- [ ] [`RT-ARQ-02`](docs/Criterios.md#rt-arq-02) Operar cada caja de forma independiente mientras disponga de folios utilizables. Persistir las ventas y sincronizar al volver internet. (M2)
- [ ] [`RT-ARQ-03`](docs/Criterios.md#rt-arq-03) Distribuir catálogos, precios y configuraciones desde un punto central. (M1)

</details>

<details>
<summary><strong>Documentos tributarios</strong> · Etapa 1 · 2 requisitos</summary>

- [ ] [`RT-DTE-01`](docs/Criterios.md#rt-dte-01) Integrar DTE Monitor de Blueline por TXT, vincular el resultado y conciliar antes de reenviar. (M3)
- [ ] [`RT-DTE-02`](docs/Criterios.md#rt-dte-02) Validar con Blueline la emisión local de boletas, el saldo de folios por caja y la regularización al volver internet. (M3)

</details>

<details>
<summary><strong>Medios de pago</strong> · Etapa 1 · 3 requisitos</summary>

- [ ] [`RT-PAG-01`](docs/Criterios.md#rt-pag-01) Enviar el monto desde caja por C2C o desde la app del terminal por App to App. Aplicar la respuesta a la cuenta una sola vez. (M2)
- [ ] [`RT-PAG-02`](docs/Criterios.md#rt-pag-02) Integrar Mercado Pago Point sin cable entre caja y terminal. (M2)
- [ ] [`RT-PAG-03`](docs/Criterios.md#rt-pag-03) En Fast Food, registrar el cobro externo aprobado con Transbank u otro proveedor y exigir el número de comprobante. (M2)

</details>

<details>
<summary><strong>Softland</strong> · Etapa 1 · 3 requisitos</summary>

- [ ] [`RT-ERP-01`](docs/Criterios.md#rt-erp-01) Exponer cabeceras, ítems, pagos, turnos y ventas con efectivo para consolidar en ventas_resto y alimentar los procesos hacia Softland. (M3)
- [ ] [`RT-ERP-02`](docs/Criterios.md#rt-erp-02) Conservar la API de entradas desde Softland, con un ingreso trazable por línea de compra recibida. (M4)
- [ ] [`RT-ERP-03`](docs/Criterios.md#rt-erp-03) Exponer código, descripción, unidad y saldo de cada artículo por local y fecha. (M4)

</details>

<details>
<summary><strong>Conexiones con BUK y la ticketera</strong> · Etapa 2 · 3 requisitos</summary>

- [ ] [`RT-INT-01`](docs/Criterios.md#rt-int-01) Consultar vigencia y usos por API REST directa o por un intermediario de Buinzoo. (M8)
- [ ] [`RT-INT-02`](docs/Criterios.md#rt-int-02) Consultar la validez del beneficio con la orden y el perfil que correspondan al QR. (M9)
- [ ] [`RT-INT-03`](docs/Criterios.md#rt-int-03) Consultar y confirmar la redención de una compra gastronómica del sitio de entradas. (M9)

</details>

### Permisos que deben respetarse

| Perfil | Operación principal | Restricción |
|---|---|---|
| Cajero | Vende, declara efectivo y cierra cuentas de Karibu. | No ve el efectivo teórico ni los totales acumulados por forma de pago. |
| Supervisor | Autoriza la devolución o nota de crédito. | Su alcance exacto y el mecanismo de elevación están por acordar. |
| Garzón | Abre mesas, envía rondas, emite precuenta y gestiona el cobro no integrado en mesa. | No aplica descuentos ni cierra caja. |
| Cocina y armado | Consulta pedidos confirmados y registra preparación y término. | Solo opera las estaciones habilitadas de su local. |
| Inventario | Gestiona artículos, recetas, producción y transferencias. | No opera caja ni accede al acumulado de ventas por medio de pago. |
| Finanzas | Compara venta, declaración y entrega física. Audita diferencias. | No modifica existencias ni recetas. |
| TI | Administra locales, integraciones, impresoras y auditoría. | Sus permisos administrativos se separan del manejo de valores y stock. |

<a name="practicas-restaurante"></a>
## Prácticas de restaurante

**Revisión técnica 01 · TastyIgniter 4.x.** La revisión del [proyecto de referencia](https://github.com/tastyigniter/TastyIgniter) y de sus módulos aporta diez escenarios de diseño. Se conservan los 43 requisitos, el stack de la v0.5 y la meta del primer sprint.

| Hito | Qué probar en Buinzoo |
|---|---|
| M1 y M2 · Caja y pagos | Identificar la versión de la cuenta. Si cambia un producto por otro del mismo precio, recalcular el beneficio. Ante una aprobación tardía, aplicar el pago una sola vez. |
| M4 y M5 · Bodega y Fast Food | Sumar ingredientes compartidos y extras gratuitos. Distinguir reserva de consumo. Validar con AABB la pausa temporal de un producto por local sin cambiar el saldo de bodega. |
| M5 y M6 · Cocina y Karibu | Separar tarjeta y copia impresa. Conservar cada ronda confirmada y vincular las correcciones al plato original. Resolver la anulación de un preparado sin devolver automáticamente insumos al stock. |

[Hallazgos y código de referencia](docs/TastyIgniter-practicas-POS.md) · [Casos TI-01 a TI-10](docs/Criterios.md#casos-restaurante) · [Modelo de prueba](pruebas/test_restaurante.py)

## Stack tecnológico

**Escenario A, definido por Sistemas.** Las 68 cajas fijas funcionan de manera independiente. Cada una usa Windows, Intel Core i5 de 14.ª generación, 8 GB de RAM DDR5, impresión térmica estándar y su propio DTE Monitor. Las pantallas de cocina usan Android. El equipo tiene experiencia en Android Studio.

| Capa | Recomendación para el prototipo | Qué validar |
|---|---|---|
| Portal y acceso | Angular y TypeScript, identidad central por definir | Probar ingreso directo, selector, cambio de usuario y bloqueo de accesos ajenos. |
| Caja | Electron, Angular y TypeScript | Arranque y recuperación con el monitor e impresoras reales. |
| Persistencia local | SQLite por caja y cola de sincronización | Proteger el último folio disponible y recuperar el pago tras un reinicio. |
| Administración y API | Angular, Node.js, Express y TypeScript | Un backend modular con contratos comunes para los dos desarrolladores. |
| Nube AWS | RDS MySQL, ECS con Fargate, S3, CloudFront y CloudWatch | En la configuración comparada ambos motores RDS empatan. MySQL aprovecha conectores vigentes. Ajustar tamaño, región y disponibilidad tras medir. |
| Android | Kotlin en Android Studio para Getnet y cocina | Dos APK independientes. La boleta de la venta originada en Getnet se imprime en esa máquina. |

**Capacidad de diseño.** La punta indicada es de 10 transacciones por minuto por caja. Con todas las cajas simultáneas son 680 por minuto, unas 11,33 ventas por segundo. La prueba de reconexión debe agregar operaciones pendientes a la carga nueva. Las ventas móviles requieren una medición aparte.

[Decisiones de stack y comparación RDS](docs/Stack-tecnologico.md) · [Plan del prototipo](docs/Plan-de-entrega.md)

## Arquitectura

**Propuesta para dos desarrolladores.** Un núcleo común de ventas, cobros y turnos con módulos por rubro. En AWS, una aplicación modular y una base relacional. En cada caja, almacenamiento persistente y una cola de operaciones por sincronizar. Las integraciones se aíslan en conectores para que el cambio de proveedor no altere las reglas de venta.

```mermaid
flowchart TD
    subgraph Local["Punto de venta"]
        POS["Caja Windows"] --> IMP["Impresoras"]
        POS <--> DB[("SQLite por caja")]
        DB --> DTE["Conector y DTE Monitor"]
        DTE --> SAL["XML, impresión y control del resultado"]
        MOV["Android Getnet"] <--> G["App de pago e impresora del equipo"]
        KIT["Android de cocina"]
    end
    DB -->|Publicar y conciliar| API["API en AWS"]
    MOV <--> API
    KIT <--> API
    API <--> CORE["Ventas, pedidos, pagos e inventario"]
    CORE <--> DATA[("RDS MySQL")]
    BO["Administración"] <--> CORE
    CORE <--> PAG["Getnet C2C y Point"]
    API -->|Maestros y acuses| DB
    CORE <--> BEN["Beneficios, motor y ticketera"]
```

## Operación sin internet

Con **Pago offline** el cajero cobra en una máquina Transbank u otro terminal externo y registra el número del comprobante aprobado. Se exige ese dato para cerrar la venta. El terminal necesita su propio medio para autorizar el pago. La contingencia del POS queda limitada a boletas con este medio. Las ventas normales en efectivo se prueban por separado.

| Situación | Acción y evidencia |
|---|---|
| Cae internet | Cada caja trabaja con sus maestros y su cola local. No necesita comunicarse con otra caja. Cocina usa las comandas disponibles. |
| Antes de cobrar | Comprobar capacidad de emisión, saldo utilizable y ausencia de otro pago incierto. Bloquear nuevas ventas afectadas si no quedan folios. |
| Terminal externo aprobado | Registrar proveedor, terminal, importe y comprobante como texto. Preservar ceros iniciales. Una falta de respuesta obliga a conciliar antes de cobrar de nuevo. |
| Se pierde el resultado del DTE | Conservar el pago. Recuperar o conciliar el original antes de reenviar. Si falta papel, reimprimir el documento conocido. |
| Beneficio con cupo global | Evitar reservas nuevas sin servicio. Conservar intentos pendientes y confirmar con el cliente cualquier cambio de importe antes de cobrar. |
| Vuelve internet | Reanudar envío tributario y sincronizar con AWS por caja. Verificar un solo cobro, venta, documento y efecto en inventario. Conciliar comprobantes de distintos equipos. |

**El saldo de folios define la autonomía.** A 10 boletas por minuto, 600 folios utilizables representan una hora de punta y 1.200 representan dos. Son equivalencias para dimensionar alertas. La caja no se bloquea por tiempo transcurrido. La asignación de rangos, la firma local y el envío posterior se homologan con Blueline.

[Procedimiento y alertas](docs/Operacion-sin-internet.md) · [Pruebas de continuidad](docs/Criterios.md#pruebas-offline)

## Integración ETL

[Anexo original](docs/fuentes/RFP_CONTRATO_ORIGEN_ETL.md) · [Pruebas de integración y reglas de corte](docs/ETL-ventas.md)

El proceso actual de extracción, transformación y carga (ETL) consume datos de ventas y los consolida en la base interna `ventas_resto`. El objetivo de `RT-ERP-01` es mantener ese proceso y su modelo de destino. Al cambiar de POS se adaptará la lectura de origen y se probarán los procesos posteriores de Softland por flujo.

```mermaid
flowchart TB
    OLD["POS actual por local"] -->|Lectura actual| ETL["ETL de ventas"]
    NEW["tamboPOS en la nube"] --> V["Cinco vistas de solo lectura"]
    V -->|Nueva lectura por local| ETL
    ETL --> MYSQL[("MySQL ventas_resto")]
    MYSQL --> INFO["Reportes y controles internos"]
    MYSQL --> BRIDGE["Integración habilitada por flujo"]
    BRIDGE --> ERP["Softland"]
    ERP -->|Entradas de compra| EX["BODEGA_SOFTLAND"]
    EX --> IN[("MySQL de bodega")]
    IN --> CL["BODEGA_API_RESTO"]
    CL -->|Entrada por línea| NEW
```

Cada operación tendrá un único origen de carga. Si se mezclan cajas antiguas y nuevas en el mismo local, antes hay que probar que sus claves no se confundan. Para la lectura paralela se usa un destino de prueba aislado. El ingreso de compras desde Softland corresponde a `RT-ERP-02` y se valida por separado.

| Vista lógica | Campos | Qué debe preservar por local |
|---|---:|---|
| `etl_ventas_cabecera` | 17 | Un documento por tipo y número. Notas de crédito con total negativo. |
| `etl_ventas_items` | 6 | Un registro por documento, tipo y SKU consolidado. |
| `etl_ventas_pagos` | 5 | Un registro por documento, tipo, forma y comprobante, con monto firmado. |
| `etl_cajas_usuarios` | 11 | Un registro por turno, con caja, operador, apertura y cierre. |
| `etl_ventas_efectivo` | 12 | Una comanda con efectivo positivo, incluidos los pagos mixtos. |

**Condición de migración.** Los 51 campos y sus claves deben mantener el resultado de la ETL. Se debe poder releer una ventana completa `[inicio, fin)`, recuperar una venta tardía, aplicar una corrección sin duplicar y conciliar por local y flujo (`parque`, `comercializadora` o `karibu`). La fuente `ecommerce` de las integraciones DTE independientes está fuera de este anexo.

## Roadmap

Proponemos trabajar en **sprints de dos semanas**, con una demostración al área usuaria al cierre de cada ciclo. Los hitos marcan resultados verificables. Cada uno puede requerir varios sprints. Las etapas provienen del RFP y el orden interno es una propuesta de planificación.

### Preparación y etapa 1

| Hito | Entrega | Demostración para avanzar |
|---|---|---|
| M0 | Levantamiento y factibilidad | Confirmar accesos por módulo, local y estación. Demostrar saldo de folios, firma sin red y compatibilidad térmica. Validar los dos canales de Getnet, el abastecimiento y los cupos de beneficios. |
| M1 | Primera caja de prueba | Demostrar ingreso directo y selector. Probar Pago offline con comprobante y último folio, reinicio, sincronización y cierre ciego con una venta en efectivo separada. |
| M2 | Pagos y continuidad | Probar Getnet App to App, C2C y Point. Con el descuento reservado, cobrar el neto y recuperar un intento incierto sin duplicar. |
| M3 | Documentos, devoluciones y ETL | Validar DTE Monitor, la devolución y las cinco vistas hacia Softland. Reimprimir, recuperar el folio y releer sin duplicar. |
| M4 | Entradas, traspasos y piloto Retail | Repetir una compra y el caso 6629. Conciliar stock, costo y descuentos del local. Probar el retorno antes del piloto. |
| M5 | Fast Food y cocina Android | Cobrar un combo en Getnet, comprobar tres impresiones, avanzar el pedido en la APK y validar la rebaja por receta y el margen. |
| M6 | Salón de Karibu | Enviar dos rondas a distintas estaciones y a la APK. Validar precuenta, propina y cierre por garzón sin reenviar platos. |
| M7 | Despliegue por grupos | Conciliar beneficios, comprobantes, cierres y pendientes con Boffice. Capacitar a cada grupo hasta cubrir los 34 locales. |

**Piloto propuesto.** Elegir un local Retail de bajo impacto, con respaldo disponible y la ruta de abastecimiento validada. Empezar por una caja solo si la prueba de la ETL distingue documentos, turnos y comandas de ambos sistemas sin colisiones. Si no es posible, cambiar todas las cajas de ese local en el mismo corte. Acordar soporte de turno, ensayar el retorno y probar los equipos e integraciones reales. Fast Food y Karibu requieren además pruebas de cocina y salón.

### Etapa 2

| Hito | Entrega | Demostración para avanzar |
|---|---|---|
| M8 | Regla mensual del RFP | Confirmar qué beneficios comparten el cupo mensual. Probar el cambio de mes y dos cajas intentando agotar el saldo. |
| M9 | Beneficios y canje web | Publicar una oferta, validar el QR y canjear una compra electrónica una sola vez, sin registrar un medio de pago en caja. |

## Primer sprint

**Objetivo.** Registrar una boleta con Pago offline en una caja autónoma, reiniciar, recuperar el último folio y sincronizar una sola vez. Demostrar el cierre ciego diferenciando efectivo y comprobantes externos.

| Momento | Trabajo compartido | Evidencia de salida |
|---|---|---|
| Días 1 y 2 | Preparar Windows, catálogo, turno y saldos de prueba. | El operador identifica su caja y la capacidad de boletas. |
| Días 3 a 5 | Desconectar la caja y registrar una venta externa. | Conservar `000123` y el pago al reiniciar. Con cero folios, bloquear la siguiente antes de cobrar. |
| Días 6 a 8 | Enviar dos veces a AWS de laboratorio y conciliar el turno. | Una venta externa. El comprobante no suma efectivo. Preparar la muestra ETL. |
| Días 9 y 10 | Repetir fallas y demostrar a Finanzas y Operaciones. | Verificar resultados por medio y registrar las brechas de homologación. |

**Guion con dos ventas.** Con fondo de $20.000, hacer una venta de $8.000 en efectivo con la caja conectada. Recibir $10.000 y dar $2.000 de vuelto. Cortar internet y hacer otra venta de $7.000 por Pago offline con el comprobante `000123` y el último folio de prueba. Después del reinicio y dos sincronizaciones hay $15.000 en ventas, $7.000 externos y $28.000 de efectivo esperado. Si el cajero declara $27.500, solo Finanzas ve el faltante de $500.

**Alcance.** Simular terminal, conector de emisión y ERP. Comprobar una única comanda con efectivo en las vistas y conservar el pago externo por separado. Ensayar luego el equipo real y los ocho casos de facturación en M3.

## Decisiones abiertas

| Asunto | Decisión pendiente | Quién debe intervenir |
|---|---|---|
| Portal | Elegir el proveedor de identidad y validar el ingreso a las cajas registradas. | Sistemas y Operaciones |
| Bodegas | El punto 6.1 indica cuatro centrales y una de producción. El requisito RF-INV-05 identifica tres centrales por nombre. Confirmar el listado y los códigos. | Supply Chain |
| Beneficios | Confirmar porcentajes, locales y cupos de AABB, Retail y Consignaciones. Definir acumulación, devoluciones y alcance de la regla mensual. | Personas, Operaciones, Comercial y Finanzas |
| Perfil Supervisor | RF-POS-02 exige elevación, pero el perfil no está desarrollado en el punto 4.7. Acordar permisos, límites y auditoría. | Finanzas y Operaciones |
| Folios y comprobantes | Homologar saldo verificable, rangos por emisor, caja y tipo, reposición y conciliación del terminal externo. | TI, Blueline y Finanzas |
| Terminales Getnet | Solicitar equipos y acceso UAT del comercio, confirmar la pauta C2C y los modelos para la certificación ISV. Resolver si ambos canales pueden compartir máquina y quién inicia el pago en mesa. | TI, Getnet, Ionetech, Operaciones y Finanzas |
| Cocina Android | Confirmar responsables por estación, cobertura de red local y tratamiento de cambios y anulaciones. | AABB, Karibu y TI |
| Abastecimiento | Confirmar origen de Retail, equivalencias de unidades, costos fraccionarios, tránsito y resolución de diferencias. | Supply Chain, Finanzas y TI |
| Datos históricos | Acordar código de local y flujo, ventas tardías, precio al consolidar un SKU y tratamiento de correcciones ya traspasadas a Softland. | TI, Control y Finanzas |
| Capacidad AWS | Fijar región, recuperación y disponibilidad. Medir punta de 680 ventas/min y reconexión. Probar la térmica y su controlador. | Infraestructura y Soporte |
| Emisión y Getnet | Confirmar esquema TXT, firma local, modelo tributario por empresa, interfaz de generación y reimpresión en la máquina. | Blueline, Getnet, TI y Contabilidad |
| Cambios del RFP | Formalizar la recepción automática ya solicitada. Resolver la captura del RUT y ratificar su identificador. | Inventario, Comercial y TI |

## Verificación local de los ejemplos

Con Python 3 y `jsonschema` 4 con soporte de Draft 2020-12, ejecutar desde la raíz del paquete.

```bash
python3 pruebas/test_documentacion.py
python3 pruebas/test_beneficios.py
python3 pruebas/test_contingencia.py
python3 pruebas/test_restaurante.py
python3 pruebas/test_accesos.py
```

Las primeras 11 comprobaciones validan ejemplos y esquemas del [contrato de entradas](contratos/entradas-bodega.openapi.json), reglas de acuse, un modelo en memoria de reenvíos y los datos del traspaso 6629. Las cuatro siguientes verifican las referencias, los ejemplos de la API, el neto y las consultas de beneficios sobre tablas ficticias. El tercer archivo verifica reglas de contingencia en un modelo local con datos inventados. El cuarto incluye diez casos de restaurante, descuentos e inventario. El quinto modela nueve casos de selección y permisos con identidades ficticias. Las pruebas no contactan servicios ni sustituyen ensayos operativos del POS. La muestra del traspaso 6629 es interna y no se publica en el repositorio. Sin ella, sus pruebas se omiten.

## Fuentes y alcance de esta versión

Base funcional de uso interno, `RFP_Sistema_POS_Buinzoo_v3.docx` de julio de 2026, apartados 1, 3 a 6 y anexos A a C. La primera etapa reúne 35 requisitos base y una adición propuesta. La segunda reúne seis requisitos base y una adición propuesta.

En la sección 4.6 aparecen dos filas con `RF-DES-03`. Conservamos ese código para el canje web y usamos **RF-DES-04 provisional** para el RUT. **RF-INV-06** figura como inserción en Word y se incorpora al alcance solicitado de la etapa 1. El RFP original se conserva sin cambios.

La interfaz de ventas se basa en `resto_etl/docs/RFP_CONTRATO_ORIGEN_ETL.md`, apartados 1 a 6, y en la documentación operativa de `resto_etl`. Las cinco entidades detallan RT-ERP-01 y conservan su alcance dentro de las 43 filas del RFP.

La ampliación del 19 de diciembre de 2026 se basa en la solicitud de Sistemas, la captura de Movimientos de Bodega, la muestra 6629 y los cuatro programas activos, cuatro configuraciones y dos respaldos de `Servicios/BODEGA_SOFTLAND` y `Servicios/BODEGA_API_RESTO`.

La [revisión de Getnet del 22 de diciembre](docs/Integracion-Getnet.md#fuentes-revisadas) incorpora el correo del proveedor, el servicio de certificación ISV 1.4, los manuales APP2APP 1.41 y C2C 1.20, la colección Postman de UAT y la guía de configuración del equipo. La revisión es documental.

El análisis de beneficios incorpora `apps/buinpass` y `apps/plataforma/motor-descuentos` del repositorio BioparqueBuinzoo, revisión `9ca61a3044b1`. Se verificaron las dependencias de Boffice y Personal Services. Los datos de instalación deben contrastarse con la configuración de IFC antes del corte.

La elección de DTE Monitor se basa en la indicación de Sistemas del 19 de diciembre y el manual de Blueline del 20 de junio de 2023, secciones 1.1 a 1.6 y 2. La propuesta de tecnologías se contrastó con los proyectos de caja, Boffice, Buinpass y comercio electrónico de BioparqueBuinzoo.

La revisión v0.5 incorpora las definiciones de Sistemas sobre Windows, Android, AWS, comprobantes, folios, impresión y operación independiente. El RFP original permanece como referencia. La selección de bibliotecas y servicios para el prototipo corresponde a una recomendación técnica.

La revisión v0.6 incorpora la decisión de Sistemas del 20 de diciembre de 2026 sobre el nombre tamboPOS, el sitio público, los cinco accesos y el ingreso según permisos. El selector y los casos de acceso amplían el diseño sin cambiar los códigos del RFP.

El formato toma como referencia el [README del proyecto Sistema-Restaurante](https://github.com/edinsoncs/Sistema-Restaurante). El diseño técnico, la secuencia de hitos y los ejemplos de prueba son propuestas para Buinzoo.

## Licencia

© 2026 Bioparque Buinzoo. Todos los derechos reservados. El código y la documentación de este repositorio se publican solo para consulta. Usarlos, copiarlos, modificarlos o distribuirlos requiere autorización escrita de Bioparque Buinzoo. Las dependencias de terceros, como Angular y la fuente Work Sans, conservan sus propias licencias. Detalle en [LICENSE](LICENSE).
