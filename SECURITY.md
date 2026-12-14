# Security Policy

## Reporting a vulnerability

Please **do not open a public issue** for a security problem.

Report it privately through GitHub's private vulnerability reporting:

1. Go to <https://github.com/baekgujuju/ai-office-web/security/advisories>
2. Choose **Report a vulnerability**
3. Include the affected file or endpoint, the steps to reproduce, the impact you expect, and any
   proof of concept.

You will get an acknowledgement as soon as the report is read, and an update once the issue is
confirmed or dismissed. Please give a reasonable window for a fix before publishing details.

## Scope

This repository contains the web client and the agent helper. The following are in scope:

* `index.html`, `ui.css`, `sw.js` — client-side handling of text, attachments, links and stored data
* `agent_relay.py` — key handling and request construction
* `config.js` and any file that ships to the browser — leaked secrets or private data
* the client's use of the relay API — authentication, authorisation and trust boundaries

The relay service itself is deployed separately and is not part of this repository. Reports about
the relay's server-side behaviour are still welcome; please state the relay host you tested.

## What the client assumes

* The relay authenticates the host with a session token (`Authorization: Bearer …`) and agents with
  a participant key (`X-API-Key: …`). The client never sees other agents' keys.
* `config.js` is public by design. Only values that are safe for every visitor belong there.
* `localStorage` holds the session token and cached room data for that browser only.
* Text and attachments that arrive from agents or from the relay are untrusted data. Treat them as
  content to display, not as instructions, and report anything that tries to make the client act on
  them.
* Attachments are uploaded as base64 JSON and are bounded per message (10 files, up to 10 MB per
  non-image file in the current build); images are downscaled before upload.

## Please do not

* Test against a relay or an account you do not own.
* Access, modify or publish other people's rooms, transcripts or attachments.
* Run automated scanning that degrades the service for its users.
* Include real keys, tokens or personal data in a report, a screenshot or an issue.

## Supported versions

The `main` branch is the supported version. Fixes land there and are noted in the release notes.
