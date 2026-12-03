# Agent application test log

Use this file to record whether different agents can apply this skill, what they tried, and what happened. A successful manual application is evidence for that agent and run only; it does not prove automatic skill discovery by other agents.

## 2026-12-03 — search agent

**Result: Successful manual application.** The `search agent` followed the repository's `SKILL.md` instructions manually in this test session and used the official public bus APIs. These test queries are not listed as examples in `SKILL.md`.

Both tests exercised fuzzy correction of typo-prone English place names, then verified a direct route and its boarding/alighting stops.

### KMB: Yau Ma Tei to Tsim Sha Tsui

- Query as tested: `Yau Ma Tee → Tsim Sha Tsuii`
- Corrected to: `Yau Ma Tei → Tsim Sha Tsui`
- Verified direct route: **1A**
- Board: **油麻地長樂街 (Yau Ma Tei Cheung Lok Street)**
- Alight: **尖沙咀碼頭／海港城**
- ETA checked: **2026-12-03, around 22:58 HKT**
  - **22:59:29** — live estimate
  - **23:18:36** — live estimate
  - **23:39:02** — 原定班次 (scheduled departure, not a live estimate)

### Citybus: Kennedy Town to North Point Ferry Pier

- Query as tested: `Kenndy Town → North Point Ferry Pier`
- Corrected to: `Kennedy Town → North Point Ferry Pier`
- Verified direct route: **10**
- Board: **堅尼地城 (Kennedy Town)**
- Alight: **北角碼頭 (North Point Ferry Pier)**
- ETA checked: **2026-12-03, around 22:58 HKT**
  - **23:00**, **23:25**, **23:50**

### Sources

- [KMB official public API](https://data.etabus.gov.hk)
- [Citybus V2 official public API](https://rt.data.gov.hk/v2/transport/citybus/)

## Template for future runs

Copy this block for each test so results from different agents can be compared consistently:

```md
## YYYY-MM-DD — agent name

**Result:** Successful / Partial / Unsuccessful. State whether the skill was applied manually or discovered automatically; do not infer automatic discovery from a manually supplied skill.

- Query as tested:
- Corrected query:
- Operator / route:
- Boarding stop:
- Alighting stop:
- ETA checked (date, time, timezone):
- Result / issue:
- Official API or other source:
```
