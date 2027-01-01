// Pipe a non-overlapping Railway JSONL export into node --import tsx scripts/entry-summary.ts
import { createInterface } from 'node:readline';
import { valid } from '../lib/entry-events';
const counts = new Map<string, number>();
async function summarize() {
  for await (const line of createInterface({ input: process.stdin })) {
    try {
      const row = JSON.parse(line);
      const v = row.attributes?.category
        ? row.attributes
        : typeof row.message === 'string'
          ? JSON.parse(row.message)
          : row;
      const { category, date, entry, event, source, medium, campaign } = v;
      if (
        category !== 'entry_live' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !valid([entry, event, '0'.repeat(32), 'live', source, medium, campaign])
      )
        continue;
      const key = [date, entry, source, medium, campaign, event].join(',');
      counts.set(key, (counts.get(key) || 0) + 1);
    } catch {}
  }
  console.log('utc_date,entry,source,medium,campaign,event,count');
  for (const [key, n] of [...counts].sort()) console.log(key + ',' + n);
}
void summarize();
