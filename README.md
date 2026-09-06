# Airline Management Simulation — Production v10.3

A browser-based airline management simulation for undergraduate Aviation Management students.

Students manage a start-up airline across eight quarters. They choose a business model, select a base, build a fleet, open routes, set fares and frequencies, manage cabin configuration and operational policies, and respond to changing market conditions.

The simulation is designed to teach one central idea:

> An airline is a system of choices that must fit together.

The application is built with Next.js, Supabase and Vercel.

---

## Current production version

**Version: 10.3**

The current production build includes:

* Low-Cost Carrier (LCC) and Full-Service Carrier (FSC) business models.
* Five possible bases:

  * Istanbul Airport (IST)
  * Istanbul Sabiha Gökçen Airport (SAW)
  * Ankara Esenboğa Airport (ESB)
  * İzmir Adnan Menderes Airport (ADB)
  * Antalya Airport (AYT)
* Base-specific route availability.
* Domestic, European, regional and long-haul international markets.
* Individual aircraft registrations beginning with `TC-`.
* Practice Mode and one-attempt Assessment Mode.
* Cloud saving and resume functionality.
* Instructor-only dashboard.
* Server-side Assessment calculations.
* Eight-quarter simulation structure.
* Route, fleet, pricing, cabin and Operations decisions.
* Quarter reports, performance history and Decision Journal.
* Practice-only learning feedback.
* Final student performance report.
* Instructor CSV exports.

---

# Business Models

Students choose one of two business models.

## Low-Cost Carrier (LCC)

The LCC model focuses on:

* low unit cost,
* high aircraft utilisation,
* simple service,
* dense Economy seating,
* point-to-point flying,
* ancillary revenue,
* price-sensitive leisure demand,
* Visiting Friends and Relatives (VFR) traffic.

### LCC market stimulation benefit

An LCC can receive up to approximately **+6% additional demand** on suitable price-sensitive and leisure markets when fares are competitive.

This is not a free bonus. It depends on the route, passenger mix and pricing decision.

---

## Full-Service Carrier (FSC)

The FSC model focuses on:

* Economy Class (Y),
* Business Class (C),
* network connectivity,
* domestic feeder routes,
* international connections,
* higher service levels,
* higher-yield traffic,
* transfer passengers.

### FSC transfer traffic benefit

An FSC can receive up to approximately **+8% additional demand** on international routes when it develops both domestic feeder routes and an international network.

This represents transfer passengers connecting through the airline's base.

The benefit depends on actual network development and is not automatically awarded.

---

# Fleet

Students can select between **2 and 6 aircraft** when creating the initial airline.

Aircraft are selected in any combination.

Additional aircraft can be leased later.

Each aircraft receives an individual registration such as:

`TC-ABC`

The same aircraft can operate more than one route as long as sufficient aircraft-hours remain available.

## Current aircraft catalogue

### Narrowbody aircraft

* Airbus A220-300
* Airbus A320neo
* Boeing 737-800
* Boeing 737 MAX 8
* Airbus A321neo

### Widebody aircraft

* Airbus A330-300
* Boeing 787-9 Dreamliner
* Airbus A350-900
* Boeing 777-300ER

Aircraft differ in:

* seat capacity,
* range,
* monthly lease cost,
* quarterly lease commitment,
* fuel efficiency,
* crew economics,
* airport cost exposure,
* maintenance economics,
* route suitability,
* overcapacity risk.

Aircraft cards show the most important information first:

* Default configuration
* Range
* Monthly lease
* Fuel efficiency
* Quarterly commitment
* Number selected

Additional information is available through a slide-based information system:

1. Cabin and role
2. Where the aircraft works well
3. Advantages
4. Trade-offs

---

# Cabin Configuration

## LCC

LCC aircraft use an all-Economy configuration.

The Network Planning page displays a seat-map visual showing the aircraft's Economy seating capacity.

## FSC

FSC aircraft use Business Class (C) and Economy Class (Y).

Students can choose:

* Economy-heavy
* Balanced
* Premium-heavy
* Custom

