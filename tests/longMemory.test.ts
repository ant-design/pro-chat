// @vitest-environment node
import { createLongMemoryProvider } from '@/longMemory';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

type RecallResult = {
  context: {
    text: string;
  };
};

describe('LongMemory provider', () => {
  it('ingests and recalls through the optional longmemory adapter', async () => {
    const memory = await createLongMemoryProvider({ user_id: 'alice' });

    try {
      await memory.ingest({ text: 'I prefer TypeScript' });

      const result = (await memory.recall({
        text: 'What language?',
        mode: 'strict',
      })) as RecallResult;

      expect(result.context.text).toContain('TypeScript');
    } finally {
      await memory.close();
    }
  });

  it('defaults db_path to sqlite and isolates memories by user', async () => {
    const directory = mkdtempSync(join(tmpdir(), 'pro-chat-longmemory-'));
    const db_path = join(directory, 'memory.db');

    try {
      const alice = await createLongMemoryProvider({ db_path, user_id: 'alice' });

      try {
        await alice.ingest({ text: 'I prefer TypeScript' });
      } finally {
        await alice.close();
      }

      const bob = await createLongMemoryProvider({ db_path, user_id: 'bob' });

      try {
        const result = (await bob.recall({
          text: 'What language?',
          mode: 'strict',
        })) as RecallResult;

        expect(result.context.text).not.toContain('TypeScript');
      } finally {
        await bob.close();
      }

      const reopened = await createLongMemoryProvider({ db_path, user_id: 'alice' });

      try {
        const result = (await reopened.recall({
          text: 'What language?',
          mode: 'strict',
        })) as RecallResult;

        expect(result.context.text).toContain('TypeScript');
      } finally {
        await reopened.close();
      }
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
