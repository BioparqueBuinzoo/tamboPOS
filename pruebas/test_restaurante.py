"""Ejemplos ejecutables TI-01 a TI-10 para discutir el diseño de Buinzoo.

Modelo secuencial en memoria. No llama a Getnet, a TastyIgniter ni al POS.
Los gramos, las láminas y los pesos de estos ejemplos son enteros. No se
simulan bloqueos distribuidos, autorizaciones, emisión fiscal ni periféricos.
"""
from collections import Counter
from dataclasses import dataclass, field
import unittest


class Conflicto(ValueError):
    """Una operación requiere revisión antes de continuar."""


def registrar(registro, clave, datos):
    """Distingue el reenvío de un cambio de contenido con una misma clave."""
    if clave not in registro:
        registro[clave] = datos
        return True
    if registro[clave] != datos:
        raise Conflicto("Misma clave con datos distintos")
    return False


@dataclass(frozen=True)
class Cotizacion:
    version: int
    neto: int

    def para_cobrar(self, version_actual):
        if version_actual != self.version:
            raise Conflicto("Volver a cotizar y mostrar el nuevo monto")
        return self.neto


def cotizar(version, lineas, elegibles):
    # Regla ficticia del 30 %. Los ejemplos evitan fracciones de peso.
    bruto = sum(importe for _, importe in lineas)
    base = sum(importe for sku, importe in lineas if sku in elegibles)
    descuento, resto = divmod(base * 30, 100)
    if resto:
        raise Conflicto("Falta definir el redondeo de la regla")
    return Cotizacion(version, bruto - descuento)


@dataclass
class Cobro:
    saldo: int
    pendiente: tuple = None
    aprobados: dict = field(default_factory=dict)
    cierres: int = 0

    def iniciar(self, intento, canal, terminal):
        if self.pendiente or not self.saldo or intento in self.aprobados:
            raise Conflicto("El saldo no admite otro cobro")
        self.pendiente = (intento, canal, terminal, self.saldo)

    def aprobar(self, intento, canal, terminal, monto, referencia):
        datos = (canal, terminal, monto, referencia)
        if intento in self.aprobados:
            return registrar(self.aprobados, intento, datos)
        if self.pendiente != (intento, canal, terminal, monto) or not referencia:
            raise Conflicto("Conciliar con el terminal")
        registrar(self.aprobados, intento, datos)
        self.saldo -= monto
        self.pendiente = None
        if self.saldo == 0:
            self.cierres += 1
        return True


def demanda(lineas):
    """Cada línea tiene porciones, receta base y extras con unidades por porción."""
    total = Counter()
    for porciones, receta, extras in lineas.values():
        for insumo, cantidad in receta.items():
            total[insumo] += porciones * cantidad
        for insumo, cantidad, _precio in extras:
            total[insumo] += porciones * cantidad
    return total


@dataclass
class Insumo:
    fisico: int
    reservas: dict = field(default_factory=dict)
    historial: list = field(default_factory=list)

    @property
    def disponible(self):
        return self.fisico - sum(q for q, estado in self.reservas.values()
                                 if estado == "reservado")

    def reservar(self, clave, cantidad):
        if clave in self.reservas:
            if self.reservas[clave][0] != cantidad:
                raise Conflicto("Cambió la cantidad reservada")
            return
        if not 0 < cantidad <= self.disponible:
            raise Conflicto("Stock insuficiente")
        self.reservas[clave] = (cantidad, "reservado")
        self.historial.append((clave, "reservado", cantidad))

    def resolver(self, clave, resultado):
        cantidad, estado = self.reservas[clave]
        if resultado == "incierto" or resultado == estado:
            return
        if estado != "reservado" or resultado not in {"consumido", "liberado"}:
            raise Conflicto("Estado incompatible")
        if resultado == "consumido":
            self.fisico -= cantidad
        self.reservas[clave] = (cantidad, resultado)
        self.historial.append((clave, resultado, cantidad))


def vendible(local, componentes, existencias, pausas, minuto):
    return all(pausas.get((local, sku), -1) <= minuto
               and existencias[(local, sku)] >= cantidad
               for sku, cantidad in componentes.items())


