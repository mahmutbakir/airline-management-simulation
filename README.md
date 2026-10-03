# Airline Management Simulation

A web-based airline management simulation designed for undergraduate Aviation Management education.

The simulation places students in the role of an airline manager. Students choose an airline business model and base airport, build a fleet and network, set fares and frequencies, make operational and service decisions, and evaluate the financial, commercial, and operational consequences of those decisions over eight quarters.

The application combines airline economics, network planning, fleet management, revenue decisions, operations, and reflective learning in a single interactive teaching environment.

---

## Purpose

The Airline Management Simulation is designed as an educational decision-making environment rather than a simple profit-maximisation game.

Students consider the relationships between airline business model, base-airport characteristics, fleet selection, aircraft capacity and range, route selection, frequency, pricing, passenger demand, cabin configuration, service strategy, ancillary revenue, operating reliability, aircraft utilisation, costs and revenues, liquidity, and strategic fit.

The simulation is intended to help students connect airline-management concepts with the consequences of managerial decisions.

---

## Simulation Structure

The simulation runs for **8 quarters**.

Students manage their airline through several interconnected decision areas:

1. Airline and Business Model
2. Base Airport
3. Fleet Management
4. Network Planning
5. Operations
6. Quarter Performance
7. Quarter Review and Learning Feedback

Students can return to earlier planning pages before submitting a quarter. Once a quarter is submitted, the simulation engine calculates passenger demand, revenues, operating costs, operational performance, and other performance indicators based on the student's decisions and the market environment.

---

## Business Models

Students choose between two airline business models.

### Low-Cost Carrier (LCC)

The LCC model focuses on low unit costs, high aircraft utilisation, dense Economy Class seating, price-sensitive demand, ancillary revenue, and point-to-point traffic.

LCC students can also select an ancillary-revenue strategy and evaluate the trade-off between additional revenue and passenger demand.

### Full-Service Carrier (FSC)

The FSC model focuses on Economy and Business Class cabins, service quality, schedule quality, business and higher-yield demand, network connectivity, and transfer-passenger potential.

FSC students can select different service levels and cabin configurations. Connecting traffic can also contribute to demand where the airline's network and base airport provide suitable connectivity.

The two business models therefore require different strategic approaches rather than representing alternative visual versions of the same simulation.

---

## Base Airports

Students select one base airport:

- **IST — Istanbul Airport**
- **SAW — Istanbul Sabiha Gökçen Airport**
- **ESB — Ankara Esenboğa Airport**
- **ADB — Izmir Adnan Menderes Airport**
- **AYT — Antalya Airport**

Base characteristics include market size, international potential, business demand, competition, airport-cost conditions, LCC suitability, and FSC connectivity potential.

The simulation intentionally gives different bases different strategic strengths and constraints. There is no single base airport that is automatically optimal for every airline strategy.

---

## Aircraft Fleet

The fleet catalogue contains:

- Airbus A220-300
- Airbus A320neo
- Boeing 737-800
- Boeing 737 MAX 8
- Airbus A321neo
- Airbus A330-300
- Boeing 787-9 Dreamliner
- Airbus A350-900
- Boeing 777-300ER

Aircraft differ in passenger capacity, range, monthly lease cost, fuel economics, crew costs, airport costs, maintenance economics, and route suitability.

The fleet includes both narrowbody and widebody aircraft, allowing students to evaluate the relationship between aircraft size, demand, frequency, utilisation, range, and cost.

---

## Cabin Configuration

LCC aircraft use an all-Economy Class configuration.

FSC aircraft can use Business Class (**C**) and Economy Class (**Y**) configurations.

The simplified teaching model uses approximately:

**1 Business Class seat (C) ≈ space of 2 Economy Class seats (Y)**

Students therefore face a capacity trade-off when allocating more cabin space to Business Class. The Network Planning interface includes a cabin visualisation showing the capacity and cabin mix of the aircraft assigned to a route.

---

## Network Planning

Route availability depends on the selected base airport.

The network includes domestic routes, European markets, regional international markets, and selected long-haul destinations.

Markets differ in demand, reference fare, competition, business-passenger share, seasonality, distance, and expected Load Factor conditions. Aircraft range is checked before route operation.

Network planning therefore requires students to consider not only whether a market appears attractive, but also whether the selected aircraft, frequency, capacity, and business model are appropriate for that market.

---

## Fare, Frequency and Demand

Passenger demand is dynamic rather than fixed.

The simulation engine considers the interaction between underlying market demand, aircraft capacity, weekly frequency, ticket fare, competition, business and leisure characteristics, business model, service decisions, base-airport characteristics, network effects, and market events.

