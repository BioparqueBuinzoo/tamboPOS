# Traspasos entre bodegas

[Resumen](../README.md) · [Pruebas TRA](Criterios.md#ampliacion) · Muestra 6629 (interna) · [Entradas desde Softland](Entradas-Softland.md)

**Objetivo de M4.** Un encargado solicita insumos. La bodega de origen prepara y despacha. El destino cuenta y recibe. Inventario reconstruye la operación por folio y línea, incluidos los dos comprobantes y las diferencias que hayan quedado por explicar. Referencias RF-INV-03 a 05, RF-COS-01 y RT-ERP-03.

## Pantalla de solicitudes

Reproducir las tareas de la captura *Movimientos de Bodega* entregada por Sistemas. Mantener una fila por solicitud y un detalle desplegable o ficha por folio.

| Acción | Comportamiento verificable |
|---|---|
| Nueva solicitud | Elegir bodega solicitante y despachadora distintas y autorizadas. Agregar SKU, presentación, unidad, cantidad y observación. Guardar y enviar. |
| Escanear solicitud | Abrir por folio o código leído sin cambiar de estado. Un folio desconocido o de otra bodega se informa sin revelar movimientos ajenos. |
| Consultar | Buscar, ordenar, paginar, cambiar cantidad de filas y filtrar por ID, usuario de envío, fecha, hora, bodega de despacho, comprobante de salida, solicitante, comprobante de entrada y estado. |
| Ver detalle | Mostrar líneas e ítems, solicitadas, despachadas, recibidas, unidades y diferencias. Mantener ambos comprobantes, responsables, fechas, horas y observaciones por transición. |
| Exportar movimientos | Aplicar los mismos permisos y filtros. Exportar una fila por detalle. Preservar folios como texto y cantidades con su unidad. Agrupar los totales por unidad compatible. |

## Estados y efecto en inventario

Los cinco estados provienen del anexo A del RFP. En la imagen se observan **ENVIADA** y **EN PROCESO**. El extracto muestra **RECEPCIONADA**. La siguiente política de actualización del stock se propone para validación de Supply Chain.

| Estado | Responsable y acción | Movimiento propuesto y control |
|---|---|---|
| ABIERTA | La bodega solicitante edita el borrador. | Sin movimiento. Validar artículos habilitados y cantidades positivas. |
| ENVIADA | El solicitante envía y queda registrada la hora. | Congelar la versión solicitada y avisar al origen. Conservar el histórico si se rectifica. |
| EN PROCESO | La bodega de despacho prepara cantidades y registra presentaciones reales. | Verificar disponibilidad y diferencias. Acordar reservas. No anticipar el ingreso al destino. |
| DESPACHADA | El responsable confirma la salida y entrega el comprobante. | Descontar lo despachado del origen y cargarlo en tránsito. No descontar lo solicitado si es distinto. |
| RECEPCIONADA | El destino cuenta, confirma la recepción y obtiene el comprobante de entrada. | Sumar lo efectivamente recibido al destino y descargar la cantidad conciliada del tránsito. Registrar faltantes o excedentes para resolución. |

**Controles.** Autorizar por bodega y acción. Verificar estado y versión en cada paso. Guardar movimiento, comprobante y transición juntos. Una repetición de la misma confirmación devuelve la referencia existente. Rechazar saltos, doble despacho y recepción sin salida. Mantener responsables, hora efectiva, motivo y valores anteriores. Los estados de diferencia y resolución se controlan por línea, separados del estado principal de la solicitud.

**Excepciones por acordar.** Confirmar si se permiten entregas o recepciones parciales, exceso de despacho, faltantes, sobrantes, sustituciones y anulación tras la salida. Hasta definir las autorizaciones, retener la excepción y conservar el historial. Un excedente sin procedencia se deja pendiente de regularización. No crear tránsito negativo. Si se autorizan parciales, cada remesa tendrá su propia referencia para evitar que el segundo despacho se confunda con un duplicado.

## Caso de referencia · solicitud 6629 de Karibu

| Dato | Lectura del registro |
|---|---|
| Recorrido | BODEGA CENTRAL KARIBU despacha a RESTAURANT KARIBU. El usuario 190 solicita y el 162 entrega. |
| Tiempo | Creación el 12-12-2026 a las 13:27:02. Despacho a las 13:54:29. Transcurren 27 minutos y 27 segundos. |
| Comprobantes | Salida `0000000000463` y entrada `0000000000434`. Quitar únicamente espacios laterales para comparar, conservando ceros iniciales y original. |
| Estado y carga | RECEPCIONADA. El 15-12-2026 a las 11:07:21 corresponde a la carga. El extracto no indica hora ni usuario de recepción. |
| Controles comprobables | 42 detalles distintos. 19 con `diferencia_despacho = 1` y 23 con valor 0. Los 42 tienen `diferencia_recepcion = 0`. En cada fila coincide el texto de las cantidades despachada y recibida. |

| Artículo | Solicitado | Despachado | Recibido | Qué comprobar |
|---|---:|---:|---:|---|
| ABA-SAL-013 · Mayonesa 1,26 kg | 6 | 7.56 | 7.56 | Se cumple 6 × 1,26 = 7,56. Es una posible conversión de envases a kilos. Validar maestro y vigencia. |
| PAN-PAN-007 · Pan molde blanco | 1 | 28 | 28 | Confirmar si se pidió un envase y se despacharon unidades. |
| PAN-DER-003 · Sopaipillas mini | 35 | `1,750` | `1,750` | Consultar valor numérico de origen, formato y unidad. |
| BEB-NAL-AGU-011 · Agua soda | 12 | `19,200` | `19,200` | Conservar el texto recibido hasta identificar la convención de separadores. |

Los dos campos de diferencia se comportan como indicadores binarios en la muestra. No obligan a registrar mermas. Una diferencia de despacho puede explicarse por la presentación o por el peso real. La conciliación de cantidades requiere llevar las tres a una misma unidad por SKU. La muestra no permite afirmar que las 19 diferencias sean faltantes ni que todas correspondan a conversiones.

## Datos para migración

El archivo tabulado de prueba `pruebas/traspaso-6629.tsv` conserva los 19 campos como texto de entrada, incluidos los identificadores formateados `6,629` y `59,696`. Importar como UTF-8 con separador tabulación y sin inferencia automática de números. La muestra es de uso interno y no se publica en el repositorio: pedirla a Sistemas y copiarla en `pruebas/` para correr sus pruebas.

| Grupo | Campos actuales |
|---|---|
| Solicitud | `nro_solicitud`, `fecha_creacion`, `estado`, `bodega_solicita`, `usuario_pide` |
| Despacho | `bodega_despacha`, `usuario_entrega`, `fecha_despacho` |
| Producto | `detalle_id`, `articulo_codigo`, `articulo` |
| Cantidades | `cantidad_solicitada`, `cantidad_despachada`, `cantidad_recepcionada` |
| Indicadores de origen | `diferencia_despacho`, `diferencia_recepcion` |
| Trazabilidad | `nro_comp_salida`, `nro_comp_entrada`, `fecha_carga` |

**Modelo propuesto.** Separar cabecera, detalle, eventos de estado y movimientos. Incorporar ID de empresa y bodegas, usuario y hora de recepción, usuario y hora de envío, unidades por etapa, factor y versión, cantidad base decimal, causa de diferencia y referencia de regularización. Conservar datos originales. Correlacionar la línea con su origen, solicitud y detalle. No inferir filas faltantes a partir de saltos de numeración.

**Ejemplo con unidad conocida.** Con 20 kg en origen y 2 kg en destino, se solicitan 10 kg, se despachan 9,50 kg y se reciben 9,25 kg. Origen queda en 10,50 kg, destino en 11,25 kg y tránsito pendiente en 0,25 kg. Los 0,50 kg no despachados siguen en origen. El total controlado continúa en 22 kg. Repetir la recepción conserva esos saldos.

**Cruce con Softland.** Una compra externa y la recepción de un traslado interno tienen orígenes distintos. Verificar si el ERP expone también comprobantes internos como entradas de tipo E para algún proveedor habilitado. Identificar el origen antes de contabilizar. Un mismo ingreso físico no puede aumentar dos veces el disponible por aparecer en ambos circuitos.
