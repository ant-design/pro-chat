export interface LongMemoryOptions {
  db_path?: string;
  store?: 'sqlite';
  tenant_id?: string;
  user_id: string;
}

export interface LongMemoryIngestPayload {
  text: string;
}

export interface LongMemoryRecallPayload {
  mode?: 'strict';
  text: string;
}

export interface LongMemoryProvider {
  close: () => Promise<void>;
  ingest: (payload: LongMemoryIngestPayload) => Promise<unknown>;
  recall: (payload: LongMemoryRecallPayload) => Promise<unknown>;
}

export const createLongMemoryProvider = async (
  options: LongMemoryOptions,
): Promise<LongMemoryProvider> => {
  const { createMemory } = await import('longmemory');

  const { user_id, ...config } = options;
  const memory = await createMemory({
    ...config,
    ...(config.db_path && !config.store ? { store: 'sqlite' as const } : {}),
    user_id,
  });

  return {
    close: async () => {
      await memory.close();
    },
    ingest: async ({ text }) => {
      return memory.ingest({ text, user_id });
    },
    recall: async ({ text, mode = 'strict' }) => {
      return memory.recall({ text, mode });
    },
  };
};
