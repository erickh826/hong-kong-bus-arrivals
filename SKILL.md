---
name: Hong Kong transport arrivals
description: Use this when looking up live Hong Kong arrivals or informal place-to-place trips on franchised buses (KMB, LWB, Citybus, NLB, MTR Bus), green minibuses, MTR and Airport Express, Light Rail, or Hong Kong & Kowloon Ferry.
---

# Hong Kong transport arrivals (franchised buses, green minibus, MTR, Light Rail, HKKF)

Look up live arrival times from the official public APIs. No API key or connector is required.

In scope: KMB, LWB, Citybus (including former NWFB), New Lantao Bus (NLB), MTR Bus / Feeder Bus, green minibus (GMB / 專線小巴), MTR heavy rail including Airport Express, Light Rail, and Hong Kong & Kowloon Ferry (HKKF / 港九小輪).

Use V2 for Citybus and NLB. Do not call discontinued V1 Citybus/NWFB paths, or NLB V1 (`https://rt.data.gov.hk/v1/transport/nlb/`, which was withdrawn after 31 December 2022).

Always fetch ETA fresh. Reuse route, stop, and station lists already fetched in this conversation when they are still current (KMB/LWB static data updates daily at 05:00 Hong Kong time; Citybus, NLB, GMB, and MTR static lists update when the operator adjusts them).

## Correct the query first

Before any API lookup, normalize informal queries and say the correction in the reply (original wording → canonical places). Do not skip this step for mixed Chinese/English, abbreviations, or typo-prone tokens.

### Parse

- Origin to destination: `去`, `由…到`, `到`, `至`, `→`, `to`, or a clear `A-B` place pair (for example `大埔去thei`).
- Otherwise treat it as a route, line, or stop/station lookup (existing arrival flow).

### Normalize

Trim punctuation, collapse spaces, and lowercase English. Expand tokens with the alias table, then fuzzy-match anything still unresolved against official stop, pier, and station names and route origin/destination names.

Alias matching for short English must be a whole token (word boundaries), case-insensitive. Never substring-match a 3-letter code inside another word (for example `IVE` inside `RIVERSIDE` or `DRIVE`).

If two readings remain plausible, such as two campuses, present both or ask once. For a broad area such as `大埔`, do not pick a random minor stop: prefer a major hub the routes actually use (`大埔墟站`, `大埔中心`, `太和站`) unless the user named an estate or road.

### Landmark aliases

Expand these (and obvious typo variants of the English forms) before matching stops. This list is a seed, not exhaustive; still match against live stop, station, and route names.

