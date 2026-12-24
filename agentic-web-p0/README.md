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

