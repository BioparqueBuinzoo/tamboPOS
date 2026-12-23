# Contrato de salida del POS para la ETL de ventas

[Resumen](../README.md) · [Contrato original de la ETL](fuentes/RFP_CONTRATO_ORIGEN_ETL.md) · [Arquitectura](Arquitectura.md) · [Plan](Plan-de-entrega.md)

**Requisito principal RT-ERP-01.** La ETL de Buinzoo debe poder seguir leyendo ventas periódicas e históricas, consolidarlas en MySQL `ventas_resto` y alimentar los procesos aplicables hacia Softland. El diseño interno del nuevo POS queda libre siempre que el origen mantenga el contrato. El documento original se adjunta como referencia para esta versión. El archivo en `resto_etl/docs` es la fuente de los cambios futuros.

## 1. Qué se mantiene y qué cambia

| Capa | Operación documentada | Propuesta de transición |
|---|---|---|
| Origen de venta | Consultas específicas de SQL Server con configuración por local. | Exponer en el POS central un esquema de integración de solo lectura. Usar vistas SQL o equivalentes con los mismos nombres lógicos, tipos, claves y resultados. |
| Extracción | La ETL resuelve local y flujo, arma la fecha y hora, y administra el estado de la carga. | Adaptar el conector o las conversiones de lectura si cambia el motor. Mantener las ventanas completas y los identificadores del local. |
| Consolidación | En MySQL `ventas_resto` se distinguen `parque`, `comercializadora` y `karibu`. | Preservar tablas e identificadores de destino. Conciliar por clave, local, fecha y flujo antes del corte. |
| Procesos posteriores | Reportes internos y procesos diferenciados de carga hacia Softland. | Validar los procesos habilitados por flujo en ambiente de prueba. Confirmar la ruta de cada razón social antes de habilitar la publicación. |

**Descuentos de caja.** [Buinpass y motor de descuentos](Buinpass-y-descuentos.md) conservan el detalle del beneficio, su uso y su comprobante fuera de las cinco vistas. Para ETL-05 comparar una venta elegible de $10.000 con $3.000 de descuento y $7.000 cobrados sin vuelto. La representación del descuento sigue el contrato de cabecera e ítems. Verificar que no se reste dos veces, que el pago neto sea $7.000 y que vincular el DTE después no origine una nueva venta. El registro de uso se consulta por referencia de venta y conserva el sistema de origen.

**Pago offline.** Enviar el cobro externo de Transbank u otra marca con su referencia en texto y con el código de medio que homologue Finanzas. No sumarlo al efectivo ni generar una comanda de efectivo por ese cobro. Si se sincronizan dos veces los $7.000 del comprobante `000123` debe existir una sola venta externa, un pago y una rebaja. Conservar fecha de venta y emisor. El folio y el comprobante tienen funciones diferentes.

**Documento pendiente.** Al esperar una respuesta de [DTE Monitor](DTE-Monitor.md), mantener la venta, su pago y el cierre con el identificador interno. Exponer los registros que requieren folio cuando esté verificado el número definitivo y el cruce con el tipo. Nunca inventar un folio transitorio. Si llega tarde, reconstruir la ventana de origen y conciliar caja, documento y pago. Verificar que el turno y la comanda de efectivo se contabilicen una sola vez. Controlar las ventas pendientes de publicación en el cuadre de transición.

**Límites.** La [entrada de compras desde Softland](Entradas-Softland.md) (RT-ERP-02), la consulta de existencias (RT-ERP-03) y el origen MySQL `ecommerce` de las integraciones DTE independientes quedan fuera de estas cinco entidades. La venta en caja y el procesamiento posterior del ERP tienen estados y tiempos distintos.

## 2. Entidades que deben permanecer compatibles

Las cinco vistas reúnen **51 columnas lógicas** contadas por entidad. El local y el flujo se resuelven de forma inequívoca mediante una clave publicada o un mapeo de la extracción. Si se añaden columnas auxiliares para esa resolución, se acuerdan aparte y se seleccionan explícitamente. Ver los tipos y reglas completos en el [diccionario del anexo](fuentes/RFP_CONTRATO_ORIGEN_ETL.md).

