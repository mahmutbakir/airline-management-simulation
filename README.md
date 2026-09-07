# Airline Management Simulation — Production v10.5

A web-based airline management simulation designed for undergraduate Aviation Management students.

The simulation places students in the role of an airline manager. Students choose an airline business model and base airport, build a fleet and network, set fares and frequencies, make operating decisions, and evaluate the financial and operational results of those decisions over eight quarters.

The current production application uses Next.js, Supabase and a native TypeScript simulation engine.

## Current version: v10.5

v10.5 focuses on consistency between the information shown to students and the values actually used by the simulation engine.

### v10.5 consistency improvements

- Base airport information and engine economics now use the same master data.
- Airport cost, LCC base fit, FSC connectivity potential and strategic-fit effects are stored with the base data instead of being maintained as separate hidden values.
- Aircraft fuel economics and the student-facing efficiency indicator now use the same aircraft master data.
- Aircraft cards describe **Fuel efficiency per seat**, avoiding confusion between total aircraft fuel burn and seat-level efficiency.
- Airbus A321neo range revised to approximately **6,500 km**.
- Airbus A350-900 default FSC configuration revised to **30C + 300Y**.
- Boeing 777-300ER default FSC configuration revised to **36C + 324Y**.
- Widebody aircraft use a slightly higher equivalent block-speed assumption than narrowbody aircraft.
- Aircraft/base master-data integrity checks were added to the engine tests.
- The old static HTML prototype was moved out of production and archived.

No new Supabase migration is required for v10.5.

---

## Simulation structure

The simulation runs for **8 quarters**.

Students manage their airline through separate decision areas:

1. Airline and Business Model
2. Base Airport
3. Fleet Management
4. Network Planning
5. Operations
6. Quarter Performance
7. Quarter Review and Learning Feedback

Students can return to earlier planning pages before submitting the quarter.

---

## Business models

Students choose between two airline business models.

### Low-Cost Carrier (LCC)

The LCC model focuses on:

- low unit costs
- high aircraft utilisation
- dense Economy Class seating
- price-sensitive demand
- ancillary revenue
- point-to-point traffic

LCCs receive a small market-stimulation effect where the base and market characteristics support the model.

### Full-Service Carrier (FSC)

The FSC model focuses on:

- Economy and Business Class cabins
- service quality
- schedule quality
- business and higher-yield demand
- network connectivity
- transfer-passenger potential

FSCs can generate additional connecting traffic where the base airport has suitable hub potential.

The simulation intentionally gives different bases different strategic strengths. There is no single base that is automatically best for every strategy.

---

## Base airports

Students select one base airport:

- **IST — Istanbul Airport**
- **SAW — Istanbul Sabiha Gökçen Airport**
- **ESB — Ankara Esenboğa Airport**
- **ADB — Izmir Adnan Menderes Airport**
- **AYT — Antalya Airport**

Base characteristics include market size, international potential, business demand, competition, airport-cost conditions and strategic fit.

These student-facing characteristics are linked to the same master data used by the simulation engine.

---

## Aircraft fleet

The current fleet catalogue contains:

- Airbus A220-300
- Airbus A320neo
- Boeing 737-800
- Boeing 737 MAX 8
- Airbus A321neo
- Airbus A330-300
- Boeing 787-9 Dreamliner
- Airbus A350-900
- Boeing 777-300ER

Aircraft differ in:

- capacity
- range
- monthly lease cost
- fuel efficiency per seat
- crew costs
- airport costs
- maintenance economics
- route suitability

Aircraft cards initially show the most important information. Additional information can be revealed progressively to avoid excessively long fleet-selection pages.

### Cabin configuration

LCC aircraft use an all-Economy Class configuration.

FSC aircraft can use Business Class (**C**) and Economy Class (**Y**) configurations.

The simplified teaching model uses approximately:

**1 Business Class seat (C) ≈ space of 2 Economy Class seats (Y)**

The Network Planning interface includes a cabin visualisation so students can see the capacity and cabin mix of the aircraft assigned to a route.

