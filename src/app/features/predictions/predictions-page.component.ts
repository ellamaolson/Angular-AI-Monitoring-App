import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  AsyncPipe,
  DatePipe,
  DecimalPipe,
  KeyValuePipe,
  LowerCasePipe,
  SlicePipe,
} from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { map, switchMap, tap } from 'rxjs';

import { PredictionsService } from '../../core/services';
import { Prediction } from '../../core/models';

interface PredictionViewState {
  status: 'loading' | 'loaded' | 'error';
  data: Prediction[];
  page: number;
}

@Component({
  standalone: true,
  selector: 'app-predictions-page',
  templateUrl: './predictions-page.component.html',
  styleUrl: './predictions-page.component.scss',
  imports: [
    MatTableModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatSidenavModule,
    AsyncPipe,
    DatePipe,
    DecimalPipe,
    KeyValuePipe,
    LowerCasePipe,
    SlicePipe,
  ],
})
export class PredictionsPageComponent {
  private readonly predictionsService = inject(PredictionsService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly modelId = 'credit-risk-v3';
  readonly pageSize = 10;
  readonly inputSummaryColumns = [
    'age',
    'income',
    'openLoans',
    'delinquencies',
    'dti',
    'loanAmount',
  ];
  readonly displayedColumns = [
    'id',
    'timestamp',
    ...this.inputSummaryColumns,
    'score',
    'decision',
    'latencyMs',
  ];

  private readonly pageSignal = signal(1);
  private readonly stateSignal = signal<PredictionViewState>({
    status: 'loading',
    data: [],
    page: 1,
  });
  private readonly hasMoreSignal = signal(true);

  readonly stateStream = toObservable(this.stateSignal);
  readonly isFirstPage = computed(() => this.pageSignal() === 1);
  readonly hasMore = computed(() => this.hasMoreSignal());

  selectedPrediction?: Prediction;

  constructor() {
    toObservable(this.pageSignal)
      .pipe(
        tap((page) =>
          this.stateSignal.update((state) => ({
            ...state,
            status: 'loading',
            page,
          }))
        ),
        switchMap((page) =>
          this.predictionsService
            .list(this.modelId, page, this.pageSize)
            .pipe(map((predictions) => ({ predictions, page })))
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ predictions, page }) => {
          this.stateSignal.set({
            status: 'loaded',
            page,
            data: predictions,
          });
          this.hasMoreSignal.set(predictions.length === this.pageSize);
        },
        error: () => {
          this.stateSignal.update((state) => ({ ...state, status: 'error' }));
        },
      });
  }

  trackById(_: number, prediction: Prediction): string {
    return prediction.id;
  }

  onSelectPrediction(prediction: Prediction): void {
    this.selectedPrediction = prediction;
  }

  onCloseDetails(): void {
    this.selectedPrediction = undefined;
  }

  nextPage(): void {
    if (!this.hasMore()) {
      return;
    }
    this.pageSignal.update((page) => page + 1);
  }

  previousPage(): void {
    if (this.pageSignal() === 1) {
      return;
    }
    this.pageSignal.update((page) => page - 1);
  }
}
