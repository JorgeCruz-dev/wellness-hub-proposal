/**
 * Tiny document store on top of sessionStorage.
 * Each collection is one JSON array under `wellness:<name>`. Every browser tab starts from the seed data,
 * so demos never show leftovers. Swap `storage` for localStorage to keep data between visits.
 */
const PREFIX = 'wellness:';
const storage: Storage = globalThis.sessionStorage;

export type Entity = { id: string };

export type Collection<T extends Entity> = {
  all(): T[];
  find(id: string): T | undefined;
  insert(item: T): T;
  replace(id: string, item: T): T | undefined;
  remove(id: string): boolean;
};

const seeds = new Map<string, () => Entity[]>();

export function collection<T extends Entity>(name: string, seed: () => T[]): Collection<T> {
  const key = PREFIX + name;
  seeds.set(key, seed);

  const read = (): T[] => {
    const raw = storage.getItem(key);
    if (raw === null) {
      const initial = seed();
      storage.setItem(key, JSON.stringify(initial));
      return structuredClone(initial);
    }
    return JSON.parse(raw) as T[];
  };
  const write = (items: T[]) => storage.setItem(key, JSON.stringify(items));

  return {
    all: read,
    find: (id) => read().find((item) => item.id === id),
    insert(item) {
      write([...read(), item]);
      return item;
    },
    replace(id, item) {
      const items = read();
      const index = items.findIndex((existing) => existing.id === id);
      if (index === -1) return undefined;
      items[index] = item;
      write(items);
      return item;
    },
    remove(id) {
      const items = read();
      const next = items.filter((item) => item.id !== id);
      write(next);
      return next.length !== items.length;
    },
  };
}

/** Clears every collection; each one reseeds on its next read. Used by the "Reset demo data" button. */
export function resetDemoData() {
  for (const key of Object.keys(storage)) {
    if (key.startsWith(PREFIX) && key !== `${PREFIX}session` && key !== `${PREFIX}locale`) storage.removeItem(key);
  }
}

export const newId = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
