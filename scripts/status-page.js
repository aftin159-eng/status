// Builds the public status page from Beacon's uptime checks.
// Usage: node scripts/status-page.js <previous status.json or empty> <up|down> <out dir>
// Writes <out>/status.json (last 7 days of hourly checks) and <out>/index.html (no JavaScript, works on cheap phones).
const fs = require('fs');
const path = require('path');

const KEEP = 24 * 7;

// The previous file is fetched from the live page, so keep only well-formed entries.
function cleanHistory(raw) {
  let list;
  try { list = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(list)) return [];
  return list.filter(e => e && typeof e.up === 'boolean' && typeof e.at === 'string' && !isNaN(Date.parse(e.at)))
    .map(e => ({ at: new Date(e.at).toISOString(), up: e.up }));
}

function addCheck(history, up, at) {
  return [...history, { at: at.toISOString(), up }].slice(-KEEP);
}

function render(history) {
  const last = history[history.length - 1];
  const upCount = history.filter(e => e.up).length;
  const pct = history.length ? (100 * upCount / history.length).toFixed(1) : '100.0';
  const when = last.at.replace('T', ' ').slice(0, 16) + ' UTC';
  const state = last.up ? 'Working normally' : 'Down: we are working on it';
  const day = history.slice(-24).map(e =>
    `<li class="${e.up ? 'up' : 'down'}" title="${e.at.slice(0, 16)} ${e.up ? 'up' : 'down'}"><span>${e.up ? 'up' : 'down'}</span></li>`).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="300"><title>Portal status</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;margin:0 auto;max-width:40rem;padding:1rem;background:#fff;color:#111}
.box{border-radius:.5rem;padding:1rem;color:#fff;font-size:1.3rem;font-weight:700}
.box.up{background:#1a7f37}.box.down{background:#b42318}
ul{list-style:none;display:flex;gap:2px;padding:0;margin:.5rem 0}
li{flex:1;height:2rem;border-radius:2px}li.up{background:#1a7f37}li.down{background:#b42318}
li span{position:absolute;left:-9999px}
@media (prefers-color-scheme:dark){body{background:#111;color:#eee}}
</style></head><body>
<h1>Portal status</h1>
<p class="box ${last.up ? 'up' : 'down'}">${state}</p>
<p>Last checked: ${when}. Checked every hour from outside the portal.</p>
<p>Up ${pct}% of the last ${history.length} hourly checks (up to 7 days).</p>
<h2>Last 24 checks</h2>
<ul aria-label="Last 24 hourly checks, oldest first">${day}</ul>
<p>If the portal is down, we tell every school within 24 hours and fix it before any new work.</p>
</body></html>
`;
}

if (require.main === module) {
  const [prevFile, result, out] = process.argv.slice(2);
  if (!['up', 'down'].includes(result) || !out) {
    console.error('Usage: node scripts/status-page.js <previous.json> <up|down> <out dir>');
    process.exit(1);
  }
  const prev = prevFile && fs.existsSync(prevFile) ? fs.readFileSync(prevFile, 'utf8') : '[]';
  const history = addCheck(cleanHistory(prev), result === 'up', new Date());
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'status.json'), JSON.stringify(history));
  fs.writeFileSync(path.join(out, 'index.html'), render(history));
}

module.exports = { cleanHistory, addCheck, render, KEEP };
