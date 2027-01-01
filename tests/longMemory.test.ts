// @vitest-environment node
import { createLongMemoryProvider } from '@/ProChat/store/longMemory';
import { describe, expect, it } from 'vitest';

describe('LongMemory provider', () => {
  it('ingests and recalls through the optional longmemory adapter', async () => {
    const memory = await createLongMemoryProvider();

    try {
      await memory.ingest({ text: 'I prefer TypeScript', user_id: 'alice' });

      const result = await memory.recall({ text: 'What language?', mode: 'strict' });

      expect(result).toBeTruthy();
    } finally {
      await memory.close();
    }
  });
});
