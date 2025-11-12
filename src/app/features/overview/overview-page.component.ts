import { Component, DestroyRef, inject, signal } from '@angular/core';
import { AsyncPipe, DatePipe, DecimalPipe, PercentPipe, TitleCasePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { combineLatest, map, tap } from 'rxjs';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';

import { MetricsService, ModelService } from '../../core/services';
import { Model, ModelMetrics } from '../../core/models';
import { DriftColorPipe } from '../../shared/pipes/drift-color.pipe';
import { ErrorRateColorPipe } from '../../shared/pipes/error-rate-color.pipe';
import { ModelContextStore } from '../../core/state';

type LoadState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'loaded'; data: T };

interface OverviewViewModel {
  modelName: string;
  modelVersion: string;
  owner: string;
  lastDeployedAt: string;
  riskTier: string;
  tags: string[];
  metrics: {
    totalPredictions: number;
    errorRate: number;
    avgLatencyMs: number;
    driftScore: number;
  };
}

@Component({
  standalone: true,
  selector: 'app-overview-page',
  imports: [
    MatCardModule,
    MatDividerModule,
    MatChipsModule,
    MatIconModule,
    AsyncPipe,
    DatePipe,
    DecimalPipe,
    PercentPipe,
    TitleCasePipe,
    DriftColorPipe,
    ErrorRateColorPipe,
  ],
  templateUrl: './overview-page.component.html',
  styleUrl: './overview-page.component.scss',
})
export class OverviewPageComponent {
  private readonly modelService = inject(ModelService);
  private readonly metricsService = inject(MetricsService);
  private readonly modelContext = inject(ModelContextStore);
  private readonly destroyRef = inject(DestroyRef);

  private readonly modelId = 'credit-risk-v3';

  private readonly viewStateSignal = signal<LoadState<OverviewViewModel>>({
    status: 'loading',
  });

  readonly viewState = toObservable(this.viewStateSignal);

  constructor() {
    combineLatest([
      this.modelService
        .getModel(this.modelId)
        .pipe(tap((model) => this.modelContext.setModelId(model.id))),
      this.metricsService.getMetrics(),
    ])
      .pipe(
        map(([model, metrics]) => this.buildViewModel(model, metrics)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (viewModel) => this.viewStateSignal.set({ status: 'loaded', data: viewModel }),
        error: (error) => this.viewStateSignal.set({ status: 'error', error }),
      });
  }

  private buildViewModel(model: Model, metrics: ModelMetrics): OverviewViewModel {
    return {
      modelName: `${model.name}–${model.version}`,
      modelVersion: model.version,
      owner: model.owner,
      lastDeployedAt: model.lastDeployedAt,
      riskTier: model.riskTier,
      tags: model.tags ?? [],
      metrics: {
        totalPredictions: metrics.agg24h.totalPredictions,
        errorRate: metrics.agg24h.errorRate,
        avgLatencyMs: metrics.agg24h.avgLatencyMs,
        driftScore: metrics.agg24h.driftScore,
      },
    };
  }
}
