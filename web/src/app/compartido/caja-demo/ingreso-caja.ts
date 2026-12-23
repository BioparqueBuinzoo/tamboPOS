import { Component, input } from '@angular/core';
import type { Ingreso } from '../../../tema/tipos';
import { Marca } from '../marca';

/** Pantalla de inicio de sesión de la caja, dentro de la maqueta. Solo ilustra: no tiene campos reales. */
@Component({
  selector: 'app-ingreso-caja',
  imports: [Marca],
  templateUrl: './ingreso-caja.html',
  styleUrl: './ingreso-caja.css',
})
export class IngresoCaja {
  readonly datos = input.required<Ingreso>();
}
