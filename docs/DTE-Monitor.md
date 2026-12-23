# Facturación del POS con DTE Monitor

[Inicio](../README.md) · [Stack tecnológico](Stack-tecnologico.md) · [Pruebas de emisión](Criterios.md#pruebas-monitor) · [Salida a la ETL](ETL-ventas.md)

**Decisión de Sistemas · 19 de diciembre de 2026.** Usar DTE Monitor de Blueline para la facturación del POS. El punto de integración documentado es un archivo TXT. Cada caja fija Windows tendrá su propia instalación. Las boletas de Getnet se imprimen en la misma máquina. La firma sin internet, el saldo verificable, la generación del documento móvil y el mecanismo de confirmación requieren homologación.

| Requisito | Cambio en el diseño de Buinzoo |
|---|---|
| RT-DTE-01 · Emisión | El RFP v3, apartado 5.2 y anexo B, describe una invocación SOAP/WSDL por documento. Para las ventas del POS, Sistemas eligió la entrega de TXT a DTE Monitor. Mantener la referencia original para trazabilidad. Documentar el cambio en la siguiente revisión del RFP. |
| RT-DTE-02 · Contingencia | El RFP mencionaba firma diferida. En el escenario A se requiere emitir boletas locales mientras existan folios utilizables y regularizar el envío al reconectar. Validar la firma y reanudación con Blueline y Contabilidad. Un TXT en espera no acredita emisión. |
| RT-ERP-01 · Venta al ERP | Conciliar la venta con el documento y su folio antes de publicar los movimientos que dependen de él. Identificar las ventas aún sin documento y reprocesar el período de origen cuando se resuelvan. |

## Lo que especifica el manual

La referencia es el manual de uso de Blueline Technology SpA del 20 de junio de 2023. Describe un ambiente de pruebas en el que el envío al SII está deshabilitado. Sus folios de prueba solo sirven en ese entorno. Los datos de acceso del manual se mantienen fuera del repositorio.

| Punto de control | Ubicación descrita | Qué se puede comprobar |
|---|---|---|
| Inicio y configuración | `C:\Blueline\bin` | Aplicación en segundo plano, en la bandeja de Windows. Para cambiar copias, cedibles o impresoras térmica y carta, detener el monitor, usar `ConfigDTEMonitor`, guardar y reiniciar. Secciones 1.1 y 1.2. |
| Entrada | `C:\Blueline\xml` | Se deposita un **TXT**. DTE Monitor lo toma y genera el XML. La carpeta se llama `xml` aunque la entrada sea de texto. Sección 1.3. |
| Conversión | `C:\Blueline\xml\procesados\convertido` | Permite localizar el XML generado. Correlacionar con el intento de emisión y confirmar con el proveedor el alcance de esta señal. Sección 1.6. |
| Error | `C:\Blueline\xml\procesados\error` | El manual menciona fallas de esquema o firma. Conservar el diagnóstico y la referencia para decidir si corresponde corregir o conciliar. Sección 1.6. |
| Copia y verificación | `C:\Blueline\pdf` y consulta de documentos en el portal de Blueline | Recuperar el PDF generado y contrastar tipo, fecha, folio y estado en el portal. La guía documenta consulta humana. Acordar una interfaz de confirmación automática si está disponible. Secciones 1.5 y 2. |

La tabla de pruebas de la sección 1.4 enumera 33, 34, 39, 52, 56 y 61. Acordar con Contabilidad los tipos realmente usados por razón social y rubro. **El tipo 41 no aparece en esa tabla.** Si algún local emite boletas exentas, solicitar confirmación específica, formato y ejemplos antes de habilitarlo. La ausencia en el manual no resuelve la compatibilidad del producto.

## Diseño que se debe probar

```mermaid
flowchart TD
    C["Caja Windows con su propio Monitor"] --> V["Venta registrada y pago conciliado"]
    V --> Q["Trabajo de emisión con destino único"]
    Q --> W["Conector en Windows"]
    W -->|TXT completo| M["DTE Monitor"]
    M --> X{"Resultado local"}
    X -->|XML| D["Correlacionar con venta y verificar estado"]
    X -->|Error| E["Registrar motivo y resolver"]
    X -->|Sin resultado| I["Conciliar antes de reenviar"]
    I --> D
    M --> P["Impresión o PDF"]
    D --> F["Conciliación central y ETL"]
```

Para una venta de caja fija, se propone que el proceso local registre la venta y el trabajo de emisión en la misma transacción. Así se recuperan tras un reinicio. La nube recibe el estado y evita generar un segundo encargo para esa venta.

**Venta en Getnet.** La boleta se imprime en la máquina que tomó la venta. Este flujo se prueba aparte del diagrama de caja fija. La app debe vincular el documento con la cuenta, la razón social, el local y el pago. Definir con los proveedores si la emisión usa un canal soportado de Blueline con retorno al equipo o el mecanismo tributario habilitado en el terminal. El destino de impresión ya está decidido. Verificar que un fallo de papel no genere otro folio y que la aplicación no duplique el trabajo en el PC.

**Referencia antes del cobro.** Los manuales de Getnet identifican el ticket de la venta con el número de boleta. Si aún no hay folio al instruir el pago, acordar la referencia válida para C2C y App to App. En la [prueba de impresión móvil](Integracion-Getnet.md#boleta-en-la-máquina), verificar por separado la autorización del pago, el emisor y folio del DTE y la confirmación de la impresora.

**Venta de contingencia.** El medio Pago offline exige el número del comprobante de un terminal externo. Cada caja debe conocer el saldo neto de sus folios, proteger el último frente a concurrencia y detener ventas nuevas que lo requieran cuando no queden. No hay vencimiento por horas de uso offline. Consultar el [procedimiento, controles y respaldo del SII](Operacion-sin-internet.md). Verificar el modelo de emisión declarado por empresa antes de habilitar pagos electrónicos. Evitar que una misma operación se informe dos veces.

### Controles del conector

1. **Identificar el documento.** Registrar empresa, local, caja o terminal de origen, venta, tipo y referencia interna estable por documento. Asociar las notas a la venta y al documento original. Guardar folio por emisor y tipo una vez confirmado. No asumir que un número de compra de Softland o una referencia del pago sea el folio.
2. **Publicar sin archivos parciales.** Conservar el contenido preparado y su versión. Escribir primero fuera de la carpeta vigilada, en el mismo volumen. Validar con Blueline el nombre, el formato, la codificación y la publicación mediante renombrado completo. Evitar que dos procesos escriban el mismo archivo.
3. **Recuperar un resultado incierto.** Registrar el intento antes de la entrega. Si el equipo se reinicia entre la publicación y su registro, comprobar las salidas, el historial y el portal por la referencia acordada. La ausencia del TXT no demuestra que haya fallado. Si no existe correlación inequívoca, detener reenvíos y pasar el caso a conciliación.
4. **Separar los estados.** El pago, la conversión, la impresión, el resultado del proveedor, el estado ante el SII y la publicación a la ETL conservan evidencias propias. Un PDF o un XML local por sí solo no confirma aceptación tributaria. El POS solo mostrará los estados respaldados por evidencia.
5. **Reimprimir sin reemitir.** Ante falta de papel, recuperar el documento existente. No volver a cobrar ni a rebajar stock. Las comandas de cocina y el comprobante del medio de pago usan circuitos de impresión independientes.
6. **Controlar el cierre.** Mostrar pendientes por caja, tiempo desde la entrega, último resultado y responsable. Al recuperar un folio tardío, volver a conciliar la fecha de la venta y sus cinco vistas. Evitar duplicar ventas, descuentos, pagos, movimientos e importes al ERP.

### Un solo canal por documento

Los proyectos `apps/commerce/ecommerce-dte` y `apps/commerce/shopify-webservice` del repositorio BioparqueBuinzoo usan SOAP con Blueline para otras ventas. Conservar ambos flujos e identificar el sistema de origen. El POS no intenta la emisión SOAP de respaldo después de entregar el TXT. Un cambio de emisor o equipo requiere resolver quién procesó el intento anterior. Los identificadores y reglas de duplicidad de esos servicios web no se presuponen válidos en DTE Monitor.

## Información que se solicitará a Blueline

| Prioridad y responsable | Evidencia que se necesita | Qué decisión permite tomar |
|---|---|---|
| M0 · Blueline y TI | Versión soportada, sistemas operativos, licencias por equipo, arranque tras reinicio, necesidad de sesión abierta y política de actualizaciones. | Verificar las 68 instalaciones previstas, una por caja, y detectar si el Monitor está detenido. |
| M0 · Blueline | Especificación TXT y ejemplos anonimizados de boleta, factura y nota de crédito con sus XML, errores y PDF. Precisar campos, separadores, codificación, decimales, descuentos, referencias y nombres. | Construcción del archivo y cruce automático con el resultado. |
| M0 · Blueline y Finanzas | Quién asigna los folios y cómo consultar el saldo por empresa, tipo y caja sin internet. Evitar rangos solapados. Probar agotamiento, reposición y referencia repetida. | Recuperación tras fallo y convivencia de los canales sin duplicación. |
| M0 · Operaciones, Blueline y Contabilidad | Ensayo sin internet, contingencia aceptada, disponibilidad de firma y folios, evidencia de regularización e impresión permitida en cada caso. | Alcance real de la autonomía. Separar la operación comercial del estado tributario. |
| M3 · Contabilidad y TI | Ambiente de homologación distinto de producción, tipos por emisor, datos de prueba y señal válida de resultado final. | Aprobar los casos DTE-01 a DTE-08 y la conciliación con ETL. |

**Criterio de salida.** Para una compra de $10.000 con un descuento de $3.000 y un pago aprobado de $7.000, poder seguir una venta, un cobro, una rebaja de inventario y el documento correspondiente por $7.000. Repetir con Monitor detenido, pérdida de red y falla de papel. Cualquier diferencia queda visible y tiene un responsable. Registrar las evidencias de prueba sin datos personales ni secretos.
