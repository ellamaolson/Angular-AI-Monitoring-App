import { Injectable, computed, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ModelContextStore {
  private readonly modelIdSignal = signal<string | null>('credit-risk-v3');

  readonly modelId = computed(() => this.modelIdSignal());

  setModelId(id: string): void {
    this.modelIdSignal.set(id);
  }

  clear(): void {
    this.modelIdSignal.set(null);
  }

  getModelId(): string {
    const id = this.modelIdSignal();
    if (!id) {
      throw new Error('Model ID has not been initialized.');
    }

    return id;
  }
}
