# Production Smoke Tests

## Authentication and roles
- Student account signs up and lands on Student Dashboard.
- Any account other than `mahmut.bakir@samsun.edu.tr` cannot access `/instructor`.
- `mahmut.bakir@samsun.edu.tr` can access `/instructor`.
- Direct URL entry to instructor pages is rejected for students.

## Practice
- Create Practice game.
- Close browser, sign in from another browser/device, resume same cloud state.
- Practice Decision Journal remains optional.
- Practice does not create granular assessment activity records.

## Assessment
- Only one active Assessment game per user.
- Quarter submission requires both Decision Journal fields.
- Client cannot overwrite a previously submitted quarter.
- Quarter result is recomputed server-side from decisions.
- Submitted quarter snapshot remains immutable.
- Active time pauses after inactivity / hidden page.
- Q8 marks game completed and creates final score.

## Game-state integrity
- Each leased aircraft receives a unique TC-XXX registration.
- A tail can be split across multiple routes.
- Tail capacity cannot exceed physical daily-hour limit.
- Route suspension releases assigned tail time.
- Aircraft cannot be returned while assigned to active routes.
- Early return before four quarters incurs penalty.
- First negative-cash event triggers emergency financing.
- Second insolvency ends simulation.

## Reports
- Instructor summary CSV downloads.
- Instructor quarterly CSV downloads.
- Final report opens for owner and instructor only.
- Student cannot open another student's report.
- Print / Save as PDF renders without hidden coefficients.

## Mobile
- Setup, fleet catalogue, route browser, pricing controls and quarter results usable at 390px width.
- No horizontal scrolling required for core decisions.
