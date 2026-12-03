---
name: Hong Kong bus arrivals
description: >-
  Use when the user asks for Hong Kong franchised-bus arrivals, wait times, or
  how to get between places on KMB, LWB, or Citybus (including former NWFB).
  Apply this first when the query is informal, abbreviated, typo-prone, or in
  the form 「A去B」, so place names can be corrected before lookup. Do not use for
  MTR, minibuses, or ferries.
---
# Hong Kong bus arrivals (KMB, LWB, Citybus)

Look up live arrival times from the official public APIs. No API key or connector is required. Use V2 for Citybus; do not call the discontinued V1 Citybus/NWFB paths.

Always fetch ETA fresh. Reuse route and stop lists already fetched in this conversation when they are still current (KMB/LWB static data updates daily at 05:00 Hong Kong time; Citybus route and stop data updates when the operator adjusts them).

## Correct the query first

Before any API lookup, normalize informal queries and say the correction in the reply (original wording → canonical places). Do not skip this step for mixed Chinese/English, abbreviations, or typo-prone tokens.

### Parse

- Origin to destination: `去`, `由…到`, `到`, `至`, `→`, `to`, or a clear `A-B` place pair (for example `大埔去thei`).
- Otherwise treat it as a route-number plus stop or destination lookup (existing arrival flow).

### Normalize

Trim punctuation, collapse spaces, and lowercase English. Expand tokens with the alias table, then fuzzy-match anything still unresolved against official stop names and route origin/destination names.

Alias matching for short English must be a whole token (word boundaries), case-insensitive. Never substring-match a 3-letter code inside another word (for example `IVE` inside `RIVERSIDE` or `DRIVE`).

If two readings remain plausible, such as two campuses, present both or ask once. For a broad area such as `大埔`, do not pick a random minor stop: prefer a major hub the routes actually use (`大埔墟站`, `大埔中心`, `太和站`) unless the user named an estate or road.

### Landmark aliases

Expand these (and obvious typo variants of the English forms) before matching stops. This list is a seed, not exhaustive; still match against live stop and route names.

- `thei`, `THEI`, `高科院`, `高等教育科技學院`, `香港高等教育科技學院` → 香港高等教育科技學院 (THEi). Two campuses; disambiguate or show both:
  - Chai Wan: 133 Shing Tai Road / 柴灣盛泰道133號. Search stop names `盛泰道`, `城巴車廠` / `城巴柴灣車廠`, `柴灣工業城`, and `香港專業教育學院` on this corridor (the KMB stop of that name sits by Shing Tai Road, next to the campus). Official last-mile franchised buses include Citybus 788, 8, and 85. Official site also lists green minibuses 62 and 62A; those are outside these APIs.
  - Tsing Yi: Room C215a, 2/F, Block C, IVE (Tsing Yi), 20 Tsing Yi Road / 青衣路20號香港專業教育學院（青衣）C座. Search `美景花園`, `長青`, `長青邨`. Official franchised buses include 243M, 249M, 241X, 42, 42A, 43, 43A, 43M, 49M.
- `IVE`, `專業教育學院` → 香港專業教育學院 (several campuses: Tsing Yi, Haking Wong / 黃克競, Chai Wan / Shing Tai Road, and others). Disambiguate.
- `科大` / HKUST → 香港科技大學
- `中大` / CUHK → 香港中文大學 (大學站 area)
- `港大` / HKU → 香港大學
- `理大` / PolyU → 香港理工大學
- `城大` / CityU → 香港城市大學
- `浸大` / `浸會` / HKBU → 香港浸會大學
- `嶺大` / Lingnan → 嶺南大學
- `教大` / EdUHK → 香港教育大學
- `都大` / HKMU / OUHK → 香港都會大學
- `恒大` / Hang Seng → 香港恒生大學
- `樹仁` / Shue Yan → 香港樹仁大學

### Fuzzy match against official names

- Exact and case-insensitive matches first.
- Chinese substring only if the token is at least 2 characters; English substring only if the token is at least 4 letters, unless it is a known whole-token alias.
- Compound stop names are normal: `北京道` may appear as `廣東道,北京道`.
- Prefer `name_tc` / `dest_tc` when the user wrote Chinese.
- For English tokens of length 4 or more, allow a single-character typo (edit distance 1) against stop or alias tokens.
- If a landmark has no identically named stop, use the alias's search names and nearby stops on the same road. Do not invent stop ids.

### After correction: arrivals vs A-to-B

If the query is a route plus stop, continue with Choose the API and Shared steps below.

If it is origin to destination, these APIs have no journey planner. Build the path from route and stop data:

