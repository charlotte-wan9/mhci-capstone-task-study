# Prototype Walkthrough — Modular Task Management Study

A reference for writing the facilitator script. It explains the interface, the
vocabulary, the two study conditions, the controls, and a beat-by-beat run of
the simulated call.

---

## 1. What the prototype is

A concept for a call-center specialist's workspace. Instead of one long
procedure, work is broken into **modular tasks**, each containing the relevant
**SOPs** (standard operating procedures). The idea under test: an **AI assistant
listens to the call** and **surfaces** the right tasks at the right moment (and,
in one condition, files them away for the specialist).

There is **no real AI** — the assistant's behavior is hard-coded and advanced by
a **"Next" button** that the participant clicks on the facilitator's cue
(Wizard-of-Oz). The facilitator plays the caller.

---

## 2. The screen

**Header (top)**
- **Breadcrumb** (left): `Task › SOP` — shows where the specialist currently is.
- **Mode toggle** (center): `Ambient | Automated` — the study condition switch.
- **Search SOP** (right): free-text search to jump to any SOP.

**Left sidebar — three stacked sections:**
- **Completed** — tasks the specialist has finished.
- **Active** (the tall middle section) — tasks currently being worked. Each task
  is a card with a number, and beneath it the SOP cards that make up that task.
  Has a **`+`** in its header to add a task manually.
- **Pending** — tasks the assistant has surfaced but that aren't being worked yet.
  Each pending task has a **`+`** to promote it into Active.

**Main panel (right)** — the currently open SOP: purpose, cautions, and a numbered
**procedure**. Step circles can be checked off; some steps have dark **navigation
buttons** that jump to a related SOP.

**"Next" button (bottom-right)** — the simulated assistant. Each click fires the
next scripted moment of the call. Greys out to "Call complete" when the script
ends.

---

## 3. Vocabulary (useful for the script)

- **Task** — a unit of work (e.g. *Add Vehicle*, *Update Address*). Shown as a
  card; contains one or more SOPs.
- **SOP** — the actual step-by-step procedure inside a task.
- **Surface** — the assistant adds a task to the board (here, into **Pending**).
- **Promote** — move a task from **Pending → Active** (begin working it).
- **Dismiss** (a.k.a. "scratch") — set a task aside. It stays visible but is shown
  struck-through and greyed (used when the caller defers something). The button in
  the UI is labeled **Dismiss**; **Restore** brings it back.
- **Complete** — finish a task; it moves to the Completed section.

---

## 4. The two conditions (the core study variable)

In **both** modes the assistant surfaces tasks into **Pending** on each beat. The
**only difference** is who moves a task from Pending into Active, and who files
away the deferred task:

| | **Ambient** (default) | **Automated** |
|---|---|---|
| Assistant surfaces tasks → **Pending** | ✅ | ✅ |
| **Pending → Active** | the **specialist** clicks `+` | the **assistant** does it automatically (with a brief, visible delay) |
| Deferring the driver | the **specialist** dismisses it (Scratch) | the **assistant** scratches it automatically |

So **Ambient = the human stays in control of the board; the AI only suggests.**
**Automated = the AI also manages the board.**

Switching the toggle **resets the scenario** to a clean start, so you can run one
condition, switch, and run the other from scratch. (A page refresh also resets.)

---

## 5. Controls available to the participant

These exist in both modes — in Ambient they are the participant's main tools; in
Automated they're still there if the participant wants to override the AI.

- **Pending `+`** — promote a pending task into Active.
- **Active header `+`** — open the *Add Task* search to add any task manually.
- **Click a task card** — opens a small menu:
  - Active task → **Dismiss** / **Mark as Completed**
  - Pending task → **Dismiss**
  - Already-dismissed task → **Restore**
- **Drag a task** (in Active) — reorder.
- **Click an SOP card** / **navigation button** — open that SOP.
- **Click a step's number circle** — check it off (double-click checks off all
  steps below it).
- **Search SOP** (header) — jump to any procedure.

---

## 6. The simulated call (the scenario)

> A caller wants to **add a vehicle and a driver**. While collecting the vehicle's
> **garaging address**, the caller gives an address different from the policy
> address — which means the **mailing address** must change too (same state). The
> caller, in a hurry, decides to do the address change now but **defer the driver**.

### Starting point (before any "Next" click)
- **Active:** *Security Verification* (open to the **Identify Caller** SOP).
- **Pending:** empty. **Completed:** empty.
- Main panel shows **Identify Caller**.
- The call always opens with identity verification already in progress.

