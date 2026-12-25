# tamboPOS · Portal e inicio de sesión

**Diseño v0.6 · Subgerencia de Sistemas · 20 de diciembre de 2026**

Una persona entra a `tambopos.app` y elige **Iniciar sesión**. Con un destino autorizado, tamboPOS lo abre directamente. Con varios, pregunta **¿Dónde quieres entrar?** y muestra solo los accesos de esa persona.

**Definido por Sistemas.** Nombre del producto, dominio principal, cinco módulos, referencia visual y elección de acceso cuando hay varias opciones. En este documento, AABB corresponde a la venta en mesón de Alimentos y Bebidas y KDS a la pantalla de pedidos de cocina.

**Propuesta para validar.** Agrupar las opciones por módulo, local y estación, contemplar cuentas sin asignaciones y probar cómo se abre el cliente de caja desde el navegador. Los ejemplos de permisos ilustran el comportamiento esperado y no asignan privilegios reales.

[Mapa de accesos](#mapa) · [Sitio público](#sitio) · [Selector](#selector) · [Sesión y dispositivos](#sesion) · [Pruebas](#pruebas)

[Inicio](../README.md) · [Arquitectura](Arquitectura.md) · [Portada y UX/UI](UX-UI.md#portada) · [Criterios de aceptación](Criterios.md#accesos) · [Plan](Plan-de-entrega.md) · [Modelo de prueba](../pruebas/test_accesos.py)

<a name="mapa"></a>

## Mapa de accesos

| Dirección prevista | Nombre en pantalla | Para qué se usa |
|---|---|---|
| `tambopos.app` | tamboPOS | Sitio público, presentación del producto e inicio de sesión común. |
| `admin.tambopos.app` | Administración | Gestionar menús, productos, precios y configuración por local. Cada perfil ve sus funciones permitidas. |
| `kds.tambopos.app` | Cocina · KDS | Visualizar pedidos del restaurante por local y estación. El personal autorizado avanza la preparación. |
| `aabb.tambopos.app` | AABB · Mesón | Venta de alimentos y bebidas con entrega en el mesón o llamado por número de pedido. |
| `retail.tambopos.app` | Retail | Venta de artículos de tienda, búsqueda por código y devoluciones sujetas a permiso. |
| `rest.tambopos.app` | Restaurante | Atención de mesas, garzones, rondas, precuentas y cobro en salón. |

**Un solo dominio.** Todos los accesos, incluida Cocina, cuelgan de `tambopos.app`.

**Ejemplo en el parque.** En Karibu, el garzón abre Restaurante para enviar una ronda. Parrilla la recibe en Cocina. En un local de mesón, AABB envía el pedido después de confirmar el pago. La misma operación puede pasar por dos pantallas sin convertirse en dos ventas.

<a name="sitio"></a>

## Sitio público y acceso en línea

La portada es diseño propio de tamboPOS: composición, jerarquía visual, secuencia al desplazar la página y ubicación de **Iniciar sesión**, con la identidad, los contenidos y las pantallas del producto. El recorrido es informativo y no inicia una venta.

| Parte de la página | Comportamiento previsto en tamboPOS |
|---|---|
| Cabecera fija | Marca a la izquierda, navegación por secciones y botón **Iniciar sesión** destacado a la derecha. Con poco espacio, mantener marca y acceso visibles. Permitir entrar de inmediato desde cualquier escena. |
| Apertura | Titular breve, presentación de los tres formatos y vista de caja. |
| Recorrido de la jornada | Al desplazarse, mantener el marco de demostración y actualizar hora, explicación, interfaz y avance. En móvil, apilar la pantalla y la explicación. Ofrecer navegación por secciones y lectura sin movimiento. |
| Funciones y rubros | Organizar la información por tarea. Permitir comparar Retail, AABB y Restaurante. Mostrar cómo se conectan con Administración y Cocina. |
| Cierre | Resolver preguntas frecuentes y repetir **Iniciar sesión**. Para una eventual sección comercial se necesitan condiciones propias aprobadas. No publicar precios, testimonios ni promesas de terceros. |

### Secuencia visual propuesta

Cada escena usa los estados de pantalla de la [guía de UX/UI](UX-UI.md) para construir una jornada de tamboPOS.

| Escena | Demostración con datos ficticios | Guía de UX/UI |
|---|---|---|
| 1 · Apertura | El cajero reconoce local, turno y caja disponible, y declara el efectivo con que abre. | [Venta guiada](UX-UI.md#venta) |
| 2 · Primera venta | Elige artículos, comprueba total, cobra y ve el resultado. | [Venta guiada y pago](UX-UI.md#venta) |
| 3 · Corte de internet | La caja indica folios y operaciones guardadas. | [Pérdida de internet](UX-UI.md#red) |
| 4 · Reconexión | El contador disminuye con cada envío confirmado. | [Recuperación de la conexión](UX-UI.md#reconexion) |
| 5 · Devolución | El Supervisor autoriza y queda la nota de crédito unida a la boleta. | [Devoluciones](UX-UI.md#devoluciones) |
| 6 · Atención en mesón | AABB confirma el pago y muestra el número para retiro. | Venta registrada y pantalla de AABB |
| 7 · Máquina Getnet | En AABB, la app de tamboPOS en la máquina toma el pedido, cobra sin volver a digitar el monto e imprime la boleta en la misma máquina. A su lado se ve cada paso en el sistema y al final la cámara se acerca a la boleta. | [Getnet y cocina](Getnet-y-cocina.md) |
| 8 · Beneficio | Una marca sutil sobre «Descuento» indica desde dónde se usa. La cuenta muestra la rebaja y el neto autorizado. | [Descuento](UX-UI.md#descuentos) |
| 9 · Retiros de efectivo de caja | Para sacar efectivo se piden usuario y clave del Supervisor y del cajero que trabaja en la caja. Sin mostrar saldo. | [Movimientos de efectivo](Diseno-de-pantallas.md#efectivo) |
| 10 · Cierre | El cajero declara el efectivo y lo confirma, sin ver lo esperado. | [Efectivo y cierre](UX-UI.md#cierre) |
| 11 · Salón y cocina | El garzón agrega una ronda y Cocina actualiza su estado. | Pantallas propias de Restaurante y KDS |
| 12 · Garzón en la Getnet | El garzón se identifica con su ID, ve sus mesas asignadas en una lista, abre una mesa y envía la ronda. | [Getnet y cocina](Getnet-y-cocina.md) |
| 13 · Cierre de mesa | El cajero anota el N° de operación del voucher del cobro del garzón y cierra la mesa, lo que emite la boleta. En Restaurante la caja no ofrece Getnet como medio. | Pantallas propias de Restaurante |
| 14 · Finanzas | Finanzas ve la diferencia y corrige un medio de pago con permiso de Supervisor. | [Revisión de Finanzas](Diseno-de-pantallas.md#finanzas) |

Abajo, al centro, un solo aviso sutil cambia según lo que hace el usuario: si se queda quieto aparece «Desplázate para avanzar el día»; mientras se desplaza aparece el botón «Salta el día completo», que pasa de un salto a la sección que sigue al día. En la última escena solo ofrece «Volver al inicio del día». El Restaurante va al final de la tarde, entre el cierre ciego y Finanzas.

**Reglas de la operación.** La operación de Buinzoo conserva cajas independientes, boleta con Pago offline y cierre ciego. Verificar en la maqueta de escritorio y móvil que el botón de acceso siga disponible aunque la demostración no haya terminado de cargar.

<a name="selector"></a>

## Del inicio de sesión al módulo

```mermaid
flowchart TD
    A["Iniciar sesión"] --> B{"¿Identidad verificada?"}
    B -->|No| C["Permitir reintento"]
    B -->|Sí| D["Consultar accesos vigentes"]
    D -->|Error| E["Reintentar consulta"]
    D -->|Respuesta| F{"¿Cuántos destinos hay?"}
    F -->|Ninguno| G["Informar falta de acceso"]
    F -->|Uno| H["Tomar el único destino"]
    F -->|Varios| I["¿Dónde quieres entrar?"]
    H --> J{"¿Sigue autorizado?"}
    I -->|Elegir| J
    J -->|Sí| K["Abrir módulo y local"]
    J -->|No| L["Actualizar opciones"]
```

**Regla de ingreso definida por Sistemas.** Una única entrada reconoce al usuario autenticado y lo dirige según sus accesos. Si hay más de una opción, la persona elige cada vez que inicia sesión en el portal. No usar una preferencia anterior para saltar este paso.

**Criterio propuesto para contar destinos.** Agrupar los permisos que llevan al mismo módulo, local y estación. Los roles indican lo que una persona puede hacer dentro de un destino. Dos permisos de Administración sobre el mismo ámbito producen una sola opción. Dos locales de Retail que la persona puede elegir libremente producen dos. En una caja o pantalla vinculada a un local, aplicar primero la asignación del dispositivo. Para Administración se admite un ámbito de varios locales si fue concedido expresamente.

| Resultado | Qué ve la persona | Qué hace tamboPOS |
|---|---|---|
| Identidad pendiente o inválida | La opción de volver a iniciar sesión. | Mantener los destinos privados ocultos. |
| Error al consultar los accesos | «No pudimos consultar tus accesos. Reintentar». | Conservar la diferencia entre fallo del servicio y lista vacía. |
| Cero destinos | «Tu cuenta aún no tiene accesos habilitados. Contacta a Sistemas». | Permitir salir o cambiar de cuenta. No abrir un módulo por defecto. |
| Un destino | Una transición breve al módulo asignado. | Abrirlo directamente, sin un segundo inicio de sesión en el flujo normal. |
| Varios destinos | «¿Dónde quieres entrar?» con tarjetas autorizadas. | Esperar la selección, volver a validar y abrir solo la opción elegida. |

**Cuándo mostrar una opción.** Para una sesión nueva, mostrar los módulos con permisos vigentes y un ámbito compatible con el equipo. En las tarjetas, mostrar el módulo como título y el local y la estación como contexto. Cuando se repita el módulo, ordenar por local y luego por estación. El servidor entrega las opciones válidas. Evitar que se vean por un instante módulos de otra persona mientras carga la consulta.

### Ejemplo del selector

**¿Dónde quieres entrar?**

Selecciona el área en la que vas a trabajar.

| Opción de ejemplo | Ámbito visible | Acción |
|---|---|---|
| Restaurante | Karibu · Salón | Entrar a Restaurante |
| Cocina · KDS | Karibu · Parrilla | Entrar a Cocina |

Opción secundaria **Cambiar de cuenta**. El ejemplo usa una persona ficticia con dos permisos explícitos. Un garzón que solo tiene acceso al salón entra de inmediato a Restaurante. Un usuario con el mismo módulo en dos locales verá el nombre del local en ambas tarjetas.

- **Cambio de módulo.** Si existe más de un destino, ofrecer «Cambiar de módulo». Volver a consultar los permisos. No cerrar automáticamente una mesa, un turno o un intento de pago ni trasladarlos a otro local.
- **Enlace directo.** Antes de mostrar datos, comprobar sesión y permisos. Un marcador válido puede indicar la intención de entrar. Si se requiere iniciar sesión y hay varias opciones, mantener el selector. Denegar un destino ajeno y permitir volver a los accesos disponibles.
- **Permiso retirado.** Si cambia mientras el selector está abierto, descartar la elección anterior, actualizar opciones y explicar que el acceso cambió.
- **Cierre de sesión.** En equipos compartidos, retirar el contexto visible del usuario y terminar la sesión en línea de ese equipo. Cerrar la sesión de acceso y cerrar un turno son operaciones distintas.

<a name="sesion"></a>

## Sesión, permisos y dispositivos

La siguiente es una propuesta técnica para el prototipo. El proveedor de identidad y el método de autenticación quedan por definir. Los cinco nombres de acceso pueden compartir servicios y componentes de negocio.

1. El sitio público inicia la autenticación. El servidor obtiene la identidad verificada y consulta las asignaciones activas de módulo, ámbito, rol y dispositivo.
2. El cliente recibe identificadores de opciones, etiquetas y contexto visible. Para elegir, devuelve el identificador de la opción. El servidor vuelve a comprobar la autorización y resuelve la dirección mediante un catálogo cerrado. Una URL suministrada por el navegador nunca decide el destino.
3. Para la web, se propone inicio de sesión único con OpenID Connect, flujo de código y PKCE. Registrar explícitamente los retornos admitidos. Cada aplicación mantiene su sesión local. Evitar credenciales o tokens de acceso en los enlaces. No depender de una cookie general compartida por los subdominios.
4. El módulo comprueba el contexto y la API valida cada operación sobre su recurso. Entrar a Administración no concede por sí solo permisos de Finanzas. El acceso a Cocina no habilita para cobrar.
5. Registrar fecha, usuario, módulo, local, dispositivo, estación cuando corresponda, resultado y motivo de denegación. Excluir credenciales y secretos de los registros.

| Superficie | Qué se propone en línea | Qué ocurre durante un corte |
|---|---|---|
| Portal y Administración | Presentación pública y sesión central. Publicar menús y precios según permisos. | No depender del portal para operar un turno de caja ya autorizado. No confirmar cambios centrales pendientes como si se hubieran publicado. |
| AABB, Retail y Restaurante | La dirección identifica el módulo. En la caja Windows registrada, asociar la sesión con el cliente local que controla SQLite, periféricos y DTE Monitor. | Conservar el turno y el ámbito ya habilitados. Solo boletas con Pago offline, folios válidos y comprobante del terminal externo. No cambiar de local sin validación. |
| Cocina | La dirección identifica la pantalla de pedidos del restaurante. La APK Android comparte local, estación, identidad del pedido y su estado. | Mantener las comandas impresas y conciliar al volver. Evitar que la pantalla vuelva a pedir una preparación terminada. |
| Getnet | La APK de cobro mantiene su asignación de local. App to App y C2C usan el mismo control del saldo. | Ante un resultado incierto, conciliar antes de volver a cobrar. El acceso a otro módulo no libera el intento. |

### Cómo abrir el módulo de venta

En una caja Windows registrada, el cajero que elige **AABB · Mesón** debe llegar al local asignado. El cliente comprueba la identidad y que el dispositivo esté habilitado para ese destino antes de ofrecer **Abrir turno** o **Retomar turno**. Si no puede abrir el cliente instalado, mostrar «No se pudo abrir la caja en este equipo» y permitir reintentar o regresar al selector. No comenzar ventas en el navegador como alternativa automática.

En Cocina, la asignación vincula estación y local. El mismo pedido visible en la pantalla y en Android conserva un solo estado. Un cambio confirmado desde una vista actualiza la otra. Las reimpresiones no generan nuevas tareas.

**Puntos para el prototipo.** Validar la apertura o reanudación del cliente Windows desde el navegador. Una sesión web sola no equivale a una caja habilitada. Comprobar el retorno a Electron y Android mediante el navegador del sistema y el mecanismo autorizado para cada plataforma. En el reinicio sin red, proteger los pendientes. Acordar con Operaciones cómo verificar al operador si ya no existe una sesión recuperable, sin ampliar sus permisos ni fijar un límite de horas a la venta por folios.

**Despliegue pendiente.** Acordar el proveedor de identidad, configurar por ambiente el catálogo de destinos permitido, confirmar dominio, DNS, certificados y retornos, y ensayar el cierre en equipos compartidos. Estas páginas documentan el diseño. No acreditan la publicación de servicios.

<a name="pruebas"></a>

## Pruebas para la demostración

| Caso | Preparación | Resultado que debe observarse |
|---|---|---|
| ACC-01 | Cajero con una asignación Retail activa. | Abre Retail en el local autorizado, sin selector. |
| ACC-02 | Cuenta con acceso a Restaurante y Cocina. | Muestra dos opciones. Cada elección lleva al módulo correcto. |
| ACC-03 | Usuario verificado sin asignaciones. | Explica que no hay accesos y ofrece cambiar de cuenta. |
| ACC-04 | Mismo módulo y dos locales habilitados. | Permite elegir el local en un equipo libre. Una caja asignada filtra al local correspondiente. |
| ACC-05 | Dos permisos administrativos para el mismo ámbito. | Abre Administración una vez y conserva los permisos aplicables. |
| ACC-06 | Usuario de Cocina intenta entrar directamente en Administración. | No accede a la vista privada ni a sus datos. |
| ACC-07 | Retirar el acceso después de mostrar el selector. | La validación final impide el ingreso y renueva las opciones. |
| ACC-08 | La consulta de permisos falla. | Solo se ofrece reintentar o salir. No se abre un módulo alternativo. |
| ACC-09 | KDS con dos estaciones, equipo limitado a Parrilla. | La selección solo habilita Parrilla y la API mantiene esa restricción. |
| ACC-10 | La caja pierde internet con un turno local válido. | Conserva el ámbito activo y respeta el flujo de contingencia. La web no otorga accesos nuevos. |
| ACC-11 | Un usuario sale y otro inicia sesión en el mismo equipo. | El segundo ve solo sus opciones. El turno previo y las ventas pendientes conservan su atribución. |
| ACC-12 | Abrir la portada en escritorio y móvil. | «Iniciar sesión» está visible al comienzo y durante la navegación. La demostración comercial no emite operaciones. |

**Evidencia sugerida.** Registrar el caso, perfiles ficticios, destinos visibles, equipo, local y resultado. En `pruebas/test_accesos.py` se modelan las reglas de selección de ACC-01 a ACC-09. El ensayo de sesión real, navegador, dispositivos y operación offline se realiza por separado.

### Referencias del equipo

- [Guía de UX/UI de tamboPOS](UX-UI.md), con el tratamiento visual de la portada y del POS.
- [OWASP · Autorización](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) y [redirecciones controladas](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html).
- [RFC 8252 · Aplicaciones nativas](https://www.rfc-editor.org/rfc/rfc8252.html) y [RFC 9700 · Recomendaciones para OAuth 2.0](https://www.rfc-editor.org/rfc/rfc9700.html).