1. State the correction, including campus addresses when a place has more than one site.
2. Collect candidate stops for each end from aliases, name matches, and (when needed) nearby named stops on the same corridor.
3. First scan route lists for a variant whose ends sit in the two areas. If none, use `route-stop` or `stop-eta` to find a route that actually stops in both areas. Query both operators when the route appears on both lists.
4. Prefer a direct franchised-bus route. Name the boarding stop, alighting stop, and a short walking note when the alight stop is not the entrance.
5. If there is no direct route, say so. Suggest a bus-to-bus interchange only when both legs are verified in the APIs. These APIs are bus-only: do not invent an MTR itinerary; you may note that a rail transfer might be shorter, without fabricating times or station-to-station steps.
6. Fetch live ETA at the chosen boarding stop when it helps. An empty feed means no upcoming bus in the API, not that the route does not exist; say that plainly. Do not guess first or last departure times.

## Choose the API

- 九巴 / KMB or 龍運 / LWB → KMB API.
- 城巴 / Citybus, or 新巴 / NWFB → Citybus V2 API (`company_id` is always `CTB`; former NWFB routes are included).
- If the operator is not named, look the route number up in both route lists. If it appears on both, or the user is at a joint-operated stop, query both and merge the arrivals, labelled by operator.

Do not invent stop ids.

## KMB / LWB

Base: `https://data.etabus.gov.hk`

- Route list: `/v1/transport/kmb/route/`
- One route: `/v1/transport/kmb/route/{route}/{direction}/{service_type}` — `direction` is `outbound` or `inbound`
- All stops: `/v1/transport/kmb/stop/`
- One stop: `/v1/transport/kmb/stop/{stop_id}`
- Stops on a route: `/v1/transport/kmb/route-stop/{route}/{direction}/{service_type}` — each item has `seq` and `stop` (stop id only)
- ETA at a stop for a route: `/v1/transport/kmb/eta/{stop_id}/{route}/{service_type}`
- ETA for every stop on a route: `/v1/transport/kmb/route-eta/{route}/{service_type}`
- All routes at a stop: `/v1/transport/kmb/stop-eta/{stop_id}`

Paths are case-sensitive. `bound` in payloads is `O` (outbound) or `I` (inbound). A route can have more than one `service_type`; the same arrival is often repeated on every type at that stop — deduplicate by `eta` + `dest_tc` + `eta_seq`.

## Citybus (including former NWFB)

Base: `https://rt.data.gov.hk/v2/transport/citybus/`

- Company: `company/CTB`
- Route list: `route/CTB`
- One route: `route/CTB/{route}`
- Stops on a route: `route-stop/CTB/{route}/{direction}` — `direction` is `outbound` or `inbound`; each item has `seq` and a 6-digit zero-padded `stop` id
- One stop: `stop/{stop_id}` — there is no full stop-list endpoint; resolve names by fetching each stop id from `route-stop`
- ETA at a stop for a route: `eta/CTB/{stop_id}/{route}` — up to three arrivals; may include both directions if the stop is served both ways

This API returns only Citybus-operated trips. On jointly operated routes it does not include the other operator's ETAs; a remark such as `九巴時段` / `KMB Cycle` means that slot is run by KMB — then fetch the KMB API for those arrivals instead of treating the remark as a Citybus time.

## Shared steps (route + stop arrivals)

1. After query correction, parse the route number, the destination or direction, and the stop name or place.
2. Filter the route list(s). Pick the variant whose `dest_tc` / `dest_en` matches the requested destination (partial match is fine, e.g. 大埔 → 大埔(富亨)). If two destinations remain plausible, ask once.
3. Load `route-stop` for the chosen direction (and every KMB `service_type`), and join each stop id to stop names (`name_tc`, `name_en`, `name_sc`).
4. Match the requested stop against those names. Names are often compound, e.g. 北京道 may appear as `廣東道,北京道` / `PEKING ROAD, CANTON ROAD`. Prefer a substring match on the chosen direction. If several stops still match, pick the one on the requested route and direction, or ask.
5. Fetch the ETA endpoint(s). Deduplicate identical arrivals. If both operators return data, show both and say which company each trip is.
6. Reply in the user's language. Times are Hong Kong time (`Asia/Hong_Kong`): show the clock time and how many minutes away, plus the official stop name and destination. If `rmk_tc` is `原定班次` (or `rmk_en` is `Scheduled Bus`), label it as a scheduled time, not a live estimate. An empty remark is a live estimate. Mention other remarks (such as `九巴時段`) in the user's language. Mention the ETA `data_timestamp` when it is more than a minute old, or when it helps the user judge freshness.

## Limits

These APIs cover routes, stops, and estimated arrivals (ETA roughly every minute). They do not include printed first/last-bus times or frequency tables; if the user asks for those, say so and check the operator's site instead of guessing.

They also do not cover minibuses, MTR, or ferries. If the official last-mile option is a minibus, say that it is outside these APIs.

If there is no ETA, say that plainly (the stop may not be served in that direction, or there may be no upcoming bus in the feed).

## Record a trial

If you are trialling this skill for comparison across agents, run the stable test pack in the repository's `TRIALS.md` and append your result there. Do not use the example queries in this skill or in `README.md` as trial queries.
