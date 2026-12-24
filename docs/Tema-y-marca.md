# Tema y marca de tamboPOS

**Cómo se ve tamboPOS y cómo adaptarlo a otra empresa** · actualizado el 21 de diciembre de 2026 · Uso interno de Desarrollo

[Resumen del POS](../README.md) · [UX/UI](UX-UI.md) · [Diseño de pantallas](Diseno-de-pantallas.md) · [Portal y accesos](tamboPOS-Portal-y-accesos.md) · [Sitio web](../web/README.md)

tamboPOS separa tres cosas que no deben mezclarse:

| Capa | Qué define | Dónde vive | Cambia por empresa |
|---|---|---|---|
| **Composición** | Distribución, jerarquía, recorrido al desplazar y ubicación de **Iniciar sesión**. Diseño propio de tamboPOS. | Componentes de `web/src/app/` | No |
| **Tokens semánticos** | Nombres por función: `--fondo-oscuro`, `--acento`, `--app-primario`… | [web/src/tema/base.css](../web/src/tema/base.css) | No (solo se agregan) |
| **Tema de empresa** | Paleta, letras, logo, nombre, moneda, textos y datos de ejemplo. | [web/src/tema/buinzoo/](../web/src/tema/buinzoo/) | **Sí** |

Los componentes **solo** usan tokens semánticos. Ningún componente debe llevar un color hexadecimal, un nombre de local, un precio o el nombre de la empresa.

<a name="reglas"></a>

## Reglas que se mantienen con cualquier empresa

1. **Composición de la portada.** La portada sigue la composición propia de tamboPOS: cabecera fija y translúcida, titular grande centrado, la caja como protagonista, el recorrido «Un día» que avanza con el desplazamiento, secciones claras de inventario, dinero y tablero, un bloque oscuro de funciones, pestañas por rubro, preguntas frecuentes y un cierre con **Iniciar sesión**.
2. **Portada sin logos.** La portada pública y el inicio de sesión muestran solo la marca de texto del producto y los colores de la empresa. El **logo de la empresa** queda reservado para las pantallas internas, después de iniciar sesión.
3. **Datos ficticios.** Las maquetas usan personas, locales, precios y números inventados.
4. **El cajero nunca ve el efectivo esperado.** Ninguna pantalla de caja muestra cuánto efectivo debería haber. El cierre es ciego; lo esperado y la diferencia solo los ve Finanzas.
5. **Iniciar sesión siempre a mano.** El botón queda visible al inicio, durante el recorrido y al final, en escritorio y en celular.
6. **Movimiento con propósito** (mismas reglas que buinzoo-web): botones `scale(0.97)` al presionar en 160 ms, curva `cubic-bezier(0.23, 1, 0.32, 1)`, *hover* solo con `@media (hover: hover)`, y todo se detiene con «reducir movimiento». El recorrido permite saltarse con **Saltar el recorrido**.
7. **Color con texto.** Un estado (en línea, sin conexión, diferencia) siempre se acompaña de texto o símbolo, nunca solo de color.

<a name="buinzoo"></a>

## Tema actual: Bioparque Buinzoo

**Origen.** El sistema visual sale del sitio nuevo de Buinzoo (repositorio `buinzoo-web`): `src/styles/global.css` y `docs/bioparque/diseno-bioparque.md`, basados en el manual de marca del 4 de octubre de 2026. Las láminas del manual están copiadas en [referencias/marca-buinzoo/](referencias/marca-buinzoo/).

### Paleta y asignación

| Token de marca | Hex | Origen | Función en tamboPOS (token semántico) |
|---|---|---|---|
| `--marca-bosque` | `#003c33` | Cabecera y pie de padrinos.buinzoo.cl | Fondo oscuro de la portada (`--fondo-oscuro`), lateral de las cajas (`--app-lateral`) |
| `--marca-selva` | `#19402b` | Primario del manual (Pantone 19-6350 TCX) | Botón principal dentro de la caja: **Cobrar**, **Entrar** (`--app-primario`) |
| `--marca-lima` | `#adc863` | Primario del manual (Pantone 14-0446 TCX) | Acento sobre oscuro: **Iniciar sesión**, reloj, avance (`--acento`) |
| `--marca-lima-tinta` | `#4a6a12` | Derivado (no está en el manual) | Acento legible sobre claro: enlaces y etiquetas (`--acento-sobre-claro`) |
| `--marca-claro` | `#f7f9ed` | Complementario | Secciones claras y pantallas de acceso (`--fondo-claro`) |
| `--marca-lima-claro` | `#dbe5b2` | Complementario | Selección en la caja, paneles destacados, categoría 3 |
| `--marca-tinta` | `#13261c` | Derivado | Texto (`--texto`) y texto sobre el acento |
| `--marca-musgo` | `#55665b` | Derivado | Texto secundario (`--texto-suave`) |
| `--marca-amarillo`, `durazno`, `azul`, `morado`, `coral` | `#f0c263`, `#f8dcb0`, `#478cc9`, `#6f5d9f`, `#dc6f5e` | Complementarios | Fichas de producto (`--categoria-1` a `--categoria-6`), aclarados con blanco |
| `--marca-naranjo` | `#e0833a` | Complementario | **No se usa.** En buinzoo.cl está reservado para «Comprar entradas». |

