import { Component, DestroyRef, inject, signal } from '@angular/core';
import { AsyncPipe, DatePipe, DecimalPipe, PercentPipe, TitleCasePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { combineLatest, map } from 'rxjs';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';

import { MetricsService, ModelService } from '../../core/services';
import { Model, ModelMetrics } from '../../core/models';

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
    driftColor: 'low' | 'medium' | 'high';
    errorRateColor: 'low' | 'medium' | 'high';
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
  ],
  templateUrl: './overview-page.component.html',
  styleUrl: './overview-page.component.scss',
})
export class OverviewPageComponent {
  private readonly modelService = inject(ModelService);
  private readonly metricsService = inject(MetricsService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly modelId = 'credit-risk-v3';

  private readonly viewStateSignal = signal<LoadState<OverviewViewModel>>({
    status: 'loading',
  });

  readonly viewState = toObservable(this.viewStateSignal);

  constructor() {
    combineLatest([
      this.modelService.getModel(this.modelId),
      this.metricsService.getMetricsForModel(this.modelId),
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
        driftColor: this.getDriftColor(metrics.agg24h.driftScore),
        errorRateColor: this.getErrorRateColor(metrics.agg24h.errorRate),
      },
    };
  }

  private getDriftColor(score: number): 'low' | 'medium' | 'high' {
    if (score < 0.3) {
      return 'low';
    }
    if (score < 0.6) {
      return 'medium';
    }
    return 'high';
  }

  private getErrorRateColor(rate: number): 'low' | 'medium' | 'high' {
    if (rate < 0.2) {
      return 'low';
    }
    if (rate < 0.4) {
      return 'medium';
    }
    return 'high';
  }
}
