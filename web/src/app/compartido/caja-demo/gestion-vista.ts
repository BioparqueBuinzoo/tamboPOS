import { Component, computed, input } from '@angular/core';
import type { TarjetaTablero, VistaGestion } from '../../../tema/tipos';
import { DineroPipe } from '../formato';

/**
 * Cuerpo de las pantallas de gestión (bodega, administración y Finanzas) dentro de la maqueta.
 * El menú lateral, el encabezado y los diálogos los dibuja CajaDemo.
 */
@Component({
  selector: 'app-gestion-vista',
  imports: [DineroPipe],
  templateUrl: './gestion-vista.html',
  styleUrls: ['./gestion-vista.css', './tablero.css', './solicitud.css'],
})
export class GestionVista {
  readonly vista = input.required<VistaGestion>();

  /** Finanzas: efectivo esperado y diferencia con lo contado. */
  protected readonly cuadre = computed(() => {
    const v = this.vista();
    if (v.tipo !== 'finanzas') return null;
    const salidas = v.salidas.reduce((s, x) => s + x.monto, 0);
    const esperado = v.fondo + v.ventasEfectivo.monto - salidas;
    return { esperado, diferencia: v.contado - esperado };
  });

  /** Estados de una solicitud de traspaso, en orden. */
  protected readonly estadosTraspaso = ['ABIERTA', 'ENVIADA', 'EN PROCESO', 'DESPACHADA', 'RECEPCIONADA'] as const;

  protected abs(n: number) {
    return Math.abs(n);
  }

  /** Barras: ancho de cada una frente a la mayor. */
  protected ancho(filas: { valor: number }[], valor: number) {
    const max = Math.max(...filas.map((f) => f.valor), 1);
    return (valor / max) * 100;
  }

  /** Serie: puntos de una línea con área en un recuadro de 240×64. */
  protected serie(valores: number[]) {
    const max = Math.max(...valores, 1);
    const paso = 240 / Math.max(valores.length - 1, 1);
    const puntos = valores.map((v, i) => `${(i * paso).toFixed(1)},${(62 - (v / max) * 56).toFixed(1)}`);
    return { linea: `M${puntos.join(' L')}`, area: `M0,64 L${puntos.join(' L')} L240,64 Z` };
  }

  protected total(partes: { valor: number }[]) {
    return partes.reduce((s, p) => s + p.valor, 0);
  }

  protected grafico(t: TarjetaTablero) {
    return t.grafico;
  }
}
