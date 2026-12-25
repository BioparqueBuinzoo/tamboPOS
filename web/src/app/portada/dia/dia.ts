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
import { cliente } from '../../../tema/activo';
import { ALTO_LIENZO, ANCHO_LIENZO, CajaDemo } from '../../compartido/caja-demo/caja-demo';
import { FondoCiudad } from '../../compartido/fondo-ciudad';
import type { Pantalla } from '../../../tema/tipos';

/** Alto (en pantallas) del tramo de apertura y de cada paso de una escena. */
/** Tiempo sin desplazarse antes de volver a «Desplázate para avanzar el día». */
const ESPERA_AVISO_MS = 3000;
const ALTO_INTRO = 1.3;
const ALTO_BASE_ESCENA = 0.7;
const ALTO_POR_PASO = 0.8;
/** Difuminado (px del lienzo) de la caja de portada antes de empezar a bajar. */
const DIFUSO_INICIAL = 7;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const suave = (t: number) => 1 - Math.pow(1 - t, 3);
const minutos = (h: string) => {
  const [hh, mm] = h.split(':').map(Number);
  return hh! * 60 + mm!;
};

/** Zonas de la maqueta (en px del lienzo de 1040×660) a las que se acerca la cámara. */
type Zona = { x: number; y: number; w: number; h: number };
const ZONAS: Record<string, Zona> = {
  todo: { x: 0, y: 0, w: ANCHO_LIENZO, h: ALTO_LIENZO },
  catalogo: { x: 176, y: 40, w: 530, h: 430 },
  ticket: { x: 664, y: 56, w: 376, h: 604 },
  cobro: { x: 664, y: 380, w: 376, h: 280 },
  dialogo: { x: 290, y: 100, w: 460, h: 460 },
  dialogoAncho: { x: 220, y: 100, w: 600, h: 460 },
  voucher: { x: 180, y: 70, w: 680, h: 520 },
  apertura: { x: 300, y: 60, w: 440, h: 540 },
  derecha: { x: 600, y: 56, w: 440, h: 580 },
  devolucion: { x: 150, y: 40, w: 740, h: 580 },
  efectivo: { x: 290, y: 30, w: 460, h: 600 },
  bodega: { x: 190, y: 20, w: 660, h: 620 },
  getnet: { x: 170, y: 0, w: 700, h: ALTO_LIENZO },
  boleta: { x: 60, y: 0, w: 560, h: 520 },
};

/** Elige a qué parte de la pantalla mirar según lo que pasa en el paso. */
function zona(p: Pantalla): Zona {
  // Bodega con un diálogo encima: se acerca al diálogo.
  if ('tipo' in p && p.tipo === 'gestion' && p.dialogo) return ZONAS['bodega']!;
  // Una máquina Getnet con su flujo al lado: se acerca a ambos.
  if ('tipo' in p && p.tipo === 'getnet' && p.maquinas.length === 1) {
    // Con la boleta ya impresa, un acercamiento sutil a la boleta.
    const v = p.maquinas[0]!.vista;
    return v.tipo === 'aprobado' && v.impresion === 'impresa' ? ZONAS['boleta']! : ZONAS['getnet']!;
  }
  // Login, plano del salón y demás pantallas completas: se ven enteras.
  if (!('modo' in p)) return ZONAS['todo']!;
  const f = p;
  const m = f.modal;
  if (m) {
    if (m.tipo === 'devolucion') return ZONAS['devolucion']!;
    if (m.tipo === 'efectivo' || m.tipo === 'cierre') return ZONAS['efectivo']!;
    if (m.tipo === 'sincronizar' || m.tipo === 'kds') return ZONAS['derecha']!;
    if (m.tipo === 'cobro' && m.voucher) return ZONAS['voucher']!;
    if (m.tipo === 'apertura') return ZONAS['apertura']!;
    return ZONAS['dialogo']!;
  }
  if (f.guia === 'buscador') return ZONAS['catalogo']!;
  // En el salón, el aviso (p. ej. «Ronda 1 enviada») va arriba a lo ancho: se muestra la pantalla entera.
  if (f.modo === 'salon' && f.aviso) return ZONAS['todo']!;
  if (f.colaborador) return ZONAS['ticket']!;
  if (f.guia === 'cobrar' || f.descuento) return ZONAS['cobro']!;
  if (f.lineas.length) return ZONAS['ticket']!;
  return ZONAS['todo']!;
}

/**
 * «Un día»: recorrido que avanza con el desplazamiento (como la portada de referencia).
 * Una escena fija ocupa la pantalla; al bajar cambian la hora, el texto y la maqueta.
 */
