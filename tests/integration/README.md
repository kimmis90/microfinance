# Integration tests (sandbox-only)

This folder contains sandbox-only integration test scaffolding. It is TypeScript-safe and does not perform any real network or payment calls.

Run these with your test runner of choice. These modules export helpers and scenarios for orchestrated integration tests.

## Sandbox CLI Runner

Use the built-in CLI to execute scenarios in a safe sandbox environment:

```bash
npm run sandbox -- --list
npm run sandbox -- deposit --debug
npm run sandbox -- recovery
```

The runner uses sandbox-only mock providers and enforces `NODE_ENV` safety checks.
