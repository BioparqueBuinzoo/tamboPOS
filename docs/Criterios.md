# Criterios de aceptación por requisito

[Volver al README](../README.md) · [Arquitectura](Arquitectura.md) · [Plan de entrega](Plan-de-entrega.md)

**43 filas revisadas del RFP.** Se mantienen las 41 de base y se identifican las dos inserciones de Word. Las pruebas y las áreas de validación son propuestas. Se agregan 15 casos de cobro, cocina y bodegas, 12 de beneficios, 8 de facturación y 8 de contingencia y capacidad. Estos escenarios de prueba no cambian la numeración del RFP. Los ensayos usan ejemplos ficticios salvo el extracto de la solicitud 6629.

| Etapa | Funcionales | Técnicos | Filas | Inserciones en Word |
|---|---:|---:|---:|---:|
| 1 | 25 | 11 | 36 | 1 |
| 2 | 4 | 3 | 7 | 1 |
| **Total** | **29** | **14** | **43** | **2** |

En cada prueba, conservar versión, fecha, local, equipo, datos de entrada, resultado observado, entorno real o simulado, evidencia y nombre de quien acepta. Incluir esas referencias en el ticket. Si un requisito se divide entre entregas, mantener el mismo código en todas las historias hasta validar el flujo completo.

## Índice de pruebas

