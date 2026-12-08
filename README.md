# Smart Trip & Itinerary Planner

**SW302 – User Interface Development | Assignment 3**  
Individual React project

## Overview

Smart Trip & Itinerary Planner is a single-page application for organizing trip days and activities, tracking estimated expenses, and managing travel schedules. It uses local storage to preserve trip data and Mock Service Worker (MSW) to demonstrate server synchronization and error handling.

## Features

- Add, rename, archive and restore trip days.
- Add, view, edit, delete and move activities.
- Calculate daily duration, daily cost, total trip spending and activity count.
- Display warnings for days exceeding 12 hours and trips exceeding the budget.
- Search activities by title or notes and filter by category, with filters stored in the URL.
- Switch between light and dark themes and display costs in L.E., USD or EUR.
- Reorder activities with HTML5 drag and drop or move them between days using a dropdown.
- Undo and redo changes, save data locally, and retry pending changes after reconnecting.
- Simulate successful requests, HTTP 500 errors and HTTP 409 conflicts.
- Generate 520 sample activities to demonstrate list virtualization.

## Technologies

React, JavaScript, Vite, Tailwind CSS, LocalStorage, HTML5 Drag and Drop API, MSW, ESLint, Prettier and axe-core.

## Getting Started

Use Node.js 22 LTS or another version compatible with the installed dependencies, and npm.

Open the project folder in VS Code and run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The installation script generates `public/mockServiceWorker.js`. If the worker is missing, run `npx msw init public --save` and restart the development server.

### Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check code with ESLint |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run format` | Format the source with Prettier |

Run `npm run build` before using the preview command.

## Project Structure

