# Agent trials

A log for different agents applying the `hong-kong-bus-arrivals` skill.
Each entry records whether it worked, and the exact example query used,
so the skill can be compared across agents instead of only in one chat.

## How to add a trial

Copy the template below, add one entry per agent / date, newest first.
Use the query exactly as the user wrote it. Do not reuse the examples in
`README.md` (`271 去大埔 北京道站`, `大埔去thei`) as a trial query —
pick a different origin, destination, route or stop.

```markdown
## <Agent name> — <YYYY-MM-DD HH:MM HKT>

- Skill commit / version: <commit SHA or date checked>
- Query as written: `<...>`
- Correction: `<original> → <canonical place>`
- Route found: <operator> <route>, <direction / destination>
- Boarding stop: <official stop name>
- Alighting stop: <official stop name>
- Live ETA checked at: <time HKT> — <times, and whether live or scheduled>
- Result: Success / Partial / Failed
- Notes / issues: <what worked, what was misleading, what to fix>
```

## Juno (Muse) — 2026-12-03 22:35 HKT

- Skill commit / version: repo head `591ec9986e07315588891cf7a04efde1fbb980fc`,
  `SKILL.md` copied to `~/workspace/custom-skills/hong-kong-bus-arrivals/`
- Result: Success — both queries below returned a direct franchised-bus
  route with live / scheduled ETA from the official APIs. No API key used.

### Trial 1 — KMB

- Query as written: `鑽石山去科大`
- Correction: `鑽石山 → 鑽石山站`, `科大 → 香港科技大學`
- Route found: KMB `91M`, inbound,往寶林 (Po Lam)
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

### Trial 2 — Citybus

- Query as written: `金鐘去港大`
- Correction: `港大 → 香港大學`
- Route found: Citybus V2 `23`, outbound,往蒲飛路 (Pokfield Road)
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
