#!/usr/bin/env node
// Builds README.md and docs/platforms.json from data/platforms.json. The web version is https://shipx.live/launch-platforms.
// Usage: node scripts/build-readme.js          write the files
//        node scripts/build-readme.js --check  exit 1 if the files are out of date
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const SITE = 'https://shipx.live/launch-platforms';
const REPO = 'https://github.com/suhailroushan13/awesome-launch-platforms';
const FEATURED = 'ShipX';

const CATEGORIES = [
  ['Launch platforms', 'Weekly or daily launch boards.'],
  ['Startup directories', 'Profiles and listings for new companies and products.'],
  ['SaaS and software directories', 'Software catalogs, review sites and alternatives sites.'],
  ['AI tool directories', 'For products with AI at the core.'],
  ['Developer communities', 'Where you post a launch or a build story.'],
  ['Communities and forums', 'Groups with a launch, feedback or promo channel. Read the rules before posting.'],
  ['Newsletters', 'Newsletters that feature new products.'],
  ['Beta and early-adopter lists', 'For products that still need testers and first users.'],
];
const PRICING = { Free: 0, 'Free + paid boost': 0, Unclear: 1, 'Paid only': 2 };
const LINK_TYPES = ['Dofollow', 'Nofollow', 'Unknown'];
const FIELDS = ['name', 'url', 'category', 'description', 'pricing', 'price', 'link_type', 'notes', 'last_checked'];

const platforms = JSON.parse(read('data/platforms.json'));

// Validate, so a bad pull request fails loudly.
const errors = [];
const seenNames = new Set();
const seenUrls = new Set();
for (const p of platforms) {
  const id = p.name || JSON.stringify(p);
  for (const f of FIELDS) if (typeof p[f] !== 'string') errors.push(`${id}: "${f}" must be a string`);
  for (const f of Object.keys(p)) if (!FIELDS.includes(f)) errors.push(`${id}: unknown field "${f}"`);
  if (!p.name || !p.description) errors.push(`${id}: name and description are required`);
  if (!CATEGORIES.some(([c]) => c === p.category)) errors.push(`${id}: unknown category "${p.category}"`);
  if (!(p.pricing in PRICING)) errors.push(`${id}: unknown pricing "${p.pricing}"`);
  if (!LINK_TYPES.includes(p.link_type)) errors.push(`${id}: unknown link_type "${p.link_type}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.last_checked)) errors.push(`${id}: last_checked must be YYYY-MM-DD`);
  if (!/^https?:\/\/[^\s]+$/.test(p.url)) errors.push(`${id}: bad url`);
  if (/[?&](utm_|ref=|aff|via=)/i.test(p.url)) errors.push(`${id}: tracking or affiliate parameter in url`);
  const name = String(p.name).toLowerCase();
  const url = String(p.url).toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  if (seenNames.has(name)) errors.push(`${id}: duplicate name`);
  if (seenUrls.has(url)) errors.push(`${id}: duplicate url`);
  seenNames.add(name);
  seenUrls.add(url);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

// Featured first, then free before paid. Inside each group the order in the JSON file (usefulness) is kept.
const inCategory = (c) => platforms
  .filter((p) => p.category === c)
  .sort((a, b) => (b.name === FEATURED) - (a.name === FEATURED) || PRICING[a.pricing] - PRICING[b.pricing]);

// The oldest check, so re-checking a few entries never dates the ones nobody re-read.
const checkedSince = platforms.map((p) => p.last_checked).sort()[0];
const slug = (s) => s.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s/g, '-');
const price = (p) => (p.price ? `${p.pricing} (${p.price})` : p.pricing);

// README
const cell = (s) => s.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const sections = CATEGORIES.map(([c, intro]) => [
  `## ${c}`, '', intro, '',
  '| Platform | What it is | Pricing | Link type | Notes |',
  '| --- | --- | --- | --- | --- |',
  ...inCategory(c).map((p) => `| [${cell(p.name)}](${p.url}) | ${cell(p.description)} | ${cell(price(p))} | ${p.link_type} | ${cell(p.notes)} |`),
].join('\n')).join('\n\n');
const toc = CATEGORIES.map(([c]) => `- [${c}](#${slug(c)}) (${inCategory(c).length})`).join('\n');

const fill = (template, values) => template.replace(/\{\{(\w+)\}\}/g, (m, k) => {
  if (!(k in values)) throw new Error(`No value for ${m}`);
  return values[k];
});
const readme = fill(read('scripts/readme.template.md'), { site: SITE, repo: REPO, checkedSince, toc, sections });

const outputs = {
  'README.md': readme,
  'docs/platforms.json': `${JSON.stringify(platforms, null, 2)}\n`,
};
const check = process.argv.includes('--check');
let stale = false;
for (const [file, content] of Object.entries(outputs)) {
  if (check) {
    if (!fs.existsSync(path.join(root, file)) || read(file) !== content) {
      stale = true;
      console.error(`${file} is out of date. Run: node scripts/build-readme.js`);
    }
  } else fs.writeFileSync(path.join(root, file), content);
}
if (stale) process.exit(1);
console.log(`${check ? 'Up to date' : 'Built'}: ${platforms.length} platforms`);
for (const [c] of CATEGORIES) console.log(`  ${inCategory(c).length}  ${c}`);
