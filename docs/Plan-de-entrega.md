# Plan de entrega y piloto

[Resumen](../README.md) · [Criterios por código](Criterios.md) · [Decisiones de arquitectura](Arquitectura.md)

**Propuesta de trabajo.** Dos desarrolladores comparten un producto, un tablero y un objetivo por sprint. La Subgerencia de Sistemas prioriza con las áreas, gestiona los accesos a proveedores y resuelve cambios de alcance. El usuario que ejecuta el proceso valida el resultado. Gerencia recibe por quincena una demostración, las incidencias pendientes y las decisiones que debe tomar.

## Antes del primer sprint

| Días hábiles propuestos | Trabajo de los desarrolladores | Gestión de la Subgerencia | Entregable |
|---|---|---|---|
| 1 y 2 | Observar una venta en cada formato y seguir una devolución. | Nombrar referentes de Retail, AABB, Karibu, Personas, Finanzas e Inventario. Solicitar a Getnet acceso UAT y equipos, y declarar los modelos A2A. Solicitar entornos de Point y Softland. Pedir a Blueline formato TXT, muestras y ambiente de pruebas. | Tres flujos documentados y un inventario de accesos pendientes. |
| 3 y 4 | Mapear los 51 campos de ventas y contrastar una entrada de las sucursales 91 y 38 con el contrato de pruebas. | Identificar abastecimiento de Retail, equivalencias de bodegas, horarios e índices de las tablas de interfaz. | Mapa de datos, horarios, claves y muestras anonimizadas de los tres flujos. |
| 5 y 6 | Desconectar dos cajas con rangos separados. Reiniciar tras un cobro externo. Probar la térmica y la boleta en la misma Getnet. | Validar con Blueline y Contabilidad la firma local, el saldo de folios y el envío al volver internet. | Evidencias por caja, impresora y canal. |
| 7 y 8 | Preparar una carga de 10 ventas/min por caja, probar reconexión y revisar el traspaso 6629. | Formalizar la recepción desde Softland. Resolver el RUT y permisos. | Volumen, conciliación y condiciones de prueba. |
| 9 y 10 | Contrastar el [stack recomendado](Stack-tecnologico.md) con el laboratorio y estimar las primeras historias. | Elegir local candidato, caja de respaldo y ventana de prueba. | Alcance de la primera entrega y condiciones para aprobar el piloto. |

Los plazos son orientativos. Un acceso pendiente se registra desde el primer día con responsable y fecha de seguimiento. Una simulación no sustituye una validación del equipo real.