---

## Network planning

Route availability depends on the selected base.

The network includes domestic, European, regional and selected long-haul destinations.

Selected long-haul markets include:

- New York JFK
- Tokyo Narita NRT
- Bangkok BKK
- Moscow VKO
- Abu Dhabi AUH

These routes are intentionally not available from every base.

Long-haul availability:

| Base | JFK | NRT | BKK | VKO | AUH |
|---|---:|---:|---:|---:|---:|
| IST | ✓ | ✓ | ✓ | ✓ | ✓ |
| SAW | ✓ |  | ✓ | ✓ | ✓ |
| ESB |  |  | ✓ | ✓ | ✓ |
| ADB | ✓ |  |  | ✓ | ✓ |
| AYT |  |  |  | ✓ | ✓ |

Aircraft range is checked before route operation.

---

## Fare, frequency and demand

Demand is not fixed.

The engine considers the interaction between:

- market demand
- aircraft capacity
- weekly frequency
- ticket fare
- competition
- business/leisure characteristics
- business model
- service decisions
- market events

Increasing frequency can stimulate total market demand because passengers receive more schedule options. However, additional flights also increase available seats, so Load Factor can fall when capacity grows faster than demand.

Reducing frequency can increase Load Factor by concentrating passengers into fewer flights, but excessively low frequency can reduce total demand.

Fare changes also affect demand. Students can see the estimated fare effect before submitting the quarter.

The displayed **Expected Load Factor** is a forecast under the student's current aircraft, fare and frequency decisions. It is not a guaranteed result.

---

## Ancillary strategy

LCC students can select an ancillary strategy.

The interface explains the expected trade-off between optional-service revenue and customer acceptance.

The purpose is not simply to choose the highest ancillary level. Students must consider the effect of monetisation on the overall market proposition.

---

## FSC Service Level

FSC students can choose a service level such as Basic, Standard or Premium.

Service level affects the airline's value proposition, demand and cost structure. Premium service can support higher-yield demand, but it also creates additional costs.

The interface shows the expected implications before the quarter is submitted.

---

## Operations

Students make simplified operational decisions involving:

- Schedule Buffer
- Crew Reserve
- Maintenance Approach

These decisions affect reliability, cost and On-Time Performance (OTP).

All maintenance choices assume full compliance with aviation safety and regulatory requirements. The options represent differences in planning resources and reliability strategy, not different safety standards.

---

## Quarter Performance

After each quarter, students receive operational and financial results.

Important indicators include:

- passengers
- Load Factor (LF)
- Break-Even Load Factor (BELF)
- Revenue per Available Seat Kilometre (RASK)
- Direct Cost per Available Seat Kilometre (Direct CASK)
- Total Cost per Available Seat Kilometre (Total CASK)
- On-Time Performance (OTP)
- operating profit
- route contribution
- aircraft utilisation
- unserved demand

### Direct CASK and Total CASK

**Direct CASK** includes costs directly caused by operating a route, such as fuel, crew, airport and Air Traffic Control (ATC) costs.

**Total CASK** also includes the route's allocated share of aircraft lease and other fixed airline costs.

A route can therefore have:

**RASK > Direct CASK**

while still producing an overall loss if:

**RASK < Total CASK**

This distinction is deliberately included as an airline-economics teaching concept.

---

## Airline cost breakdown

Quarter reports provide additional cost information including:

- fuel
- wages / crew
- airport fees
- Air Traffic Control (ATC) fees
- aircraft lease costs
- maintenance-related costs
- other fixed airline costs

Aircraft type and airport characteristics influence these costs.

---

## Quarter Score and Strategic Fit

The simulation does not present the final score as a black box.

Students receive a breakdown showing how major dimensions contribute to performance, including financial performance, Load Factor discipline, Strategic Fit and On-Time Performance.

Strategic Fit evaluates whether the airline's decisions are coherent with its selected business model and operating environment.

---

## Cash-status teaching system

The simulation uses a simple traffic-light cash indicator:

