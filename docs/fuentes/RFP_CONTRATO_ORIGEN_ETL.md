# Anexo RFP: contrato de datos de origen para la ETL de ventas

## Resumen del documento

Este anexo define lo que el nuevo sistema debe entregar para que la ETL actual continúe extrayendo ventas sin rediseñar sus tablas de destino ni su modelo de carga. El proveedor puede usar internamente cualquier esquema, pero debe exponer una interfaz de extracción estable —preferentemente vistas de solo lectura— con las entidades, columnas, tipos y reglas descritas aquí.

El contrato cubre ventas, ítems, pagos, turnos/cajas y ventas con componente de efectivo. No exige que el nuevo sistema replique las tablas físicas del sistema actual.

## 1. Objetivo y alcance

El sistema adjudicado deberá permitir la extracción periódica e histórica de información de los locales hacia la ETL existente. La capa de origen deberá aislar a la ETL de los nombres y cambios internos del producto nuevo.

La implementación deberá:

- Exponer las cinco entidades descritas en este documento mediante vistas SQL, vistas materializadas o una interfaz equivalente documentada.
- Mantener los nombres de columnas, tipos lógicos, reglas de negocio y claves estables entre versiones.
- Permitir filtrar por fechas con intervalo semiabierto: fecha/hora mayor o igual al inicio y estrictamente menor al fin.
- Cubrir los locales configurados para la operación. Cada fila debe poder asociarse sin ambigüedad a un código de local y flujo legal/operativo.
- Permitir lectura por un usuario técnico de solo lectura, sin habilitar escrituras de la ETL en las tablas operacionales del nuevo sistema.

La ETL asigna actualmente el local y el flujo mediante su configuración de locales. Si el nuevo sistema centraliza la información de varios locales, deberá exponer un código de local estable en cada entidad o proveer un mapeo inequívoco equivalente. Los valores esperados de flujo son `parque`, `comercializadora` y `karibu`.

## 2. Interfaz de extracción requerida

Los nombres siguientes son nombres lógicos recomendados. El proveedor podrá proponer otros, siempre que entregue una capa de compatibilidad con el mismo contrato.

### 2.1 Cabeceras: `etl_ventas_cabecera`

Una fila por documento y local.

| Columna | Tipo lógico | Requerimiento |
|---|---|---|
| `nro_documento` | texto, máximo 40 | Obligatorio; conservar ceros iniciales y formato del documento. |
| `tipo_documento` | texto, máximo 24 | Valores actuales: `boleta` y `nota_credito`. |
| `fecha` | `DATE` | Fecha comercial/emisión del documento. |
| `hora` | `TIME`, nullable | Hora comercial; nula si el origen no la registra. |
| `total` | `DECIMAL(18,2)` | Total del documento con la convención de signo indicada en §3. |
| `suma_items` | `DECIMAL(18,2)`, nullable | Total calculado de líneas antes de ajustes aplicables. |
| `diferencia` | `DECIMAL(18,2)`, nullable | Diferencia entre el total del documento y los ítems, con convención documentada. |
| `descuento` | `DECIMAL(18,2)` | Descuento total del documento. |
| `check_cero` | `DECIMAL(18,2)`, nullable | Métrica de conciliación; debe ser cero cuando los componentes concilien. |
| `pct_descuento` | `DECIMAL(9,4)` | Porcentaje de descuento; cero cuando no corresponda calcularlo. |
| `cod_cliente` | texto, máximo 30 | Código de cliente o código operativo equivalente; usar `000000` cuando aplique el cliente genérico. |
| `nombre_codigo_descuento` | texto, máximo 255, nullable | Descripción asociada al código de cliente/descuento, si existe. |
| `cajero` | texto, máximo 120, nullable | Usuario/cajero que registró el documento. |
| `medio_pago` | texto, máximo 500, nullable | Descripción agregada de los medios de pago. |
| `total_pagos_positivos` | `DECIMAL(18,2)` | Suma de movimientos positivos de pago. |
| `total_vuelto` | `DECIMAL(18,2)` | Magnitud del vuelto o movimientos negativos de pago, expresada como valor positivo. |
| `total_pago_neto` | `DECIMAL(18,2)` | Suma firmada de todos los movimientos de pago. |

La ETL calcula `fecha_hora` combinando `fecha` y `hora`, y asigna `softland_status` inicialmente en cero. No es necesario que el origen entregue esos dos campos.

### 2.2 Ítems: `etl_ventas_items`

Una fila por documento, tipo de documento y SKU, de acuerdo con la granularidad que consume actualmente la ETL.