class Cocina:
    def __init__(self):
        self.rondas, self.tarjetas, self.copias, self.reimpresiones = {}, {}, {}, {}

    def enviar(self, ronda, lineas, rutas):
        # La misma orden no adopta rutas de una publicación posterior.
        if not registrar(self.rondas, ronda, tuple(lineas)):
            return
        for estacion, (impresora, cantidad) in rutas.items():
            self.tarjetas[ronda, estacion] = "confirmado"
            for copia in range(1, cantidad + 1):
                self.copias[ronda, estacion, copia] = impresora

    def reimprimir(self, solicitud, original):
        if original not in self.copias:
            raise Conflicto("Falta el original")
        registrar(self.reimpresiones, solicitud, original)

    def avanzar(self, ronda, estacion, nuevo):
        pasos = ("confirmado", "en preparación", "preparado")
        previo = self.tarjetas[ronda, estacion]
        diferencia = pasos.index(nuevo) - pasos.index(previo)
        if diferencia > 1:
            raise Conflicto("Falta el inicio de preparación")
        if diferencia == 1:
            self.tarjetas[ronda, estacion] = nuevo

    def lista(self, ronda):
        estados = [estado for (r, _), estado in self.tarjetas.items() if r == ronda]
        return bool(estados) and all(estado == "preparado" for estado in estados)


@dataclass
class Mesa:
    cuenta: str
    rondas: dict = field(default_factory=dict)
    revision_merma: dict = field(default_factory=dict)

    def confirmar(self, ronda, version, lineas):
        datos = (version, tuple(lineas))
        if ronda not in self.rondas and version != len(self.rondas):
            raise Conflicto("Revisar cambios de otro operador")
        return registrar(self.rondas, ronda, datos)

    def anular_preparado(self, ronda, linea, motivo):
        if not motivo or linea not in self.rondas[ronda][1]:
            raise Conflicto("Falta línea o motivo")
        return registrar(self.revision_merma, (ronda, linea), motivo)


