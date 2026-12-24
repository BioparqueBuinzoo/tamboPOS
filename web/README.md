# tamboPOS · sitio web

Portada pública de **tambopos.app** e inicio de sesión. Angular 22 con todas las páginas prerenderizadas a HTML estático, listas para S3 y CloudFront, como indica el [stack tecnológico](../docs/Stack-tecnologico.md).

> **Inicio de sesión sin conectar.** Todavía no hay proveedor de identidad. El formulario pide correo y contraseña y, al presionar **Entrar**, siempre responde «Este usuario no existe en el sistema.». No envía nada y no guarda la contraseña. Los datos de las pantallas de la portada son ficticios.

## Empezar

Requisitos: Node 24 o superior.

```bash
cd web
npm ci            # instala dependencias
npm start         # desarrollo con recarga: http://localhost:4200
npm run build     # compila y prerenderiza en dist/web/browser
npm run preview   # sirve dist/web/browser en http://localhost:4300
```

## Páginas

| Ruta | Qué muestra |
|---|---|
| `/` | Portada de tamboPOS: recorrido «Un día de todo el negocio», inventario, dinero, tablero, funciones, rubros, preguntas y cierre. Sin logos. |
| `/ingresar` | Inicio de sesión en dos pasos: correo y contraseña. Responde que el usuario no existe. |

## Estructura

| Carpeta o archivo | Qué hay |
|---|---|
| `src/tema/` | **Todo lo que cambia por empresa.** `base.css` (tokens semánticos), `tipos.ts` (contrato), `activo.ts` (empresa activa) y una carpeta por empresa con `tema.css` y `cliente.ts`. Guía: [Tema y marca](../docs/Tema-y-marca.md). |
| `public/tema/<empresa>/` | Logo y letras de la empresa. |
| `src/app/portada/` | Portada y recorrido «Un día» (`dia/`). |
| `src/app/compartido/caja-demo/` | Maqueta de las pantallas, dibujada a 1040 × 660 y escalada: inicio de sesión (`ingreso-caja`), caja (encabezado en `encabezado.css`), plano del restaurante (`plano-salon`), cocina, comandas impresas (`comandas-papel`), gestión de bodega, administración y Finanzas (`gestion-vista`) teléfonos (`movil-demo`) y la app en la máquina Getnet (`getnet-demo`). |
| `src/app/compartido/fondo-ciudad.ts` | Fondo animado de bloques (los locales) en Canvas 2D. |
| `src/app/acceso/` | Inicio de sesión. |

## Cambiar de empresa

Ver [docs/Tema-y-marca.md](../docs/Tema-y-marca.md#cambiar). En resumen: copiar `src/tema/buinzoo/`, editar su paleta y su `cliente.ts`, y cambiar la línea de `src/tema/activo.ts` y el `@import` de `src/styles.css`.

## Cómo funciona el recorrido

La sección `#dia` mide varias pantallas de alto. Dentro, una escena fija (`position: sticky`) ocupa la pantalla y [dia.ts](src/app/portada/dia/dia.ts) calcula, a partir del desplazamiento, la escena y el paso de la maqueta que corresponden. Cada escena define su hora, su lugar, su texto y una lista de estados de la caja (`pasos`) en `cliente.ts`. El alto de cada escena depende de cuántos pasos tiene.

La caja vive dentro de una ventana fija y una cámara se acerca, en cada paso, a la zona que importa: buscador, cuenta, cobro, diálogo o panel lateral. Las zonas están en `ZONAS` y la elección en `zona()` de `dia.ts`.