In Custom mode, Business Class and Economy Class capacity are linked.

The simplified teaching assumption is:

> 1 Business Class seat uses approximately the cabin space of 2 Economy seats.

The seat-map visual updates immediately when the cabin configuration changes.

---

# Network Planning

Students select routes themselves.

The system does not automatically assign routes.

Students first choose:

* Domestic Markets
* International Markets

They can then compare route information including:

* demand level,
* reference fare,
* reference-condition Load Factor range,
* business demand,
* competition,
* seasonality,
* route distance.

After selecting a route, students choose:

* aircraft registration,
* weekly frequency,
* Economy Fare,
* Business Fare for FSC,
* cabin allocation for FSC,
* ancillary strategy for LCC,
* FSC Service Level,
* route status.

---

# Base-Specific International Markets

Not every new international destination is available from every base.

## IST

* JFK
* NRT
* BKK
* VKO
* AUH

## SAW

* VKO
* AUH
* BKK
* JFK

## ESB

* VKO
* AUH
* BKK

## ADB

* VKO
* AUH
* JFK

## AYT

* VKO
* AUH

Previously existing domestic and international markets remain available according to base-specific route tables.

---

# Range Constraints

Aircraft range is a real constraint.

Long-haul routes such as:

* JFK
* NRT
* BKK

require an aircraft with sufficient range.

The route planner hides unsuitable aircraft.

The server engine also validates aircraft-range feasibility so an impossible assignment cannot be submitted.

---

# Weekly Frequency and Aircraft Capacity

Weekly frequency is limited by the physical time available from each individual aircraft.

The interface displays:

* current weekly frequency,
* maximum feasible weekly frequency,
* remaining aircraft-hours,
* planned turnaround time,
* aircraft utilisation.

Students can divide the same aircraft across several routes.

Increasing frequency generally:

* increases total market demand because the schedule becomes more attractive,
* but increases seat capacity faster than demand,
* therefore Load Factor may decrease.

Lower frequency generally creates less supply and can increase Load Factor.

---

# Demand and Load Factor

Published route Load Factor ranges are used as calibration anchors.

For example:

> Expected LF under reference conditions: 82–94%

This does not guarantee an 82–94% result.

Actual Load Factor changes with:

* fare,
* frequency,
* aircraft capacity,
* competition,
* seasonality,
* business model,
* base fit,
* quarterly events,
* service level,
* transfer traffic,
* market stimulation,
* brand performance.

## Reference conditions

Short- and medium-haul markets are calibrated around approximately:

* 186 seats
* 7 weekly frequencies

Long-haul markets are calibrated around approximately:

* 300 seats
* 6 weekly frequencies

This prevents long-haul demand from being incorrectly calibrated using narrowbody-sized market assumptions.

---

# Fare and Demand Effects

Changing the Economy Fare changes estimated route demand.

The Network Planning page displays:

* current-plan demand forecast,
* Expected Load Factor,
* fare effect on demand,
* frequency demand stimulation,
* LCC market stimulation or FSC transfer benefit.

Lower fares generally increase demand.

Higher fares generally reduce demand.

However, higher Load Factor does not automatically mean higher profit.

Students must balance:

* demand,
* yield,
* Revenue per Available Seat Kilometer (RASK),
* Cost per Available Seat Kilometer (CASK),
* operating profit.

---

# FSC Business Fare

Business Fare directly affects Business Class demand.

The interface shows:

* Business Fare effect on Business Class demand,
* Expected Business Class Load Factor,
* Service Level effect on Business Class demand,
* Service Level effect on total demand.

Business Fare therefore affects both premium demand and route revenue.

---

# FSC Service Level

Students choose:

## Basic

* lower passenger-service cost,
* approximately −2.5% total demand,
* approximately −7% Business Class demand.

## Standard

* neutral demand effect,
* standard passenger-service cost.

## Premium

* higher passenger-service cost,
* approximately +3.5% total demand,
* approximately +8% Business Class demand.

