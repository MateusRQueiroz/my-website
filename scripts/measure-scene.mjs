import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.addInitScript(() => {
    window.sceneMetrics = { longTasks: [], frames: [], phase: 'startup' };
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) window.sceneMetrics.longTasks.push({ start: entry.startTime, duration: entry.duration, phase: window.sceneMetrics.phase });
    }).observe({ type: 'longtask', buffered: true });
    let last = performance.now();
    function tick(now) {
      window.sceneMetrics.frames.push({ interval: now - last, phase: window.sceneMetrics.phase });
      last = now;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
  await page.goto(process.env.PREVIEW_URL ?? 'http://127.0.0.1:4190/');
  await page.waitForFunction(() => document.querySelector('.app')?.dataset.scene === 'webgl', null, { timeout: 90000 });
  const ready = await page.evaluate(() => performance.now());
  await page.waitForTimeout(700);
  await page.evaluate(() => { window.sceneMetrics.phase = 'flight'; window.sceneMetrics.flightStart = performance.now(); });
  await page.getByRole('button', { name: 'Enter the galaxy', exact: true }).click();
  await page.locator('.view-galaxy.is-revealed').waitFor({ timeout: 15000 });
  const result = await page.evaluate(() => ({ ready: 0, ...window.sceneMetrics, flightEnd: performance.now() }));
  result.ready = ready;
  const summary = { readyMs: Math.round(ready), longTasks: result.longTasks, flightMs: Math.round(result.flightEnd - result.flightStart) };
  for (const phase of ['startup', 'flight']) {
    const frames = result.frames.filter(f => f.phase === phase).map(f => f.interval).sort((a, b) => a - b);
    summary[phase] = { p50: frames[Math.floor(frames.length * .5)], p95: frames[Math.floor(frames.length * .95)], stalls: frames.filter(f => f > 50).length };
  }
  await writeFile(process.argv[2] ?? 'tmp-metrics.json', JSON.stringify(summary, null, 2));
  console.log(summary);
} finally { await browser.close(); }
