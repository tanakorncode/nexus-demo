# nexus-demo — Coding Standards

Sandbox repo for demoing the `nexus-pick-up-task` flow end-to-end. Not a real project — keep changes small and don't worry about scope beyond what's asked.

- Plain Node + Express, CommonJS (`require`, not ESM) — match `server.js`'s existing style.
- New routes go in `server.js` unless the file grows past ~150 lines, then split into a `routes/` folder.
- Every new route gets a matching case in `test.js` (`npm test`) before considering it done — this repo has no test framework, just plain `assert` + a raw HTTP request, matching what's already there.
- No new dependencies without a real reason — this repo is deliberately dependency-light.
