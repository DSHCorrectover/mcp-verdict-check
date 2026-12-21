# mcp-verdict-check

**Check your MCP servers against an independent 42,163-endpoint registry census** — verdicts + offline-recomputable receipts. No telemetry, no account, runs locally.

```bash
npx mcp-verdict-check ./mcp-config.json
# or
npx mcp-verdict-check https://your-server.example/mcp
```

What you get:
- Per-server verdict: FAIL (listed in a registry but unreachable) / WARN (no auth signal) / PASS / UNKNOWN
- A sha256 receipt — anyone can recompute it from the same inputs
- Data: MCP registry census T0 snapshot 2026-11-24, **CC0 licensed** (github.com/DSHCorrectover/mcp-registry-census)

**Not** affiliated with any registry or vendor. Independent audit data, published for the agent ecosystem.

Enterprise evidence pairs (pre/post-fix, third-party verifiable, procurement-ready): wangguigui@correctover.com
