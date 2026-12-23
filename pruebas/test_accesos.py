"""Ejemplos de tamboPOS para ACC-01 a ACC-09.

Modelo local. La identidad ya se verificó y cada consulta devuelve los
permisos de esa persona. No inicia sesiones, abre enlaces ni llama a una API.
"""
import unittest
from typing import NamedTuple


class Destino(NamedTuple):
    modulo: str
    local: str
    estacion: str = ""


class Permiso(NamedTuple):
    destino: Destino
    accion: str
    vigente: bool = True


class Equipo(NamedTuple):
    local: str = ""
    modulo: str = ""
    estacion: str = ""


MODULOS = {"ADMIN", "KDS", "AABB", "RETAIL", "REST"}


def opciones(permisos, equipo=Equipo()):
    if permisos is None:
        raise ConnectionError("No pudimos consultar tus accesos")
    resultado = {}
    for p in permisos:
        d = p.destino
        if not p.vigente or not p.accion or d.modulo not in MODULOS or not d.local:
            continue
        if d.modulo == "KDS" and not d.estacion:
            continue
        if equipo.local and d.local != equipo.local:
            continue
        if equipo.modulo and d.modulo != equipo.modulo:
            continue
        if equipo.estacion and d.estacion != equipo.estacion:
            continue
        resultado.setdefault(d, set()).add(p.accion)
    return resultado


def iniciar(permisos, equipo=Equipo()):
    try:
        visibles = opciones(permisos, equipo)
    except ConnectionError:
        return "reintentar", []
    cantidad = len(visibles)
    modo = "sin_accesos" if not cantidad else "directo" if cantidad == 1 else "elegir"
    return modo, sorted(visibles)


def resolver(destino, permisos_actuales, equipo=Equipo()):
    """El servidor vuelve a consultar y verifica incluso los ingresos directos."""
    disponibles = opciones(permisos_actuales, equipo)
    if destino not in disponibles:
        raise PermissionError("Acceso no habilitado")
    return destino, frozenset(disponibles[destino])


class PruebasDeAcceso(unittest.TestCase):
    tienda = Destino("RETAIL", "Tienda Norte")
    otra = Destino("RETAIL", "Tienda Sur")
    admin = Destino("ADMIN", "Karibu")
    salon = Destino("REST", "Karibu")
    cocina = Destino("KDS", "Karibu", "Parrilla")
    frio = Destino("KDS", "Karibu", "Fríos")

    def test_acc_01_una_asignacion_vigente(self):
        permisos = [Permiso(self.tienda, "vender"), Permiso(self.otra, "vender", False)]
        self.assertEqual(iniciar(permisos), ("directo", [self.tienda]))
        self.assertEqual(resolver(self.tienda, permisos)[0], self.tienda)

    def test_acc_02_elegir_entre_dos_modulos(self):
        permisos = [Permiso(self.salon, "mesas"), Permiso(self.cocina, "preparar")]
        self.assertEqual(iniciar(permisos), ("elegir", [self.cocina, self.salon]))
        for destino in (self.salon, self.cocina):
            self.assertEqual(resolver(destino, permisos)[0], destino)

    def test_acc_03_sin_asignaciones(self):
        self.assertEqual(iniciar([]), ("sin_accesos", []))
        with self.assertRaises(PermissionError):
            resolver(self.admin, [])

    def test_acc_04_dos_locales_y_caja_fija(self):
        permisos = [Permiso(d, "vender") for d in (self.tienda, self.otra)]
        self.assertEqual(iniciar(permisos), ("elegir", [self.tienda, self.otra]))
        caja = Equipo("Tienda Sur", "RETAIL")
        self.assertEqual(iniciar(permisos, caja), ("directo", [self.otra]))
        with self.assertRaises(PermissionError):
            resolver(self.tienda, permisos, caja)

    def test_acc_05_mismo_destino_dos_permisos(self):
        permisos = [Permiso(self.admin, "menús"), Permiso(self.admin, "precios")]
        self.assertEqual(iniciar(permisos), ("directo", [self.admin]))
        self.assertEqual(resolver(self.admin, permisos)[1], {"menús", "precios"})

    def test_acc_06_enlace_directo_sin_autorizacion(self):
        permisos = [Permiso(self.cocina, "preparar")]
        for d in (self.admin, Destino("OTRO", "Karibu")):
            with self.assertRaises(PermissionError):
                resolver(d, permisos)

    def test_acc_07_revocacion_entre_seleccion_y_apertura(self):
        antes = [Permiso(self.salon, "mesas"), Permiso(self.cocina, "preparar")]
        self.assertEqual(iniciar(antes)[0], "elegir")
        ahora = [antes[0], Permiso(self.cocina, "preparar", False)]
        with self.assertRaises(PermissionError):
            resolver(self.cocina, ahora)
        self.assertEqual(iniciar(ahora), ("directo", [self.salon]))

    def test_acc_08_servicio_no_disponible(self):
        self.assertEqual(iniciar(None), ("reintentar", []))
        with self.assertRaises(ConnectionError):
            resolver(self.tienda, None)

    def test_acc_09_equipo_solo_parrilla(self):
        equipo = Equipo("Karibu", "KDS", "Parrilla")
        permisos = [Permiso(d, "preparar") for d in (self.cocina, self.frio)]
        self.assertEqual(iniciar(permisos, equipo), ("directo", [self.cocina]))
        with self.assertRaises(PermissionError):
            resolver(self.frio, permisos, equipo)


if __name__ == "__main__":
    unittest.main()
