# Getnet y cocina Android

[Resumen](../README.md) · [Conexión y certificación Getnet](Integracion-Getnet.md) · [Pruebas de aceptación](Criterios.md#ampliacion) · [Arquitectura](Arquitectura.md) · [Plan de entrega](Plan-de-entrega.md)

**Alcance solicitado para la etapa 1.** Se desarrollarán dos aplicaciones Android y un conector de pagos. Caja, terminal y cocina comparten la cuenta y el número de pedido del local. Cada componente conserva su propio estado para poder resolver fallas sin volver a vender.

| Entrega | Quién inicia | Qué debe quedar demostrado | Referencias |
|---|---|---|---|
| Getnet App to App | Operador desde la app de tamboPOS instalada en la propia máquina Getnet. | La app envía el monto a la aplicación de pagos del mismo equipo y recibe el resultado. La cuenta pertenece a un local. | RF-POS-05, RF-RES-06, RT-PAG-01 |
| Getnet C2C (Cloud to Cloud) | Cajero desde la caja POS. | El monto aparece en la máquina asignada. La respuesta vuelve a la cuenta que solicitó el pago. | RT-PAG-01, RF-POS-06, RT-PAG-03 |
| APK de cocina (KDS) | Personal de cocina y armado en un Android del local. | Se reciben pedidos confirmados en paralelo a las comandas impresas y se informa su avance. | RF-POS-04, RF-RES-02, RF-IMP-01 a 03 |

## 1. App to App en la máquina Getnet

1. TI vincula el identificador del equipo a un local autorizado. Para el turno se valida el operador, el punto de venta y la bodega de consumo. Si falta la asociación o hay conflicto con el local de la cuenta, se detiene el inicio del cobro.
2. El operador abre una cuenta del local o selecciona una existente según su perfil. Al crearla se guarda el local de origen. Un cambio posterior de asignación del dispositivo no traslada la cuenta ni su inventario.
3. La app desarrollada en Android Studio presenta el detalle y el saldo. Al tocar **Cobrar**, registra un intento y entrega el importe automáticamente a la aplicación de pago del mismo terminal. El operador no vuelve a digitarlo.
4. Al recuperar el control se valida el resultado del intento original. Una aprobación por el total cierra la cuenta, vincula el comprobante y registra una única venta contra el local. El inventario se rebaja por producto directo o por receta según la configuración vigente. Si se había reservado stock, se convierte la reserva en consumo una sola vez.
5. La boleta se imprime en la misma Getnet que originó la venta. Una reimpresión conserva la referencia original. La caja y el cierre de turno muestran esa operación con su origen móvil. En Fast Food se genera el número de pedido y se activa la distribución a cocina. En Karibu se conserva el garzón y se evita reenviar las rondas ya confirmadas.

**Ejemplo de prueba.** En el local A se venden dos porciones a $4.000 cada una. Getnet recibe $8.000. Al repetir el resultado aprobado siguen existiendo una venta de $8.000, un pago y una rebaja de 0,250 kg para una receta de 0,125 kg por porción. El local B conserva su saldo. Operar con datos de laboratorio.

**Integración documentada.** [APP2APP 1.41](Integracion-Getnet.md#app-to-app-en-el-terminal) usa una acción de Android por comando. El ISV exige Venta, Detalle de Venta y Cierre de Caja del terminal. Si se interrumpe la aplicación, recuperar el intento y buscar la venta en el detalle antes de permitir otro cobro. Notificar los modelos al inicio y al cierre del desarrollo y reunir las [evidencias de certificación](Integracion-Getnet.md#certificar-la-apk).

## 2. C2C desde una caja fija

El cajero selecciona Getnet. El POS muestra la máquina asignada al local y el servicio central envía el importe del intento a Getnet Cloud. Para la primera prueba se propone esperar la respuesta en la misma solicitud. Si se interrumpe, el servicio consulta la operación original. Ver [preparación de Postman, autenticación y consultas C2C](Integracion-Getnet.md#c2c-desde-la-caja).

```mermaid
sequenceDiagram
    participant C as Caja POS
    participant B as Servicio Buinzoo
    participant G as Getnet C2C
    participant T as Máquina asignada
    C->>B: Solicitar cobro de la cuenta
    B->>B: Reservar saldo y registrar intento
    B->>G: Enviar importe y referencia
    G->>T: Mostrar cobro al cliente
    T-->>G: Resultado del pago
    alt Respuesta válida
        G-->>B: Informar resultado del intento
        B->>B: Verificar y aplicar si fue aprobado
        B-->>C: Informar saldo y estado de cuenta
    else Respuesta perdida o ambigua
        B-->>C: Mostrar pago por verificar
        B->>G: Consultar o conciliar referencia original
        G-->>B: Devolver estado comprobado
        B-->>C: Actualizar sin repetir el cargo
    end
```

**Antes del cierre del terminal.** Revisar los intentos de esa máquina con Tesorería. Consultar primero a Getnet Cloud y, si falta la respuesta, al POS por el identificador de la operación. El cierre elimina el historial consultable en el equipo. En modo atendido se puede cerrar manualmente, por lo que el control también debe aplicarse en la máquina. Acordar el modo de cada local con Operaciones.

## 3. Una regla de cierre para ambos canales

La aplicación móvil y la caja deben aplicar la misma regla al cerrar **la cuenta del cliente**. El cierre de ventas del terminal Getnet y la declaración ciega del turno se realizan por separado.

| Situación | Acción en la cuenta | Control operativo |
|---|---|---|
| Intento creado o instrucción recibida por la máquina | Mantener abierta con pago en curso. | Bloquear otro intento sobre el mismo saldo, incluso desde el otro canal. |
| Aprobación comprobada, saldo cubierto | Registrar pago, vincular comprobante, dejar saldo cero y cerrar cuenta. | Generar la venta y sus efectos una vez. Cerrar turno y emitir el DTE son procesos separados. |
| Pago parcial permitido | Aplicar el monto autorizado al saldo. Mantener abierta por la diferencia. | Validar autorización de pagos mixtos por formato. Una respuesta con un monto inesperado va a revisión. |
| Rechazo o cancelación definitiva | Liberar el intento. Conservar la cuenta para otro medio. | Sin rebaja nueva, sin confirmación de Fast Food y sin borrar rondas ya enviadas. |
| Se pierde la respuesta o se reinicia la app | Mostrar **Pago por verificar**. Recuperar el intento persistido. | Consultar o conciliar antes de reintentar. Un vencimiento local no prueba rechazo. |
| Mensaje repetido, tardío o de otra máquina | Repetir la respuesta conocida si coincide. Retener discrepancias para conciliación. | Nunca imputar por monto o por la última cuenta abierta. Un segundo cargo distinto se escala a Finanzas. |
| Falló la emisión o la impresora después de pagar | Conservar pago y cierre de cuenta. | Retomar el documento o la impresión pendiente con su referencia. |

**Destino de facturación.** Cada PC tiene su propio [DTE Monitor](DTE-Monitor.md). Las boletas de las máquinas Getnet se imprimen directamente en la misma máquina. En App to App validar con Getnet y Blueline quién genera el documento, cómo se entrega a la impresora del terminal y cómo se recupera tras una falla, sin una segunda emisión en Windows. En C2C la venta se inicia en la caja fija. Diferenciar su documento tributario del comprobante del terminal y comprobar la ruta de impresión por canal. Aplicar el modelo declarado por cada empresa.

**[Escenario A](Operacion-sin-internet.md).** Si el PC pierde internet antes de iniciar un cobro, verificar saldo de folios y usar únicamente boleta con Pago offline. El cajero digita el monto en un terminal externo, comprueba la aprobación y registra el número del comprobante obligatoriamente. Un intento C2C, Point o App to App con resultado incierto impide cobrar ese saldo por otra vía. La aplicación no envía el Pago offline a Getnet cuando recupera la conexión.

**Datos mínimos propuestos.** Guardar `intento_id`, `canal`, `cuenta_id` y versión, `local_id`, `bodega_id`, caja o dispositivo, turno, operador, terminal Getnet, monto CLP, propina separada cuando aplique, referencia y código de resultado del proveedor, estado e instantes. El adaptador obtiene los datos de correlación del mensaje o del intento persistido. No almacenar datos de tarjeta. Validar el origen de la respuesta por el mecanismo del proveedor.

**Aplicación única.** Reservar en el servicio común el saldo antes de instruir el cobro. Comprobar cuenta, versión, terminal, referencia e importe. En una transacción guardar el pago, el nuevo saldo y, al saldar la cuenta, el evento de venta con su identificador. Publicar desde una cola persistente. Usar claves únicas por venta y componente de inventario, y por trabajo de impresión. Una confirmación tardía recorre la misma operación. Si un dispositivo no puede asegurar esa reserva compartida, se impide el inicio concurrente de cobros integrados hasta recuperar el control.

**Karibu.** Distinguir el cierre automático de una cuenta con pago integrado de la declaración ciega de caja. Mantener el procedimiento manual del RFP para pagos externos en mesa, con comprobante y cierre por cajero. Acordar qué perfiles pueden iniciar el cobro integrado en mesa, cómo se atribuye al cajero y cómo se separan propina y descuento. La app de cocina nunca cobra.

## 4. APK de cocina en paralelo a la impresión

**Cocina en tamboPOS.** El acceso previsto es `kds.tambopos.app`. El [selector](tamboPOS-Portal-y-accesos.md#selector) identifica el restaurante y la estación. Un perfil exclusivo de cocina puede visualizar y actualizar pedidos dentro de su ámbito. El cobro requiere el acceso correspondiente en AABB o Restaurante.

La pantalla de Cocina y la APK Android deben presentar el mismo pedido confirmado. Si un operador ya lo marcó como preparado, una vista atrasada debe recuperar el estado vigente y evitar una segunda preparación. La comanda impresa continúa como respaldo.

Cada dispositivo se registra con local, estación y permisos. La pantalla presenta número de pedido o mesa, hora, tiempo transcurrido, ronda, cantidades, preparaciones, extras, exclusiones y observaciones. El operador solo ve pedidos de su local y estación. La tarjeta de un pedido confirmado ofrece **Iniciar preparación** y, tras ese paso, **Marcar preparado**.

```mermaid
flowchart TD
    F["Fast Food: cuenta pagada"] --> D["Distribuir pedido confirmado"]
    K["Karibu: ronda confirmada"] --> D
    D --> I["Imprimir comandas configuradas"]
    D --> Q["Enviar a la APK por estación"]
    Q --> P["En preparación"]
    P --> L["Preparado"]
    L --> A{"¿Todas las estaciones listas?"}
    A -->|Sí| V["Informar preparado al local"]
    A -->|Faltan partidas| E["Mantener pedido en preparación"]
```

| Operación | Evento que habilita la cocina | Resultado esperado |
|---|---|---|
| Fast Food | Confirmación de pago completo de la venta, fija o móvil. | Un pedido digital por estación, una copia impresa de cocina y dos de armado. Las copias no crean preparaciones nuevas. |
| Karibu | Garzón confirma una ronda antes del cobro. | Cada estación recibe solo los ítems que le corresponden. Una segunda ronda agrega sus ítems. Cobrar no reenvía platos. |
| Venta de Retail sin preparación | Venta registrada sin ruta de cocina. | Se registra la venta y se rebaja el artículo. No se muestra en la APK. |

### Comunicación con el local

La app y la caja publican los pedidos conectados en AWS. La APK Android consulta la lista activa por estación y confirma transiciones. La cola de impresión es independiente. En el escenario A las cajas no se coordinan entre sí. Durante un corte se opera con comandas impresas en las estaciones alcanzables. Si una térmica depende de la red local, probar por separado la caída de internet y la caída de esa red. Al volver la conexión, conciliar el trabajo completado con papel antes de ofrecerlo de nuevo en pantalla.

| Operación interna propuesta | Datos y resultado |
|---|---|
| Sincronizar estación | Local y estación autorizados, cursor de cambios y lista de pedidos pendientes. Reconciliar con trabajos ya terminados. |
| Entregar pedido confirmado | `evento_id`, `pedido_id`, `ronda_id`, `estacion_id`, `version`, hora y líneas. Un reenvío no agrega otra tarjeta. |
| Avanzar preparación | Aceptar `CONFIRMADO → EN PREPARACIÓN → PREPARADO` con versión esperada, operador, equipo y hora. Repetir una acción ya aplicada devuelve el mismo resultado. |
| Actualizar caja y armado | Propagar el avance al local. Propuesta para varias estaciones, marcar preparada la ronda cuando todas las partidas requeridas estén listas. |
| Recuperar conexión | Mostrar señal de desconexión, conservar acciones locales pendientes y sincronizarlas por identificador. Ante conflicto mostrar el estado vigente, sin retroceder ni preparar dos veces lo trabajado con papel. |

**Validación en terreno.** Desconectar una tablet, reimprimir una comanda, completar un pedido con papel y recuperar la pantalla. Cocina debe poder reconocer lo ya preparado con un registro auditado. Acordar con Operaciones quién resuelve anulaciones, cambios de una ronda iniciada y pedidos terminados durante un corte. El estado de cocina no modifica por sí solo el pago ni el stock.
