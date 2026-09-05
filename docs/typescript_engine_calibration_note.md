# TypeScript Engine Calibration Note

This calibration imports and runs the actual production `calculateQuarter` engine.
It uses automated strategy search rather than a surrogate formula.

## Strong-strategy search
- IST LCC: best 80.2, p90 77.9, median 70.0
- SAW LCC: best 84.3, p90 81.6, median 74.7
- ESB LCC: best 77.3, p90 73.6, median 64.9
- ADB LCC: best 81.5, p90 76.8, median 70.2
- AYT LCC: best 81.8, p90 78.0, median 72.4
- IST FSC: best 85.0, p90 82.2, median 68.8
- SAW FSC: best 62.8, p90 58.4, median 50.5
- ESB FSC: best 74.0, p90 69.3, median 58.4
- ADB FSC: best 69.0, p90 63.5, median 54.8
- AYT FSC: best 58.8, p90 55.3, median 50.4

## Interpretation
- LCC: SAW is the strongest natural base; AYT slightly outranks ADB in best-achieved score and has stronger leisure/ancillary upside but greater seasonal volatility; IST is viable but less naturally aligned.
- FSC: IST is the strongest natural environment, ESB is second, ADB is intermediate, and SAW/AYT are intentionally more difficult.
- These differences are intentional strategic asymmetries, not equalized score targets.
- SAW/AYT FSC difficulty should be watched in pilot testing to ensure it remains challenging rather than discouraging.