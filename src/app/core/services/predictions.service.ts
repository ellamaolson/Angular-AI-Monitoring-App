import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Prediction } from '../models';
import { ModelContextStore } from '../state';

@Injectable({
  providedIn: 'root',
})
export class PredictionsService {
  private readonly baseUrl = '/api/predictions';
  private readonly defaultLimit = 10;

  constructor(
    private readonly http: HttpClient,
    private readonly modelContext: ModelContextStore
  ) {}

  list(page = 1, limit = this.defaultLimit): Observable<Prediction[]> {
    const modelId = this.modelContext.getModelId();
    const params = new HttpParams()
      .set('modelId', modelId)
      .set('_page', page)
      .set('_limit', limit)
      .set('_sort', 'timestamp')
      .set('_order', 'asc');

    return this.http.get<Prediction[]>(this.baseUrl, { params });
  }

  getById(id: string): Observable<Prediction> {
    return this.http.get<Prediction>(`${this.baseUrl}/${id}`);
  }
}