- **Healthy**
- **Caution**
- **Critical**

The purpose is to teach the consequences of uncontrolled expansion without turning the simulation into a corporate-finance exercise.

Students receive plain-language warnings when liquidity becomes dangerous.

---

## Practice mode

Practice is the main learning environment.

Students can:

- save and resume their game
- progress through quarters
- review previous results
- adjust decisions
- remove a Practice session and start again
- receive detailed learning feedback

Practice includes **3–6 randomly distributed shock/event scenarios** during an eight-quarter game. Different students do not necessarily receive the same event in the same quarter.

Possible events include operational or market disruptions such as fuel-price changes or strikes.

After each quarter, Practice provides specific feedback on:

- what worked
- what hurt performance
- what the student could change next quarter

The feedback is intended to connect decisions with outcomes rather than simply label decisions as good or bad.

---

## Assessment mode

Assessment is the formal simulation mode.

Quarter submissions are locked after submission and detailed assessment history is retained.

Students should clearly understand that Assessment is different from Practice and is intended as the graded/exam simulation.

Assessment decisions are sent to the server and results are recalculated by the server-side simulation engine before storage.

---

## Decision Journal

The Decision Journal encourages students to explain important decisions and compare their expectations with actual results.

A useful entry identifies:

1. the decision
2. the reason for the decision
3. the expected result
4. what actually happened

This helps move the activity from trial-and-error gaming toward reflective management learning.

---

## Built-in learning support

The interface includes explanations for core airline-management concepts.

Examples include:

- Load Factor (LF)
- Break-Even Load Factor (BELF)
- Revenue per Available Seat Kilometre (RASK)
- Cost per Available Seat Kilometre (CASK)
- Direct CASK
- Total CASK
- Yield
- route contribution
- On-Time Performance (OTP)
- aircraft utilisation
- unserved demand

A compact airline-economics reference is also available to help undergraduate students interpret the results.

---

## Calibration philosophy

The simulation is intentionally asymmetric.

Different combinations of base airport and business model have different opportunities and constraints. For example, an airport with strong price-sensitive demand may support an LCC strategy, while a major hub with strong business and connecting demand may provide greater FSC opportunities.

These differences are deliberate teaching features rather than hidden winning formulas.

Calibration documentation and engine tests are maintained in the repository under `docs/`, `scripts/` and `tests/`.

---

## Technology

Production stack:

- Next.js
- TypeScript
- Supabase Authentication
- Supabase database
- Vercel deployment

The instructor account remains restricted to the designated instructor email configured by the application.

---

## Database migrations

Existing production installations require:

1. `supabase/migrations/001_initial.sql`
2. `supabase/migrations/002_activity_time.sql`

If these migrations have already been applied, **v10.5 does not require another SQL migration**.

Do not rerun an existing migration merely because the application version changed.

---

## Environment variables

The application requires:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

These should be configured in the deployment environment.

Never expose a Supabase secret/service-role key to browser code.

---

## Local development

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

---

## Validation

The repository includes simulation-engine integrity and calibration tooling.

Important resources include:

- `tests/engine_integrity.ts`
- TypeScript engine calibration/search scripts
- calibration documentation under `docs/`

v10.5 adds integrity checks intended to detect inconsistencies between aircraft/base master data and the simplified teaching rules.

---

## Deployment

Typical production workflow:

1. Update the repository.
2. Commit changes to the production branch.
3. Allow Vercel to build and deploy the new commit.
4. Confirm that the deployment status is **Ready**.
5. Test one new Practice game.
6. Verify aircraft, base, route and Quarter Performance screens.
7. Test one ordinary student account.
8. Verify instructor access separately.

For v10.5, no additional Supabase migration is required.

---

## Current production status

**Version: v10.5 — Consistency & Data Integrity**

The main development priority at this stage is maintaining consistency between:

**what the student sees → what the student decides → what the simulation engine calculates → what the quarter report explains.**

That principle is central to the simulation's use as an undergraduate airline-management teaching tool.
