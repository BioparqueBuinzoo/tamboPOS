-- Perfil de solo lectura para MySQL del motor (IFC), previo al piloto.
-- Sustituir las dos fechas del bloque 3 por un intervalo conocido en hora de Chile.
-- No devuelve RUT, nombres de personas, códigos de descuento ni datos de conexión.
-- Sin filas en una consulta no significa que la operación esté deshabilitada.

-- 1. Configuración asociada por sucursal. Incluye reglas aún sin asignar.
-- Un NULL en el límite general indica uso sin tope en esa regla.
-- Las autorizaciones individuales pueden reemplazar los valores generales.
-- El prefijo 900 usa asignaciones explícitas en cada descuento manual.
SELECT dc.id AS regla_id, dc.prefijo,
       CASE WHEN dc.prefijo = '900' THEN 'manual' ELSE dc.tipo END AS origen,
       dc.activo AS regla_activa, dc.porcentaje AS porcentaje_general,
       dc.usos_maximos AS usos_generales, cs.sucursal_id,
       s.activo AS sucursal_activa, cs.aplica
FROM descuentos_configuracion dc
LEFT JOIN descuento_configuracion_sucursal cs
  ON cs.descuento_configuracion_id = dc.id
LEFT JOIN sucursales s ON s.id = cs.sucursal_id
ORDER BY dc.prefijo, cs.sucursal_id;

-- 2. Canales y productos que realmente usa cada regla TICKD.
SELECT dc.prefijo, dc.activo AS regla_activa, f.campo_evento AS identificador,
       f.activo AS fuente_activa, a.activo AS aplicacion_activa, a.canal,
       a.producto_consumido_id, a.producto_generador_id
FROM descuentos_configuracion dc
JOIN fuentes_codigo_descuento f ON f.id = dc.fuente_codigo_id
LEFT JOIN descuento_aplicacion_tickd a ON a.descuento_configuracion_id = dc.id
WHERE dc.tipo = 'tickd' AND dc.prefijo <> '900'
ORDER BY dc.prefijo, a.canal, a.producto_consumido_id, a.producto_generador_id;

-- 3. Evidencia histórica por local y regla en [inicio, fin).
-- No unir descuentos_sucursal aquí. Multiplicaría cada venta por su cobertura.
-- Una coincidencia de valor cero requiere revisar el comprobante original.
SELECT e.sucursal_id, dc.prefijo, d.origen,
       COUNT(*) AS ejecuciones, COUNT(DISTINCT d.id) AS beneficios_distintos,
       SUM(e.descuento_aplicado) AS monto_descontado,
       SUM(CASE WHEN e.descuento_aplicado = 0 THEN 1 ELSE 0 END) AS revisar_monto_cero,
       SUM(CASE WHEN e.cajero IS NULL THEN 1 ELSE 0 END) AS sin_cajero
FROM descuentos_ejecutados_resto e
JOIN descuentos d ON d.id = e.descuento_id
JOIN descuentos_configuracion dc ON dc.id = d.descuento_configuracion_id
WHERE e.fecha >= '2026-12-01' AND e.fecha < '2026-12-19'
GROUP BY e.sucursal_id, dc.prefijo, d.origen
ORDER BY e.sucursal_id, dc.prefijo, d.origen;

-- 4. Asignaciones abiertas para planificar el corte.
-- Una asignación en IFC no prueba que el porcentaje de Axoft esté conciliado.
SELECT dc.prefijo, d.origen, ds.sucursal_id, ds.estado,
       COUNT(*) AS asignaciones,
       SUM(CASE WHEN ds.retiro_manual_solicitado_en IS NOT NULL
                 OR d.retiro_manual_solicitado_en IS NOT NULL THEN 1 ELSE 0 END)
         AS retiros_solicitados,
       MIN(d.vigente_desde) AS inicio_mas_antiguo,
       MAX(d.vigente_hasta) AS fin_mas_tardio
FROM descuentos_sucursal ds
JOIN descuentos d ON d.id = ds.descuento_id
JOIN descuentos_configuracion dc ON dc.id = d.descuento_configuracion_id
WHERE ds.estado IN ('pendiente','inyectado','error')
GROUP BY dc.prefijo, d.origen, ds.sucursal_id, ds.estado
ORDER BY dc.prefijo, ds.sucursal_id, ds.estado;

-- 5. Fecha del último padrón diario de Buk.
SELECT fecha, cantidad, sincronizado_en
FROM buk_colaboradores_sync
WHERE id = 1;

-- 6. Autorizaciones y excepciones por beneficio recurrente.
SELECT dc.prefijo, COUNT(*) AS autorizaciones_activas,
       SUM(CASE WHEN ra.porcentaje IS NOT NULL THEN 1 ELSE 0 END) AS porcentaje_propio,
       SUM(CASE WHEN ra.usos_maximos IS NOT NULL THEN 1 ELSE 0 END) AS cupo_propio
FROM descuento_rut_autorizado ra
JOIN descuentos_configuracion dc ON dc.id = ra.descuento_configuracion_id
WHERE dc.tipo = 'recurrente' AND ra.activo = 1
GROUP BY dc.prefijo
ORDER BY dc.prefijo;
