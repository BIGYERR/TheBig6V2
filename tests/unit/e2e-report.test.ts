import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { externalRefs, renderReport } from '../e2e/report.ts';
import { embeddedPngs, fakePage, fakeRun, solidPng } from '../support/e2e.ts';

describe('renderReport', () => {
  it('embeds every screenshot as a data: URI, byte for byte', () => {
    const pages = [fakePage('website', 1), fakePage('website', 2), fakePage('admin', 1)];
    const html = renderReport(fakeRun(pages));
    const pngs = embeddedPngs(html);
    assert.equal(pngs.length, 3, 'one full-page image per step');
    assert.ok(pngs[0]!.equals(pages[0]!.result.png!), 'the first image is the first website page');
  });

  it('references no other file and nothing on the network', () => {
    const html = renderReport(fakeRun([fakePage('website', 1), fakePage('admin', 1)]));
    assert.deepEqual(externalRefs(html), []);
  });

  it('labels steps with their band\'s letter and the zero-padded numbers the collage uses', () => {
    const html = renderReport(fakeRun([fakePage('website', 1), fakePage('admin', 9)]));
    assert.match(html, /<span class="step">#W01<\/span>/);
    assert.match(html, /<span class="step">#A09<\/span>/);
  });

  it('escapes page names and errors instead of rendering them as markup', () => {
    const page = fakePage('website', 1, {
      page: '<script>alert(1)</script>',
      ok: false,
      result: { status: 'fail', error: 'expected "x" in <div>', problems: [], warnings: [] },
    });
    const html = renderReport(fakeRun([page]));
    assert.ok(!html.includes('<script>alert(1)</script>'));
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(html.includes('expected &quot;x&quot; in &lt;div&gt;'));
  });

  it('says where the collage is and how big it is', () => {
    const html = renderReport(fakeRun([fakePage('website', 1)], { collage: { file: 'collage.png', width: 6000, height: 5000, screens: 10 } }));
    assert.match(html, /collage\.png beside this file: 6000×5000 px \(30\.0 MP\), 10 screens/);
    assert.match(renderReport(fakeRun([fakePage('website', 1)], { collage: null })), /<dt>Collage<\/dt><dd>not written<\/dd>/);
  });

  it('prints the version of the page at /app/ as a label: V239 for a legacy build, v1.1.2 for a dotted one', () => {
    assert.match(renderReport(fakeRun([fakePage('website', 1)])), /<div class="v">V239<\/div>/);
    assert.match(renderReport(fakeRun([fakePage('website', 1)], { version: '1.1.2' })), /<div class="v">v1\.1\.2<\/div>/);
  });

  it('shows the website before the admin, each step numbered in its band, with its full-page screenshot', () => {
    const pages = [fakePage('website', 1), fakePage('website', 2), fakePage('admin', 1)];
    const html = renderReport(fakeRun(pages));
    const at = (text: string) => html.indexOf(text);
    assert.ok(at('<h2 class="band">Website') > 0 && at('<h2 class="band">Website') < at('<h2 class="band">Admin'));
    for (const label of ['#W01', '#W02', '#A01']) assert.match(html, new RegExp(`<span class="step">${label}</span>`));
    assert.ok(!html.includes('<h2 class="band">App'), 'no app band since the delete step');
  });

  it('counts both bands in the totals, and fails the run on a failed page', () => {
    const failed = fakePage('admin', 2, { ok: false, result: { status: 'fail', error: 'expected .sec-head h1 on screen', problems: ['HTTP 500 for GET http://127.0.0.1:3000/admin/api/stats'], warnings: [] } });
    const html = renderReport(fakeRun([fakePage('website', 1), fakePage('admin', 1), failed]));
    assert.match(html, /<div class="v">2 \/ 3<\/div><div class="muted">website 1\/1 · admin 1\/2<\/div>/);
    assert.match(html, /class="verdict fail">Failed</);
    assert.match(html, /expected \.sec-head h1 on screen/);
    assert.match(html, /HTTP 500 for GET http:\/\/127\.0\.0\.1:3000\/admin\/api\/stats/);
    assert.match(html, /No screenshot|<img/);
  });

  it('shows a step that never ran as not run, with no screenshot', () => {
    const skipped = fakePage('admin', 3, { ok: false, result: { status: 'skipped', problems: [], warnings: [] } });
    const html = renderReport(fakeRun([fakePage('admin', 1), skipped]));
    assert.match(html, /<span class="badge skipped">Not run<\/span>/);
    assert.match(html, /No screenshot/);
  });

  it('names the collage\'s bands', () => {
    const collage = { file: 'collage.png', width: 9350, height: 25000, screens: 10, bands: [{ title: 'WEBSITE', screens: 4 }, { title: 'ADMIN', screens: 6 }] };
    assert.match(renderReport(fakeRun([fakePage('website', 1)], { collage })), /10 screens, in bands top to bottom: WEBSITE \(4\), ADMIN \(6\)/);
  });
});

describe('externalRefs', () => {
  const png = `data:image/png;base64,${Buffer.from(solidPng(1, 1, [0, 0, 0])).toString('base64')}`;

  it('accepts data: URIs, same-page anchors, data-* attributes and escaped text', () => {
    const html = `<img src="${png}"><a href="#step-1">x</a><div data-step="1" style="color:red">&lt;img src=&quot;x.png&quot;&gt;</div>`;
    assert.deepEqual(externalRefs(html), []);
  });

  for (const [what, html] of [
    ['an image file', '<img src="shot.png">'],
    ['an unquoted image file', '<img src=shot.png>'],
    ['a stylesheet link', '<link rel="stylesheet" href="report.css">'],
    ['a remote script', '<script src="https://cdn.example/x.js"></script>'],
    ['a link to another page', `<a href='other.html'>x</a>`],
    ['a CSS url() in a style attribute', '<div style="background:url(bg.png)"></div>'],
    ['a CSS url() in a style block', '<style>body{background:url("bg.png")}</style>'],
    ['a CSS @import', '<style>@import "fonts.css";</style>'],
  ] as const) {
    it(`flags ${what}`, () => {
      assert.equal(externalRefs(html).length, 1, html);
    });
  }
});
