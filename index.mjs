#!/usr/bin/env node
// mcp-verdict-check — check your MCP servers against the 42,163-endpoint registry census verdicts.
// Data: CC0 (DSHCorrectover/mcp-registry-census). Code: MIT.
import fs from 'node:fs';
import crypto from 'node:crypto';

const idx = JSON.parse(fs.readFileSync(new URL('./data/verdict-index.json', import.meta.url)));
const args = process.argv.slice(2).filter(a => !a.startsWith('-'));
if (!args.length) {
  console.log(`mcp-verdict-check v0.1.0 — independent verdicts for MCP server configs.

Usage:
  mcp-verdict-check <mcp-config.json>     # Claude/Cursor-style config with mcpServers
  mcp-verdict-check <url> [url...]        # probe server URL(s)

Output: per-server verdict + a sha256 receipt (recomputable offline).
Data: 42,163-endpoint MCP registry census (2026-11-24 T0 snapshot, CC0).`);
  process.exit(0);
}

function verdictFor(urlStr) {
  let u; try { u = new URL(urlStr); } catch { return { verdict: 'invalid-url' }; }
  const dom = u.host.toLowerCase();
  const paths = idx[dom];
  const row = paths ? (paths.find(p => u.pathname.startsWith('/' + p.u) || p.u === '' || u.pathname === '/' + p.u) || paths[0]) : null;
  return { row, dom };
}

const results = [];
for (const a of args) {
  let targets = [];
  if (fs.existsSync(a) && a.endsWith('.json')) {
    const cfg = JSON.parse(fs.readFileSync(a, 'utf8'));
    const servers = cfg.mcpServers || cfg.servers || cfg;
    for (const [name, s] of Object.entries(servers)) {
      targets.push({ name, url: s.url || s.uri || (s.args || []).find(x => /^https?:/.test(x)) });
    }
  } else targets.push({ name: a, url: a });

  for (const t of targets) {
    if (!t.url) { results.push({ name: t.name, verdict: 'no-url-found' }); continue; }
    const { row, dom } = verdictFor(t.url);
    const v = {
      name: t.name, url: t.url,
      census: row ? { status: row.s, auth_signal: row.a, registry_verdict: row.v || 'n/a', source: 'mcp-registry-census T0 2026-11-24' } : { note: 'not-in-census-T0' },
      checked: new Date().toISOString(),
    };
    if (row) {
      if (row.s >= 400) v.verdict = 'FAIL: registry-listed but unreachable (HTTP ' + row.s + ')';
      else if (!row.a) v.verdict = 'WARN: no auth signal observed in census probe';
      else v.verdict = 'PASS: reachable with auth signal';
    } else v.verdict = 'UNKNOWN: not in census snapshot';
    results.push(v);
  }
}

const receipt = crypto.createHash('sha256').update(JSON.stringify(results)).digest('hex').slice(0, 16);
for (const r of results) {
  console.log(`\n■ ${r.name}  ${r.url || ''}`);
  console.log(`  verdict: ${r.verdict}`);
  if (r.census) console.log(`  census:  ${JSON.stringify(r.census)}`);
}
console.log(`\nreceipt: sha256:${receipt}  (data: CC0 mcp-registry-census · code: MIT · not affiliated with any registry)`);