| Entidad | Campos | Una fila por local y… | Origen lógico propuesto en el nuevo POS |
|---|---:|---|---|
| `etl_ventas_cabecera` | 17 | Tipo y número de documento. | Documento de venta, descuento, operador y totales calculados desde el historial de pagos. |
| `etl_ventas_items` | 6 | Documento, tipo y SKU. | Agrupación de las líneas del documento. Sumar cantidades netas y acordar el precio cuando el mismo SKU se venda a valores distintos. |
| `etl_ventas_pagos` | 5 | Documento, tipo, forma y comprobante. | Movimientos firmados agrupados por clave. Preservar referencias nulas y validar la convención de los pagos sin comprobante. |
| `etl_cajas_usuarios` | 11 | Identificador de turno. | Registro de turno, caja de operación, usuario, estado y fechas de apertura y cierre. |
| `etl_ventas_efectivo` | 12 | Número de comanda con componente de efectivo positivo. | Comanda, cobros y turno. Incluir pagos mixtos. Cajas de apertura y cierre pueden diferir. |

Los flujos legales u operativos no se deben deducir del rubro de venta. Elaborar un mapa con código estable, identificador de destino, flujo, fecha de vigencia, origen antes del corte y origen después del corte. El alcance de 34 locales del RFP debe contrastarse con el catálogo activo de la ETL.

### Reglas que afectan al modelo de datos desde el primer sprint

- **Identidad.** Mantener números de documento, SKU, códigos de caja y comprobantes como texto, incluidos ceros iniciales. Turno y comanda tienen identificadores enteros de 64 bits estables dentro del local.
- **Importes.** Usar CLP y decimales exactos. Montos en `DECIMAL(18,2)`, cantidad en `DECIMAL(18,4)` y porcentaje en `DECIMAL(9,4)`. Las notas de crédito tienen total negativo. Conservar cobros, reversas y vuelto antes de agregar el detalle de pagos.
- **Fechas.** Acordar zona horaria, fecha de emisión, fecha comercial, turnos que pasan medianoche, documentos sin hora y comandas sin turno. La extracción incluye el inicio y excluye el fin. En la relectura se devuelve la versión vigente completa del período.
- **Coherencia.** Ítems y pagos deben referenciar una cabecera del mismo local y ventana. Elegir un corte de lectura coherente entre entidades para evitar que una venta a medio sincronizar deje datos huérfanos.
- **Nulos.** Conservar los campos opcionales sin dato como `NULL`. Usar `000000` para el cliente genérico cuando corresponda. No asumir que `cod_cliente` equivale al RUT, cuya captura sigue pendiente de aprobación.
- **Responsabilidades.** La ETL combina `fecha` y `hora` para obtener `fecha_hora` e inicializa `softland_status` en cero. El nuevo origen no necesita publicar ninguno de esos campos.
- **Evolución.** Versionar los cambios compatibles de forma aditiva. Todo cambio en clave, tipo, signo o granularidad requiere evaluación, transición y aceptación antes del reemplazo.

## 3. Demostraciones con datos ficticios

| Caso | Entrada de prueba | Qué debe poder comprobarse |
|---|---|---|
| Efectivo y vuelto | Boleta `000041`, dos líneas del SKU `0007` a $4.000 y efectivo de $10.000 con $2.000 de vuelto. | Una cabecera de $8.000 y un ítem por 2,0000 unidades. Pagos positivos de $10.000, vuelto de $2.000 y neto de $8.000. La comanda aparece en efectivo. |
| Clave de pago repetida | Dos movimientos con idéntica forma y comprobante, uno de $10.000 y otro de -$2.000. | Una línea agrupada de $8.000. Los totales positivos y el vuelto de cabecera se calculan sobre los movimientos antes de agrupar. Validar esta conciliación con el lector actual. |
| Pago mixto | Boleta de $9.500 con $2.500 en efectivo y $7.000 en tarjeta, sin vuelto. | Dos formas de pago y una sola comanda en efectivo por su componente de $2.500. |
| Reversa | Nota de crédito de $4.000. | Total de -$4.000. Conciliar el signo de los movimientos asociados con Finanzas. |
| Frontera de día | Venta A al inicio exacto de la ventana y venta B al fin exacto. | A se incluye. B corresponde a la siguiente ventana. La unión de ambas no duplica ni omite documentos. |
| Relectura | Repetir la misma ventana, corregir un documento e incorporar una venta offline tardía. | La primera repetición no altera los totales. Luego se actualiza la misma clave y se incorpora solo la venta nueva. Revisar aparte lo ya enviado al ERP. |
| Dos locales | El mismo tipo y número de documento en dos locales con distinto flujo. | Se mantienen ambos, sin mezclar sus líneas, pagos ni turnos. |
| Turno abierto y cliente genérico | Turno sin cierre, caja `002` y cliente genérico. | Conservar los campos de cierre nulos, el código de caja tal como llegó y el cliente `000000` cuando aplique. |
| Canje web | En etapa 2 se genera una venta sin medio de pago. | Antes de habilitarla, acordar cómo distinguir el canje de una venta con pago faltante y evitar que genere un segundo ingreso en el ERP. |

