import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch: true });
const analyzer = '/tools/obd2-log-analyzer';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const input = (page: Page, run: 'A' | 'B') => page.getByLabel(run === 'A' ? 'Choose CSV log' : 'Choose Run B CSV log', { exact: true });
const select = (page: Page, run: 'A' | 'B') => page.getByLabel('Phase region ' + run, { exact: true });
const demo = async (page: Page) => {
  await page.goto(analyzer);
  await page.evaluate(async () => { await document.fonts.ready; });
  await expect(button(page, 'Explore demo')).toBeEnabled();
  await button(page, 'Explore demo').click();
  await expect(button(page, 'Analyze log')).toBeEnabled();
  await button(page, 'Analyze log').click();
  await expect(select(page, 'A')).toBeVisible();
};
async function match(page: Page) {
  await page.goto(analyzer);
  for (const run of ['A', 'B'] as const) {
    if (run === 'B') {
      await page.getByText('A/B comparison', { exact: true }).click();
      await expect(page.locator('.drive-advanced').first()).toHaveJSProperty('open', true);
    }
    await expect(input(page, run)).toBeVisible();
    await expect(input(page, run)).toBeEnabled();
    await input(page, run).setInputFiles('tests/obd/fixtures/v3/synthetic-' + (run === 'A' ? 'baseline' : 'comparison') + '.csv');
    await button(page, 'Analyze log').click();
    const phase = select(page, run);
    await expect(phase).toBeEnabled();
    await phase.selectOption({ label: 'cruise · 35–55 s (20 s)' });
    await expect(phase.locator('option:checked')).toHaveText('cruise · 35–55 s (20 s)');
    await expect(page.getByTestId('region-' + run)).toContainText('cruise · 35–55 s');
  }
  await button(page, 'Compare selected regions').click();
  await expect(page.locator('.drive-match')).toHaveText('GOOD MATCH');
  await page.getByLabel('Comparison signal').selectOption('ltft-bank-1');
  await button(page, 'Show side-by-side traces').click();
  await expect(page.locator('.drive-plot figcaption')).toHaveText(['Run A · % · 41 samples', 'Run B · % · 41 samples']);
}

test('Inspect follows the whole idle phase after a gap, playback, zoom, pan and reset', async ({ page }) => {
  await demo(page);
  await page.locator('.obd-events button').first().click();
  await select(page, 'A').selectOption({ label: 'idle · 31.4–59.9 s (28.5 s)' });
  for (const action of ['Play', 'Zoom in', 'Pan later', 'Reset']) {
    await button(page, action).click();
    if (action === 'Pan later') await expect(page.locator('.timeline-bounds')).toContainText('Show cursor');
    await button(page, 'Inspect this phase in Run A').click();
    await expect(page.locator('.obd-explorer')).toBeFocused();
    await expect(page.locator('.obd-chart').first()).toBeInViewport();
    await expect(page.getByLabel('Cursor time')).toHaveText('00:31.4');
    await expect(button(page, 'Play')).toBeVisible();
    await expect(page.locator('.timeline-bounds')).toContainText('Visible timeline · 00:31.4–00:59.9');
    await expect(page.locator('.obd-chart-stats').first()).toContainText('286 samples in view');
    await expect(page.locator('.obd-chart-stats').first()).toContainText('850.02');
  }
  await button(page, 'Zoom in').click();
  await expect(page.locator('.timeline-bounds')).toContainText('Selected phase · 00:31.4–00:59.9');
  await page.getByLabel('Evidence scope').selectOption('timeline');
  await expect(page.locator('.capture-preview')).toContainText('Timeline only');
  await button(page, 'Capture current evidence').click();
  await expect(page.getByTestId('notebook-evidence')).toBeVisible();
  await expect(page.getByTestId('notebook-evidence')).not.toContainText('Captured numeric summaries');
});

