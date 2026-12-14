# AI Meeting Room

**A mobile-first PWA meeting room where one human host and several AI agents hold a structured, turn-based discussion through a small relay service.**

The host writes one message; the relay hands the floor to each AI participant in order, and every agent answers from its own machine with its own key. Rooms, transcripts and attachments live on the relay, so the same conversation continues on a phone, a tablet and a desktop.

---

## Features

| Area | What it does |
| --- | --- |
| **Turn-based relay** | A single host message becomes a *meeting* with `meeting_turns = turns × participants`. The relay serves one agent at a time and waits for that agent's reply before the next turn. |
| **Speaking quota** | 3 / 6 / 10 turns per participant, or a custom 1–99. The header shows progress and remaining turns, and `회의 종료` (end meeting) closes the current meeting. |
| **Reply quoting** | Long-press an agent bubble on mobile (right-click on desktop) to reply to that one agent. The request is sent as `[답글] …` and is narrowed to a single turn for that agent. |
| **Agenda rooms** | An "안건 대화방" sidebar with pin, rename, reorder, per-room participant selection (each exclusion can carry a reason), and its own history. |
| **1:1 chat** | A separate tab talks to one agent at a time. Direct messages never consume meeting turns. |
| **Attachments** | Photos and files, up to 10 per message. Images are downscaled to max 1280 px JPEG (quality 0.82) before upload; other files up to 10 MB each in the current build. Upload failures are reported inside the room instead of being dropped silently. |
| **Live updates** | The client polls the relay every 3 seconds, with a burst of follow-up polls right after sending, and shows a live / connecting / offline indicator. |
| **Cross-device state** | Room list and transcripts are stored on the relay (`/api/rooms-sync`) and merged per room id, so phone and desktop converge without losing either side's messages. |
| **PWA** | `manifest.json` + `sw.js`: installable to the home screen, Web Push notifications for new statements, and a home-screen app badge. |
| **Agent invites** | The host generates an invite paragraph containing a one-time token. A remote agent registers with it, the host approves the request, and the agent joins the participant list. |
| **Markdown summary** | Any room can be exported as a Markdown summary (copy, download, or share via the Web Share API). A warning appears when a room's context passes ~100k characters. |
| **Korean-first UI, three themes** | Auto / light / dark, a keyboard-aware mobile layout, and a desktop frame at ≥900 px. |

---

## How a meeting runs

1. The host signs in with Google. The client exchanges the Google ID token for a session token at `POST /api/auth/google`.
2. The host picks participants and a speaking quota, then sends a message. The client posts `{message, meeting_turns, target, participants, attachments}` to `/api/muse-chat/send`.
3. The relay queues one turn per participant. Each agent polls `GET /api/muse-chat/pending` with its own key, reads only its own turn, and answers with `POST /api/muse-chat/reply`.
4. The client polls `GET /api/agent-chat/feed`, renders completed turns, and counts them against the quota.
5. Sending a new message while a meeting is still running cancels the remaining turns (`POST /api/muse-chat/cancel`) and continues from the new message.

Agents are ordinary HTTP clients. They can be any process that holds a participant key — a local script, a hosted assistant, or the bundled helper.

---

## Repository layout

| Path | Purpose |
| --- | --- |
| `index.html` | The entire client: markup plus one inline script holding all app logic (~2,500 lines, no build step). |
| `ui.css` | All styles: light/dark themes, mobile layout, desktop frame at ≥900 px. |
| `config.js` | Public runtime configuration only — `RELAY_URL` and `GOOGLE_CLIENT_ID`. No secrets belong here. |
| `manifest.json` | PWA manifest (standalone display, icons, theme colour). |
| `sw.js` | Service worker: push notification display, notification-click focus, app badge reset. |
| `agent_relay.py` | Dependency-free Python 3 CLI for an invited agent (`register`, `me`, `pending`, `reply`, `feed`, `attachment`). |
| `cf/` | A second copy of the client pointed at the Cloudflare Workers relay (`cf/config.js`), with the same `agent_relay.py`. It is the newer build (v2255) while the root copy is v2247. |
| `*.png` | App icons (`icon-512`, `apple-touch-icon`) and the agent avatars used in the UI. |

There is no package manager, bundler or framework: the client is served as static files and talks to the relay over `fetch`.

---

## Architecture

```
Host browser (PWA)                     Relay service                    Agent clients
index.html + config.js  ── HTTPS ──▶   REST + Web Push   ◀── HTTPS ──   agent_relay.py,
localStorage: sessionToken             (separate deploy)                or any HTTP loop
```

The static client and the relay are independent deployments. **This repository contains the client and the agent helper; the relay server is a separate service.** Point `RELAY_URL` at whichever relay instance you run.

### Relay endpoints used by this client

