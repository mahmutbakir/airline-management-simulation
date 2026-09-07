# v10.7 Teaching Analytics & Balance Tests

## Route economics mini-chart
Each Route Result now visualises:
- RASK
- Direct CASK
- Total CASK

The chart also gives one plain-language interpretation:
- RASK above Total CASK
- RASK above Direct CASK but below Total CASK
- RASK below Direct CASK

## Network Planning forecast
The live route forecast now includes:
- expected passengers
- Expected Load Factor
- Estimated Route Revenue
- Estimated Yield

Estimated Route Revenue is explicitly labelled as a forecast, not estimated profit.

The UI and final quarter engine use the same `estimateRouteCommercials()` logic to reduce forecast/result drift.

## Yield
Yield is now calculated from passenger ticket revenue and Revenue Passenger Kilometres (RPK):
`Yield = Passenger ticket revenue / RPK`

It appears at airline and route level with a teaching tooltip.

## BELF explanation
The BELF tooltip now explains the engine's simplified formula:
`BELF = Total route cost / estimated route revenue at 100% Load Factor × 100`,
holding the current fare/revenue mix constant.

## Deterministic balance tests
Added reference checks for:
- healthy SAW LCC behaviour
- FSC feeder-network transfer-demand effect
- oversized widebody LF penalty
- underpricing: stronger LF but weaker RASK
- positive/finite Yield