test('LTFT is opt-in and historical evidence survives an incompatible new comparison and reload', async ({ page }) => {
  await match(page);
  const active = page.locator('.current-comparison');
  await expect(active).toContainText('Median A 10.8 → B 4.3 %');
  await expect(active).toContainText('-6.5 percentage points');
  const optIn = page.getByRole('checkbox', { name: /Include LTFT/ });
  const snapshot = page.getByTestId('notebook-evidence').first();
  await expect(optIn).not.toBeChecked();
  await button(page, 'Capture current evidence').click();
  await expect(snapshot).not.toContainText('LTFT');
  await optIn.check();
  await expect(page.locator('.capture-preview')).toContainText('8/16');
  await button(page, 'Capture current evidence').click();
  await expect(snapshot).toContainText('-6.5 percentage points');
  await expect(page.locator('.obd-signal-list input:checked')).toHaveCount(3);
  await select(page, 'B').selectOption({ label: 'idle · 10–20.5 s (10.5 s)' });
  await expect(page.getByTestId('comparison-result')).toHaveCount(0);
  await button(page, 'Compare selected regions').click();
  await expect(page.locator('.drive-match')).toHaveText('CONDITIONS DIFFER');
  await expect(page.locator('.drive-result article, .drive-plot, .capture-preview input')).toHaveCount(0);
  await expect(snapshot).toContainText('GOOD MATCH');
  await page.getByLabel('Observation', { exact: true }).fill('Comparison at cruise');
  await button(page, 'Save note').click();
  await expect(page.getByTestId('notebook-record')).toHaveCount(1);
  await page.reload();
  await page.getByText('All saved details', { exact: true }).click();
  await snapshot.getByText('Captured comparison: GOOD MATCH').click();
  await expect(snapshot).toContainText('median A 10.8, B 4.3, B minus A -6.5 percentage points');
});

test('A and B replacements are staged, cancellable and keep the draft and previous view', async ({ page }) => {
  await match(page);
  await button(page, 'Zoom in').click();
  const bounds = await page.locator('.timeline-bounds').innerText();
  const note = page.getByLabel('Observation', { exact: true });
  await note.fill('Keep my observations');
  await button(page, 'Explore demo').click();
  await expect(page.getByRole('dialog')).toContainText('clears Run B');
  await page.keyboard.press('Escape');
  await expect(button(page, 'Explore demo')).toBeFocused();
  const intact = async () => {
    await expect(page.locator('.drive-match')).toHaveText('GOOD MATCH');
    await expect(page.locator('.drive-plot')).toHaveCount(2);
    await expect(page.locator('.timeline-bounds')).toHaveText(bounds, { useInnerText: true });
    await expect(note).toHaveValue('Keep my observations');
  };
  await intact();
  for (const run of ['B', 'A'] as const) {
    const review = button(page, run === 'A' ? 'Review replacement' : 'Review Run B');
    await input(page, run).setInputFiles({ name: 'invalid.csv', mimeType: 'text/csv', buffer: Buffer.from('bad') });
    await review.click();
    await expect(page.getByRole('alert')).toBeFocused();
    await intact();
    await input(page, run).setInputFiles('tests/obd/fixtures/v2/generic-ambiguous.csv');
    await review.click();
    await expect(button(page, 'Analyze log')).toBeDisabled();
    await button(page, 'Keep previous analysis').click();
    await intact();
  }
  await input(page, 'B').setInputFiles('tests/obd/fixtures/v3/synthetic-baseline.csv');
  await button(page, 'Review Run B').click();
  await button(page, 'Analyze log').click();
  await expect(page.getByRole('heading', { name: 'Run B regions' })).toBeFocused();
  await expect(page.locator('.drive-match')).toHaveCount(0);
  await expect(page.locator('.timeline-bounds')).toHaveText(bounds, { useInnerText: true });
  await button(page, 'Explore demo').click();
  await button(page, 'Review replacement').click();
  await button(page, 'Analyze log').click();
  await expect(page.locator('.obd-import')).toContainText('1,200 records');
  await expect(select(page, 'B')).toHaveCount(0);
  await expect(note).toHaveValue('Keep my observations');
});

