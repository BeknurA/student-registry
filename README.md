# Student Registry

A React application with a table of 5,000 student records, kept in two versions: before and after performance optimization. Both look and behave the same; only their speed differs. All student data is invented.

![Student list](docs/img/app-students.png)

## Result

| Metric | Initial | Optimized | Improvement |
| --- | ---: | ---: | ---: |
| Type one letter in the search field | 591 ms | 7.1 ms | 98.8% |
| Tick one row | 499 ms | 2.1 ms | 99.6% |
| Sort by GPA | 970 ms | 8.1 ms | 99.2% |
| Largest Contentful Paint | 1,680 ms | 697 ms | 58.5% |
| Total Blocking Time | 885 ms | 0 ms | 100.0% |
| JavaScript loaded at start (gzip) | 490 kB | 92 kB | 81.2% |
| Lighthouse performance score | 64 | 100 | |
| Elements in the page | 70,076 | 422 | 99.4% |

Medians of ten runs for the actions and five for loading, in Chrome 159 on a laptop with an Intel Core i5-13500H. The files behind the numbers are in `measure/results`. On another computer the times will differ, and the ratio should stay similar.

## Run

Node.js 22.13 or newer is required.

```bash
npm install
npm run dev:initial      # the version before optimization
npm run dev:optimized    # the version after optimization
```

Each command prints the address of the page. To compare production builds, which is what a user would get:

```bash
npm run build
npm run preview:initial      # http://localhost:4171
npm run preview:optimized    # http://localhost:4172
```

Add `?rows=2000` or `?rows=10000` to the address to change the number of records. Leave the initial version with 10,000 records open only for a short time: it can use up the memory of the tab.

## Structure

```text
initial/src/      the version before optimization
optimized/src/    the version after optimization
shared/           types, styles and data loading used by both
data/             generator of the invented records
public/           2,000, 5,000 and 10,000 records as JSON
tests/            the same scenarios for both versions, and render counts
measure/          measurement scripts, variants with one technique each, results
docs/img/         profiler, Lighthouse and bundle screenshots
```

To see every change at once, compare the two folders:

```bash
git diff --no-index initial/src optimized/src
```

## What was changed

| Problem in `initial` | Solution in `optimized` | File |
| --- | --- | --- |
| All 5,000 rows are in the page | List virtualization with react-window | `StudentTable.tsx` |
| Every row renders after any change | `React.memo` on the row, `useCallback` for its handler | `StudentRow.tsx`, `StudentsPage.tsx` |
| Filtering, sorting and totals run on every render | `useMemo` | `StudentsPage.tsx`, `StatStrip.tsx` |
| Each row searches all students to find its rank | Ranks of all students computed once and kept in a `Map` | `selectStudents.ts` |
| Each row creates its own date formatter | One shared formatter | `StudentRow.tsx` |
| Charts are loaded with the first page | `React.lazy` and `Suspense`, loading starts when the pointer reaches the link | `App.tsx` |
| The Excel library is loaded with the first page | `import()` when the button is pressed | `Toolbar.tsx` |

## Profiler

One row ticked, React DevTools Profiler. Before, all 5,000 rows render again:

![Profiler, initial version](docs/img/profiler-initial-tick.png)

After, one row does. The hatched bars are components that did not render:

![Profiler, optimized version](docs/img/profiler-optimized-tick.png)

One letter typed, Chrome Performance panel, initial version:

![Chrome Performance panel, initial version](docs/img/chrome-initial.png)

| Lighthouse, initial | Lighthouse, optimized |
| --- | --- |
| ![Score 64](docs/img/lighthouse-initial.png) | ![Score 100](docs/img/lighthouse-optimized.png) |

## Tests

```bash
npm test         # behaviour of both versions, ranks, number of rendered rows
npm run check    # types, linter, tests and both builds
```

## Repeat the measurements

Google Chrome must be installed. If it is in an unusual place, set `CHROME_PATH` to its executable file. Close other programs first, because they affect the times.

```bash
npm run measure
```

This takes about ten minutes and overwrites `measure/results` and `docs/img`. Single parts:

| Command | What it measures |
| --- | --- |
| `npm run measure:interactions` | Time from an action to the next frame, for both versions and for each technique alone |
| `npm run measure:loading` | Lighthouse and the bundle maps |
| `npm run measure:profile` | React DevTools Profiler and the Chrome Performance panel |
| `npm run measure:screenshots` | Pictures of the pages and reports |
| `npm run measure:memory` | Memory of the tab process, Linux only. The saved values come from a separate Linux machine |