The student can therefore see the trade-off between higher service cost and stronger passenger demand.

---

# LCC Ancillary Strategy

LCC students choose:

## Low

Approximately:

* €11 ancillary revenue per passenger,
* small positive demand effect.

Fewer optional charges make the total customer proposition more attractive.

## Medium

Approximately:

* €20 ancillary revenue per passenger,
* neutral demand effect.

## High

Approximately:

* €31 ancillary revenue per passenger,
* small negative demand effect.

Higher ancillary monetisation can increase revenue per passenger but may reduce perceived value.

---

# Operations

Students choose operational policies in three areas.

## Schedule Buffer

* Lean
* Balanced
* High

## Crew Reserve

* Lean
* Standard
* High

## Maintenance Approach

* Cost-focused
* Balanced
* Reliability-focused

Each option explains:

* what it means,
* why it may be selected,
* its advantages,
* its trade-offs,
* when it may be suitable.

All maintenance approaches assume full regulatory and safety compliance.

---

# Quarter Events

Assessment Mode uses a fixed event sequence so all students are evaluated under comparable conditions.

Practice Mode is different.

Each new Practice session receives between **3 and 6 event/shock quarters** between Q2 and Q8.

Possible events include:

* Fuel Price Shock
* Tourism Boom
* European Air Traffic Control (ATC) Strike
* Economic Slowdown
* Competitor Capacity Reduction
* Technical Aircraft Unavailability
* Competitive Fare Pressure

The number, order and quarter of events are random for each new Practice run.

The event sequence is stored in the Practice save and does not change when the page is refreshed.

---

# Quarter Performance

Quarter reports include:

* Revenue
* Operating Cost
* Operating Profit
* Cash
* Load Factor
* Quarter Score
* RASK
* CASK
* On-Time Performance (OTP)
* Strategic Fit

## Operating Cost Breakdown

Students can also see:

* Fuel
* Crew / wages
* Airport fees
* Air Traffic Control (ATC) / navigation charges
* Maintenance
* Passenger service
* Aircraft lease
* Fleet complexity

These costs respond to:

* aircraft type,
* sector length,
* base airport,
* destination airport,
* fuel conditions,
* fleet structure,
* Operations choices.

---

# Route Economics

Every route shows:

* Operating Result
* Route Contribution
* Unserved Demand
* Revenue per Available Seat Kilometer (RASK)
* Direct Cost per Available Seat Kilometer (Direct CASK)
* Total Cost per Available Seat Kilometer (Total CASK)
* Break-even Load Factor (BELF)

## Direct CASK

Direct CASK includes costs directly caused by operating the route, such as:

* fuel,
* crew,
* airport charges,
* Air Traffic Control charges,
* maintenance,
* passenger service.

## Total CASK

Total CASK includes Direct CASK plus the route's share of:

* aircraft lease,
* fixed fleet costs,
* fleet complexity costs.

Students are explicitly taught:

> **RASK > Direct CASK** means the route makes a positive contribution toward fixed costs.

> **RASK > Total CASK** normally means the route produces a positive operating result after allocated fixed costs.

A route can therefore have positive contribution but still report an operating loss.

---

# Practice Mode

Practice Mode is designed for learning.

Students can:

* play unlimited Practice sessions,
* close and resume an unfinished Practice session,
* start a new Practice session after completing one,
* delete the current Practice session and restart from Q1,
* browse completed Practice quarters,
* use Previous Quarter / Next Quarter navigation,
* view the latest Practice report.

Decision Journal entries are optional.

Practice results are not used for Assessment.

## Practice Decision Feedback

After each Practice quarter, students receive diagnostic feedback:

### What worked well

Examples may include:

* profitable route decisions,
* good RASK/CASK relationship,
* appropriate Load Factor,
* strong operational reliability.

### What hurt performance

Examples may include:

* weak route economics,
* low Load Factor,
* Break-even Load Factor above 100%,
* excessive aircraft capacity,
* weak fare or frequency decisions.

This coaching is available only in Practice Mode.

---

# Assessment Mode

