# HK Transit — Open Agentic Web P0

A one-route local prototype in a separate branch. Existing SKILL.md, README.md and TRIALS.md at repository root are unchanged. It is not a live travel planner or a submitted competition entry.

## Run locally (Node.js 22+)
```sh
cd agentic-web-p0
npm test
npm run build
npm run serve
```
Open http://localhost:8080/. **Route replay** is deterministic and costs no inference credits. Select a fixture and check its visible action trace. The assistant section loads the pinned open agentic web reference runtime. For the zero-credit runtime test, in another terminal run `npm run conformance` (Chrome/Chromium required; alternatively pass `--chrome /path/to/chrome` directly to the checker). The checker uses scripted model replies, not an LLM. Do not enter provider credentials unless you independently decide to run a real model call.

The build downloads the organizer repository at `287d599e180256b79786e30e5a435ef6de88050e` into ignored .upstream; creates dist; and generates the network/discovery JSON using the official builder. Runtime Apache-2.0 license remains with runtime; upstream LICENSE copied to dist. No dependencies are installed by npm test. Rebuild after source changes.

## Scope
- F2 historical route: Citybus 6 outbound, board 001032 seq 1, alight 002281 seq 36, then walk. Exact aliases and one-edit full English place-name correction; not a general journey planner.
- Front agent interprets the question and delegates to transit_agent; only the latter calls resolve_route and get_arrivals. Capabilities read describes the supported data. All actions read-only. No cross-origin callers enabled in P0; no partner call, MCP facade, paid model or deployment.
- Manual replay uses same functions as tool wrappers. Synthetic timestamp and invented ETA rows deliberately exercise the direction filter; not a current estimate. Future requests produce route only; unsupported locations cannot silently default to F2.
- Sources: repository [TRIALS.md](../TRIALS.md), [Citybus official dataset](https://data.gov.hk/en-data/dataset/ctb-eta-transport-realtime-eta), [upstream runtime and checker](https://github.com/cognizant-ai-labs/agentic-web/tree/287d599e180256b79786e30e5a435ef6de88050e).

## Acceptance
Run unit tests for F2 and a new typo, wrong direction/stop/past, scheduled label, valid empty/opposite-only vs failure, zero future feed reads and unsupported inputs. Optional browser smoke (Python Playwright and Chromium installed): with the server running, `CHROME_PATH=/path/to/chromium python tests/browser_smoke.py`. It intercepts all model requests locally and checks actual runtime tool receipts; it is not the organizer's full checker. Scripted conformance checks the browser runtime; transit accuracy and real model behavior require separate checks. P1: verify live API data/terms, guest inference with dedicated server-side bounded budget, external read sharing and official conformance against the public build. No publish or registration authorized.

Local verification (2026-12-24): Node unit tests, official network build, and isolated Chromium scripted-model smoke passed; the official conformance checker itself could not initialize in the restricted cloud sandbox (`os.networkInterfaces()` denied). Run it unmodified on a normal machine before treating conformance as passed. CRUSE disabled deliberately (plain text responses). No live ETA or actual provider calls.


## Vercel preview, and optional first real-model test

Create a separate Vercel project for branch `agent/open-agentic-web-citybus6`, Root Directory `agentic-web-p0`, framework Other. The included vercel.json runs the tests and official build, then serves dist. First deploy without variables to verify P0.

**Do not enable the inference route on an unprotected or production deployment.** Enable Vercel Authentication / deployment protection first and confirm a signed-out browser cannot reach the API or page. Only then add these to **Preview**, not Production, and redeploy:
- `P1_PREVIEW_ENABLED` = `1`
- `OPENROUTER_API_KEY` = a dedicated key created by the owner and pasted directly into Vercel (never into GitHub or chat)
- `OPENROUTER_MODEL` = a current explicit OpenRouter tool-capable model ID ending in `:free` (no `openrouter/free` roulette, no paid fallback)

Vercel system variables must be exposed (`VERCEL_ENV`, `VERCEL_URL`). Open the exact deployment URL, not a branch alias. The manifest gets the public router URL, not the key. Browser runtime uses publisher-funded inference by default in a fresh browser profile (optional BYOK is a separate direct provider path), and the function forwards bounded SSE requests to a fixed free model. The route fails closed without valid preview config. Max input 100 KB, 40 messages, 600 output tokens per call, 30 s timeout; only the four known tool names are accepted. Provider 429 or error returns a plain error; it never falls back to a paid model. Origin checks alone are **not** authentication or durable rate limiting. Before a public judging deployment, implement durable global budget limits, verify real traffic and access, and switch synthetic ETA to validated live data.

Local tests use fake keys and stubbed upstream responses. No live API calls are made, and no model was selected or deployed during this change.

