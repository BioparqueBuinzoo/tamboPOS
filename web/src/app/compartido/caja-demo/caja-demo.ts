import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { cliente } from '../../../tema/activo';
import type { Fotograma, Modal, Pantalla } from '../../../tema/tipos';
import { DineroPipe, iniciales } from '../formato';
import { Marca } from '../marca';
import { ComandasPapel } from './comandas-papel';
import { GestionVista } from './gestion-vista';
import { GetnetDemo } from './getnet-demo';
import { IngresoCaja } from './ingreso-caja';
import { MovilDemo } from './movil-demo';
import { PlanoSalonComponent } from './plano-salon';

export const ANCHO_LIENZO = 1040;
export const ALTO_LIENZO = 660;

/**
 * Maqueta de una pantalla de tamboPOS con datos ficticios.
 * Se dibuja a 1040×660 y se escala al ancho de su contenedor.
 * Es solo una ilustración: no tiene botones funcionales.
 */
@Component({
  selector: 'app-caja-demo',
  imports: [DineroPipe, Marca, NgTemplateOutlet, PlanoSalonComponent, ComandasPapel, IngresoCaja, GestionVista, MovilDemo, GetnetDemo],
  templateUrl: './caja-demo.html',
  styleUrls: ['./caja-demo.css', './encabezado.css', './dialogos.css'],
  host: { 'aria-hidden': 'true', '[style.--alto-lienzo.px]': 'alto' },
})
export class CajaDemo {
  readonly pantalla = input.required<Pantalla>();

  protected readonly alto = ALTO_LIENZO;
  protected readonly impuesto = cliente.impuesto;
  protected readonly iniciales = iniciales;

  protected readonly f = computed<Fotograma | null>(() => {
    const p = this.pantalla();
    return 'modo' in p ? p : null;
  });
  protected readonly especial = computed(() => {
    const p = this.pantalla();
    return 'tipo' in p ? p : null;
  });

  protected readonly subtotal = computed(() =>
    (this.f()?.lineas ?? []).reduce((s, l) => s + l.cantidad * l.precio, 0),
  );
  protected readonly total = computed(() => this.subtotal() - (this.f()?.descuento?.monto ?? 0));
  protected readonly iva = computed(() => {
    const t = this.total();
    return Math.round(t - t / (1 + cliente.impuesto.tasa));
  });
  protected readonly nuevas = computed(
    () => (this.f()?.lineas ?? []).filter((l) => l.estado === 'nueva').reduce((s, l) => s + l.cantidad, 0),
  );
  protected readonly modal = computed<Modal | null>(() => this.f()?.modal ?? null);

  /** Apertura de caja: suma de lo contado hasta ahora. */
  protected readonly fondoDeclarado = computed(() => {
    const m = this.modal();
    return m?.tipo === 'apertura' ? m.billetes.reduce((s, b) => s + b.valor * (b.cantidad ?? 0), 0) : 0;
  });

  /* Flecha del Pago offline: une el N° de operación del voucher con el campo donde se anota. */
  private readonly offline = viewChild<ElementRef<HTMLElement>>('offline');
  private readonly voucher = viewChild<ElementRef<HTMLElement>>('voucher');
  private readonly numeroVoucher = viewChild<ElementRef<HTMLElement>>('numeroVoucher');
  private readonly campoVoucher = viewChild<ElementRef<HTMLElement>>('campoVoucher');
  protected readonly flecha = signal<{ w: number; h: number; d: string; punta: string } | null>(null);

  /** Devolución: monto a favor del cliente según lo que vuelve. */
  protected readonly devuelto = computed(() => {
    const m = this.modal();
    return m?.tipo === 'devolucion' ? m.vuelve.reduce((s, l) => s + l.cantidad * l.precio, 0) : 0;
  });

  /** Kilos con tres decimales: 0,350. */
  protected kilos(n: number) {
    return n.toLocaleString(cliente.moneda.locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  }

  protected piezas(lineas: { cantidad: number }[]) {
    return lineas.reduce((s, l) => s + l.cantidad, 0);
  }

  /** Conteo de un traspaso: lo que llegó completo y lo que falta o sobra. */
  protected conteo(lineas: { nombre: string; despachado: number; contado?: number }[]) {
    const contadas = lineas.filter((l) => l.contado != null);
    return {
      completos: contadas.filter((l) => l.contado === l.despachado).length,
      diferencias: contadas.filter((l) => l.contado !== l.despachado).map((l) => ({ nombre: l.nombre, n: l.contado! - l.despachado })),
    };
  }

  protected abs(n: number) {
    return Math.abs(n);
  }

  /** Píldoras que cambian solas (conexión y folios): avanzan un estado cada pocos segundos. */
  private readonly tic = signal(0);
  protected readonly enCiclo = computed(() => {
    const c = this.f()?.ciclo;
    if (!c?.conexion.length || !c.folios.length) return null;
    const i = this.tic();
    return { conexion: c.conexion[i % c.conexion.length]!, folios: c.folios[i % c.folios.length]! };
  });

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    const destroy = inject(DestroyRef);
    afterRenderEffect({ read: () => this.medirFlecha() });
    afterNextRender(() => {
      const reloj = setInterval(() => {
        if (this.f()?.ciclo) this.tic.update((v) => v + 1);
      }, 2600);
      destroy.onDestroy(() => clearInterval(reloj));

      const ajustar = () => {
        host.style.setProperty('--escala', String(host.clientWidth / ANCHO_LIENZO));
        host.dataset['listo'] = '';
      };
      ajustar();
      const ro = new ResizeObserver(() => requestAnimationFrame(ajustar));
      ro.observe(host);
      destroy.onDestroy(() => ro.disconnect());
    });
  }

  /** Mide en px del lienzo (sin la escala de la cámara) y traza una curva con punta de flecha. */
  private medirFlecha() {
    const caja = this.offline()?.nativeElement;
    const voucher = this.voucher()?.nativeElement;
    const numero = this.numeroVoucher()?.nativeElement;
    const campo = this.campoVoucher()?.nativeElement;
    if (!caja || !voucher || !numero || !campo) {
      if (this.flecha()) this.flecha.set(null);
      return;
    }
    const base = caja.getBoundingClientRect();
    const escala = base.width / caja.offsetWidth || 1;
    const rel = (r: DOMRect) => ({
      x: (r.left - base.left) / escala,
      y: (r.top - base.top) / escala,
      w: r.width / escala,
      h: r.height / escala,
    });
    const v = rel(voucher.getBoundingClientRect());
    const n = rel(numero.getBoundingClientRect());
    const c = rel(campo.getBoundingClientRect());
    const x1 = v.x + v.w + 4;
    const y1 = n.y + n.h / 2;
    const x2 = c.x - 8;
    const y2 = c.y + c.h / 2;
    const dx = (x2 - x1) * 0.55;
    const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} C${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    const punta = `M${(x2 - 9).toFixed(1)} ${(y2 - 6).toFixed(1)} L${(x2 + 1).toFixed(1)} ${y2.toFixed(1)} L${(x2 - 9).toFixed(1)} ${(y2 + 6).toFixed(1)}`;
    const w = Math.round(caja.offsetWidth);
    const h = Math.round(caja.offsetHeight);
    const actual = this.flecha();
    if (!actual || actual.d !== d || actual.w !== w || actual.h !== h) this.flecha.set({ w, h, d, punta });
  }
}
