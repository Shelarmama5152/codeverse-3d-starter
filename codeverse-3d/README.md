# CodeVerse 3D

An immersive Java learning environment with interactive 3D simulations.

## Current starter implementation

- React + TypeScript + Vite frontend.
- Three.js / React Three Fiber 3D array scene with orbit and zoom controls.
- Monaco Java editor showing a sample array program.
- Step-by-step deterministic teaching trace with play, pause, next, previous, reset and speed controls.
- Express + TypeScript API with health endpoint and a fail-closed Java execution integration boundary.
- Initial isolated execution worker Dockerfile placeholder.

**Important:** The first simulation is a curated demo trace, not a live Java interpreter. The execution API intentionally refuses to execute code until a separately isolated sandbox worker is deployed and configured.

## Requirements

- Node.js 20 or newer
- npm 10 or newer

## Run locally

From the project root:

```bash
npm install
npm run dev
```

Frontend: http://localhost:5173  
Backend health: http://localhost:4000/api/health

## Build

```bash
npm run build
```

## Next implementation milestones

1. Expand the reactive memory inspector to show stack frames, heap objects and references.
2. Build the trace schema and Java AST instrumentation pipeline.
3. Implement a separate, locked-down Java worker and connect it to `/api/execution/run`.
4. Add authentication, MongoDB models, courses, lessons and progress persistence.
5. Add campus navigation and further DSA scenes (linked list, stack, queue, tree and graph).
6. Add tests, observability, rate limits, abuse controls and deployment configuration.

## Security notes

Never run user-submitted Java source with `child_process`, `eval`, or a compiler in the Express API process. A production runner needs strict isolation, no network access, resource quotas, timeouts, bounded output and cleanup between jobs.
