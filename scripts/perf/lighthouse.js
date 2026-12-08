// Вимірювання Lighthouse: продуктивність, доступність, найкращі практики й SEO ключових сторінок
// у двох режимах: mobile (типові налаштування Lighthouse) і desktop.
// Застосунок має бути вже запущений. Chrome запускає той самий chrome-launcher, що й Lighthouse CLI,
// з Chromium із кешу Playwright (або з шляху в CHROME_PATH). Запуск з кореня проєкту:
//   npm run perf:lighthouse -- http://localhost:7860 perf-results/lighthouse
//   npm run perf:lighthouse -- http://localhost:7860 perf-results/lighthouse --preset mobile --page /recipes
// Результати: <папка>/<режим>-<сторінка>.report.json і .report.html, summary.json та summary.csv.
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import lighthouse, { desktopConfig } from 'lighthouse';

const DEFAULT_PAGES = ['/', '/recipes', '/recipes/borshch-ukrainskyi', '/what-to-cook'];
const ALL_PRESETS = ['mobile', 'desktop'];

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    preset: { type: 'string' },
    page: { type: 'string', multiple: true },
  },
});

const baseUrl = (positionals[0] ?? 'http://localhost:7860').replace(/\/+$/, '');
const outDir = positionals[1] ?? 'perf-results/lighthouse';
// "recipes" -> "/recipes"
const pages = (values.page?.length ? values.page : DEFAULT_PAGES).map((path) =>
  path.startsWith('/') ? path : `/${path}`,
);

if (values.preset && !ALL_PRESETS.includes(values.preset)) {
  console.error(`Невідомий режим "${values.preset}": допустимі mobile або desktop`);
  process.exit(1);
}
const presets = values.preset ? [values.preset] : ALL_PRESETS;

// "/" -> home, "/recipes" -> recipes, "/recipes/borshch-ukrainskyi" -> recipe-borshch-ukrainskyi
function fileName(path) {
  const name = path.split('/').filter(Boolean).join('-');
  return name.replace(/^recipes-/, 'recipe-') || 'home';
}

const round = (value, digits = 0) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

// Якщо Lighthouse не порахував оцінку чи метрику, повертаємо null, а не 0
const score = (category) => (category?.score == null ? null : round(category.score * 100));

const metric = (audit, digits) =>
  audit?.numericValue == null ? null : round(audit.numericValue, digits);

function toRow(preset, path, lhr) {
  return {
    preset,
    page: path,
    url: lhr.finalDisplayedUrl,
    performance: score(lhr.categories.performance),
    accessibility: score(lhr.categories.accessibility),
    bestPractices: score(lhr.categories['best-practices']),
    seo: score(lhr.categories.seo),
    lcpMs: metric(lhr.audits['largest-contentful-paint']),
    tbtMs: metric(lhr.audits['total-blocking-time']),
    cls: metric(lhr.audits['cumulative-layout-shift'], 3),
  };
}

function toCsv(rows) {
  const header = 'preset,page,performance,accessibility,best_practices,seo,lcp_ms,tbt_ms,cls';
  const lines = rows.map((row) =>
    [
      row.preset,
      row.page,
      row.performance,
      row.accessibility,
      row.bestPractices,
      row.seo,
      row.lcpMs,
      row.tbtMs,
      row.cls,
    ]
      .map((value) => value ?? 'null')
      .join(','),
  );
  return `${[header, ...lines].join('\n')}\n`;
}

await mkdir(outDir, { recursive: true });

const rows = [];
let failed = false;
let lighthouseVersion = null;
let chromeVersion = null;

// chrome-launcher іде в комплекті з пакетом lighthouse і саме його використовує сам Lighthouse,
// тому беремо його звідти, а не з кореня node_modules
const requireFromLighthouse = createRequire(createRequire(import.meta.url).resolve('lighthouse'));
const chromeLauncher = await import(
  pathToFileURL(requireFromLighthouse.resolve('chrome-launcher')).href
);

// Один браузер на всі вимірювання: Lighthouse сам очищає сховище й відкриває чисту вкладку
// для кожного запуску
const chrome = await chromeLauncher.launch({
  chromePath: process.env.CHROME_PATH || chromium.executablePath(),
  chromeFlags: ['--headless'],
});
console.log(`Chrome запущено (порт ${chrome.port})`);

try {
  for (const preset of presets) {
    for (const path of pages) {
      const url = `${baseUrl}${path}`;
      console.log(`Lighthouse: ${preset} ${path}`);
      try {
        const result = await lighthouse(
          url,
          {
            port: chrome.port,
            logLevel: 'error',
            output: ['json', 'html'],
            onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
          },
          preset === 'desktop' ? desktopConfig : undefined,
        );
        const { lhr, report } = result;
        const base = `${outDir}/${preset}-${fileName(path)}.report`;
        await writeFile(`${base}.json`, report[0]);
        await writeFile(`${base}.html`, report[1]);

        lighthouseVersion = lhr.lighthouseVersion;
        chromeVersion = lhr.environment.hostUserAgent.match(/Chrome\/([\d.]+)/)?.[1] ?? null;

        if (lhr.runtimeError) {
          failed = true;
          console.error(`Помилка Lighthouse (${preset} ${path}): ${lhr.runtimeError.message}`);
          continue;
        }
        const row = toRow(preset, path, lhr);
        const missing = Object.keys(row).filter((field) => row[field] === null);
        if (missing.length > 0) {
          failed = true;
          console.error(`Lighthouse не порахував (${preset} ${path}): ${missing.join(', ')}`);
        }
        rows.push(row);
      } catch (error) {
        failed = true;
        console.error(`Не вдалося виміряти (${preset} ${path}): ${error.message}`);
      }
    }
  }
} finally {
  chrome.kill();
}

const summary = {
  meta: {
    date: new Date().toISOString(),
    lighthouseVersion,
    chromeVersion,
    baseUrl,
    presets,
    pages,
  },
  results: rows,
};
await writeFile(`${outDir}/summary.json`, `${JSON.stringify(summary, null, 2)}\n`);
await writeFile(`${outDir}/summary.csv`, toCsv(rows));

console.table(rows, [
  'preset',
  'page',
  'performance',
  'accessibility',
  'bestPractices',
  'seo',
  'lcpMs',
  'tbtMs',
  'cls',
]);
console.log(`Результати збережено в ${outDir}`);

if (failed) process.exit(1);
