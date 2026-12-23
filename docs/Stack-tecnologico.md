# Stack tecnológico de tamboPOS

**Decisión de arquitectura para el prototipo · v0.6 · 20 de diciembre de 2026**

[Resumen del POS](../README.md) · [Operación sin internet](Operacion-sin-internet.md) · [DTE Monitor](DTE-Monitor.md) · [Plan de entrega](Plan-de-entrega.md)

**Escenario A.** Cada caja fija registra ventas de forma autónoma en Windows, emite con su propia instalación de DTE Monitor y sincroniza con AWS al recuperar internet. No hay servidor de ventas en el local ni intercambio de estado entre cajas durante el corte. El límite operativo de contingencia es el saldo de folios utilizables para la boleta correspondiente.

## 1. Definiciones de Sistemas

| Decisión | Alcance acordado | Consecuencia para el diseño |
|---|---|---|
| 1 · Equipos | 68 cajas fijas en 34 locales. Windows, Intel Core i5 de 14.ª generación, 8 GB DDR5 e impresora térmica estándar. Pantallas de cocina Android. | Probar con el hardware y los controladores reales. Medir memoria con Windows, Monitor y caja abiertos a la vez. |
| 2 · Continuidad | Cajas independientes. Durante el corte solo se opera con boletas y el medio **Pago offline**. El cajero usa Transbank u otro terminal externo e ingresa el número de comprobante. | La venta se guarda localmente con el comprobante. La máquina de respaldo debe conseguir su propia aprobación. No hay plazo de bloqueo en horas. |
| 3 · Emisión | Una instalación de DTE Monitor por caja. Las boletas de las ventas originadas en la máquina Getnet se imprimen en esa misma máquina. | Distinguir generación tributaria, impresión y comprobante del pago. Probar la ruta móvil sin imprimir una segunda copia en el PC. |
| 4 · Desarrollo | Dos desarrolladores con libertad de lenguaje y experiencia en Android Studio. | Minimizar la cantidad de herramientas que deben operar. Mantener un solo backend modular y compartir contratos. |
| 5 · Infraestructura | AWS para los servicios centrales. Elegir entre RDS MySQL y RDS PostgreSQL según costo comparable. | A igualdad de precio inicial, recomendamos RDS MySQL por los conectores que ya mantiene Buinzoo. |
| 6 · Rendimiento | 10 transacciones por minuto por caja en hora punta. | El máximo teórico simultáneo de las 68 cajas es 680 ventas/min, unas 11,33 ventas/s. Medir también la reconexión y los canales móviles. |
| 7 · Portal | `tambopos.app` presenta tamboPOS e inicia la sesión. El acceso es directo con una opción y requiere selección con varias. | Compartir identidad y autorización. Separar los módulos por dirección, local y permisos. |

## 2. Tecnologías recomendadas

