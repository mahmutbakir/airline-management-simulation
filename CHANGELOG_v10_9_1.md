# v10.9.1 Synchronization Hotfix

This hotfix fixes the incomplete v10.9 single-source-of-truth migration.

Fixes:
- Replaces the last two stale `CabinSeats(...)` calls in `GameClient.tsx` with shared `cabinSeatsFor(...)`.
- Custom cabin calculations use the shared `BUSINESS_SEAT_SPACE_EQUIV` constant.
- Guarantees that `data.ts` exports:
  - `BUSINESS_SEAT_SPACE_EQUIV`
  - `cabinSeatsFor`
  - `formatLccCabin`
  - `formatFscCabin`
  - shared star helpers
- Guarantees `engine.ts` uses the same shared cabin helper.
- Updates `tests/engine_integrity.ts` to structured `a.cabin.lccY / fscC / fscY` data instead of legacy `a.lcc / a.fsc`.

No simulation calibration change.
No Supabase SQL migration required.
