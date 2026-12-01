import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

// Run with the Vite dev server on port 4190 after changing the procedural artwork.
const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:4190/');
  for (const quality of ['low', 'high']) {
    const textures = await page.evaluate(async quality => {
      const { paint } = await import('/src/universe/paintTextures.ts');
      const art = await paint(quality);
      const result = {};
      for (const [name, value] of Object.entries(art)) {
        const list = Array.isArray(value) ? value : [value];
        list.forEach((canvas, i) => {
          result[Array.isArray(value) ? name + '-' + i : name] = canvas.toDataURL('image/webp', 0.96).split(',')[1];
        });
      }
      return result;
    }, quality);
    const dir = 'public/universe/' + quality;
    await mkdir(dir, { recursive: true });
    for (const [name, encoded] of Object.entries(textures)) {
      await writeFile(dir + '/' + name + '.webp', Buffer.from(encoded, 'base64'));
    }
    console.log('Baked', quality, Object.keys(textures).length, 'textures');
  }
} finally { await browser.close(); }