Contrastes heredados de buinzoo-web (WCAG AA): blanco sobre selva 11,6:1, enlaces lima-tinta sobre blanco 6,3:1. El lima lleva texto `tinta`, nunca blanco.

### Letras

| Uso | Letra | Archivo |
|---|---|---|
| Títulos, marca de texto, cifras grandes | **Grold Rounded Bold** (peso 700, sin negrita sintética) | `web/public/tema/buinzoo/grold-rounded-bold.otf`, proporcionado por Comunicaciones de Buinzoo. Es una fuente con licencia y no está en el repositorio: pedirla a Comunicaciones y copiarla en esa carpeta antes de compilar. Sin ella, los títulos usan la fuente de respaldo. |
| Texto, botones, pantallas de la caja | **Work Sans** 400 a 700 (licencia OFL) | Paquete `@fontsource/work-sans` |

Los titulares usan Grold Rounded con espaciado negativo: `--tracking-titulo: -0.025em`.

### Logo

`web/public/tema/buinzoo/logo.png` (437 × 102, el mismo de buinzoo-web), declarado en `logo` de `cliente.ts`. Está reservado para las pantallas internas. Hoy no se muestra en ninguna página, porque el inicio de sesión todavía no deja entrar.

<a name="movimiento"></a>

## Fondo animado y cámara

**Fondo de locales** ([fondo-ciudad.ts](../web/src/app/compartido/fondo-ciudad.ts)). Idea tomada de lacalle.cl y dibujada desde cero en Canvas 2D: una grilla de bloques en perspectiva, donde cada bloque es un local. Un bloque se enciende cuando «vende», sube un poco y a veces envía un punto a otro bloque, como la sincronización. Va detrás de la apertura y del cierre de la portada.

| Elemento | Token que usa |
|---|---|
| Bloques en reposo | `--superficie-oscura` mezclado con `--texto-suave-sobre-oscuro` |
| Venta (la mayoría) | `--acento` |
| Venta clara y líneas de envío | `--texto-suave-sobre-oscuro` |
| Aviso ocasional | `--categoria-1` |
| Sombra de los bloques | `--fondo-oscuro` oscurecido |

Lee los colores del tema al iniciar, así que cambia solo con otra empresa. Se pausa fuera de la pantalla y con la pestaña oculta. Con «reducir movimiento» dibuja un cuadro quieto.

**Cámara del recorrido** ([dia.ts](../web/src/app/portada/dia/dia.ts)). La caja vive dentro de una ventana fija. En cada paso la cámara se acerca a la zona que importa: el buscador, la cuenta, el botón de pago, el diálogo, la apertura de caja, el voucher, la devolución, el efectivo, el diálogo de bodega o el panel lateral. El inicio de sesión y el plano del restaurante se ven enteros. La zona se elige sola según el paso (`zona()`), y el desplazamiento entre zonas dura 950 ms. Antes de empezar el recorrido, la maqueta muestra `intro.pantalla`. Al abrir la página esa caja se ve entera difuminada. Con el primer desplazamiento la reemplaza el inicio de sesión, que se aclara antes de que aparezca la hora 8:00. `dia.ts` controla el difuminado con la variable `--filtro-difuso`, y `DIFUSO_INICIAL` fija cuánto parte. El ritmo del recorrido se ajusta con `ALTO_INTRO`, `ALTO_BASE_ESCENA` y `ALTO_POR_PASO`: son pantallas de desplazamiento, y mientras más altos, más lento avanza.

<a name="pantallas"></a>

## Pantallas de la maqueta

La maqueta ([caja-demo/](../web/src/app/compartido/caja-demo/)) dibuja cualquier `Pantalla` de [tipos.ts](../web/src/tema/tipos.ts). Todos los datos vienen de `cliente.ts`, y los colores, de los tokens.

