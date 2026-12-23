import { Pipe, PipeTransform } from '@angular/core';
import { cliente } from '../../tema/activo';

const formato = new Intl.NumberFormat(cliente.moneda.locale, {
  style: 'currency',
  currency: cliente.moneda.codigo,
  minimumFractionDigits: cliente.moneda.decimales,
  maximumFractionDigits: cliente.moneda.decimales,
});

export function dinero(valor: number): string {
  return formato.format(valor);
}

/** Monto en la moneda de la empresa: {{ 12990 | dinero }} → $12.990 */
@Pipe({ name: 'dinero' })
export class DineroPipe implements PipeTransform {
  transform(valor: number | null | undefined): string {
    return valor == null ? '' : dinero(valor);
  }
}

export function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}
