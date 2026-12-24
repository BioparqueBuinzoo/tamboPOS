import { Component, input } from '@angular/core';
import type { Linea, Movil } from '../../../tema/tipos';
import { DineroPipe, iniciales } from '../formato';

/** Teléfonos lado a lado (390×844 cada uno, dibujados a escala dentro del lienzo de 1040×660). */
@Component({
  selector: 'app-movil-demo',
  imports: [DineroPipe],
  templateUrl: './movil-demo.html',
  styleUrl: './movil-demo.css',
})
export class MovilDemo {
  readonly datos = input.required<Movil>();
  protected readonly iniciales = iniciales;

  protected total(lineas: Linea[]) {
    return lineas.reduce((s, l) => s + l.cantidad * l.precio, 0);
  }

  protected ancho(filas: { valor: number }[], valor: number) {
    return (valor / Math.max(...filas.map((f) => f.valor), 1)) * 100;
  }
}
