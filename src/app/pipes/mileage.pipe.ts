import { formatNumber } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'mileage',
  standalone: true,
})
export class MileagePipe implements PipeTransform {
  public transform(value: number | null | undefined): string {
    if (value === null || value === undefined) {
      return '-';
    }

    return `${formatNumber(value, 'en-US')} km`;
  }
}