| Columna | Tipo lógico | Requerimiento |
|---|---|---|
| `nro_documento` | texto, máximo 40 | Debe corresponder a una cabecera extraíble. |
| `tipo_documento` | texto, máximo 24 | Debe coincidir con el tipo de la cabecera. |
| `sku` | texto, máximo 80 | Código de producto estable; conservar ceros y caracteres significativos. |
| `articulo` | texto, máximo 255, nullable | Descripción del producto. |
| `cantidad` | `DECIMAL(18,4)` | Cantidad neta de la línea agregada para el SKU. |
| `precio` | `DECIMAL(18,2)`, nullable | Precio unitario según la semántica acordada; documentar redondeo e impuestos incluidos/excluidos. |

Actualmente la ETL identifica un ítem por documento, tipo y SKU. Por lo tanto, la vista deberá consolidar líneas repetidas del mismo SKU en una fila por esa combinación. Si el proveedor requiere mantener varias filas iguales por SKU, deberá proponer previamente un cambio compatible de clave y demostrar que no altera la conciliación ni el destino.

### 2.3 Pagos: `etl_ventas_pagos`

Una fila por documento, tipo, forma de pago y comprobante. Movimientos duplicados con la misma combinación deberán agregarse.

| Columna | Tipo lógico | Requerimiento |
|---|---|---|
| `nro_documento` | texto, máximo 40 | Debe corresponder a una cabecera extraíble. |
| `tipo_documento` | texto, máximo 24 | Debe coincidir con el tipo de la cabecera. |
| `forma` | texto, máximo 160 | Descripción normalizada de la forma de pago. |
| `monto` | `DECIMAL(18,2)` | Monto firmado; el signo debe representar cobros, reversas y vuelto conforme a §3. |
| `comprobante` | texto, máximo 160, nullable | Folio o referencia del pago, si existe. |

### 2.4 Turnos, cajas y usuarios: `etl_cajas_usuarios`

Una fila por turno de caja y local.

| Columna | Tipo lógico | Requerimiento |
|---|---|---|
| `id_turno` | entero de 64 bits | Identificador estable del turno dentro del local. |
| `fecha_comercial` | `DATE` | Fecha comercial del turno. |
| `turno` | texto, máximo 160, nullable | Nombre o descripción del turno. |
| `codigo_caja` | texto, máximo 40 | Código de caja conservado como texto. |
| `caja` | texto, máximo 160, nullable | Nombre de la caja. |
| `usuario` | texto, máximo 120, nullable | Usuario que abrió el turno. |
| `activa` | booleano | Estado actual del turno/caja según la definición acordada. |
| `fecha_apertura` | `DATE`, nullable | Fecha de apertura. |
| `hora_apertura` | `TIME`, nullable | Hora de apertura. |
| `fecha_cierre` | `DATE`, nullable | Fecha de cierre; nula mientras no exista cierre. |
| `hora_cierre` | `TIME`, nullable | Hora de cierre; nula mientras no exista cierre. |

### 2.5 Ventas con efectivo: `etl_ventas_efectivo`

Una fila por comanda y local que tenga un componente positivo de efectivo. Debe incluir también ventas mixtas (efectivo más otros medios).

| Columna | Tipo lógico | Requerimiento |
|---|---|---|
| `nro_comanda` | entero de 64 bits | Identificador estable de la comanda dentro del local. |
| `fecha_comercial` | `DATE` | Fecha de negocio, según el turno asociado o la regla documentada para comandas sin turno. |
| `turno` | texto, máximo 160, nullable | Descripción del turno. |
| `caja_apertura` | texto, máximo 160, nullable | Caja asociada a la apertura. |
| `caja_cierre` | texto, máximo 160, nullable | Caja asociada al cierre. |
| `usuario` | texto, máximo 120, nullable | Usuario responsable de la comanda. |
| `hora_apertura` | `TIME`, nullable | Hora de inicio de la comanda. |
| `hora_cierre` | `TIME`, nullable | Hora de término de la comanda. |
| `estado` | texto, máximo 32 | Estado normalizado y documentado de la comanda. |
| `total` | `DECIMAL(18,2)` | Total de la comanda. |
| `total_pagado` | `DECIMAL(18,2)` | Total de pagos asociados. |
| `efectivo` | `DECIMAL(18,2)` | Componente de efectivo; debe ser mayor que cero para aparecer en la vista. |

## 3. Semántica y calidad de datos

El proveedor deberá documentar y respetar las siguientes reglas:

