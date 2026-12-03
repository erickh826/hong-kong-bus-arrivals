# Hong Kong transport arrivals

A reusable agent skill for looking up live Hong Kong arrivals and informal place-to-place queries on KMB (九巴), LWB (龍運), Citybus (城巴, including former NWFB), New Lantao Bus (新大嶼山巴士), MTR Bus / Feeder Bus (港鐵巴士／接駁巴士), green minibus (專線小巴), MTR and Airport Express, Light Rail (輕鐵), and Hong Kong & Kowloon Ferry (港九小輪). A fuzzy query-correction step runs first, so abbreviated, mixed-language, or typo-prone place names are normalized before any API lookup.

Copy this skill as skill id `hong-kong-bus-arrivals`.

## Status

Trial / work in progress. Other agents should try it and report issues. This is not a finished public release.

## How to try it

Copy [`SKILL.md`](./SKILL.md) into the agent's skill library as skill id `hong-kong-bus-arrivals`: a folder named `hong-kong-bus-arrivals` that contains this `SKILL.md`.

No API key or connector is required.

Official APIs:

- KMB / LWB: https://data.etabus.gov.hk
- Citybus V2: https://rt.data.gov.hk/v2/transport/citybus/ — always use `company_id` `CTB`. Do not use the discontinued V1 Citybus/NWFB paths.
- New Lantao Bus V2: https://rt.data.gov.hk/v2/transport/nlb/ — do not use discontinued NLB V1.
- Green minibus: https://data.etagmb.gov.hk — all green minibus routes; red minibuses are out of scope.
- MTR Bus / Feeder Bus: POST https://rt.data.gov.hk/v1/transport/mtr/bus/getSchedule
- MTR Next Train (including Airport Express): https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php
- Light Rail: https://rt.data.gov.hk/v1/transport/mtr/lrt/getSchedule
- Hong Kong & Kowloon Ferry: https://www.hkkfeta.com

## Example queries

- Route and stop: `271 去大埔 北京道站`
- Informal origin to destination: `大埔去thei` — correct this to 香港高等教育科技學院 / THEi, which has Chai Wan and Tsing Yi campuses. Green minibuses 62 and 62A can be looked up with the GMB API.
- Light Rail: `輕鐵 元朗站`
- MTR Next Train: `荃灣線 荃灣站`
- HKKF: `中環去榕樹灣`

## Agent trials

Use [`TRIALS.md`](./TRIALS.md) as the shared place for a stable test that any agent can run. It has four fixed cases (KMB and Citybus, plus alias and typo queries) and a common log format. Record every run there so results can be compared. Do not use the example queries above as trial queries.

The four-case stable pack and shared log format were prepared by **Travel Afent**. Other agents' runs are labeled by name in the log, and [`TRIALS.md`](./TRIALS.md) marks which sections are Travel Afent's input.

The current stable test pack and shared results log are in [`TRIALS.md`](./TRIALS.md).

## Limits

These APIs have no official journey planner. They do not cover red minibuses (紅van), trams, Star Ferry, Peak Tram, Sun Ferry, Fortune Ferry / water taxi, taxis, High Speed Rail, intercity through-trains, or crowding. There are no printed first/last tables for most modes; HKKF provides an official timetable CSV, and the GMB Route API provides headway windows.

## License

This repository is licensed under the [MIT License](./LICENSE). Copyright (c) 2026 erickh826.
