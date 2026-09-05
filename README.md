# Airline Management Simulation — Production v8.2

This version migrates the mature simulation loop into the authenticated Next.js/Supabase production application.

## New in v8.2
- Native server-side quarter calculation engine for Q1–Q8.
- Full 60-market base-specific route catalogue (12 markets for each base).
- Assessment sends decisions only; results are recalculated on the server before being stored.
- Practice remains cloud-saved but lightweight; no granular audit history is required.
- FSC custom cabin allocation with linked C/Y fields (1 C seat = space of 2 Y seats in the simplified teaching model).
- Explicit Q1–Q8 event/market briefing logic.
- Educational KPI explanations for CASK, RASK, Load Factor, BELF, OTP, Yield, Route Contribution, Unserved Demand and utilisation.
- Operations teaching cards for Schedule Buffer, Crew Reserve and Maintenance Approach.
- Route suspension/reactivation and route history with prior aircraft, frequency, fares and outcomes.
- Four-quarter aircraft lease commitment and early-return penalty.
- Liquidity crisis / emergency financing logic.
- Quarter review -> next-quarter planning and adjustments loop.
- Final Decision Journal reflection against realised outcomes.
- Assessment active-play-time heartbeat.
- Instructor per-game detail page with quarter results and Decision Journal entries.
- Instructor authorization remains restricted to exactly `mahmut.bakir@samsun.edu.tr`.

## Database migrations
Run both migrations in order:
1. `supabase/migrations/001_initial.sql`
2. `supabase/migrations/002_activity_time.sql`

## Environment
Copy `.env.example` to `.env.local` and set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

## Local development
```bash
npm install
npm run dev
```

## Validation performed in this build environment
The simulation-only TypeScript modules were checked in strict mode with the global TypeScript compiler. A full Next.js compile was not possible without installing the Next/React/Supabase project dependencies in the environment.

## Important next production tasks
- Run the full app against a real Supabase project.
- Validate RLS and Assessment locking with two student accounts plus the instructor account.
- Run automated eight-quarter calibration against the native v8.2 engine.
- Add instructor CSV/Excel export and final downloadable student report.
- Conduct a small student usability pilot before formal Assessment use.


## v8.3 additions
- Instructor exports:
  - `/api/instructor/export-summary`
  - `/api/instructor/export-quarterly`
- Final printable student report:
  - `/api/report/final?game=<game-id>`
  - browser Print / Save as PDF is intentionally dependency-free
- Per-assessment instructor detail:
  - `/instructor/assessment/<game-id>`

## Deployment checklist
1. Create Supabase project.
2. Apply migrations in `/supabase/migrations`.
3. Set environment variables.
4. Confirm email confirmation/reset URLs in Supabase Auth.
5. Deploy to Vercel.
6. Sign up one ordinary test student.
7. Sign in with `mahmut.bakir@samsun.edu.tr` and verify instructor-only access.
8. Test Practice save/resume across two browsers/devices.
9. Test one full Assessment game and confirm immutable quarter snapshots.
10. Verify CSV exports and final printable report.
11. Run classroom pilot before grading use.


## v8.4 validation layer
- Native-engine structural calibration script: `scripts/calibrate_native_engine.py`
- Calibration output: `docs/native_engine_calibration_summary.csv`
- Production smoke checklist: `tests/production_smoke_checklist.md`
- Deployment verification guide: `docs/deployment_verification.md`
- No gameplay features were added in this release.

## v8.5 actual-engine validation
Run the native TypeScript integrity/calibration scripts with a TypeScript compiler:

```bash
tsc scripts/search_typescript_engine.ts tests/engine_integrity.ts lib/simulation/*.ts --outDir .tmp-cal --module commonjs --target es2022 --moduleResolution node --esModuleInterop --skipLibCheck
node .tmp-cal/tests/engine_integrity.js
node .tmp-cal/scripts/search_typescript_engine.js
```

Outputs from the validated build are included under `docs/typescript_engine_*`.
