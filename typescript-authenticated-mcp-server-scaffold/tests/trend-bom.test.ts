import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { queryAirfareTrends } from '../src/trends.js';

for (const [suffix, delimiter] of [['csv', ','], ['tsv', '\t']]) {
  for (const prefix of ['', '\uFEFF']) {
    test(`filters ${suffix} by the first column ${prefix ? 'with' : 'without'} a UTF-8 BOM`, async t => {
      const dir = await mkdtemp(join(tmpdir(), 'airfare-'));
      t.after(() => rm(dir, { recursive: true, force: true }));
      await writeFile(
        join(dir, `trends.${suffix}`),
        `${prefix}snapshot_date${delimiter}route\n` +
          `2025-10-06${delimiter}JFK-LAX\n` +
          `2024-09-08${delimiter}SFO-SEA\n`
      );

      const result = await queryAirfareTrends(dir, { snapshotDate: '2025-10-06' });
      assert.equal(result.matched_rows, 1);
      assert.equal(result.rows[0].route, 'JFK-LAX');
    });
  }
}
