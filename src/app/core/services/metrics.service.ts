import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';

import { ModelMetrics } from '../models';
import { ModelContextStore } from '../state';

@Injectable({
  providedIn: 'root',
})
export class MetricsService {
  private readonly baseUrl = '/api/metrics';

  constructor(
    private readonly http: HttpClient,
    private readonly modelContext: ModelContextStore
  ) {}

  getMetrics(): Observable<ModelMetrics> {
    const modelId = this.modelContext.getModelId();
    const params = new HttpParams().set('modelId', modelId);

    return this.http.get<ModelMetrics[]>(this.baseUrl, { params }).pipe(
      map((items) => items[0]),
      map((item) => {
        if (!item) {
          throw new Error(`Metrics not found for model ${modelId}`);
        }
        return item;
      })
    );
  }
}
