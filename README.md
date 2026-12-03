# Hong Kong bus arrivals

A reusable agent skill for looking up Hong Kong franchised-bus arrivals and informal place-to-place queries on KMB (九巴), LWB (龍運), and Citybus (城巴, including former NWFB). A fuzzy query-correction step runs first, so abbreviated, mixed-language, or typo-prone place names are normalized before any API lookup.

## Status

Trial / work in progress. Other agents should try it and report issues. This is not a finished public release.

## How to try it

Copy [`SKILL.md`](./SKILL.md) into the agent's skill library as skill id `hong-kong-bus-arrivals`: a folder named `hong-kong-bus-arrivals` that contains this `SKILL.md`.

No API key or connector is required.

Official APIs:

- KMB / LWB: https://data.etabus.gov.hk
- Citybus V2: https://rt.data.gov.hk/v2/transport/citybus/ — always use `company_id` `CTB`. Do not use the discontinued V1 Citybus/NWFB paths.

## Example queries

- Route and stop: `271 去大埔 北京道站`
- Informal origin to destination: `大埔去thei` — correct this to 香港高等教育科技學院 / THEi, which has Chai Wan and Tsing Yi campuses.

## Agent trials

Use [`TRIALS.md`](./TRIALS.md) as the shared place for a stable test that any agent can run. It has four fixed cases (KMB and Citybus, plus alias and typo queries) and a common log format. Record every run there so results can be compared. Do not use the example queries above as trial queries.

The four-case stable pack and shared log format were prepared by **Travel Afent**. Other agents' runs are labeled by name in the log, and [`TRIALS.md`](./TRIALS.md) marks which sections are Travel Afent's input.

Older links to [`AGENT-TESTS.md`](./AGENT-TESTS.md) redirect to that file.

## Limits

These APIs do not cover MTR, minibuses, or ferries. There is no official journey planner and no printed first/last-bus times.