@Component({
  selector: 'app-dia',
  imports: [CajaDemo, FondoCiudad, RouterLink],
  templateUrl: './dia.html',
  styleUrl: './dia.css',
})
export class Dia {
  protected readonly producto = cliente.producto;
  protected readonly intro = cliente.portada.intro;
  protected readonly escenas = cliente.portada.dia;

  /** Pantallas que ocupa cada tramo, y dónde empieza cada escena. */
  private readonly altos = this.escenas.map((e) => ALTO_BASE_ESCENA + ALTO_POR_PASO * e.pasos.length);
  protected readonly altoTotal = ALTO_INTRO + this.altos.reduce((a, b) => a + b, 0) + 1;

  protected readonly indice = signal(0);
  protected readonly paso = signal(0);
  protected readonly avance = signal(0); // 0..1 dentro de la escena
  protected readonly enIntro = signal(true);
  protected readonly reloj = signal(this.formatoHora(minutos(this.escenas[0]!.hora)));

  protected readonly escena = computed(() => this.escenas[this.indice()]!);
  /**
   * Guía flotante, visible dentro del recorrido. Quieto: «Desplázate para avanzar el día».
   * Desplazándose: «Salta el día completo». Con el puntero o el foco encima no cambia.
   */
  protected readonly enDia = signal(true);
  private readonly quieto = signal(false);
  protected readonly guiaFija = signal(false);
  protected readonly modoGuia = computed(() => {
    // En la última escena del día solo se ofrece volver al inicio.
    if (this.indice() === this.escenas.length - 1) return 'final';
    return this.quieto() && !this.guiaFija() ? 'quieto' : 'avanza';
  });
  /** La caja de portada se ve solo arriba; al empezar a bajar la reemplaza el primer paso (el inicio de sesión). */
  private readonly enPortada = signal(true);
  protected readonly fotograma = computed(() => {
    if (this.enPortada()) return this.intro.pantalla;
    const pasos = this.escena().pasos;
    return pasos[Math.min(this.paso(), pasos.length - 1)]!;
  });

  /** Cámara: acerca la maqueta a la zona del paso, dentro de la ventana (lente). */
  protected readonly lente = signal({ w: 0, h: 0 });
  protected readonly camara = computed(() => {
    const { w: lw, h: lh } = this.lente();
    if (!lw) return 'scale(0.5)';
    const z = this.enIntro() ? ZONAS['todo']! : zona(this.fotograma());
    const completa = z === ZONAS['todo'];
    let s = this.enIntro() ? lw / z.w : Math.min(lw / z.w, lh / z.h) * (completa ? 0.94 : 0.98);
    s = Math.min(s, 1.7);
    const encuadrar = (largo: number, lienzo: number, desde: number, tam: number) => {
      const contenido = lienzo * s;
      if (contenido <= largo) return (largo - contenido) / 2;
      const t = largo / 2 - (desde + tam / 2) * s;
      return Math.min(0, Math.max(largo - contenido, t));
    };
    const tx = encuadrar(lw, ANCHO_LIENZO, z.x, z.w);
    const ty = this.enIntro() ? 0 : encuadrar(lh, ALTO_LIENZO, z.y, z.h);
    return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
  });