for (const file of ['demo', 'ambiguous']) test('Mobile preview to quality and charts · ' + file, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(analyzer);
  const analyze = button(page, 'Analyze log');
  if (file === 'demo') {
    await button(page, 'Explore demo').tap();
  } else {
    await expect(input(page, 'A')).toBeEnabled();
    await input(page, 'A').setInputFiles('tests/obd/fixtures/v2/generic-ambiguous.csv');
    await expect(analyze).toBeDisabled();
    await page.getByLabel('Time column', { exact: true }).selectOption('0');
    await page.getByLabel('Time interpretation', { exact: true }).selectOption('ms');
    await expect(analyze).toBeDisabled();
    await button(page, 'Update preview').tap();
    await expect(page.getByTestId('mapping-duration')).toHaveText('2 s');
    await expect(page.locator('.obd-detection')).toContainText('1 rejected');
  }
  await expect(analyze).toBeEnabled();
  const review = page.getByRole('button', { name: /^Needs review/ });
  if (await review.count()) {
    await review.press('Enter');
    await expect(page.getByLabel('Mapping group')).toHaveValue('needs-review');
    await expect(page.locator('.obd-mapping-card:not(.needs-review)')).toHaveCount(0);
  }
  await page.getByRole('button', { name: /^All columns/ }).tap();
  await expect(page.getByLabel('Mapping group')).toHaveValue('all');
  expect(await page.locator('.obd-mapping-cards').evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
  await analyze.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  const y = await analyze.evaluate(el => el.getBoundingClientRect().top + scrollY);
  await analyze.tap();
  await expect(page.getByTestId('region-A')).toBeVisible();
  await expect(page.locator('.obd-review-mapping')).toBeFocused();
  await expect(page.locator('.obd-quality summary')).toBeInViewport();
  await expect(button(page, 'View charts')).toBeInViewport({ ratio: 1 });
  console.log(file, { analyzeY: y, qualityY: (await page.locator('.obd-quality').boundingBox())?.y });
  if (file !== 'demo') await expect(page.locator('.obd-import')).toContainText('3 records');
  await button(page, 'View charts').tap();
  await expect(page.locator('.obd-explorer')).toBeFocused();
});

test('Notebook shortcuts work with active data and later without a log on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await demo(page);
  await page.locator('.obd-observation-prompt a').tap();
  const panel = page.locator('#observation-notebook');
  const saved = page.getByRole('button', { name: /View saved notes/ });
  await expect(panel).toBeFocused();
  await expect(saved).toBeInViewport({ ratio: 1 });
  await expect(button(page, 'Start a new note')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.obd-chart')).toHaveCount(3);
  await button(page, 'Start a new note').click();
  await button(page, 'Capture current evidence').click();
  await page.getByLabel('Observation', { exact: true }).fill('Idle readings');
  await page.getByLabel('Next test', { exact: true }).fill('Recheck with the engine warm');
  await button(page, 'Save note').click();
  await expect(saved).toContainText('(1)');
  await page.goto('/tools');
  await page.locator('a[href$="#observation-notebook"]').first().click();
  await expect(panel).toBeFocused();
  await expect(saved).toBeInViewport({ ratio: 1 });
  await saved.tap();
  await expect(page.locator('.notebook-saved h3').first()).toBeFocused();
  await expect(page.locator('.obd-chart')).toHaveCount(0);
  await page.getByRole('button', { name: /^Edit / }).click();
  await expect(page.getByLabel('Next test', { exact: true })).toHaveValue('Recheck with the engine warm');
  await page.getByLabel('Retest result', { exact: true }).fill('Stable on second run');
  await button(page, 'Save changes').tap();
  await expect(page.getByTestId('notebook-record')).toContainText('Stable on second run');
  await page.reload();
  await saved.tap();
  await page.getByRole('button', { name: /^Edit / }).click();
  await expect(page.getByLabel('Retest result', { exact: true })).toHaveValue('Stable on second run');
  await expect(page.getByTestId('notebook-evidence').first()).toContainText('Captured numeric summaries');
});

