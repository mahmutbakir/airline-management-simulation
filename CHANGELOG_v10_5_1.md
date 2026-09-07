# v10.5.1 Vercel Build Hotfix

Fixes:
- Removed dependency on `baseAirportCostStars` and `fuelEfficiencyPerSeatStars` named exports from `data.ts`.
  The small display helpers now live locally in `GameClient.tsx`.
- Fixed `tests/engine_integrity.ts` readonly-array TypeScript error by iterating directly over `AIRCRAFT` and `BASES`.
- Includes the complete v10.5 `data.ts` master data to ensure the UI and engine remain aligned.

No gameplay calibration has been changed.
No Supabase SQL migration is required.
