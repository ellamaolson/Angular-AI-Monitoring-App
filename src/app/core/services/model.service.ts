import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Model } from '../models';

@Injectable({
  providedIn: 'root',
})
export class ModelService {
  private readonly baseUrl = '/api/models';

  constructor(private readonly http: HttpClient) {}

  getModel(id: string): Observable<Model> {
    return this.http.get<Model>(`${this.baseUrl}/${id}`);
  }

  getModels(): Observable<Model[]> {
    return this.http.get<Model[]>(this.baseUrl);
  }
}
