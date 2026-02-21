export class StorageService<T> {
  constructor(
    private readonly key: string,
    private readonly defaultValue: T,
  ) {}

  async get(): Promise<T> {
    const result = await chrome.storage.local.get([this.key]);
    return (result[this.key] as T) ?? this.defaultValue;
  }

  async set(value: T): Promise<void> {
    await chrome.storage.local.set({ [this.key]: value });
  }

  async update(partial: Partial<T>): Promise<void> {
    const current = await this.get();
    const updated = { ...current, ...partial };
    await this.set(updated);
  }

  async remove(): Promise<void> {
    await chrome.storage.local.remove(this.key);
  }
}
