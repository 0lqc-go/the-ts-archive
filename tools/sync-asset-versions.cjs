// Give every local stylesheet and script one cache key, derived from its
// contents, on every page. A shared file is then cached once across the
// archive, and any edit refreshes it everywhere. Run after build-core-css.cjs
// and build-home-preview.cjs; `--check` fails if a page is out of date.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const site = path.join(__dirname, '..', '1-Site');
const check = process.argv.includes('--check');
const hashes = new Map();
const hashOf = file => {
  if (!hashes.has(file)) {
    const contents = fs.readFileSync(path.join(site, file), 'utf8').replace(/\r\n/g, '\n');
    hashes.set(file, crypto.createHash('sha256').update(contents).digest('hex').slice(0, 10));
  }
  return hashes.get(file);
};
const pattern = /\b(href|src)="([A-Za-z0-9._-]+\.(?:css|js))(?:\?v=[^"]*)?"/g;
const stale = [];
for (const page of fs.readdirSync(site).filter(name => name.endsWith('.html')).sort()) {
  const target = path.join(site, page);
  const html = fs.readFileSync(target, 'utf8');
  const updated = html.replace(pattern, (match, attribute, file) =>
    fs.existsSync(path.join(site, file)) ? `${attribute}="${file}?v=${hashOf(file)}"` : match);
  if (updated === html) continue;
  stale.push(page);
  if (!check) fs.writeFileSync(target, updated, 'utf8');
}
if (check && stale.length) throw Error(`Run node tools/sync-asset-versions.cjs to update: ${stale.join(', ')}`);
console.log(`Asset versions: ${hashes.size} files${stale.length ? `, ${check ? 'stale' : 'updated'} ${stale.join(', ')}` : ', all pages current'}.`);
