import { afterNextRender, Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import type { Mesa, PlanoSalon } from '../../../tema/tipos';

/** Medidas del área del plano dentro de la maqueta (px del lienzo). */
export const ANCHO_PLANO = 836;
export const ALTO_PLANO = 528;

/** A los 15 minutos desde que se sirvió, el reloj de la mesa cambia de color. */
const AVISO_SEGUNDOS = 15 * 60;

const ETIQUETAS: Record<Mesa['estado'], string> = {
  libre: 'Libre',
  ocupada: 'Ocupada',
  servida: 'Servida',
  precuenta: 'Precuenta',
};

type Silla = { x: number; y: number; giro: number };

/** Medio ancho y medio alto de la cubierta de la mesa. */
function medidas(m: Mesa): { w: number; h: number } {
  if (m.forma === 'redonda') {
    const r = m.puestos === 2 ? 22 : 26;
    return { w: r, h: r };
  }
  if (m.forma === 'cuadrada') return { w: 28, h: 28 };
  return { w: m.puestos === 6 ? 62 : 44, h: 26 };
}

/** Sillas alrededor de la mesa, relativas a su centro. */
function sillas(m: Mesa): Silla[] {
  const { w, h } = medidas(m);
  const sep = 10;
  if (m.forma === 'larga') {
    const xs = m.puestos === 6 ? [-40, 0, 40] : m.puestos === 4 ? [-22, 22] : [0];
    return xs.flatMap((x) => [
      { x, y: -(h + sep), giro: 0 },
      { x, y: h + sep, giro: 0 },
    ]);
  }
  const angulos = m.puestos === 2 ? [270, 90] : m.puestos === 4 ? [0, 90, 180, 270] : [0, 60, 120, 180, 240, 300];
  return angulos.map((a) => {
    const rad = (a * Math.PI) / 180;
    return { x: Math.sin(rad) * (w + sep), y: -Math.cos(rad) * (h + sep), giro: a };
  });
}

/**
 * Plano del restaurante: terraza con árboles, salón, barra y mesas numeradas.
 * Las mesas servidas muestran cuánto tiempo pasó desde que se sirvieron; el reloj avanza en vivo.
 */
@Component({
  selector: 'app-plano-salon',
  templateUrl: './plano-salon.html',
  styleUrl: './plano-salon.css',
})
export class PlanoSalonComponent {
  readonly plano = input.required<PlanoSalon>();

  protected readonly ancho = ANCHO_PLANO;
  protected readonly alto = ALTO_PLANO;

  /** Segundos transcurridos desde que se abrió la página (hace avanzar los relojes). */
  private readonly tic = signal(0);

  protected readonly mesas = computed(() =>
    this.plano().mesas.map((m) => {
      const { w, h } = medidas(m);
      // alcance: distancia del centro al borde exterior de las sillas
      return { ...m, w, h, sillas: sillas(m), alcance: h + 20 };
    }),
  );

  protected readonly leyenda = computed(() => {
    const cuenta = { libre: 0, ocupada: 0, servida: 0, precuenta: 0 } as Record<Mesa['estado'], number>;
    for (const m of this.plano().mesas) cuenta[m.estado]++;
    return (Object.keys(ETIQUETAS) as Mesa['estado'][]).map((e) => ({ estado: e, texto: ETIQUETAS[e], cantidad: cuenta[e] }));
  });

  protected readonly seleccionada = computed(() => this.mesas().find((m) => m.seleccionada) ?? null);

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const id = setInterval(() => this.tic.update((t) => t + 1), 1000);
      destroy.onDestroy(() => clearInterval(id));
    });
  }

  protected reloj(m: Mesa): string {
    const s = (m.servidaHace ?? 0) + this.tic();
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  }

  protected largo(m: Mesa): boolean {
    return (m.servidaHace ?? 0) + this.tic() >= AVISO_SEGUNDOS;
  }

  /** Copas de un árbol visto desde arriba: varios círculos alrededor del centro. */
  protected copas(r: number) {
    const n = 6;
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + 0.4;
      return { x: Math.cos(a) * r * 0.48, y: Math.sin(a) * r * 0.48, r: r * 0.52 };
    });
  }

  protected taburetes(b: NonNullable<PlanoSalon['barra']>) {
    const paso = b.w / b.pisos;
    return Array.from({ length: b.pisos }, (_, i) => b.x + paso * (i + 0.5));
  }
}
