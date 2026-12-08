# Submission evidence checklist

## Accessibility

Run `npm run dev`, open the app, then open DevTools Console and enter:

```js
await window.runAccessibilityAudit()
```

Save the downloaded `axe-report.json` in this folder. Run again with each modal open and both themes. Fix any serious or critical findings before submission. Also check Tab, Shift+Tab, Escape and keyboard activity moves manually.

## Performance

Seed 520 activities. In Chrome DevTools > Performance, record scrolling, editing and filtering. Save a screenshot or trace here. Write a 150–250 word analysis describing actual measured bottlenecks, rendered cards, and the effects of memoization and windowing. Do not claim results before measuring them.

## Build

Run `npm run lint` and `npm run build`. Capture the actual build output with lazy modal chunks and save the screenshot in this folder.

## Git

Create your repository and make descriptive commits as you review and test the implementation. Do not submit an artificial commit history.

## Known limitations

The app does not cache its application shell for a cold offline reload. It supports offline editing while loaded and restores persisted data when the app is available again. The MSW backend is a local simulation, not a real multi-user server. Concurrent queued changes are rolled back together on failure or when choosing the server version. Audit, build, lint and browser interaction results have not been verified in the creation environment because npm dependency downloads failed.
