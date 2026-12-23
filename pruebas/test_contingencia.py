"""Modelo didáctico de contingencia con SQLite y datos ficticios.

Se simula capacidad disponible, sin tomar números de folio reales ni emitir DTE.
Los conteos de lotes verifican integridad. No miden el rendimiento de AWS.
"""
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path
import sqlite3
import tempfile
import unittest


def iniciar(ruta, disponibles):
    with closing(sqlite3.connect(ruta)) as db, db:
        db.executescript("""
            CREATE TABLE capacidad (saldo INTEGER NOT NULL CHECK (saldo >= 0));
            CREATE TABLE intentos (
                operacion TEXT PRIMARY KEY, estado TEXT NOT NULL, importe INTEGER NOT NULL,
                terminal TEXT, comprobante TEXT, UNIQUE (terminal, comprobante)
            );
            CREATE TABLE cola (operacion TEXT PRIMARY KEY, importe INTEGER, comprobante TEXT);
        """)
        db.execute("INSERT INTO capacidad VALUES (?)", (disponibles,))


def reservar(ruta, operacion, importe=7000, documento="boleta", medio="offline"):
    if (documento, medio) != ("boleta", "offline") or importe <= 0:
        return False
    with closing(sqlite3.connect(ruta)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        if db.execute("SELECT 1 FROM intentos WHERE operacion=?", (operacion,)).fetchone():
            return False
        if not db.execute("UPDATE capacidad SET saldo=saldo-1 WHERE saldo>0").rowcount:
            return False
        db.execute("INSERT INTO intentos VALUES (?, 'abierto', ?, NULL, NULL)", (operacion, importe))
        return True


def resultado(ruta, operacion, estado, ref="", terminal="LAB-A", importe=7000):
    # La clave de comprobante se simplifica a terminal y número para un lote de prueba.
    with closing(sqlite3.connect(ruta)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        fila = db.execute("SELECT estado, importe, terminal, comprobante FROM intentos WHERE operacion=?",
                          (operacion,)).fetchone()
        if not fila or fila[1] != importe:
            raise ValueError("Intento inexistente o monto divergente")
        ref = ref.strip()
        if fila[0] == "aprobado":
            if estado == "aprobado" and fila[2:] == (terminal, ref):
                return
            raise ValueError("Cambio de un cobro ya registrado")
        if fila[0] == "rechazado":
            raise ValueError("Intento ya finalizado")
        if estado == "rechazado":
            db.execute("UPDATE capacidad SET saldo=saldo+1")
        elif estado == "aprobado":
            if not ref:
                raise ValueError("Falta comprobante")
            db.execute("INSERT INTO cola VALUES (?, ?, ?)", (operacion, importe, ref))
        elif estado != "incierto":
            raise ValueError("Estado desconocido")
        db.execute("UPDATE intentos SET estado=?, terminal=?, comprobante=? WHERE operacion=?",
                   (estado, terminal, ref or None, operacion))


class Contingencia(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.a = Path(temp.name) / "A.db"
        self.b = Path(temp.name) / "B.db"
        iniciar(self.a, 1)
        iniciar(self.b, 2)

    def leer(self, ruta, consulta="SELECT saldo FROM capacidad"):
        with closing(sqlite3.connect(ruta)) as db:
            return db.execute(consulta).fetchone()[0]

    def test_cajas_independientes_y_medios(self):
        self.assertFalse(reservar(self.a, "a", medio="efectivo"))
        self.assertFalse(reservar(self.a, "a", documento="factura"))
        self.assertTrue(reservar(self.a, "a"))
        self.assertEqual(self.leer(self.b), 2)

    def test_ceros_y_reinicio(self):
        self.assertTrue(reservar(self.a, "a"))
        with self.assertRaises(ValueError):
            resultado(self.a, "a", "aprobado", " ")
        self.assertEqual(self.leer(self.a, "SELECT COUNT(*) FROM cola"), 0)
        for _ in range(2):
            resultado(self.a, "a", "aprobado", "000123")
        self.assertEqual(self.leer(self.a, "SELECT comprobante FROM cola"), "000123")
        self.assertEqual(self.leer(self.a, "SELECT SUM(importe) FROM cola"), 7000)
        with self.assertRaises(ValueError):
            resultado(self.a, "a", "aprobado", "000123", importe=7010)

    def test_incierto_no_autoriza_cobrar_otra_vez(self):
        self.assertTrue(reservar(self.b, "b"))
        resultado(self.b, "b", "incierto")
        self.assertFalse(reservar(self.b, "b"))
        self.assertEqual(self.leer(self.b), 1)
        resultado(self.b, "b", "aprobado", "000772")
        self.assertEqual(self.leer(self.b), 1)

    def test_ultimo_cupo_simultaneo(self):
        with ThreadPoolExecutor(2) as hilos:
            aprobables = list(hilos.map(lambda op: reservar(self.a, op), ("a", "b")))
        self.assertEqual(sum(aprobables), 1)
        self.assertFalse(reservar(self.a, "c"))
        self.assertEqual(self.leer(self.a), 0)

    def test_rechazo_liberado_una_vez(self):
        self.assertTrue(reservar(self.a, "a"))
        resultado(self.a, "a", "rechazado")
        with self.assertRaises(ValueError):
            resultado(self.a, "a", "rechazado")
        self.assertEqual(self.leer(self.a), 1)

    def test_referencia_repetida(self):
        for op in ("b1", "b2"):
            self.assertTrue(reservar(self.b, op))
        resultado(self.b, "b1", "aprobado", "000007")
        with self.assertRaises(sqlite3.IntegrityError):
            resultado(self.b, "b2", "aprobado", "000007")
        self.assertEqual(self.leer(self.b, "SELECT COUNT(*) FROM cola"), 1)
        resultado(self.b, "b2", "aprobado", "000007", terminal="LAB-B")
        self.assertEqual(self.leer(self.b, "SELECT COUNT(*) FROM cola"), 2)

    def test_punta_y_reconexion_con_reenvio(self):
        # Receptor sintético. La segunda entrega tiene exactamente el mismo contenido.
        with closing(sqlite3.connect(":memory:")) as db:
            db.execute("CREATE TABLE ventas (caja INTEGER, op INTEGER, monto INTEGER, PRIMARY KEY(caja,op))")
            for minutos, esperado in ((15, 10200), (40, 27200)):
                db.execute("DELETE FROM ventas")
                filas = [(caja, op, 7000) for caja in range(68) for op in range(10 * minutos)]
                for _ in range(2):
                    db.executemany("INSERT INTO ventas VALUES (?,?,?) ON CONFLICT(caja,op) DO NOTHING", filas)
                self.assertEqual(db.execute("SELECT COUNT(*), SUM(monto) FROM ventas").fetchone(),
                                 (esperado, esperado * 7000))


if __name__ == "__main__":
    unittest.main()