- **Moneda:** todos los importes se expresan en CLP, salvo que se acuerde explícitamente otro alcance. Entregar importes como `DECIMAL`, nunca como punto flotante binario.
- **Signos:** una nota de crédito debe conservar la convención actual de total negativo. Los pagos deben distinguir cobro, reversa y vuelto; `total_pagos_positivos`, `total_vuelto` y `total_pago_neto` deben reconciliarse con los pagos de detalle según sus definiciones.
- **Fechas:** especificar la zona horaria comercial, la diferencia entre fecha de emisión y fecha comercial, y la regla para turnos que cruzan medianoche. Las fechas deben permitir reproducir exactamente el filtro solicitado.
- **Nulos:** entregar `NULL` únicamente cuando el dato sea desconocido o no aplique. No sustituir silenciosamente nulos por cero o cadenas vacías, salvo las convenciones explícitas de este contrato.
- **Relaciones:** cada ítem y pago debe referenciar una cabecera extraída para el mismo local y ventana. No se aceptan filas huérfanas.
- **Correcciones:** si una venta cambia después de su emisión, la siguiente extracción debe devolver la versión vigente para la misma clave de documento. La fuente debe permitir releer el período y observar la corrección.
- **Completitud:** para cada ventana, las vistas deben devolver un conjunto completo, no solo cambios recientes. La ETL vuelve a procesar ventanas históricas acotadas para detectar ventas tardías y correcciones.
- **Identificadores:** conservar ceros iniciales y caracteres significativos de documentos, SKU, cajas y comprobantes. No convertir identificadores textuales a números.
- **Estabilidad:** el proveedor deberá evitar cambios incompatibles en columnas, significado, tipos, reglas de signo o granularidad sin aviso y aprobación previa.

## 4. Requisitos técnicos y buenas prácticas

- Publicar las vistas bajo un esquema de integración estable, separado del modelo transaccional interno del nuevo sistema.
- Usar nombres y alias explícitos; evitar `SELECT *`, dependencias en orden de columnas y lógica basada en descripciones traducibles.
- Mantener índices en las columnas usadas para filtrar por fecha, localizar documentos, vincular detalles/pagos y resolver local. Si las vistas son costosas, proponer índices o materialización sin alterar el contrato.
- Hacer que la extracción sea de solo lectura, segura para reintentos y sin efectos secundarios en el sistema operacional.
- Permitir una consulta por intervalo `[inicio, fin)` para evitar duplicados o huecos al dividir cargas por día.
- Entregar un diccionario de datos que incluya origen interno, columna publicada, tipo, nulabilidad, regla de transformación, zona horaria, signo, clave y ejemplos.
- Entregar un procedimiento de versionado: cambios aditivos compatibles primero; cambios incompatibles con período de transición y aprobación.
- No incluir credenciales, secretos ni datos personales no necesarios en las vistas, logs o documentación del proveedor.
- Proveer un ambiente de prueba con datos representativos, incluyendo boletas, notas de crédito, pagos mixtos, vuelto, documentos corregidos, turnos abiertos/cerrados y casos sin hora o cliente.

## 5. Criterios de aceptación para el RFP

La solución se considerará aceptada para integración cuando:

1. Las cinco entidades estén disponibles para todos los locales incluidos en el alcance y puedan consultarse por rango de fechas.
2. Los nombres, tipos lógicos, nulabilidad y semántica coincidan con este contrato, o exista una excepción aprobada y documentada.
3. Las claves de cabecera sean únicas por local, tipo y número de documento; los ítems y pagos respeten la granularidad acordada.
4. No existan detalles/pagos huérfanos ni duplicados de clave en una misma ventana.
5. Se concilien muestras acordadas de documentos, ítems y pagos contra los reportes del nuevo sistema, incluyendo notas de crédito, pagos mixtos y vuelto.
6. Una corrección hecha en el sistema fuente aparezca al volver a extraer el mismo período, sin duplicar la venta.
7. El usuario de integración no tenga permisos de escritura sobre las tablas operacionales.
8. El proveedor entregue diccionario de datos, mapeo desde su esquema interno y evidencia de pruebas de rendimiento para los volúmenes acordados.

## 6. Fuera de alcance y compatibilidad

Este contrato se refiere al origen del ETL de ventas de locales. No exige cambios en las tablas MySQL destino de `ventas_resto` ni cubre la fuente MySQL `ecommerce` utilizada por las integraciones separadas de DTE para Softland. Si esas integraciones también deben migrarse, deberán incorporarse como un anexo independiente.

La implementación actual utiliza consultas y conversiones específicas de SQL Server. La capa de compatibilidad podrá exponer estas vistas en SQL Server o en otro motor; si cambia el motor, el proveedor deberá entregar los mismos resultados y tipos lógicos sin obligar a modificar el modelo destino. La conexión/adaptador de lectura de la ETL podrá requerir configuración para el nuevo motor.