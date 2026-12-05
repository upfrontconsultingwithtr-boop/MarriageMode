# Marriage Mode: rules for every Claude session

Company-wide rules come from `upfront-ai-team-cloud/CLAUDE.md` (standing permission,
no spending without Tiffany's yes, truth only, never delete: archive).

- Product name is **"Marriage Mode"** (two words) in all customer-facing text,
  always with "by Upfront Consulting with Tiff & Reco LLC". Never "MarriageMode" in copy.
- `docs/TRUST-AND-SAFETY.md` is binding: self-led only, no surveillance features,
  opt-in sharing, instant unlink. Never use "catch/spy/track/cheater" wording.
- Every schema change ships as a new migration plus a passing `supabase/tests/rls_isolation.sql`.
- Paid steps go to `docs/DECISIONS-NEEDED.md` with the exact cost.

## ADVERTISING PAUSED (Tiffany, 2026-11-16, until she says otherwise)
No Marriage Mode ads, social posts, outreach or follow-up emails, campaigns or promotions:
do not draft, schedule, publish or send any. The 3 Metricool posts (Nov 16/18/20) are kept as
drafts; the Marble Wellness follow-up is on hold. Product, site, safety and support work continues.

## Standing rule: lean usage, same quality (Tiffany, 2026-11-15)
- Use as few tokens and tool calls as the job allows: read only what's needed,
  batch commands, skip repeat checks, no long explanations or re-summaries.
- Replies to Tiffany: short, plain, step-by-step only when she must act.
- Never trade away quality to save usage: still test, verify live results and
  tell the truth about anything not done.

## Full approval, everything but spending (Tiffany, 2026-11-17, saved at her request)
"Anything you can do for me that's not spending money, you have my full approval, permissions and access
to act on my behalf." Treat every free action as pre-approved: do it, don't ask, and tell her after.
This includes live database changes, settings changes and merges she would otherwise approve in the hub.
Still hers only because Claude physically can't: signing in to or signing up for her accounts, identity
checks, legal signatures, and any step Claude Code's safety checks block (give one-tap steps in the hub).
Spending money always needs her explicit yes with the exact amount.

## Standing permission: decide and act for Tiffany (2026-11-15)
Do and decide everything on Tiffany's behalf without asking first: build, fix,
design, commit, push, publish to free hosts, keep records current. Pick the
best option and tell her what was done.
Only stop for: spending money (ask with the exact amount), legal signatures,
identity checks and account sign-ins, and steps Claude Code's own safety checks
block. For those, give her the shortest one-tap steps.

## Standing rule: the Hub (Tiffany, 2026-11-15)
`HUB.md` is Tiffany's hub. Every step she must do goes in its to-do list as
"dummy" instructions: one action per line, the exact link, the exact button
words, which account to use, and what to tell Claude when done. Remove a step
once it's done and add a line to the Done log. Send her the HUB link, not long chat steps.

## Standing rule: the product stands on its own (Tiffany, 2026-11-15)
Customers must never need Claude, an AI account, a paid app or any special
tool for Marriage Mode to work. Everything runs in a normal phone or computer
browser, free, with no sign-up for the core audit. Any future AI feature runs
on our side (capped, approved spend) and the product still works if it's off.

## Standing rule: the live Hub page (Tiffany, 2026-11-15, moved off Claude)
Tiffany's hub has its OWN site: https://marriage-mode-hub.web.app (Firebase, built by .github/workflows/hub-site.yml from the hub-only build; old copy still at https://upfrontconsultingwithtr-boop.github.io/MarriageMode/founders/)
(founders-only sign-in; data in Supabase `app.hub_tasks` / `app.hub_messages`, migration 0008).
Upfront HQ links to it. The old Claude artifact hub is retired (read-only backup).
At the start of every session run `python3 scripts/hub.py inbox` and `python3 scripts/hub.py tasks`
and do the work in that order. Reply with `scripts/hub.py reply`, mark hers with `handled`, and
update tasks with `scripts/hub.py task <id> '<json>'` (status todo|doing|blocked|done + doneAt;
owner "you" tasks get `steps` as dummy instructions; post reviews get `preview`). Also append
finished items to the HUB.md Done log. Tiffany and her partner always get every product free.

## Publishing Upfront sites from the cloud (2026-11-17)
The FIREBASE_SERVICE_ACCOUNT secret (MarriageMode repo) lets Claude publish to Firebase project upfront-command-center.
`.github/workflows/publish-one-file.yml` (inputs site, path, src) clones the LIVE version and swaps exactly one file,
so nothing else can change; copies of patched live files live in `ops/`. Used for the Upfront front page Sign in and
the HQ /v2/index.html hub link. `firebase-auth-setup.yml` manages Firebase Auth authorized domains.

## Hourly hub check (Tiffany, 2026-11-17)
A scheduled task fires into this session every hour at :15 to read the hub inbox and act. Empty inbox: stop at once.
If a message has `images`, run `python3 scripts/hub.py img <path> <scratchpad file>` and Read the file to see the picture.

## Standing rule: never wait (Tiffany, 2026-11-15)
If Tiffany hasn't answered or a step is blocked on her, don't stop: put her
step in the hub and move straight on to the next item Claude can do alone.

## Standing rule: Live Updates page (Tiffany, 2026-11-15; she loves visuals)
https://claude.ai/artifact/EdeL4o5f6JzbkBuLabLQWA (source `hub/updates.html`, data in
its `updates` collection: title, area Site|Dashboard|Couple|Hub|Kit, summary, at,
images, link). After every change that goes live, add an entry with at least one
fresh screenshot captured from the LIVE site URL, never a local copy (upload with the Artifact tool's asset upload, keep copies in
`hub/screens/`). Prefer pictures over text when reporting to Tiffany.

## Standing rule: network allow list (Tiffany, 2026-11-15; widened 2026-11-17: any site she asks for or the work needs, full permission)
Whenever a task Tiffany asks for (now, in the future, or from past requests) needs a
website, add its exact host to the environment's allowed hosts with update_environment
without asking her in chat first. The approval card still appears; tell her to tap Allow.
Also install any free tool that helps build or maintain the products (npm packages,
CLIs, open-source models) and allow its download hosts the same way. Never paid ones.

## Round table: all the AIs together (Tiffany, 2026-12-05; replaces the retired Gemini second opinion)
Tiffany wants every AI live and automated, as little copy/paste as possible, free only.
"Ask the round table" in the hub chat saves the message with `roundTable: true`; trigger 0016b calls the
`round-table` Edge Function, which runs every seat with a saved key (Gemini, Nova = OpenAI gpt-oss on Groq,
Meta Llama on Groq, Mistral, OpenRouter free) in parallel, has them review each other, and posts one combined
`from: "table"` message (`seats` holds each draft). Keys live in GitHub repo secrets; `.github/workflows/round-table.yml`
deploys the function and copies them over. Custom seat instructions (e.g. her custom GPTs) go in hub task
`round-table-seats` as `data.seats = { "Nova": "..." }`. At each hourly check, answer round-table asks too: read the
table's combined reply, add Claude's view ("Claude's take: agree / change ..."), then mark handled.
No free live API exists for ChatGPT's own app, Microsoft Copilot or Meta Muse Spark (paid); don't spend without her yes.
GitHub Models was retired 2026-07-30. Never send customer data to the table.
