// Simple in-memory idempotency store for integration tests
export class IdempotencyStore {
  private keys = new Map<string, any>();

  get(key: string) {
    return this.keys.get(key);
  }

  set(key: string, value: any) {
    this.keys.set(key, value);
  }

  has(key: string) {
    return this.keys.has(key);
  }

  clear() {
    this.keys.clear();
  }
}

export const idempotency = new IdempotencyStore();
