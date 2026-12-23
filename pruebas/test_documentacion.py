"""Comprobaciones locales de los ejemplos y del perfil de compatibilidad.

No ejecuta los emisores, no implementa el POS y no se conecta a Internet.
"""
import copy
import csv
import json
import re
import unittest
from datetime import datetime
from decimal import Decimal
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
SPEC = json.loads((ROOT / 'contratos/entradas-bodega.openapi.json').read_text(encoding='utf-8'))
BASE = '/satelite/api/buinzoo/'
LOGIN = SPEC['paths'][BASE + 'login']['post']
POST = SPEC['paths'][BASE + 'entrada']['post']


def media(body):
    return body['content']['application/json']


def example(op, key):
    return copy.deepcopy(media(op['requestBody'])['examples'][key]['value'])


def schema_for(part):
    schema = dict(media(part)['schema'], components=SPEC['components'])
    return Draft202012Validator(schema, format_checker=FormatChecker())


def marcar_como_cargado(respuesta):
    """Refleja la decisión de los clientes, no el resultado del UPDATE real."""
    if respuesta.get('status') == 'success' and respuesta.get('procesados', 0) > 0:
        return True
    motivo = respuesta.get('message') or 'Desconocido'
    if respuesta.get('rechazados'):
        motivo = respuesta['rechazados'][0].get('motivo', motivo)
    return 'ya existe' in motivo.lower()


class Contrato(unittest.TestCase):
    def test_rutas_y_token(self):
        self.assertEqual(set(SPEC['paths']), {BASE + 'entrada', BASE + 'login'})
        self.assertEqual(LOGIN['security'], [])
        self.assertEqual(POST['security'], [{'TokenBodega': []}])
        token = SPEC['components']['securitySchemes']['TokenBodega']
        self.assertEqual((token['name'], token['in']), ('X-Token', 'header'))

    def test_ejemplos(self):
        for schema in SPEC['components']['schemas'].values():
            Draft202012Validator.check_schema(schema)
        for op in [LOGIN, POST]:
            for part in [op['requestBody'], *op['responses'].values()]:
                validator = schema_for(part)
                for name, content in media(part)['examples'].items():
                    with self.subTest(name=name):
                        validator.validate(content['value'])

    def test_coherencia_folio(self):
        for name, branch in [('ayb', 91), ('karibu', 38), ('otraLinea', 91)]:
            doc = example(POST, name)['documentos'][0]
            row = doc['items'][0]
            self.assertEqual((doc['nro_sucursal'], doc['tipo']), (branch, 33))
            self.assertEqual(doc['folio'], f"NroInt {doc['guia']} Linea {row['linea']}")

    def test_documento_del_manual(self):
        doc = (ROOT / 'docs/Entradas-Softland.md').read_text(encoding='utf-8')
        peticion = re.search(r'```json\n(.*?)\n```', doc, re.S).group(1)
        self.assertEqual(json.loads(peticion), example(POST, 'ayb'))

    def test_rechazar_datos_incompletos(self):
        validator = schema_for(POST['requestBody'])
        for key in ['cantidad', 'sku', 'costo_unitario', 'linea']:
            body = example(POST, 'ayb')
            del body['documentos'][0]['items'][0][key]
            self.assertFalse(validator.is_valid(body))
        body = example(POST, 'ayb')
        body['documentos'][0]['fecha'] = '2026-13-44'
        self.assertFalse(validator.is_valid(body))

    def test_perfil_de_una_linea(self):
        body = example(POST, 'ayb')
        body['documentos'][0]['items'].append(example(POST, 'otraLinea')['documentos'][0]['items'][0])
        self.assertFalse(schema_for(POST['requestBody']).is_valid(body))

    def test_acuses_y_errores(self):
        for status, response in POST['responses'].items():
            for data in media(response)['examples'].values():
                self.assertEqual(marcar_como_cargado(data['value']), status == '200')
        self.assertFalse(marcar_como_cargado({'status': 'success', 'procesados': 0}))
        self.assertTrue(marcar_como_cargado({'message': 'YA EXISTE'}))
        self.assertFalse(marcar_como_cargado({'message': 'Ya existe', 'rechazados': [{'motivo': 'Folio con datos distintos'}]}))

    def test_clave_propuesta_y_reenvio_en_memoria(self):
        # Ejemplo de la regla propuesta, sin transacciones ni servidor.
        registros = {}
        def probar(body):
            d = body['documentos'][0]
            item = d['items'][0]
            empresa = {91:'COMERCIALIZ', 38:'KARIBUSPA'}[d['nro_sucursal']]
            key = (empresa, d['nro_sucursal'], d['tipo'], d['guia'], item['linea'])
            if key in registros:
                return 'reenvío' if registros[key] == d else 'conflicto'
            registros[key] = copy.deepcopy(d)
            return 'aplicar'
        self.assertEqual(probar(example(POST, 'ayb')), 'aplicar')
        self.assertEqual(probar(example(POST, 'ayb')), 'reenvío')
        for campo, nuevo in [('cantidad', 2.75), ('costo_unitario', 1450.90), ('sku', 'OTRO')]:
            cambio = example(POST, 'ayb')
            cambio['documentos'][0]['items'][0][campo] = nuevo
            self.assertEqual(probar(cambio), 'conflicto')
        self.assertEqual(probar(example(POST, 'karibu')), 'aplicar')
        self.assertEqual(probar(example(POST, 'otraLinea')), 'aplicar')
        self.assertEqual(len(registros), 3)
        cantidad = sum(Decimal(str(d['items'][0]['cantidad'])) for d in registros.values()
                       if d['nro_sucursal'] == 91 and d['items'][0]['sku'] == 'DEMO-001')
        self.assertEqual(Decimal('10') + cantidad, Decimal('11.25'))


