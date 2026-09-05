# Native Engine Calibration Note

This is a structural surrogate calibration pass used to verify intended relative difficulty before live deployment.
It does not replace a final calibration against the deployed TypeScript engine.

## Summary

- IST LCC: mean 71.4, median 67.9, bankruptcy 0.0%
- SAW LCC: mean 84.9, median 87.0, bankruptcy 0.0%
- ESB LCC: mean 82.2, median 86.3, bankruptcy 0.0%
- ADB LCC: mean 84.0, median 86.4, bankruptcy 0.0%
- AYT LCC: mean 85.0, median 86.7, bankruptcy 0.0%
- IST FSC: mean 85.7, median 87.5, bankruptcy 0.0%
- SAW FSC: mean 81.0, median 85.8, bankruptcy 0.0%
- ESB FSC: mean 86.0, median 87.4, bankruptcy 0.0%
- ADB FSC: mean 84.2, median 86.7, bankruptcy 0.0%
- AYT FSC: mean 79.1, median 83.4, bankruptcy 0.0%

## Intended pattern
- SAW should remain the strongest natural LCC environment.
- AYT LCC should be stronger than ADB LCC on upside, but more volatile by quarter.
- IST LCC should be viable but less naturally advantaged because of airport cost and competitive structure.
- IST and ESB should remain comparatively attractive FSC environments.
- No model/base combination is forced to equal scores; asymmetry is intentional.