Estas elecciones son la base propuesta para desarrollar y probar. Los equipos, el proveedor de facturación, la nube y el modo de contingencia fueron definidos por Sistemas.

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| Portal | Angular y TypeScript con portada prerenderizada y selector tras autenticación | Servir la presentación pública desde S3 y CloudFront. Consultar los accesos desde la API sin almacenar respuestas privadas en cachés compartidas. |
| Identidad | Propuesta de OpenID Connect con código y PKCE | Verificar permisos de módulo y local en el servidor. Validar los retornos hacia cada aplicación y la salida en equipos compartidos. Proveedor pendiente. |
| POS Windows | Electron, Angular y TypeScript | Interfaz táctil y teclado. El proceso de escritorio controla los archivos, SQLite y los periféricos. La pantalla accede a operaciones explícitas de negocio. |
| Persistencia | SQLite por caja | Guardar ventas, medios de pago, disponibilidad local, encargos de emisión y cola de sincronización. Usar transacciones y claves estables. Una copia por equipo. |
| Facturación fija | DTE Monitor de Blueline | Conector local de TXT, correlación del resultado, recuperación de pendientes e impresión térmica. Los folios reales son responsabilidad del mecanismo que autorice Blueline. |
| Administración | Angular y TypeScript | Mantener menús, precios y productos. Configurar locales, cajas, usuarios, rutas de impresión y alertas de folios. Evaluar su incorporación a Boffice. |
| Backend | Node.js, TypeScript y Express | Aplicación modular para ventas, caja, inventario, pagos, pedidos, beneficios, conciliación y sincronización. HTTP con contratos OpenAPI. |
| Base central | Amazon RDS for MySQL | Base propia del POS, separada de IFC. Conservar las cinco vistas de integración y los destinos actuales. Adaptar el lector de la ETL y comprobar los 51 campos. |
| Getnet | Kotlin en Android Studio para App to App. C2C desde el backend. | APK en la máquina, impresión de la boleta en la propia Getnet y asociación al local. C2C conserva el origen de la venta en la caja fija. Homologar ambos canales. |
| Cocina | Segunda APK Kotlin en Android Studio | Pedidos por local y estación, estados En preparación y Preparado. Durante el corte, respaldo por comandas impresas y conciliación al volver. |
| Infraestructura AWS | ECS con Fargate para API y procesos, RDS, S3 con CloudFront para administración y CloudWatch para alertas y registros. | Propuesta inicial. Comparar costos de red y cómputo con lo ya desplegado en AWS antes de contratar capacidad. Los datos operativos de caja residen también en el equipo. |
| Calidad y distribución | GitHub, TypeScript compartido, Vitest, pruebas de interfaz con Playwright y ensayos físicos | Publicar por grupos de cajas con reversión. Verificar que una actualización conserve pendientes, referencias y saldo disponible. |

**Criterio de elección.** En BioparqueBuinzoo, revisión `9ca61a3044b1`, el validador de beneficios y Boffice ya usan Angular. Sus API y la de Buinpass usan Express y TypeScript. Existen conectores MySQL en caja, Boffice, el motor de descuentos y la ETL. El prototipo reutiliza esa experiencia. Antes del piloto se medirán memoria, arranque, impresión, recuperación de SQLite e instalación en Windows.

### Organización inicial

| Unidad propuesta | Qué contiene |
|---|---|
| `apps/pos-portal` | Sitio público, entrada común, selector de módulos y opción de cambio de cuenta. |
| `apps/pos-caja` | Interfaz de venta, proceso de escritorio, cola de trabajo, conector Blueline y periféricos. |
| `apps/pos-api` | Módulos de negocio, recepción, conciliación, C2C y proyección para ETL. |
| `apps/pos-admin` o módulo de Boffice | Administración, permisos, seguimiento de cierres y pendientes. |
| `apps/pos-getnet` y `apps/pos-cocina` | Proyectos Android separados y contratos de integración versionados. |
| `packages/pos-contratos` | Esquemas de mensajes, tipos, ejemplos y pruebas de compatibilidad. |

Son nombres propuestos para el repositorio privado. No hay que desplegar una API por cada módulo. Definir las versiones de herramientas al comprobar la compatibilidad con los controladores, el SDK y el entorno de compilación.

### Cómo conviven el navegador y las aplicaciones

| Acceso | Alcance de la prueba técnica |
|---|---|
| `admin.tambopos.app` | Habilitar las funciones administrativas otorgadas, incluyendo menús y precios. Comprobar que una cuenta sin permisos de Finanzas no vea el cierre esperado. |
| `aabb.tambopos.app`, `retail.tambopos.app` y `rest.tambopos.app` | Seleccionar la experiencia de mesón, tienda o salón. Validar la apertura de la caja Windows asignada sin perder las funciones locales de Electron, DTE Monitor y SQLite. |
| `kds.tambopos.app` | Mostrar los pedidos de cocina por local y estación. Compartir el estado con la APK Android sin duplicar comandas. |