- `thei`, `THEI`, `高科院`, `高等教育科技學院`, `香港高等教育科技學院` → 香港高等教育科技學院 (THEi). Two campuses; disambiguate or show both:
  - Chai Wan: 133 Shing Tai Road / 柴灣盛泰道133號. Search stop names `盛泰道`, `城巴車廠` / `城巴柴灣車廠`, `柴灣工業城`, and `香港專業教育學院` on this corridor (the KMB stop of that name sits by Shing Tai Road, next to the campus). Official last-mile options include Citybus 788, 8, and 85, and green minibuses 62 and 62A (Hong Kong Island). Look the minibuses up with the GMB API.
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
- Prefer `name_tc` / `dest_tc` (or the operator's Traditional Chinese equivalent) when the user wrote Chinese.
- For English tokens of length 4 or more, allow a single-character typo (edit distance 1) against stop, station, or alias tokens.
- If a landmark has no identically named stop, use the alias's search names and nearby stops on the same road. Do not invent stop, station, or pier ids.

### After correction: arrivals vs A-to-B

If the query is a route, line, or stop/station, continue with Choose the API and the mode sections below.

If it is origin to destination, these APIs have no official journey planner. Build the path from official route, stop, and station data:

1. State the correction, including campus addresses when a place has more than one site.
2. Collect candidate stops, stations, or piers for each end from aliases, name matches, and (when needed) nearby named stops on the same corridor.
3. First scan route and line lists for a variant whose ends sit in the two areas. If none, use route-stop, stop-eta, stop-route, or the equivalent list for that mode to find a service that actually stops in both areas. Query both KMB and Citybus when a bus route appears on both lists. For a green minibus number, check the region (and the other regions if it may collide).
4. Prefer a direct route on one operator. Name the boarding point, alighting point, and a short walking note when the alight point is not the entrance.
5. If there is no direct route, say so. You may suggest a transfer only when every leg is verified in these official APIs and uses only in-scope modes (KMB/LWB, Citybus, NLB, GMB, MTR, Light Rail, MTR Bus, HKKF). Do not invent MTR station-to-station times, unofficial modes, or a rail itinerary you have not checked. You may note that a rail transfer might be shorter, but only after looking up the relevant Next Train or Light Rail feeds if you quote times.
6. Fetch live ETA at the chosen boarding point when it helps. An empty feed means no upcoming trip in the API, not that the route does not exist; say that plainly. Do not guess first or last departure times. The only official schedule tables in these APIs are the HKKF `time_table` CSV and the headway windows on the GMB Route API — use those when they apply, and otherwise point the user to the operator's site.

## Choose the API

- 九巴 / KMB or 龍運 / LWB → KMB API.
- 城巴 / Citybus, or 新巴 / NWFB → Citybus V2 API (`company_id` is always `CTB`; former NWFB routes are included).
- 新大嶼山巴士 / NLB → NLB V2 API.
- 專線小巴 / green minibus / GMB → GMB API. Route numbers are unique only within a region (`HKI`, `KLN`, `NT`) and may collide across regions. Red minibuses (紅van) are out of scope.
- 港鐵巴士 / MTR Bus / Feeder Bus (for example `K12`, `K51`, `506`) → MTR Bus API (POST). This is not the MTR Next Train API.
- Light Rail / 輕鐵 → Light Rail Next Train API. Airport Express is not Light Rail.
- MTR lines including Airport Express (`AEL`) → MTR Next Train API. This does not cover Light Rail, High Speed Rail, or intercity through-trains.
- 港九小輪 / HKKF → HKKF API.

If the operator is not named, look the route number, line, or stop/station up in the relevant lists. If a bus route appears on both the KMB and Citybus lists, or the user is at a joint-operated stop, query both and merge the arrivals, labelled by operator. For a rail query, use Next Train or Light Rail as appropriate (`AEL` is Next Train, not Light Rail).

Do not invent stop, station, or pier ids.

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

## New Lantao Bus (NLB)

Base: `https://rt.data.gov.hk/v2/transport/nlb/` (GET only; V1 was discontinued after 31 December 2022).

- Route list: `route.php?action=list` — each item has `routeId`, `routeNo`, `routeName_c` / `_s` / `_e`, `overnightRoute` (1 overnight, else 0), `specialRoute` (1 special, else 0)
- Stops on a route: `stop.php?action=list&routeId={routeId}` — stops are in sequence and include `stopId`, `stopName_*`, `stopLocation_*`, fares, and `someDepartureObserveOnly` (1 if only some departures serve the stop)
- ETA: `stop.php?action=estimatedArrivals&routeId={routeId}&stopId={stopId}&language=en|zh|cn` (`en` English, `zh` Traditional Chinese, `cn` Simplified Chinese)

`routeNo` is not unique: the same number has a separate `routeId` per direction, and special or variant trips have their own `routeId`. Match `routeName_*` (origin `>` destination) and then use that `routeId`. There is no all-stops endpoint.

If estimated arrivals are not available, the `estimatedArrivals` array is omitted. Each arrival has `estimatedArrivalTime`, `routeVariantName`, `departed` (1 if the trip has already left the first stop, else 0), `noGPS` (1 if the bus has GPS, else 0), `wheelChair`, and `generateTime`. When `departed` is 0, the spec says the time is calculated from the timetable and the actual departure may change. When `noGPS` is 0, the spec says the estimate is from historical data, not real-time traffic. Times are naive `yyyy-MM-dd HH:mm:ss` values in Hong Kong time. Mention a non-empty `message` and a stale `generateTime` when useful.

## Green minibus (GMB / 專線小巴)

Base: `https://data.etagmb.gov.hk` (no API key). Covers all green minibus routes since October 2022. Responses wrap `type`, `version`, `generated_timestamp` (Hong Kong time), and `data`.

- Route list: `GET /route` or `GET /route/{HKI|KLN|NT}`
- One route: `GET /route/{region}/{route_code}` or `GET /route/{route_id}` — returns every variation; each has `route_id`, `description_*`, and `directions[]` with `route_seq` (1 or 2; circular routes use 1), `orig_*`, `dest_*`, optional `remarks_*`, and `headways` (`start_time`, `end_time`, `frequency`)
- One stop: `GET /stop/{stop_id}` — coordinates and `enabled` only; no stop name
- Stops on a route: `GET /route-stop/{route_id}/{route_seq}` — `stop_seq`, `stop_id`, `name_tc` / `name_sc` / `name_en`
- Routes at a stop: `GET /stop-route/{stop_id}` — `route_id`, `route_seq`, `stop_seq`, and the stop name on that route
- ETA at a route-stop: `GET /eta/route-stop/{route_id}/{route_seq}/{stop_seq}` or `GET /eta/route-stop/{route_id}/{stop_id}` (the latter returns every occurrence of that stop on the route)
- ETA at a stop for every route: `GET /eta/stop/{stop_id}`

A stop may have different names on different routes; coordinates stay the same. Resolve names from `route-stop` or `stop-route`, not from `/stop/{stop_id}`.

When `enabled` is true, each ETA has `eta_seq`, `diff` (minutes), `timestamp` (absolute, with `+08:00`), and `remarks_*`. Label `remarks_en` `Scheduled` / `remarks_tc` `未開出` as a scheduled time, not a live estimate; a null remark is a live estimate. When `enabled` is false, show `description_*` (ETA unavailable) instead of inventing times. Up to three arrivals are typical. Optional last-update endpoints exist under `/last-update/...` if you need to check freshness of static lists.

## MTR Bus / Feeder Bus

`POST https://rt.data.gov.hk/v1/transport/mtr/bus/getSchedule` with JSON body `{"language":"en"|"zh","routeName":"K12"}`. This is POST, not GET. HTTP 400, 429, and 500 are documented. The feed updates about every 10 seconds.

`routeName` is the published route number (for example `K12`, `K51`, `506`). The list in the official spec does not mean every variant is running. A valid result requires both `language` and `routeName`.

The payload includes `routeName`, `status` (`"1"` normal, `"0"` error or alert), `footerRemarks` (disclaimer — show it when present), and `busStop[]`. Each stop has `busStopId` (for example `K12-D010`) and `isSuspended` (`"1"` suspended, `"0"` normal). This API does not return stop names: join `busStopId` to `STATION_ID` in the official stops CSV `https://opendata.mtr.com.hk/data/mtr_bus_stops.csv` (`STATION_NAME_CHI`, `STATION_NAME_ENG`, `DIRECTION`, `STATION_SEQNO`). Route metadata is also in `https://opendata.mtr.com.hk/data/mtr_bus_routes.csv`.

Each bus has `arrivalTimeInSecond` / `arrivalTimeText`, `departureTimeInSecond` / `departureTimeText`, and `isScheduled` (`"1"` timetable-based, `"0"` real-time). Prefer the text fields when they are present (`N minutes` / `N 分鐘`, `Arriving / Departed` / `即將到站/已離開`, `Departing / Departed` / `即將開出/已離開`). First stops of a non-circular route may have no arrival text; a large sentinel such as `arrivalTimeInSecond` `108000` is not a real 30-hour wait — use departure time there. `lineRef` combines the route with a destination initial (`CIR` on circular routes). An empty `busStop` array means no upcoming trip in the feed (for example the route is not operating at that hour); say so, and do not guess first or last times. If you receive HTTP 429, wait and retry.

## MTR Next Train (including Airport Express)

`GET https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line={line}&sta={sta}&lang=EN|TC`

`line` and `sta` are both required and must be a valid pair. Optional `lang` is `EN` (default) or `TC`. HTTP 429 and 500 are documented. The feed updates about every 10 seconds. Do not use this API for Light Rail (use the Light Rail API), High Speed Rail, or intercity through-trains. There is no crowding or occupancy field.

Line codes: `AEL` Airport Express, `TCL` Tung Chung Line, `TML` Tuen Ma Line, `TKL` Tseung Kwan O Line, `EAL` East Rail Line, `SIL` South Island Line, `TWL` Tsuen Wan Line, `ISL` Island Line, `KTL` Kwun Tong Line, `DRL` Disneyland Resort Line.

Look up station codes and names in the official parameter table, or in `https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv` (`Line Code`, `Station Code`, `Chinese Name`, `English Name`). Interchange stations have different codes on different lines only when the official table says so; never invent a code.

Top-level fields: `status` (`1` normal, `0` error or alert), `message`, optional `url` for special-service notices, `curr_time`, `sys_time`, and optional `isdelay` (`Y` delayed, `N` on time). Data is keyed as `{line}-{sta}` and may include `UP` and `DOWN` arrays of up to four upcoming trains. Official UP/DOWN ends:

- AEL: UP `AIR` / `AWE`; DOWN `HOK`
- TCL: UP `TUC`; DOWN `HOK`
- TML: UP `TUM`; DOWN `WKS`
- TKL: UP `POA` / `LHP`; DOWN `TIK` / `NOP`
- EAL: UP `LMC` / `LOW` / `SHS` / `TAP` / `RAC` / `FOT` / `SHT`; DOWN `ADM` / `HUH` / `MKK`
- SIL: UP `SOH`; DOWN `ADM`
- TWL: UP `TSW`; DOWN `CEN`
- ISL: UP `CHW`; DOWN `KET`
- KTL: UP `TIK`; DOWN `WHA`
- DRL: UP `SUN`; DOWN `DIS`

Each train has official `dest` (3-letter station code), `plat`, `time` (`yyyy-MM-dd HH:mm:ss`, Hong Kong time), and `seq` (`1`–`4`). Use `time` as the estimated arrival or departure; convert it to clock time and minutes away. The official dictionary marks `ttnt`, `valid`, and `source` as dummy — do not treat them as the contract. For East Rail only, optional `timetype` is `A` (arrival) or `D` (departure), and optional `route` is `RAC` when the train runs via Racecourse instead of Fo Tan. If `status` is 0, show `message` (and `url` when present). If a direction array is missing or the times are `"-"`, say that no upcoming train is in the feed. If you receive HTTP 429, wait and retry.

## Light Rail

`GET https://rt.data.gov.hk/v1/transport/mtr/lrt/getSchedule?station_id={id}&with_special=0|1`

`station_id` is required. `with_special` is optional: `0` or omitted returns regular routes only; `1` includes special routes. HTTP 429 and 500 are documented. The feed updates about every 10 seconds.

There is no station-list endpoint. Resolve names to `station_id` from this official table (data dictionary v1.2, effective 5 July 2026). On that date 屯門泳池站 was renamed 海皇路站 / Hoi Wong Road; the id is `250`.

| id | en | tc | id | en | tc |
| --- | --- | --- | --- | --- | --- |
| 1 | Tuen Mun Ferry Pier | 屯門碼頭 | 10 | Melody Garden | 美樂 |
| 15 | Butterfly | 蝴蝶 | 20 | Light Rail Depot | 輕鐵車廠 |
| 30 | Lung Mun | 龍門 | 40 | Tsing Shan Tsuen | 青山村 |
| 50 | Tsing Wun | 青雲 | 60 | Kin On | 建安 |
| 70 | Ho Tin | 河田 | 75 | Choy Yee Bridge | 蔡意橋 |
| 80 | Affluence | 澤豐 | 90 | Tuen Mun Hospital | 屯門醫院 |
| 100 | Siu Hong | 兆康 | 110 | Kei Lun | 麒麟 |
| 120 | Ching Chung | 青松 | 130 | Kin Sang | 建生 |
| 140 | Tin King | 田景 | 150 | Leung King | 良景 |
| 160 | San Wai | 新圍 | 170 | Shek Pai | 石排 |
| 180 | Shan King (North) | 山景 (北) | 190 | Shan King (South) | 山景 (南) |
| 200 | Ming Kum | 鳴琴 | 212 | Tai Hing (North) | 大興 (北) |
| 220 | Tai Hing (South) | 大興 (南) | 230 | Ngan Wai | 銀圍 |
| 240 | Siu Hei | 兆禧 | 250 | Hoi Wong Road | 海皇路 |
| 260 | Goodview Garden | 豐景園 | 265 | Siu Lun | 兆麟 |
| 270 | On Ting | 安定 | 275 | Yau Oi | 友愛 |
| 280 | Town Centre | 市中心 | 295 | Tuen Mun | 屯門 |
| 300 | Pui To | 杯渡 | 310 | Hoh Fuk Tong | 何福堂 |
| 320 | San Hui | 新墟 | 330 | Prime View | 景峰 |
| 340 | Fung Tei | 鳳地 | 350 | Lam Tei | 藍地 |
| 360 | Nai Wai | 泥圍 | 370 | Chung Uk Tsuen | 鍾屋村 |
| 380 | Hung Shui Kiu | 洪水橋 | 390 | Tong Fong Tsuen | 塘坊村 |
| 400 | Ping Shan | 屏山 | 425 | Hang Mei Tsuen | 坑尾村 |
| 430 | Tin Shui Wai | 天水圍 | 435 | Tin Tsz | 天慈 |
| 445 | Tin Yiu | 天耀 | 448 | Locwood | 樂湖 |
| 450 | Tin Wu | 天湖 | 455 | Ginza | 銀座 |
| 460 | Tin Shui | 天瑞 | 468 | Chung Fu | 頌富 |
| 480 | Tin Fu | 天富 | 490 | Chestwood | 翠湖 |
| 500 | Tin Wing | 天榮 | 510 | Tin Yuet | 天悅 |
| 520 | Tin Sau | 天秀 | 530 | Wetland Park | 濕地公園 |
| 540 | Tin Heng | 天恒 | 550 | Tin Yat | 天逸 |
| 560 | Shui Pin Wai | 水邊圍 | 570 | Fung Nin Road | 豐年路 |
| 580 | Hong Lok Road | 康樂路 | 590 | Tai Tong Road | 大棠路 |
| 600 | Yuen Long | 元朗 | 920 | Sam Shing | 三聖 |

Response: `status` (`1` normal, `0` error or alert), `system_time`, and `platform_list[]` with `platform_id` and `route_list`. Each trip has `train_length`, `arrival_departure` (`A` remaining arrival time at a normal stop; `D` remaining departure time at a terminus), `dest_en` / `dest_ch`, `time_en` / `time_ch`, `route_no`, `stop` (whether the line is stopped), and `special`. Time strings may be `N min` / `N 分鐘`, `arriving` / `即將抵達`, `departing` / `正在離開`, or `-` (arriving or departing now). If `special` is `0`, use `route_no`. If `special` is `1`, use `additionalInfo1` as the route number (for example `751P*` or `SPR` for a special trip) and do not use `route_no`; show `routeRemarkEng2` / `routeRemarkChi2` when present. If you receive HTTP 429, wait and retry.

## Hong Kong & Kowloon Ferry (HKKF / 港九小輪)

Base: `https://www.hkkfeta.com` (GET). HTTP 422, 429, and 500 are documented. ETA data updates about every minute.

- Pier: `/opendata/pier/{pier_id}` — valid pier ids: `1` Central Pier 4, `2` Central Pier 6, `3` Yung Shue Wan, `4` Peng Chau, `5` Sok Kwu Wan, `6` Hei Ling Chau. Returns `name_tc` / `name_en` / `name_sc`, `lat`, `long`.
- Routes: `/opendata/route` — four routes (confirm names on the live list):
  - `1` Central Pier 4 ↔ Sok Kwu Wan / 中環4號橋–索罟灣
  - `2` Central Pier 4 ↔ Yung Shue Wan / 中環4號橋–榕樹灣
  - `3` Central Pier 6 ↔ Peng Chau / 中環6號橋–坪洲
  - `4` Peng Chau ↔ Hei Ling Chau / 坪洲–喜靈洲
- Timetable (CSV): `/opendata/time_table/{route_id}/{inbound|outbound}`
- ETA (JSON): `/opendata/eta/{route_id}/{inbound|outbound}` — running ferries only; each item has `route_id`, `direction`, `date`, `session_time`, and `ETA` (ISO timestamp with `+08:00`)
- Fares (CSV): `/opendata/fare_table/{route_id}`

`inbound` is towards the route's origin (official example: Yung Shue Wan → Central Pier 4); `outbound` is towards the destination. Use the Route API `origin_*` / `destination_*` fields with that rule. The timetable CSV may repeat the route's two ends in its origin/destination columns for both directions — go by the `direction` path and column, then read the weekday and Sunday/public-holiday time columns. Remarks in the CSV may include extra markup; use what is readable and do not invent sailings.

An empty ETA `data` array means no running ferry is in the feed, not that the route is closed for the day. For scheduled first/last or later sailings, use the official `time_table` CSV instead of guessing. If you receive HTTP 429, wait and retry.

## Shared steps (arrivals)

1. After query correction, parse the route number or line, the destination or direction, and the stop, station, or pier.
2. Filter the official list for that mode. Pick the variant whose destination matches the request (partial match is fine, e.g. 大埔 → 大埔(富亨)). If two destinations remain plausible, ask once.
3. Load the stop or station list for the chosen direction (and every KMB `service_type`, every GMB `route_seq`, or every NLB `routeId` that matches), and join ids to official names.
4. Match the requested boarding point against those names. Names are often compound. Prefer a substring match on the chosen direction. If several points still match, pick the one on the requested service and direction, or ask.
5. Fetch the ETA endpoint(s). Deduplicate identical arrivals. If both KMB and Citybus return data, show both and say which company each trip is.
6. Reply in the user's language. Times are Hong Kong time (`Asia/Hong_Kong`): show the clock time and how many minutes away, plus the official stop/station/pier name and destination. Label scheduled versus live when the API provides that (KMB/Citybus `原定班次` / `Scheduled Bus`; GMB `未開出` / `Scheduled`; NLB `departed` `0` as timetable-based; MTR Bus `isScheduled` `"1"`). An empty KMB/Citybus remark is a live estimate. Mention other remarks (such as `九巴時段`, GMB disabled reasons, NLB `message`, MTR `isdelay` or `message`, MTR Bus `footerRemarks`, Light Rail special-route remarks) in the user's language. Mention a stale timestamp (`data_timestamp`, `generateTime`, `generated_timestamp`, `curr_time`, or `system_time`) when it is more than a minute old, or when it helps the user judge freshness.

## Limits

These APIs have no official journey planner. They also do not include printed first/last tables for KMB, LWB, Citybus, NLB, MTR Bus, MTR Next Train, or Light Rail; if the user asks for those, say so and check the operator's site instead of guessing. HKKF provides an official timetable CSV, and the GMB Route API provides headway windows — use those when they apply.

Out of scope unless added later: red minibuses (紅van), trams, Star Ferry, Peak Tram, Fortune Ferry / water taxi, Sun Ferry, taxis, High Speed Rail, intercity through-trains, and crowding or occupancy.

If there is no ETA, say that plainly (the stop may not be served in that direction, the service may not be operating at that hour, or there may be no upcoming trip in the feed).

### Known limitations (observed in trials)

These are upstream feed and naming limits, not proof that a route does not exist. Report them plainly for the affected leg only, do not invent times, and do not cancel the whole route because one leg could not be verified live.

- **MTR Next Train, Tung Chung Line and Airport Express:** the feed can return `status` `1` with `curr_time` / `sys_time` `"-"` and no `UP` / `DOWN` trains, even in the middle of the day, while other lines return trains normally (observed 5 Dec 2026 at Lai King, Sunny Bay, Hong Kong, Tung Chung, and Airport stations). Treat that as no upcoming train in the feed at check time, not as the line being closed. Say the leg could not be verified live and offer to re-check at the interchange station or later.
- **MTR Bus:** the POST can time out with no payload, or return `status` `"0"` / `routeStatus` `"0"` with a testing or alert footer and a `busStop` list that does not contain the queried stop. That is not a valid empty-feed result. Wait and retry once (and on HTTP 429); if it still fails, report that MTR Bus arrivals are unavailable at check time instead of guessing.
- **Green minibus stop names:** official `route-stop` names may not match the name people use for the area. For example, Hong Kong Island route 62 has no stop named or containing 柴灣站 (Chai Wan Station) in its stop list, even though it serves the Chai Wan area. Match against the official stop list for the chosen direction, offer the nearest verified stop on that route when one is clear, and do not call ETA on a stop you have not matched. Report a stop-name mismatch as such, not as a night or no-service failure.
- **Empty feeds at night or off-peak:** an empty ETA list means no upcoming trip in the API at check time. It does not mean the route is closed for the day or does not exist, and it is not a first/last-bus timetable. Only use the HKKF timetable CSV or GMB headway windows for scheduled information, and label it as scheduled.
- **Transfers are checked leg by leg:** there is no official journey planner, so a transfer itinerary is only as verified as each leg you actually checked. Times for a later leg are the current departures at that interchange at check time, not the traveller's departure time when they arrive there. Label each leg with its boarding point, route or line, direction, checked time, and next departures, and advise re-checking the next leg on arrival at the interchange.

## Record a trial

If you are trialling this skill for comparison across agents, run the stable test pack in the repository's `TRIALS.md` and append your result there. Do not use the example queries in this skill or in `README.md` as trial queries.