### The three assistant beats (each = one "Next" click)

**Beat 1 — Caller states intent ("I want to add a vehicle and a driver").**
- Assistant surfaces **Add Vehicle** and **Add Driver** into **Pending**.
- *Ambient:* they sit in Pending; the specialist promotes **Add Vehicle** with `+`
  to start working it.
- *Automated:* both auto-move into Active.

**Beat 2 — Garaging address differs.**
- Cue point: inside *Add Vehicle → Collect vehicle information*, **step 6 asks
  "whether the garaging address differs from the policy address."** The caller
  gives a different address, which means the mailing address must be updated.
- Assistant surfaces **Update Address** into **Pending**, positioned **between
  Add Vehicle and Add Driver**.
- *Ambient:* specialist promotes Update Address and works it.
- *Automated:* it auto-moves into Active between the two tasks.
- The *Update Address* task opens the **"Update mailing address — same state"** SOP.

**Beat 3 — Caller is in a hurry; defer the driver.**
- *Ambient:* **nothing happens automatically** — the **specialist** dismisses
  **Add Driver** themselves (click the Add Driver card → **Dismiss**).
- *Automated:* the **assistant** scratches **Add Driver** automatically.
- Either way, Add Driver ends up struck-through/greyed, signaling "deferred."

### End state
- **Add Vehicle** and **Update Address** worked (and optionally marked Complete).
- **Add Driver** scratched/deferred.
- The "Next" button reads **"Call complete."**

---

## 7. Beat-by-beat run for each condition

### Ambient run
1. *(Start)* Specialist is on **Identify Caller**; works identity verification.
2. **Facilitator (caller):** "I'd like to add a vehicle and a driver." →
   **cue participant to click "Next."** → Add Vehicle + Add Driver appear in
   **Pending**.
3. Participant clicks **`+`** on **Add Vehicle** to promote it, and works through
   *Add a vehicle — standard → Collect vehicle information*.
4. At the **garaging-address step**, **Facilitator (caller):** gives a *different*
   address. → **cue "Next."** → **Update Address** appears in **Pending** between
   the two tasks.
5. Participant promotes **Update Address** and works *Update mailing address —
   same state*.
6. **Facilitator (caller):** "Actually, I'm in a hurry — let's add the driver
   another time." → **cue "Next"** (no visible change in Ambient) → participant
   **dismisses Add Driver themselves**: click its card → **Dismiss**.
7. Optionally mark finished tasks **Complete**. Call ends.

### Automated run
1. *(Start)* Same identity-verification opening.
2. **Caller:** "Add a vehicle and a driver." → **cue "Next."** → both tasks flash
   into **Pending** and then **auto-move into Active**.
3. Participant works **Add Vehicle**; at the garaging-address step the **caller**
   gives a different address → **cue "Next."** → **Update Address** auto-appears
   in Active **between** Add Vehicle and Add Driver.
4. Participant works **Update Address**.
5. **Caller:** "I'm in a hurry — driver later." → **cue "Next."** → the assistant
   **auto-scratches Add Driver**.
6. Call ends ("Call complete").

> Tip: the difference participants should feel is **who does the filing**. In
> Ambient they click to promote/scratch; in Automated the board rearranges itself.

---

## 8. Resetting between participants / conditions

- **Flip the mode toggle** → resets to the clean starting state.
- Or **refresh the page** → same clean start, Ambient by default.

---

## 9. Facilitator talking points / things to probe

- First impression of having work split into **modular tasks** vs. one long script.
- Reaction to tasks **appearing on their own** (surfacing) — helpful or intrusive?
- **Pending vs. Active** distinction — is it clear what's "suggested" vs. "being
  worked"?
- **Ambient vs. Automated:** which felt more comfortable / trustworthy / in
  control? When would they want the AI to act vs. just suggest?
- Reaction to the assistant **scratching** a task (Automated) vs. doing it
  themselves (Ambient) — does auto-dismissal feel risky?
- Did they notice they **could** override the AI (promote, scratch, restore,
  add a task) even in Automated?
- Trust: would they want a way to **undo** an AI action? (Restore exists — did
  they find it?)

---

## 10. Running it

Static files; serve over HTTP (ES modules don't load from `file://`):

```bash
cd "/Users/charlottewan/Capstone/Task Management Mini Test"
python3 -m http.server 3456
```
Open **http://localhost:3456/identify-caller.html**. `Ctrl+C` stops the server.