**Gestiones de Getnet en M0.** Revisar las [consultas para Getnet e Ionetech](Integracion-Getnet.md#consultas-para-getnet-e-ionetech), pedir la pauta de certificación C2C y acordar con Blueline qué referencia entregar antes de conocer el folio. Para A2A, prever la evaluación de seguridad de la APK y reunir el [expediente ISV](Integracion-Getnet.md#certificar-la-apk) antes de completar el formulario. Los 5 a 11 días indicados corresponden a QA. Reservar tiempo adicional para la agenda, el piloto y la habilitación.

## Sprint 1 propuesto

**Meta.** Cerrar una venta de contingencia en una caja aislada con el comprobante de una máquina externa y el último folio de prueba. Reiniciar, sincronizar y comprobar el cierre ciego con un pago en efectivo conectado por separado.

| Tarjeta | Trabajo | Códigos | Evidencia de salida |
|---|---|---|---|
| S1-01 | Inicializar la caja y su catálogo en línea. | RT-ARQ-01 y 03 | Una caja Windows lista con precios, turno y folios simulados. |
| S1-02 | Abrir con $20.000 y registrar en línea una venta de $8.000 en efectivo. | RF-POS-01 y 07 | $10.000 recibidos, $2.000 de vuelto y $28.000 de efectivo esperado. |
| S1-03 | Desconectar con un folio disponible y vender por $7.000 con Pago offline. | RT-ARQ-02, RF-POS-06, RT-PAG-03 | Comprobante `000123` obligatorio. Persistencia tras reinicio. El siguiente intento sin folios se detiene antes de cobrar. |
| S1-04 | Reconectar dos veces y declarar $27.500. | RF-POS-07 | Dos ventas en total por $15.000. El cobro externo de $7.000 se concilia aparte. Solo Finanzas ve $500 de faltante. |
| S1-05 | Comprobar las cinco vistas y la referencia del DTE. | RT-ERP-01, RT-DTE-01 y 02 | Hay una sola comanda con efectivo. Releer la ventana conserva los totales. |

**Distribución en dos semanas.** El primer desarrollador prepara la interfaz Windows, los controles de pago, el comprobante y la declaración. El segundo implementa el registro SQLite, la cola, el saldo ficticio y la recepción en un entorno aislado. Probar juntos los casos [OFF-01 a OFF-08](Criterios.md#pruebas-offline). Mantener explícitos los simuladores del terminal, DTE y ERP. Los hitos M2 y M3 exigen pruebas con equipos y emisores habilitados.

## Portal y accesos por hito

Trabajo propuesto para integrar el [portal de tamboPOS](tamboPOS-Portal-y-accesos.md) en el mismo plan. La demostración del primer sprint conserva su objetivo de venta y recuperación. El hito M1 puede abarcar más de un sprint.

| Hito | Desarrollo 1 | Desarrollo 2 | Qué valida Sistemas |
|---|---|---|---|
| M0 | Preparar la matriz de módulos, perfiles, locales y estaciones. | Revisar el acceso web desde Windows y Android. | Confirmar los nombres de acceso y el proveedor de identidad. |
| M1 | Probar la resolución de destinos, una asignación retirada y los límites por equipo. | Maquetar la portada, **Iniciar sesión** y el selector. Probar el ingreso a Retail. | Revisar el flujo con una cuenta de una tienda, otra de dos módulos y otra sin acceso. |
| M4 a M6 | Verificar permisos con cada local y probar la salida en equipos compartidos. | Ensayar AABB por número, Restaurante por mesa y KDS por estación, según el piloto. | Revisar [ACC-01 a ACC-12](Criterios.md#accesos) con los usuarios de cada formato. |

## Orden de las siguientes entregas

| Hito | Requisitos que se validan principalmente aquí | Dependencia o condición para avanzar |
|---|---|---|
| M1. Caja inicial | RF-POS-01, 06 y 07, RT-ARQ-01 a 03 | Demostrar las dos ventas de S1, incluidas la contingencia simulada y la recuperación. |
| M2. Pagos y continuidad | RF-POS-06, RT-ARQ-02, RT-PAG-01 a RT-PAG-03 | Probar A2A-01 a 03 y C2C-01 a 03 sobre equipos asignados. Ensayar Point y probar el agotamiento de folios por caja, sin límite horario. Repetir con receta, mesa y DTE en los hitos siguientes. |
| M3. Documentos y ETL | RF-POS-02, RT-DTE-01, RT-DTE-02, RT-ERP-01 | Verificar [DTE-01 a DTE-08](Criterios.md#pruebas-monitor) con Blueline y Contabilidad. Ejecutar las ocho pruebas del contrato ETL con las cinco entidades en un destino aislado. Comprobar la ruta hacia el ERP en los flujos aplicables. |
| M4. Inventario y piloto Retail | RF-INV-01, RF-INV-04 a RF-INV-06, RF-COS-01, RF-COS-02, RT-ERP-02, RT-ERP-03 | Validar ENT-01 a 03 y TRA-01 a 03, saldos, costo y kardex. Antes del piloto Retail, acreditar el abastecimiento y la reversión del corte. |
| M5. Fast Food | RF-POS-03 a RF-POS-05, RF-INV-02, RF-INV-03, RF-COS-03, RF-IMP-01, RF-IMP-03 | Menú y receta desde Getnet App to App. Tres impresiones y una sola preparación. Probar KDS-01 y 02, producción y margen. |
| M6. Restaurante Karibu | RF-RES-01 a RF-RES-06, RF-IMP-02 | Mesa con dos rondas y varias estaciones. Probar KDS-03, cierre integrado y pago externo por separado. Conciliar la propina. |
| M7. Despliegue | Revalidar los requisitos aplicables de la etapa 1 en cada formato. | Autorizar grupos sucesivos tras comparar cierres y tiempos. Cubrir 10 locales de Retail, 23 de Fast Food y Karibu. |
| M8. Colaboradores | RF-DES-01, RT-INT-01 | Probar la regla mensual del RFP una vez definida la cobertura. Verificar cambio de mes y reservas en curso con BEN-12. |
| M9. Ticketera y fidelización | RF-DES-02, RF-DES-03, RT-INT-02, RT-INT-03 y RF-DES-04 provisional | Probar publicación web, descuentos y canje concurrente. Resolver el RUT antes de habilitarlo. |

El orden de la tabla propone una secuencia de demostración. Un hito puede tomar más de un sprint. Si se requiere margen por producto en el piloto Retail, adelantar esa parte de RF-COS-03, sin esperar al módulo de recetas. Las historias y fechas posteriores se estiman con el rendimiento observado en los primeros ciclos y la disponibilidad de proveedores.

## Cómo repartir la ampliación entre dos desarrolladores

**Mantener el primer sprint enfocado en la caja.** Iniciar las gestiones externas en M0. Una vez demostrada la primera venta, tomar un objetivo funcional a la vez. Las filas indican una secuencia propuesta de trabajo y no fijan una quincena por fila.

| Orden | Desarrollador 1 | Desarrollador 2 | Demostración conjunta |
|---|---|---|---|
| 1 · M2 | Iniciar C2C en caja y mostrar el estado incierto. | Probar primero con el simulador y luego con el equipo asignado. Consultar la operación al servidor y al terminal. | Perder la respuesta, recuperarla y repetir la aprobación. Comprobar un solo pago antes del cierre del terminal. |
| 2 · M2 | Probar Venta, Detalle de Venta y Cierre de Caja en cada modelo A2A declarado. | Reutilizar la reserva del saldo, validar asignación local y conciliar entre canales. | Reiniciar la APK tras un cobro, bloquear el segundo intento desde caja y recuperar el pago por ticket. |
| 3 · M4 | Reproducir los contratos de login y entrada en un entorno aislado. | Aplicar stock y costo una vez por línea e implementar la consulta del kardex. | Perder el acuse y recuperar el mismo resultado sin sumar otra entrada. |
| 4 · M4 | Crear la bandeja de traspasos, escaneo, detalle y exportación. | Desarrollar transiciones, comprobantes, tránsito y regularización. | Comparar solicitud 6629 y ensayar una recepción con faltante en unidad conocida. |
| 5 · M5 y M6 | Implementar la APK de cocina, su lista y sus dos acciones. | Distribuir por estación a pantalla e impresoras. Recuperar pendientes. | Preparar un combo y dos rondas en Karibu. Reconectar una estación sin repetir pedidos. |

Si el proveedor demora la habilitación, avanzar con los ejemplos y conciliación de bodega en ambiente aislado. La aprobación de pagos seguirá abierta hasta la prueba en terminal real. Las [15 pruebas de aceptación](Criterios.md#ampliacion) indican qué evidencia se necesita. Registrar los resultados de cada demostración en el tablero junto al código del RFP.

<a name="plan-restaurante"></a>
## Prácticas de restaurante por hito

Se proponen los [diez escenarios del análisis de TastyIgniter](TastyIgniter-practicas-POS.md#5-qué-llevar-a-las-demostraciones). Mantener el objetivo del sprint 1. Aprovechar S1-03 y S1-04 para conservar línea, versión de la cuenta y clave de reenvío. Las decisiones sobre pausas, mermas y stock durante cortes corresponden a las áreas usuarias.

| Hito y casos | Desarrollador 1 | Desarrollador 2 | Validación conjunta |
|---|---|---|---|
| M2 · TI-01 y 02 | Cambiar un artículo por otro de igual precio y mostrar el neto corregido. | Proteger la versión cotizada y el intento entre canales. | Finanzas comprueba una única aprobación y la rebaja correcta. |
| M4 · TI-04 y 10 | Registrar ventas aisladas de dos cajas y consultar pendientes. | Distinguir una repetición de dos ventas reales. Conciliar reservas y kardex. | Inventario verifica el faltante sin eliminar ventas. |
| M5 · TI-03 a 07 | Mostrar extras, pausas y tiempos por estación en caja y Android. | Sumar ingredientes y fijar rutas por ronda, estación y copia. | AABB contrasta consumo, disponibilidad y papel con la pantalla. |
| M6 · TI-08 y 09 | Simular dos operadores, nuevas rondas y anulación motivada. | Controlar versiones y enlazar el ajuste con la línea original. | Karibu e Inventario resuelven el plato preparado sin duplicarlo. |

El modelo local ilustra los casos. En la demostración registrar los identificadores de venta, intento, ronda y movimiento aplicables, además del saldo antes y después. Mantener separada la evidencia de laboratorio y la validación en terreno.

## Continuidad de descuentos antes del piloto

El RFP sitúa las ampliaciones en M8 y M9. La evaluación de Buinpass y del motor identificó descuentos que ya dependen de Restô. Se propone tratarlos como condición de migración de cada local. [Recorrido de datos](Buinpass-y-descuentos.md) · [Casos BEN](Criterios.md#beneficios-pos).

| Momento | Desarrollador 1 | Desarrollador 2 | Validación |
|---|---|---|---|
| M0 · Diagnóstico | Comparar una emisión Buinpass con la quema y el historial por orden. | Obtener la matriz de reglas, topes y cobertura de IFC con las [consultas de solo lectura](../pruebas/diagnostico-beneficios.sql). | Personas y Comercial ratifican qué aplica a cada local. Identificar sucursales que comparten cupos. |
| M2 · Demostración | Consulta de caja, cambio de carrito, neto a Getnet y estado incierto. | Implementar reserva transaccional en laboratorio y confirmación recuperable. | Disputar el último uso desde dos cajas con una regla del 30 % y una venta de $10.000. Solo una recibe autorización para cobrar $7.000. |
| M3 · Seguimiento | Vincular venta, boleta y cajero. Revisar conciliación con la ETL. | Unificar las ejecuciones de ambos orígenes para Boffice. Probar reenvíos y avisos. | Finanzas compara el detalle con el descuento, el importe cobrado y el documento. |
| M4 a M7 · Cada corte | Validar en la sucursal su cobertura y roles. Ensayar la vuelta atrás. | Retirar la ruta anterior una vez conciliada. Habilitar la ruta nueva según la autoridad de la regla. | BEN-01 a 11 según corresponda. Documentar exclusiones, excepciones y pendientes. |

**Secuencia para dos personas.** En M0 solicitar los accesos de prueba e inventariar reglas. Conservar el objetivo del primer sprint con ventas conectada y de contingencia. Después construir un caso completo con un uso de prueba antes de multiplicar beneficios e interfaces. Si el local candidato comparte un tope con Restô, resolver primero la reserva común o elegir una cobertura completa para el corte.

## Lista de autorización por local

- [ ] Cada usuario ve sus destinos autorizados. Se probaron el selector, la salida, la restricción de local y el acceso directo sin permiso. En una caja ya habilitada se mantuvo el turno durante la desconexión.
- [ ] Operaciones designó al responsable del turno, la caja de respaldo y la ventana de cambio. Existe un contacto de soporte para fines de semana y festivos.
- [ ] Se completó la prueba de 10 ventas/min por caja, agotamiento de folios, reinicio y sincronización repetida. Se homologó el canal móvil que imprime en la propia Getnet.
- [ ] Se probaron lector, impresoras, terminales y equipos móviles en la ubicación real. Se acordó el flujo de contingencia por cada medio de pago y de emisión.
- [ ] Se comprobó la asociación entre caja, equipo Getnet, local y bodega. Se resolvieron cobros en curso antes de cambiar la asignación de un dispositivo.
- [ ] Para locales con cocina se probó el avance de la APK junto con las comandas y se ensayó la recuperación tras operar con papel.
- [ ] Se conciliaron entradas N e Y, saldos iniciales, traspasos y comprobantes. Se acordó un único destino de carga por bodega y el procedimiento de [corte y retorno](Entradas-Softland.md).
- [ ] Para cada beneficio se acreditaron los locales habilitados, el saldo trasladado y un único responsable del consumo. Se resolvieron retiros y asignaciones pendientes de Restô. Verificar la cobertura completa si no existe reserva compartida.
- [ ] Boffice muestra las ventas e importes de ambos orígenes, comprobantes y cajeros cuando correspondan. Se verificó que no se duplican avisos ni usos al recuperar una boleta.
- [ ] Finanzas comparó ventas, cobros, DTE, notas de crédito y cierres por medio de pago. No quedan importes sin explicar ni duplicados.
- [ ] Inventario validó maestro, bodega, unidad y saldos. Se conciliaron existencias iniciales, costos históricos y recetas a la fecha de corte.
- [ ] Se definió cómo consultar y devolver ventas anteriores al corte. Se revisaron transferencias en tránsito, mesas abiertas y pagos pendientes.
- [ ] Se contrastaron los resultados de la ETL anterior y nueva por local y ventana. Existe un único origen de carga por operación y una regla para relecturas históricas, ventas tardías y correcciones. Si pueden colisionar claves entre cajas del mismo local, el cambio se hace por local completo. Los procesos hacia Softland se validaron sin publicar dos veces.
- [ ] El equipo practicó una recuperación y un retorno al sistema anterior. Se midieron el tiempo de venta, la duración del corte y el máximo tiempo tolerable de recuperación.
- [ ] Cada perfil recibió capacitación y el área responsable dejó evidencia de aceptación para esa versión y local.

### Si hay que detener el piloto

Detener la recepción de ventas nuevas en la posición afectada. Registrar hora de corte, última venta confirmada, operaciones locales pendientes y referencias externas. Mantener identificados los pagos inciertos sin volver a cobrarlos. Detener las nuevas reservas del grupo. Antes de reactivar beneficios en Restô, conciliar las reservas en curso y descontar los usos confirmados. Activar la caja de respaldo para operaciones nuevas desde el corte acordado. Conciliar las operaciones de ambos períodos antes de volver a habilitar el piloto. La restauración de datos debe preservar las operaciones confirmadas después de la última copia.

### Seguimiento quincenal

| Indicador | Fuente de evidencia | Uso en la decisión |
|---|---|---|
| Folios y reconexión | Saldo local, tiempo estimado a tasa real, comprobantes externos y operaciones sin acuse. | Reponer por caja y conciliar al volver internet. |
| Tiempo de atención en hora punta | Muestra comparable del sistema actual y del piloto por rubro. | Decidir si el local puede absorber la demanda prevista. |
| Diferencias de caja y stock | Cierre por turno y saldos por artículo y bodega. | Investigar cada diferencia antes de ampliar. |
| Cobros y documentos duplicados | Referencias de proveedores, DTE y registro de intentos. | Detener el avance si hay duplicados sin resolver. |
| Beneficios | Demora desde quema hasta disponibilidad, reservas sin conciliar, intentos concurrentes y diferencia entre venta bonificada y ejecución registrada. | Resolver usos duplicados o faltantes y saldos inconsistentes antes de ampliar. |
| Pedidos sin avance | Tiempo desde confirmación hasta inicio y término por estación, junto a la antigüedad de trabajos sin acuse. | Distinguir retraso en cocina de pérdida de comunicación. |
| Entradas y tránsito | Líneas por sucursal pendientes o rechazadas, conflictos de contenido y cantidades pendientes en tránsito por unidad. | Evitar sumar recepciones duplicadas e investigar faltantes. |
| Operaciones pendientes | Cantidad y antigüedad por caja, sistema de destino y causa. | Verificar recuperación y asignar responsable. |
| Locales habilitados | Acta del responsable, versión, fecha y resultados del cierre. | Reportar cuántos de los 34 locales ya operan y cuáles necesitan apoyo. |

Para el reporte de Gerencia, resumir qué se demostró en un equipo real, qué sigue simulado, el riesgo con mayor impacto y la decisión requerida. Informar los hitos logrados y las pruebas pendientes por separado.
