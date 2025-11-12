import { Component, DestroyRef, Signal, computed, inject, signal } from '@angular/core';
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
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Observable, map, switchMap, tap, of } from 'rxjs';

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
    MatFormFieldModule,
    MatInputModule,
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
  readonly groupHeaderColumns = ['groupPrediction', 'groupInput', 'groupOutcome'];

  private readonly pageSignal = signal(1);
  private readonly searchSignal = signal('');
  private readonly cacheSignal = signal<Record<number, Prediction[]>>({});
  private readonly stateSignal = signal<PredictionViewState>({
    status: 'loading',
    data: [],
    page: 1,
  });
  private readonly hasMoreSignal = signal(true);

  readonly stateStream = toObservable(this.stateSignal);
  readonly isFirstPage = computed(() => this.pageSignal() === 1);
  readonly hasMore = computed(() => this.hasMoreSignal());
  readonly searchQuery = computed(() => this.searchSignal().trim().toLowerCase());
  readonly filteredData: Signal<Prediction[]> = computed(() => {
    const state = this.stateSignal();
    const query = this.searchQuery();

    if (!query) {
      return state.data;
    }

    return state.data.filter((prediction) =>
      [
        prediction.id,
        prediction.timestamp,
        prediction.decision,
        prediction.score.toString(),
        prediction.inputSummary,
        prediction.inputFeatures['age'],
        prediction.inputFeatures['annual_income_k'],
        prediction.inputFeatures['num_open_loans'],
        prediction.inputFeatures['num_delinquencies_24m'],
        prediction.inputFeatures['debt_to_income'],
        prediction.inputFeatures['loan_amount_k'],
      ]
        .filter((value) => value !== undefined && value !== null)
        .some((value) => value.toString().toLowerCase().includes(query))
    );
  });

  selectedPrediction?: Prediction;

  constructor() {
    toObservable(this.pageSignal)
      .pipe(
        tap((page) => {
          const cached = this.cacheSignal()[page];
          if (cached) {
            this.stateSignal.set({ status: 'loaded', page, data: cached });
          } else {
            this.stateSignal.update((state) => ({ ...state, status: 'loading', page }));
          }
        }),
        switchMap((page) => {
          const cached = this.cacheSignal()[page];
          if (cached) {
            return of({ predictions: cached, page, fromCache: true });
          }
          return this.predictionsService
            .list(this.modelId, page, this.pageSize)
            .pipe(map((predictions) => ({ predictions, page, fromCache: false })));
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ predictions, page, fromCache }) => {
          if (!fromCache) {
            this.cacheSignal.update((cache) => ({
              ...cache,
              [page]: predictions,
            }));
          }
          this.stateSignal.set({ status: 'loaded', page, data: predictions });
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

  updateSearch(value: string): void {
    this.searchSignal.set(value);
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
    this.pageSignal.update((page) => Math.max(1, page - 1));
  }

  clearCache(): void {
    this.cacheSignal.set({});
  }
}
