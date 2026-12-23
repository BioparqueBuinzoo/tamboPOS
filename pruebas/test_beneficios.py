"""Ensayos de los documentos. Sin acceso al POS, a IFC ni al motor."""
import json
import sqlite3
import unittest
from pathlib import Path
from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
SPEC = json.loads((ROOT / 'contratos/beneficios.openapi.json').read_text(encoding='utf-8'))
SQL = (ROOT / 'pruebas/diagnostico-beneficios.sql').read_text(encoding='utf-8')


def resolve(path):
    current = SPEC
    for part in path.removeprefix('#/').split('/'):
        current = current[part]
    return current


class EjemplosBeneficios(unittest.TestCase):
    def test_referencias(self):
        def walk(data):
            if isinstance(data, dict):
                if '$ref' in data:
                    self.assertTrue(resolve(data['$ref']))
                for v in data.values():
                    walk(v)
            elif isinstance(data, list):
                for v in data:
                    walk(v)
        walk(SPEC)
        self.assertEqual(len(SPEC['paths']), 8)

    def test_contratos_y_ejemplos(self):
        for schema in SPEC['components']['schemas'].values():
            Draft202012Validator.check_schema(schema)
        for path, value in SPEC['paths'].items():
            for method, op in value.items():
                with self.subTest(operacion=op['operationId']):
                    params = [resolve(p['$ref'])['name'] for p in op['parameters']]
                    self.assertEqual('reserva_id' in params, '{reserva_id}' in path)
                    self.assertEqual('Idempotency-Key' in params, method != 'get' and op['operationId'] != 'consultar')
                    parts = list(op['responses'].values())
                    if 'requestBody' in op:
                        parts.append(op['requestBody'])
                    for item in parts:
                        rep = item['content']['application/json']
                        if 'example' in rep:
                            validator = Draft202012Validator(dict(rep['schema'],components=SPEC['components']),format_checker=FormatChecker())
                            validator.validate(rep['example'])

    def test_neto_y_referencias(self):
        aux = {}
        for v in SPEC['paths'].values():
            op = next(iter(v.values()))
            if 'requestBody' in op:
                aux[op['operationId']] = op['requestBody']['content']['application/json']['example']
        c = aux['confirmar']
        self.assertEqual(c['bruto_clp'] - c['descuento_clp'], c['neto_clp'])
        self.assertEqual(c['neto_clp'], aux['iniciarPago']['neto_clp'])
        self.assertEqual(c['intento_id'], aux['iniciarPago']['intento_id'])
        self.assertEqual(c['cuenta_id'], aux['reservar']['cuenta_id'])
        self.assertEqual(c['venta_id'], aux['vincularDocumento']['venta_id'])
        self.assertEqual(c['venta_id'], aux['revertir']['venta_id'])

    def test_consultas_en_base_ficticia(self):
        # Esquema reducido para verificar campos y cardinalidad, sin conexión a MySQL.
        db = sqlite3.connect(':memory:')
        self.addCleanup(db.close)
        db.executescript("""
          CREATE TABLE descuentos_configuracion(id, prefijo, tipo, activo, porcentaje, usos_maximos, fuente_codigo_id);
          CREATE TABLE sucursales(id, activo);
          CREATE TABLE descuento_configuracion_sucursal(descuento_configuracion_id, sucursal_id, aplica);
          CREATE TABLE fuentes_codigo_descuento(id, campo_evento, activo);
          CREATE TABLE descuento_aplicacion_tickd(descuento_configuracion_id, activo, canal, producto_consumido_id, producto_generador_id);
          CREATE TABLE descuentos(id, descuento_configuracion_id, origen, retiro_manual_solicitado_en, vigente_desde, vigente_hasta);
          CREATE TABLE descuentos_sucursal(descuento_id, sucursal_id, estado, retiro_manual_solicitado_en);
          CREATE TABLE descuentos_ejecutados_resto(descuento_id, sucursal_id, descuento_aplicado, cajero, fecha);
          CREATE TABLE buk_colaboradores_sync(id, fecha, cantidad, sincronizado_en);
          CREATE TABLE descuento_rut_autorizado(descuento_configuracion_id, activo, porcentaje, usos_maximos);
          INSERT INTO descuentos_configuracion VALUES (4,'103','tickd',1,30,1,1),(7,'106','recurrente',1,30,NULL,1);
          INSERT INTO sucursales VALUES(10,1),(11,1);
          INSERT INTO descuento_configuracion_sucursal VALUES(4,10,1),(4,11,1);
          INSERT INTO fuentes_codigo_descuento VALUES(1,'rut',1);
          INSERT INTO descuento_aplicacion_tickd VALUES(4,1,'company-sales',125,NULL),(4,1,'company-sales',230,NULL);
          INSERT INTO descuentos VALUES(100,4,'tickd',NULL,'2026-12-05','2026-12-05');
          INSERT INTO descuentos_sucursal VALUES(100,10,'inyectado',NULL),(100,11,'pendiente',NULL);
          INSERT INTO descuentos_ejecutados_resto VALUES(100,10,3000,'C1','2026-12-05'),(100,10,3000,'C1','2026-12-19');
          INSERT INTO buk_colaboradores_sync VALUES(1,'2026-12-05',2,'2026-12-05');
          INSERT INTO descuento_rut_autorizado VALUES(7,1,NULL,NULL),(7,1,10,2);
        """)
        db.execute('PRAGMA query_only=ON')
        queries = '\n'.join(x for x in SQL.splitlines() if not x.strip().startswith('--')).split(';')
        out = [db.execute(stmt).fetchall() for stmt in queries if stmt.strip()]
        self.assertEqual([len(rows) for rows in out], [3,2,1,2,1,1])
        self.assertEqual(out[2][0][3:6], (1,1,3000))
        self.assertEqual(out[5][0], ('106',2,1,1))


if __name__ == '__main__':
    unittest.main(verbosity=2)
