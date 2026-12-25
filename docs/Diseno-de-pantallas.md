# Diseño de pantallas de tamboPOS

**Especificación visual de cada pantalla** · 23 de diciembre de 2026 · Uso interno de Desarrollo

[Lenguaje visual](#lenguaje) · [Portada](#portada) · [Venta y pago](#venta) · [Recepción y despacho](#bodega) · [Sin internet](#red) · [Reconexión](#reconexion) · [Devoluciones](#devoluciones) · [Conteo de traspaso](#recepcion) · [Descuento](#descuentos) · [Efectivo](#efectivo) · [Cierre de turno](#cierre) · [Finanzas](#finanzas) · [Dinero](#dinero) · [Tablero](#tablero) · [Administración](#administracion) · [Varios locales](#locales) · [Kardex y reposición](#kardex) · [Puesta en marcha](#puesta-en-marcha) · [Móvil](#movil)

Este documento describe cómo se ve y cómo se comporta cada pantalla de tamboPOS, con el detalle necesario para dibujarla sin otra fuente. Las reglas de negocio y los estados de cada flujo están en la [guía de UX/UI](UX-UI.md). Los colores, letras y tokens están en [Tema y marca](Tema-y-marca.md). La [maqueta de tambopos.app](../web/README.md) ya implementa la venta, el cobro, el corte de internet, la reconexión, Getnet en mesón, rondas y cocina, el beneficio, el traspaso y su conteo, la devolución con nota de crédito, el retiro de efectivo, el cierre ciego, la revisión de Finanzas, la merma, el kardex, qué reponer, el tablero, la puesta en marcha, las vistas en el celular, la app en la máquina Getnet, el cierre de mesa con el voucher del garzón, la solicitud de traspaso 6629 en Inventario y los paneles de la portada: ante una duda, la maqueta manda.

Los textos y montos son ejemplos ficticios en CLP. Los colores se nombran por función: **color de acción** (selección, botón principal, foco), **ámbar** (advertencia, pendiente), **verde** (éxito, vuelto, confirmado) y **rojo** (diferencias, stock bajo, eliminar, errores). Un color nunca va solo: siempre lo acompañan texto y símbolo.

<a name="lenguaje"></a>

## Lenguaje visual

**Retícula de la caja.** Lienzo de escritorio de 1040 × 660 px. Tres zonas: menú lateral de 176 px, catálogo flexible al centro y cuenta fija de 330 px a la derecha. Entre las zonas hay 14 px de separación y 14 px de margen exterior. El encabezado va sobre el catálogo y la cuenta, no sobre el lateral. Catálogo y cuenta se desplazan por separado. El total y el botón de cobro no se mueven.

**Tipografía.** Títulos y cifras grandes en la fuente redondeada de marca. Texto en la fuente base. Los montos usan cifras de ancho uniforme.

| Elemento | Tamaño |
|---|---|
| Total de la cuenta | 30 px, peso 700, espaciado apretado |
| Total en diálogos | 34 px |
| Título de diálogo · título de la cuenta | 16 a 17 px · 15 px |
| Texto de línea y botones | 12,5 a 15 px |
| Etiquetas de campo | 11 px, color suave |
| Rótulos de grupo | 10 a 11 px, mayúsculas, espaciado amplio |
| Apoyo y subtítulos | 11 a 12 px, color suave |

**Espaciado, radios y sombras.** Base de 4 px. Tarjetas y filas con 8 a 10 px de relleno. Diálogos con 18 px. Radios de 18 px para el marco y los diálogos, 16 px para la cuenta, 12 px para productos, botón de cobro y campos grandes, y 9 a 11 px para controles pequeños. Chips y píldoras son totalmente redondos. Los paneles blancos llevan borde de 1 px y no tienen sombra. Solo diálogos y globos de ayuda llevan sombra profunda y difusa.

**Componentes de la caja.**

- **Menú lateral.** Fondo oscuro. Marca y rol arriba. Grupos con rótulo en mayúsculas. Ítems de 8 px de relleno con icono. El activo va relleno con el color de acción y texto en negrita. Abajo, «Contraer menú».
- **Encabezado.** Título a la izquierda y, debajo, local y caja en texto suave. A la derecha, píldoras de estado (conexión y folios), el operador con avatar de iniciales y «Ver perfil».
- **Buscador.** Campo de 40 px de alto y radio de 11 px con icono de lector. Al lado, botón cuadrado de 40 px con «+» en el color de acción.
- **Chips de categoría.** Fila de píldoras. La activa va oscura con texto claro. Las demás, blancas con borde fino.
- **Tarjeta de producto.** Rejilla de 3 columnas con 10 px de separación. Arriba, un bloque de color pastel de 78 px con la inicial grande. Una píldora de existencias en la esquina superior derecha, que pasa a rojo suave con stock bajo. Abajo, nombre, precio en negrita y categoría en texto suave.
- **Línea de la cuenta.** Ficha con la inicial a la izquierda. Al centro, nombre y precio unitario en suave. A la derecha, el importe en negrita y, debajo, el control de cantidad («−», cifra y «+» en un recuadro de borde fino). Junto a él, una papelera de 26 px con fondo rojo muy suave.
- **Bloque del total.** Separador superior. Filas de subtotal e impuesto en 12 px suave. Línea punteada. «Total» en 14 px y el monto en 30 px. Debajo, el botón principal de 50 px, de ancho completo, con icono y «Cobrar» a la izquierda y el atajo «F9» a la derecha en una insignia translúcida. Bajo el botón, dos acciones secundarias de 32 px con borde fino: «Descuento» y «Ventas del turno».
- **Globos de ayuda guiada.** Fondo del color de acción o muy oscuro, radio de 10 px y ancho máximo de 270 a 330 px. Arriba, una barra segmentada de 4 tramos que marca el paso. Título en negrita, texto de 12 px y una franja interior con la acción pedida («Toca un producto»). Abajo a la derecha, «Saltar paso». Arriba a la derecha, «×». La flecha es un rombo de 12 px sobre el borde, apuntando al elemento. El globo va debajo del elemento, o encima si falta espacio. El elemento guiado recibe un halo de 4 px del color de acción al 40 a 55 %.
- **Diálogos.** Velo oscuro al 50 % sobre toda la caja. Panel blanco centrado de 360 px, 400 px con formulario y 560 a 650 px con comprobante. Encabezado con rótulo corto en mayúsculas, título y botón «×» de 26 px. Orden interno del cobro: total en caja suave, medios de pago en tres botones de 34 px, campo de monto de 40 px, montos rápidos en 4 botones de 30 px («Exacto» con su atajo), líneas de resultado y acción principal de 46 px abajo del todo.
- **Avisos.** Franja bajo el encabezado, de ancho completo, 12 px en negrita: ámbar para advertencia y verde para éxito. Dentro de un diálogo, el mensaje va como línea de texto verde bajo el botón.
- **Estados vacíos.** Icono grande y tenue, centrado en la zona. Título corto y una línea de instrucción en suave. Ejemplo en la cuenta: «Cuenta vacía · Escanea o toca un producto para comenzar».

**Microinteracciones.**

- **Línea nueva.** Entra desde 8 px arriba con aparición gradual en 320 ms. Nace con el fondo teñido del color de acción, que se aclara en unos segundos. El foco vuelve al lector.
- **Total.** Cambia de valor sin saltos. El botón de cobro pasa de apagado (35 % de opacidad) a activo.
- **Diálogo.** El velo aparece en 220 ms. El panel sube 10 px y escala de 0,97 a 1 en 280 ms. Al cerrar, el velo se desvanece en 160 ms.
- **Éxito.** Círculo verde con un visto que se dibuja y un pequeño rebote. Las líneas de resultado entran una tras otra con 140 ms de desfase.
- **Espera de Getnet.** Círculo giratorio mientras se espera el terminal.
- **Movimiento reducido.** Se omiten desplazamientos, giros y rebotes. Los cambios de estado se muestran de inmediato.

<a name="portada"></a>

## Portada de tambopos.app

La portada está implementada en [portada.html](../web/src/app/portada/portada.html) y en el recorrido [dia](../web/src/app/portada/dia/). Esta es su composición, de arriba abajo.

| Bloque | Diseño |
|---|---|
| Barra superior | Fija, de 64 px, translúcida con desenfoque de 14 px. Ancho máximo de 88 rem. Marca de texto a la izquierda, enlaces a las secciones al centro (se ocultan bajo 760 px) e **Iniciar sesión** con el color de acento a la derecha. Sin logos. |
| Recorrido «Un día» | Sección alta (unas 55 pantallas) con una escena fija de pantalla completa. Dos columnas: texto a la izquierda (1 parte) y la caja dentro de un marco a la derecha (1,65 partes). Al abrir se ven el antetítulo, el titular grande, la bajada y un enlace a ingresar, con la caja entera y difuminada. Con el primer desplazamiento la reemplaza el inicio de sesión, que se aclara antes de las 8:00. Luego cada escena muestra el lugar con un punto de acento, un reloj grande, el título del capítulo y su texto. Abajo, una barra de avance segmentada de 3 px por escena. Botón «Saltar el recorrido» para teclado. Abajo al centro, una sola píldora oscura y translúcida: quieto, muestra «Desplázate para avanzar el día» con un ratón animado; al desplazarse cambia a «Salta el día completo», con una flecha en círculo de acento, que pasa a la sección siguiente. Vuelve a «Desplázate» tras 3 s quieto y no cambia mientras el puntero o el foco están encima. En la última escena muestra solo «Volver al inicio del día», con una flecha hacia arriba, que lleva a las 8:00. Restaurante va al final de la tarde, entre el cierre ciego y Finanzas. Fondo animado de bloques. |
| Cámara | En cada paso la caja se acerca a la zona que importa (buscador, cuenta, cobro, diálogo, apertura, voucher, panel lateral, máquina Getnet con su flujo) en 950 ms. El inicio de sesión y el plano del restaurante se ven enteros. |
| Puente | Fondo oscuro profundo. Una frase grande centrada (1,9 a 3,7 rem) se enciende palabra a palabra al desplazar: del 22 % de opacidad al 100 %. |
| Zona clara | Inventario, Dinero y Tablero. Dos columnas (1,15 y 1 partes). Inventario destaca una cifra gigante (6 a 10 rem) en el color de la aplicación y, debajo, una sola maqueta que entra en la solicitud de traspaso 6629: la bandeja de solicitudes, la fila que se abre y el detalle con bodegas, log de eventos y líneas, con flechas grandes «Avanzar» a la derecha y «Retroceder» a la izquierda. Inventario y Dinero llevan el nombre del módulo en grande, como el lugar del recorrido. Dinero avanza por pasos con forma de botón; el elegido se ve presionado. Tablero muestra tarjetas de indicadores con su serie. |
| Lo que hace | Fondo oscuro. Titular grande centrado (2,4 a 4,6 rem) y grupos Caja, Bodega, Cocina y Control con sus funciones. |
| Rubros | Fondo oscuro. Pestañas navegables con flechas del teclado y un panel por rubro con su pantalla y, si tiene varias, un selector de vistas: Retail (caja y venta en POS Pago), AABB (pedido y venta en POS Pago), Restaurante (salón y venta en POS Pago), Cocina (comandas impresas de Pastas, Parrilla y Postres con la de Armado que junta todo saliendo de la impresora, y la pantalla de cocina dibujada como una TV), Bodega (merma en local, kardex, qué reponer y transferencia) y Administración (tablero, productos, puesta en marcha y celular). |
| Preguntas | Título fijo a la izquierda mientras se desplazan las preguntas a la derecha. |
| Cierre | Fondo animado de bloques. Titular centrado y dos tarjetas en columnas (máximo 52 rem) que llevan a **Iniciar sesión**. Pie al final. |

Titulares de sección de 2,1 a 3,9 rem con interlineado de 1,02. La composición pasa a una columna bajo 1024 px y se compacta bajo 768 px. Con movimiento reducido el recorrido se lee sin animaciones.

<a name="venta"></a>

## Venta guiada y pago

**Distribución.** Pantalla de caja completa: lateral, encabezado, catálogo a la izquierda (buscador, chips, 3 columnas de producto) y cuenta de 330 px a la derecha.

1. **Caja vacía.** Encabezado «Punto de venta», «Retail · Caja 02». La cuenta muestra su estado vacío. Subtotal y total en $0. «Cobrar» y «Descuento» apagados. «Ventas del turno» activo. Productos de ejemplo: Peluche jirafa $12.990, Polera Buinzoo $9.990, Botella térmica $7.490, Gorro explorador $5.990.
2. **Ayuda sobre el producto.** Globo bajo el buscador, con flecha hacia arriba y el paso 1 de 4. Título «Agrega lo que se lleva». Texto «Pasa el producto por el lector o tócalo en la lista». «Saltar paso» y «×» cierran la ayuda sin perder la cuenta. Halo sobre la rejilla. Sin velo.
3. **Primera línea.** Entra el peluche con cantidad 1 y $12.990. El total pasa a $12.990 y el botón de cobro se activa. Subtotal y neto aparecen sobre el total.
4. **Más líneas.** Entra la polera con su control de cantidad. Con tres artículos, la cuenta dice «3 líneas» y el total de ejemplo es $30.470. La lista se desplaza sola. El total y el botón no se mueven.
5. **Ayuda sobre Cobrar.** El globo pasa sobre el total, con flecha hacia abajo y el paso 3 de 4. Título «Cobrar». Texto «Cuando esté todo en la cuenta, toca Cobrar». Halo sobre el botón.
6. **Importe insuficiente.** Diálogo de 360 px. Rótulo «Cobro», título «Registrar pago» y «×». Caja suave «Total a cobrar $30.470». Medios: Efectivo (activo), Débito y Crédito. Campo «Efectivo recibido». Montos rápidos: Exacto (F8), $20.000, $50.000 y $100.000. Opción «Imprimir comprobante: Sí / No». Si lo digitado no alcanza, una línea ámbar dice «Faltan $10.470» y el botón apagado dice «Cubre el total para confirmar».
7. **Vuelto.** Con $50.000 recibidos aparece «Vuelto a entregar $19.530» en verde, con la cifra en 20 px. El botón pasa a verde: «Confirmar venta · $30.470», con el icono de Enter. Tras el primer toque queda deshabilitado con el círculo giratorio. Un segundo toque o un segundo Enter no generan otro cobro.
8. **Venta registrada.** Diálogo de 380 px, sin «×». Círculo verde con visto, «Venta registrada» y «$30.470 · vuelto $19.530». Caja suave con la boleta en cifras de ancho fijo. Líneas de estado separadas: pago, boleta e impresión; si algo falta, va tenue con «Imprime después». Botones «Otra copia» (borde) y «Siguiente venta» (color de acción), que deja la cuenta vacía.

Con tarjeta, antes del resultado aparece el paso de Getnet con sus estados: Esperando terminal, Aprobado, Rechazado y Por conciliar. Sin internet, se habilita solo la boleta con «Pago offline» y se pide el comprobante del terminal externo.

<a name="bodega"></a>

## Recepción de compra y despacho

**Distribución.** Diálogo ancho (560 a 760 px) sobre la pantalla de Bodega. De arriba abajo: encabezado con título y «×», fila de campos, buscador con foco permanente, lista de líneas de unos 130 px con desplazamiento propio, pie con el resumen a la izquierda y la acción principal a la derecha, y una línea de mensaje en verde o ámbar.

1. **Entrada de compra.** Título «Recepción de compra». Tres campos en una fila, con etiqueta de 12 px encima y 36 a 40 px de alto: «Proveedor u origen», «Destino» (Bodega central por defecto) y «Documento» (por ejemplo «F-8842»). Debajo, un buscador ancho con borde y halo del color de acción: «Busca por nombre o código, o pasa el lector». Lista vacía. Pie «0 productos · 0 piezas» y botón «Registrar entrada».
2. **Lectura.** Cada lectura inserta una fila arriba: número de orden, nombre en negrita, código en cifras de ancho fijo, campo numérico con la unidad («piezas») y papelera. La fila nueva entra desde arriba con fondo teñido que se aclara.
3. **Lista.** Ejemplo: Botella térmica 48, Peluche jirafa 24, Gorro explorador 36. Pie «3 productos · 108 piezas». Una cantidad en 0 se marca en rojo y apaga el botón.
4. **Confirmación.** La lista se vacía y aparece en verde «Entrada registrada: 3 productos, 108 piezas». El botón se bloquea hasta terminar, así dos toques no duplican la entrada. Un documento ya cargado desde Softland se avisa en ámbar y no se vuelve a ingresar.
5. **Preparación del traspaso.** Título «Traspaso». Dos listas en una fila: «Sale de» (Bodega central) y «Va a» (Retail). Recuadro informativo: «La mercadería sale de aquí ahora y queda en tránsito. Entra al destino cuando alguien de allá la cuente». Buscador. Fila «Lo que sueles mandar» con chips: los agregados con visto y borde punteado, los pendientes con «+». Cada fila muestra el stock de origen («hay 48»). Pie «2 productos · 36 piezas» y «Despachar». Si una cantidad supera el stock, el campo va en rojo con el máximo.
6. **Salida en tránsito.** En verde: «Despacho enviado: 2 productos, 36 piezas. No entran a Retail hasta que alguien de allá los cuente». La solicitud pasa a «En tránsito». En destino cada línea muestra solicitada, despachada y recibida.

<a name="red"></a>

## Pérdida de internet

**Distribución.** La caja de siempre. Bajo el encabezado aparece una franja de aviso de ancho completo y unos 36 px de alto, que empuja el contenido sin taparlo y siempre ocupa el mismo lugar.

**Componentes.** A la derecha del encabezado van la píldora de conexión, la de folios («12 folios») y el icono de sincronización con una insignia ámbar con el número de ventas pendientes. La franja ámbar lleva un triángulo y el texto «Sin internet · 12 folios disponibles · 3 ventas pendientes». Desde la insignia se abre el panel «Estado de la caja», una tarjeta flotante de unos 380 px anclada abajo a la derecha:

- «Esta caja»: punto de color y «Último envío confirmado a las 11:42».
- «Pendientes»: ventas con boleta, hora y monto, por ejemplo `000123 · 11:44 · $18.900`.
- Botón secundario «Reintentar envío».

**Estados.**

1. **Aviso inicial.** Punto ámbar y «Sin internet. Las ventas se guardan en esta caja».
2. **Pendientes.** La insignia y la franja suben con cada venta. Desde la tercera se agrega la antigüedad: «la más antigua, hace 8 min».
3. **Sin folios.** Franja roja «Sin folios disponibles para esta caja». El botón de cobro se deshabilita.
4. **Pago por confirmar.** Franja ámbar «Pago por confirmar · Revisa el intento anterior».
5. **Envío atrasado.** Punto rojo y «sin enviar desde las 11:42».

**Acciones.** «Cobrar» sigue en su lugar y habilita solo la boleta con «Pago offline». Antes de cerrar la venta, la caja pide el comprobante del terminal externo como texto, para conservar los ceros. Secundarias: abrir el panel y «Reintentar envío».

**Señales.** Ámbar con triángulo para pendiente. Rojo con círculo y exclamación para atraso o falta de folios. Verde con visto para enviado. La insignia numérica nunca va sola.

**Microinteracciones.** La insignia hace un pulso corto al sumar una venta. La franja baja en 200 ms. El panel se cierra con Esc o tocando fuera. El lector sigue activo.

**Regla.** El panel muestra solo esta caja y la hora de su último envío confirmado. Durante el corte no se listan otras cajas ni su estado.

<a name="reconexion"></a>

## Recuperación de la conexión

**Distribución.** La misma caja del corte. La franja se transforma en vez de desaparecer, y el panel «Estado de la caja» se abre en el mismo lugar.

**Componentes.** La franja pasa de ámbar a color de acción: «Conexión recuperada · Quedan 2 ventas por enviar». Al terminar pasa a verde: «Todo sincronizado · último envío 12:26». El icono de sincronización gira mientras envía y su insignia baja. En el panel, cada pendiente lleva su etiqueta de estado («En espera», «Enviando», «Recibida») y puede mostrar por separado venta, terminal y boleta electrónica. Botón de texto «Actualizar ahora».

**Estados.**

1. **Recién vuelve.** Franja «Conexión recuperada · Quedan 3 ventas por enviar» e insignia en 3.
2. **Enviando.** Las filas pasan a «Enviando» con una barra fina animada.
3. **Parcial.** La insignia baja solo con el acuse de recepción de cada venta. Una venta enviada sin acuse sigue en «Enviando».
4. **Error.** La fila se tiñe de rojo con símbolo, «No se pudo enviar» y «Reintentar». La franja vuelve a ámbar.
5. **Sin pendientes.** La insignia desaparece, la franja pasa a verde con visto y se pliega sola a los 5 s.

**Acciones.** No hay acción obligatoria para el cajero. Nunca aparece un botón para cobrar de nuevo esas ventas.

**Señales por fila.** Ámbar con reloj para «En espera», color de acción con flechas para «Enviando», verde con visto para «Recibida» y rojo con exclamación para error, siempre con su texto. Las recibidas se atenúan y se agrupan al final.

<a name="devoluciones"></a>

## Cambio, devolución y autorización

**Distribución.** Diálogo central de unos 760 px sobre la caja atenuada. Tres bandas: encabezado (20 % del alto), cuerpo en dos columnas iguales (50 %) y pie (30 %). La columna «Vuelve» va sobre fondo blanco y la columna «Se lleva», sobre un tono muy claro del color de acción.

**Componentes.**

- **Encabezado.** Rótulo «Cambio o devolución» y la boleta original en cifras de ancho fijo: «Boleta 000214 · Caja 2». Debajo, fecha, hora, monto y «Cobrada en Retail». Botón de cerrar.
- **Vuelve.** Una fila por artículo con miniatura, nombre («Peluche jaguar mediano»), precio unitario y selector de cantidad con tope («0 / 1»).
- **Se lleva.** Campo para escanear o buscar y una lista vacía con «Lo que se lleva aparece aquí».
- **Pie.** «A favor del cliente» con el monto grande en verde. Selector de reembolso: «Efectivo» o «Reverso en tarjeta». Botón principal ancho.

**Estados.**

1. **Inicial.** Cantidades en 0, monto en $0 y botón deshabilitado: «Elige qué vuelve».
2. **Artículo elegido.** La fila se resalta, el monto sube y el botón dice «Pedir autorización · devolver $12.990».
3. **Cambio.** Con un artículo nuevo, el monto es la diferencia: verde «A favor del cliente» o ámbar «Cliente paga $3.000».
4. **Autorización.** Un diálogo menor sobre el primero, con etiqueta ámbar «Requiere autorización de Supervisor», el título «Devolver $12.990 de la boleta 000214», motivo, usuario del Supervisor, contraseña y botón oscuro «Autorizar».
5. **Error.** Campo con borde rojo y «Este usuario no tiene permiso de Supervisor». El diálogo no se cierra.
6. **Confirmado.** Comprobante de la nota de crédito con folio propio, «De la boleta 000214», fecha, quién atendió, quién autorizó, la línea devuelta, el total y «Vuelve a bodega Retail».
7. **Sin la venta original.** Durante un corte, aviso ámbar: «No se encontró la venta original en esta caja. Se validará al volver internet».

**Microinteracciones.** El monto cambia con una transición de 150 ms. El diálogo de autorización entra con una leve escala y el foco parte en el usuario. Tras el primer toque, «Autorizar» queda en «Procesando…».

**Regla.** Toda devolución genera una nota de crédito unida a la venta original y guarda motivo, operador y referencia. No hay vales de saldo a favor salvo que Operaciones lo apruebe.

<a name="recepcion"></a>

## Conteo de un traspaso

**Distribución.** Diálogo central de unos 700 px. De arriba abajo: título, instrucción, tabla de líneas, recuadro de mensajes y pie con el botón principal.

**Componentes.** Título «¿Qué llegó de Bodega central?» con botón de cerrar. Instrucción «Cuenta o pesa cada producto y escribe lo que llegó». Cada línea de la tabla tiene, a la izquierda, nombre («Polera Buinzoo talla M»), código en cifras de ancho fijo y las cantidades solicitada y despachada («salieron 12 piezas»). A la derecha, un campo numérico de unos 90 px y, junto a él, la etiqueta de resultado. Pie con «Declarar recepción» en color de acción.

**Estados.**

1. **Por declarar.** Campos vacíos y sin etiquetas.
2. **Conforme.** Verde con visto: «cuadra».
3. **Faltante.** Rojo con triángulo: «faltan 2». Bajo la tabla aparece un recuadro rojo pálido: «Esto abre una incidencia por Polera Buinzoo talla M. Lo que contaste entra al inventario. La diferencia queda abierta hasta que alguien explique qué pasó».
4. **Sobrante.** Ámbar con signo más: «sobra 1», con un mensaje de la misma forma.
5. **Confirmado.** El botón se deshabilita y aparece en verde: «Llegó completo 1 producto. Queda una incidencia abierta por Polera Buinzoo talla M (faltan 2 piezas)». Después, el identificador de seguimiento.

**Microinteracciones.** La etiqueta se calcula al escribir. Enter pasa al campo siguiente. El recuadro de mensajes empuja el botón sin taparlo. El campo acepta decimales si el producto se pesa, y las cantidades se comparan solo en unidades comparables. Cerrar conserva lo escrito como borrador.

<a name="descuentos"></a>

## Solicitud y aplicación del descuento

Dos pantallas coordinadas: la cuenta en la caja y el teléfono del autorizador.

**En la caja.** La cuenta conserva su orden: título «Cuenta», líneas, totales fijos, «Cobrar» y, debajo, «Descuento» y «Ventas del turno». Los totales muestran «Subtotal», la línea de descuento cuando corresponde, el IVA y el total de 30 px.

1. **Original.** Total $68.700 y «Descuento» disponible.
2. **Solicitado.** El botón pasa a «Solicitud enviada…» y se deshabilita. El total no cambia. Línea ámbar: «Descuento 10 % · esperando autorización».
3. **Aprobado.** Línea verde con visto: «Descuento 10 % · autorizado · −$6.870». El total baja a $61.830 con transición y un destello verde de 300 ms.
4. **Rechazado o vencido.** Línea gris con cruz: «Descuento rechazado» o «Solicitud vencida». El total no cambia y se ofrece «Pedir otro descuento».
5. **La cuenta cambió.** Si cambia un producto o una cantidad, la línea pasa a ámbar: «El total cambió. Hay que recalcular el descuento». Hay que confirmar el nuevo total antes de cobrar o enviar el monto al terminal.

**En el teléfono del autorizador (390 px).** Barra superior con menú, «Tablero», ubicación, sincronización, campana con insignia roja «1» y avatar. Sobre los indicadores aparece una tarjeta de fondo ámbar muy suave:

- Etiqueta «ESPERANDO TU AUTORIZACIÓN» y «Responde quien llegue primero».
- «Descuento de 10 % · Retail · Caja 1 · sobre $68.700».
- «Lo pide María Ramos».
- Cuenta regresiva «4:32» a la izquierda. «Rechazar» (borde) y «Autorizar» (color de acción) a la derecha.

Al responder, una confirmación breve de 2 s («Autorizaste el descuento») y la tarjeta desaparece. Si otro autorizador respondió antes: «Ya la resolvió Jorge Salas». Si se acaba el tiempo: «Venció». La campana vibra una vez al llegar la solicitud y la cuenta regresiva pasa a ámbar en el último minuto. Tras el primer toque los botones se deshabilitan.

**Regla.** El descuento lo confirma el motor de beneficios. Que la solicitud desaparezca del teléfono no lo acredita.

<a name="efectivo"></a>

## Movimientos de efectivo

**Distribución.** Diálogo centrado de unos 460 px, radio de 16 px, sobre la caja atenuada. Una sola columna: título «Movimientos de efectivo», frase de ayuda, sentido, importe, motivo, origen y destino, responsable, acción principal, registro del turno y «Listo».

**Componentes.**

- **Sentido.** Dos botones iguales, «Retiro» e «Ingreso». El activo lleva borde y relleno suave del color de acción.
- **Importe.** Campo grande en CLP sin decimales. Toma el foco al abrir y el lector no escribe en él.
- **Motivo.** Campo de texto con fichas rápidas. Retiro: «Retiro a caja fuerte». Ingreso: «Cambio recibido», «Reposición de fondo».
- **Origen y destino.** Línea de solo lectura, por ejemplo «Caja 1 → Caja fuerte de Retail». Con otro motivo, el destino se elige de una lista corta.
- **Responsable.** El usuario en sesión, de solo lectura.
- **Registrar.** Botón oscuro de 50 px y ancho completo. Se habilita con importe mayor que cero y motivo.
- **Autorización del retiro.** Un retiro abre, sobre el diálogo, la etiqueta ámbar «Requiere autorización de Supervisor», el monto y la caja, usuario y contraseña del Supervisor, usuario y contraseña del cajero que trabaja en la caja, y «Autorizar retiro». El registro guarda quién autorizó: «✓ Retiro registrado · autorizó paula.soto».
- **Registro del turno.** Bajo una línea fina, solo los movimientos de este turno: hora, motivo, responsable y monto. Retiro en rojo con signo menos e ingreso en verde con signo más.

**Estados.** Vacío y deshabilitado · con importe · con motivo y habilitado · registrado, con una línea nueva y «✓ Retiro registrado» · al cerrar con «Listo», un aviso flotante «Retiro de Caja 1 · M. Ramos · 18:30 · $2.000» que desaparece solo.

**Regla.** El registro no muestra saldo de caja ni efectivo esperado. Un movimiento nunca se edita ni se borra: un error se corrige con otro movimiento en sentido contrario.

<a name="cierre"></a>

## Cierre de turno del cajero

**Distribución.** Diálogo centrado de unos 420 px, todo visible sin desplazarse. Sigue el diálogo de cierre ciego de la maqueta.

**Componentes.** Título «Cerrar turno» y la caja («Caja 1»). Nota neutra fija: «Cierre ciego: cuenta el efectivo del cajón. No se muestra el monto esperado.» Campo «Efectivo contado», grande y con cifras de ancho uniforme. Ayuda opcional «Contar por billetes y monedas», que abre la misma tabla de denominaciones de la apertura. Botón oscuro «Cerrar turno» de 50 px.

**Estados.**

1. **Vacío.** Acción deshabilitada.
2. **Monto digitado.** «$284.000». Si se usó la tabla de billetes, el campo muestra el total y no se edita a mano.
3. **Confirmación.** «¿Confirmas $284.000 como efectivo contado? No podrás cambiarlo», con «Volver a contar» y «Confirmar y cerrar».
4. **Cerrado.** Visto verde: «Turno cerrado. Tu declaración quedó registrada». «Imprimir constancia» y «Salir». La constancia trae solo lo declarado, el nombre, la caja, la hora y la firma.

**Regla.** No existe forma de ver el esperado. Tampoco se muestran acumulados por medio de pago ni diferencias, ni en la pantalla, ni en la constancia, ni en los textos de ayuda o para lectores de pantalla.

<a name="finanzas"></a>

## Revisión de Finanzas

**Distribución.** Pantalla completa dentro de Dinero, solo para el perfil Finanzas. Menú de opciones a la izquierda (22 %): «Turnos por revisar», «Cuadre» y «Comprobantes». Panel a la derecha.

**Diferencia del turno.** Tarjeta ancha de fondo suave, «Efectivo contado frente a esperado», con el esperado en gris y la diferencia en cifra grande. Debajo, tres fichas: Efectivo, Tarjeta y Transferencia, con monto y número de ventas. Luego, los pagos con terminal externo informados.

| Resultado | Señal |
|---|---|
| Falta | Rojo, «▼ Falta $120.000» |
| Sobra | Ámbar, «▲ Sobra $40.000» |
| Cuadra | Verde, «✓ Cuadra $0» |

Cada resultado indica el turno y la siguiente acción, por ejemplo «Revisar ventas en efectivo del turno».

**Revisión del medio de pago.** Buscador «Monto, autorización o folio». Lista de ventas del turno, de la más reciente a la más antigua: hora, número (`#0187`), medio de pago en etiqueta y monto. Al tocar una fila se despliega un selector con Efectivo, Tarjeta, Transferencia y Mixto. Una fila cambiada queda destacada con «Antes: Efectivo» y el nuevo medio.

**Pie.** «Autorizar 1 cambio y cerrar revisión», deshabilitado si no hay cambios. Al tocarlo se piden la clave de un Supervisor y un motivo obligatorio. Al autorizar: «✓ Corrección autorizada y auditada». La bitácora guarda quién, cuándo, valor anterior y valor nuevo.

**Resumen impreso del turno.** En ancho de cinta térmica y cifras de ancho fijo. Local, caja, cajero, fecha y horario. Fondo inicial, ventas en efectivo con su cantidad, entradas, salidas y efectivo esperado. Ventas con tarjeta y transferencia («no cuentan en efectivo»). Efectivo contado y diferencia con su texto. Cierra con «Cerró», «Revisó: Finanzas» y línea de firma.

**Regla.** Corregir un medio de pago es solo una anotación contable: nunca genera otro cobro ni otro envío al terminal.

<a name="dinero"></a>

## Dinero: cuadre, regularización y caja fuerte

**Distribución.** Menú de opciones a la izquierda con título y descripción breve. El activo va en negro con una barra fina del color de acción, y los inactivos en gris. Opciones: «Cuadre», «Regularizar» y «Caja fuerte». El panel de la derecha ocupa cerca del 75 % y conserva la selección al volver. El cajero no entra a Dinero.

**Cuadre.** Dos columnas.

- **Izquierda (55 %).** «Ventas del turno» con contador («75 ventas»). Lista con número de venta en color de acción y cifras de ancho fijo (`R1-000187`), hora, cantidad de productos, medio de pago y monto. Las anuladas van tachadas.
- **Derecha (45 %).** «Corte de caja» con estado (Abierta o Cerrada). Fondo inicial, ventas en efectivo, entradas, salidas en rojo con signo menos y devoluciones en efectivo. Tarjeta y transferencias en gris. Una línea punteada separa el «Efectivo esperado» en cifra grande. Al pie, efectivo contado, diferencia y quién cerró.

**Regularizar.** El panel de revisión del medio de pago de [Finanzas](#finanzas), con la fila activa destacada.

**Caja fuerte.** Tiene su propia cuenta: recibe retiros de las cajas y registra depósitos al banco.

- **Tarjeta izquierda.** «Hay en la caja fuerte» con cifra grande («$2.050.000») y «Según el sistema. Último conteo hoy a las 21:40». Botones «Contar» (principal), «Meter dinero» y «Sacar dinero».
- **Tarjeta derecha.** «Últimos movimientos» con tipo, caja, persona y hora. Entradas en verde con «+» y salidas en negro con «−».
- **Franja «Por resolver».** Contador, icono ámbar, «El conteo de las 21:40 dio $20.000 menos que el sistema» y «Explicar la diferencia». Al explicarla queda con visto verde.

Cada movimiento pide sentido, monto, motivo, origen, destino y responsable. El conteo de la caja fuerte lo hace Finanzas o un Supervisor.

<a name="tablero"></a>

## Tablero y resumen del día

**Estructura común.**

- **Encabezado.** «Tablero», fecha del día, actualizar con punto de conexión, campana y usuario.
- **Barra.** «Acomodar» (borde) y «+ Agregar gráfica» (color de acción).
- **Locales.** Fichas «Todos los locales», «Retail», «AABB · Fast Food» y «Restaurante». Debajo, «Últimos datos recibidos a las 21:05» y los locales con datos pendientes.
- **Categorías.** Píldoras con punto de color, nombre y contador: Todas, Ventas, Inventario, Dinero, Operación y Clientes. La activa en oscuro. «Todas» mezcla los indicadores más importantes de cada una.
- **Rejilla.** Tarjetas blancas de radio 16 px en tres columnas; algunas ocupan dos. En móvil se apilan por prioridad.
- **Tarjeta.** Icono sobre fondo suave del color de su categoría, título, frase explicativa y periodo (Hoy, 7 días, 30 días). Cifra principal grande, comparación con el periodo anterior (▲ verde si mejora, ▼ si empeora) y gráfico. Algunas llevan «Ver en Reportes →».
- **Estados.** Cargando (bloques grises), sin datos («Aún no hay ventas hoy») y sin permiso (la categoría no aparece).

| Categoría | Indicadores |
|---|---|
| Ventas | Venta de hoy con variación frente al mismo día de la semana anterior · ventas por local en barras horizontales · ventas por día en línea con área, mejor día y promedio · caja y máquina Getnet en dos líneas · ticket promedio · venta por hora con la hora más fuerte resaltada · más vendidos por importe y por cantidad · ventas por categoría |
| Inventario | Salud del inventario en barra apilada (bien, bajo su mínimo, sin existencia, sin mínimo) · por surtir · cobertura en días · sin movimiento · traspasos completos frente a con diferencia · en tránsito con origen, destino y hora |
| Dinero | Cajas abiertas · diferencias por turno (rojas hacia abajo, verdes hacia arriba) · diferencias por cajero · flujo del efectivo · caja fuerte · formas de pago · cortes recientes con «Cuadra» o la diferencia |
| Operación | Porcentaje de ventas con descuento · cancelaciones · incidencias abiertas · actividad reciente con persona, acción y hora · mermas por causa |
| Clientes | Nuevos y que regresan · más frecuentes · dejaron de venir · boletas y facturas por estado |

**Comparación entre locales.** Con «Todos los locales», cada tarjeta se divide por local con barras horizontales de un color por local, el total arriba y el monto de cada barra en texto. Un local con datos atrasados lleva «⚠ Sin datos desde las 14:20». No se promete información en vivo de otra caja.

**Resumen del día.** Tres tarjetas: venta del día con comparación, venta por local y productos por surtir (cantidad, ubicaciones y envíos en camino). Cierra con «Ver tablero completo».

**Regla.** Dinero solo lo ven Finanzas y Supervisor. El cajero ve solo el resumen de ventas de su turno, sin esperado ni diferencias.

<a name="administracion"></a>

## Administración

**Marco común.** Menú lateral oscuro de unos 210 px, contraíble, con los grupos Resumen, Operación, Inventario, Reportes y Administración; solo aparecen los módulos del perfil. Encabezado blanco de unos 64 px con título y subtítulo a la izquierda, y a la derecha sincronización, cajas abiertas («1 de 3 cajas»), campana con contador y operador con perfil y local. Pie del menú con el estado de los locales (punto verde o ámbar). Paneles blancos de radio 12 a 16 px.

**Productos.** Dos paneles: listado (40 %) y ficha (60 %), con desplazamiento independiente.

- **Listado.** Selector de local, búsqueda por nombre, código o categoría, «+ Nuevo» y «⋯», chips con contador (Todos, Poca existencia en ámbar, Sin existencia en rojo, Descontinuados), filas de unos 76 px con iniciales de color, nombre, código y existencia, y pie «1–25 de 26 · Siguiente». La fila seleccionada lleva una barra del color de acción a la izquierda y fondo tenue.
- **Ficha.** Cabecera con iniciales, nombre, código, categoría y tipo, más «Editar» y «⋯». Franja de tres cifras: «Precio con IVA» grande, «En el negocio» y «Por corregir» (ámbar si hay diferencias, «Nada» si no). Bloque «Dónde se vende» con una fila por bodega; al tocarla se abre su kardex. Nota fija: «Para cambiar existencias, registra un movimiento».
- **Pantalla estrecha.** La ficha reemplaza al listado y «Volver» recupera búsqueda, filtro y posición.

**Reposición.** Pestañas de reporte (Qué reponer, Más vendidos, Inventario actual). En Qué reponer, chips «Bajo mínimo» y «Mínimo corto», y a la derecha «Revisar mínimos» y «Exportar CSV». Columnas: Código · Producto · Bodega · Mínimo («Tuyo» o «Sugerido») · Hay · En camino · Sugerido reponer en negrita. Ejemplo: Peluche alpaca 30 cm, Retail, mínimo 12, hay 3, en camino 0, reponer 9. La cifra sugerida nunca crea una orden.

**Merma.** Diálogo ancho de unos 950 px. Campos «Bodega» y «Motivo» con sugerencias («Se rompió», «Venció») y la ayuda «Un motivo por registro». Buscador con foco automático. Lista numerada con nombre, código, «hay 20», cantidad con unidad y papelera. Pie «3 productos» y «Registrar merma». La cantidad no puede superar lo que hay, y cada registro queda con bodega, fecha y comprobante.

**Movimientos y traslados.** Arriba, cinco tarjetas de acción con icono: Entrada de mercancía, Traslado entre bodegas, Ajuste por conteo, Merma y Carga inicial (gris, solo antes de la primera venta).

- **«Por resolver».** Abajo a la izquierda, con el contador ámbar «En tránsito». Cada fila muestra «Traslado Bodega central → Retail · 4 productos · despachó Ana · salió hoy», con «Contar lo recibido» y «Cancelar».
- **«Reciente».** A la derecha, tipo, ruta, cantidad con signo (rojo si resta, verde si suma), usuario, fecha y hora, comprobante e «Imprimir».
- **«¿Cuadra el inventario con su historia?».** Tarjeta inferior con «Revisar», que compara cada existencia con la suma de sus movimientos. No corrige sola: una diferencia se repara con un ajuste por conteo.

**Clientes.** Dos paneles (35 % y 65 %).

- **Izquierda.** Búsqueda, «+ Nuevo cliente», selector de local y filas con iniciales, nombre, RUT, local y total gastado.
- **Derecha.**
  - Cabecera con nombre, local, RUT y la etiqueta «Datos para facturar completos» (verde, o ámbar si faltan datos). Botones «Vender», «Editar» y «⋯».
  - Tres cifras: «Ha gastado», «Compras» y «Última compra».
  - «Sus compras», con pestañas que llevan contador: Todas, Con factura, Por resolver y Sin factura.
  - Filas con fecha, glosa, comprobante, medio de pago, local y monto. Si la compra no tiene factura, la fila lleva «Pedir factura».

<a name="locales"></a>

## Resumen de varios locales

Pantalla «Tablero» con la estructura común del [tablero](#tablero). Ejemplo de cuadrícula en dos columnas (40 % y 60 %):

- **«Venta de hoy».** «$1.352.000», con la variación en verde frente al mismo día de la semana pasada, los tickets y el promedio.
- **«Ventas por día».** Una línea por local (Retail, AABB · Fast Food y Restaurante) con su leyenda, más el mejor día y el promedio.
- **«Ventas por local».** Barras horizontales con el monto en texto.
- **«Ticket promedio».** Una línea con relleno degradado.

El pie del menú muestra el total de hoy y «3 de 3 cajas» en verde. Pasa a ámbar si un local tiene datos pendientes, con «sin enviar desde las 11:42».

<a name="kardex"></a>

## Kardex y reposición sugerida

**Explicación del saldo.** Tarjeta clara de unos 460 px.

- **Arriba.** El encabezado «Botella térmica 600 ml · Retail», el saldo gigante en color de acción (**47**) y la pregunta «¿Por qué hay 47 unidades?».
- **Movimientos.** Lista con separadores y cifras en ancho fijo, alineadas a la derecha: «Entrada de mercancía +60», «Ventas −11» y «Merma · se rompió −2».
- **Detalle.** Cada fila se expande con bodega, fecha y comprobante («Retail · 12 dic · Guía 004512»).
- **Diferencia.** Si el saldo no cuadra con la suma, aparece el aviso rojo «Diferencia de 3 unidades» con el botón «Ajuste por conteo».

**Reposición sugerida.**

- **Aviso ámbar.** Arriba a la derecha: «3 mínimos se quedan cortos · según lo que se vende en Retail esta semana».
- **Ficha del producto.** Con «Dónde se vende» y la etiqueta ámbar «Poca existencia», junto a la cantidad.
- **Recuadro «Mínimo en Retail».** Muestra «Actual 9» y «Sugerido 14» en color de acción, con la explicación «Vende 1,6 al día, 30 % más que el mes pasado. Tu mínimo se queda corto».
- **Edición.** Un campo con 14, «Guardar» y «Cancelar».

Guardar solo cambia el mínimo: no crea pedidos ni traslados. La sugerencia pasa por tres estados: pendiente (campo editable), aceptada (fila verde «Mínimo actualizado a 14») y descartada (se oculta y queda en el historial).

<a name="puesta-en-marcha"></a>

## Asistente de puesta en marcha

Una columna centrada de unos 460 px sobre fondo claro. Cada paso es una fila de unos 48 px, con un círculo a la izquierda y la pregunta en negrita:

1. ¿Qué local es?
2. ¿Qué terminal Getnet usa?
3. ¿Qué impresoras tiene?
4. ¿Está activo DTE Monitor?
5. ¿Hay folios disponibles?
6. ¿Quién trabaja en esta caja?

| Estado del paso | Diseño |
|---|---|
| Hecho | Círculo relleno con visto en color de acción y fila blanca con borde. Debajo, la prueba que lo dio por listo («Impresión de prueba enviada 10:42»). |
| Actual | Fila un poco sangrada, borde del color de acción y círculo vacío. |
| Pendiente | Fila más pequeña y atenuada, con texto gris. |
| Con problema | Círculo ámbar y un mensaje rojo breve («Impresora sin respuesta»). |

Abajo, el botón «Terminar y abrir caja», de ancho completo y 50 px de alto. Queda deshabilitado mientras falte un paso. Con los seis pasos hechos pasa a color pleno y aparece debajo, en verde, «Caja lista para vender».

<a name="movil"></a>

## Vistas móviles

**Patrón general a 390 × 844 px.**

- **Encabezado.** Fijo, de unos 64 px. Lleva el botón de menú, el título, el local y la caja con su punto de conexión, la sincronización (con un contador ámbar si hay envíos pendientes) y el avatar.
- **Contenido.** Una sola columna con márgenes de 16 px y tarjetas de ancho completo.
- **Barra inferior.** Fija, de unos 96 px: el total a la izquierda (28 px, peso 700) y la acción principal a la derecha (50 px de alto). Las acciones secundarias van dentro del contenido, nunca en la barra.
- **Hojas y diálogos.** Las hojas inferiores tienen asa y esquinas de 20 px. Los diálogos centrales ocupan el 90 % del ancho.
- **Teclado.** Con el teclado abierto, el campo activo y el botón de confirmar quedan sobre el teclado. Ninguna acción principal queda fuera de vista.

| Vista | Diseño |
|---|---|
| Catálogo | Lector con «+» y botón de cliente, búsqueda, chips con desplazamiento horizontal y tarjetas de producto de ancho completo con iniciales, nombre, precio y existencia. |
| Carro | Tarjeta «Cuenta» con líneas (iniciales, nombre, precio unitario, cantidad, papelera), subtotal y total, con «Cobrar» fijo abajo. |
| Pago | Hoja con total, Efectivo, Débito o Crédito, efectivo recibido, montos rápidos, vuelto en verde, opción de boleta y «Confirmar venta» en verde. |
| Resultado | Hoja con visto verde «Venta registrada», boleta, pago e impresión por separado, «Otra copia» y «Siguiente venta». |
| Despacho | Buscador, chips «Lo que sueles mandar», líneas con código, «hay N» y cantidad editable, y el pie fijo «2 productos · 36 piezas · Despachar». |
| Pendientes | Hoja «Estado de esta caja» con la hora del último envío confirmado y la lista de ventas pendientes. No muestra otras cajas. |
| Autorización | Diálogo con la etiqueta ámbar «Requiere autorización de Supervisor», la acción y el monto, el usuario, la contraseña y «Autorizar» en oscuro. |
| Conexión | La misma hoja: al volver internet, el contador baja con cada acuse y la caja pasa a verde con «Todo sincronizado». |
| Recepción | Líneas con lo despachado, el campo de lo contado y «cuadra» en verde o «faltan 2» en rojo. Un recuadro rojo tenue explica la incidencia, con «Declarar recepción». |
| Descuento | En el teléfono del autorizador, la tarjeta ámbar «Esperando tu autorización» con porcentaje, local, caja, quién lo pide, la cuenta regresiva y «Rechazar» / «Autorizar». |
| Resumen con descuento | Subtotal, la línea verde «Descuento 10 % · autorizado», IVA y total grande, con «Cobrar», «Descuento» y «Ventas del turno». |
| Retiro | Diálogo «Efectivo del turno» con «Retiro» / «Ingreso», importe, motivo con fichas, autorización con usuario y contraseña del Supervisor y del cajero, «Registrar» y «Listo». No muestra saldo. |
| Cierre ciego | Diálogo «Cerrar turno» con un único campo, «Efectivo contado», y «Confirmar declaración» en oscuro. Sin esperado, acumulados ni diferencias. |
| Tablero | Indicadores apilados por prioridad (venta de hoy, ventas por local, por reponer), sin desplazamiento horizontal y con un color por local. |

**App en la máquina Getnet.** Es la misma caja en formato vertical, con pantalla de unos 360 × 700 px: barra de estado de Android, encabezado con el local, la máquina y la cuenta («Getnet 2 · Pedido 48»), la píldora de conexión y el avatar.

| Vista | Diseño |
|---|---|
| Catálogo | Lector con «+», chips de grupos y productos en dos columnas con el mismo color por categoría que la caja. El producto elegido lleva borde de color de acción y su cantidad. Barra inferior con la cuenta, el total y «Ver cuenta». |
| Cuenta | Líneas con cantidad, nombre, detalle y monto; subtotal, IVA incluido y total grande. Nota: el monto pasa solo a la app de pago. «Cobrar $…» a lo ancho y «Seguir agregando». |
| Cobro | Total grande, indicador giratorio y «Esperando el pago». Pasos: intento registrado, monto enviado y esperando respuesta. Aviso ámbar: si la app se cierra, tamboPOS busca el pago antes de permitir otro. Sin botón para cobrar de nuevo. |
| Pago aprobado | Visto verde, total, tarjeta enmascarada y N° de aprobación. Estado de la boleta («imprimiendo aquí» o «impresa en esta máquina») y del pedido o la cuenta. La boleta sale por la impresora de la máquina. «Nueva venta» y «Reimprimir boleta». |
| Identificación | El garzón escribe su ID en cuatro casillas con teclado numérico. «Ingresar» se activa al completar el ID. |
| Mis mesas | Lista de las mesas asignadas al garzón, sin plano: nombre, detalle y total, o «Abrir ›» si está libre. «Abrir mesa». |
| Enviar ronda | El catálogo con la cuenta de la mesa y «Enviar ronda». Al enviar, un aviso verde «Ronda 1 enviada · comandas a cocina y barra». |
| Mesas | Restaurante: mesas en tres columnas, blancas si están libres, en color de selección si están ocupadas y en ámbar si piden la cuenta, con su total. «Abrir mesa». |

La maqueta dibuja la carcasa roja, sin logotipos de terceros. En el terminal Getnet, priorizar la cuenta, el local, el importe y la respuesta. En la tablet de cocina, dar el espacio principal a las partidas y a la acción de la estación. Probar cada vista en el equipo real, incluido el teclado virtual.
