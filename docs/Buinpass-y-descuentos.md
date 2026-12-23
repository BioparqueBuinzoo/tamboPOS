# Buinpass y descuentos en el nuevo POS

**Bioparque Buinzoo · Decisión de arquitectura propuesta · 19 de diciembre de 2026**

[Resumen del POS](../README.md) · [Casos BEN](Criterios.md#beneficios-pos) · [API propuesta](../contratos/beneficios.openapi.json) · [Consultas de diagnóstico](../pruebas/diagnostico-beneficios.sql)

**Recomendación.** Conservar Buinpass, TICKD, el motor de descuentos y la administración en Boffice. Agregar al servicio central una API que permita al POS reservar y confirmar el uso de un beneficio. Mantener la escritura en las tablas de Axoft exclusivamente para las cajas que continúan con Restô. Antes de migrar un local, demostrar que puede aplicar todos los beneficios que le corresponden.

La revisión abarca el código local de Buinpass y del motor en el repositorio BioparqueBuinzoo, revisión `9ca61a3044b1`. Se contrastaron también las rutas de Personal Services y las operaciones de Boffice que intervienen en el flujo. Los porcentajes de los scripts de instalación son referencias para pruebas. Las reglas habilitadas se deben contrastar con la base de control del motor (IFC) y con los responsables de cada local.

## 1. Qué pasa con una entrada de colaborador

```mermaid
sequenceDiagram
    participant B as Buinpass
    participant T as TICKD
    participant M as Motor
    participant I as IFC
    participant R as Restô del local
    B->>T: Crear orden del colaborador
    T-->>B: Devolver orden y URL
    B->>B: Guardar tickets y código de visita
    T->>T: Registrar validación de ingreso
    M->>T: Leer consumos de órdenes pagadas
    T-->>M: Entregar orden, validación y perfil
    M->>I: Registrar beneficio y locales
    B->>I: Consultar historial por orden
    M->>R: Habilitar porcentaje en el cliente
    R->>R: Cobrar una venta
    M->>R: Buscar el comprobante de venta
    M->>I: Registrar uso y actualizar contador
    opt Se agotó el cupo o terminó la vigencia
        M->>R: Dejar porcentaje en cero
    end
```

| Momento | Evidencia en el código | Qué demuestra |
|---|---|---|
| Solicitud | Buinpass consulta `GET /api/buk/me/eligibility`. Valida estado activo, contrato y cupo de entradas. | Que la persona puede solicitar entradas bajo las reglas de Buinpass. |
| Emisión | `POST /api/sales/v1/orders` en TICKD/Aviva. El producto se configura con `TICKD_PRODUCT_ID`, cuyo valor por defecto es 125. | Hay una orden. Buinpass crea una fila `ticket` por entrada, con `batch_id`, `external_reference` y `external_url` compartidos por la solicitud. Descuenta entradas de su propio cupo. |
| Código | `discount_codes` por usuario y fecha de visita. `buildDiscountCode` arma `103` más RUT sin puntos, guion ni dígito verificador. | El código puede estar creado antes de entrar. La web muestra el RUT sin el prefijo y genera el QR desde la URL de la orden. El RUT sirve para buscar el beneficio. |
| Quema | TICKD registra `order_items_validations.type = 'consumption'` sobre un ítem de una orden `paid`. El motor consulta esos registros. | Existe un evento de ingreso. Puede originar un beneficio si coincide con la regla y cuenta con identificador válido. |
| Habilitación | El motor guarda `descuentos` y `descuentos_sucursal` en IFC. Luego crea o reactiva al cliente en `GVA14` por sucursal. | El beneficio existe en IFC. Su disponibilidad en Restô depende del resultado de cada asignación. |
| Compra | El motor encuentra una comanda cobrada o facturada, registra la ejecución por comprobante y recalcula usos. | Hay evidencia de venta para el control de cupos. Para conciliar el ahorro hay que verificar el importe efectivamente bonificado. |

### El campo que puede inducir a error

`EntriesService.history` asigna `discountUsed` cuando encuentra `ticket.external_reference = descuentos.orden_id`. La interfaz lo muestra como **No disponible**. Esa consulta no verifica una venta en `descuentos_ejecutados_resto`. Ante error de IFC el historial de usuario sigue respondiendo sin el enriquecimiento. La vista administrativa distingue una consulta no disponible y agrupa por orden y validación.

En una solicitud de tres entradas hay tres filas de ticket y una orden común. Una coincidencia por orden puede afectar las tres tarjetas. Además, dos órdenes del mismo RUT y día pueden compartir un único beneficio. Para informar el ingreso exacto por entrada se necesita la correspondencia del ítem o validación con TICKD. No atribuir tres ingresos ni tres descuentos a partir del estado de una orden.

**Propuesta para Buinpass.** Exponer por separado el estado de ingreso que conozca TICKD, el estado del beneficio y el número de usos confirmados. Devolver «sin verificar» cuando falte evidencia. Mantener la lectura histórica de IFC mientras se cambia la pantalla. Un ticket anulado en Buinpass devuelve el cupo si corresponde al mismo período y solicita por correo la anulación en TICKD. Ese trámite requiere seguimiento separado de una eventual revocación de descuento o devolución de compra.

## 2. De dónde nacen los beneficios

| Prefijo y beneficio | Origen revisado | Valores iniciales o condiciones de referencia |
|---|---|---|
| 103 · Colaboradores AABB | Quema TICKD. La configuración inicial cruza canal `company-sales` y producto consumido 125 o 230. | 30 % en la instalación inicial. La vigencia corresponde al día de la quema en Chile. Tomar el límite de la configuración de IFC. |
| 106 · Colaboradores Retail | Padrón de colaboradores activos de Buk, una vez sincronizado el día. | Se crea inactivo con 30 % y límite general nulo. Boffice define locales y activación. |
| 107 · Colaboradores Consignaciones | Mismo padrón de Buk, con asignaciones propias. | Se crea inactivo con 15 % y límite general nulo. Confirmar si corresponde al local. |
| 100 · Araucana | Canales de Araucana configurados en TICKD. | 15 % inicial. Verificar los canales habilitados. |
| 101 · Pase anual | Productos consumidos 256, 257 o 258 vinculados al generador 100, 101, 102 o 188. | 10 % inicial. Se verifica la orden de origen del pase. |
| 102 · Padrinos | Producto consumido 259 con generador 177. | 15 % inicial. Se identifica el perfil beneficiario del ítem cuando existe. |
| 104 · Cumpleaños | El script de creación actual indica `entrance-cashier`, producto 28 y RUT. Hay soporte de pasaporte para este prefijo. | 10 % inicial. El README del motor describe otra regla con 186/187 y OIV. Resolver con la configuración vigente. |
| 105 · Familia | Autorizaciones recurrentes por persona. | Configuración inicial inactiva, 0 % y cinco usos diarios. Boffice puede cambiarla. Verificar avisos de uso. |
| 900 · Manual | Boffice registra el descuento y sus asignaciones en IFC. | Vigencia, porcentaje, límite y cobertura propios. La configuración reservada se mantiene fuera de la detección TICKD. |

**Cuatro controles distintos.** El cupo anual de entradas de Buinpass se calcula por antigüedad y período, con posibles extras. El beneficio 103 depende de una quema y se agrupa por regla, persona y día. Los recurrentes 106 y 107 pueden existir sin visitar el parque. El límite mensual de N descuentos de `RF-DES-01` y `RT-INT-01` es una regla del RFP que aún requiere definir a qué beneficios se aplica y si comparten saldo. Generar un solo beneficio por día tampoco fija por sí mismo la cantidad de usos de ese beneficio.

### Selección y vigencia en el motor

- El proceso se ejecuta al arrancar y luego intenta iniciar un ciclo cada 60 segundos sin superponerlos. El tiempo real hasta caja puede ser mayor. El motor actual funciona en segundo plano y carece de un endpoint de autorización para el POS.
- Lee el último `MAX(fecha_evento)` de origen `tickd` y consulta desde esa marca inclusive. Recorre ventanas diarias en hora de Chile y puede recuperar días atrasados. Las altas manuales no deben adelantar la lectura de ingresos.
- Las reglas, fuentes, aplicaciones y sucursales se obtienen de IFC. TICKD aporta la orden, la validación del ítem (OIV), el canal, el producto y el perfil. Se prioriza `order_items.profile_id` sobre `orders.profile_id`. Cuando corresponde, `originalPassOrder` permite comprobar el producto generador.
- La detección elimina repeticiones por configuración y orden, y para las reglas por RUT también por identidad y día. IFC comprueba orden, OIV, beneficio diario y código activo según las claves aplicables. Guarda el porcentaje y `usos_maximos` en cada beneficio. En los recurrentes, el valor individual puede reemplazar al general. Un límite general nulo permite usos ilimitados.
- Para 106 y 107, Personal Services entrega `GET /api/buk/service/active-employees?date=AAAA-MM-DD`. El motor cruza `buinpass.blocked_persons` por `buk_person_id`, actualiza el padrón y las autorizaciones y registra la fecha en `buk_colaboradores_sync`. Sin sincronización válida del día, pospone la nueva generación de esos dos beneficios. Verificar la política para bloqueos posteriores a la sincronización.

## 3. Qué se perdería al apagar Restô

| Dependencia actual | Función que sostiene | Reemplazo recomendado |
|---|---|---|
| `GVA14` en SQL Server por sucursal | El motor busca `CODIGO_AFINIDAD`. Crea o reutiliza el cliente, actualiza `PORC_DESC` y guarda `ID_GVA14` y hora de inyección en IFC. | Consulta de beneficios aplicables al local y a la cuenta. Conservar el código como referencia de búsqueda. El nuevo POS puede vender sin crear un cliente ficticio por beneficio. |
| `TRA19`, `GVA55` y `GVA12` | Se relacionan cliente de seis dígitos, comanda, número de comprobante y bonificación. Se consideran estados C o F desde la inyección. | Registrar el uso explícitamente al cerrar la venta con descuento aplicado, con referencia de venta y cuenta. Admitir documento tributario aún pendiente. |
| `descuentos_ejecutados_resto` | Se deduplica por descuento, sucursal y número de documento. Se recalculan usos globales a partir de las ejecuciones. | Historial conjunto de ambos orígenes. Añadir identidad de origen y venta, y distinguir empresa, tipo y folio al llegar el documento. Evitar contar dos veces el mismo hecho. |
| `GVA12DE` y `boletas_resto` | Se completa después el cajero, la representación de la boleta y su timbre cuando llegan. | El nuevo POS informa el cajero y un vínculo interno al comprobante. Completar el documento después, sin consumir otro uso. |
| Boffice y alertas | Administra reglas, altas, excepciones, retiros por sucursal o globales, informes, consulta de boletas y avisos. | Mantener la operación central y adaptar la consulta a ambos orígenes. Verificar el retiro de beneficios reservados y el envío único de avisos. |

**Dos riesgos comprobables en el diseño actual.** La detección se hace después de la venta. Si dos locales cobran antes del siguiente ciclo, seleccionar solo los primeros N comprobantes para el contador no evita que otras ventas ya hayan recibido la rebaja. Además, la consulta usa una unión opcional con `GVA12` y puede devolver descuento cero. El código no exige allí un monto positivo. Conciliar esos casos antes de usar el contador como medida del ahorro. Son riesgos observados en la lógica, sin evidencia de que hayan ocurrido en producción.

El motor revisa los retiros manuales, valida usos y vencimientos, genera los beneficios recurrentes y luego inyecta pendientes. Al agotar el cupo retira el porcentaje en las sucursales correspondientes, conservando el cliente. Si una sucursal no responde, queda trabajo por conciliar. Al vencer se retiran las asignaciones que pudieron verificarse y se reintentan las demás. Conviene revisar las asignaciones pendientes o con error y cualquier porcentaje activo que pueda sobrevivir al corte.

## 4. Arquitectura propuesta

```mermaid
flowchart TD
    B["Buinpass"] -->|Emite orden| T["TICKD"]
    T -->|Validaciones| M["Motor de descuentos"]
    K["Buk y bloqueos de Buinpass"] -->|Padrón| M
    M --> I[("IFC: beneficios y cobertura")]
    O["Boffice"] <-->|Administración y reportes| I
    I --> L["Adaptador Restô"]
    L <-->|Solo locales antiguos| R["Axoft"]
    L -->|Usos conciliados| U[("Historial de usos")]
    I --> A["API central de beneficios"]
    P["Caja y Getnet App to App"] <-->|Consultar y reservar| A
    A <-->|Confirmar y recuperar| U
    U --> O
```

La API puede implementarse como módulo del servicio central del POS, compartiendo la lógica de negocio con el motor. El proceso periódico continúa leyendo TICKD y Buk. Las cajas nunca escriben en IFC ni en las bases de otras sucursales. El motor y la API deben compartir un contador consistente y una política de propiedad por beneficio durante la migración.

| Paso | Acción de caja o del servicio | Resultado |
|---|---|---|
| Consultar | Buscar por RUT, código o referencia de ticket validada. Enviar local, cuenta, versión y referencia de carrito. | Mostrar alternativas vigentes, motivo de rechazo y monto calculado en servidor. Una consulta no gasta cupos. |
| Reservar | Elegir una alternativa. El servicio verifica vigencia, local, identidad, reglas, líneas elegibles, versión de la cuenta y cupo global bajo bloqueo transaccional. | Una reserva por intento. Con un solo uso disponible, la segunda caja recibe un conflicto. |
| Iniciar pago | Antes de instruir a Getnet, proteger la reserva asociándola al intento y fijar el importe final. | El terminal recibe el neto. Con pago incierto la reserva permanece protegida hasta conciliar. |
| Confirmar | La venta queda saldada y registrada con la rebaja efectiva. Adjuntar venta, caja, usuario y montos. | Una ejecución y un solo consumo. Si falta el DTE, completar el vínculo más tarde. |
| Liberar o revertir | Liberar un intento descartado sin pago. Para una venta ya confirmada, vincular una devolución autorizada y registrar la decisión de restitución. | Historial íntegro. Una nota de crédito no repone automáticamente el cupo salvo política aprobada. |

**Ejemplo de laboratorio.** Una cuenta elegible de $10.000 con una regla del 30 % queda en $7.000. El POS registra $3.000 de descuento y solicita $7.000 a Getnet. Un intento rechazado no consume el uso. Si la aprobación llega dos veces, la venta, el descuento y la rebaja de inventario quedan registrados una sola vez. El descuento es una rebaja del precio y no se incorpora como medio de pago en la ETL.

**Excepciones.** Si cambia el carrito antes del cobro, invalidar la cotización y recalcular. Mantener la restricción de descuentos del garzón en Karibu. Si se pierde la red antes de reservar, se propone consultar al cliente si desea continuar sin el beneficio o esperar. No cobrar un total distinto sin su aceptación. Si el pago ya salió, bloquear la liberación y el segundo cobro. Registrar el cierre y su confirmación pendiente en una cola persistente ante una caída. Un evento de cierre tardío nunca debe consumir un nuevo cupo.

**Regla de coexistencia para los datos.** Hoy el motor recalcula `usos_registrados` desde la tabla de ejecuciones de Restô. Al agregar ventas del nuevo POS, sustituir ese cálculo por uno que incluya ambos orígenes y deduplique por identidad de venta. Un contador nuevo que solo se incrementa en la caja podría quedar sobrescrito en el siguiente ciclo del motor.

## 5. Corte sin doble uso entre ambos sistemas

El mayor riesgo está en un beneficio con cupo compartido entre un local Restô y otro del nuevo POS. Mientras Restô pueda aplicar el porcentaje sin reservar, una consulta central por sí sola no garantiza el último uso.

1. **Inventariar en M0.** Revisar configuraciones, productos, límites, excepciones, sucursales y usos efectivos. Relacionar `sucursal_id` de IFC con el local POS. Los códigos 91 y 38 del flujo de compras son otra identificación y requieren homologación.
2. **Comparar sin aplicar.** En una copia aislada, observar qué habría autorizado la nueva API y comparar con el comprobante real. Mantener un solo responsable de descuento por venta. Revisar falsos positivos, valores cero y solicitudes duplicadas.
3. **Decidir por beneficio y cobertura.** Si ambos sistemas pueden reservar contra el mismo servicio, permitir convivencia tras probarla. De lo contrario, migrar juntas las sucursales que comparten el cupo limitado o mantener esa cobertura en Restô hasta poder hacer el corte. Elegir otro grupo para el primer piloto si hace falta.
4. **Cambiar de responsable.** Pausar las nuevas asignaciones del grupo, resolver pagos en curso y conciliar comprobantes recientes. Retirar el porcentaje anterior y verificarlo en cada sucursal antes de habilitar la nueva ruta. Separar en la configuración la elegibilidad del local y el adaptador de inyección. Desactivar la sucursal completa puede quitarle el beneficio que debe conservar.
5. **Vigilar y volver atrás.** Registrar hora de corte, saldos por beneficio y versión de reglas. Ante discrepancias, detener nuevas reservas, resolver intentos inciertos y descontar usos ya confirmados antes de reactivar Restô. Si la reactivación no respeta los saldos restantes, mantener pausado el beneficio y elevar a Operaciones.

## 6. Evidencia y decisiones

Se ejecutaron en copias aisladas 54 pruebas del motor, 48 de la API de Buinpass y 7 de la interfaz de historial. Las 109 pasaron. Incluyen deduplicación por orden y día, selección de usos, estados, horarios, emisión, anulaciones e historial. Las dependencias externas se simularon o quedaron fuera de estas pruebas. La API de beneficios es un diseño propuesto. Falta homologación con la configuración vigente, caja y terminales.

| Responsable sugerido | Decisión antes del piloto |
|---|---|
| Personas y Comercial | Confirmar porcentajes, locales y límites de 103, 106 y 107. Resolver si el límite mensual del RFP es adicional, reemplaza el actual o se aplica solo a ciertas reglas. |
| Operaciones | Definir si se aceptan RUT, código y QR por beneficio. Acordar cómo identificar al titular, cuándo avisar que el ingreso sigue pendiente y qué hacer sin red. |
| Finanzas | Definir base elegible, compatibilidad entre descuentos, redondeo, propinas, devoluciones y restitución de cupos. Conciliar boleta, descuento, pago y ETL. |
| Sistemas | Validar cruce de locales y cobertura compartida, esquema de IFC instalado, política de bloqueos y corte por grupo. Verificar en Boffice informes y avisos de ambos orígenes. |

### Mapa de código para el desarrollador

Rutas relativas a `BioparqueBuinzoo/apps`. El paquete documental excluye código de producción, credenciales y padrones de personas.

| Carpeta | Puntos de lectura |
|---|---|
| `buinpass/api/src` | `entries/entries.service.ts`, `entries/tickd-sales.client.ts`, `admin/admin.service.ts` y `admin/cancellation.service.ts`. |
| `buinpass/web/src` | `pages/Entries/EntryHistory.tsx` para QR, agrupación y estado. |
| `plataforma/motor-descuentos/src/modules/descuentos` | `services/descuentos.service.ts`, `repositories/tickd.repository.ts`, `domain/detector-descuentos.ts`, `repositories/ifc.repository.ts`, `services/buk-colaboradores-sync.service.ts` y `services/beneficios-recurrentes.service.ts`. |
| `plataforma/motor-descuentos/src/modules/sucursales` | `services/sucursales.service.ts`, `repositories/axoft.repository.ts`, `domain/usos-descuento.ts`, `repositories/descuentos-ejecutados.repository.ts` y `repositories/boletas-resto.repository.ts`. |
| `plataforma/motor-descuentos/scripts` | `migrar-configuracion-descuentos.ts`, `migrar-beneficios-recurrentes.ts` y `migrar-descuentos-manuales.ts` para comparar definiciones iniciales con la base instalada. |
| `backoffice/boffice-api/src/operations` | `motor-descuentos.repository.ts` y `motor-descuentos-withdrawal.service.ts` para administración, comprobantes y retiros. |