| Pantalla | Qué muestra | Datos en `cliente.ts` |
|---|---|---|
| Inicio de sesión (`tipo: 'ingreso'`) | Pantalla de ingreso de la caja: local, correo, contraseña y botón Entrar. | `local`, `caja`, `correo`, `clave` (puntos escritos), `entrando` |
| Caja (`Fotograma`) | Catálogo, cuenta, total y diálogos: apertura de caja, pago, voucher del Pago offline, pago aceptado, venta registrada, envíos, cocina, devolución con autorización de Supervisor y nota de crédito, retiros de efectivo con autorización del Supervisor y del cajero, cierre de mesa con el voucher del garzón que emite la boleta y cierre ciego con confirmación. | `modo`, `lineas`, `modal`, `colaborador`… |
| Plano del restaurante (`tipo: 'plano'`) | Terraza con árboles, salón, barra y mesas numeradas. Las mesas servidas llevan un reloj que avanza en vivo y cambia de color a los 15 minutos. La mesa seleccionada muestra su ficha («Abrir mesa» si está libre). | `zonas`, `arboles`, `plantas`, `barra`, `mesas` (coordenadas en un área de 836 × 528) |
| Pantalla de cocina (`tipo: 'kds'`) | Pedidos de una estación en tres columnas. | `modal.pedidos` |
| Comandas impresas (`tipo: 'comandas'`) | Papeles colgados en el riel, uno por estación, y la impresora sacando la siguiente (por ejemplo la de Armado, que junta todo). | `comandas`, `imprimiendo` |
| Gestión (`tipo: 'gestion'`) | Menú lateral según el perfil, encabezado y una vista: productos, movimientos de bodega, kardex con mínimo sugerido, qué reponer, tablero por categorías, puesta en marcha de una caja o revisión de Finanzas. Encima puede llevar un diálogo de traspaso, conteo de traspaso o merma. Las vistas están en `gestion-vista` y el tablero en `tablero.css`. | `area`, `menu`, `activo`, `vista`, `dialogo` |
| En el celular (`tipo: 'movil'`) | Teléfonos de 390 × 844 lado a lado: autorización de nota de crédito y tablero. | `telefonos` |
| Máquina Getnet (`tipo: 'getnet'`) | La app de tamboPOS en la máquina, con pantalla de 360 × 700 dentro de una carcasa roja con impresora: identificación del garzón con su ID, mis mesas en lista, catálogo (con «Enviar ronda» y su aviso), cuenta, cobro en espera, pago aprobado con la boleta saliendo por arriba, o mesas del salón. Con una sola máquina se muestra al lado lo que pasa en el sistema. | `maquinas`, `flujo` |

Un rubro puede tener una sola `pantalla` o varias `vistas`. Con `vistas`, la portada muestra un selector: Retail elige entre la caja y Venta en POS Pago, AABB entre el pedido y Venta en POS Pago, Restaurante entre el salón y Venta en POS Pago, Cocina entre pantalla de cocina (en una TV) y comandas impresas, Bodega entre merma en local, kardex, qué reponer y transferencia, y Administración entre tablero, productos, puesta en marcha y celular.

`caja-demo.css` está cerca del límite de 24 kB por hoja de estilos. Los estilos nuevos van en hojas aparte (`encabezado.css`, `dialogos.css`, `gestion-vista.css`, `tablero.css`, `movil-demo.css`, `getnet-demo.css`, `solicitud.css`).

Un `Fotograma` puede traer `ciclo`: dos listas de estados, una para la píldora de conexión y otra para la de folios, que avanzan juntas cada 2,6 segundos y se repiten. Cada estado tiene `texto`, `tono` (`ok`, `aviso` o `error`) y `alerta`, que cambia el punto por un signo de exclamación que pulsa. La caja de portada lo usa (bajo el difuminado se ven los cambios de color) para mostrar la caja sin conexión, sin conexión hace 3 horas y de nuevo en línea, mientras los folios bajan y se reponen.

El encabezado de la caja y el del plano muestran a la persona con su botón «Ver perfil». Sus estilos están en `encabezado.css`.

Los pasos de una escena del recorrido pueden ser cualquier `Pantalla`: así la escena del restaurante pasa del plano a la cuenta de la mesa y vuelve al plano.

El voucher del Pago offline es un ejemplo inventado y sin marca: destaca el **N° de operación**, que es lo que el cajero anota, y una flecha animada lo une con el campo donde se escribe. La flecha se mide en la página, así que sigue al número aunque cambien los textos.

Toda venta registrada (`modal.tipo: 'resultado'`) muestra boleta, pedido, medio de pago, vuelto (solo con efectivo) y las impresiones hechas de cada documento, por ejemplo «Impresión de comandas 2/2».

