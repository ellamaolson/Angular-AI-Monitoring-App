export interface MetricSeriesPoint {
  ts: string;
  accuracy: number;
  latencyMs: number;
}

export interface MetricsAggregate24h {
  totalPredictions: number;
  errorRate: number;
  avgLatencyMs: number;
  driftScore: number;
}

export interface ModelMetrics {
  modelId: string;
  agg24h: MetricsAggregate24h;
  series: MetricSeriesPoint[];
}
