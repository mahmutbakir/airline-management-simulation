# v10.5 Consistency and Data Integrity

- Base airport-cost display and engine airport-cost calculation now share the same BASES master record.
- LCC/FSC base-fit and strategic bonuses also live in the BASES master record.
- Aircraft fuel cost and the student-facing efficiency indicator now share AIRCRAFT fuel data.
- Efficiency is shown as `Fuel efficiency per seat`, not total fuel burn.
- A321neo range revised to ~6,500 km.
- A350-900 default FSC cabin revised to 30C + 300Y.
- Boeing 777-300ER default FSC cabin revised to 36C + 324Y.
- Widebody block-time reference uses a slightly higher equivalent speed than narrowbodies.
- OTP utilisation logic now references the shared healthy-utilisation constant.
- Added master-data integrity tests for cabin-space, aircraft data and base economics.
- Old static prototype moved from `/public` to `/archive`.