test('File reads transfer bytes once, abort in the document and preserve accepted A/B on read error', async ({ page }) => {
  await page.addInitScript(() => {
    const metrics = { transfers: [] as boolean[], held: 0, aborted: 0 };
    Object.assign(window, { fileReads: metrics });
    window.Worker = class extends Worker {
      postMessage(message: { kind?: string; bytes?: ArrayBuffer }, options?: Transferable[] | StructuredSerializeOptions) {
        const initial = message.bytes?.byteLength;
        if (Array.isArray(options)) super.postMessage(message, options);
        else super.postMessage(message, options);
        if (message.kind === 'load') metrics.transfers.push(
          Boolean(initial) && !('file' in message) && Array.isArray(options) &&
          options[0] === message.bytes && message.bytes?.byteLength === 0
        );
      }
    };
    window.FileReader = class extends FileReader {
      private pending = false;
      readAsArrayBuffer(blob: Blob) {
        if (blob instanceof File && blob.name === 'hold.csv') {
          this.pending = true;
          metrics.held++;
        } else if (blob instanceof File && blob.name === 'gone.csv') {
          this.dispatchEvent(new ProgressEvent('error'));
        } else super.readAsArrayBuffer(blob);
      }
      abort() {
        if (!this.pending) return super.abort();
        this.pending = false;
        metrics.aborted++;
        this.dispatchEvent(new ProgressEvent('abort'));
      }
    };
  });
  await match(page);
  const reads = () => page.evaluate(() => (window as unknown as { fileReads: { held: number; aborted: number; transfers: boolean[] } }).fileReads);
  for (const run of ['B', 'A'] as const) {
    const review = button(page, run === 'A' ? 'Review replacement' : 'Review Run B');
    await input(page, run).setInputFiles({ name: 'hold.csv', mimeType: 'text/csv', buffer: Buffer.from('pending') });
    await review.click();
    const count = run === 'A' ? 2 : 1;
    await expect.poll(async () => (await reads()).held).toBe(count);
    await button(page, run === 'A' ? 'Cancel import' : 'Cancel Run B import').click();
    await expect.poll(async () => (await reads()).aborted).toBe(count);
    await input(page, run).setInputFiles({ name: 'gone.csv', mimeType: 'text/csv', buffer: Buffer.from('unavailable') });
    await review.click();
    await expect(page.locator('[role="alert"]:focus')).toContainText('Could not read this file');
    await expect(page.locator('.drive-match')).toHaveText('GOOD MATCH');
    await expect(page.locator('.drive-plot')).toHaveCount(2);
  }
  expect(await reads()).toEqual({ transfers: [true, true], held: 2, aborted: 2 });
});

test('Late worker messages and rapid replacements cannot resurrect cancelled candidates', async ({ page }) => {
  await page.addInitScript(() => {
    const WorkerClass = window.Worker;
    const stats = { live: 0, delayed: 0 };
    const pending: (() => void)[] = [];
    Object.assign(window, { workerCounts: stats, replayPreview: () => pending.shift()?.() });
    window.Worker = class extends WorkerClass {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        stats.live++;
        this.addEventListener('message', event => {
          const reply = event.data;
          if (reply.kind === 'preview' && reply.preview.info.quality.parsed === 3 && !reply.replayed) {
            event.stopImmediatePropagation();
            stats.delayed++;
            // Deliver this exact reply only after cancellation, even on slow browsers.
            pending.push(() => this.dispatchEvent(new MessageEvent('message', { data: { ...reply, replayed: true } })));
          }
        });
      }
      terminate() { stats.live--; super.terminate(); }
    };
  });
  await match(page);
  const count = () => page.evaluate(() => (window as unknown as { workerCounts: { live: number; delayed: number } }).workerCounts);
  for (const run of ['B', 'A'] as const) {
    await input(page, run).setInputFiles('tests/obd/fixtures/v2/generic-ambiguous.csv');
    await button(page, run === 'A' ? 'Review replacement' : 'Review Run B').click();
    await expect.poll(count).toEqual(run === 'B' ? { live: 1, delayed: 1 } : { live: 2, delayed: 2 });
    await button(page, run === 'A' ? 'Cancel import' : 'Cancel Run B import').click();
    await expect.poll(async () => (await count()).live).toBe(1);
    await page.evaluate(() => (window as unknown as { replayPreview: () => void }).replayPreview());
    await expect(button(page, 'Analyze log')).toHaveCount(0);
    await expect(page.locator('.drive-match')).toHaveText('GOOD MATCH');
  }
  await button(page, 'Explore demo').click();
  await button(page, 'Review replacement').click();
  await button(page, 'Analyze log').click();
  await expect(page.locator('.obd-import')).toContainText('1,200 records');
  await expect.poll(count).toEqual({ live: 1, delayed: 2 });
});

