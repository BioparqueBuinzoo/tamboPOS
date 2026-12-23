# Cómo conectar tamboPOS a Getnet Chile

[Inicio](../README.md#getnet-y-cocina) · [Operación y cocina](Getnet-y-cocina.md) · [Pruebas de aceptación](Criterios.md#rt-pag-01) · [Plan de entrega](Plan-de-entrega.md) · [Borrador de respuesta a Getnet](#consultas-para-getnet-e-ionetech)

**Evaluación del 22 de diciembre de 2026 · RT-PAG-01.** Los manuales permiten diseñar los dos canales. Quedan pendientes las pruebas con el comercio de Buinzoo, la certificación y la habilitación productiva de cada uno.

**Recomendación.** Empezar las pruebas de pago por **Cloud to Cloud (C2C) en caja fija**. Getnet ofrece un simulador para ensayar las consultas antes de recibir el equipo. En paralelo, preparar la **certificación App-to-App (A2A)**. Getnet pide declarar los modelos de terminal al inicio del desarrollo y confirmarlos al terminar.

| Dónde comienza la venta | Cómo se entrega el monto | Qué hay que conseguir primero |
|---|---|---|
| [Caja Windows · C2C](#c2c-desde-la-caja) | La caja pide el cobro al servicio de tamboPOS en AWS. Este se comunica por HTTPS con Getnet Cloud, que entrega la instrucción a G-Services y a la aplicación de pagos del terminal asignado. | Acceso al ambiente de pruebas (UAT), datos del simulador y luego credenciales del comercio y POS físico de pruebas. |
| [Máquina Getnet · A2A](#app-to-app-en-el-terminal) | La APK de tamboPOS abre la aplicación de pagos en el mismo Android y recibe el resultado al recuperar el control. | Modelos, versiones y equipos de desarrollo habilitados. Preparar el [expediente ISV](#certificar-la-apk) para que Ionetech pueda probar la aplicación. |

Ambos canales forman parte de la etapa 1. La APK de cocina es independiente. Para el laboratorio conviene asignar un equipo a cada modalidad hasta que Getnet confirme si pueden compartir terminal, cómo cambiar de modo y qué ocurre con las ventas pendientes.

## Antes de enviar el monto

1. **Identificar el origen.** TI vincula empresa, local, bodega y caja o dispositivo con el comercio, sucursal y terminal de Getnet. Comprobar turno, operador, permisos y que la cuenta pertenece al local. Detener el cobro si cambió la asignación o hay otra operación en curso en esa máquina.
2. **Reservar y guardar.** El servicio común protege el saldo de la versión vigente de la cuenta y el [beneficio aplicado](Buinpass-y-descuentos.md). Guardar antes del envío el identificador del intento, canal, asignación, monto en pesos, propina separada, hora y referencias. La APK debe poder recuperar el intento tras un reinicio. Si no se puede asegurar la reserva compartida, detener el cobro integrado.
3. **Distinguir las referencias.** El intento identifica el cobro en tamboPOS. El ticket identifica la venta ante Getnet. En C2C, tamboPOS elige `customId` y Getnet Cloud asigna `idPosTxs`. El terminal genera el número de comprobante `OperationId` y devuelve el código de autorización. El folio tributario se confirma con el emisor.

**Punto que hay que acordar antes del piloto.** Ambos manuales describen `TicketNumber` como número de boleta, de hasta 24 caracteres. En caja el [DTE Monitor](DTE-Monitor.md) puede asignar el folio después de cobrar. Acordar con Getnet y Blueline si aceptan una referencia de venta disponible antes del pago o si se requiere reservar folio. Definir también qué ticket usar en pagos mixtos y nuevos intentos. Conservar los ceros iniciales y evitar inventar un folio.

## C2C desde la caja

### Preparar las pruebas con Postman

**Precaución con el archivo recibido.** La colección contiene credenciales de ejemplo y un token guardado. Ocho solicitudes, incluida **Venta**, apuntan a servicios externos de recepción de respuestas. Nueve reutilizan el mismo `customId`. Ejecutarla tal como viene puede enviar resultados fuera de Buinzoo y mezclar pruebas.

1. Trabajar con una copia privada de *Proyecto C2C UAT.postman_collection.json*. Retirar credenciales y tokens incrustados, eliminar el campo `webhook` de todas las solicitudes iniciales y sustituir los identificadores de muestra. Mantener los secretos fuera del repositorio, de espacios compartidos, de la caja y de la APK.
2. Confirmar con Implementación Getnet los datos del simulador. Dirigir las pruebas a `https://api-uat-getnet-posintegrado.ione.cl` con datos ficticios. Verificar la versión con `GET /api/version`. En Postman, obtener el token en **Auth → Comercios** y usar autorización Bearer heredada en la carpeta de operaciones.
3. Contrastar **Venta** con el manual 1.20, pp. 20–22. La colección usa `saleType` 0, ausente de la tabla de tipos 1 a 6, y omite `softwareName` y `softwareVersion`. Para una compra afecta de laboratorio usar el tipo 1 y declarar el producto y su versión. La consulta por `customId` está en el manual, pero falta en la colección.
4. Solo en el simulador, probar la consulta **Al POS** con los identificadores de la p. 73. El 1 representa una venta, el 2 una anulación, el 3 una devolución y otro valor devuelve 1007. Comprobar que solo una venta aprobada pueda saldar la cuenta. Con un POS físico usar siempre el identificador de la operación real.
5. Con el equipo físico y las credenciales UAT del comercio, iniciar **G-Services**, comprobar el indicador de escucha y salir de esa pantalla. En **GetnetApp → Configuración → Modo de integración** (o **Modo de conexión**) elegir **Cloud to Cloud**. En modo atendido se permiten acciones manuales, incluidos cierres. En desatendido el terminal espera instrucciones de caja y bloquea esas acciones. Probar el modo autorizado y controlar quién puede cerrar.

### Secuencia del servicio de pagos

El manual 1.20, p. 13, marca cinco funciones obligatorias. Las rutas de la tabla parten del dominio del ambiente elegido. En producción, el servicio de AWS conserva las credenciales del comercio.

| Función | Operación | Qué comprobar |
|---|---|---|
| Autenticar · obligatoria | `POST /api/postxs/auth` | Enviar `clientId` y `clientSecret` como formulario `x-www-form-urlencoded`. Usar el token Bearer en las operaciones. Vigencia indicada de 24 horas en UAT y 100 segundos en producción, con token nuevo por transacción. |
| Asignar y comprobar el POS | `GET /api/posdata` y `POST /api/postxs/poll` (106) | Filtrar por `idsucursal` cuando corresponda. Verificar la combinación **KeyPos** de `idTerminal`, `idSucursal` y `serialNumber` contra el equipo y la caja. Comprobar conexión con G-Services. |
| Vender · obligatoria | `POST /api/postxs/sale` (100) | Enviar KeyPos, comando, `amount` en pesos, `ticketNumber`, `printOnPos`, `saleType`, `employeeId` (hasta 4 dígitos), nombre y versión del software. Guardar `idPosTxs` en cuanto llegue. |
| Consultar al servidor · obligatoria | `GET /api/postxs/{idPosTxs}` | Buscar la operación original en Getnet Cloud. Si se perdió el identificador, usar la consulta adicional `GET /api/postxs?customId=…` (pp. 69–72). |
| Consultar al terminal · obligatoria | `POST /api/postxs/get_transaction` (99) | Indicar KeyPos e `idPosTxs` de la operación original. Hacerlo **antes** del cierre del equipo (p. 73). |
| Revisar detalle | `POST /api/postxs/details` (105) | Solicitar el listado sin imprimir y buscar la venta por ticket, terminal e importe. Sirve especialmente ante el error 2122. |
| Cerrar el terminal · obligatoria | `POST /api/postxs/close` (103) | Conciliar antes de cerrar. Con `printOnPos` en falso el cierre devuelve el detalle de ventas. El cierre elimina las operaciones almacenadas en el POS (pp. 38–42 y 73). |

**Decisión propuesta para tamboPOS.** Generar y guardar un `customId` distinto por intento de venta, de hasta 25 caracteres, antes de enviarlo. Es opcional para Getnet y permite consultar aunque se pierda la primera respuesta. El manual no garantiza que repetir una venta con esa referencia evite un segundo cargo. Tampoco muestra que la consulta por `customId` devuelva siempre el `idPosTxs`.

**Primer ensayo en modo síncrono.** Omitir por completo `webhook` para recibir el resultado en la misma solicitud. Comprobar que la conexión desde AWS soporte la espera y que la caja pueda recuperar el intento si se desconecta. Si se opta por el modo asíncrono, incluir una URL propia protegida con token, acordar la verificación del origen con Getnet y probar entregas repetidas o perdidas. La primera respuesta solo acusa el envío. El resultado llega después a esa URL (pp. 7, 22 y 67–68).

### Qué hacer cuando falta la respuesta

**Separar la respuesta de Getnet Cloud del resultado de la tarjeta.** HTTP 200 y `code` 1 pueden acompañar una instrucción enviada. Para dar por pagada la venta se necesita la [aprobación del terminal](#aplicar-el-resultado) vinculada al intento. En los ejemplos, el resultado puede venir dentro de `data.response` o directamente en `data`. Verificar ambos formatos y los nombres exactos en UAT.

| Lo que recibe tamboPOS | Actuación propuesta para la caja y el servicio |
|---|---|
| Solo acuse o `code` 2 (en proceso) | Mantener **Esperando terminal** mientras corre el plazo acordado. Si se pierde la conexión o vence la espera, mostrar **Pago por verificar** y consultar por `idPosTxs` o por el `customId` guardado. La p. 7 permite repetir la **consulta** tras 10 segundos. Limitar las consultas y derivar a Tesorería si persiste la duda. |
| `code` 0 con `errorCode` | Revisar el error del servidor por separado. Con 2100 revisar autorización. Con 2114, 2117 o 2118 corregir asociación y credenciales del equipo. Evitar que una falla de consulta libere la venta en curso. |
| 2115, servidor sin respuesta del POS | Consultar directamente al POS con el comando 99 y el identificador original. Si falta ese identificador, revisar el detalle y escalar cualquier ambigüedad. |
| 2119 o 2120, equipo ocupado. 2121, 2123 o 2124, demora o desconexión | Verificar la operación previa y la conexión. Puede llegar una aprobación tardía. Mantener reservas y bloquear otro cobro por el mismo saldo. |
| 2122, problema de conectividad | Pedir el detalle 105 y buscar el ticket. El manual permite reenviar si la venta falta en el listado. Para Buinzoo proponemos exigir evidencia de que el listado está completo, corresponde al equipo y no hubo cierre. Ante duda, conciliar sin reenvío automático. |
| 1007 del terminal, operación inexistente | Comprobar identificador e historial de cierres. Tras un cierre, la ausencia de la operación en el equipo no descarta un cargo. |

**Plazos por confirmar.** El diagrama indica 30 segundos para el acuse de G-Services, 90 para la respuesta síncrona y 200 para la asíncrona. El anexo indica 180 segundos para esta última y la guía de Postman menciona cinco minutos (pp. 5, 7, 11 y 79). Pedir los valores vigentes por ambiente. Ningún reloj local autoriza a repetir la venta.

**Paso a producción.** Solicitar la pauta de certificación C2C. Según el manual (p. 6), Getnet entrega URL y credenciales productivas tras certificar UAT. Si AWS tiene IP de salida fija, informarla para que Getnet la autorice en su firewall. Con IP variable, Getnet entrega una API-KEY adicional para todas las solicitudes. Confirmar la opción con Infraestructura y probarla antes del piloto.

## App-to-App en el terminal

Usar como referencia **APP2APP 1.41**, la versión más reciente del ZIP. Para la APK Kotlin se propone iniciar el cobro desde la pantalla de venta. Android abre la aplicación de pagos mediante un *Intent* con una acción por comando. La solicitud y el resultado viajan como JSON en el campo `params`. La aplicación de pagos gestiona la tarjeta y el PIN. Al volver a tamboPOS hay que leer el resultado incluso si Android indica cancelación (pp. 7–13).

1. **Comprobar el equipo.** Probar `MAIN_POS_DATA` (124, pp. 90–93) para contrastar comercio, sucursal, terminal, serie, modelo y versión de la aplicación de pago con la asignación de TI. Guardar el intento antes de salir de la pantalla de tamboPOS.
2. **Solicitar Venta, obligatoria.** La acción `cl.getnet.payment.action.SALE` (100) recibe `Amount`, `TicketNumber`, `PrintOnPos`, `SaleType`, `EmployeeId` y `TypeApp` 0 para una aplicación. Indicar en segundos `PlaceCardToPayTimeout` para presentar la tarjeta y `PaymentResultTimeout` para mostrar el resultado. El historial 1.37 y 1.41 exige los tiempos y el ticket, aunque la tabla de la p. 21 aún marca el ticket como opcional. Enviarlos y validar con Ionetech (pp. 6 y 21–27).
3. **Recuperar Detalle de Venta, obligatorio.** Si Android interrumpe la app, falta la respuesta o se pierde internet, recuperar el intento persistido sin relanzar la venta. El comando que el ISV llama *SaleDetails* es `cl.getnet.payment.action.SALES_DETAIL` (105). Devuelve una lista de ventas o una referencia a un archivo si se usa `shareViaFile`. Buscar una sola fila aprobada que coincida con el ticket, comercio, terminal e importe. La aprobación de la consulta solo confirma que se obtuvo el detalle. Si faltan datos o hay varias coincidencias, dejar pendiente. Getnet reserva `GET_TRANSACTION` (99) para G-Services en C2C (pp. 20 y 47–50).
4. **Realizar Cierre de Caja del terminal, obligatorio.** Usar `cl.getnet.payment.action.CLOSE` (103, pp. 43–46). Verificar el resultado y el indicador `Success`. Con `PrintOnPos` en falso se devuelve el detalle. Acordar con Finanzas quién lo ejecuta y con qué frecuencia. El ISV advierte degradación al almacenar más de 400 transacciones. Conviene vigilar el volumen y programar cierres con margen, después de resolver los pendientes.

### Boleta en la máquina

La boleta de una venta iniciada en A2A debe salir por la impresora de esa Getnet. Acordar **un único emisor** por operación con Blueline, Getnet y Contabilidad. La opción `Dte` de la venta figura desactivada por defecto. `PrintOnPos` solicita impresión en papel. Ninguna de esas opciones por sí sola demuestra que el documento tributario se haya emitido correctamente.

Si Blueline entrega el documento para imprimir en el terminal, evaluar `PRINT_SERVICE` (117), que admite texto y PDF417 y devuelve una confirmación separada por `PRINT_SERVICE_RESPONSE`. La tabla de acciones usa el prefijo `cl.getnet.c2cservice` y el ejemplo de envío usa `cl.getnet.payment` (pp. 7, 58 y 63–65). Verificar la acción válida por modelo. Probar falta de papel y recuperar el mismo folio en la máquina sin emitir otra boleta en Windows. En C2C la venta parte de la caja y sigue la ruta de su [DTE Monitor](DTE-Monitor.md).

## Aplicar el resultado

**Regla común propuesta.** Verificar el origen de la respuesta y que corresponda a la función de venta 100. Los anexos indican aprobación con `ResponseCode` 00, representado como número 0 en los ejemplos (C2C, pp. 76–77 y A2A, pp. 99–100). Comparar comercio, terminal, referencia, importe y cuenta reservada. Si falta el ticket devuelto, exigir otra correlación inequívoca validada con el proveedor. Conservar comprobante, autorización, fecha y, cuando se informe, `PaymentId` de C2C. Excluir datos de tarjeta, credenciales y respuestas completas de registros y evidencias.

| Situación | Qué ve el operador y qué se registra |
|---|---|
| Aprobación comprobada | Aplicar el pago una vez. Solo al cubrir el saldo, cerrar la cuenta y registrar venta, beneficio, inventario y pedido según el [flujo del local](Getnet-y-cocina.md). Una confirmación repetida recupera el mismo resultado. |
| Rechazo o cancelación definitivos del intento | Mantener la cuenta abierta, liberar las reservas de ese intento y permitir otro pago. |
| Resultado incompleto, discrepancia o segunda autorización distinta | Mostrar **Pago por verificar** y conservar las reservas. Bloquear el recobro por caja, APK y [Pago offline](Operacion-sin-internet.md). Tesorería contrasta la operación con Getnet y registra evidencia, decisión y responsable. |
| Pago aprobado con documento o impresión pendiente | Mantener el pago. Recuperar únicamente el trabajo afectado. El cierre del terminal, el cierre de la cuenta y la declaración ciega del turno son operaciones independientes. |

**Ejemplo para el laboratorio.** Dos cuentas distintas de $8.000 se cobran consecutivamente en la misma máquina. Se pierde el retorno de la segunda. Si el detalle solo muestra el ticket de la primera, la segunda sigue en revisión. Si luego aparece la aprobación de la segunda y se recibe otra vez al reconectar, el total final debe seguir siendo dos ventas y dos pagos por $16.000. Ejecutar el caso en cada canal antes de probar el cierre.

**Después de una venta.** La anulación de una venta aprobada usa el comprobante original (102, `refund` en C2C y `CANCELLATION` en A2A). La devolución usa autorización e importe (108, `return` en C2C y `REFUND` en A2A). Un duplicado (109) recupera un comprobante. Reservar estas acciones para el flujo autorizado, con referencia a la venta y revisión del documento por separado. Nunca anular para averiguar si se cobró.

## Certificar la APK

**Solicitud pendiente.** Según el correo, una vez cumplido el listado ISV 1.4 corresponde completar el [formulario de certificación App-to-App](https://docs.google.com/forms/d/e/1FAIpQLSe7vNxEu4PI0hoAloxHADxmQHOqb5xfTIzFbSN8mIBkifZlkA/viewform?usp=header). Google solicitó iniciar sesión para ver sus preguntas. Esta lista procede del PDF. El correo identifica a Gabriel Duerto, de Ionetech, como apoyo para la certificación. El proceso de C2C se coordina por separado con Implementación Getnet.

### Evidencias que debe reunir Buinzoo

| ISV 1.4 | Responsable propuesto | Evidencia pendiente antes de solicitar la certificación |
|---|---|---|
| 3.6 · Modelos | Sistemas | Notificación formal de los modelos al inicio y al cierre del desarrollo. A920Pro y DX8000 son los equipos citados en el marco de rendimiento. Confirmar el parque real de Buinzoo. |
| 3.1, 3.2, 3.4 y 3.9 · Entrega | Desarrollo Android | APK en modo *release* como la de producción, firma V1 verificable con `jarsigner`, librerías compiladas únicamente para `armeabi-v7a` y archivo `build.gradle` del módulo de la app para revisar dependencias. |
| 3.3 y 3.5 · Rendimiento | Desarrollo y QA | Mediciones por modelo. RAM nominal de 120 MB y máximo de 140 MB. CPU promedio nominal de 30 % y límite de 50 %. Optimizar WebView si se usa, pues el documento estima unos 60 MB adicionales. Se recomienda mantener la interfaz nativa. |
| 3.7 y 3.8 · Continuidad | Desarrollo y Tesorería | Demostrar Venta, Detalle de Venta y Cierre de Caja. Simular el cierre de la app por falta de memoria y la pérdida de conexión. Recuperar el intento al reabrir, resolverlo con el detalle y comprobar un solo pago antes de cerrar. |
| 3.10 y 3.13 · Uso | Operaciones | Manual de usuario en PDF o PPT con capturas paso a paso del flujo completo. Uno o más videos con el recorrido exitoso de cada caso que se va a certificar. |
| 3.11 y 3.12 · Laboratorio | TI | Autorizar los POS de laboratorio o entregar accesos de prueba por canal seguro. Habilitar el servicio de AWS para QA. Si se utiliza un servicio local, entregar compilación, configuración y manuales para reproducirlo. |
| 3.14 · Seguridad | Sistemas y Seguridad | Para la primera certificación, informe de *Ethical Hacking* con todos los hallazgos críticos y altos resueltos. El ISV admite hallazgos medios y bajos. |

**Aclaración de rendimiento.** La tabla de la p. 5 fija el máximo de CPU en 50 % y menciona optimización obligatoria sobre 60 %. Usar el límite de 50 % y confirmar con Ionetech el intervalo y el método de medición.

**Plazo de pruebas.** El diagrama de la p. 9 estima **entre 5 y 11 días para QA, con un promedio de 8**. No precisa si son hábiles. La agenda y la salida a producción requieren coordinación adicional.

**Aprobación y piloto.** Ionetech recibe la aplicación y ejecuta pruebas funcionales, de diseño, rendimiento y seguridad. Si hay incidencias, Buinzoo las corrige e Ionetech repite las pruebas afectadas. Tras el informe satisfactorio vienen las pruebas preproductivas con el equipo del comercio, la aprobación y firma de Getnet, la publicación en tienda y el piloto. Getnet debe autorizar el despliegue al resto de los equipos.

## Consultas para Getnet e Ionetech

**Borrador para responder en el mismo hilo**

> Buenas tardes, Gabriel y equipo de Getnet.
>
> Gracias por el material. En tamboPOS queremos cobrar desde las cajas Windows mediante C2C y desde nuestra aplicación Android en la propia máquina mediante App-to-App. Para preparar las pruebas en Buinzoo necesitamos confirmar algunos puntos.
>
> 1. ¿Cómo solicitamos el acceso UAT del comercio, los terminales de prueba y la pauta de certificación C2C? ¿Tienen una colección Postman alineada con el manual 1.20 y los tiempos vigentes por modalidad?
> 2. ¿Qué modelos y versiones admiten nuestra APK y cómo formalizamos la lista? ¿Puede un equipo alternar A2A y C2C sin perder el detalle de ventas?
> 3. Si Blueline asigna el folio después del pago, ¿qué referencia aceptan en el ticket de ambos canales? ¿Cómo se identifica cada abono de una cuenta y cómo conciliamos si se perdió el retorno y ya hubo cierre?
> 4. Para imprimir la boleta en la misma Getnet, ¿qué configuración de DTE y qué acción de impresión debemos usar si Blueline es el emisor?
> 5. Para la primera certificación de la APK, ¿qué alcance y vigencia debe tener el informe de seguridad y cómo miden el límite de CPU por modelo?
>
> Con esas definiciones podemos preparar el laboratorio y reunir las evidencias antes de ingresar la solicitud ISV. Muchas gracias.

## Fuentes revisadas

- Correo de Getnet aportado por Sistemas y *Servicio de Certificación ISV 1.4*, revisión del 28 de septiembre de 2026, pp. 4–8 (requisitos) y 9–12 (proceso y pruebas).
- *Getnet Chile - POS Integrado-20261222T025528Z-1-001.zip*. En **C2C**, *Manual de Integración C2C 1.20* del 18 de noviembre y colección *Proyecto C2C UAT*. En **A2A**, *Integración APP2APP para Aplicaciones Android 1.41* del 17 de diciembre de 2026. El ZIP también incluye la versión anterior 1.36 y los paquetes SDK y Protocolo Simplificado para otras modalidades.
- *Guía para C2C*, versión 1.0 de 2025, pasos 1 y 2 para G-Services y GetnetApp. La [descripción pública de POS Integrado de Getnet Chile](https://www.getnet.cl/posintegrado) describe la secuencia general de certificación, piloto y habilitación. Los detalles por canal provienen de los manuales entregados.
