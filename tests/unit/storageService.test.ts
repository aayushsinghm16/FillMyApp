import { describe, it, expect, beforeEach } from 'vitest';
import { resetChromeStore } from '../setup/chrome-mock';
import { StorageService } from '@shared/storage/storageService';

interface TestData {
  name: string;
  value: number;
}

describe('StorageService', () => {
  const STORAGE_KEY = 'testData';
  let service: StorageService<TestData>;
  const defaultValue: TestData = { name: '', value: 0 };

  beforeEach(() => {
    resetChromeStore();
    service = new StorageService<TestData>(STORAGE_KEY, defaultValue);
  });

  it('returns the default value when storage is empty', async () => {
    const result = await service.get();
    expect(result).toEqual(defaultValue);
  });

  it('saves and retrieves data', async () => {
    const testData: TestData = { name: 'test', value: 42 };
    await service.set(testData);
    const result = await service.get();
    expect(result).toEqual(testData);
  });

  it('updates a partial value', async () => {
    await service.set({ name: 'original', value: 10 });
    await service.update({ value: 20 });
    const result = await service.get();
    expect(result).toEqual({ name: 'original', value: 20 });
  });

  it('removes data from storage', async () => {
    await service.set({ name: 'test', value: 1 });
    await service.remove();
    const result = await service.get();
    expect(result).toEqual(defaultValue);
  });

  it('calls chrome.storage.local.get with the correct key', async () => {
    await service.get();
    expect(chrome.storage.local.get).toHaveBeenCalledWith([STORAGE_KEY]);
  });

  it('calls chrome.storage.local.set with the correct key-value pair', async () => {
    const data = { name: 'test', value: 5 };
    await service.set(data);
    expect(chrome.storage.local.set).toHaveBeenCalledWith({ [STORAGE_KEY]: data });
  });

  it('calls chrome.storage.local.remove with the correct key', async () => {
    await service.remove();
    expect(chrome.storage.local.remove).toHaveBeenCalledWith(STORAGE_KEY);
  });
});

describe('StorageService with array data', () => {
  const STORAGE_KEY = 'items';
  let service: StorageService<string[]>;

  beforeEach(() => {
    resetChromeStore();
    service = new StorageService<string[]>(STORAGE_KEY, []);
  });

  it('saves and retrieves arrays', async () => {
    const items = ['a', 'b', 'c'];
    await service.set(items);
    const result = await service.get();
    expect(result).toEqual(items);
  });

  it('replaces the entire array on set', async () => {
    await service.set(['old']);
    await service.set(['new1', 'new2']);
    const result = await service.get();
    expect(result).toEqual(['new1', 'new2']);
  });
});