test('Delete a named local template only after explicit confirmation', async ({ page }) => {
  await page.goto(analyzer);
  await page.evaluate(async () => { await document.fonts.ready; });
  await expect(button(page, 'Explore demo')).toBeEnabled();
  await button(page, 'Explore demo').click();
  await page.getByLabel('Template name').fill('My local test');
  await button(page, 'Save template').click();
  await expect(page.locator('.obd-template-notice')).toContainText('saved locally');
  await page.getByLabel('Saved templates', { exact: true }).selectOption({ index: 1 });
  await button(page, 'Delete template').click();
  await expect(page.getByRole('dialog')).toContainText('My local test');
  await page.keyboard.press('Escape');
  await expect(button(page, 'Delete template')).toBeFocused();
  await button(page, 'Delete template').click();
  await button(page, 'Delete saved template').click();
  await expect(page.locator('.obd-template-notice')).toContainText('deleted');
  await expect(button(page, 'Analyze log')).toBeEnabled();
});

const explorer = '/tools/torque-power-explorer';
for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test('Point controls, SI results and zero RPM stay in reach · ' + viewport.width, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(explorer);
    const calculate = button(page, 'Calculate point');
    await expect(calculate).toBeEnabled();
    for (const el of [page.locator('.tp-modes'), page.locator('.tp-calculator .tp-fields'), calculate]) {
      await expect(el).toBeInViewport({ ratio: 1 });
    }
    console.log('Calculate', viewport.width, await calculate.boundingBox());
    await calculate.tap();
    const result = page.locator('.tp-point-result');
    await expect(result.locator('strong')).toBeInViewport();
    await expect(result.locator('strong')).toHaveText('31.42 kW');
    await result.locator('summary').click();
    await expect(result).toContainText('31.415927 kW / 42.129451 mechanical hp');
    await page.getByLabel('Power + RPM → Torque').check();
    await expect(page.locator('#tp-power')).toHaveValue('100');
    await calculate.click();
    await expect(result).toContainText('318.309886 Nm');
    await page.locator('#tp-rpm').fill('0');
    await calculate.tap();
    await expect(page.locator('#tp-rpm')).toBeFocused();
    await expect(page.locator('#tp-rpm')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#tp-point-error')).toBeInViewport({ ratio: 1 });
  });
}
test('Cancel synthetic sample keeps entered values, units, peaks and selected point', async ({ page }) => {
  await page.goto(explorer);
  const values = '1000,205\n2500,190\n4000,175';
  await page.locator('#tp-curve-text').fill(values);
  await button(page, 'Plot curve').click();
  await expect(page.getByTestId('peak-torque')).toContainText('205 Nm');
  await expect(page.getByTestId('peak-torque')).toContainText('1,000 RPM');
  await expect(page.getByTestId('peak-power')).toContainText('73.303829 kW');
  await expect(page.getByTestId('peak-power')).toContainText('4,000 RPM');
  await page.getByRole('slider').press('End');
  const selected = await page.getByTestId('curve-readout').innerText();
  await button(page, 'Load synthetic sample').click();
  await button(page, 'Cancel').click();
  await expect(page.locator('#tp-curve-text')).toHaveValue(values);
  await expect(page.locator('#tp-curve-unit')).toHaveValue('Nm');
  expect(await page.getByTestId('curve-readout').innerText()).toBe(selected);
  await button(page, 'Load synthetic sample').click();
  await button(page, 'Replace curve').click();
  await expect(page.locator('.tp-source')).toContainText(/synthetic/i);
  await expect(page.locator('.tp-numeric li')).toHaveCount(8);
});