Botones de la caja: en Retail y AABB el botón principal es **Pago** y abajo van Propina, Descuento y Cobrar con QR. En el restaurante van Dividir cuenta, Transferir mesa, Descuento y Pago, y el menú lateral es Salón, Mesas, Cierre de garzones y Cierre de cajas.

<a name="tokens"></a>

## Tokens semánticos

Definidos con valores neutros en [base.css](../web/src/tema/base.css). Un tema que olvide uno hereda el neutro en vez de romperse.

| Grupo | Tokens |
|---|---|
| Superficies oscuras | `--fondo-oscuro`, `--fondo-oscuro-profundo`, `--superficie-oscura`, `--borde-oscuro`, `--texto-sobre-oscuro`, `--texto-suave-sobre-oscuro` |
| Acento | `--acento`, `--acento-hover`, `--texto-sobre-acento`, `--acento-sobre-claro` |
| Superficies claras | `--fondo-claro`, `--fondo-blanco`, `--fondo-destacado-claro`, `--borde-claro`, `--texto`, `--texto-suave` |
| Pantallas de la caja | `--app-lateral`, `--app-primario`, `--texto-sobre-app-primario`, `--app-seleccion` |
| Estados | `--estado-ok`, `--estado-aviso`, `--estado-error` (cada uno con `-fondo`), `--estado-info` |
| Categorías | `--categoria-1` a `--categoria-6` |
| Letras | `--fuente-titulo`, `--fuente-texto`, `--peso-titulo`, `--tracking-titulo` |
| Forma y movimiento | `--radio-chico`, `--radio`, `--radio-panel`, `--radio-grande`, `--ease-out`, `--ancho-max` |

Las medidas de la caja siguen la [guía visual](UX-UI.md#visual): paneles de 16 px de radio, cobro de 12 px, total grande en peso 700 y botón de cobro de 50 px de alto en la maqueta.

<a name="cambiar"></a>

## Cómo adaptar tamboPOS a otra empresa

Ejemplo con una empresa ficticia, «Acme».

1. **Copiar la carpeta del tema.** `web/src/tema/buinzoo/` → `web/src/tema/acme/`.
2. **Paleta.** En `acme/tema.css`, reemplazar los `--marca-*` por los colores del manual de Acme. Revisar la sección «Asignación»: qué color cumple cada función. Mantener los contrastes de la [lista de revisión](#revision).
3. **Letras.** Cambiar el `@font-face` y `--fuente-titulo` / `--fuente-texto`. Poner los archivos en `web/public/tema/acme/`. Usar solo letras con licencia para web.
4. **Logo.** Copiar el logo a `web/public/tema/acme/logo.png` (o `.svg`) y ajustar `logo` en `acme/cliente.ts` con su ancho y alto reales.
5. **Identidad y textos.** En `acme/cliente.ts` cambiar `empresa`, `dominio`, `moneda`, `impuesto`, `colorNavegador`, los textos de la portada, las escenas del día, los rubros, las preguntas y los perfiles de acceso de prueba. El archivo está tipado con [tipos.ts](../web/src/tema/tipos.ts): el compilador avisa si falta algo.
6. **Activar.** Cambiar dos líneas:
   - [web/src/tema/activo.ts](../web/src/tema/activo.ts): `export { cliente } from './acme/cliente';`
   - [web/src/styles.css](../web/src/styles.css): `@import './tema/acme/tema.css';`
   - En [web/src/index.html](../web/src/index.html), la línea `preload` de la letra de títulos.
7. **Compilar y revisar.** `npm run build` y recorrer la [lista de revisión](#revision).

Si el producto también cambia de nombre, basta con `producto` en `cliente.ts`. La marca de texto pinta en el color de acento las mayúsculas finales («tambo**POS**»).

<a name="revision"></a>

## Lista de revisión de un tema nuevo

| Comprobar | Cómo |
|---|---|
| Texto sobre `--fondo-oscuro` y sobre `--app-primario` | Contraste de 4,5:1 o más |
| Texto `--texto-sobre-acento` sobre `--acento` | Contraste de 4,5:1 o más en **Iniciar sesión** |
| `--acento-sobre-claro` sobre `--fondo-claro` y blanco | Contraste de 4,5:1 o más en enlaces y etiquetas |
| La portada no muestra el logo de la empresa | Revisar cabecera, recorrido y pie |
| El fondo animado usa los colores nuevos | Mirar la apertura y el cierre de la portada |
| Ningún dato de la empresa anterior | Buscar su nombre y sus locales en `web/src` |
| Celular de 320 a 412 px sin desborde horizontal | Probar en 320, 360, 390 y 412 px (misma regla que buinzoo-web) |
| Reducir movimiento | Activarlo en el sistema y recorrer la portada |