Assessment Mode is the official evaluated simulation.

Important rules:

* exactly one Assessment game per student account,
* Assessment cannot be reset,
* Assessment cannot be deleted,
* submitted quarters are locked,
* Decision Journal is mandatory,
* results are calculated on the server,
* students submit decisions rather than calculated results,
* Assessment activity time is recorded,
* instructor can review student progress and results.

Assessment events are fixed for all students to improve fairness.

---

# Navigation

After airline setup, the game is divided into separate management pages:

1. Quarter Overview
2. Fleet Management
3. Network Planning
4. Operations
5. Decision Journal

The top navigation remains available.

Back and Next buttons are also shown at the bottom of management pages.

---

# Cloud Saving

Practice and Assessment games are stored in Supabase.

Students can:

* close the browser,
* sign in again later,
* resume where they stopped.

Practice and Assessment are stored separately.

---

# Authentication

Authentication is handled through Supabase.

All authenticated accounts are student accounts except:

`mahmut.bakir@samsun.edu.tr`

This exact account is authorized as the instructor.

---

# Instructor Dashboard

The instructor dashboard provides access to Assessment activity and performance.

Current functionality includes:

* Assessment game overview,
* completion status,
* current quarter,
* active play time,
* final score,
* individual Assessment detail pages,
* Decision Journal entries,
* quarter results,
* final student report,
* summary CSV export,
* quarterly CSV export.

---

# Student Final Report

Completed simulations can generate a printable final report including:

* airline name,
* business model,
* base,
* final score,
* score classification,
* performance sub-scores,
* quarter history,
* Profit,
* Cash,
* Load Factor,
* CASK,
* RASK,
* OTP,
* Strategic Fit,
* Decision Journal.

The report can be printed or saved as PDF through the browser.

---

# Database Migrations

For a new Supabase installation, run migrations in order:

1. `supabase/migrations/001_initial.sql`
2. `supabase/migrations/002_activity_time.sql`
3. `supabase/migrations/003_one_assessment_per_user.sql`
4. `supabase/migrations/004_practice_delete.sql`

Do not repeatedly rerun migrations that have already been successfully applied.

---

# Environment Variables

Required environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

The publishable Supabase key must be used for the `NEXT_PUBLIC_` key.

Do not expose a Supabase secret or service-role key through a `NEXT_PUBLIC_` environment variable.

---

# Local Development

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

---

# Deployment

Current deployment architecture:

**GitHub → Vercel → Supabase**

GitHub contains the application source.

Vercel hosts the Next.js application.

Supabase provides:

* authentication,
* PostgreSQL database,
* Row Level Security,
* cloud saves,
* Assessment data.

---

# Production Testing

Before formal classroom use, test:

* student sign-up and sign-in,
* instructor sign-in,
* student inability to access instructor pages,
* sign out for both account types,
* Practice save/resume,
* Practice restart,
* Practice deletion,
* one-time Assessment rule,
* quarter locking,
* server-side Assessment calculation,
* Decision Journal,
* route and aircraft-hour constraints,
* aircraft range constraints,
* seat-map updates,
* FSC cabin configuration,
* Business Fare effects,
* FSC Service Level effects,
* ancillary effects,
* event handling,
* CSV export,
* final report,
* mobile layout.

---

# Classroom Scale

The application is intended for approximately **90–100 Aviation Management students**.

The expected application/database load is small for Supabase/Vercel.

Before opening public student registration, a custom SMTP provider should be configured for Supabase Auth because the default Supabase email sender has a very low rate limit and is intended primarily for testing.

---

# Current Development Priorities

Before final classroom launch:

* complete final simulation-engine calibration,
* test strong, average and weak strategies across all base/business-model combinations,
* check long-haul economics,
* confirm realistic Load Factor behaviour,
* confirm realistic RASK/CASK relationships,
* test random Practice scenarios,
* run a pilot with a small student group,
* configure custom SMTP,
* complete full end-to-end Assessment testing.

---

## Version

**Current production version: v10.3**
