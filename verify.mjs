// Offline checks for the files shipped together in this repository. No credentials required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const html = read('creative-review.html');
const sample = JSON.parse(html.match(/<script type="application\/json" id="sample">([\s\S]+?)<\/script>/)[1]);
const browserCode = html.match(/<script>([\s\S]+?)<\/script>/)[1];
const workflow = JSON.parse(read('n8n-google-ads-review.json'));

// Run the viewer with just the DOM operations used by its report and filters.
class Element {
  constructor() { this.children = []; this.style = {}; this.value = ''; }
  append(child) { this.children.push(child); }
  appendChild(child) { this.append(child); return child; }
  add(option) { if (!this.children.length) this.value = option.value; this.append(option); }
  replaceChildren() { this.children = []; }
  setAttribute(name, value) { this[name] = value; }
}
const elements = new Map([...html.matchAll(/ id="([\w-]+)"/g)].map(([, id]) => [id, new Element()]));
const get = id => elements.get(id);
get('sample').textContent = JSON.stringify(sample);
const printEvents = {};
const viewer = runInNewContext(browserCode + '\n;({parseCSV, normalize, loadRecords, reportGroups: () => groups})', {
  document: { getElementById: get, createElement: () => new Element() },
  window: printEvents, Option: class { constructor(text, value) { this.text = text; this.value = value; } }
}, { timeout: 2000 });
const csv = read('notion-ads-2026-12-03.csv');
const rows = JSON.parse(JSON.stringify(viewer.parseCSV(csv)));
assert.deepEqual(rows, sample);
assert.equal(rows.length, 40);
assert.equal(new Set(rows.map(row => row.adUrl)).size, 40);
assert.equal(viewer.normalize(rows).skipped, 0);
assert.equal(viewer.normalize([...rows, ...rows]).duplicates, 40);
assert.throws(() => viewer.normalize([{...rows[0], adUrl:'https://example.org/'}]));
for (const [fmt, count] of Object.entries({Video:19, Text:11, Image:10})) {
  get('format').value = fmt;
  get('format').onchange();
  assert.equal(Number(get('total').textContent), count);
}
viewer.loadRecords(csv);
assert.equal(get('peak').textContent, '12 video ads');
assert.equal(viewer.reportGroups().length, 17);
get('next').onclick();
assert.equal(get('body').children.length, 5);
get('reset').onclick();
assert.equal(get('body').children.length, 12);

const http = workflow.nodes.find(node => node.type === 'n8n-nodes-base.httpRequest');
const code = workflow.nodes.find(node => node.type === 'n8n-nodes-base.code');
const trigger = workflow.nodes.find(node => node.type === 'n8n-nodes-base.manualTrigger');
assert.equal(workflow.active, false);
assert.ok(workflow.nodes.every(node => !node.credentials));
assert.equal(workflow.connections[trigger.name].main[0][0].node, http.name);
assert.equal(workflow.connections[http.name].main[0][0].node, code.name);
const req = http.parameters;
assert.equal(req.method, 'POST');
assert.equal(req.url, 'https://api.apify.com/v2/actors/adscope-data~google-ads-transparency-scraper/run-sync-get-dataset-items');
assert.equal(req.genericAuthType, 'httpHeaderAuth');
assert.equal(req.queryParameters.parameters.find(p => p.name === 'maxTotalChargeUsd').value, '0.10');
assert.deepEqual(JSON.parse(req.jsonBody), {
  queries: ['AR13309761427309854721'], region: 'anywhere', adFormat: 'ALL',
  maxAdsPerQuery: 40, includeDetails: false, monitor: false
});

