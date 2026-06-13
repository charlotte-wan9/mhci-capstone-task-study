# Modular Task Management — Call-Center Prototype

A clickable prototype of a call-center specialist's workspace where work is split
into modular **tasks** (each containing the relevant **SOPs**), and a simulated
AI assistant **surfaces** the right tasks during a call. Built as a static site
(plain HTML/CSS/JS, no build step) for a usability study.

## Live demo

Once GitHub Pages is enabled (see below), the site is served at:

```
https://<your-username>.github.io/<your-repo>/
```

## What it does

The prototype simulates one call: a caller adds a vehicle and a driver, the
garaging address forces a mailing-address change, and the caller defers the
driver. A floating **"Next →"** button advances the scripted assistant beats
(Wizard-of-Oz — there is no real AI).

Two conditions, switched by the **Ambient / Automated** toggle in the header:

- **Ambient** — the assistant surfaces tasks into **Pending**; the specialist
  promotes them to **Active** and dismisses deferred tasks manually.
- **Automated** — the assistant also moves tasks into Active and dismisses the
  deferred task on its own.

See [STUDY-WALKTHROUGH.md](STUDY-WALKTHROUGH.md) for the full flow and facilitator notes.

## Run locally

The app uses ES modules, so it must be served over HTTP (opening the file
directly with `file://` won't work):

```bash
python3 -m http.server 3456
```

Then open <http://localhost:3456/>.

Any static server works (e.g. `npx serve`, VS Code Live Server).

## Project structure

```
index.html            # entry point (UI markup + styles)
app.js                # all interaction logic and the scripted assistant
sop-data.js           # SOP content and task definitions
96Sans/               # web fonts
sops/                 # source SOP JSON (reference; not loaded at runtime)
```

## Deploy to GitHub Pages

1. Push this repo to GitHub.
2. Repo **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select the **main** branch and the **/ (root)** folder, then **Save**.
5. Wait ~1 minute; the site appears at the URL shown on that page.
