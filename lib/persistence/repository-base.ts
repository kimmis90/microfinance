import { UnitOfWorkEntry } from './types';

export abstract class BaseRepository<T extends { id: string }> {
  protected abstract entities: Map<string, T>;

  async findById(id: string): Promise<T | null> {
    return this.entities.get(id) ?? null;
  }

  async save(entity: T): Promise<T> {
    this.entities.set(entity.id, { ...entity });
    return { ...entity };
  }

  async remove(id: string): Promise<void> {
    this.entities.delete(id);
  }

  async all(): Promise<T[]> {
    return Array.from(this.entities.values());
  }
}

export class UnitOfWork {
  private readonly entries: Map<string, UnitOfWorkEntry<{ id: string }>> = new Map();

  registerNew<T extends { id: string }>(entity: T) {
    this.entries.set(entity.id, { entity, state: 'new' });
  }

  registerDirty<T extends { id: string }>(entity: T) {
    this.entries.set(entity.id, { entity, state: 'dirty' });
  }

  registerRemoved<T extends { id: string }>(entity: T) {
    this.entries.set(entity.id, { entity, state: 'removed' });
  }

  getEntries() {
    return Array.from(this.entries.values());
  }

  clear() {
    this.entries.clear();
  }
}
