import { Component, computed, input } from '@angular/core';
import { cliente } from '../../../tema/activo';
import type { Linea, Maquina, MaquinaGetnet } from '../../../tema/tipos';
import { DineroPipe, iniciales } from '../formato';

/**
 * Máquinas Getnet con la app de tamboPOS (App to App).
 * Cada pantalla mide 360×700 y se dibuja a escala dentro del lienzo de 1040×660.
 * Con una sola máquina, a su lado se ve lo que pasa en el sistema.
 */
@Component({
  selector: 'app-getnet-demo',
  imports: [DineroPipe],
  templateUrl: './getnet-demo.html',
  styleUrl: './getnet-demo.css',
})
export class GetnetDemo {
  readonly datos = input.required<MaquinaGetnet>();
  protected readonly iniciales = iniciales;
  protected readonly unica = computed(() => this.datos().maquinas.length === 1);

  /** Cuenta o mesa que se lee en el encabezado (si la vista tiene una). */
  protected cuenta(v: Maquina['vista']) {
    return 'cuenta' in v ? v.cuenta : '';
  }

  protected rango(n: number) {
    return Array.from({ length: n }, (_, i) => i);
  }

  protected total(lineas: Linea[]) {
    return lineas.reduce((s, l) => s + l.cantidad * l.precio, 0);
  }

  protected iva(lineas: Linea[]) {
    const t = this.total(lineas);
    return Math.round(t - t / (1 + cliente.impuesto.tasa));
  }

  protected piezas(lineas: Linea[]) {
    return lineas.reduce((s, l) => s + l.cantidad, 0);
  }

  /** Cantidad de un producto en la cuenta (para la marca sobre su tarjeta). */
  protected enCuenta(lineas: Linea[], nombre: string) {
    return lineas.filter((l) => l.nombre === nombre).reduce((s, l) => s + l.cantidad, 0);
  }
}
