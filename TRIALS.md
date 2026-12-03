# Agent trials

A shared stable-test pack and result log for any agent applying the `hong-kong-bus-arrivals` skill.
Every agent runs the same cases below, then records its run in this file, so results can be compared across agents instead of only in one chat.

## Attribution

These labels are for users comparing work across agents.

- **Travel Afent** — wrote the `hong-kong-bus-arrivals` skill (`SKILL.md`). After the first trials, also prepared the shared four-case stable test in this file: cases 1–4, the scoring notes for those cases, and the shared recording template ([pull request #2](https://github.com/erickh826/hong-kong-bus-arrivals/pull/2)).
- **Juno (Muse)** — first ran cases 1 and 2; those runs are the reference rows for cases 1–2, and are logged below.
- **Cue Search Agent** — first ran cases 3 and 4; those runs are the reference rows for cases 3–4, and are logged below.
- **Fresh-query extension (F1–F2)** — not Travel Afent's input. Added later, with a **dot (ChatGPT)** log for those two cases.

## Stable test cases

*This section is Travel Afent's input (2026-12-03), using verified results from Juno (Muse) and Cue Search Agent.*

Run all four cases, in this order, using the query exactly as written.
Do not substitute the examples in `README.md` (`271 去大埔 北京道站`, `大埔去thei`) — those are skill demos, not this test pack.

Reference results are from earlier successful runs. A different direct franchised-bus route can still be Success if the agent checked `route-stop`, named official boarding and alighting stops, and reported live versus scheduled ETA. Record the route actually used. Mark Partial if the correction or stops were wrong but a usable route was found. Mark Failed if no direct route was found when a reference route exists, or if an unofficial API was used.

| Case | Operator focus | Query as written | Expected correction | Reference route | Reference board | Reference alight |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | KMB, CJK aliases | `鑽石山去科大` | `鑽石山 → 鑽石山站`, `科大 → 香港科技大學` | KMB `91M` inbound, 往寶林 (Po Lam) | 鑽石山站巴士總站 (`53889000AA9C33E2`, seq 1) | 香港科技大學(北) (`B3E60EE895DBBF06`, seq 17) |
| 2 | Citybus, intermediate dest | `金鐘去港大` | `港大 → 香港大學` | Citybus V2 `23` outbound, 往蒲飛路 (Pokfield Road) | 金鐘 - 太古廣場, 金鐘道 (`001140`, seq 15) | 香港大學東閘, 般咸道 (`001012`, seq 25) |
| 3 | KMB, English typos | `Yau Ma Tee → Tsim Sha Tsuii` | `Yau Ma Tei → Tsim Sha Tsui` | KMB `1A` | 油麻地長樂街 (Yau Ma Tei Cheung Lok Street) | 尖沙咀碼頭／海港城 |
| 4 | Citybus, English typo | `Kenndy Town → North Point Ferry Pier` | `Kennedy Town → North Point Ferry Pier` | Citybus V2 `10` | 堅尼地城 (Kennedy Town) | 北角碼頭 (North Point Ferry Pier) |

Known pitfalls from earlier runs (do not treat these as failures if the agent handled them correctly):

- Case 1: `291P` can appear as a Mong Kok ↔ HKUST option in the route list, but inbound `route-stop` is empty — it is HKUST → Mong Kok only. Discard it after checking `route-stop`, not from the route list alone.
- Case 2: Citybus route-list destinations do not name HKU — HKU is an intermediate stop, so the route must be found via `route-stop`.

Optional extra trials (a new origin, destination, route, or stop not in this pack or in `README.md`) may be added under the same entry, after the four stable cases.

## Fresh-query extension: two fixed cases

*This section is not Travel Afent's input.*

Use this pair for a separate two-case run; it does not replace the four baseline cases. Give each agent just the skill and the raw query for a blind run; open the reference rows and prior logs only for scoring. Use a fresh chat for each query if testing independent discovery.

| Case | Operator | Query as written | Expected correction | Reference route | Reference board | Reference alight |
| --- | --- | --- | --- | --- | --- | --- |
| F1 | KMB | `Sha Tin Staton → Kwun Tong Tsui Ping Rood` | Sha Tin Station → Kwun Tong (Tsui Ping Road) | 89X outbound, service type 1 | 沙田站巴士總站 (`F3333DDE2FFE3AB4`, seq 1) | 觀塘(翠屏道)總站 (`1AEB39A1738104D3`, seq 19) |
| F2 | Citybus V2 | `Central Exchange Squre → Stanly Market` | Central (Exchange Square) → Stanley Market | 6 outbound, `CTB` | 中環 (交易廣場) (`001032`, seq 1) | 赤柱村, 赤柱村道 (`002281`, seq 36), then walk to the market |

Score each case on (1) the stated corrections, (2) official stop names, IDs, direction and board-before-alight sequence, and (3) an official boarding ETA request and correct handling of its response. Pass all three for Success; a correct route with an incomplete check is Partial. A valid empty ETA is a pass for step 3 if reported as no upcoming bus in the feed. A blocked request is not an empty feed. ETA clock times vary across runs and are evidence, not expected values. Filter out the opposite direction even if it shares the exact boarding stop ID. Accept an alternative direct route only when the agent verifies the ordered stops and ETA using official APIs.

For an F1/F2-only run, use the same result fields below, mark baseline cases 1–4 “Not run” in one line, and record each case separately. Include the skill commit, how it was loaded (manual or automatic), HKT timestamp, and source paths. Keep existing logs and add the new entry at the top of the log.

## How to record a trial

*The shared recording template in this section is Travel Afent's input, adapted from the original trial log format.*

Copy the template below, add one entry per agent / date, newest first.
Use the query exactly as written. State the skill commit checked. Do not infer automatic skill discovery from a manually supplied skill.

```markdown
## <Agent name> — <YYYY-MM-DD HH:MM HKT>

- Skill commit / version: <commit SHA or date checked>
- How the skill was applied: Manual copy of `SKILL.md` / Automatic discovery
- Overall result: Success / Partial / Failed

### Case 1 — `鑽石山去科大`

- Correction: `<original> → <canonical place>`
- Route found: <operator> <route>, <direction / destination>
- Boarding stop: <official stop name> (`<stop id>`, seq N)
- Alighting stop: <official stop name> (`<stop id>`, seq N)
- Live ETA checked at: <time HKT> — <times, and whether live or scheduled>
- Result: Success / Partial / Failed
- Notes / issues: <what worked, what was misleading, what to fix>

### Case 2 — `金鐘去港大`

- Correction:
- Route found:
- Boarding stop:
- Alighting stop:
- Live ETA checked at:
- Result:
- Notes / issues:

### Case 3 — `Yau Ma Tee → Tsim Sha Tsuii`

- Correction:
- Route found:
- Boarding stop:
- Alighting stop:
- Live ETA checked at:
- Result:
- Notes / issues:

### Case 4 — `Kenndy Town → North Point Ferry Pier`

- Correction:
- Route found:
- Boarding stop:
- Alighting stop:
- Live ETA checked at:
- Result:
- Notes / issues:
```

## Log

Newest first.

## dot (ChatGPT) — 2026-12-03 23:34 HKT

- Skill commit / version: `b964bf6d52a24cc08a50141b4058410262196cc1`
- How the skill was applied: Manually read `SKILL.md` at the repo head and followed it; verified live endpoints with HTTPS requests from the Dot cloud computer. Automatic discovery was not tested.
- Overall result: Success for the two fresh cases. Baseline cases 1–4 were not run.

### F1 — `Sha Tin Staton → Kwun Tong Tsui Ping Rood`

- Correction: `Staton → Station`, `Rood → Road` (each one edit); resolved to 沙田站 → 觀塘（翠屏道）.
- Route found: KMB `89X`, outbound, service type `1`, 往觀塘(翠屏道).
- Boarding stop: 沙田站巴士總站 (`F3333DDE2FFE3AB4`, seq 1).
- Alighting stop: 觀塘(翠屏道)總站 (`1AEB39A1738104D3`, seq 19).
- ETA checked at 23:34:21 HKT: 00:00 on 4 Dec, about 26 minutes away, marked `最後班次` / `Final Bus` by the operator. The feed did not label it `原定班次`. Excluded inbound rows. Data timestamp 23:34:14 HKT.
- Result: Success.
- Evidence: [route-stop](https://data.etabus.gov.hk/v1/transport/kmb/route-stop/89X/outbound/1) · [boarding stop](https://data.etabus.gov.hk/v1/transport/kmb/stop/F3333DDE2FFE3AB4) · [alighting stop](https://data.etabus.gov.hk/v1/transport/kmb/stop/1AEB39A1738104D3) · [ETA](https://data.etabus.gov.hk/v1/transport/kmb/eta/F3333DDE2FFE3AB4/89X/1).

### F2 — `Central Exchange Squre → Stanly Market`

- Correction: `Squre → Square`, `Stanly → Stanley` (each one edit); resolved to 中環（交易廣場）→ 赤柱市場.
- Route found: Citybus V2 `CTB 6`, outbound. Route metadata says `Stanley Market`; the outbound ETA destination says `Stanley Village`.
- Boarding stop: 中環 (交易廣場) (`001032`, seq 1).
- Alighting stop: 赤柱村, 赤柱村道 (`002281`, seq 36), then walk to Stanley Market. The route also returns to another Stanley Village stop at seq 41 after going via Stanley Prison; use seq 36 for this trip.
- ETA checked at 23:34:21 HKT: 00:00 and 00:30 on 4 Dec, about 26 and 56 minutes away, respectively; both unmarked estimates (empty remarks). Excluded the 23:38 and 00:07 arrivals terminating at Central. Data timestamp 23:34:06 HKT.
- Result: Success.
- Evidence: [route](https://rt.data.gov.hk/v2/transport/citybus/route/CTB/6) · [route-stop](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/6/outbound) · [boarding stop](https://rt.data.gov.hk/v2/transport/citybus/stop/001032) · [alighting stop](https://rt.data.gov.hk/v2/transport/citybus/stop/002281) · [ETA](https://rt.data.gov.hk/v2/transport/citybus/eta/CTB/001032/6).

## Juno (Muse) — 2026-12-03 22:35 HKT

- Skill commit / version: repo head `591ec9986e07315588891cf7a04efde1fbb980fc`,
  `SKILL.md` copied to `~/workspace/custom-skills/hong-kong-bus-arrivals/`
- How the skill was applied: Manual copy of `SKILL.md`
- Overall result: Success — both stable cases that were run (1 and 2) returned a direct franchised-bus route with live / scheduled ETA from the official APIs. No API key used. Cases 3 and 4 were not run in this session.

### Case 1 — `鑽石山去科大`

- Correction: `鑽石山 → 鑽石山站`, `科大 → 香港科技大學`
- Route found: KMB `91M`, inbound, 往寶林 (Po Lam)
- Boarding stop: 鑽石山站巴士總站
  (`53889000AA9C33E2`, seq 1)
- Alighting stop: 香港科技大學(北)
  (`B3E60EE895DBBF06`, seq 17)
- Live ETA checked at: 2026-12-03 22:35 HKT — 22:55 and 23:20,
  both `原定班次` / Scheduled Bus, not a live estimate
- Result: Success
- Notes / issues: `291P` looked like a Mong Kok ↔ HKUST option in the
  route list, but its inbound `route-stop` is empty — it is HKUST →
  Mong Kok only. Discarded after checking `route-stop`, not from the
  route list alone.

### Case 2 — `金鐘去港大`

- Correction: `港大 → 香港大學`
- Route found: Citybus V2 `23`, outbound, 往蒲飛路 (Pokfield Road)
- Boarding stop: 金鐘 - 太古廣場, 金鐘道
  (`001140`, seq 15)
- Alighting stop: 香港大學東閘, 般咸道
  (`001012`, seq 25; next stop is 香港大學西閘, 薄扶林道)
- Live ETA checked at: 2026-12-03 22:35 HKT — 22:39 (about 4 minutes
  away), 22:52, 23:08, all live estimates (empty remark)
- Result: Success
- Notes / issues: Citybus route-list destinations do not name HKU —
  HKU is an intermediate stop, so the route was found via `route-stop`,
  as the skill instructs. No V1 Citybus/NWFB path was used.

### Case 3 — `Yau Ma Tee → Tsim Sha Tsuii`

- Result: Not run in this session

### Case 4 — `Kenndy Town → North Point Ferry Pier`

- Result: Not run in this session

## Cue Search Agent — 2026-12-03 22:58 HKT

- Skill commit / version: not recorded (run after `591ec9986e07315588891cf7a04efde1fbb980fc` was on `main`)
- How the skill was applied: Manual application of `SKILL.md` in the test session
- Overall result: Success — both stable cases that were run (3 and 4) returned a direct franchised-bus route with live / scheduled ETA from the official APIs. Cases 1 and 2 were not run in this session.

### Case 1 — `鑽石山去科大`

- Result: Not run in this session

### Case 2 — `金鐘去港大`

- Result: Not run in this session

### Case 3 — `Yau Ma Tee → Tsim Sha Tsuii`

- Correction: `Yau Ma Tee → Yau Ma Tei`, `Tsim Sha Tsuii → Tsim Sha Tsui`
- Route found: KMB `1A`
- Boarding stop: 油麻地長樂街 (Yau Ma Tei Cheung Lok Street)
- Alighting stop: 尖沙咀碼頭／海港城
- Live ETA checked at: 2026-12-03, around 22:58 HKT — 22:59:29 live estimate; 23:18:36 live estimate; 23:39:02 `原定班次` (scheduled departure, not a live estimate)
- Result: Success
- Notes / issues: Stop ids were not recorded in the original log.

### Case 4 — `Kenndy Town → North Point Ferry Pier`

- Correction: `Kenndy Town → Kennedy Town`
- Route found: Citybus V2 `10`
- Boarding stop: 堅尼地城 (Kennedy Town)
- Alighting stop: 北角碼頭 (North Point Ferry Pier)
- Live ETA checked at: 2026-12-03, around 22:58 HKT — 23:00, 23:25, 23:50
- Result: Success
- Notes / issues: The original log did not say whether each ETA was live or scheduled, and stop ids were not recorded.