  private readonly seccion = viewChild.required<ElementRef<HTMLElement>>('seccion');
  private readonly marco = viewChild.required<ElementRef<HTMLElement>>('marco');
  private readonly introEl = viewChild.required<ElementRef<HTMLElement>>('cabeceraIntro');
  private readonly textoEl = viewChild.required<ElementRef<HTMLElement>>('texto');
  private readonly fondoEl = viewChild.required<ElementRef<HTMLElement>>('fondo');
  private readonly lenteFondo = viewChild.required<ElementRef<HTMLElement>>('lenteFondo');

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      let pendiente = false;
      let espera: ReturnType<typeof setTimeout> | undefined;
      const esperar = () => {
        clearTimeout(espera);
        this.quieto.set(false);
        espera = setTimeout(() => this.quieto.set(true), ESPERA_AVISO_MS);
      };
      // Al cargar, sin haberse movido, ya invita a desplazarse.
      const inicial = setTimeout(() => this.quieto.set(true), 900);
      const pedir = () => {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(() => {
          pendiente = false;
          this.actualizar();
        });
      };
      addEventListener('scroll', pedir, { passive: true });
      addEventListener('scroll', esperar, { passive: true });
      addEventListener('resize', pedir);
      this.actualizar();
      destroy.onDestroy(() => {
        clearTimeout(inicial);
        clearTimeout(espera);
        removeEventListener('scroll', esperar);
        removeEventListener('scroll', pedir);
        removeEventListener('resize', pedir);
      });
    });
  }

  private actualizar() {
    const seccion = this.seccion().nativeElement;
    const vh = innerHeight;
    const rect = seccion.getBoundingClientRect();
    const desplazado = -rect.top; // px recorridos dentro de la sección
    this.enDia.set(rect.top <= 1 && rect.bottom > vh * 1.05);
    const pantallas = Math.max(0, desplazado / vh);

    // 1) Apertura: el titular se va y la caja pasa del centro a la derecha.
    const tIntro = suave(clamp(pantallas / ALTO_INTRO));
    this.enIntro.set(tIntro < 0.98);
    this.enPortada.set(tIntro < 0.3);
    this.moverMarco(tIntro);
    const intro = this.introEl().nativeElement;
    intro.style.opacity = String(clamp(1 - tIntro * 1.6));
    intro.style.transform = `translateY(${-70 * tIntro}px)`;
    intro.style.visibility = tIntro > 0.7 ? 'hidden' : 'visible';
    this.textoEl().nativeElement.style.opacity = String(clamp((tIntro - 0.45) / 0.55));
    // La pantalla parte difuminada; al bajar cambia al inicio de sesión y se aclara.
    const difuso = DIFUSO_INICIAL * (1 - clamp(tIntro / 0.8));
    const marcoEl = this.marco().nativeElement;
    if (difuso > 0.05) marcoEl.style.setProperty('--filtro-difuso', `blur(${difuso.toFixed(2)}px)`);
    else marcoEl.style.removeProperty('--filtro-difuso');

    // 2) Escenas
    let resto = pantallas - ALTO_INTRO;
    let i = 0;
    while (i < this.altos.length - 1 && resto > this.altos[i]!) {
      resto -= this.altos[i]!;
      i++;
    }
    const t = clamp(resto / this.altos[i]!);
    const escena = this.escenas[i]!;
    const paso = Math.min(escena.pasos.length - 1, Math.floor((clamp(t - 0.04) / 0.86) * escena.pasos.length));
    if (this.indice() !== i) this.indice.set(i);
    if (this.paso() !== paso) this.paso.set(paso);
    this.avance.set(resto < 0 ? 0 : t);
    this.reloj.set(this.formatoHora(Math.round(lerp(minutos(escena.hora), minutos(escena.horaFin), resto < 0 ? 0 : t))));

    // El fondo se atenúa cuando empieza el recorrido.
    this.fondoEl().nativeElement.style.opacity = String(1 - 0.55 * tIntro);
    this.lenteFondo().nativeElement.style.opacity = String(clamp((tIntro - 0.3) / 0.7));
    const marco = this.marco().nativeElement;
    const l = this.lente();
    if (l.w !== marco.offsetWidth || l.h !== marco.offsetHeight) this.lente.set({ w: marco.offsetWidth, h: marco.offsetHeight });
  }

  /** Salta el día completo: pasa directo a la sección que sigue al recorrido. */
  protected saltarDia() {
    const seccion = this.seccion().nativeElement;
    const top = scrollY + seccion.getBoundingClientRect().bottom;
    scrollTo({ top, behavior: 'instant' });
  }

  /** Vuelve al inicio del día: la primera escena (8:00). */
  protected volverAlInicio() {
    const seccion = this.seccion().nativeElement;
    const top = scrollY + seccion.getBoundingClientRect().top + ALTO_INTRO * innerHeight;
    scrollTo({ top, behavior: 'instant' });
  }

  /** Lleva la caja de su posición de portada (centrada, grande) a su lugar en la columna derecha. */
  private moverMarco(t: number) {
    const marco = this.marco().nativeElement;
    const escena = marco.offsetParent as HTMLElement | null;
    if (!escena) return;
    const ancho = escena.clientWidth;
    const alto = escena.clientHeight;
    const final = { x: marco.offsetLeft, y: marco.offsetTop, w: marco.offsetWidth };
    const introAbajo = this.introEl().nativeElement.offsetTop + this.introEl().nativeElement.offsetHeight;
    const anchoPortada = Math.min(ancho - 40, Math.max(final.w, ancho * 0.66), 1000);
    const inicio = { x: (ancho - anchoPortada) / 2, y: Math.min(introAbajo + 36, alto * 0.62), w: anchoPortada };
    const x = lerp(inicio.x, final.x, t) - final.x;
    const y = lerp(inicio.y, final.y, t) - final.y;
    const s = lerp(inicio.w, final.w, t) / final.w;
    marco.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  }

  private formatoHora(m: number) {
    const h = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, '0');
    return `${h}:${mm}`;
  }

  protected relleno(i: number) {
    if (i < this.indice()) return 1;
    if (i > this.indice()) return 0;
    return this.avance();
  }
}
