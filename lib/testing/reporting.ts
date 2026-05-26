export type TestResult = {
  id: string;
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  startedAt: string;
  finishedAt?: string;
  error?: string;
  metadata?: Record<string, unknown>;
};

export type FailureSummary = {
  total: number;
  failed: number;
  failures: Array<{ id: string; name: string; error: string }>;
};

export class TestReporter {
  private results: TestResult[] = [];

  add(result: TestResult) {
    this.results.push(result);
  }

  summary(): FailureSummary {
    const failed = this.results.filter((r) => r.status === 'failed');
    return { total: this.results.length, failed: failed.length, failures: failed.map((f) => ({ id: f.id, name: f.name, error: f.error ?? 'unknown' })) };
  }

  getResults() {
    return [...this.results];
  }
}
