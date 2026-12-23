# Arquitectura propuesta de tamboPOS

[Resumen](../README.md) · [Criterios por código](Criterios.md) · [Plan de entrega](Plan-de-entrega.md)

**Estado de la decisión.** El RFP exige operar con servicios en la nube, tolerar desconexiones y distribuir los maestros a 34 locales. El diseño siguiente es una propuesta para contrastar en terreno. Las tecnologías definitivas dependen de las capacidades del equipo, los equipos físicos y los contratos de integración.

## 1. Componentes y límites

Proponemos una aplicación central modular, con un único despliegue inicial del servicio de negocio. Cada caja mantiene una copia de los datos necesarios y un registro local recuperable. La administración y la reportería se centralizan. El primer prototipo debe probar que el cierre y la recuperación siguen funcionando al cortar la conexión y reiniciar el equipo.

| Componente | Responsabilidad propuesta | Prueba para elegir tecnología |
|---|---|---|
| Portal y acceso | Autenticar desde `tambopos.app` y resolver opciones por usuario, módulo, local y estación. | Probar un destino, varios, ninguno, consulta fallida y revocación tras elegir. |
| Cliente de caja | Interfaz táctil y teclado, precios vigentes, sesión, permisos y flujo de cada rubro. | Ejecutar en el modelo real de caja una venta con lector, impresora, pérdida de red y reinicio. |
| Persistencia local | Guardar el movimiento local y el trabajo pendiente en una misma transacción. | Forzar un cierre de la aplicación durante la escritura y demostrar recuperación sin líneas huérfanas. |
| [Conector de DTE Monitor](DTE-Monitor.md) | Preparar el TXT completo, entregarlo a un único Monitor en Windows y conciliar la salida con la venta. | Reiniciar entre entrega y confirmación, recuperar un documento móvil y reimprimir sin duplicar. |
| Conector de impresión | Procesar trabajos por estación y copia. Aislar fallas de una impresora. | Retirar el papel de una estación y probar la impresora de respaldo sin interrumpir la APK. |
| Android Getnet App to App | Tomar la cuenta por local y entregar el monto a la app de pago en la misma máquina. | Interrumpir la app al volver del pago. Recuperar el intento sin cobrar otra vez. |
| Conector Getnet C2C | Relacionar caja, máquina e intento desde el servicio de pagos. | Probar dos cajas, dos terminales y respuestas cruzadas o tardías. |
| APK de cocina | Recibir pedidos del local por estación. Registrar preparación y término en paralelo a la impresión. | Completar en papel durante un corte y reconciliar la pantalla al reconectar. |
| Recepción de bodega | Conservar login, X-Token y entrada por línea. Resolver sucursal, bodega, unidad y SKU. | Enviar dos veces la misma guía y línea y cambiar el costo en un tercer intento. |
| API y sincronización | Publicar versiones de maestros. Recibir operaciones con una clave estable y responder con la referencia del resultado previo ante repeticiones. | Interrumpir la respuesta después de guardar y reenviar el mismo mensaje dos veces. |
| Aplicación central | Reglas de venta, caja, pedidos, documentos, inventario, costos, permisos y conciliación. | Rastrear un ajuste desde la venta hasta Finanzas y Bodega. |
| Datos centrales | Mantener movimientos, saldos, costos por fecha y auditoría. | Restaurar una copia de prueba y reproducir el cuadre de un día seleccionado. |
| Capa de lectura de ventas | Proyectar cinco entidades estables desde el modelo nuevo para la ETL vigente. | Comparar ventanas completas, correcciones y cobros por local y flujo contra un destino de prueba aislado. |
| Administración | Publicar parámetros, asignar terminales, configurar impresoras, consultar diferencias y pendientes. | Cambiar una tarifa y una ruta de impresión para una sola caja sin alterar las demás. |

**[Stack recomendado](Stack-tecnologico.md).** En cada caja Windows con i5 de 14.ª generación, 8 GB DDR5 y térmica estándar, probar Electron, Angular, TypeScript, SQLite y una instalación propia de DTE Monitor. Para AWS, una API modular Node.js con Express y RDS MySQL. Administración con Angular. Para las dos APK, Kotlin en Android Studio. Los desarrolladores tienen experiencia en este entorno. Probar 10 ventas/min por caja, hasta 680 ventas/min en las 68 cajas fijas y el tráfico de recuperación.

### Límite entre el portal y los módulos