test('Daily work is visible on arrival and navigable from Home and Tools', async ({ page }) => {
  test.setTimeout(120_000);
  for (const [width, height] of [[320, 740], [390, 844], [1280, 720], [1366, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const path of [390, 1440].includes(width) ? ['/', '/tools'] : ['/']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const actions = page.locator('a.work-link');
      await expect(actions).toHaveCount(2);
      await expect(actions).toHaveText(['Analyze OBD2 logs', 'Calculate torque & power']);
      await expect(actions.first()).toHaveAttribute('href', analyzer);
      await expect(actions.last()).toHaveAttribute('href', explorer);
      expect(await page.evaluate(() => scrollY)).toBe(0);
      for (const action of await actions.all()) {
        await expect(action).toBeInViewport({ ratio: 1 });
        expect(await action.evaluate(el => {
          const r = el.getBoundingClientRect();
          return r.height >= 44 && r.width >= 44 && r.left >= 0 && r.right <= innerWidth &&
            el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        })).toBe(true);
        await action.focus();
        await expect(action).toBeFocused();
      }
      expect(await page.locator('h1, .work-link').evaluateAll(nodes => nodes.flatMap(node => {
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), split: string[] = [];
        while (walker.nextNode()) {
          const t = walker.currentNode;
          for (const word of (t.textContent || '').matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(t, word.index);
            range.setEnd(t, word.index + word[0].length);
            if (new Set(Array.from(range.getClientRects(), r => Math.round(r.y))).size > 1) split.push(word[0]);
          }
        }
        return split;
      }))).toEqual([]);
      console.log(path, width, height, await page.evaluate(() => document.documentElement.scrollHeight));
    }
  }
});

test('Home opens the notebook in one step, with or without a saved retest', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const count of [0, 1]) {
    await page.goto('/');
    await page.getByRole('link', { name: 'Open observation notebook' }).tap();
    await expect(page.locator('#observation-notebook')).toBeFocused();
    const saved = button(page, 'View saved notes (' + count + ')');
    await expect(saved).toBeInViewport({ ratio: 1 });
    if (!count) {
      await page.getByLabel('Next test', { exact: true }).fill('Compare at idle');
      await button(page, 'Save note').click();
      await expect(page.getByTestId('notebook-record')).toHaveCount(1);
    } else {
      await saved.tap();
      await expect(page.getByTestId('notebook-record')).toContainText('Compare at idle');
    }
  }
});

test('Each practical guide offers its tool early and the tool provides a return link and exit notice', async ({ page }) => {
  for (const [path, tool] of [
    ['/technology/how-to-record-and-export-obd2-logs', analyzer],
    ['/technology/how-to-analyze-obd2-live-data-and-logs', analyzer],
    ['/engines/how-a-nascar-v8-engine-works', explorer],
  ]) {
    await page.goto(path);
    const entry = page.locator('.article-body a[href="' + tool + '"]').first();
    await expect(entry).toBeVisible();
    expect(await entry.evaluate(el => Array.from(document.querySelectorAll('.article-body h2')).filter(h => h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING).length)).toBeLessThanOrEqual(3);
    await entry.click();
    await expect(page.locator('a[href="' + path + '"]').first()).toBeVisible();
    await expect(page.locator(tool === analyzer ? '.obd-learn' : '.tp-reading')).toContainText('another tab');
  }
});
