# TastyIgniter y el POS de Buinzoo

[Inicio](../README.md) · [Arquitectura](Arquitectura.md#reglas-restaurante) · [Criterios](Criterios.md#casos-restaurante) · [Plan por hito](Plan-de-entrega.md#plan-restaurante) · [Pruebas locales](../pruebas/test_restaurante.py)

**Decisiones de diseño para el equipo de desarrollo** · Revisión técnica 01 · 19 de diciembre de 2026 · Uso interno

**Recomendación.** Mantener las tecnologías propuestas y tomar de TastyIgniter las reglas que evitan errores en caja, bodega y cocina. En el primer sprint, aprovechar la venta sin internet para guardar la versión de la cuenta, conservar lo vendido y probar el reenvío después de reiniciar. Las pantallas de cocina y salón siguen en M5 y M6.

| Qué decidir | Cuándo | Qué gana la operación |
|---|---|---|
| **Adoptar** la misma versión de la cuenta para cotizar, reservar y cobrar. | M1 y M2 | Una promoción recalculada antes de cobrar y una aprobación que cierra una vez. |
| **Adoptar** el cálculo de insumos de todo el pedido, incluidos los extras a $0. | Modelo en M1, inventario en M4 y recetas en M5 | El combo, la comanda y el kardex coinciden incluso si cambia la receta. |
| **Adaptar** una cuenta con rondas y trabajos separados por estación. | M5 y M6 | Agregar un postre o reimprimir papel no repite los platos. |
| **Validar con AABB** la pausa de productos por local y la señal de atraso en cocina. | Prueba de operación en M5 | Un problema de equipo se comunica a caja sin alterar existencias ni detener los demás locales. |
| **Postergar** reservas web, QR de autoservicio, unión de cuentas y límites automáticos por horario. | Hasta que exista una necesidad aprobada | Se conserva la prioridad de las 68 cajas, los pagos, la facturación y la migración. |

## Qué se revisó

Revisión estática de la rama `4.x` del [proyecto principal](https://github.com/tastyigniter/TastyIgniter), su núcleo y cinco extensiones públicas. Los enlaces a código y pruebas fijan la revisión examinada de cada repositorio. Las ramas se consultaron por separado. No se instaló una distribución conjunta ni se ejecutó la suite PHP.

Para [Dine-In](https://tastyigniter.com/docs/extensions/dinein), [Kitchen Display](https://tastyigniter.com/docs/extensions/kitchendisplay) y [DocketPrint](https://tastyigniter.com/docs/extensions/docketprint) se revisó la documentación oficial. Sus funciones descritas se distinguen de las verificadas en código. Los ejemplos en pesos, el circuito Getnet, el tratamiento de mermas y la contingencia son propuestas para Buinzoo.

## 1. Diseñar límites claros en un solo servicio

El [manifiesto principal](https://github.com/tastyigniter/TastyIgniter/blob/4c88a566e619a385618532148a1cc55ccf2c696b/composer.json#L36-L41) declara PHP, Laravel y el núcleo de TastyIgniter. El [módulo de pedidos](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/composer.json#L18-L25) declara dependencias de locales, cupones y medios de pago, entre otras. [Local](https://github.com/tastyigniter/ti-ext-local/blob/e9483774ca1010d3ecd8ca75e342b4efb8718382/src/Models/Concerns/LocationHelpers.php#L96-L109) agrupa la configuración propia de cada establecimiento.

**Aplicación en Buinzoo.** Mantener una API modular en Node.js y TypeScript, con un único despliegue inicial en AWS. Compartir las reglas de cálculo con la caja Angular y Electron cuando sea útil. Usar contratos versionados para las apps Kotlin. Mantener SQLite por caja y separar los adaptadores de Getnet, DTE Monitor, impresoras, Boffice y Softland. Con dos desarrolladores, un sistema de instalación de extensiones agregaría trabajo sin resolver una necesidad del piloto.

| Módulo responsable | Qué puede cambiar | Qué debe conservar |
|---|---|---|
| Cuenta y precios | Líneas en borrador y nueva cotización. | `cuenta_id`, versión, local, bodega y composición confirmada. |
| Beneficios | Vigencia, elegibilidad y reserva de cupo con el motor vigente. | Regla aplicada, líneas afectadas, rebaja y confirmación del uso. |
| Pagos | Estado de cada intento y conciliación. | Canal, terminal, versión, monto, referencia y resultado validado. |
| Inventario | Reservas y movimientos por bodega e insumo. | Unidad, precisión, versión de receta y origen del movimiento. |
| Cocina e impresión | Estado por estación y entrega por copia. | Identidad de la ronda, destino original, operador y tiempos. |

Guardar el cambio de estado junto con las tareas pendientes en una sola transacción. Enviar las tareas después de confirmar la escritura. Cada receptor reconoce una clave repetida con el mismo contenido y devuelve el resultado previo. Si el contenido cambió, debe registrar la diferencia y detener esa operación. Un reenvío no recalcula la venta con los maestros del día siguiente.

## 2. Antes de cobrar, fijar el precio y comprobar el intento

**Beneficios.** El módulo de cupones [valida vigencia, local, canal y límites](https://github.com/tastyigniter/ti-ext-coupons/blob/0f05c0694413e7f70b902cf8422cbc4cbfcc08db/src/Models/Coupon.php#L344-L391). El carrito [selecciona productos y categorías, revalida y descarta un código inválido](https://github.com/tastyigniter/ti-ext-coupons/blob/0f05c0694413e7f70b902cf8422cbc4cbfcc08db/src/CartConditions/Coupon.php#L58-L96). También calcula un [prorrateo sobre líneas elegibles](https://github.com/tastyigniter/ti-ext-coupons/blob/0f05c0694413e7f70b902cf8422cbc4cbfcc08db/src/CartConditions/Coupon.php#L144-L159).

En Buinzoo, cambiar el producto, cantidad, extra o local invalida la cotización anterior. Recalcular con el motor vigente antes de enviar el monto a Getnet. Conservar el origen de Buinpass y las reglas de IFC y Boffice. El beneficio se confirma una vez por venta y viaja a la ETL como rebaja. Un cambio de importe exige aceptación del cliente.

> **Ejemplo de prueba.** Un plato elegible de $8.000 y una bebida excluida de $2.000 con un 30 % de descuento dejan $7.600 por cobrar. Si se cambia el plato por otro de igual precio que está excluido, el monto vuelve a $10.000. El total bruto por sí solo no identifica el carrito.

**Pago.** [OrderManager](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Classes/OrderManager.php#L285-L307) bloquea por pedido, vuelve a leer si ya fue procesado y reserva stock antes del cobro. [Order](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Models/Order.php#L295-L327) comprueba el estado en una transacción antes de disparar el evento. [Pay Register](https://github.com/tastyigniter/ti-ext-payregister/blob/bb90dc3187bdb5ffbdf06aa148ae3493b7c55d96/src/Models/PaymentLog.php#L64-L98) registra intentos y distingue el procesamiento de una devolución.

En Getnet, guardar el intento **antes** de entregar la instrucción a C2C o App to App. Proteger el mismo saldo entre canales. Comparar cuenta, versión, local, terminal, referencia y monto. Guardar los datos de conciliación necesarios, sin volcar respuestas completas del proveedor. Una confirmación repetida no crea una segunda venta, boleta ni rebaja. Si el resultado es incierto, impedir otro cobro y conservar las reservas hasta resolverlo. El vencimiento de un bloqueo técnico no demuestra un rechazo.

## 3. Separar receta, disponibilidad y consumo

[IngredientDemand](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Classes/IngredientDemand.php#L18-L28) incluye las opciones sin costo. [Su cálculo](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Classes/IngredientDemand.php#L78-L116) multiplica cada opción por las porciones y suma por ingrediente. Al editar una línea, [CartManager excluye la versión reemplazada](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Classes/CartManager.php#L609-L633).

| Pedido de laboratorio | Cálculo | Resultado que debe verse |
|---|---|---|
| Dos hamburguesas con dos láminas gratuitas de queso por unidad | 2 × 125 g y 2 × 2 láminas | 0,250 kg de carne y 4 láminas, aunque el extra cueste $0. |
| Dos productos distintos requieren 125 g cada uno y quedan 200 g | 250 g requeridos menos 200 g disponibles | Faltan 50 g. Advertir antes de cobrar o enviar a cocina según el rubro y la política del SKU. |
| El cliente reduce dos hamburguesas a una | Reemplazar la línea y recalcular | Quedan 125 g y 2 láminas. Conservar la versión confirmada al sincronizar. |

El código de referencia [agrupa la demanda y reserva bajo transacción](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Models/Concerns/ManagesOrderItems.php#L49-L95) con [un orden estable de bloqueo](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Models/Concerns/ManagesOrderItems.php#L171-L182). Al liberar, [restaura unidades y elimina el historial de reserva provisional](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Models/Concerns/ManagesOrderItems.php#L101-L139). Para Buinzoo proponemos conservar el rastro completo de reserva, liberación y consumo. Usar cantidades decimales o unidades base con conversión explícita. En el traspaso 6629, pedir 6 y despachar 7,56 no permite deducir una merma sin conocer las unidades.

- **Fast Food conectado.** Si el insumo se controla, reservar al iniciar el pago. Al aprobar, convertir la reserva en un consumo único. Ante rechazo definitivo, liberarla si el pedido se abandona. La reserva por sí sola no crea otra salida en el kardex.
- **Karibu.** Confirmar cada ronda antes de cobrar y fijar su receta. Proponemos comprometer los ingredientes al enviar la ronda y reconocer el consumo de venta una sola vez al cierre. Si el plato ya se preparó y se anula, resolver como merma o ajuste autorizado, sin reponer automáticamente insumos crudos. Acordar con Inventario y Finanzas cómo tratar una mesa que atraviesa el cierre diario.
- **Dos cajas aisladas.** Ninguna conoce la última venta de la otra. Mantener el escenario A con boleta, Pago offline, comprobante y folios propios. Si ambas venden la última unidad, conservar las dos ventas e informar la diferencia al reconectar. Para productos críticos, validar con Operaciones si conviene asignar cupos previos por caja.

**Idea nueva para AABB.** [Stock](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Models/Stock.php#L253-L316) permite marcar temporalmente como agotado un artículo controlado sin alterar su cantidad. Si falla una freidora, pausar papas y los combos afectados solo en ese local. Registrar motivo, responsable y vencimiento o levantamiento manual. Al reabrir, volver a revisar ingredientes y equipo. En una caja aislada, mostrar cuándo se actualizó la configuración por última vez. Acordar con AABB cómo comunicar una pausa mientras dure el corte.

## 4. Separar la cuenta, las rondas y las tareas de cocina

[Dine-In](https://tastyigniter.com/docs/extensions/dinein) describe una cuenta por grupo, rondas sucesivas y una segunda verificación de la mesa al confirmar. El código público de [Reservation](https://github.com/tastyigniter/ti-ext-reservation/blob/4e8f90986e539b4d27e7d359328c33558e0c23a7/src/Classes/TableSelection.php#L71-L100) comprueba disponibilidad y [retiene mesas por un plazo](https://github.com/tastyigniter/ti-ext-reservation/blob/4e8f90986e539b4d27e7d359328c33558e0c23a7/src/Classes/TableSelection.php#L185-L206) para reservas. Una cuenta con consumo en Karibu debe seguir abierta hasta su cierre autorizado, aunque venza una sesión de usuario.

Hay una diferencia importante entre editar y confirmar. En el carrito público, [guardar el pedido](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Classes/OrderManager.php#L266-L282) puede [recrear líneas y opciones](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Models/Concerns/ManagesOrderItems.php#L343-L364). Es útil en un borrador. En Karibu cada ronda confirmada debe conservar lo que recibió la estación, aunque el plato cambie en el catálogo.

| Mesa 12 de Karibu | Qué ve cocina | Qué conserva la cuenta |
|---|---|---|
| Ronda 1 con dos fondos | Parrilla recibe dos fondos. | Dos líneas con sus precios, opciones, receta y garzón. |
| Ronda 2 con un postre | Pastelería recibe solo el postre. | Se agrega la línea y aumenta la versión de la cuenta. |
| El dispositivo repite la ronda 2 tras un corte | Continúa la misma tarjeta. | Se devuelve el resultado anterior. Una nueva ronda intencional tendría otra identidad. |
| Se anula un fondo preparado | Corrección vinculada a la línea y motivo. | Se conserva el original y se deriva a revisión de merma y ajuste de cuenta. |
| Se paga el saldo validado | Ningún plato se vuelve a enviar. | Un cierre con garzón, propina separada, descuento autorizado y consumos conciliados. |

**Pantalla y papel.** [Kitchen Display](https://tastyigniter.com/docs/extensions/kitchendisplay) documenta filtros por local y categoría, columnas configurables y administración de tiempos. [DocketPrint](https://tastyigniter.com/docs/extensions/docketprint) separa el trabajo de impresión y permite reintentos. El [historial del núcleo](https://github.com/tastyigniter/core/blob/e1ef9d7f37f5b5f7184a8af2d7f4790c09238381/src/Admin/Models/StatusHistory.php#L96-L125) registra operador y comentario. El [flujo de pedidos](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Classes/StatusWorkflowManager.php#L40-L119) admite aceptación con demora y rechazo con motivo.

En la APK Android de Buinzoo, mantener las dos acciones solicitadas, **En preparación** y **Preparado**, desde el estado inicial **Confirmado**. La estación ve únicamente sus líneas. Guardar quién hizo cada cambio y a qué hora. Una ronda está lista cuando terminan todas sus estaciones requeridas. Las copias en papel y las reimpresiones autorizadas quedan fuera de ese conteo.

- En Fast Food, el pago confirmado genera tres trabajos de impresión, uno en cocina y dos en armado. En un ejemplo con dos estaciones hay dos tarjetas digitales. Si se acaba el papel de armado, recuperar solo la copia afectada. Ante entrega física incierta, pedir confirmación al operador.
- Guardar la ruta de impresión y su versión al confirmar. Si TI cambia un destino, respetar la ruta original en un reenvío o registrar la redirección autorizada. Al reconectar una tablet, conciliar lo terminado en papel antes de presentar pendientes.
- En Karibu, si dos garzones trabajan sobre la misma versión, aceptar el primer cambio y mostrar el conflicto al segundo para que revise su ronda. Durante un corte, mantener una caja responsable por cuenta. Sin comunicación entre cajas, la asignación de mesas debe conocerse antes del corte.

**Capacidad.** TastyIgniter contempla [límites de pedidos por franja y categoría](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/src/Listeners/OrderPerTimeslotLimitReached.php#L165-L228). Para el parque, primero medir minutos desde confirmación a inicio y desde inicio a preparado por estación. Mostrar a caja el pedido pendiente más antiguo y la cola por destino. Las 10 ventas por minuto de cada caja dimensionan el POS. La cocina necesita una medición propia antes de fijar alertas o límites.

```mermaid
flowchart TD
    F["Fast Food · pago confirmado"] --> D["Distribuir la ronda confirmada"]
    K["Karibu · ronda confirmada"] --> D
    D --> T["Una tarjeta por estación"]
    D --> P["Un trabajo por copia"]
    T --> A{"¿Terminó cada estación?"}
    A -->|Sí| L["Ronda preparada"]
    A -->|Falta una| E["Mostrar estación pendiente"]
    P --> C{"¿Se confirmó la entrega?"}
    C -->|Sí| R["Registrar copia"]
    C -->|Sin certeza| V["Revisar antes de reimprimir"]
```

En Fast Food la composición queda fijada antes del cobro. La confirmación del pago habilita la distribución de esa composición a los destinos previstos. En Karibu el cobro posterior no genera otra distribución.

## 5. Qué llevar a las demostraciones

Los diez escenarios son propuestas de diseño. Las referencias indican dónde probarlos dentro del plan vigente. El paquete técnico incluye `pruebas/test_restaurante.py`, un modelo local con datos ficticios. Los resultados del modelo sirven para discutir reglas. La aceptación del producto exige repetirlas sobre la implementación y los equipos reales.

| Caso | Hito y referencia | Acción y resultado esperado |
|---|---|---|
| TI-01 | M2 · BEN-07, RT-PAG-01 | Sustituir el plato elegible por uno del mismo precio. La cotización anterior deja de servir y el neto cambia de $7.600 a $10.000. |
| TI-02 | M2 · C2C-02, A2A-03 | Perder la respuesta, intentar cobrar por el otro canal y recibir dos aprobaciones del mismo intento. Un cargo aplicado y un cierre. Una divergencia de monto se deriva a revisión. |
| TI-03 | M5 · RF-POS-03, RF-INV-02 | Agregar extras gratuitos, reducir porciones y combinar productos con carne compartida. Comprobar 4 láminas, luego 2, y faltante de 50 g en el pedido combinado. |
| TI-04 | M4 y M5 · RF-INV-02, RF-COS-01 | Con 250 g, reservar 250 g dos veces con la misma clave. Preservar la reserva si el pago es incierto. Aprobar dos veces consume 250 g en total. Probar también liberación por rechazo. |
| TI-05 | M5 · Propuesta de AABB | Pausar papas y un combo que las incluye en el local A. El local B sigue vendiendo. Al vencer la pausa, exigir disponibilidad real. El saldo físico se mantiene. |
| TI-06 | M5 · KDS-01, RF-IMP-03 | Confirmar y reenviar tras cambiar la ruta. Conservar dos tarjetas y tres copias originales. Una reimpresión identificada no agrega trabajo de preparación. |
| TI-07 | M5 · KDS-02, OFF-07 | Terminar cocina antes de armado. La ronda sigue pendiente. Recuperar un historial atrasado sin retroceder de estado y completar armado una vez. |
| TI-08 | M6 · RF-RES-01 y 02 | Intentar abrir una mesa ocupada. Confirmar dos rondas y repetir la segunda. Admitir solo una cuenta y un postre. Rechazar otra ronda con versión obsoleta. |
| TI-09 | M6 · RF-RES-02, RF-INV-02 | Anular dos veces la misma partida preparada. Mantener el original y un caso de revisión de merma. Ninguna reposición automática de ingredientes. |
| TI-10 | M4 · RT-ARQ-02, OFF-06 | Dos cajas aisladas venden contra el mismo saldo inicial de una unidad. Reenviar ambas ventas dos veces. Conservar dos ventas distintas y una unidad por conciliar. |

Para probar el modelo desde la raíz del paquete técnico, ejecutar `python3 pruebas/test_restaurante.py -v`. Solo requiere la biblioteca estándar de Python 3.8 o superior.

## 6. Lectura recomendada para el equipo

| Prueba de referencia | Qué observar antes de implementar |
|---|---|
| [Dos confirmaciones del mismo pedido](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/tests/Classes/OrderManagerTest.php#L402-L419) y [registro de intentos](https://github.com/tastyigniter/ti-ext-payregister/blob/bb90dc3187bdb5ffbdf06aa148ae3493b7c55d96/tests/Models/PaymentLogTest.php#L28-L89) | La segunda confirmación usa una copia anterior del pedido. Probar también respuestas tardías y reinicios de terminal en Buinzoo. |
| [Cupones por ubicación y canal](https://github.com/tastyigniter/ti-ext-coupons/blob/0f05c0694413e7f70b902cf8422cbc4cbfcc08db/tests/CartConditions/CouponTest.php#L81-L126) | Variar una condición a la vez. Probar además la sustitución de un artículo después de cotizar. |
| [Ingredientes compartidos y opciones](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/tests/Classes/CartManagerIngredientStockTest.php#L52-L102) y [reservas de stock](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/tests/Models/Concerns/StockReservationTest.php#L64-L136) | Validar la suma de todas las líneas y el saldo final después de repetir el pago. |
| [Pausas de disponibilidad](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/tests/Models/StockTest.php#L211-L240) y [competencia por una mesa](https://github.com/tastyigniter/ti-ext-reservation/blob/4e8f90986e539b4d27e7d359328c33558e0c23a7/tests/Classes/TableSelectionTest.php#L97-L135) | Separar el caso temporal del indefinido y simular dos operadores sobre el mismo recurso. |
| [Integración continua de Cart](https://github.com/tastyigniter/ti-ext-cart/blob/ae496489f5d6f9f920bbf68ab0a094ccebcdbaf4/.github/workflows/pipeline.yml#L1-L16) | Ejecutar automáticamente las pruebas al cambiar el código. En Buinzoo, agregar casos de reinicio en Windows e integración con la base central antes del piloto. |

**Siguiente decisión para Sistemas.** En la primera revisión con AABB y Karibu, tomar un combo real, una anulación de un plato preparado y un producto con disponibilidad limitada. Acordar quién puede pausar la venta, qué ajuste corresponde a la anulación y qué hacer con la última unidad durante un corte. Registrar responsable y decisión en el caso respectivo antes de habilitar esa regla.
