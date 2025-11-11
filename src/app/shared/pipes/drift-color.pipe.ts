import { Pipe, PipeTransform } from '@angular/core';

type DriftColor = 'low' | 'medium' | 'high';

@Pipe({
  name: 'driftColor',
  standalone: true,
})
export class DriftColorPipe implements PipeTransform {
  transform(score: number | null | undefined): DriftColor {
    const value = score ?? 0;
    if (value < 0.3) {
      return 'low';
    }
    if (value < 0.6) {
      return 'medium';
    }
    return 'high';
  }
}
