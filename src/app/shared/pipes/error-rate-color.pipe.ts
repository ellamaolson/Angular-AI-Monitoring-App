import { Pipe, PipeTransform } from '@angular/core';

type StatusColor = 'low' | 'medium' | 'high';

@Pipe({
  name: 'errorRateColor',
  standalone: true,
})
export class ErrorRateColorPipe implements PipeTransform {
  transform(rate: number | null | undefined): StatusColor {
    const value = rate ?? 0;
    if (value < 0.2) {
      return 'low';
    }
    if (value < 0.4) {
      return 'medium';
    }
    return 'high';
  }
}
