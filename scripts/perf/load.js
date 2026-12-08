// Навантажувальний тест пошуку рецептів (GET /api/recipes) бібліотекою autocannon.
// Застосунок має бути вже запущений. Запуск з кореня проєкту:
//   npm run perf:load -- http://localhost:7860 perf-results/load
//   npm run perf:load -- http://localhost:7860 perf-results/load --duration 10 --connections 10,50
// Результати: <папка>/load-c<N>.json для кожної кількості з’єднань, summary.json та summary.csv.
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
import autocannon from 'autocannon';

const require = createRequire(import.meta.url);
const autocannonVersion = require('autocannon/package.json').version;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    duration: { type: 'string', default: '10' },
    connections: { type: 'string', default: '10,50' },
  },
});

const baseUrl = (positionals[0] ?? 'http://localhost:7860').replace(/\/+$/, '');
const outDir = positionals[1] ?? 'perf-results/load';
const durationSec = Number(values.duration);
const connectionCounts = values.connections.split(',').map(Number);

if (!(durationSec > 0) || connectionCounts.some((count) => !(count > 0))) {
  console.error('--duration має бути додатним числом, --connections: список чисел через кому');
  process.exit(1);
}

const query = new URLSearchParams({ q: 'суп', maxTime: '90', sort: 'rating', limit: '12' });
const path = `/api/recipes?${query}`;
const url = `${baseUrl}${path}`;

await mkdir(outDir, { recursive: true });

// Один пробний запит: перевіряємо, що пошук відповідає і знаходить рецепти
try {
  const response = await fetch(url);
  if (response.status !== 200) throw new Error(`статус ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.items) || data.items.length === 0) throw new Error('порожній items');
  console.log(`Пробний запит: 200, знайдено рецептів: ${data.total}`);
} catch (error) {
  console.error(`Пробний запит не вдався: ${error.message}`);
  process.exit(1);
}

const rows = [];
let failed = false;

for (const connections of connectionCounts) {
  console.log(`autocannon: ${connections} з’єднань, ${durationSec} с`);
  const result = await autocannon({ url, connections, duration: durationSec });
  await writeFile(`${outDir}/load-c${connections}.json`, `${JSON.stringify(result, null, 2)}\n`);

  rows.push({
    connections,
    requestsTotal: result.requests.total,
    requestsSent: result.requests.sent,
    reqPerSecAvg: result.requests.average,
    latencyAvgMs: result.latency.average,
    latencyP50Ms: result.latency.p50,
    latencyP975Ms: result.latency.p97_5,
    latencyP99Ms: result.latency.p99,
    errors: result.errors,
    timeouts: result.timeouts,
    non2xx: result.non2xx,
    throughputAvgBytes: result.throughput.average,
  });
  if (result.errors > 0 || result.timeouts > 0 || result.non2xx > 0) failed = true;
}

const summary = {
  meta: { date: new Date().toISOString(), autocannonVersion, baseUrl, path, durationSec },
  results: rows,
};
await writeFile(`${outDir}/summary.json`, `${JSON.stringify(summary, null, 2)}\n`);

const header =
  'connections,req_per_sec_avg,latency_p50_ms,latency_p97_5_ms,latency_p99_ms,errors,timeouts,non_2xx,requests_total';
const lines = rows.map((row) =>
  [
    row.connections,
    row.reqPerSecAvg,
    row.latencyP50Ms,
    row.latencyP975Ms,
    row.latencyP99Ms,
    row.errors,
    row.timeouts,
    row.non2xx,
    row.requestsTotal,
  ].join(','),
);
await writeFile(`${outDir}/summary.csv`, `${[header, ...lines].join('\n')}\n`);

console.table(rows);
console.log(`Результати збережено в ${outDir}`);

if (failed) {
  console.error('Були помилки, таймаути або відповіді не 2xx');
  process.exit(1);
}