Increasing frequency can stimulate total demand because passengers receive more schedule options. However, additional flights also increase available capacity, meaning that Load Factor may decline when capacity grows faster than demand.

Reducing frequency can concentrate passengers into fewer flights and increase Load Factor, but excessively low frequency may reduce the attractiveness of the service. Fare decisions also influence demand.

The displayed **Expected Load Factor** provides an estimate based on the student's current aircraft, fare, frequency, and other relevant decisions. It should be interpreted as a planning forecast rather than a guaranteed outcome.

---

## Widebody and Long-Haul Strategy

Widebody aircraft are not restricted to long-haul routes. Students may deploy widebody aircraft on suitable international markets where demand and strategy justify the additional capacity.

However, larger aircraft also create greater capacity and cost exposure. A widebody aircraft may therefore be commercially viable in one market while creating substantial overcapacity in another.

Long-haul demand is modelled separately from short- and medium-haul market conditions to reflect the different relationship between aircraft capacity, frequency, and market demand.

The objective is to make aircraft choice a strategic decision rather than automatically favouring either narrowbody or widebody aircraft.

---

## Ancillary Strategy

LCC students can select an ancillary strategy.

Ancillary decisions represent the balance between optional-service revenue and customer acceptance. Higher monetisation can increase ancillary revenue per passenger, but the most aggressive ancillary strategy is not automatically the best choice.

Students must consider how ancillary decisions interact with the airline's overall market proposition and passenger demand.

---

## FSC Service Level

FSC students can choose between different service levels.

Service decisions influence both the airline's value proposition and its cost structure. Higher service levels may support demand and higher-yield passengers but also create additional operating costs.

Students therefore need to evaluate whether additional service expenditure is commercially justified within their network and pricing strategy.

---

## Operations

Students make simplified operational decisions involving:

- Schedule Buffer
- Crew Reserve
- Maintenance Approach

These decisions affect reliability, cost, and **On-Time Performance (OTP)**.

The operational model introduces the trade-off between efficiency and resilience. A highly lean operation may reduce some costs but can leave the airline more exposed to disruption, while additional operational resources can improve resilience at a cost.

All maintenance choices assume full compliance with aviation safety and regulatory requirements. Maintenance options represent differences in planning resources and reliability strategy, not different safety standards.

---

## Quarter Performance

After each quarter, students receive detailed operational and financial results.

Important indicators include:

- passengers
- Load Factor (LF)
- Break-Even Load Factor (BELF)
- Revenue per Available Seat Kilometre (RASK)
- Direct Cost per Available Seat Kilometre (Direct CASK)
- Total Cost per Available Seat Kilometre (Total CASK)
- Yield
- On-Time Performance (OTP)
- operating profit
- route contribution
- aircraft utilisation
- unserved demand

These indicators allow students to examine not only whether the airline made a profit, but also why particular decisions produced their results.

---

## Direct CASK and Total CASK

**Direct CASK** includes costs directly associated with operating a route, such as fuel, crew, airport charges, Air Traffic Control (ATC) costs, and other route-related operating costs.

**Total CASK** also incorporates the route's allocated share of aircraft lease and other fixed airline costs.

A route can therefore have **RASK > Direct CASK** while the airline or route can still face financial pressure when **RASK < Total CASK**.

This distinction is deliberately included as an airline-economics teaching concept.

---

## Airline Cost Structure

Quarter reports provide information on major airline cost categories, including fuel, crew, airport fees, Air Traffic Control fees, aircraft lease costs, maintenance-related costs, service-related costs, and other fixed airline costs.

Aircraft type, airport characteristics, route structure, operational decisions, and business model can influence these costs.

---

## Quarter Score and Strategic Fit

Performance is evaluated across multiple dimensions rather than through profit alone.

The simulation considers financial performance, commercial performance, operational performance, Load Factor discipline, Strategic Fit, On-Time Performance, and resilience.

**Strategic Fit** evaluates whether the airline's decisions are coherent with its selected business model and operating environment.

The purpose is to encourage students to develop a consistent airline strategy rather than search for a single decision that maximises a score.

---

## Cash-Status Teaching System

The simulation uses a simplified traffic-light cash indicator:

- **Healthy**
- **Caution**
- **Critical**

The purpose is to demonstrate the consequences of uncontrolled expansion and poor financial discipline without turning the activity into a detailed corporate-finance simulation.

Students receive plain-language warnings when liquidity becomes dangerous.

---

## Market Events and Shocks

The simulation can introduce market and operational events during the game. These may affect fuel costs, passenger demand, business and leisure traffic, price sensitivity, and operating conditions.

Practice games can contain randomly distributed events, meaning that students do not necessarily experience identical market conditions in the same quarter.

