const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const launch = { headless: true };
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:8080/';
(async () => {
  const browser = await chromium.launch(launch);
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 920 },
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await ctx.newPage(),
      error = [],
      overflows = [];
    page.setDefaultTimeout(4500);
    page.on('pageerror', (e) => error.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') error.push(m.text());
    });
    page.on('response', (r) => {
      if (r.status() >= 400) error.push(r.url() + ' ' + r.status());
    });
    const goto = async (route) => {
      await page.goto(base + '#/' + route);
      await page.waitForFunction(
        () => document.querySelector('main h1') && document.querySelector('main').children.length >= 1,
      );
      await page.evaluate(() => document.fonts.ready);
    };
    await goto('');
    const urls = new Set();
    for (const width of [1440, 1024, 810, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of [
        '',
        'why/portable-and-safe',
        'why/engineering-excellence',
        'why/ai-era',
        'tour',
        'tour/debug',
        'tour/workflow',
        'tour/isolation',
        'tour/wrap',
        'tour/record',
        'tour/upgrades',
        'tour/website',
        'tour/record/starter',
        'start',
        'start/agents',
        'start/hello',
        'start/wrap',
        'start/existing',
        'download',
      ]) {
        const result = await page.evaluate(async (route) => {
          if (location.hash !== '#/' + route)
            await new Promise((r) => {
              window.addEventListener('hashchange', r, { once: true });
              location.hash = '/' + route;
            });
          if (document.body.innerText.includes('${') || document.body.innerText.includes('undefined'))
            throw new Error('Unresolved content in ' + route);
          return [
            document.documentElement.scrollWidth,
            Array.from(document.links, (a) => a.href).filter((h) => h.startsWith('https://')),
            Array.from(document.querySelectorAll('svg[viewBox="0 0 24 24"]')).some((s) => !s.children.length),
          ];
        }, route);
        if (route === '') {
          const headlines = await page.locator('.promises a').evaluateAll((nodes) =>
            nodes.map((el) => {
              const box = el.getBoundingClientRect();
              return [el.innerText, Math.round(box.top), box.right, Math.round(box.height)];
            }),
          );
          assert.deepEqual(
            headlines.map((h) => h[0]),
            ['Safe & Portable', 'Engineering Excellence', 'for the AI era'],
          );
          assert.equal(new Set(headlines.map((h) => h[1])).size, 3);
          assert(headlines.every((h) => h[2] <= width && h[3] === headlines[0][3]));
        }
        if (route.startsWith('why/')) {
          assert.equal(await page.locator('.why .learn h2').count(), 2);
          assert.equal(await page.locator('.why .learn a').count(), 2);
        }
        result[1].forEach((u) => urls.add(u));
        if (result[0] > width) overflows.push([route, width, result[0]]);
        if (result[2]) error.push('Missing icon on ' + route);
      }
    }
    console.log('114 viewport / page combinations. Horizontal overflow', overflows);
    console.log(urls.size, 'unique external destinations');
    await goto('');
    for (const id of ['portable-and-safe', 'engineering-excellence', 'ai-era']) {
      const link = page.locator('h1 a[href="#/why/' + id + '"]');
      await link.focus();
      await page.keyboard.press('Enter');
      await page.waitForSelector('.why');
      assert(page.url().endsWith('#/why/' + id));
      await page.click('main .tourhead a');
      await page.waitForSelector('.promises');
    }
    for (const chapter of [
      'agents',
      'isolation',
      'debug',
      'workflow',
      'record',
      'record/starter',
      'website',
      'wrap',
      'upgrades',
    ]) {
      await goto('tour/' + chapter);
      await page.waitForSelector('.why-link');
      if (chapter === 'agents') await page.click('[data-mode="1"]');
      if (chapter === 'website') {
        await page.fill('#heading', 'Keep this edit');
        await page.click('[data-width="390"]');
      }
      if (chapter.startsWith('record')) {
        await page.click('[data-cue="2"]');
        await page.waitForFunction(() => q('video').currentTime > 5);
      }
      await page.click('.why-link');
      await page.waitForSelector('.why');
      assert.equal(await page.locator('.why-back').first().getAttribute('href'), '#/tour/' + chapter);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (chapter === 'agents') {
        await page.click('.progressbar a:last-child');
        await page.waitForFunction(() => location.hash.includes('portable-and-safe'));
      }
      if (chapter === 'workflow') await page.goBack();
      else await page.locator('.why-back').last().click();
      await page.waitForSelector('.why-link');
      assert(page.url().endsWith('#/tour/' + chapter));
      if (chapter === 'agents') assert.match(await page.textContent('.tail'), /Claude/);
      if (chapter === 'website') {
        assert.equal(await page.inputValue('#heading'), 'Keep this edit');
        assert.equal(await page.getAttribute('[data-width="390"]', 'aria-pressed'), 'true');
      }
      if (chapter.startsWith('record'))
        assert(await page.evaluate(() => q('video').paused && q('video').currentTime > 5));
    }
    console.log('Contextual return checks passed');
    await goto('');
    await page.click('.menu');
    await page.click('nav a[href="#/tour"]');
    await page.waitForSelector('.demo');
    await page.click('[data-mode="1"]');
    assert.match(await page.textContent('.tail'), /Claude/);
    await page.setViewportSize({ width: 1280, height: 870 });
    await goto('');
    await page.click('.assembly');
    await page.waitForTimeout(650);
    assert.match(await page.getAttribute('.device img', 'src'), /layer16/);
    await page.click('.device');
    await page.waitForTimeout(630);
    assert.match(await page.getAttribute('.device img', 'src'), /device/);
    for (let i = 0; i < 8; i++) {
      await page.click('[data-index="' + i + '"]');
      assert(await page.isVisible('.spot h3'));
      assert(await page.isVisible('.graphic > *'));
    }
    await page.click('[data-dir="1"]');
    assert.equal(await page.textContent('.index'), '01 / 08');
    await page.click('.spot');
    await page.waitForSelector('.handoff');
    await page.click('.circ:last-child');
    await page.waitForSelector('.inside');
    for (const [id, n] of [
      ['debug', 2],
      ['workflow', 3],
      ['wrap', 2],
      ['isolation', 2],
      ['upgrades', 3],
    ]) {
      await goto('tour/' + id);
      await page.waitForSelector('.switches');
      for (let i = 1; i < n; i++) await page.click('[data-mode="' + i + '"]');
      if (id === 'debug') assert.match(await page.textContent('.tail'), /Passed/);
      if (id === 'upgrades') {
        assert.match(await page.textContent('.tail'), /committed/);
        await page.click('[data-mode="1"]');
        await page.click('[data-mode="1"]');
        await page.click('[data-mode="0"]');
        assert.match(await page.textContent('.versionline'), /Original/);
      }
    }
    await goto('tour/website');
    await page.waitForFunction(() =>
      document.querySelectorAll('iframe')[1]?.contentDocument?.querySelector('h1'),
    );
    const apply = async (text) => {
      await page.fill('#heading', text);
      await page.click('.bench button[type="submit"]');
      console.log(text.slice(0, 20), await page.textContent('.validation'));
    };
    await apply('W'.repeat(22));
    assert((await page.locator('.validation .fail').count()) > 0);
    await apply('Fresh bread. Every day.');
    assert.equal(await page.locator('.validation .verdict:not(.fail)').count(), 2);
    await page.click('[data-width="390"]');
    await page.click('button[type="reset"]');
    await goto('tour/record');
    await page.click('.playcover');
    await page.waitForFunction(() => document.querySelector('video').currentTime > 0.08);
    console.log(
      'WebM duration and captions',
      await page.evaluate(() => [q('video').duration, q('video').textTracks[0].cues?.length]),
    );
    for (let i = 0; i < 7; i++) {
      await page.click('[data-cue="' + i + '"]');
      await page.waitForFunction((i) => Math.abs(q('video').currentTime - RECORDING.steps[i].start) < 1, i);
    }
    await page.click('.filmnav a:last-child');
    await page.waitForSelector('video[src*=starter]');
    await page.click('.playcover');
    await page.waitForFunction(() => q('video').currentTime > 0.08);
    console.log(
      'Starter duration and captions',
      await page.evaluate(() => [q('video').duration, q('video').textTracks[0].cues?.length]),
    );
    await page.click('[data-cue="4"]');
    await page.waitForFunction(() => q('video').currentTime >= 11.3);
    await goto('start/agents');
    await page.click('[data-provider="1"]');
    assert.match(await page.textContent('main'), /--with claude-code-agent/);
    await page.click('.copy');
    await page.waitForSelector('#toast.on');
    if (!base.startsWith('file'))
      assert.match(await page.evaluate(() => navigator.clipboard.readText()), /--with claude-code-agent/);
    await goto('start/web');
    await page.click('.signin summary');
    await page.click('[data-provider="2"]');
    assert(await page.isVisible('.signin .command'));
    await page.click('.step .btn');
    await page.waitForSelector('[data-os="2"]');
    await page.click('[data-os="2"]');
    assert.match(await page.textContent('#osbody'), /DEVCAPSULE_RUNTIME_PEX/);
    assert.match(await page.textContent('#osbody'), /shasum -a 256/);
    assert.equal(await page.locator('#osbody a[href$="/issues/new"]').count(), 2);
    await page.click('[data-os="1"]');
    assert.match(await page.textContent('.guidegrid'), /WSL2/);
    await page.click('.step .btn');
    await page.waitForSelector('.signin', { state: 'attached' });
    console.log('Interactions complete. Errors', error);
    assert.equal(error.length + overflows.length, 0);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
