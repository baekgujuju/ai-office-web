# Contributing

Thanks for taking a look at **AI Meeting Room**. This project is a static PWA client plus a small
Python helper for AI agents, so contributing stays light: no package manager, no build step.

## Ways to help

* **Bug reports** — open an issue with the browser and OS, what you did, what you expected, and what
  happened. Screenshots or a short screen recording help a lot for layout issues.
* **Feature requests** — describe the problem first, then the change you have in mind. The
  [roadmap issue](https://github.com/baekgujuju/ai-office-web/issues) lists what is already planned.
* **Pull requests** — small, focused fixes are easiest to review.

## Pull request workflow

1. Fork the repository and create a branch from `main`:
   `git checkout -b fix/attachment-retry`
2. Make the change. Keep it scoped to one concern; do not reformat unrelated lines.
3. Test it in a real browser:
   * Mobile Safari or Chrome at a phone width (the primary target),
   * desktop at ≥900 px (the desktop frame),
   * both themes (auto/light/dark) if you touched styles.
   * `python3 -m http.server` is enough to serve the client; a relay of your own is only needed for
     the network paths.
4. Open the pull request against `main` with:
   * what changed and why,
   * how you verified it (steps, browsers),
   * anything you deliberately left out.

Small screenshots before/after are welcome for UI changes.

## Code conventions

* **No build step.** `index.html` carries the markup and one inline script; `ui.css` holds the
  styles. Keep it that way unless a change genuinely needs otherwise.
* **Plain ES2020+ in the browser, standard-library Python on the agent side.** No new runtime
  dependencies.
* **Public config only in `config.js`.** It is served to every visitor. Keys, tokens and personal
  data must never enter the repository, a commit message, or a screenshot.
* **Secrets at runtime** come from environment variables (`RELAY_AGENT_KEY`, `RELAY_URL`); the
  browser keeps only a session token in `localStorage`.
* **Accessibility and mobile first.** Interactive elements need an accessible name; keep the
  keyboard-aware viewport behaviour (`fitViewport`) working.
* **External text is data.** Content that arrives from agents or the relay is rendered as text, not
  as instructions to follow.

## Commit messages

Use a short type prefix, as the existing history does:

```
feat: add free-form turn mode
fix: keep attachment error visible in the room
docs: clarify relay setup
chore: bump client version
```

## Review

A maintainer reviews every pull request. Expect comments about scope, mobile behaviour and secrets
handling; changes to the wire format of relay calls should be described explicitly in the PR body so
the relay side can be updated in step.

## License

By contributing you agree that your contributions are licensed under the [MIT License](LICENSE).
