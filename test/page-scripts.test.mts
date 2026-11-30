// The functions the audit evaluates inside the page, run in Chromium against small documents. They carry no timing: the
// answers come from the DOM and the stylesheets alone, so they hold on every OS.
import assert from 'node:assert/strict';
import { after, before } from 'node:test';
import type { Browser, Page } from 'playwright';
import { loadPlaywright } from '#lib/playwright.mjs';
import {
  cssPath,
  denyReason,
  describeElement,
  devSignals,
  hasReducedMotionRule,
  invisibleContent,
  reachability,
  ungatedHoverMotion,
} from '#lib/page-scripts.mjs';
import { sharded as test } from './helpers/shard.mts';

let browser: Browser;
let page: Page;

before(async () => {
  browser = await loadPlaywright().chromium.launch();
  page = await browser.newPage({ viewport: { width: 800, height: 600 } });
});
after(async () => {
  await browser?.close();
});

const reach = async (html: string) => {
  await page.setContent(html);
  return page.$eval('#t', reachability);
};

test('reachability tells a reachable control from one that cannot be used', async () => {
  assert.deepEqual(await reach('<button id="t">Go</button>'), { state: 'ok' });
  assert.deepEqual(await reach('<button id="t" disabled>Go</button>'), { state: 'skip', reason: 'disabled' });
  assert.deepEqual(await reach('<button id="t" aria-disabled="true">Go</button>'), { state: 'skip', reason: 'disabled' });
  assert.deepEqual(await reach('<div style="display:none"><button id="t">Go</button></div>'), { state: 'skip', reason: 'hidden' });
  assert.deepEqual(await reach('<button id="t" style="visibility:hidden">Go</button>'), { state: 'skip', reason: 'hidden' });
  assert.deepEqual(await reach('<button id="t" style="width:0;height:0;padding:0;border:0"></button>'), { state: 'skip', reason: 'zero-size' });
  assert.deepEqual(await reach('<button id="t" style="position:absolute;left:-500px">Go</button>'), { state: 'skip', reason: 'off-screen' });
  assert.deepEqual(await reach('<div inert><button id="t">Go</button></div>'), { state: 'skip', reason: 'inert' });
  assert.deepEqual(await reach('<div style="overflow:hidden;height:0"><button id="t">Go</button></div>'), { state: 'skip', reason: 'clipped' });
});

test('reachability treats a control at opacity 0 as hover-only, and a hidden checkbox through its label', async () => {
  assert.deepEqual(await reach('<button id="t" style="opacity:0">Go</button>'), { state: 'hover-only' });
  assert.deepEqual(await reach('<label>Remember <input id="t" type="checkbox" style="opacity:0;position:absolute"></label>'), { state: 'ok' });
});

test('describeElement names a control by its label, id and landmark', async () => {
  await page.setContent('<header><button id="b" aria-label="  Save   it ">x</button></header><div id="box"><a id="a">Open</a></div>');
  assert.equal(await page.$eval('#b', describeElement), 'button#b "Save it" in header');
  assert.equal(await page.$eval('#a', describeElement), 'a#a "Open" in #box');
});

test('cssPath is unique and stops at the nearest id', async () => {
  await page.setContent('<div id="root"><ul><li>a</li><li id="x">b</li><li>c</li></ul></div>');
  assert.equal(await page.$eval('li:nth-of-type(3)', cssPath), '#root > ul > li:nth-of-type(3)');
  assert.equal(await page.$eval('#x', cssPath), '#x');
});

const deny = async (html: string) => {
  await page.setContent(html);
  return page.$eval('#t', denyReason, { selector: 'button[type=submit]', text: 'delete|remove', flags: 'i', named: 'button' });
};

test('denyReason refuses controls that --interact must not press', async () => {
  assert.match((await deny('<button id="t" type="submit">Ok</button>'))!, /^submit, reset, drag or slider control$/);
  assert.match((await deny('<a href="/orders"><button id="t" type="button">Hi</button></a>'))!, /^link that leaves the page or routes \(\/orders\)$/);
  assert.match((await deny('<form><button id="t">Send</button></form>'))!, /^submits or resets a form$/);
  assert.match((await deny('<button id="t" type="button">Delete account</button>'))!, /^destructive or irreversible wording \("Delete account"\)$/);
  assert.match((await deny('<button id="t" type="button"></button>'))!, /^no accessible name/);
});

test('denyReason lets an in-page anchor and a plain button through', async () => {
  assert.equal(await deny('<a id="t" href="#target">Jump</a><div id="target"></div>'), null);
  assert.equal(await deny('<button id="t" type="button">Open menu</button>'), null);
});

test('ungatedHoverMotion reports :hover rules that move outside @media (hover: hover)', async () => {
  await page.setContent(`<style>
    a:hover { transform: scale(1.1) }
    p:hover { color: red }
    @media (hover: hover) { .gated:hover { transform: translateY(-2px) } }
  </style><a>x</a>`);
  assert.deepEqual(await page.evaluate(ungatedHoverMotion), { found: ['a:hover'], unreadable: 0 });
});

test('hasReducedMotionRule finds a prefers-reduced-motion rule, also nested', async () => {
  await page.setContent('<style>a { color: red }</style>');
  assert.deepEqual(await page.evaluate(hasReducedMotionRule), { found: false, unreadable: 0 });
  await page.setContent('<style>@media (prefers-reduced-motion: reduce) { a { transition: none } }</style>');
  assert.deepEqual(await page.evaluate(hasReducedMotionRule), { found: true, unreadable: 0 });
  await page.setContent('<style>@supports (display: grid) { @media (prefers-reduced-motion: reduce) { a { transition: none } } }</style>');
  assert.deepEqual(await page.evaluate(hasReducedMotionRule), { found: true, unreadable: 0 });
});

test('invisibleContent lists text laid out at opacity 0 and ignores what is not rendered', async () => {
  await page.setContent(`
    <p style="opacity:0">Stays hidden</p><p>Shown</p>
    <div style="opacity:0"><h2>Inside</h2></div>
    <p style="display:none">Not laid out</p><p aria-hidden="true" style="opacity:0">Decorative</p>`);
  assert.deepEqual(await page.evaluate(invisibleContent), ['p "Stays hidden"', 'h2 "Inside"']);
});

test('devSignals recognises a development server and stays empty on a plain page', async () => {
  await page.setContent('<p>plain</p>');
  assert.deepEqual(await page.evaluate(devSignals), []);
  await page.setContent('<script type="module" src="/@vite/client"></script><p>dev</p>');
  assert.deepEqual(await page.evaluate(devSignals), ['Vite dev server']);
  await page.setContent('<p>next</p>');
  await page.evaluate(() => {
    window.__NEXT_DATA__ = { buildId: 'development' };
  });
  assert.deepEqual(await page.evaluate(devSignals), ['Next.js dev server']);
});