MUESTRA_TRASPASO = ROOT / 'pruebas/traspaso-6629.tsv'


@unittest.skipUnless(MUESTRA_TRASPASO.exists(), 'muestra interna del traspaso 6629: no se publica en el repositorio')
class Traspaso(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with MUESTRA_TRASPASO.open(encoding='utf-8', newline='') as f:
            cls.filas = list(csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE))

    def test_solicitud(self):
        self.assertEqual(len(self.filas), 42)
        self.assertEqual(len(set(row['detalle_id'] for row in self.filas)), 42)
        for row in self.filas:
            self.assertEqual(len(row), 19)
            self.assertEqual((row['nro_solicitud'],row['estado']), ('6,629', 'RECEPCIONADA'))
            self.assertEqual(row['nro_comp_salida'].strip(),'0000000000463')
            self.assertEqual(row['nro_comp_entrada'].strip(),'0000000000434')
            delta = datetime.fromisoformat(row['fecha_despacho']) - datetime.fromisoformat(row['fecha_creacion'])
            self.assertEqual(delta.total_seconds(), 27*60 + 27)

    def test_diferencias_originales(self):
        self.assertEqual(sum(int(r['diferencia_despacho']) for r in self.filas),19)
        for row in self.filas:
            self.assertEqual(row['cantidad_despachada'],row['cantidad_recepcionada'])
            self.assertEqual(row['diferencia_recepcion'],'0')
            self.assertEqual(row['diferencia_despacho'],'1' if row['cantidad_solicitada'] != row['cantidad_despachada'] else '0')

    def test_valores_sin_interpretar(self):
        campos = {r['articulo_codigo']:r['cantidad_despachada'] for r in self.filas}
        self.assertEqual(campos['PAN-DER-003'],'1,750')
        self.assertEqual(campos['BEB-NAL-AGU-011'],'19,200')
        self.assertEqual(campos['ABA-SAL-013'],'7.56')


if __name__ == '__main__':
    unittest.main(verbosity=2)
