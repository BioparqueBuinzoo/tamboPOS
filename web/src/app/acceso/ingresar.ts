import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { cliente } from '../../tema/activo';
import { Marca } from '../compartido/marca';

/**
 * Inicio de sesión: primero el correo, después la contraseña.
 * Todavía no hay proveedor de identidad: al presionar «Entrar» siempre responde que
 * el usuario no existe. No se envía nada y la contraseña no se guarda.
 */
@Component({
  selector: 'app-ingresar',
  imports: [Marca, RouterLink],
  template: `
    <div class="pagina-acceso">
      <header class="arriba"><a routerLink="/" aria-label="Volver a la portada"><app-marca /></a></header>
      <main class="caja-acceso">
        <h1>{{ a.titulo }}</h1>
        <p class="bajada">{{ a.bajada }}</p>

        <form (submit)="enviar($event)" novalidate>
          <div class="campo">
            <label for="correo" class="solo-lectores">Correo</label>
            <input #correo id="correo" type="email" name="correo" placeholder="Correo" autocomplete="username"
                   [readOnly]="paso() === 'clave'" required (input)="error.set('')" />
            @if (paso() === 'correo') {
              <button type="submit" class="flecha" aria-label="Continuar">→</button>
            } @else {
              <button type="button" class="cambiar" (click)="volver()">Cambiar</button>
            }
          </div>
          @if (paso() === 'clave') {
            <div class="campo" animate.enter="entra">
              <label for="clave" class="solo-lectores">Contraseña</label>
              <input #clave id="clave" type="password" name="clave" placeholder="Contraseña" autocomplete="current-password"
                     required (input)="error.set('')" />
            </div>
            <button type="submit" class="boton boton-primario" [disabled]="verificando()">
              {{ verificando() ? 'Verificando…' : 'Entrar' }}
            </button>
          }
          @if (error()) { <p class="error" role="alert" animate.enter="entra">{{ error() }}</p> }
        </form>

        <label class="mantener"><input type="checkbox" checked /> Mantener la sesión iniciada</label>
        <p class="ayuda">{{ a.ayuda }}</p>
      </main>
    </div>
  `,
  styleUrl: './acceso.css',
})
export class Ingresar {
  protected readonly a = cliente.acceso;
  protected readonly paso = signal<'correo' | 'clave'>('correo');
  protected readonly verificando = signal(false);
  protected readonly error = signal('');

  private readonly correo = viewChild.required<ElementRef<HTMLInputElement>>('correo');
  private readonly clave = viewChild<ElementRef<HTMLInputElement>>('clave');

  constructor() {
    inject(Title).setTitle(`Iniciar sesión · ${cliente.producto}`);
  }

  protected async enviar(ev: Event) {
    ev.preventDefault(); // Nada se envía: el formulario no tiene destino.
    const correo = this.correo().nativeElement.value.trim();
    if (this.paso() === 'correo') {
      if (!/^\S+@\S+\.\S+$/.test(correo)) return this.error.set('Escribe un correo válido.');
      this.paso.set('clave');
      setTimeout(() => this.clave()?.nativeElement.focus());
      return;
    }
    const clave = this.clave()?.nativeElement;
    if (!clave?.value) return this.error.set('Escribe tu contraseña.');
    this.error.set('');
    this.verificando.set(true);
    await new Promise((r) => setTimeout(r, 700));
    clave.value = ''; // La contraseña no se conserva.
    this.verificando.set(false);
    this.error.set(this.a.errorUsuario);
    clave.focus();
  }

  protected volver() {
    this.paso.set('correo');
    this.error.set('');
    setTimeout(() => this.correo().nativeElement.focus());
  }
}