El [mapa de tamboPOS](tamboPOS-Portal-y-accesos.md#mapa) identifica el sitio y los cinco módulos. Proponemos separar la presentación pública de las consultas privadas. La identidad del usuario permite consultar las asignaciones. El servidor deduce el destino autorizado y valida nuevamente los permisos cuando se abre el módulo.

| Destino | Ámbito que debe comprobar el servicio |
|---|---|
| Administración | Función y locales permitidos. Publicar precios y revisar cierres son permisos distintos. |
| AABB, Retail o Restaurante | Rubro, local y dispositivo registrados. Al entrar al cliente Windows, recuperar únicamente el turno autorizado. La redirección no abre una caja automáticamente. |
| Cocina | Local y estación. La pantalla y la APK Android comparten la identidad de cada pedido y ronda. |

El inicio interactivo de tamboPOS se mantiene separado de la autenticación técnica de las entradas de bodega, la extracción del ETL y las devoluciones de pago de Getnet. Las integraciones conservan sus contratos. El [diseño de sesión](tamboPOS-Portal-y-accesos.md#sesion) detalla el tratamiento de enlaces directos y equipos compartidos.

## 2. Qué debe pasar ante una interrupción

**[Escenario A](Operacion-sin-internet.md).** Las cajas se comunican con AWS y trabajan sin coordinación entre sí durante un corte. Cada una usa solo su propia capacidad de emisión. Durante la contingencia el POS admite boletas con Pago offline y comprobante obligatorio de terminal independiente. La cantidad de folios utilizables define la autonomía.

```mermaid
sequenceDiagram
    participant C as Caja Windows
    participant L as SQLite local
    participant T as Terminal externo
    participant D as DTE Monitor
    participant N as API en AWS
    C->>L: Comprobar que no hay pago incierto y proteger capacidad local
    alt No hay capacidad
        L-->>C: Pausar antes de cobrar
    else Operación habilitada
        C->>T: Cajero digita monto en la máquina
        T-->>C: Cajero verifica aprobación e ingresa comprobante
        C->>L: Persistir pago, venta y trabajos pendientes
        L->>D: Conector local entrega TXT
        D-->>L: Procesar evidencia y guardar referencia
        Note over C,L: La caja recupera pendientes al reiniciar
        L->>N: Al volver internet publicar con las mismas claves
        N-->>L: Acusar el resultado una sola vez por operación
    end
```

El diagrama ilustra la aprobación externa. El cajero intercambia los datos con la máquina de manera manual. Ante rechazo definitivo se cierra el intento sin generar una boleta. Con resultado desconocido se conserva el intento y se impide cobrar otra vez. La cola comercial y el envío tributario se recuperan por separado.

- Registrar por separado la venta, el intento de pago, el DTE, la impresión y la entrega al ERP. La confirmación de uno no demuestra el resultado del resto.
- Conservar por operación el identificador, caja, local, turno, operador, hora local, versión del catálogo y payload de negocio. Si una clave ya usada llega con otro importe o contenido, retener la discrepancia para investigación.
- Al reconectar, enviar operaciones en orden por caja y respetar dependencias. Una devolución debe referenciar la venta de origen. Recuperar los pendientes después de un reinicio.
- Acotar los reintentos y escalar los errores permanentes. Registrar responsable, antigüedad y última respuesta de cada pendiente. No repetir automáticamente una acción externa que podría haberse ejecutado.
- Una mesa en Karibu mantiene una sola caja responsable durante un corte. Evitar traspasos y edición desde otra caja sin conexión. Validar con Operaciones la recuperación ante pérdida del equipo.

## 3. Pago, documento y preparación

```mermaid
flowchart TD
    A["Intento de pago registrado"] --> B{"Resultado del proveedor"}
    B -->|Aprobado| C["Aplicar pago una vez"]
    B -->|Rechazo definitivo| D["Permitir otro intento"]
    B -->|Desconocido| E["Bloquear un segundo cobro"]
    E --> F{"Consulta o conciliación"}
    F -->|Aprobado| C
    F -->|Rechazado| D
    F -->|Sin evidencia| G["Pendiente de Tesorería"]
```

**Dos caminos de pago.** App to App origina la instrucción en la propia máquina. En C2C la caja solicita el cobro al servicio de AWS, que conserva las credenciales de Getnet y consulta el resultado. Ambos canales comparten la [reserva del saldo y el cierre de la cuenta](Getnet-y-cocina.md). La [guía de conexión](Integracion-Getnet.md) distingue cómo recuperar cada intento antes de cerrar el terminal.

**Pago no integrado.** Exigir el número de comprobante de Transbank u otra marca en el medio Pago offline. Guardar valor original, monto, terminal, adquirente, operador, turno y fecha. Antes de iniciar el pago verificar disponibilidad de folios y resolver cualquier intento anterior incierto. El terminal requiere su propia autorización.

**Documento.** La caja fija usa su propio [DTE Monitor](DTE-Monitor.md). La boleta de la venta iniciada en la máquina Getnet se imprime allí mismo. Validar el generador y la recuperación de esa boleta sin emitir en dos canales. La impresión física, el documento y el pago tienen confirmaciones independientes.

**Preparación.** En Fast Food, la confirmación del pago genera un pedido con una copia de cocina y dos de armado. Usar una clave por pedido, ronda, estación y número de copia para distinguir una copia prevista de una repetición accidental. Si no hay confirmación física, ofrecer una reimpresión identificada y autorizada. En Karibu, cada ronda se envía antes del pago y solo contiene los ítems nuevos o cambios explícitos. La APK recibe el mismo trabajo lógico que las comandas. Su clave es independiente del número de copias.

<a name="reglas-restaurante"></a>
### Líneas confirmadas y correcciones de restaurante

Propuesta derivada de la [revisión de TastyIgniter](TastyIgniter-practicas-POS.md). La venta y cada ronda conservan los datos que vio el operador. Si el catálogo cambia entre el pedido y el cierre, el sistema puede reconstruir qué se preparó y qué se cobró.

| Operación | Identidad y datos que se guardan | Qué hacer al repetir |
|---|---|---|
| Cotizar | Local, cuenta, versión, identificadores de línea, cantidades, opciones, regla, precios y neto. | Si cambian las líneas, renovar la cotización aunque el bruto coincida. Con un pago en curso, resolverlo antes de editar. |
| Confirmar ronda | Local, cuenta, ronda y versión esperada. Guardar por línea el precio, receta, extras, garzón y ruta vigentes. | Consultar primero la identidad de la ronda. Si coincide con la ya recibida, devolver su resultado. Para una ronda nueva con versión obsoleta, mostrar el conflicto. |
| Corregir un plato | Corrección con identificador propio, línea de origen, cantidad, motivo, autorización y estado de cocina. | Conservar el original y procesar una sola corrección por identificador. Si ya se preparó, derivar la merma. |
| Comprometer insumos | Bodega, insumo, unidad, cantidad y referencia a la línea y al intento o ronda. | Calcular la demanda conjunta. Conservar reserva, liberación y consumo por separado. El cierre no descuenta por segunda vez lo ya aplicado. |
| Distribuir trabajo | Ronda o corrección, estación y versión de ruta capturada. La copia física agrega su ordinal. | Conservar el destino original salvo redirección autorizada. Reimprimir no repite la preparación. |

**Pendiente con Operaciones.** Durante un corte no existe una reserva común en tiempo real entre cajas. Registrar la última versión de disponibilidad conocida, conciliar ventas diferentes al reconectar e identificar cualquier faltante. La pausa temporal por equipo averiado es una regla comercial propuesta, independiente del saldo contable. La asignación previa de cupos para artículos críticos queda por evaluar.

## 4. Datos de negocio

| Entidad | Identidad y relación mínima | Regla que proteger |
|---|---|---|
| Local, caja y turno | Local, terminal, turno, usuario y apertura. | Una sola sesión de caja activa por posición según regla aprobada. |
| Venta y línea | Identificador de operación, artículo, precio, cantidad, rebaja y versión de catálogo. | Conservar importes y composición vigentes al vender. |
| Cuenta | Local, bodega de consumo, turno, operador, versión, saldo y mesa si aplica. | Cambiar la asignación de un terminal no cambia el local de una venta. |
| Intento de pago | Cuenta, identificador de intento, canal, terminal, monto y referencia externa. | Evitar cobros repetidos incluso si dos canales compiten por el mismo saldo. |
| Trabajo de cocina | Local, pedido, ronda, estación, versión, operador, hora y estado. | Distinguir la impresión de una copia del avance de preparación. |
| Solicitud y detalle | Empresa, bodegas, folio, línea, comprobantes, unidades y cantidades por etapa. | Cada despacho y recepción genera un solo movimiento por línea y remesa. |
| Recepción de compra | Empresa, sucursal, tipo, guía, línea, SKU, cantidad, costo y acuse. | Una respuesta perdida no duplica el ingreso. Un cambio de contenido requiere conciliación. |
| Documento | Venta, tipo, referencia del emisor, folio y estado. | Reimpresión y nueva emisión son operaciones distintas. |
| Mesa y ronda | Mesa, cuenta, garzón, ronda, ítems y destino. | Una ronda no repite el contenido ya entregado a cocina. |
| Movimiento de stock | Origen, línea, bodega, SKU, unidad, cantidad decimal y fecha efectiva. | Conservar la precisión y distinguir recepción, consumo y reversa. |
| Receta y costo | Producto, versión, vigencia, ingredientes, rendimiento y costo a fecha. | Una receta nueva no modifica el margen histórico. |
| Beneficio y reserva | Beneficio, regla, origen, período, local, cuenta y versión, titular referenciado, intento, vigencia y usos. | Reservar antes de pagar. La fecha de expiración no libera un intento en curso. |
| Uso confirmado | Origen de venta, local, venta, operador, descuento, neto, comprobante y ajuste. | El mismo cierre consume un uso. El DTE puede completarse después. |
| Canje web | Orden, perfil cuando aplique, producto ya pagado y referencia de canje. | Impedir entregar dos veces y no generar un nuevo cobro. |
| Auditoría | Actor, acción, autorización, objeto, instante y resultado. | Conservar quién autorizó cada excepción sin exponer información innecesaria. |

### Recorrido de una transferencia

```mermaid
stateDiagram-v2
    [*] --> Abierta
    Abierta --> Enviada
    Enviada --> EnProceso
    EnProceso --> Despachada
    Despachada --> Recepcionada
    Recepcionada --> [*]
    state "En proceso" as EnProceso
```

Según el anexo A, conservar usuario, fecha y hora de cada transición, observaciones, SKU, unidad y las cantidades solicitada, despachada y recibida. Ejemplo para probar el control de diferencias, con 10 kg solicitados, 9,5 kg despachados y 9,25 kg recibidos. El faltante de preparación es de 0,5 kg y la diferencia en traslado es de 0,25 kg. Falta acordar quién regulariza cada diferencia y cuándo se actualiza el stock en tránsito.

La [especificación de traspasos](Traspasos.md) cubre pantalla, comprobantes, efecto propuesto en inventario y las 42 líneas del caso Karibu. El mensaje de Softland (RT-ERP-02) inicia la recepción de compra. La actualización de saldo solicitada (RF-INV-06) debe ser trazable hasta el kardex, el costo y el consumo posterior.

## 5. Contratos externos que deben levantarse

| Sistema | Intercambio previsto | Confirmar antes de implementar |
|---|---|---|
| Getnet App to App | Android entrega el monto a la aplicación de pago y recupera ventas inconclusas mediante el detalle de ventas. | Modelos, firma y rendimiento ISV, ticket, impresión en el equipo y certificación con Ionetech. |
| Getnet C2C | Servicio de pagos en AWS, Getnet Cloud y equipo asignado por terminal, sucursal y serie. | Acceso UAT del comercio, tiempos, consulta por referencia, modo del equipo y autorización de IP de salida o clave adicional para producción. |
| Mercado Pago Point | Orden de pago desde la caja al terminal. | Vinculación de equipos, referencia estable, notificaciones duplicadas, consulta y liquidación. |
| Blueline DTE Monitor | Un TXT por documento del POS. RT-DTE-01 cambia la interfaz directa SOAP del RFP por el intercambio de archivos. | Formato, referencia, folios, equipos autorizados, errores, consulta de resultado y pruebas DTE-01 a DTE-08. |
| ETL de ventas | El POS ofrece vistas de solo lectura. La ETL extrae y carga en MySQL `ventas_resto`. Los procesos habilitados continúan hacia Softland. | Validar los 51 campos, claves, rangos, rendimiento y compatibilidad de la lectura con [el anexo técnico](ETL-ventas.md). |
| Softland e inventario | [API de entradas](Entradas-Softland.md) para los dos emisores existentes. La consulta de stock es independiente. | Confirmar los destinos 91 y 38, la ruta de Retail, unidades, precisión, programas agendados y conciliación de pendientes. |
| Buk y Buinpass | Buinpass consulta elegibilidad para emitir entradas. El motor consulta por separado el padrón recurrente vía Personal Services. | Revisar bloqueos, fecha del padrón y relación entre la política mensual y los topes actuales por regla. |
| Motor e IFC | Lectura de TICKD, configuración por sucursal, administración y registro histórico en Boffice. El POS integra una API nueva. | Validar reglas por local, convivencia con Axoft y consulta de boletas, cajeros y avisos de los dos orígenes. |
| Ticketera | Oferta web, vigencia de beneficios y canje de productos previamente comprados. | Orden sola o con perfil, venta parcial, anulación, reserva y confirmación. Una respuesta de vigencia por sí sola no resuelve el consumo simultáneo. |

**Decisión pendiente sobre el QR.** Acordar el formato de `order.id` y `profile.id` sin asumir que se suman o concatenan. Separar la consulta del beneficio de la confirmación del consumo. Validar el tratamiento del RUT antes de habilitar su captura y usar datos ficticios para demostrar el flujo.

### Decisión propuesta sobre beneficios

Ver [Buinpass y descuentos](Buinpass-y-descuentos.md) y [contrato OpenAPI](../contratos/beneficios.openapi.json). Se reutilizan el detector del motor y los beneficios de IFC. Mantener explícita la propiedad de cada grupo de locales por regla. La nueva API debe consultar la elegibilidad con independencia del estado de inyección en Axoft. En los locales migrados, sustituir esa inyección por una reserva previa al pago.

```mermaid
stateDiagram-v2
    [*] --> Reservada
    Reservada --> Vencida: Vence antes de cobrar
    Reservada --> Liberada: Se abandona sin pago
    Reservada --> EnPago: Se protege el importe
    EnPago --> EnPago: Cobro incierto
    EnPago --> Liberada: Rechazo definitivo
    EnPago --> Confirmada: Venta saldada
    Confirmada --> Confirmada: Se vincula la boleta
    Confirmada --> Revertida: Ajuste autorizado
```

En una transacción, bloquear el saldo global de la persona, regla y período, validar la cuenta y sumar usos confirmados más reservas que estén ocupando cupo. Si existe un límite, impedir que el total lo exceda. Bloquear en orden estable si aplica más de un tope. Para uso ilimitado mantener igualmente la trazabilidad. La clave de idempotencia se asocia a operador autorizado, acción y contenido. Validar una sola ejecución por beneficio y venta incluso si cambia la clave del reintento.

La caja debe obtener la reserva protegida antes de enviar el neto a Getnet. Mantener una cola persistente para confirmar el uso tras un cierre y reintentar sin repetir cobro, inventario, comanda ni aviso. Si el resultado es desconocido, recuperar la reserva y conciliar el intento original. Si la operación ya se cobró, no liberar por vencimiento ni por retiro manual. El esquema de ejemplo cubre pago total. Acordar reglas para pago parcial, devoluciones parciales, rebajas acumulables y redondeo.

**Contadores durante la convivencia.** El motor actual recalcula `usos_registrados` desde `descuentos_ejecutados_resto`. Antes de compartir un beneficio entre sistemas, unificar el origen de ese cálculo y la consulta histórica de Boffice. Impedir que una sincronización antigua sobrescriba usos nuevos. Para los cupos que se dividan entre sistemas se necesita una reserva común antes del cobro o un corte conjunto de su cobertura.

### Decisión de compatibilidad con la ETL

Mantener el modelo de destino en MySQL y las reglas de consolidación. La fuente actual es SQL Server por local. La propuesta centraliza el POS y expone un esquema de integración de solo lectura, con identificación inequívoca de local y flujo. Si cambia el motor, se debe adaptar y verificar el lector, las conversiones y los filtros. El motor se elige tras comparar los resultados de las cinco entidades. Durante la coexistencia, la ruta por local y período decide qué origen alimenta el destino.

La conexión de la ETL a una base central solo demuestra acceso a esa base. Para evitar que un local desconectado figure actualizado, contrastar el estado de la extracción con la hora de última sincronización de cada caja. Esta señal operativa es independiente de las cinco entidades.

### Compras desde Softland

Mantener `BODEGA_SOFTLAND` como extractor y `BODEGA_API_RESTO` como emisor durante el cambio de receptor. El nuevo POS implementará el [perfil OpenAPI](../contratos/entradas-bodega.openapi.json). Desacoplar la interfaz existente de las tablas de negocio mediante un adaptador en el servicio central. Hay un solo indicador de envío por fila. El corte asigna cada entrada a un único destino y registra los acuses que ya tienen efecto en stock.

## 6. Operación y recuperación

Antes del piloto, registrar por caja el saldo verificable de folios por emisor y tipo, la antigüedad de las operaciones pendientes, las alertas y el procedimiento de reversión. Ensayar punta y reconexión simultánea. TI debe demostrar el respaldo y la restauración, la separación de perfiles y el procedimiento de ayuda para fines de semana y festivos. Confirmar qué equipos pueden operar en exteriores y qué periféricos dependen de la red del local.

**Qué debe ver soporte.** Saldo y consumo de folios por equipo, última sincronización por caja, versión del catálogo, pagos inciertos, DTE pendientes, errores de impresión, pedidos sin actualizar, terminales sin asignar, entradas sin acuse y existencias en tránsito con diferencias. Para cada alerta, identificar el turno, la operación y la acción de recuperación autorizada.