```text
smart-trip-planner/
├── docs/
│   └── TESTING.md
├── public/
│   └── mockServiceWorker.js (generated on installation)
├── src/
│   ├── components/
│   │   ├── ActivityCard.jsx
│   │   ├── ActivityDetailModal.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── ConflictModal.jsx
│   │   ├── DayColumn.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── Header.jsx
│   │   ├── InlineEditor.jsx
│   │   ├── ItineraryBoard.jsx
│   │   ├── Toast.jsx
│   │   └── Toolbar.jsx
│   ├── context/
│   │   ├── TripProvider.jsx
│   │   └── tripReducer.js
│   ├── mocks/
│   │   ├── browser.js
│   │   └── handlers.js
│   ├── services/
│   │   ├── api.js
│   │   └── storage.js
│   ├── utils/
│   │   ├── helpers.js
│   │   └── validators.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## How to Use

Add a day from the toolbar, then click **+ Activity** inside that day. Enter a title, notes, duration in minutes, estimated cost in Egyptian pounds and a category. Click **Save activity**. The totals update automatically. Click a day title to rename it, or use **View / Edit** on an activity to change its details.

| Keyboard shortcut | Action |
| --- | --- |
| Ctrl/Cmd + Z | Undo |
| Ctrl/Cmd + Y | Redo |
| Ctrl/Cmd + N | Quick-add activity |
| Escape | Dismiss the active dialog |

The global shortcuts are ignored when a form field is focused or a dialog is active.

### Seed the 500+ Activity Dataset

1. Start the application and open the planner.
2. Select **Success** under Mock network.
3. Click **Seed 520 activities** once in the toolbar.
4. Find the new **Sample activities** day and scroll through its cards.
5. Edit, search and move activities while recording a performance trace.

The generated activities are saved to local storage. Each click creates another sample day, so click only once for a baseline test. Undo or archive the sample day when finished.

### Test Synchronization

| Mock network setting | Expected behavior |
| --- | --- |
| Success | The change appears immediately and is confirmed by the mock server. |
| HTTP 500 | The optimistic change appears first, then pending edits are rolled back and an error toast is shown. |
| HTTP 409 | A conflict dialog compares the local and simulated server versions. Choose Keep My Version or Use Server Version. |

After each error test, switch back to **Success** before making normal edits. To test offline editing, load the app first, disconnect the network, make a change, and reconnect. The pending queue is retried on reconnection and every 30 seconds.

## Architecture & Engineering Trade-offs

### Component hierarchy

The application is divided into small components instead of placing all the logic in one file. App connects Header, Toolbar, ItineraryBoard and the dialogs. ItineraryBoard creates a DayColumn for each active day, and DayColumn displays ActivityCard components. The activity modal handles controlled inputs and validation, while the reusable Modal uses the native HTML dialog element. ErrorBoundary provides a recovery interface for rendering errors. This separation makes the code easier to follow and keeps interface logic close to the component that uses it.

### State management and URL synchronization

TripProvider combines useContext and useReducer to manage the shared itinerary. The reducer receives actions such as ADD_CARD, EDIT_CARD and MOVE_CARD, then returns new state without directly modifying existing objects. Stable UUIDs identify days and activities, while version numbers and timestamps record changes. Undo and redo use recent state snapshots, which are straightforward to implement but require more storage than a history of individual commands. Local UI values such as the theme, currency and modal inputs use useState. The trip, history and pending queue are saved in localStorage. Search and category filters are stored separately and synchronized with URLSearchParams and history.replaceState. A popstate listener handles browser navigation. Filters therefore change the visible list without deleting saved activities.

### Optimistic updates and synchronization

When a user edits the itinerary, dispatch updates the local state immediately and adds a mutation snapshot to the queue. TripProvider sends pending changes to an MSW endpoint that simulates latency and HTTP responses. Successful requests acknowledge the change. An HTTP 500 response restores the last confirmed snapshot, or the previous state when no confirmation exists, and displays a toast. The simple rollback strategy can discard subsequent queued changes as well. The mock server compares modification timestamps for matching records, while a simulated HTTP 409 opens ConflictModal to compare versions. An online listener and a thirty-second interval retry pending requests. Local storage supports editing with the application already loaded during a connection interruption, but the application shell is not cached for a fresh offline launch.

### Performance optimizations

Daily totals, trip totals and filtered activities are calculated using useMemo. ActivityCard and DayColumn use React.memo, and useCallback stabilizes commonly passed event handlers. Shared props such as the days array can still cause sibling components to render again. Columns containing more than thirty matching activities use a fixed-height window that renders up to eight cards at a time, with spacer elements maintaining the scroll area. The activity and conflict dialogs use React.lazy and Suspense to load their code on demand. These choices aim to reduce rendering and initial loading work, although their impact must be measured using the seeded dataset.

### UI debugging consideration

A specific issue addressed in the drag-and-drop code is event bubbling. A drop on an ActivityCard also occurs inside its parent DayColumn, so allowing the event to propagate could trigger two move actions. The card handler calls stopPropagation to prevent the parent handler from processing the same drop. It also calls preventDefault to allow the browser drop behavior required by the planner. The reducer then places the activity at the intended position. This solution is visible in the implementation and should be verified by testing both same-day reordering and cross-day moves.

## Accessibility and Submission Evidence

The interface uses semantic elements, descriptive labels, status announcements, native dialogs and keyboard-accessible activity movement. To run the accessibility audit in development mode, open the browser console and enter:

```js
await window.runAccessibilityAudit()
```

The application downloads `axe-report.json`. Save the actual audit output in `docs/` and address any serious or critical findings. Check both themes, open dialogs and keyboard navigation manually.

The assignment also requires the following evidence:

- React Profiler export or Chrome Performance trace screenshot using the 500+ activity dataset.
- A 150–250 word analysis based on the actual profiling results.
- A screenshot of the successful production build showing code-split chunks.
- A clean Git commit history with descriptive commits.

See [docs/TESTING.md](docs/TESTING.md) for the testing workflow.

## Current Limitations

The backend is a browser-based MSW simulation, not a real collaborative server. Currency conversion uses fixed demonstration rates. Cold offline launches are not supported, and rollback may clear multiple pending edits. Lint, build, browser behavior, accessibility and performance results must be verified locally; no test results or measurements are claimed in this README.