class PracticasRestaurante(unittest.TestCase):
    def test_ti_01_sustitucion_por_igual_precio(self):
        antes = cotizar(1, [("plato", 8000), ("bebida", 2000)], {"plato"})
        despues = cotizar(2, [("otro", 8000), ("bebida", 2000)], {"plato"})
        self.assertEqual(antes.para_cobrar(1), 7600)
        with self.assertRaises(Conflicto):
            antes.para_cobrar(2)
        self.assertEqual(despues.para_cobrar(2), 10000)

    def test_ti_02_respuesta_tardia_y_repetida(self):
        cobro = Cobro(7600)
        cobro.iniciar("i1", "C2C", "terminal1")
        with self.assertRaises(Conflicto):
            cobro.iniciar("i2", "A2A", "terminal2")
        with self.assertRaises(Conflicto):
            cobro.aprobar("i1", "C2C", "terminal2", 7600, "ref")
        mensaje = ("i1", "C2C", "terminal1", 7600, "ref")
        self.assertTrue(cobro.aprobar(*mensaje))
        self.assertFalse(cobro.aprobar(*mensaje))
        with self.assertRaises(Conflicto):
            cobro.aprobar("i1", "C2C", "terminal1", 7601, "ref")
        self.assertEqual((cobro.saldo, len(cobro.aprobados), cobro.cierres), (0, 1, 1))

    def test_ti_03_ingredientes_compartidos_y_extra_gratuito(self):
        receta = {"carne_g": 125}
        gratis = [("queso_lamina", 2, 0)]
        pedido = {"hamburguesa": (2, receta, gratis)}
        self.assertEqual(demanda(pedido), {"carne_g": 250, "queso_lamina": 4})
        pedido["hamburguesa"] = (1, receta, gratis)
        self.assertEqual(demanda(pedido), {"carne_g": 125, "queso_lamina": 2})
        pedido["sandwich"] = (1, receta, [])
        faltante = demanda(pedido) - Counter(carne_g=200, queso_lamina=4)
        self.assertEqual(faltante, {"carne_g": 50})

    def test_ti_04_reservar_liberar_y_consumir(self):
        stock = Insumo(250)
        stock.reservar("r1", 250)
        stock.reservar("r1", 250)
        stock.resolver("r1", "incierto")
        self.assertEqual((stock.disponible, stock.fisico), (0, 250))
        with self.assertRaises(Conflicto):
            stock.reservar("r2", 1)
        stock.resolver("r1", "consumido")
        stock.resolver("r1", "consumido")
        self.assertEqual((stock.fisico, stock.disponible, len(stock.historial)), (0, 0, 2))
        rechazado = Insumo(250)
        rechazado.reservar("r3", 250)
        rechazado.resolver("r3", "liberado")
        self.assertEqual((rechazado.disponible, rechazado.fisico), (250, 250))

    def test_ti_05_pausa_local_sin_ajuste_de_bodega(self):
        stock = {(local, sku): 5 for local in "AB" for sku in ("papas", "bebida")}
        original = stock.copy()
        pausas = {("A", "papas"): 90}
        combo = {"papas": 1, "bebida": 1}
        self.assertFalse(vendible("A", {"papas": 1}, stock, pausas, 80))
        self.assertFalse(vendible("A", combo, stock, pausas, 80))
        self.assertTrue(vendible("B", combo, stock, pausas, 80))
        self.assertTrue(vendible("A", combo, stock, pausas, 90))
        agotado = {**stock, ("A", "papas"): 0}
        self.assertFalse(vendible("A", combo, agotado, pausas, 91))
        self.assertEqual(stock, original)

    def preparar_cocina(self):
        cocina = Cocina()
        cocina.enviar("r1", ["combo"], {"cocina": ("P1", 1), "armado": ("P2", 2)})
        return cocina

    def test_ti_06_ruta_original_y_copias(self):
        cocina = self.preparar_cocina()
        cocina.enviar("r1", ["combo"], {"cocina": ("P3", 1), "armado": ("P4", 2)})
        cocina.reimprimir("autorizada-1", ("r1", "armado", 2))
        self.assertEqual(len(cocina.tarjetas), 2)
        self.assertEqual(Counter(cocina.copias.values()), {"P1": 1, "P2": 2})
        self.assertEqual(len(cocina.reimpresiones), 1)
        with self.assertRaises(Conflicto):
            cocina.enviar("r1", ["otro combo"], {})

    def test_ti_07_esperar_todas_las_estaciones(self):
        cocina = self.preparar_cocina()
        with self.assertRaises(Conflicto):
            cocina.avanzar("r1", "armado", "preparado")
        cocina.avanzar("r1", "cocina", "en preparación")
        cocina.avanzar("r1", "cocina", "preparado")
        cocina.avanzar("r1", "cocina", "en preparación")
        self.assertFalse(cocina.lista("r1"))
        cocina.avanzar("r1", "armado", "en preparación")
        cocina.avanzar("r1", "armado", "preparado")
        cocina.avanzar("r1", "armado", "preparado")
        self.assertTrue(cocina.lista("r1"))

    def test_ti_08_mesa_y_rondas(self):
        ocupacion = {}
        registrar(ocupacion, ("Karibu", 12), "cuenta1")
        with self.assertRaises(Conflicto):
            registrar(ocupacion, ("Karibu", 12), "cuenta2")
        mesa = Mesa(ocupacion["Karibu", 12])
        mesa.confirmar("r1", 0, ["fondo1", "fondo2"])
        self.assertTrue(mesa.confirmar("r2", 1, ["postre1"]))
        self.assertFalse(mesa.confirmar("r2", 1, ["postre1"]))
        with self.assertRaises(Conflicto):
            mesa.confirmar("r3", 1, ["postre2"])
        self.assertEqual([lineas for _, lineas in mesa.rondas.values()],
                         [("fondo1", "fondo2"), ("postre1",)])

    def test_ti_09_anulacion_de_plato_preparado(self):
        mesa = Mesa("cuenta1")
        mesa.confirmar("r1", 0, ["fondo1", "fondo2"])
        with self.assertRaises(Conflicto):
            mesa.anular_preparado("r1", "fondo1", "")
        for _ in range(2):
            mesa.anular_preparado("r1", "fondo1", "devolución")
        self.assertEqual(mesa.rondas["r1"][1], ("fondo1", "fondo2"))
        self.assertEqual(mesa.revision_merma, {("r1", "fondo1"): "devolución"})

    def test_ti_10_ultima_unidad_en_cajas_aisladas(self):
        ventas = {}
        saldo_inicial = 1
        for _ in range(2):
            for caja, comprobante in (("A", "000123"), ("B", "000124")):
                registrar(ventas, (caja, "venta1"), (comprobante, 1))
        faltante = max(0, sum(q for _, q in ventas.values()) - saldo_inicial)
        self.assertEqual((len(ventas), faltante), (2, 1))
        with self.assertRaises(Conflicto):
            registrar(ventas, ("A", "venta1"), ("000123", 2))


if __name__ == "__main__":
    unittest.main()