// Exercise the n8n Code node with sample items. No HTTP node is executed.
function group(records) {
  const result = runInNewContext('(function(){\n' + code.parameters.jsCode + '\n})()', {
    $input: { all: () => records.map(json => ({ json })) }
  }, { timeout: 2000 });
  return JSON.parse(JSON.stringify(result)).map(item => item.json);
}
const batches = group(rows);
assert.deepEqual(group([rows, rows]), batches);
assert.equal(group([])[0].creativeCount, 0);
assert.equal(batches.length, 17);
assert.equal(batches[0].firstShownUTC, '2026-12-01');
assert.equal(batches[0].format, 'VIDEO');
assert.equal(batches[0].creativeCount, 12);
for (const g of viewer.reportGroups()) {
  const match = batches.find(b => b.firstShownUTC === g.first && b.format === g.fmt.toUpperCase());
  assert.deepEqual(match.sourceLinks, Array.from(g.links));
}
console.log('Passed: 40 unique creatives, 17 groups, 12 videos first shown on 2026-12-01 UTC.');
console.log('Offline checks only. The n8n grouping code and HTTP settings were checked without a live API run.');

// A client report must never count creatives belonging to a different advertiser.
const other = {...rows[0], advertiserId:'AR999', advertiserName:'Second account',
  adUrl:rows[0].adUrl.replace(rows[0].advertiserId, 'AR999')};
viewer.loadRecords(JSON.stringify([...rows, other]));
assert.equal(Number(get('total').textContent), 40);
assert.doesNotMatch(get('source').textContent, /41/);
assert.equal(viewer.normalize([rows[0], {...other,firstShown:'2026-02-29'}]).skipped, 1);
get('week').onclick();
assert.equal(get('start').value, '2026-11-27');
assert.equal(get('end').value, '2026-12-03');
assert.equal(Number(get('total').textContent), 12);
assert.equal(viewer.reportGroups().length, 1);
assert.match(get('account').textContent, /2026-11-27.*2026-12-03.*UTC/);
get('brand').value = other.advertiserId;
get('brand').onchange();
assert.equal(Number(get('total').textContent), 1);
assert.equal(viewer.reportGroups()[0].links[0], other.adUrl);
assert.doesNotMatch(get('account').textContent, /Notion/);
get('brand').value = rows[0].advertiserId;
get('brand').onchange();
get('start').value = get('end').value = '2026-12-01';
get('start').onchange();
assert.equal(Number(get('total').textContent), 12);
get('format').value = 'Text';
get('format').onchange();
assert.equal(viewer.reportGroups().length, 0);
assert.equal(Number(get('total').textContent), 0);
get('format').value = 'Video';
get('format').onchange();
assert.equal(Number(get('total').textContent), 12);
get('end').value = '2026-11-30';
get('end').onchange();
assert.equal(get('print').disabled, true);
assert.equal(viewer.reportGroups().length, 0);
assert.ok(get('range-error').textContent);
get('clear').onclick();
assert.equal(get('print').disabled, false);
assert.equal(Number(get('total').textContent), 19);
get('week').onclick();
get('reset').onclick();
assert.equal(get('start').value + get('end').value, '');
assert.equal(Number(get('total').textContent), 40);
console.log('Passed weekly filters, inclusive UTC boundaries, invalid dates, account isolation and reset.');

get('next').onclick();
printEvents.onbeforeprint();
assert.equal(get('body').children.length, 17);
printEvents.onafterprint();
assert.equal(get('body').children.length, 5);
const edgeRows=[
  {...rows[0],firstShown:'2026-12-27T00:00:00Z',lastShown:'2027-01-02T04:00:00Z'},
  {...rows[1],firstShown:'2026-12-27T00:01:00+01:00',lastShown:'2027-01-02T04:00:00Z'},
  {...rows[2],firstShown:'2027-01-03T00:45:00+01:00',lastShown:'2027-01-02T23:59:00Z'}
];
viewer.loadRecords(JSON.stringify(edgeRows));
get('week').onclick();
assert.equal(get('start').value, '2026-12-27');
assert.equal(get('end').value, '2027-01-02');
printEvents.onbeforeprint();
assert.equal(Number(get('total').textContent), 2);
assert.deepEqual(Array.from(viewer.reportGroups(),g=>g.first),['2027-01-02','2026-12-27']);
assert.match(get('account').textContent,/2026-12-27.*2027-01-02.*UTC/);
printEvents.onafterprint();
console.log('Passed print pagination, time-zone offsets and a week crossing New Year.');