## 4. Ocho condiciones para aceptar la integración

Los puntos siguientes corresponden a la sección 5 del anexo. Representan comprobaciones pendientes. En M1 basta una muestra acordada. M3 necesita pruebas con el lector de la ETL en un destino aislado. Repetirlas por local o grupo antes de autorizar el corte.

| Control | Prueba | Evidencia solicitada |
|---|---|---|
| ETL-01 | Consultar las cinco entidades por rango para todos los locales del alcance. | Inventario de locales y flujos, rango, volumen y resultado por entidad, incluidos períodos sin ventas. |
| ETL-02 | Comparar nombres, tipos, semántica y nulabilidad de las 51 columnas. | Diccionario completo, mapeo de origen y excepciones aprobadas. |
| ETL-03 | Comprobar las claves por local y la agregación de SKU y movimientos de pago. | Comparación de cantidades antes y después de agrupar, con muestras del detalle. |
| ETL-04 | Buscar duplicados y filas sin cabecera en la misma ventana. | Cero claves duplicadas y cero ítems o pagos huérfanos. |
| ETL-05 | Conciliar reportes de caja con documentos, ítems y pagos. | Comparación por local y día que incluya notas de crédito, múltiples medios, descuentos y vuelto. |
| ETL-06 | Cambiar una venta de laboratorio y releer el período. | La clave existente se actualiza, el conteo no aumenta por la corrección y los totales se explican. |
| ETL-07 | Revisar el rol del lector en el origen con TI. | Evidencia de acceso de lectura y ausencia de permisos de escritura sobre tablas operacionales. |
| ETL-08 | Medir rendimiento y entregar el mapeo de cada columna. | Volumen por local y período, tiempos, carga observada, umbral acordado y documentación versionada. |

## 5. Coexistencia y corte

1. **Definir la muestra y los criterios.** Acordar con Finanzas qué locales, turnos, fechas, documentos y totales se compararán. Identificar compras, boletas, notas de crédito, cajas abiertas y datos sin hora.
2. **Comparar en un destino aislado.** Reproducir las mismas operaciones de prueba con ambos orígenes o usar una muestra histórica controlada equivalente. No publicar en Softland desde la ejecución paralela. Contrastar claves, cantidades y totales por flujo, local y día.
3. **Acordar la fuente de cada operación.** Si la caja piloto comparte local con una caja antigua, identificar inequívocamente las ventas de cada origen y prevenir colisiones de folios, turnos y comandas. Si no es posible, realizar el corte por local completo. No duplicar una venta en ambos sistemas.
4. **Cambiar la lectura.** Mantener rutas históricas para los períodos anteriores y definir cómo resolver ventas tardías durante la transición. Separar la confirmación de lectura central de la señal de última conexión de cada caja.
5. **Detener y recuperar si hay discrepancias.** Suspender el avance del grupo afectado, preservar documentos confirmados y pendientes, resolver quién trata las ventas ya enviadas a Softland y reactivar el origen acordado desde el corte verificado. Conservar evidencia de la conciliación.

El README operativo de `resto_etl` documenta una relectura móvil del día y los tres anteriores y un refresco más frecuente de cajas y efectivo. Confirmar la configuración vigente y prever una relectura histórica para ventas que sincronizan más tarde. Antes del piloto, validar si existen documentos directos sin comanda y cómo se representan en el contrato de ventas.

**Fuentes internas.** Anexo de origen de la ETL, apartados 1 a 6. Documentación de contexto del repositorio `resto_etl` en `README.md` y `docs/RESUMEN_IMPLEMENTACION_Y_OPERACION.md`. Los casos, responsables, cortes y reglas de coexistencia se proponen para validación. No se han ejecutado cargas ni pruebas sobre bases de datos.