El proveedor de identidad, la apertura desde el navegador y el inicio tras reiniciar sin red se validarán en el prototipo. Los turnos autorizados conservan su contingencia local. Ver [Portal y accesos](tamboPOS-Portal-y-accesos.md#sesion) para las reglas de selección y sesión.

## 3. Costos comparables en Amazon RDS

Para comparar motores se tomó **Virginia del Norte, us-east-1**, como referencia, no como región de producción decidida. Precios públicos consultados el 19 de diciembre de 2026. Ejemplo de laboratorio con `db.t4g.medium`, 730 horas bajo demanda y 20 GB gp3. La alternativa Multi-AZ considera una instancia en espera. Valores en USD antes de impuestos.

| Configuración | Cómputo / mes | Disco / mes | MySQL / mes | PostgreSQL / mes |
|---|---:|---:|---:|---:|
| Single-AZ | 730 × 0,065 = 47,45 | 20 × 0,115 = 2,30 | **49,75** | **49,75** |
| Multi-AZ con una réplica en espera | 730 × 0,129 = 94,17 | 20 × 0,23 = 4,60 | **98,77** | **98,77** |

Los dos motores empatan en este ejemplo. El costo total puede variar por tamaño, región, consumo sostenido de CPU, créditos adicionales, transferencia, copias extra, monitoreo y condiciones comerciales. Estas cifras cubren instancia y almacenamiento del RDS de referencia. Quedan fuera los demás servicios AWS y las licencias de proveedores. Antes de producir, comparar con el mismo volumen, disponibilidad, retención, consultas y tráfico. Una instancia de prueba no certifica la capacidad del parque.

**Fuentes.** [Tarifas oficiales de MySQL](https://aws.amazon.com/rds/mysql/pricing/), [tarifas oficiales de PostgreSQL](https://aws.amazon.com/rds/postgresql/pricing/), [comparación publicada por motor y región](https://cloud-credits.org/prices/rds/db-t4g-medium/us-east-1), [tarifas de almacenamiento gp3](https://cloudconsole.dev/es/tools/rds-cost-calculator) y [calculadora de AWS](https://calculator.aws/).

## 4. Pruebas para dimensionar el sistema

| Ensayo | Volumen de referencia | Resultado a verificar |
|---|---|---|
| Una caja | 10 ventas/min durante 60 min = 600 ventas, usando datos ficticios. | Medir latencia de venta, emisión e impresión, memoria y tiempo de recuperación. El promedio equivale a una venta cada seis segundos. |
| 68 cajas simultáneas | 680 ventas/min durante 15 min = 10.200 ventas. | Comparar conteos, montos, errores, esperas y latencia de las transacciones más lentas. Agregar cargas de Getnet móvil, cocina y ETL por separado. |
| Reconexión | Tras 30 min al máximo, hasta 20.400 ventas pendientes si todas las cajas tenían folios suficientes. | Reenviar por lotes escalonados, simular pérdida de respuestas y mantener la venta nueva. Para recuperar en 10 min, el objetivo de ensayo sería 34 ventas/s atrasadas más 11,33 ventas/s nuevas. |
| Último folio | Dos intentos sobre una caja con un folio utilizable. Segunda caja independiente con saldo propio. | La primera caja admite un solo intento habilitado. La otra conserva su autonomía. Reiniciar y reintentar la sincronización sin duplicados. |

Las duraciones anteriores son guiones de ensayo. La caja nunca deja de vender por un cronómetro. La tasa de ventas no equivale a solicitudes HTTP ni a consultas SQL. Las cifras agregadas incluyen solo cajas fijas y suponen que todas alcanzan la punta a la vez.

## 5. Evidencia para autorizar el piloto

- **Sistemas y Blueline.** Verificar emisión y firma locales sin internet, saldo consultable, separación de rangos por caja, reposición de folios y recuperación de un TXT con resultado incierto.
- **Contabilidad.** Ratificar el modelo declarado por cada emisor para la coexistencia del comprobante electrónico y la boleta. Conciliar monto, referencia, folio y documento informado.
- **Operaciones y Getnet.** Probar una venta móvil que imprima su boleta en ese mismo equipo. Confirmar quién genera el documento, cómo llega a la máquina, cómo se recupera y qué ocurre sin papel.
- **Soporte.** Registrar versión de Windows, conexión y controlador de cada modelo de térmica, alertas de folios y procedimiento de recambio sin reutilizar folios.
- **Infraestructura.** Seleccionar región AWS, recuperación y disponibilidad con ensayos de carga y costos reales de la cuenta. Validar respaldo y restauración antes del despliegue.
