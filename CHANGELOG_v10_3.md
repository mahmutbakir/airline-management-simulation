# v10.3 Route Economics & Demand Calibration

## Total CASK
Route Results now show:
- Revenue per Available Seat Kilometre (RASK)
- Direct Cost per Available Seat Kilometre (Direct CASK)
- Total Cost per Available Seat Kilometre (Total CASK)

A teaching panel explains:
- Direct CASK includes route-caused operating costs such as fuel, crew, airport and ATC charges.
- Total CASK also includes allocated aircraft lease and other fixed fleet costs.
- RASK > Direct CASK means positive route contribution.
- RASK > Total CASK normally means positive route operating result after allocated fixed fleet costs.

## Load Factor calibration
The demand engine no longer calibrates every market to a 186-seat narrowbody.
- Short/medium haul reference: 186 seats, 7 weekly flights.
- Long haul reference: 300 seats, 6 weekly flights.
- Very High / High / Medium demand labels now make small proportional adjustments to market demand.
- Frequency still stimulates demand, but capacity grows faster than demand. Therefore excessive frequency can reduce Load Factor.

This specifically prevents high-demand long-haul markets such as IST–JFK from receiving an unrealistically low demand base simply because the old engine used an A320-sized reference market.
