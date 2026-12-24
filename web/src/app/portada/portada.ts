import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { cliente } from '../../tema/activo';
import { CajaDemo } from '../compartido/caja-demo/caja-demo';
import { DineroPipe } from '../compartido/formato';
import { Marca } from '../compartido/marca';
import { Dia } from './dia/dia';
import { FondoCiudad } from '../compartido/fondo-ciudad';

@Component({
  selector: 'app-portada',
  imports: [Dia, CajaDemo, FondoCiudad, Marca, RouterLink, DineroPipe],
  templateUrl: './portada.html',
  styleUrl: './portada.css',
})
export class Portada {
  protected readonly c = cliente.portada;
  protected readonly producto = cliente.producto;
  protected readonly anio = new Date().getFullYear();

  /* Puente: las palabras se encienden al desplazarse */
  protected readonly palabras = this.c.puente.split(' ');
  protected readonly encendidas = signal(0);

  /* Inventario: la cifra cuenta al aparecer */
  protected readonly cifraInventario = signal(0);
  protected readonly inventarioVisible = signal(false);
  /** Solicitud de traspaso: bandeja → fila que se abre → detalle, en una sola maqueta. */
  protected readonly pasoSolicitud = signal(0);
  private readonly tiemposSolicitud: ReturnType<typeof setTimeout>[] = [];

  /* Dinero: pasos que avanzan solos (con pausa) */
  protected readonly pasoDinero = signal(0);
  protected readonly dineroPausado = signal(false);
  protected readonly esperado = this.c.dinero.ejemplo.fondo + this.c.dinero.ejemplo.ventasEfectivo - this.c.dinero.ejemplo.retiros;

  /* Rubros */
  protected readonly rubro = signal(0);
  protected readonly rubroActual = computed(() => this.c.rubros.lista[this.rubro()]!);
  /** Algunos rubros tienen varias vistas (cocina: pantalla o papel). */
  protected readonly vista = signal(0);
  protected readonly vistasRubro = computed(() => {
    const r = this.rubroActual();
    return 'vistas' in r ? r.vistas : null;
  });
  protected readonly pantallaRubro = computed(() => {
    const r = this.rubroActual();
    return 'vistas' in r ? r.vistas[Math.min(this.vista(), r.vistas.length - 1)]!.pantalla : r.pantalla;
  });

  private readonly puente = viewChild.required<ElementRef<HTMLElement>>('puente');

  constructor() {
    inject(Title).setTitle(this.c.tituloPagina);
    inject(Meta).updateTag({ name: 'description', content: this.c.descripcionPagina });
    inject(Meta).updateTag({ name: 'theme-color', content: cliente.colorNavegador });

    const destroy = inject(DestroyRef);
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;

    afterNextRender(() => {
      const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Aparición suave de bloques marcados con data-aparece
      const io = new IntersectionObserver(
        (entradas) => {
          for (const e of entradas) {
            if (!e.isIntersecting) continue;
            (e.target as HTMLElement).classList.add('visible');
            if ((e.target as HTMLElement).dataset['aparece'] === 'inventario') this.contarInventario(quieto);
            io.unobserve(e.target);
          }
        },
        { rootMargin: '0px 0px -12% 0px' },
      );
      host.querySelectorAll('[data-aparece]').forEach((el) => io.observe(el));

      // Puente
      const alDesplazar = () => {
        const r = this.puente().nativeElement.getBoundingClientRect();
        const t = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height * 0.9)));
        this.encendidas.set(Math.round(t * this.palabras.length));
      };
      addEventListener('scroll', alDesplazar, { passive: true });
      alDesplazar();

      // Dinero: avanza cada 5 s mientras se ve y no está en pausa
      let dineroEnVista = false;
      const ioDinero = new IntersectionObserver(([e]) => (dineroEnVista = !!e?.isIntersecting), { threshold: 0.3 });
      const bloqueDinero = host.querySelector('#dinero');
      if (bloqueDinero) ioDinero.observe(bloqueDinero);
      if (quieto) this.dineroPausado.set(true);
      const reloj = setInterval(() => {
        if (dineroEnVista && !this.dineroPausado()) this.pasoDinero.update((p) => (p + 1) % this.c.dinero.pasos.length);
      }, 5000);

      // Solicitud: al verse, abre la fila y muestra el detalle
      const ioSolicitud = new IntersectionObserver(
        ([e]) => {
          if (!e?.isIntersecting) return;
          ioSolicitud.disconnect();
          const ultimo = this.c.inventario.solicitud.length - 1;
          if (quieto) return this.pasoSolicitud.set(ultimo);
          this.abrirSolicitud(1600);
        },
        { threshold: 0.6 },
      );
      const bloqueSolicitud = host.querySelector('.inv-solicitud');
      if (bloqueSolicitud) ioSolicitud.observe(bloqueSolicitud);

      destroy.onDestroy(() => {
        io.disconnect();
        ioSolicitud.disconnect();
        this.tiemposSolicitud.forEach(clearTimeout);
        ioDinero.disconnect();
        clearInterval(reloj);
        removeEventListener('scroll', alDesplazar);
      });
    });
  }

  private contarInventario(quieto: boolean) {
    this.inventarioVisible.set(true);
    const meta = this.c.inventario.cantidad;
    if (quieto) return this.cifraInventario.set(meta);
    const inicio = performance.now();
    const paso = (ahora: number) => {
      const t = Math.min(1, (ahora - inicio) / 1100);
      this.cifraInventario.set(Math.round(meta * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  /** Solicitud: marca la fila y entra al detalle, tras «espera» ms. */
  private abrirSolicitud(espera: number) {
    this.tiemposSolicitud.forEach(clearTimeout);
    this.tiemposSolicitud.length = 0;
    const ultimo = this.c.inventario.solicitud.length - 1;
    this.tiemposSolicitud.push(setTimeout(() => this.pasoSolicitud.set(1), espera));
    this.tiemposSolicitud.push(setTimeout(() => this.pasoSolicitud.set(ultimo), espera + 1100));
  }

  protected avanzarSolicitud() {
    this.abrirSolicitud(0);
  }

  protected retrocederSolicitud() {
    this.tiemposSolicitud.forEach(clearTimeout);
    this.tiemposSolicitud.length = 0;
    this.pasoSolicitud.set(0);
  }

  protected elegirDinero(i: number) {
    this.pasoDinero.set(i);
    this.dineroPausado.set(true);
  }

  protected elegirRubro(i: number) {
    this.rubro.set(i);
    this.vista.set(0);
  }

  protected teclaRubro(ev: KeyboardEvent) {
    const n = this.c.rubros.lista.length;
    const mover = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
    if (!mover) return;
    ev.preventDefault();
    const nuevo = (this.rubro() + mover + n) % n;
    this.elegirRubro(nuevo);
    (ev.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role=tab]')[nuevo]?.focus();
  }

  /** Línea de tendencia simple para las tarjetas del tablero. */
  protected trazo(serie: number[]) {
    const max = Math.max(...serie);
    const min = Math.min(...serie);
    return serie
      .map((v, i) => `${(i / (serie.length - 1)) * 100},${36 - ((v - min) / (max - min || 1)) * 32}`)
      .join(' ');
  }

  protected signo(n: number) {
    return n > 0 ? `+${n}` : `−${Math.abs(n)}`;
  }
}