- [Portal e inicio de sesión de tamboPOS](#accesos)
- [Diez escenarios de diseño derivados de TastyIgniter](#casos-restaurante)
- [Continuidad de beneficios y ampliaciones del RFP](#beneficios-pos)
- [Contingencia y capacidad](#pruebas-offline)
- [Ampliación de etapa 1](#ampliacion)
- [Venta y caja](#grupo-pos)
- [Salón de Karibu](#grupo-res)
- [Inventario, recetas y producción](#grupo-inv)
- [Costos, kardex y rentabilidad](#grupo-cos)
- [Impresión y ruteo de comandas](#grupo-imp)
- [Beneficios y canjes](#grupo-des)
- [Nube y continuidad](#grupo-arq)
- [Documentos tributarios](#grupo-dte) y [pruebas de DTE Monitor](#pruebas-monitor)
- [Medios de pago](#grupo-pag)
- [Softland](#grupo-erp)
- [Conexiones con BUK y la ticketera](#grupo-int)

<a name="accesos"></a>

## Portal e inicio de sesión de tamboPOS

Los [12 casos ACC-01 a ACC-12](tamboPOS-Portal-y-accesos.md#pruebas) complementan las pruebas del RFP. Para cada caso registrar perfil de prueba, local, estación, equipo, opciones mostradas, opción elegida y resultado. Excluir datos personales y credenciales.

| Casos | Qué se demuestra | Responsable propuesto |
|---|---|---|
| ACC-01 a ACC-05 | Ingreso directo, selector, cuenta sin asignar, restricción por local y agrupación de permisos. | Sistemas y Operaciones |
| ACC-06 a ACC-09 | Denegación por enlace directo, permiso retirado, servicio no disponible y restricción de estación. | Desarrollo y responsable de cocina |
| ACC-10 a ACC-12 | Corte con turno activo, cambio de cuenta y acceso desde la portada en móvil y escritorio. | Soporte y usuarios piloto |

El [modelo local](../pruebas/test_accesos.py) comprueba las decisiones de selección de los nueve primeros casos. La demostración completa requiere el portal y los clientes de prueba, incluidos la caja Windows y el dispositivo Android.

<a name="casos-restaurante"></a>
## Escenarios de restaurante y caja

[Procedimiento y resultado esperado de TI-01 a TI-10](TastyIgniter-practicas-POS.md#5-qué-llevar-a-las-demostraciones) · [Ejemplos ejecutables](../pruebas/test_restaurante.py) · [Responsables por hito](Plan-de-entrega.md#plan-restaurante)

Son ensayos complementarios de diseño. Se conserva la numeración y el alcance del RFP. AABB, Karibu e Inventario deben validar las reglas propuestas sobre disponibilidad temporal, mermas y productos críticos en contingencia.

| Casos | Referencias relacionadas | Evidencia de la demostración |
|---|---|---|
| TI-01 y 02 | BEN-07 y 08, C2C-02, A2A-03 | Dos cotizaciones del mismo bruto y un solo cobro sobre el neto vigente. |
| TI-03 a 05 | RF-POS-03, RF-INV-02, RF-COS-01 | Cantidad por insumo y porción, reserva y saldo tras una pausa por local. |
| TI-06 y 07 | RF-IMP-01 y 03, KDS-01 y 02, OFF-07 | Tarjetas por estación, trabajos físicos, reimpresión y secuencia de estados. |
| TI-08 y 09 | RF-RES-01 y 02, RF-IMP-02, KDS-03 | Dos rondas sin duplicados y una corrección trazable a una línea ya preparada. |
| TI-10 | RT-ARQ-02, OFF-06 | Dos operaciones distintas conservadas, sus reenvíos y el faltante por conciliar. |

<a name="pruebas-offline"></a>
## Contingencia y capacidad

[Escenario A](Operacion-sin-internet.md) · RF-POS-06, RT-ARQ-02, RT-DTE-01 y 02, RT-PAG-03 y RT-ERP-01. En M1 se simulan dependencias. M2 y M3 comprueban terminal, impresoras y emisor. Confirmar carga antes del piloto.

| Caso | Procedimiento | Condición de aceptación |
|---|---|---|
| OFF-01 | Aislar dos PC Windows de AWS y entre sí. Probar boleta, factura, pago integrado y Pago offline. | Solo boleta con Pago offline. Cada PC mantiene precios y saldos propios. No se espera al otro para vender. |
| OFF-02 | Registrar $7.000 en terminal externo. Intentar cerrar con comprobante vacío, luego con `000123`. | Un bloqueo inicial, referencia completa en texto y un solo pago externo confirmado. No se suma a efectivo. |
| OFF-03 | Perder la respuesta de C2C y pasar a contingencia. Después repetir con una aprobación externa sin comprobante disponible. | El intento previo incierto impide un segundo cargo. Si hay aprobación, preservar el caso y recuperar la referencia sin volver a cobrar. |
| OFF-04 | Simular un folio disponible y dos intentos concurrentes en la misma caja. Reiniciar y probar en otra con su propio rango. | Un único intento autorizado en la primera. Al agotar el saldo, un intento nuevo se detiene antes de cobrar. La segunda conserva su saldo. |
| OFF-05 | Simular horas transcurridas con folios suficientes y agotamiento rápido con tráfico alto. Probar alerta, restricción de vigencia, reposición y cambio de disco. | Solo el saldo válido y verificable habilita nuevas boletas. No hay un tope de horas ni reutilización de rangos restaurados. |
| OFF-06 | Reiniciar tras entregar el TXT. Perder un acuse de AWS. Reenviar dos veces e introducir un comprobante repetido. | Una venta y sus efectos una vez. La misma referencia con datos distintos genera revisión. El terminal no recibe otra orden. |
| OFF-07 | Vender en Fast Food con cocina Android aislada y comandas impresas. Recuperar el servicio. Comprobar una mesa de Karibu durante otro corte. | Evitar doble preparación, identificar caja de origen y conservar la mesa bajo una caja responsable. |
| OFF-08 | Simular 68 cajas a 10 ventas/min por 15 min. Luego probar 20.400 atrasadas más 6.800 nuevas en 10 min como objetivo de estrés independiente. | En el primer ensayo, conciliar 10.200 ventas. En el segundo, 27.200 sin pérdida ni doble registro. Medir el tiempo real de recuperación y los percentiles de latencia. |

<a name="ampliacion"></a>
## Ampliación de etapa 1

Los siguientes identificadores son casos de aceptación adicionales. Mantener el código del RFP en el ticket y marcar el caso solo después de registrar la evidencia. Las comprobaciones locales del contrato y de los datos son preparatorias.

### Cobros Getnet y operación de cocina

[Flujos, datos y contingencias](Getnet-y-cocina.md) · [Conexión y certificación Getnet](Integracion-Getnet.md). Operaciones y Finanzas reciben los pagos. AABB y Karibu validan la APK con el equipo de cocina. TI confirma identificación y recuperación de los dispositivos.

| Caso | Hito y referencia | Acción de prueba | Resultado exigido |
|---|---|---|---|
| A2A-01 | M2 · RF-POS-05, RT-PAG-01 | Desde un terminal asignado al local A, abrir una cuenta e intentar seleccionar otra del local B. | Solo se cobra la cuenta del local A. Se conserva operador, turno, local y bodega. El monto se entrega automáticamente a la app de pago. |
| A2A-02 | M2 y M5 · RF-INV-02, RF-POS-04 | Vender dos porciones por $8.000 desde la máquina. Repetir dos veces la aprobación. | Un pago de $8.000, una cuenta cerrada, una venta y una rebaja de 0,250 kg para la receta de prueba. Ningún consumo en el otro local. |
| A2A-03 | M2 y M6 · RT-PAG-01, RF-RES-05 y 06 | Interrumpir la app al pagar una mesa y reabrirla. Conciliar por referencia. | El intento sobrevive. Solo la confirmación completa cierra la cuenta. Se conservan garzón, descuento y propina. Las rondas no se reimprimen. |
| C2C-01 | M2 · RT-PAG-01 | Desde caja enviar $8.000 al equipo asignado, con otro terminal activo en paralelo. | Solo el equipo elegido recibe la instrucción. Una respuesta de otro terminal o por otro importe exige revisión y no cierra la cuenta. |
| C2C-02 | M2 · RF-POS-06, RT-PAG-03 | Probar primero un rechazo definitivo y luego un corte después de que la máquina haya cobrado. | El rechazo permite otro intento. Ante la duda se bloquea recobrar incluso por App to App o manual. La aprobación tardía se aplica una vez. |
| C2C-03 | M2 y M3 · RT-PAG-01, RT-DTE-01 | Repetir la respuesta aprobada de una venta cuyo DTE sigue pendiente. | Saldo cero, un pago y una venta. Se recupera el DTE por separado. El cuadre y la ETL conservan una sola referencia. |
| KDS-01 | M5 · RF-POS-04, RF-IMP-01 | Iniciar un combo, rechazar el pago y aprobar el segundo intento. | Antes del pago no hay pedido. Después aparecen una tarjeta por estación, una copia de cocina y dos de armado con el mismo número. |
| KDS-02 | M5 · RF-IMP-03 | Iniciar y terminar un pedido desde dos equipos. Cortar la red y repetir los eventos al reconectar. | CONFIRMADO → EN PREPARACIÓN → PREPARADO. Se registran operador, estación y horas. No hay retroceso, preparación duplicada ni cambios en otro local. |
| KDS-03 | M6 · RF-RES-02, RF-IMP-02 | Pedir dos rondas para estaciones distintas. Desconectar una impresora y luego cerrar la cuenta. | La APK recibe solo las partidas pertinentes de cada ronda antes del cobro. La estación sana continúa. Cerrar no crea nuevos trabajos. |

### Bodegas e inventario

[Traspasos](Traspasos.md) · [Entradas desde el ERP](Entradas-Softland.md). Supply Chain valida cantidades y saldos, Finanzas comprueba costos y TI conserva las trazas del emisor, el receptor y la tabla intermedia.

| Caso | Hito y referencia | Acción de prueba | Resultado exigido |
|---|---|---|---|
| TRA-01 | M4 · RF-INV-04 y 05 | Crear, enviar, escanear y preparar una solicitud. Intentar recibir antes de despachar y luego completar las cinco transiciones válidas. | Se rechaza el salto. Se registran las dos bodegas, el responsable y la hora de cada transición. Se obtienen salida y entrada únicas. |
| TRA-02 | M4 · RF-INV-04 | Buscar, filtrar y exportar la solicitud 6629. Comparar con el extracto de 19 campos. | 42 detalles, 19 indicadores de despacho, ninguno de recepción. Comprobantes con ceros iniciales y cantidades originales sin forzar una unidad. |
| TRA-03 | M4 · RF-INV-04, RT-ERP-03 | Desde 20 kg de origen y 2 kg de destino, solicitar 10 kg, despachar 9,50 kg, recibir 9,25 kg y repetir el acuse. | 10,50 kg en origen, 11,25 kg en destino y 0,25 kg en tránsito pendiente. Total 22 kg. Una recepción sin duplicados. |
| ENT-01 | M4 · RT-ERP-02 | Usar login y X-Token. Enviar la misma guía y línea de prueba a las sucursales 91 y 38, además de otra línea a la 91. | Tres claves distintas y movimientos en las bodegas correctas. Verificar folio, costo, unidad, fecha, cantidad y acuse por fila. |
| ENT-02 | M4 · RT-ERP-02, RF-INV-06 | Con 10 kg iniciales, aplicar 1,25 kg. Perder la respuesta después de guardar y repetir antes de marcar la interfaz. | Stock de 11,25 kg, un movimiento, un efecto sobre costo y acuse recuperado. Se marca Y y fecha de carga. Un reenvío con datos distintos queda en revisión. |
| ENT-03 | M4 · RF-COS-01, RT-ERP-02 | Probar SKU sin unidad, token vencido, costo 1450,75 y misma clave con cantidad distinta. Comparar SQL Server, MySQL, JSON y POS. | Registrar pérdida de precisión si ocurre. Los rechazos por conflicto o falta de mapeo no deben marcar Y. Conciliar la política de redondeo antes del corte. |

**Criterio de salida.** Adjuntar por prueba el resultado real y el esperado, la referencia de pago o de movimiento, el saldo o estado antes y después y la aprobación del área. No incluir contraseñas, tokens ni datos de tarjeta.

<a name="beneficios-pos"></a>
## Continuidad de beneficios y ampliaciones del RFP

[Decisión de integración](Buinpass-y-descuentos.md) · [Perfil propuesto para el POS](../contratos/beneficios.openapi.json)

**Referencias.** RF-DES-01 y 02, RT-INT-01 y 02, RF-RES-03 y 05, RT-PAG-01 y 02, RT-ERP-01. Probar BEN-01 a BEN-11 antes del primer corte al que aplique cada beneficio. BEN-12 corresponde a la ampliación mensual de M8. El canje de alimentos ya pagados en la web mantiene sus propias reglas en RF-DES-03 y RT-INT-03.

| Caso | Situación | Evidencia de aceptación |
|---|---|---|
| BEN-01 | Emitir una solicitud de tres entradas de colaborador, sin registrar el ingreso. | Tres tickets y una orden compartida. Aunque existe el código de visita, la emisión sola no activa el descuento 103. |
| BEN-02 | Registrar un consumo elegible 125 y repetir su lectura. Probar además 230, un canal ajeno y una orden no pagada con las reglas iniciales. | El motor reconoce solo las combinaciones válidas. Persiste el mismo beneficio para la misma regla, RUT y día sin duplicarlo. El historial separa orden, ingreso y compra. |
| BEN-03 | Consultar 106 y 107 con padrón vigente, una persona bloqueada y otra sin visita. Simular fallo de sincronización del día. | Se respeta la asignación de cada local y el bloqueo. El beneficio recurrente no depende del ingreso. Un padrón desactualizado no genera nuevos beneficios diarios. |
| BEN-04 | Probar pase anual, Padrinos y Araucana con distintos perfiles de comprador y visitante. Revisar Cumpleaños contra su configuración vigente. | Se usa el perfil correcto y, cuando aplica, el producto generador. Una referencia de otra persona no autoriza el descuento. Verificar también la alternativa de pasaporte habilitada. |
| BEN-05 | Crear un beneficio manual futuro y un recurrente con excepción individual. Solicitar el retiro primero para una sucursal y luego globalmente. | Habilitación en la fecha y sucursal correctas. Se respeta la excepción. La revocación impide nuevas reservas. Una operación ya cobrada se concilia sin borrar el historial. |
| BEN-06 | Con un uso disponible, dos locales o caja y App to App intentan reservarlo a la vez. Repetir la petición ganadora y otra con igual clave e importe distinto. | Solo una reserva válida. El reenvío idéntico devuelve la misma referencia y el cambio de contenido produce conflicto. El perdedor revisa el total antes de cobrar. |
| BEN-07 | Cotizar el 30 % sobre $10.000. Cambiar el producto o importe antes de pagar y probar también la precuenta en Karibu. | Se invalida la cotización anterior. Si el nuevo producto no califica se elimina la rebaja. El garzón no adquiere permiso para aplicar descuentos. |
| BEN-08 | Cobrar $7.000 netos desde Getnet. Perder la respuesta, intentar liberar y recuperar la aprobación dos veces. En otra cuenta probar rechazo definitivo. | El pago incierto mantiene la reserva. Un uso y una venta al confirmar. El rechazo definitivo permite liberar. Verificar que el paso de medianoche no descarta la primera reserva. |
| BEN-09 | Registrar con la boleta pendiente. Completarla después y repetir el envío. Probar monto de descuento cero y sucursales con folios iguales. | Historial con venta, operador y boleta correctos. El DTE tardío no suma un uso. Revisar montos cero. Los $3.000 rebajados no forman parte de los pagos de $7.000. Verificar Boffice y aviso único cuando corresponda. |
| BEN-10 | Probar anulación de entrada antes y después de la quema, devolución total de una venta y repetición de una nota de crédito. | Se distinguen restitución de entrada, revocación de beneficio y reversa del uso. Conservar autorizaciones y aplicar una sola vez la política de restitución aprobada. |
| BEN-11 | Simular una sucursal Restô caída durante el corte con uso reciente. Reintentar el retiro y ensayar la vuelta atrás. | Se postergan los cupos compartidos sin conciliar. Verificar porcentaje anterior en cero y saldo trasladado antes de abrir el nuevo canal. Un retorno respeta los usos ya confirmados. |
| BEN-12 | Agotar la regla mensual aprobada, cruzar la medianoche de fin de mes en Chile y revisar los saldos diarios y anuales. | Se reinicia solo el contador definido, sin alterar el cupo anual de entradas, duplicar reservas pendientes ni regalar usos por sucursal. |

En cada caso adjuntar identificadores de prueba, hora, local, versión, detalle de la reserva, venta y comprobante cuando apliquen. El responsable del beneficio acepta la elegibilidad. Operaciones confirma el flujo de caja. Finanzas valida descuentos y pagos. Usar datos ficticios y ocultar identificadores personales en las capturas.

<a name="grupo-pos"></a>
## Venta y caja

RFP, sección 4.1. Etapa 1.

<a name="rf-pos-01"></a>

### RF-POS-01 · Venta en pantalla

**Hito M1.** Vender desde caja con el perfil Cajero en los tres formatos.

**Prueba propuesta.** Con el mismo artículo habilitado en los tres locales de prueba, cada venta conserva su caja, local, turno, cajero, cantidad y precio vigente.

**Validación sugerida.** Operaciones.

<a name="rf-pos-02"></a>

### RF-POS-02 · Devoluciones y notas de crédito

**Hito M3.** Exigir autorización de Supervisor y ajustar el inventario cuando corresponda.

**Prueba propuesta.** El cajero solo no puede completar el ajuste. Tras la autorización quedan vinculados la venta de origen, el supervisor, el documento y el movimiento de stock aplicable. Repetir la solicitud no duplica el ajuste.

**Validación sugerida.** Finanzas.

<a name="rf-pos-03"></a>

### RF-POS-03 · Combos y venta adicional

**Hito M5.** Configurar menús, extras, opciones con o sin ingredientes y sugerencias en pantalla.

**Prueba propuesta.** Quitar un ingrediente, aceptar un extra pagado y rechazar otra sugerencia. El total cobra el extra una vez y la comanda muestra la composición final.

**Validación sugerida.** AABB.

<a name="rf-pos-04"></a>

### RF-POS-04 · Pedido de mesón

**Hito M5.** Liberar la comanda al confirmar el pago y entregar al cliente su número de pedido destacado.

**Prueba propuesta.** Un pago rechazado no envía el pedido. Al confirmar, cocina y armado reciben el mismo número que figura destacado en el comprobante del cliente.

**Validación sugerida.** AABB.

<a name="rf-pos-05"></a>

### RF-POS-05 · Corta filas en mesón

**Hito M5.** Tomar pedidos en un terminal Getnet y aplicar el mismo ruteo que en caja.

**Prueba propuesta.** El operador registra el pedido móvil. Tras confirmar el pago, se emiten las copias configuradas y el pedido aparece una sola vez en el cierre.

**Validación sugerida.** AABB y TI.

<a name="rf-pos-06"></a>

### RF-POS-06 · Continuidad de venta

**Hito M2.** Vender sin internet solo con boleta, medio Pago offline y número de comprobante de una máquina externa.

**Prueba propuesta.** Simular la pérdida de la integración antes del cobro. La caja exige la referencia del comprobante externo, conserva la venta tras reiniciar y la sincroniza una vez. Un intento incierto sigue pendiente.

**Validación sugerida.** Tesorería.

<a name="rf-pos-07"></a>

### RF-POS-07 · Cierre ciego

**Hito M1.** El cajero declara el efectivo contado y Finanzas compara el teórico con lo declarado y entregado.

**Prueba propuesta.** Con fondo de $20.000 y una venta en efectivo de $8.000, el cajero declara $27.500 sin ver el esperado. Finanzas ve $28.000 esperados y un faltante de $500. El fondo no se suma a las ventas.

**Validación sugerida.** Finanzas.


<a name="grupo-res"></a>
## Salón de Karibu

RFP, sección 4.2. Etapa 1.

<a name="rf-res-01"></a>

### RF-RES-01 · Mapa del salón

**Hito M6.** El garzón abre mesas y distingue las libres de las ocupadas.

**Prueba propuesta.** Dos garzones intentan abrir la misma mesa. Se conserva una cuenta activa y ambos ven su estado al actualizar.

**Validación sugerida.** Karibu.

<a name="rf-res-02"></a>

### RF-RES-02 · Comanda incremental

**Hito M6.** Enviar sucesivas rondas a las estaciones correspondientes antes del cobro.

**Prueba propuesta.** Enviar dos platos y agregar un postre. La segunda ronda imprime solo el postre en su estación y la cuenta conserva los tres ítems.

**Validación sugerida.** Karibu y Cocina.

<a name="rf-res-03"></a>

### RF-RES-03 · Precuenta y descuentos

**Hito M6.** El garzón emite la precuenta y el cajero puede aplicar el descuento autorizado.

**Prueba propuesta.** Una precuenta sin descuento refleja los consumos. El garzón no puede alterar el precio. La versión descontada identifica al cajero y el nuevo total.

**Validación sugerida.** Karibu y Finanzas.

<a name="rf-res-04"></a>

### RF-RES-04 · Cobro en mesa

**Hito M6.** Registrar el cobro no integrado en modo calculadora y remitir pago y precuenta a caja.

**Prueba propuesta.** El garzón entrega la referencia del pago y la precuenta. La cuenta sigue pendiente de cierre en caja y no se genera otra solicitud de pago.

**Validación sugerida.** Karibu.

<a name="rf-res-05"></a>

### RF-RES-05 · Cierre por garzón

**Hito M6.** Cerrar en caja a nombre del garzón y separar propina y descuento.

**Prueba propuesta.** Para $20.000 de consumo, $2.000 de descuento y $1.500 de propina, caja registra $18.000 de venta y $1.500 de propina. Se identifican garzón y cajero.

**Validación sugerida.** Karibu y Finanzas.

<a name="rf-res-06"></a>

### RF-RES-06 · Pedido móvil de salón

**Hito M6.** Tomar pedidos desde Getnet y emitir las comandas de la mesa por estación.

**Prueba propuesta.** Agregar una segunda ronda desde el terminal. La cuenta abierta recibe los ítems nuevos sin reenviar los anteriores ni exigir el pago anticipado.

**Validación sugerida.** Karibu y TI.


<a name="grupo-inv"></a>
## Inventario, recetas y producción

RFP, sección 4.3. Etapa 1.

<a name="rf-inv-01"></a>

### RF-INV-01 · Maestro de artículos

**Hito M4.** Distinguir artículos de compra, venta y compra/venta.

**Prueba propuesta.** Dar de alta un artículo de cada tipo. Solo se ofrecen para venta los tipos habilitados y se respeta la unidad definida.

**Validación sugerida.** Inventario.

<a name="rf-inv-02"></a>

### RF-INV-02 · Recetas e ingredientes

**Hito M5.** Rebajar los insumos según la receta asociada al producto vendido.

**Prueba propuesta.** Con una receta de 0,125 kg por porción, vender dos porciones descuenta 0,250 kg. Reprocesar la venta mantiene una única rebaja.

**Validación sugerida.** Inventario y AABB.

<a name="rf-inv-03"></a>

### RF-INV-03 · Producción y traslado

**Hito M5.** Registrar el producto terminado donde se produce y transferirlo al local de destino.

**Prueba propuesta.** Producir diez unidades en Palafito y recibir cuatro en Doña Marce. Sin saldo inicial ni merma, quedan seis en origen y cuatro en destino, con sus movimientos vinculados.

**Validación sugerida.** Producción y Bodega.

<a name="rf-inv-04"></a>

### RF-INV-04 · Transferencias entre bodegas

**Hito M4.** Conservar los cinco estados, responsables, observaciones y cantidades por línea.

**Prueba propuesta.** Solicitar 10 kg, despachar 9,5 kg y recibir 9,25 kg. Cada transición registra usuario y hora. Se muestran por separado 0,5 kg no despachados y 0,25 kg de diferencia en recepción.

**Validación sugerida.** Supply Chain.

<a name="rf-inv-05"></a>

### RF-INV-05 · Red de bodegas

**Hito M4.** Gestionar las bodegas centrales, la de producción y las de cada local.

**Prueba propuesta.** Desde el catálogo de bodegas validado, transferir entre central y local. Solo cambian los saldos de las ubicaciones involucradas y queda un identificador de traslado.

**Validación sugerida.** Supply Chain.

<a name="rf-inv-06"></a>

### RF-INV-06 · Recepciones automáticas

**Hito M4.** Actualizar el disponible al recibir mercancía y vincular el ingreso con sus consumos. **Incluido por solicitud de Sistemas.**

**Prueba propuesta.** Con 10 kg iniciales, ingresar 1,25 kg desde Softland y repetir el envío. Deben quedar 11,25 kg. Tras consumir 0,25 kg quedan 11 kg y se puede rastrear el origen.

**Validación sugerida.** Bodega y TI.


<a name="grupo-cos"></a>
## Costos, kardex y rentabilidad

RFP, sección 4.4. Etapa 1.

<a name="rf-cos-01"></a>

### RF-COS-01 · Kardex valorizado

**Hito M4.** Calcular costo promedio ponderado y conservar el valor a la fecha de cada movimiento.

**Prueba propuesta.** Dos unidades a $1.000 y tres a $1.500 dejan cinco unidades a $1.300 de promedio. Consultar la fecha anterior al segundo ingreso conserva el costo de $1.000.

**Validación sugerida.** Contabilidad.

<a name="rf-cos-02"></a>

### RF-COS-02 · Costo por local

**Hito M4.** Consultar costo de cada producto por local y fecha.

**Prueba propuesta.** Cargar movimientos distintos en dos locales. El informe de cada uno coincide con su kardex a la fecha de corte y no mezcla saldos.

**Validación sugerida.** Contabilidad.

<a name="rf-cos-03"></a>

### RF-COS-03 · Rentabilidad por producto

**Hito M5.** Cruzar el precio de venta con el costo histórico de compra o receta en cada local.

**Prueba propuesta.** Para un artículo directo y otro elaborado, reproducir el margen con los costos y la receta de la fecha. Una compra posterior no modifica el cálculo histórico.

**Validación sugerida.** Contabilidad y Control.


<a name="grupo-imp"></a>
## Impresión y ruteo de comandas

RFP, sección 4.5. Etapa 1.

<a name="rf-imp-01"></a>

### RF-IMP-01 · Impresión en Fast Food

**Hito M5.** Emitir una copia en cocina y dos en el mesón de armado.

**Prueba propuesta.** Un pedido pagado produce tres impresiones en dos impresoras con un único número de pedido. Reprocesar la confirmación no crea otro juego de copias.

**Validación sugerida.** Cocina y Armado.

<a name="rf-imp-02"></a>

### RF-IMP-02 · Impresión en Karibu

**Hito M6.** Distribuir platos y menús en paralelo a armado y a las estaciones configuradas.

**Prueba propuesta.** Una ronda con parrilla, plato frío y postre llega a cada estación con sus ítems. Armado recibe la vista convenida y el fallo de una impresora no repite las otras.

**Validación sugerida.** Cocina de Karibu.

<a name="rf-imp-03"></a>

### RF-IMP-03 · Reglas de impresión

**Hito M5.** Permitir a TI configurar impresoras por local, caja y categoría.

**Prueba propuesta.** Cambiar la ruta de una categoría para una sola caja. El pedido de control va al nuevo destino y otra caja mantiene su ruta. El cajero no puede modificarla.

**Validación sugerida.** TI.


<a name="grupo-des"></a>
## Beneficios y canjes

RFP, sección 4.6. Etapa 2.

<a name="rf-des-01"></a>

### RF-DES-01 · Beneficio de colaboradores

**Hito M8.** Aplicar el cupo mensual por colaborador definido en el RFP una vez acordada su relación con las reglas vigentes. Probar antes del corte los beneficios actuales de cada local.

**Prueba propuesta.** Con un uso disponible, dos intentos simultáneos consumen como máximo ese uso. Con beneficio vencido o cupo agotado, la venta se mantiene sin descuento.

**Validación sugerida.** Personas y Finanzas.

<a name="rf-des-02"></a>

### RF-DES-02 · Pases, padrinos y empresas

**Hito M9.** Validar por QR la vigencia del beneficio en la ticketera.

**Prueba propuesta.** Probar un pase vigente, un padrino vencido y un evento habilitado. Solo se aplican los beneficios válidos para la orden y el perfil que corresponda.

**Validación sugerida.** Comercial.

<a name="rf-des-03"></a>

### RF-DES-03 · Canje de compra web

**Hito M9.** Generar la venta gastronómica al validar el QR de una compra ya pagada, sin medio de pago en caja.

**Prueba propuesta.** Un canje válido genera una venta asociada a la compra web sin otro cobro ni medio de pago. Repetir el QR o leerlo en dos cajas no duplica la entrega ni el ingreso.

**Validación sugerida.** Ticketera y Finanzas.

<a name="rf-des-04"></a>

### RF-DES-04 · RUT asociado a la orden

**Hito M9.** Solicitar el RUT y vincularlo a la orden para consultas históricas según la regla que se apruebe. **Código provisional.** En Word figura como RF-DES-03, en una fila añadida para el RUT.

**Prueba propuesta.** Una vez aprobado el tratamiento, probar con datos ficticios que la orden se consulta según permisos y que el flujo ante rechazo del cliente sigue la decisión documentada.

**Validación sugerida.** Comercial y TI.


<a name="grupo-arq"></a>
## Nube y continuidad

RFP, sección 5.1. Etapa 1.

<a name="rt-arq-01"></a>

### RT-ARQ-01 · Comunicación directa con la nube

**Hito M1.** Cada terminal descarga sus maestros y publica transacciones sin un servidor central dentro del parque.

**Prueba propuesta.** Desde una conexión con internet y sin acceso a servidores del parque, una caja se inicializa, obtiene el catálogo autorizado y publica una venta de prueba.

**Validación sugerida.** TI.

<a name="rt-arq-02"></a>

### RT-ARQ-02 · Operación autónoma

**Hito M2.** Operar cada caja de forma independiente mientras disponga de folios utilizables. Persistir las ventas y sincronizar al volver internet.

**Prueba propuesta.** Desconectar dos cajas entre sí y de AWS, vender hasta el último folio de una de ellas, reiniciar y recuperar la conexión dos veces. Las ventas y saldos de la otra permanecen independientes. Aplicar OFF-01 a OFF-06.

**Validación sugerida.** TI y Finanzas.

<a name="rt-arq-03"></a>

### RT-ARQ-03 · Administración de 34 locales

**Hito M1.** Distribuir catálogos, precios y configuraciones desde un punto central.

**Prueba propuesta.** Configurar 34 locales de prueba y publicar un cambio para uno. Solo sus cajas aplican la versión y una caja desconectada la recupera al volver.

**Validación sugerida.** TI y Comercial.


<a name="grupo-dte"></a>
## Documentos tributarios

RFP, sección 5.2 y anexo B. Etapa 1. La indicación de Sistemas del 19 de diciembre sustituye el consumo directo SOAP/WSDL previsto para el POS por [DTE Monitor de Blueline](DTE-Monitor.md). Conservar los códigos originales y acreditar la contingencia con el proveedor.

<a name="rt-dte-01"></a>

### RT-DTE-01 · Facturación electrónica

**Hito M3.** Integrar DTE Monitor de Blueline por TXT, vincular el resultado y conciliar antes de reenviar.

**Prueba propuesta.** En el ambiente de pruebas, entregar un TXT válido a DTE Monitor y vincular el documento por referencia, emisor, tipo, monto y folio. Si se pierde la confirmación, conciliar antes de repetir.

**Validación sugerida.** Contabilidad y TI.

<a name="rt-dte-02"></a>

### RT-DTE-02 · Emisión local y recuperación

**Hito M3.** Validar con Blueline la emisión local de boletas, el saldo de folios por caja y la regularización al volver internet.

**Prueba propuesta.** Aislar la caja con su DTE Monitor y probar emisión, firma e impresión con los folios autorizados. Verificar saldo y envío al recuperar la conexión. Un TXT pendiente no equivale a una boleta emitida.

**Validación sugerida.** Contabilidad y TI.


<a name="pruebas-monitor"></a>

### Pruebas de DTE Monitor

RT-DTE-01 y RT-DTE-02 · M0 para factibilidad, M3 para homologación. Casos propuestos, pendientes de ejecución con la versión de Blueline que se instalará. Identificar emisor, ambiente y equipo en cada ensayo.

| Caso | Acción en laboratorio | Evidencia esperada |
|---|---|---|
| DTE-01 | Entregar un TXT oficial por cada tipo acordado, incluyendo boleta, factura y nota de crédito cuando apliquen. | Coinciden venta, referencia, emisor, tipo, folio y totales. Verificar la referencia del documento corregido. Registrar evidencia de cada resultado del proveedor. |
| DTE-02 | Simular un TXT incompleto y un error de esquema o firma con ejemplos autorizados. | El Monitor recibe solo archivos completos. El error queda asociado al trabajo y bloquea repeticiones automáticas. Preservar el pago. |
| DTE-03 | Detener el Monitor y reiniciar la caja después de publicar el TXT. Simular también una salida tardía. | Recuperar el trabajo sin entregar un segundo archivo por incertidumbre. Resolver por evidencia del proveedor o escalar a revisión. |
| DTE-04 | Interrumpir internet. Probar emisión con un folio, reinicio, agotamiento y reposición por caja. Recuperar la conexión dos veces. | Sin corte por horas. Verificar la firma, saldo, folio y envío efectivo. Un solo documento por operación, sin reutilizar el rango. |
| DTE-05 | Retirar el papel después de generar un documento. Reponerlo y pedir copia. | La copia reutiliza la referencia y el folio original. No se genera otra venta, cobro, emisión ni rebaja. |
| DTE-06 | Emitir dos ventas simultáneas en dos cajas del mismo local. Usar una app Getnet y repetir la notificación de un pago en C2C. | Identificar un responsable por trabajo. Dos ventas distintas generan dos documentos sin cruce de impresoras ni de folios. La respuesta repetida no agrega un tercero. |
| DTE-07 | Originar una venta en la Getnet, quitar papel e interrumpir la comunicación una vez aprobado el pago. | La boleta se recupera e imprime en la misma Getnet. Registrar la fuente tributaria y verificar que el PC no vuelva a emitir ni imprimir el documento. |
| DTE-08 | Registrar $10.000 menos $3.000 de descuento, $7.000 pagados y una confirmación de folio posterior al cierre del turno. | Una venta, un beneficio, un cobro y un documento de $7.000. Conciliar la fecha original en la ETL, Boffice y Softland sin duplicar el movimiento ni alterar el cierre. |

<a name="grupo-pag"></a>
## Medios de pago

RFP, sección 5.3. Etapa 1.

<a name="rt-pag-01"></a>

### RT-PAG-01 · Getnet C2C y App to App

**Hito M2.** Instruir el pago por C2C desde el POS y por App to App desde la máquina Getnet. Probar cada canal de forma independiente.

**Pruebas complementarias de [A2A-01 a 03 y C2C-01 a 03](#ampliacion).** En equipos de laboratorio, probar aprobación, rechazo definitivo y pérdida de respuesta. Comparar la referencia del terminal con un único cobro en el cierre.

| Canal | Prueba que se debe repetir | Evidencia de aceptación |
|---|---|---|
| C2C | Confirmar la asignación de dos equipos. Perder el retorno con y sin `idPosTxs`. Consultar por ese identificador o por `customId`. Simular el error 2115 y consultar al POS antes del cierre. | La caja distingue el acuse, la operación en proceso y la aprobación de la venta. La consulta recupera el intento correcto o lo deja en revisión. Nunca se reenvía la venta por vencimiento. |
| App to App | En cada modelo declarado, hacer [dos ventas del mismo monto](Integracion-Getnet.md#aplicar-el-resultado) con tickets distintos. Interrumpir Android en la segunda. Reabrir, consultar Detalle de Venta y repetir con detalle vacío o ambiguo. | Solo se aplica una coincidencia inequívoca. La consulta exitosa sin evidencia de venta mantiene el bloqueo. Adjuntar versión, modelo y mediciones de memoria y CPU al expediente ISV. |
| Ambos | Pedir el cierre del terminal con un cobro por verificar. Resolver el intento, ejecutar el cierre autorizado y contrastar el resultado con el registro previo. | tamboPOS bloquea el cierre mientras haya dudas. Tras conciliar se conserva el comprobante incluso si ya no está en el equipo. La declaración de turno sigue siendo ciega y el DTE conserva su propio estado. |

Guardar por caso la hora, el canal, la versión, las referencias de laboratorio y el resultado en cuenta, terminal y cuadre. Omitir datos de tarjeta, tokens y respuestas completas. Verificar la impresión por separado con [DTE-06 y DTE-07](#pruebas-monitor).

**Validación sugerida.** Tesorería y TI.

<a name="rt-pag-02"></a>

### RT-PAG-02 · Point en la nube

**Hito M2.** Integrar Mercado Pago Point sin cable entre caja y terminal.

**Prueba propuesta.** Con el terminal correcto asignado a la caja, probar un cobro y repetir su confirmación. El pago de Point se concilia una vez contra la venta.

**Validación sugerida.** Tesorería y TI.

<a name="rt-pag-03"></a>

### RT-PAG-03 · Pago de mesón en contingencia

**Hito M2.** En Fast Food, registrar el cobro externo aprobado con Transbank u otro proveedor y exigir el número de comprobante.

**Prueba propuesta.** Exigir aprobación externa y comprobante `000123`. Comprobar que se preserven ceros, monto y terminal y que no vuelva a cobrarse al recuperar internet.

**Validación sugerida.** AABB y Tesorería.


<a name="grupo-erp"></a>
## Softland

RFP, sección 5.4. Etapa 1.

<a name="rt-erp-01"></a>

### RT-ERP-01 · Origen de la ETL de ventas

[Ver las cinco entidades y las ocho pruebas del anexo](ETL-ventas.md)

**Hito M3.** Exponer cabeceras, ítems, pagos, turnos y ventas con efectivo para consolidar en ventas_resto y alimentar los procesos hacia Softland.

**Prueba propuesta.** Validar los 51 campos de las cinco vistas y los ocho criterios del anexo ETL. Releer una ventana con una corrección y una venta tardía sin huérfanos ni duplicados. Conciliar por local y flujo en el destino de prueba.

**Validación sugerida.** Finanzas y TI.

<a name="rt-erp-02"></a>

### RT-ERP-02 · Ingresos desde Softland

**Hito M4.** Recibir artículos y existencias al completar la compra y recepción de factura en el ERP.

**Prueba propuesta.** Repetir la misma recepción con dos líneas y unidades distintas. Solo se crea un movimiento por línea y se respetan decimales y bodega destino.

**Validación sugerida.** Supply Chain y TI.

<a name="rt-erp-03"></a>

### RT-ERP-03 · Inventario a una fecha

**Hito M4.** Exponer código, descripción, unidad y saldo de cada artículo por local y fecha.

**Prueba propuesta.** Consultar el día anterior y posterior a un traslado. Los dos saldos coinciden con el kardex correspondiente y conservan unidad de medida.

**Validación sugerida.** Inventario y TI.


<a name="grupo-int"></a>
## Conexiones con BUK y la ticketera

RFP, sección 5.5. Etapa 2.

<a name="rt-int-01"></a>

### RT-INT-01 · API de BUK

**Hito M8.** Consultar vigencia y usos por API REST directa o por un intermediario de Buinzoo.

**Prueba propuesta.** Probar respuestas vigente, vencido y sin conexión. El consumo del último cupo se registra una sola vez y una respuesta incierta no se interpreta como aprobación.

**Validación sugerida.** Personas y TI.

<a name="rt-int-02"></a>

### RT-INT-02 · API de beneficios

**Hito M9.** Consultar la validez del beneficio con la orden y el perfil que correspondan al QR.

**Prueba propuesta.** Validar los formatos acordados de orden sola y orden con perfil. Una respuesta negativa o un perfil que no corresponde impide aplicar el beneficio.

**Validación sugerida.** Ticketera y TI.

<a name="rt-int-03"></a>

### RT-INT-03 · API de canjes

**Hito M9.** Consultar y confirmar la redención de una compra gastronómica del sitio de entradas.

**Prueba propuesta.** Dos cajas consultan la misma compra. La interfaz debe permitir confirmar una sola redención y recuperar su resultado tras un corte. Si solo consulta vigencia, queda bloqueado el piloto de canjes.

**Validación sugerida.** Ticketera y TI.

## Casos que atraviesan varios requisitos

| Caso | Combinación | Comprobación adicional |
|---|---|---|
| Venta sin internet | RF-POS-06, RF-POS-07, RT-ARQ-02, RT-DTE-02 | Reiniciar con pago externo, confrontar comprobante y folio, y reenviar dos veces sin alterar el efectivo. |
| Cobro incierto | RT-PAG-01, RT-PAG-02, RT-PAG-03 | Un intento sin respuesta impide pasar de inmediato a otro medio. Confirmar antes el resultado con el proveedor. |
| Compra con decimales | RT-ERP-02, RF-INV-06, RF-INV-02, RT-ERP-03 | Verificar la cantidad en el comprobante y en el saldo final de la bodega. Validar el efecto de una recepción automática repetida. |
| Último cupo o canje | RF-DES-01, RF-DES-03, RT-INT-01, RT-INT-03 | Simular dos cajas y pérdida de respuesta. Revisar el registro central de consumos y garantizar que una repetición recupere el mismo resultado. |
| Permisos del turno | RF-POS-02, RF-POS-07, RF-RES-03, sección 4.7 | Probar las acciones con un perfil autorizado y con otro sin permiso. Comprobar que la restricción se aplica incluso si la interfaz cambia. |
| Consulta histórica | RF-COS-01 a RF-COS-03, RT-ERP-03 | Cambiar una receta o un costo luego de vender y demostrar que el informe del día anterior sigue reflejando sus valores originales. |

RF-INV-06 se incluye por solicitud de Sistemas y queda por formalizar en Word. El código provisional de RUT sigue a revisión. El catálogo mantiene el orden de las tablas de origen y resume sus textos. El contrato de emisión y los datos de conexión se mantienen fuera del repositorio.