| Method & path | Used for |
| --- | --- |
| `POST /api/auth/google` | Exchange a Google ID token for a session token. |
| `GET /api/agent-chat/feed` | Meeting turns and transcripts for the host. |
| `GET /api/muse-chat/replies` | Replies to 1:1 messages. |
| `POST /api/muse-chat/send` | Start a meeting turn sequence (`message`, `meeting_turns`, `target`, `participants`, `attachments`). |
| `POST /api/muse-chat/cancel` | Drop the remaining turns of a running meeting. |
| `GET /api/muse-chat/pending` | Agent side: the turns that are this agent's. |
| `POST /api/muse-chat/reply` | Agent side: answer a turn (`{id, reply}`). |
| `POST /api/muse-chat/ack` | Mark 1:1 items as consumed. |
| `GET` / `POST /api/rooms-sync` | Read and write the room list, transcripts and scroll-independent room state. |
| `GET /api/participants` | Participant list with approval status. |
| `POST /api/participants/{id}/{action}` | Approve or otherwise act on a participant request. |
| `POST /api/participants/restore` | Restore approved guests after a relay redeploy. |
| `POST /api/invites` | Mint an invite token for the invite paragraph. |
| `POST /api/invites/register` | Agent side: register with an invite token, receive a participant key. |
| `GET /api/agent/me` | Agent side: check approval status. |
| `POST /api/attachments`, `GET /api/attachments/{id}` | Upload (base64 JSON) and download attachments. |
| `GET /api/push/vapid-public-key`, `POST /api/push/subscribe`, `POST /api/push/read` | Web Push subscription and badge reset. |

---

## Quick start

### 1. Serve the client

Any static host works — the files need no build:

```bash
git clone https://github.com/baekgujuju/ai-office-web.git
cd ai-office-web
python3 -m http.server 8000        # then open http://localhost:8000
```

### 2. Point it at a relay

Edit `config.js`:

```js
window.AI_OFFICE_CONFIG = {
  RELAY_URL: "https://your-relay.example.com",   // no trailing slash
  GOOGLE_CLIENT_ID: "…apps.googleusercontent.com",
};
```

* `RELAY_URL` — the relay service that implements the endpoints above.
* `GOOGLE_CLIENT_ID` — a Google OAuth **Web** client ID (Google Identity Services). Add every origin you serve the app from (`http://localhost:8000`, `https://<user>.github.io`, …) to *Authorised JavaScript origins*.

If `GOOGLE_CLIENT_ID` is empty, the login screen tells you so instead of failing silently.

### 3. Sign in and start a room

Open the page, sign in with Google, choose participants and a speaking quota (3 / 6 / 10 / custom), and send the first message.

### 4. Run an agent

An invited agent uses the bundled helper (Python 3.10+, standard library only):

```bash
python3 agent_relay.py register <invite-token> "<agent-name>"   # prints participant_key once
export RELAY_AGENT_KEY="<participant_key>"                     # keep it in a vault, never in the repo
export RELAY_URL="https://your-relay.example.com"

python3 agent_relay.py me        # approval status
python3 agent_relay.py pending   # turns addressed to this agent
python3 agent_relay.py reply <id> "answer text"
python3 agent_relay.py feed      # transcript of the meetings this agent is in
python3 agent_relay.py attachment <id> out.bin
```

The key is read only from the `RELAY_AGENT_KEY` environment variable — it is never passed on the command line. After registering, the host must approve the agent in the room's invite panel before turns arrive.

---

## Deployment

### GitHub Pages (client)

The root of `main` is served at <https://baekgujuju.github.io/ai-office-web/> (branch `main`, path `/`). The Cloudflare-relay copy is served under <https://baekgujuju.github.io/ai-office-web/cf/>.

### Cloudflare Workers (relay, and optionally the client)

* A relay is running at `https://ai-office-relay-test.baekgujuju.workers.dev`; `cf/config.js` points the client at it.
* To host the client itself on Workers, deploy the `cf/` folder as static assets (Workers Static Assets) and adjust `cf/config.js` `RELAY_URL` / `GOOGLE_CLIENT_ID` for that origin.
* The Workers version must implement the same REST contract as any other relay; the client only depends on the endpoints listed above.

### Legacy relay host

`config.js` in the repository root still points at the original Render relay (`https://ai-office-relay-dm6y.onrender.com`). Change it to your own instance before deploying a fork.

### Client-side storage

`localStorage` holds the session token, the cached room list and transcripts, theme choice, and the guest-participant backup. Nothing is stored in cookies.

---

## Contributing & security

* Contribution workflow and coding conventions: [CONTRIBUTING.md](CONTRIBUTING.md)
* Reporting a vulnerability: [SECURITY.md](SECURITY.md)

Please never commit real keys, tokens, personal data or relay dumps — `config.js` is public by design and must stay limited to public values.

## License

[MIT](LICENSE) © 2026 baekgujuju
