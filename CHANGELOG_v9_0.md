# v9.0 — Mature Gameplay UI Restoration

This release replaces the simplified production gameplay frontend with the interaction model designed and tested in the v7.x prototypes, while preserving the v8.5 Supabase/Vercel production backend.

## Restored / upgraded
- Detailed LCC and FSC teaching cards:
  - description
  - strategic priorities
  - potential advantages
  - management risks
  - management question
- Rich base-selection cards
- Full-width scrollable aircraft catalogue
- Aircraft cards show:
  - explicit seat wording
  - C/Y FSC notation
  - range
  - monthly and quarterly lease commitment
  - efficiency
  - interior/cabin hint
  - suitable market types
  - advantages
  - trade-offs
- Startup fleet is again selected with `− / +` quantity controls
- Minimum 2 / maximum 6 startup aircraft with live counter and reminder
- Automatic unique TC-XXX registrations remain intact
- Route planning remains student-selected via Domestic / International market browser
- Individual TC-XXX assignment to routes
- Frequency control restored as:
  - minus button
  - manual numeric entry
  - slider
  - plus button
- Frequency maximum is calculated live from individual-tail block-hour availability
- Plus button stops at the feasible maximum
- Clear `Fleet capacity limit reached` explanation
- High-utilisation warning above healthy planning zone
- Explicit planned turnaround time
- Economy and Business fare controls restored as manual + slider + minus/plus
- Custom FSC C/Y cabin control retained and linked
- Operations teaching cards retained
- Quarter review educational KPI explanations retained
- Q-result to next-quarter planning/adjustment loop retained

## Backend preserved
- Supabase authentication
- instructor email rule
- cloud saves
- Assessment locking
- server-side quarter calculations
- Decision Journal
- instructor dashboard
- exports and reports
