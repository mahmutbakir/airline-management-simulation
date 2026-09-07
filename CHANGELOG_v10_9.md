# v10.9 UX & Architecture Cleanup

## Single source of truth
Aircraft cabin capacity is now structured in `AIRCRAFT[].cabin`:
- LCC Economy capacity
- FSC Business capacity
- FSC Economy capacity

`cabinSeatsFor()` is shared by the engine and UI.
The simplified `1C = 2Y` cabin-space rule is now defined once as `BUSINESS_SEAT_SPACE_EQUIV`.

Base airport cost stars and fuel-efficiency-per-seat stars are imported from shared simulation data instead of being duplicated in GameClient.

## Network Planning progressive disclosure
Each selected route now uses three compact management sections:
1. Aircraft & capacity
2. Fare & frequency
3. Cabin & service / Product strategy

Only Aircraft & capacity is open initially. This reduces vertical information overload without hiding any decisions.

## Forecast simplification
Always visible:
- Expected passengers
- Expected Load Factor
- Estimated route revenue

`Show detailed forecast` reveals:
- Yield
- fare effect
- frequency effect
- model benefit
- FSC Business Class/service effects

## Modal + toast UX
Native browser `alert()` / `confirm()` calls were replaced for aircraft-return, route-feasibility and Practice-reset flows.
Route creation and aircraft return provide compact visual confirmation.

## Navigation
Desktop: top section tabs are primary.
Mobile: Back / Next section controls are primary.

## Setup language
The setup page no longer pretends to be a wizard while showing all sections.
`STEP 1/2/3` wording has been replaced by descriptive setup labels.

## Polish
- modern system font stack
- controlled micro-transitions
- reduced-motion support
- save spinner / Saved confirmation
- tablet two-column density where suitable
- >=44 px mobile touch targets

No simulation economics were intentionally changed.
No Supabase SQL migration is required.
