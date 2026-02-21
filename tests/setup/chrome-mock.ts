const store: Record<string, unknown> = {};

const storageMock = {
  local: {
    get: vi.fn((keys: string | string[] | null) => {
      if (keys === null) return Promise.resolve({ ...store });
      const keyList = typeof keys === 'string' ? [keys] : keys;
      const result: Record<string, unknown> = {};
      for (const key of keyList) {
        if (key in store) result[key] = store[key];
      }
      return Promise.resolve(result);
    }),
    set: vi.fn((items: Record<string, unknown>) => {
      Object.assign(store, items);
      return Promise.resolve();
    }),
    remove: vi.fn((keys: string | string[]) => {
      const keyList = typeof keys === 'string' ? [keys] : keys;
      for (const key of keyList) delete store[key];
      return Promise.resolve();
    }),
    clear: vi.fn(() => {
      for (const key of Object.keys(store)) delete store[key];
      return Promise.resolve();
    }),
    onChanged: {
      addListener: vi.fn(),
      removeListener: vi.fn(),
      hasListener: vi.fn(() => false),
    },
  },
};

const runtimeMock = {
  sendMessage: vi.fn(),
  onMessage: {
    addListener: vi.fn(),
    removeListener: vi.fn(),
    hasListener: vi.fn(() => false),
  },
  onInstalled: {
    addListener: vi.fn(),
  },
  getURL: vi.fn((path: string) => `chrome-extension://mock-id/${path}`),
  openOptionsPage: vi.fn(),
};

const tabsMock = {
  query: vi.fn(() => Promise.resolve([{ id: 1, url: 'https://example.com' }])),
  sendMessage: vi.fn(),
  create: vi.fn(),
};

export const chromeMock = {
  storage: storageMock,
  runtime: runtimeMock,
  tabs: tabsMock,
};

export function resetChromeStore() {
  for (const key of Object.keys(store)) delete store[key];
  vi.clearAllMocks();
}
