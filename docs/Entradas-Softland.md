# Entradas de bodega desde Softland

[Resumen](../README.md) · [Contrato OpenAPI](../contratos/entradas-bodega.openapi.json) · [Pruebas ENT](Criterios.md#ampliacion) · [ETL de ventas](ETL-ventas.md) · [Traspasos internos](Traspasos.md)

**Decisión de alcance · RT-ERP-02 y RF-INV-06.** El nuevo POS debe recibir las entradas que el proceso de Buinzoo entrega hoy a Restô. Se conservarán las dos etapas y la interfaz HTTP durante la migración. El receptor sumará el ingreso a la bodega homologada y conservará su relación con el costo y los consumos. Las ventas que salen del POS siguen otro circuito, RT-ERP-01.

**Base de la revisión.** Lectura de los diez archivos de los dos proyectos al 19 de diciembre de 2026. Las peticiones y la interpretación de las respuestas proceden de los clientes Python. El diseño de la nueva API, sus códigos HTTP de error y las políticas de conciliación son propuestas. Quedan por verificar el esquema físico de MySQL, el programador de tareas, los despliegues efectivos y la respuesta del servidor con datos de homologación.

## 1. Qué hace cada proceso

```mermaid
flowchart TD
    A["Softland COMERCIALIZ · AyB"] --> X["BODEGA_SOFTLAND"]
    K["Softland KARIBUSPA · BK"] --> X
    P["Proveedores habilitados"] --> X
    X --> M[("MySQL · tablas de interfaz")]
    M -->|Filas pendientes| C["BODEGA_API_RESTO"]
    C -->|Login y entrada por línea| R{"Destino asignado al corte"}
    R -->|Antes| V["Restô"]
    R -->|Después| N["API compatible del POS"]
    N --> S["Ingreso, kardex y costo"]
    V --> U["Resultado al emisor"]
    S --> U
    U -->|Confirmación por línea| M
```

| Flujo | Empresa y bodega de origen | Proveedores habilitados | Tabla intermedia | `nro_sucursal` en el cliente | `tipo` |
|---|---|---|---|---:|---:|
| A&B | `COMERCIALIZ` · `AyB` | `prov_etl_bodega_ayb` | `ifc_bodega_ayb` | 91 | 33 |
| Karibu | `KARIBUSPA` · `BK` | `prov_etl_bodega_karibu` | `ifc_bodega_karibu` | 38 | 33 |

**Retail está pendiente.** En estos dos proyectos solo se encontraron esas rutas. La sucursal de la API identifica el destino de la carga. Verificar qué bodega del nuevo POS le corresponde. No asignar automáticamente la 91 a Retail ni asumir que la 38 corresponde a la bodega de consumo de una mesa. Documentar si Retail recibe compras desde otra integración o se abastece por traspasos antes de autorizar el piloto.

### Paso 1 · SQL Server a MySQL

- `ETL-BODEGA_COMER.py` y `ETL-BODEGA_KARIBU.py` leen los proveedores con `enable = 'Y'` en su tabla respectiva. Por ejecución recorren hoy y los siete días anteriores, fecha por fecha y proveedor por proveedor. Esta ventana no determina la frecuencia del proceso.
- Leen `softland.iw_gmovi` y unen `owordencom` por orden, `iw_gsaen` por `NroInt`, `iw_tprod` por producto e `iw_tumed` por unidad. Filtran `CodAux`, movimiento y cabecera de tipo `E`, `CodBode` de la ruta, fecha exacta y folio de cabecera positivo.
- En la consulta **`factura.Folio AS NroInt`** alimenta el identificador de la interfaz. `gm.NroInt` se usa en la unión. Sustituir el alias por el número interno cambiaría los identificadores que ya conoce el destino. `factura.AuxDocNum` se guarda como `Folio_Factura`.
- Se insertan por fila `NroInt`, `Linea`, `Tipo`, `CodProd`, `Fecha_Inv`, `CantIngresada`, `PreUniMB`, `DetProd`, `CodUMed`, `DesUMed`, `CodAux`, `Orden`, `CodEstado`, `FecFinalOC`, `Folio_Factura`, `Usuario` y `Glosa`. El control parte en `INSERT_RESTO = 'N'` y `FECHA_CARGA = NULL`.
- Cada inserción confirma por separado. MySQL 1062 se trata como duplicado. Verificar el índice único real antes de dar por cubierta la deduplicación. Una corrección del ERP sobre la misma clave puede no propagarse. El proceso contempla un reporte por correo ante actividad.

### Paso 2 · MySQL a la API del POS

- `etapa2_resto_carga_comer.py` y `etapa2_resto_carga_karibu.py` usan sus respectivas configuraciones. La base que leen corresponde al destino de la primera etapa. Obtienen un token y seleccionan hasta 1.000 filas `INSERT_RESTO = 'N'` por ejecución sin orden explícito.
- Cada POST contiene **un documento con un ítem**. Dos líneas del mismo ingreso viajan en dos peticiones. No hay señal de fin del documento en el mensaje. El lote puede quedar aplicado en parte. Ante un error, conciliar por línea y contar las faltantes por guía.
- Omiten la línea si falta el identificador de interfaz, el cuerpo del RUT o su dígito verificador calculado. El emisor prepara un reporte por lote. Una línea rechazada por duplicación puede figurar como fallida y a la vez quedar marcada como cargada.
- Luego de confirmar se actualiza la tabla de la ruta con `INSERT_RESTO = 'Y'` y `FECHA_CARGA = NOW()`, filtrando por `NroInt` y `Linea`. El cliente no comprueba cuántas filas cambió. Verificar unicidad por tabla y comparar pendientes con recepciones del POS.

## 2. Contrato de compatibilidad

Ambos recursos usan POST con JSON. El [perfil OpenAPI 3.1](../contratos/entradas-bodega.openapi.json) incluye cuerpos ficticios de las dos sucursales y respuestas para pruebas. Su dominio es deliberadamente inválido. Cambiar el host mediante configuración de ambiente cuando se implemente el receptor.

| Operación | Entrada observada | Qué espera el proceso |
|---|---|---|
| `POST /satelite/api/buinzoo/login` | `username` y `password`. Hasta tres intentos y tiempo de espera de 15 s por intento. | HTTP exitoso con `status` igual a `success` y `token` no vacío. Si falla, se interrumpe la carga. |
| `POST /satelite/api/buinzoo/entrada` | Cabecera `X-Token` con el valor devuelto y `Content-Type: application/json`. Tiempo de espera de 15 s. | Evalúa el JSON recibido aun ante error HTTP. Requiere `status = success` y `procesados > 0` para la ruta normal de éxito. |

### Ejemplo de una petición de entrada

```json
{
  "documentos": [{
    "nro_sucursal": 91,
    "tipo": 33,
    "folio": "NroInt 8001 Linea 2",
    "guia": "8001",
    "oc": "0057",
    "factura": "009063",
    "usuario": "prueba",
    "fecha": "2026-12-12",
    "rut_proveedor": "12345678-5",
    "glosa": "Documento ficticio de laboratorio",
    "observacion": "",
    "items": [{"sku": "DEMO-001", "linea": 2, "cantidad": 1.25, "costo_unitario": 1450.0}]
  }]
}
```

| Campo JSON | Origen o conversión del cliente |
|---|---|
| `nro_sucursal`, `tipo` | Constantes por emisor. El tipo 33 es distinto del tipo de movimiento E de la extracción. |
| `folio` | Cadena exacta `NroInt {NroInt} Linea {Linea}`. Conservar espacios, mayúsculas y grafía. |
| `guia`, `oc`, `factura` | `NroInt`, `Orden` y `Folio_Factura` llevados a texto. Conservar los ceros disponibles. |
| `usuario`, `fecha` | `Usuario` y `Fecha_Inv` en formato AAAA-MM-DD. No confundir fecha del movimiento con fecha de carga. |
| `rut_proveedor` | `CodAux` más guion y dígito verificador calculado por el emisor. |
| `glosa`, `observacion` | Glosa de la cabecera y texto vacío. |
| `items[0].sku`, `items[0].linea` | `CodProd` y `Linea` convertida a entero. |
| `items[0].cantidad`, `items[0].costo_unitario` | `CantIngresada` y `PreUniMB` enviados como números. Las unidades guardadas en MySQL quedan fuera del JSON. |

### Qué hace que una fila deje de reintentarse

| Respuesta | Efecto en el proceso actual | Respuesta propuesta para el POS |
|---|---|---|
| `{"status":"success","procesados":1}` | Intenta marcar Y y registrar la fecha. | Devolver después de confirmar la transacción. Si se reenvía idéntica, recuperar el acuse original sin sumar otra entrada. |
| Rechazo cuyo motivo contiene `ya existe`, sin distinguir mayúsculas | Intenta marcar Y y cuenta un fallo. Lee primero `rechazados[0].motivo` si existe, o usa `message`. | Reservar esa expresión exclusivamente para una línea idéntica que efectivamente se aplicó. Preferir el acuse original. |
| Clave repetida con SKU, cantidad, costo u otros datos distintos | Podría ocultarse una corrección si el motivo contiene la expresión anterior. | Proponer HTTP 409 y `{"status":"error","procesados":0,"message":"Folio con datos distintos"}`. Mantener pendiente y alertar. |
| `procesados = 0` sin duplicado reconocido, token vencido, rechazo de validación, timeout o JSON ilegible | La línea queda pendiente si nadie más la marcó. | Entregar error estructurado sin la frase reservada, identificar la causa y conciliar antes de corregir. |

**Riesgo crítico.** Un texto como «el SKU ya existe» puede dejar marcada una recepción que nunca ingresó. Para el cliente actual importa el contenido del mensaje, aun si el HTTP indica error. Definir un código estable para una futura versión del emisor y mantener la compatibilidad hasta completar su transición.

## 3. Cómo aplicar la entrada una vez

1. Autenticar el emisor y comprobar su autorización para la sucursal. Resolver empresa, bodega y SKU con un mapa versionado. Sin equivalencia de unidad o bodega se retiene la línea con un diagnóstico.
2. Comprobar que `folio` corresponde a la guía y línea. Probar como clave de negocio la combinación de empresa, sucursal, tipo, guía y línea. Validar su unicidad histórica, incluidas posibles reutilizaciones por período o proveedor, antes de fijar el índice. No deduplicar solo por SKU, monto o número de factura.
3. Reservar la clave bajo una restricción única. Comparar los valores de negocio normalizados con el registro previo. Una repetición idéntica tendrá el mismo acuse. Una corrección con la misma clave requiere revisión y un ajuste trazable.
4. Guardar entrada, movimiento de kardex, saldo disponible, costo histórico y acuse en una transacción. Proteger la recepción concurrente del mismo SKU. Conservar cantidades y costos decimales, unidad base, factor efectivo y documento de origen. Una línea fallida no debe dejar stock huérfano.
5. Devolver el acuse después de la confirmación. Si se pierde la respuesta o el emisor falla al marcar Y, el próximo envío recupera el mismo resultado. Medir por sucursal líneas leídas, nuevas, repeticiones, conflictos, pendientes, antigüedad máxima y diferencias de cantidad y valor por SKU.

## 4. Revisión de código y puntos de control

| Evidencia leída | Consecuencia y acción propuesta |
|---|---|
| `BODEGA_SOFTLAND` contiene los dos extractores, `config_comer.cfg`, `config_karibu.cfg` y `ETL-BODEGA_COMER.py.bkp`. | El respaldo usa otro criterio de fecha e identificación, con `gm.NroInt` y referencias documentales. Tomar los dos archivos .py activos como base y confirmar el ejecutable agendado. |
| `ETL-BODEGA_KARIBU.py` abre `config_comer.cfg` aunque hay archivo propio. La consulta selecciona explícitamente `KARIBUSPA` y `BK`. | Revisar si se comparte configuración intencionalmente, incluido el asunto del correo. El hallazgo por sí solo no demuestra mezcla de bodegas. Probar conexión y destino en homologación. |
| Ambos extractores convierten `CantIngresada` a `float` y `PreUniMB` a `int` antes de insertar. | Un costo 1450,75 podría llegar como 1450. La precisión ya perdida no se recupera en la API. Contrastar SQL Server, MySQL, JSON y kardex para acordar redondeo y corregir la fuente si procede. |
| `BODEGA_API_RESTO` contiene ambos emisores, `config_comer.cfg`, `config_karibu.cfg` y `etapa2_resto_carga_comer.py.backup`. | El respaldo usa Bearer. Los emisores actuales usan `X-Token`. La URL de destino está en el código. Parametrizar el cambio de host y evitar envíos paralelos a dos inventarios productivos. |
| Hay credenciales en archivos de código o configuración, verificación TLS desactivada en peticiones y registro detallado de cuerpos. | Antes del corte, separar credenciales del código, revisar rotación, validar certificados, enmascarar datos sensibles y restringir los reportes. Los ejemplos y pruebas incluidos son independientes del acceso real. |
| Límite de 1.000 líneas sin orden explícito y relectura de ocho fechas. | Verificar que líneas inválidas no impidan el avance del resto, alertar por antigüedad y definir reproceso para correcciones o fechas fuera de ventana. |

**Referencias para el desarrollador.** En ambos extractores, revisar `cargar_config`, `conectar_sqlserver`, `obtener_proveedores`, `get_movimientos`, `insertar_movimiento` y el bucle de fechas en `main`. En ambos emisores, revisar `get_auth_token`, `update_mysql_status`, `load_to_resto_api` y la consulta de pendientes en `main`.

## 5. Corte y retorno

- **Antes.** Comparar la misma muestra en una copia aislada, incluyendo dos líneas de una guía, costos fraccionarios, ambas sucursales y un reenvío después de perder el acuse. Revisar si los comprobantes de traslado aparecen también como ingreso de compra.
- **Corte.** Pausar el enviador de la ruta, conciliar las filas N e Y con comprobantes y existencias, registrar el último acuse y la lista completa de pendientes. Fijar qué entradas ya están incluidas en el saldo inicial. Asignar un único destino activo por empresa y bodega. Las tablas actuales tienen un solo indicador de envío por fila.
- **Primera recepción.** Enviar una línea controlada, contrastar la cantidad y el costo en kardex y verificar la marca de la interfaz. Continuar por lote solo tras conciliar. No considerar el correo como prueba única de recepción.
- **Retorno.** Pausar la ruta, listar por clave qué aplicó cada sistema y qué recibió acuse. Conciliar lo ya aplicado en el POS nuevo antes de volver a habilitar el destino anterior. No restablecer todas las marcas a N. Conservar diferencias abiertas y evidencia de la decisión.