This introduces uncertainty and requires students to adapt their strategy rather than simply repeat a predetermined sequence of decisions.

---

## Practice Mode

Practice is the main learning environment.

Students can save and resume their game, progress through quarters, review previous results, adjust future decisions, experiment with different strategies, delete a Practice session and start again from Q1, and receive detailed learning feedback.

After each quarter, Practice provides feedback on what worked, what hurt performance, and what the student could change in the next quarter.

The purpose of this feedback is to connect managerial decisions with outcomes rather than simply classify decisions as correct or incorrect.

Practice sessions can be restarted without affecting the student's Assessment attempt.

---

## Assessment Mode

Assessment is the formal simulation environment.

It is separated from Practice so that students can experiment and learn before completing the assessed simulation.

Assessment quarter submissions are locked after submission, and assessment history is retained. Assessment decisions are processed by the server-side simulation engine before results are stored.

This separation helps maintain the distinction between experimentation and formal evaluation.

---

## Decision Journal

The Decision Journal encourages students to explain important decisions and compare their expectations with actual outcomes.

A useful journal entry identifies:

1. the decision
2. the reason for the decision
3. the expected result
4. what actually happened

The journal is intended to move the activity beyond trial-and-error gaming toward reflective management learning.

---

## Built-In Learning Support

The interface provides explanations for important airline-management concepts, including:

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

A compact airline-economics reference is available within the simulation to help students interpret these indicators while making decisions.

---

## Calibration Philosophy

The simulation is intentionally asymmetric.

Different combinations of base airport, business model, fleet, network, pricing, frequency, and service strategy create different opportunities and constraints.

For example, an airport with strong price-sensitive demand may support an LCC strategy, while a major hub with stronger business demand and connectivity may provide additional opportunities for an FSC strategy.

Similarly, a high Load Factor does not automatically mean that a route is financially optimal, and a larger aircraft is not automatically better or worse than a smaller aircraft.

The simulation is designed around managerial trade-offs rather than a hidden winning formula.

Calibration documentation and simulation-engine tests are maintained in the repository under `docs/`, `scripts/`, and `tests/`.

---

## Technology

The application uses:

- **Next.js**
- **TypeScript**
- **Supabase Authentication**
- **Supabase Database**
- **Vercel** for deployment

The simulation logic is implemented through a native TypeScript simulation engine.

Student-facing calculations and server-side assessment processing use the simulation engine to maintain consistency between decisions, calculations, and reported results.

Instructor access is restricted to the designated instructor account configured by the application.

---

## Database Migrations

Database migrations are stored under:

```text
supabase/migrations/
```

Existing installations should apply required migrations in their defined order.

Do not rerun migrations that have already been successfully applied merely because the application code has changed. Database changes should be reviewed separately from ordinary application deployments.

---

## Environment Variables

The application requires:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

These should be configured in the deployment environment.

Supabase secret or service-role keys must not be exposed to browser-side code.

---

## Local Development

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

For a production build:

```bash
npm run build
```

A successful production build should be confirmed before deployment.

---

## Validation

The repository includes simulation-engine integrity and calibration tooling.

Important resources include:

```text
tests/
scripts/
docs/
```

These resources support simulation-engine integrity checks, master-data consistency, calibration testing, scenario evaluation, and validation of simplified teaching rules.

Changes to demand, aircraft economics, route economics, scoring, or other simulation parameters should be tested before production deployment.

---

## Deployment

A typical production workflow is:

1. Make and test the required changes locally.
2. Run a production build.
3. Review the Git changes.
4. Commit the intended files.
5. Push the production branch to GitHub.
6. Allow Vercel to build and deploy the new commit.
7. Confirm that the deployment status is **Ready**.
8. Test a new Practice session.
9. Verify relevant fleet, network, operations, and Quarter Performance screens.
10. Test an ordinary student account where appropriate.
11. Verify instructor access separately when instructor functionality has changed.

Application deployments and database migrations should be treated as separate operations unless a particular application change explicitly requires a database change.

---

## Educational Use

The Airline Management Simulation is designed primarily for teaching and learning in Aviation Management and related higher-education courses.

The simulation simplifies selected aspects of real airline management so that students can focus on managerial relationships and trade-offs within a classroom environment.

It is **not intended to reproduce the complete complexity of real-world airline planning, revenue management, operations, accounting, or network optimisation**.

Its central teaching principle is:

**what the student sees → what the student decides → what the simulation engine calculates → what the quarter report explains**

The objective is to make these relationships transparent enough for students to understand the consequences of their decisions while retaining sufficient complexity to require genuine strategic judgement.
