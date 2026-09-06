# v9.4 Demand, Cost and Workflow Engine Recalibration

## Demand and load factor
- Published route LF range is now an actual calibration anchor.
- Reference condition: approximately market-reference fare, A320-class capacity, ~7 weekly flights.
- Frequency stimulates demand but less than proportionally, so increasing frequency normally lowers LF because capacity grows faster than demand.
- Lower frequency normally raises LF, subject to available market demand.
- Fare now has a visible price-elasticity effect on route demand.
- Current-plan demand, expected LF, fare-demand effect and frequency-demand effect are shown before submission.

## LCC ancillary strategy
- Low: ~€11 ancillary revenue/pax, small positive demand effect.
- Medium: ~€20/pax, neutral demand effect.
- High: ~€31/pax, small negative demand effect from higher perceived trip price.
- The selected strategy is explained directly in Network Planning.

## Costs
- Quarter report now separates Fuel, Crew/Wages, Airport Fees, ATC/Navigation, Maintenance, Passenger Service, Aircraft Lease and Fleet Complexity.
- Aircraft type affects fuel, crew, airport and maintenance economics.
- Base and destination airport environment affect airport fees.
- Distance affects fuel, crew, airport and ATC/navigation costs.
- Q2 fuel shock still flows directly through fuel cost.
- Route reports can show their own cost breakdown.
- Fixed fleet costs are allocated by ASK consumption rather than only to positive-contribution routes.

## BELF
- Removed the artificial 150% display ceiling that made many routes appear identical.
- BELF is based on total route cost including allocated fixed fleet cost.

## Interface
- After setup, the game is separated into page-like sections:
  Quarter Overview / Fleet Management / Network Planning / Operations / Decision Journal.
