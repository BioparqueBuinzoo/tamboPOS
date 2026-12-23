# UX/UI de tamboPOS

**Diseño de las pantallas de tamboPOS** · 20 de diciembre de 2026 · Uso interno de Desarrollo

[Portada e ingreso](#portada) · [Primera maqueta](#maqueta) · [Guía visual](#visual) · [Venta](#venta) · [Bodega](#bodega) · [Sin internet](#red) · [Devoluciones](#devoluciones) · [Reconexión](#reconexion) · [Recepción](#recepcion) · [Descuentos](#descuentos) · [Efectivo y cierre](#cierre) · [Administración](#administracion) · [Móvil](#movil) · [Prueba en caja](#prueba)

La caja de Buinzoo debe permitir que el operador vea **qué está vendiendo, cuánto va a cobrar y en qué estado está la operación** sin cambiar de pantalla. Esta guía define la distribución de las pantallas, la jerarquía de las acciones y la forma de comunicar cada resultado. La [maqueta de tambopos.app](../web/README.md) muestra el diseño funcionando con datos ficticios. El [diseño de pantallas](Diseno-de-pantallas.md) describe cómo se ve cada una: lenguaje visual, medidas, componentes, estados y microinteracciones.

**Caja inicial.** El catálogo y la cuenta comparten la pantalla. La ubicación del total y del botón de cobro se mantiene cuando se agregan productos.

**Cómo leer la guía.** Cada flujo describe los estados de pantalla que el operador recorre, en orden. Usar esos nombres en las historias de desarrollo. Los flujos que ya aparecen en la maqueta se pueden revisar en el recorrido «Un día» de tambopos.app.

<a name="portada"></a>

## Portada de tambopos.app e inicio de sesión

[Diseño de la pantalla →](Diseno-de-pantallas.md#portada)

El sitio público de **tamboPOS** presenta el producto con una cabecera fija, un titular grande, la caja como protagonista y el recorrido «Un día de todo el negocio», que avanza con el desplazamiento. El equipo valida las transiciones desplazándose en ambos sentidos. Una captura estática de la cabecera no permite evaluarlas.

| Tramo | Qué construir | Cómo revisar la maqueta |
|---|---|---|
| Entrada | Cabecera con marca, navegación por secciones e **Iniciar sesión**. Debajo, una presentación breve y una vista de la caja. | Comprobar la posición de la cabecera y la escala inicial. Comprobar que se pueda iniciar sesión antes de cargar la demostración. |
| Recorrido de un día | Mantener visible el marco de la demostración. Al avanzar, cambiar el texto, la hora, el foco y los estados de la interfaz. | Detenerse en la venta, en la pérdida de conexión y en su recuperación. Retroceder y comprobar que cada escena vuelva a su estado anterior. |
| Funciones y rubros | Mostrar vistas de Administración, Retail, AABB, Restaurante y Cocina con datos de ejemplo. | Mantener visibles las opciones de navegación entre paneles y pestañas. Incluir preguntas frecuentes al cierre. |
| Móvil y movimiento reducido | Conservar el orden de lectura y el acceso visible. Mostrar la explicación junto a la vista correspondiente. | Probar teclado, zoom y navegación con movimiento reducido. El usuario puede saltar la demostración. |
| Tras autenticarse | Abrir el único destino disponible o preguntar **¿Dónde quieres entrar?** al haber varios. | Comparar un usuario de tienda con uno de Karibu habilitado para Restaurante y Cocina. Mostrar el local y, en Cocina, la estación. |

**Criterio de aceptación de la portada.** El botón de ingreso sigue disponible al inicio, a mitad del recorrido y al final, tanto en escritorio como en móvil. Las acciones de demostración usan datos ficticios y nunca envían un pedido, un cobro o una boleta real.

[Secuencia propuesta para tamboPOS](tamboPOS-Portal-y-accesos.md#sitio) · [Selector y estados de acceso](tamboPOS-Portal-y-accesos.md#selector)

<a name="maqueta"></a>

## Primera maqueta en Windows

Empezar por la caja vacía, la cuenta con varios artículos, el cobro, la venta registrada y el aviso de venta sin internet. La misma pantalla debe pasar de una cuenta vacía a un cobro confirmado y seguir siendo comprensible al perder internet. La animación de la web explica el producto. En caja cada cambio responde a una acción del operador o a una confirmación real.

| Zona | Qué debe tener | Regla de Buinzoo |
|---|---|---|
| Menú lateral | Icono y nombre, sección activa destacada, posibilidad de contraer. | Mostrar solo los módulos autorizados para el perfil. |
| Encabezado | Identidad del operador, caja y conexión a la vista. | Mostrar local, caja, turno y estado de sincronización. En contingencia, agregar folios disponibles. |
| Catálogo | Lector y búsqueda arriba, categorías y productos debajo. | Devolver el foco al lector después de agregar un artículo. Cuando se abra un diálogo, bloquear la entrada del lector en los campos de monto o autorización. |
| Cuenta | Cantidad, descripción e importe por línea. | Mostrar también variantes, extras, exclusiones y descuentos. Diferenciar líneas nuevas de rondas ya enviadas. |
| Total y acción | Importe destacado junto a una acción principal. | Probar «Cobrar $7.600» en CLP. Deshabilitar el cobro si la cuenta está vacía o existe un intento sin resolver. |
| Resultado | Confirmación inequívoca y camino a la siguiente venta. | Separar pago, boleta e impresión. Si falta imprimir, ofrecer recuperación sobre la venta existente. |

### Una estructura para los tres rubros

| Contexto | Qué debe dominar la vista | Acción que requiere especial cuidado |
|---|---|---|
| Retail | Búsqueda por código, variante, cantidad y precio. | Rectificar una línea sin repetir el artículo ni perder el foco del lector. |
| Fast Food | Categorías, combo, opciones requeridas y extras con su importe. | Con pago confirmado, mostrar el número de pedido y generar el trabajo de cocina una sola vez. |
| Karibu | Mesa, garzón, ronda en edición, rondas enviadas y estado por estación. | «Enviar ronda» incorpora solo lo nuevo. La precuenta y el cobro posterior conservan las rondas previas. |
| Cocina Android | Estación, número de pedido o mesa, tiempo, cantidades y modificadores. | Pasar de Confirmado a En preparación y luego a Preparado. Recuperar lo completado con papel sin repetir la preparación. |

<a name="visual"></a>

## Guía visual para el equipo

[Diseño de la pantalla →](Diseno-de-pantallas.md#lenguaje)

Medidas de la maqueta de tamboPOS en escritorio. Son puntos de partida para el prototipo. Validar el tamaño efectivo de cada control en la pantalla táctil real.

| Elemento | Medida en la maqueta | Criterio para el prototipo |
|---|---|---|
| Tipografía | Work Sans para texto y pantallas. Grold Rounded para títulos y cifras grandes. Ver [Tema y marca](Tema-y-marca.md#buinzoo). | Priorizar lectura rápida de descripción, cantidad y precio. Usar números de ancho uniforme para comparar montos. |
| Total y acción | Total de 30 px y peso 700. Botón principal de 50 px de alto. | El importe y la acción deben quedar visibles con un carro largo y con el teclado en pantalla. |
| Superficies | Lateral oscuro, área de trabajo clara y paneles blancos. Radio de 16 px en la cuenta, 12 px en productos y en el cobro, y 18 px en el marco de la caja. | Usar los mismos componentes para búsqueda, línea, botón y diálogo en todos los rubros. |
| Distribución | Catálogo flexible a la izquierda y cuenta de 330 px a la derecha. | La lista de productos y el detalle de cuenta se desplazan por separado. Mantener el total fijo. |
| Estado | Color de acción o selección, ámbar para advertencia, verde para éxito y rojo para diferencias. | Acompañar color con texto y símbolo. Una diferencia debe indicar artículo, cantidad y siguiente acción. |

**Propuesta de interacción.** Mantener una sola acción principal por diálogo. Permitir navegar con teclado y tocar los controles sin depender del puntero. F9 se propone como acceso a cobro. Antes de adoptarlo, comprobar el teclado y los atajos de la caja. Un segundo toque o la repetición de una tecla nunca deben originar otro cargo.

<a name="venta"></a>

## 01 · Venta guiada y pago

[Diseño de la pantalla →](Diseno-de-pantallas.md#venta)

**RF-POS-01, RF-POS-03, RT-PAG-01** · En la primera venta, una ayuda breve señala dónde empezar. Debe poder cerrarse sin perder el carro. Al sumar una línea, mover solo el contenido necesario para que el operador pueda reconocer lo que acaba de ingresar.

**Estados de pantalla.** Ayuda sobre el producto · Primera línea y total activo · Segunda línea con controles de cantidad · Detalle de tres artículos · Ayuda sobre **Cobrar**.

**De cobrar a continuar.** El botón queda deshabilitado mientras el importe recibido no alcanza. Luego se muestra el vuelto con la acción habilitada y, al confirmar, la venta registrada con el camino a la siguiente. Para Getnet, usar estados separados de «Esperando terminal», «Aprobado», «Rechazado» y «Por conciliar». Si se pierde la respuesta, ofrecer revisar el intento en curso y bloquear un segundo pago por el mismo saldo.

**Estados de pantalla.** Importe aún insuficiente · Vuelto y acción habilitada · Venta registrada y venta siguiente.

<a name="bodega"></a>

## 02 · Recepción de compra y despacho

[Diseño de la pantalla →](Diseno-de-pantallas.md#bodega)

**RF-INV-04, RF-INV-06 y RT-ERP-02** · Distinguir una entrada de compra de un traspaso interno. La primera llega desde Softland. El formulario permite consultar el documento recibido, sus líneas y el resultado de la carga. Evitar que una revisión manual vuelva a ingresar la misma compra.

**Estados de pantalla.** Origen, destino y documento · Primera lectura y cantidad · Detalle de tres artículos · Registro confirmado.

En un traspaso deben leerse origen, destino, unidad y cantidades antes del despacho. Mostrar por separado la cantidad solicitada, la despachada y la recibida. El despacho deja mercancía en tránsito hasta que la bodega solicitante la reciba.

**Estados de pantalla.** Preparación del despacho · Salida en tránsito.

<a name="red"></a>

## 03 · Pérdida de internet

[Diseño de la pantalla →](Diseno-de-pantallas.md#red)

**RF-POS-06, RT-ARQ-02 y RT-PAG-03** · Reservar una franja fija para el estado de la caja. El operador debe saber si puede seguir vendiendo, si sus operaciones quedaron guardadas y qué está pendiente.

**Estados de pantalla.** Aviso de venta local · Un envío pendiente · Dos envíos pendientes · Tres pendientes y su antigüedad.

**Estado de la caja.** En Buinzoo cada PC funciona de forma independiente. Mostrar el estado de esta caja y la hora del último envío confirmado. Un tablero central puede informar el último dato recibido de las demás. Durante el corte no prometer información en vivo de otra caja.

| Condición | Texto sugerido para la caja de Buinzoo | Acción |
|---|---|---|
| Hay folios y la venta es nueva | «Sin internet · 12 folios disponibles · 3 ventas pendientes» | Habilitar solo boleta con Pago offline. Solicitar el comprobante aprobado del terminal externo. |
| No hay capacidad de emisión verificable | «Sin folios disponibles para esta caja» | Detener el flujo antes de pedir un nuevo cobro. |
| Resultado de pago desconocido | «Pago por confirmar · Revisa el intento anterior» | Conservar el intento, sin iniciar otro cargo al mismo saldo. |
| Vuelve internet | «Conexión recuperada · Quedan 2 ventas por enviar» | Reducir el contador únicamente con acuses de recepción. |

Los números de los mensajes son ejemplos. Mantener el comprobante como texto para conservar los ceros de `000123`.

<a name="devoluciones"></a>

## 04 · Cambio, devolución y autorización

[Diseño de la pantalla →](Diseno-de-pantallas.md#devoluciones)

**RF-POS-02 y RT-DTE-01** · Encabezar con el comprobante original. Distinguir artículos que vuelven, artículos nuevos y monto resultante. Exigir el permiso de Supervisor y conservar el motivo, el operador y la referencia de la operación.

**Estados de pantalla.** Venta de origen y selección · Cantidad y saldo a favor · Alternativa seleccionada · Autorización del Supervisor · Comprobante del ajuste.

Si la venta original no está disponible durante un corte, indicar que se requiere validarla al recuperar conexión. Usar el procedimiento aprobado de devolución y nota de crédito.

<a name="reconexion"></a>

## 05 · Recuperación de la conexión

[Diseño de la pantalla →](Diseno-de-pantallas.md#reconexion)

**OFF-06 y OFF-07** · Diferenciar «Volvió internet» de «Todo sincronizado». La venta enviada, la respuesta del terminal y la emisión del DTE tienen resultados independientes. Al recuperar una sesión, mostrar lo que queda por resolver sin invitar al cajero a volver a cobrar.

**Estados de pantalla.** El equipo vuelve a reportar · Panel sin alerta.

<a name="recepcion"></a>

## 06 · Conteo de un traspaso

[Diseño de la pantalla →](Diseno-de-pantallas.md#recepcion)

**RF-INV-04** · Mostrar por línea lo despachado y lo contado. Cuando llegan 10 de 12 unidades, destacar las 2 faltantes antes de confirmar. Proponemos mostrar un identificador de seguimiento después de confirmar. Inventario debe validar el tratamiento de parciales y diferencias antes de habilitarlo.

**Estados de pantalla.** Cantidades por declarar · Primera línea conforme · Segunda línea con faltante · Confirmación e incidencia.

**Caso 6629.** Si el operador pidió 6 y recibe 7,56, primero mostrar la presentación y su equivalencia. Calcular un faltante exige cantidades en una unidad comparable. Conservar los estados **ABIERTA → ENVIADA → EN PROCESO → DESPACHADA → RECEPCIONADA** y el número de cada comprobante.

<a name="descuentos"></a>

## 07 · Solicitud y aplicación del descuento

[Diseño de la pantalla →](Diseno-de-pantallas.md#descuentos)

**RF-RES-03, BEN-07 y BEN-08** · Hacer visible el importe original, el estado de la solicitud y el resultado aplicado. En la precuenta de Karibu el garzón conserva su perfil. El cajero aplica la rebaja autorizada según las reglas del motor de beneficios. La autorización desde el teléfono requiere una decisión de alcance.

**Estados de pantalla.** Total antes de la rebaja · Solicitud en el teléfono del autorizador · Solicitud resuelta · Rebaja visible en el carro.

**Prueba de interacción.** Cambiar el producto elegible por otro de igual precio que esté excluido. Recalcular el beneficio y pedir confirmación del nuevo total antes de enviar el monto al terminal. Una solicitud que desaparece del teléfono no basta para acreditar el descuento.

<a name="cierre"></a>

## 08 · Movimientos de efectivo

[Diseño de la pantalla →](Diseno-de-pantallas.md#efectivo)

El formulario diferencia el sentido del movimiento y registra importe y motivo. Si Operaciones adopta este flujo, la confirmación debe identificar origen, destino y responsable. El control de caja fuerte queda pendiente de validación.

**Estados de pantalla.** Tipo de movimiento · Ingreso del monto · Motivo seleccionado · Movimiento registrado · Último movimiento en destino.

## 09 · Cierre de turno

[Diseño de la pantalla →](Diseno-de-pantallas.md#cierre)

**RF-POS-07 · Cierre ciego.** El cajero ingresa lo contado y confirma su declaración. El efectivo esperado, los acumulados por medio de pago y las diferencias quedan reservados a Finanzas. La pantalla del cajero tiene solo el campo de monto y nunca ofrece revelar el esperado.

**Estados de pantalla.** Campo de declaración · Monto digitado.

[Revisión de Finanzas →](Diseno-de-pantallas.md#finanzas)

**Vista de Finanzas.** Organiza la lectura de diferencias y comprobantes. Corregir un medio de pago requiere autorización y auditoría. Evitar que una corrección local produzca otro cobro.

**Estados de pantalla.** Diferencia del turno · Revisión del medio de pago · Cambio pendiente de autorizar · Resumen impreso del turno.

## 10 · Resumen al finalizar el día

[Diseño de la pantalla →](Diseno-de-pantallas.md#tablero)

**RT-ARQ-03** · Con permisos de consulta, presentar el alcance del tablero, su última actualización y cualquier local con datos pendientes. Comparar el resumen de la jornada con la vista de varios locales.

**Estados de pantalla.** Venta consolidada y reposición · Resumen de varios locales.

<a name="administracion"></a>

## Administración, catálogo y reportes

[Diseño de la pantalla →](Diseno-de-pantallas.md#administracion)

Administración se organiza por pestañas. Para la primera vista, empezar por **Productos**. El administrador puede buscar un artículo, comparar la lista y consultar su ficha sin perder la selección.

**Productos.** Mantener local, búsqueda, filtros y desplazamiento al volver desde el detalle. La ficha cambia con la selección. En una pantalla estrecha, volver debe recuperar el listado en su estado previo.

**Otras vistas.** Listado y filtros de reposición · Cantidad por peso e importe · Merma por artículo y motivo · Movimientos y traslados en curso · Ficha e historial de compras.

### Explicar un saldo y orientar la configuración

[Diseño de la pantalla →](Diseno-de-pantallas.md#kardex)

El kardex reconstruye un saldo, por ejemplo 47 unidades a partir de una entrada de 60, ventas de 11 y una merma de 2. Vincular cada movimiento a una bodega, fecha y comprobante. Una reposición sugerida se presenta como recomendación pendiente de revisión.

[Asistente de puesta en marcha →](Diseno-de-pantallas.md#puesta-en-marcha)

**Puesta en marcha.** Un asistente guía la instalación de una caja. TI comprueba el local, el terminal, las impresoras, DTE Monitor y los folios. Mostrar qué falta y qué prueba permitió dar por listo cada paso.

### Caja, dinero y tableros

[Diseño de la pantalla →](Diseno-de-pantallas.md#dinero)

En **Dinero**, las opciones de la izquierda cambian el panel de la derecha. Conservar la selección y comprobar los permisos antes de devolver datos de otra caja o perfil.

**Vistas de Dinero.** Ventas del turno y cuadre · Revisión antes de autorizar · Saldo, movimientos y pendientes.

En **Tablero**, cada categoría cambia el conjunto de indicadores. Priorizar el dato actual, su comparación y la acción que permite investigar. Agregar un indicador no incorpora automáticamente un reporte nuevo al alcance.

**Categorías del tablero.** Ventas y comparación de locales · Inventario, rotación y cobertura · Diferencias y medios de pago · Incidencias y cancelaciones · Recurrencia y actividad.

<a name="movil"></a>

## La misma tarea con menos espacio

[Diseño de la pantalla →](Diseno-de-pantallas.md#movil)

Probar cada flujo a **390 × 844 px** y compararlo con escritorio antes de diseñar las APK. En el terminal Getnet, priorizar la cuenta, el local, el importe y la respuesta. En la tablet de cocina, dar el espacio principal a las partidas y a la acción de la estación.

| Vista | Criterio que debe probar el equipo |
|---|---|
| Catálogo | La búsqueda, el producto y el precio se entienden con una columna. |
| Pago | Al abrir el teclado, se pueden leer el monto y la acción. No confundir el botón que confirma un pago con el que consulta su estado. |
| Conexión | Mostrar qué falta enviar sin tapar el dato que está corrigiendo el operador. |
| Aprobación | La solicitud identifica la cuenta y el monto antes de ofrecer una decisión. |
| Tablero | Apilar los indicadores según su prioridad. Evitar barras de desplazamiento en dos direcciones. |

**Vistas móviles.** Catálogo en una columna · Carro al avanzar · Monto y confirmación · Resultado del pago · Detalle del despacho · Panel con alerta · Petición de autorización · Panel recuperado · Incidencia de recepción · Aprobación del descuento · Resumen con descuento · Salida y motivo · Revisión de diferencias · Indicadores apilados.

Ninguna acción principal debe quedar fuera de vista al avanzar en el carro. En el prototipo probar el flujo completo en el hardware real, incluido el teclado virtual. Antes de fijar el diseño de Getnet o cocina, comprobarlo en el equipo que usará cada local.

<a name="prueba"></a>

## Prueba de la primera maqueta

**Objetivo del equipo.** En una caja Windows, ejecutar las tareas sin ayuda del desarrollador. Usar el lector, el teclado y la pantalla táctil. Registrar resolución, escala de Windows, paso que causó confusión y captura del prototipo.

| Prueba | Resultado observable |
|---|---|
| Escanear dos productos y modificar la primera línea | Se actualizan la cantidad y el total. El lector queda disponible para el siguiente producto. |
| Agregar líneas hasta llenar el carro | El operador conserva el total y la acción de cobro visibles, incluso al cambiar de categoría. |
| Desconectar con un folio disponible | Se identifica el modo local. Solo se permite boleta con Pago offline. El comprobante `000123` se conserva al reiniciar. |
| Agotar los folios | Antes de solicitar un pago nuevo, la interfaz explica por qué se detiene la venta en esa caja. |
| Perder la confirmación de un pago | El intento se reconoce al reabrir. El operador puede consultar su estado sin crear un nuevo cobro. |
| Declarar el efectivo con perfil Cajero | Ni la vista, ni los cuadros de ayuda, ni el resumen accesible al cajero revelan el esperado o la diferencia. |

**Documentación técnica de Buinzoo**

[Criterios por requisito](Criterios.md) · [Contingencia](Operacion-sin-internet.md) · [Getnet y cocina](Getnet-y-cocina.md) · [Traspasos](Traspasos.md) · [Reglas de restaurante](TastyIgniter-practicas-POS.md) · [Tema y marca](Tema-y-marca.md) · [Inicio del proyecto](../README.md)

## Alcance

El diseño de tamboPOS usa los datos, la identidad, la moneda, los perfiles, los medios de pago y las reglas tributarias de Buinzoo. Las medidas deben probarse en el dispositivo de destino. Esta guía no modifica los 43 requisitos del RFP, los contratos de integración ni la planificación acordada.
