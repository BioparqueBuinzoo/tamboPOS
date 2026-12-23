import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';

/**
 * Fondo animado: una grilla de locales vista en perspectiva.
 * Cada bloque es un local; se enciende con una venta, sube un poco y a veces envía
 * un punto a otro bloque (la sincronización). Inspirado en el fondo de lacalle.cl,
 * dibujado desde cero en Canvas 2D con los colores del tema (tokens CSS).
 *
 * - Se pausa fuera de la pantalla y con la pestaña oculta.
 * - Con «reducir movimiento» dibuja un solo cuadro quieto.
 */
type RGB = [number, number, number];

interface Encendido {
  inicio: number;
  dur: number;
  tono: 'acento' | 'claro' | 'alerta';
}
interface Envio {
  a: string;
  b: string;
  inicio: number;
  dur: number;
}

const PASO = 1.24; // tamaño del bloque (1) + separación
const COLS = 15;
const FILAS = 15;

function hash(i: number, j: number) {
  let h = (i * 374761393 + j * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

@Component({
  selector: 'app-fondo-ciudad',
  template: '<canvas #lienzo aria-hidden="true"></canvas>',
  styles: `
    :host { display: block; position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
    canvas { display: block; width: 100%; height: 100%; }
  `,
})
export class FondoCiudad {
  private readonly lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo');

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => destroy.onDestroy(this.iniciar(host)));
  }

  private iniciar(host: HTMLElement): () => void {
    const canvas = this.lienzo().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const c = {
      fondo: color(host, '--fondo-oscuro'),
      bloque: color(host, '--superficie-oscura'),
      acento: color(host, '--acento'),
      claro: color(host, '--texto-suave-sobre-oscuro'),
      alerta: color(host, '--categoria-1'),
    };
    const sombra = mezclar(c.fondo, [0, 0, 0], 0.35);

    let ancho = 0, alto = 0, dpr = 1;
    const ajustar = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      ancho = host.clientWidth;
      alto = host.clientHeight;
      canvas.width = Math.round(ancho * dpr);
      canvas.height = Math.round(alto * dpr);
      if (quieto) dibujar(performance.now());
    };

    const encendidos = new Map<string, Encendido>();
    const envios: Envio[] = [];
    let desplazamiento = 0;
    let puntero = 0;
    let punteroObjetivo = 0;
    let ultimo = performance.now();
    let proximaVenta = 0;
    let proximoEnvio = 0;

    // Proyección: el plano gira en Z, se inclina en X y se ve con perspectiva suave.
    const proyectar = (u: number, v: number, elev: number) => {
      const giro = -0.42 + puntero * 0.05;
      const incl = 0.95;
      const x1 = u * Math.cos(giro) - v * Math.sin(giro);
      const y1 = u * Math.sin(giro) + v * Math.cos(giro);
      const y2 = y1 * Math.cos(incl);
      const z2 = y1 * Math.sin(incl);
      const f = Math.max(ancho, alto) * 0.118;
      const k = 16 / (16 + z2);
      return { x: ancho * 0.5 + x1 * f * k, y: alto * 0.48 - y2 * f * k - elev * f * 0.18 * k, k, z: z2 };
    };

    const camino = (p: { x: number; y: number }[], r: number[]) => {
      const n = p.length;
      ctx.beginPath();
      const ini = { x: (p[n - 1]!.x + p[0]!.x) / 2, y: (p[n - 1]!.y + p[0]!.y) / 2 };
      ctx.moveTo(ini.x, ini.y);
      for (let i = 0; i < n; i++) ctx.arcTo(p[i]!.x, p[i]!.y, p[(i + 1) % n]!.x, p[(i + 1) % n]!.y, r[i]!);
      ctx.closePath();
    };

    const dibujar = (ahora: number) => {
      const dt = Math.min(64, ahora - ultimo);
      ultimo = ahora;
      if (!quieto) desplazamiento += dt * 0.00018;
      puntero += (punteroObjetivo - puntero) * 0.04;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, ancho, alto);

      const base = Math.floor(desplazamiento);
      const resto = desplazamiento - base;

      // Nuevas ventas y envíos
      if (!quieto && ahora > proximaVenta) {
        const i = Math.floor(Math.random() * COLS) - (COLS >> 1);
        const j = Math.floor(Math.random() * FILAS) - (FILAS >> 1) + base;
        const r = Math.random();
        encendidos.set(`${i},${j}`, { inicio: ahora, dur: 2600 + Math.random() * 1800, tono: r < 0.68 ? 'acento' : r < 0.94 ? 'claro' : 'alerta' });
        proximaVenta = ahora + 120 + Math.random() * 260;
      }
      if (!quieto && ahora > proximoEnvio && encendidos.size) {
        const claves = [...encendidos.keys()];
        const a = claves[Math.floor(Math.random() * claves.length)]!;
        const [ai, aj] = a.split(',').map(Number) as [number, number];
        const b = `${ai + Math.round(Math.random() * 6 - 3)},${aj + Math.round(Math.random() * 6 - 3)}`;
        if (b !== a) envios.push({ a, b, inicio: ahora, dur: 1700 });
        proximoEnvio = ahora + 600 + Math.random() * 700;
      }

      // Bloques, del más lejano al más cercano
      const bloques: { clave: string; z: number; i: number; j: number }[] = [];
      for (let i = -(COLS >> 1); i <= COLS >> 1; i++) {
        for (let jj = -(FILAS >> 1); jj <= FILAS >> 1; jj++) {
          const j = jj + base;
          const z = proyectar((i + 0.5) * PASO, (jj - resto + 0.5) * PASO, 0).z;
          bloques.push({ clave: `${i},${j}`, z, i, j });
        }
      }
      bloques.sort((a, b) => b.z - a.z);

      const centros = new Map<string, { x: number; y: number }>();
      for (const { clave, i, j } of bloques) {
        const h = hash(i, j);
        if (h < 0.08) continue; // huecos
        const u0 = i * PASO;
        const v0 = (j - base - resto) * PASO;

        let elev = 0;
        let tinte: RGB | null = null;
        let fuerza = 0;
        const e = encendidos.get(clave);
        if (e) {
          const t = (ahora - e.inicio) / e.dur;
          if (t >= 1) encendidos.delete(clave);
          else {
            fuerza = t < 0.18 ? t / 0.18 : 1 - (t - 0.18) / 0.82;
            fuerza = Math.max(0, Math.min(1, fuerza));
            elev = fuerza * 0.9;
            tinte = c[e.tono];
          }
        } else if (quieto && h > 0.9) {
          fuerza = 0.8;
          tinte = h > 0.96 ? c.claro : c.acento;
        }

        const esquinas = (el: number) => [
          proyectar(u0, v0, el),
          proyectar(u0 + 1, v0, el),
          proyectar(u0 + 1, v0 + 1, el),
          proyectar(u0, v0 + 1, el),
        ];
        const arriba = esquinas(elev + 0.35);
        const k = arriba[0]!.k;
        const fuera = arriba.every((p) => p.x < -60 || p.x > ancho + 60 || p.y < -60 || p.y > alto + 60);
        if (fuera) continue;

        // Forma: algunos bloques son un cuarto de círculo, como en las manzanas de una ciudad.
        const radio = 10 * k;
        const cuarto = h > 0.86 && h < 0.92;
        const radios = cuarto ? [radio, radio, 60 * k, radio] : [radio, radio, radio, radio];

        // Cara inferior (da volumen)
        const abajo = esquinas(0);
        const niebla = Math.max(0, Math.min(1, 0.35 + (abajo[0]!.y / alto) * 0.9));
        camino(abajo, radios);
        ctx.fillStyle = rgba(sombra, 0.85 * niebla);
        ctx.fill();

        // Cara superior
        const tono = tinte ? mezclar(c.bloque, tinte, 0.3 + fuerza * 0.65) : mezclar(c.bloque, c.claro, 0.05 + h * 0.14);
        camino(arriba, radios);
        ctx.fillStyle = rgba(tono, (0.62 + (tinte ? fuerza * 0.38 : h * 0.2)) * niebla);
        ctx.fill();
        if (tinte && fuerza > 0.05) {
          ctx.strokeStyle = rgba(tinte, 0.5 * fuerza * niebla);
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Punto de «caja en línea» en algunos bloques
        const cx = (arriba[0]!.x + arriba[2]!.x) / 2;
        const cy = (arriba[0]!.y + arriba[2]!.y) / 2;
        centros.set(clave, { x: cx, y: cy });
        if (h > 0.955) {
          ctx.beginPath();
          ctx.ellipse(cx, cy, 6 * k, 3.6 * k, -0.2, 0, Math.PI * 2);
          ctx.fillStyle = rgba(c.acento, 0.65 * niebla);
          ctx.fill();
        }
      }

      // Envíos entre bloques
      for (let n = envios.length - 1; n >= 0; n--) {
        const env = envios[n]!;
        const t = (ahora - env.inicio) / env.dur;
        const a = centros.get(env.a);
        const b = centros.get(env.b);
        if (t >= 1 || !a || !b) {
          if (t >= 1) envios.splice(n, 1);
          continue;
        }
        const alfa = t < 0.15 ? t / 0.15 : t > 0.8 ? (1 - t) / 0.2 : 1;
        ctx.strokeStyle = rgba(c.claro, 0.45 * alfa);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        for (const p of [a, b]) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = rgba(c.claro, 0.8 * alfa);
          ctx.fill();
        }
        const avance = Math.min(1, t / 0.85);
        ctx.beginPath();
        ctx.arc(a.x + (b.x - a.x) * avance, a.y + (b.y - a.y) * avance, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(c.acento, alfa);
        ctx.fill();
      }
    };

    // Ciclo con pausa fuera de pantalla
    let cuadro = 0;
    let visible = false;
    const ciclo = (t: number) => {
      dibujar(t);
      cuadro = requestAnimationFrame(ciclo);
    };
    const arrancar = () => {
      if (!quieto && visible && !document.hidden && !cuadro) {
        ultimo = performance.now();
        cuadro = requestAnimationFrame(ciclo);
      }
    };
    const parar = () => {
      cancelAnimationFrame(cuadro);
      cuadro = 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible) arrancar();
      else parar();
    });
    io.observe(host);
    const ro = new ResizeObserver(() => requestAnimationFrame(ajustar));
    ro.observe(host);
    const alCambiarPestana = () => (document.hidden ? parar() : arrancar());
    document.addEventListener('visibilitychange', alCambiarPestana);
    const alMover = (ev: PointerEvent) => (punteroObjetivo = ev.clientX / innerWidth - 0.5);
    addEventListener('pointermove', alMover, { passive: true });
    ajustar();

    return () => {
      parar();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', alCambiarPestana);
      removeEventListener('pointermove', alMover);
    };
  }
}

/** Lee un token CSS (aunque use var() o color-mix) y lo convierte a RGB. */
function color(el: HTMLElement, token: string): RGB {
  const valor = getComputedStyle(el).getPropertyValue(token).trim() || '#888';
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const x = c.getContext('2d')!;
  x.fillStyle = '#888';
  x.fillStyle = valor;
  x.fillRect(0, 0, 1, 1);
  const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
  return [r!, g!, b!];
}
function mezclar(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
function rgba(c: RGB, a: number) {
  return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}
