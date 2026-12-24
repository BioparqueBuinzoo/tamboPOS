import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import type { ComandasImpresas } from '../../../tema/tipos';

/**
 * Cocina que trabaja con papel: comandas impresas colgadas en el riel
 * y la impresora de la estación sacando la siguiente.
 */
@Component({
  selector: 'app-comandas-papel',
  template: `
    <div class="pared">
      <div class="riel"><span></span></div>
      <div class="colgadas">
        @for (c of datos().comandas; track c.numero) {
          <div class="colgada">
            <span class="pinza"></span>
            <ng-container *ngTemplateOutlet="papel; context: { $implicit: c }" />
          </div>
        }
      </div>

      @if (datos().imprimiendo; as c) {
        <div class="impresora">
          <div class="salida">
            <div class="saliendo"><ng-container *ngTemplateOutlet="papel; context: { $implicit: c }" /></div>
          </div>
          <div class="cuerpo-impresora">
            <span class="ranura"></span>
            <span class="luz"></span>
            <small>{{ datos().estacion }} · imprimiendo…</small>
          </div>
        </div>
      }
    </div>

    <ng-template #papel let-c>
      <div class="papel">
        <p class="centro"><b>{{ c.local }}</b></p>
        <p class="centro">Comanda N° {{ c.numero }}</p>
        <hr />
        <p class="fila grande"><b>{{ c.mesa }}</b>@if (c.ronda) { <b>{{ c.ronda }}</b> }</p>
        <p class="fila"><span>Garzón {{ c.garzon }}</span><span>{{ c.hora }}</span></p>
        <hr />
        @for (i of c.items; track $index) {
          <p class="item"><b>{{ i.cantidad }}</b><b>{{ i.nombre }}</b></p>
          @for (n of i.notas ?? []; track n) { <p class="nota">› {{ n }}</p> }
        }
        <hr />
        <p class="centro estacion">{{ c.estacion ?? datos().estacion }}</p>
      </div>
    </ng-template>
  `,
  styleUrl: './comandas-papel.css',
  imports: [NgTemplateOutlet],
})
export class ComandasPapel {
  readonly datos = input.required<ComandasImpresas>();
}
