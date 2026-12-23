import { Component, input } from '@angular/core';
import { cliente } from '../../tema/activo';

/** Marca de texto del producto. La portada no lleva logos: el de la empresa aparece tras iniciar sesión. */
@Component({
  selector: 'app-marca',
  template: `<span class="marca" [class.chica]="chica()">{{ nombre.base }}<b>{{ nombre.sufijo }}</b></span>`,
  styles: `
    .marca {
      font-family: var(--fuente-titulo);
      font-weight: var(--peso-titulo);
      font-size: 1.35rem;
      letter-spacing: -0.02em;
      line-height: 1;
      white-space: nowrap;
    }
    .marca b { color: var(--marca-sufijo, var(--acento)); font-weight: inherit; }
    .chica { font-size: 1rem; }
  `,
})
export class Marca {
  readonly chica = input(false);
  /** «tamboPOS» → «tambo» + «POS» (el sufijo en mayúsculas va en el color de acento). */
  protected readonly nombre = (() => {
    const m = cliente.producto.match(/^(.*?)([A-Z]+)$/);
    return m ? { base: m[1], sufijo: m[2] } : { base: cliente.producto, sufijo: '' };
  })();
}
