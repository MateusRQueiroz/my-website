import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await mkdir('tmp/review', { recursive: true });
  await page.goto('http://127.0.0.1:4191/#/experience');
  await page.waitForFunction(() => document.querySelector('.app')?.dataset.scene !== 'loading', null, { timeout: 90000 });
  await page.getByRole('heading', { name: 'Sideset', exact: true }).waitFor();
  await page.screenshot({ path: 'tmp/review/experience-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'tmp/review/experience-phone.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:4191/');
  await page.waitForFunction(() => document.querySelector('.app')?.dataset.scene === 'webgl', null, { timeout: 90000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'tmp/review/universe-desktop.png' });
  console.log('Saved experience and universe screenshots to tmp/review/');
} finally { await browser.close(); }
