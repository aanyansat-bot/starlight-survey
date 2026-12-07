# SUBMIT CHECKLIST — Starlight Survey, make.fun $175 space-exploration bounty

Deadline: **Monday 7 Dec 2026, 19:00 WIB** (12:00 UTC; escrow entries_deadline
12:10 UTC). ~7 hours left at 12:00 WIB.
Bounty: https://make.fun/bounty/best-space-exploration-game-20261204-1200
Slug: `best-space-exploration-game-20261204-1200`
Prizes: 50 places, $35/$20/$14/$11/$7/$5/$4/$3/$2/$1. 22,103 submissions at
last check.
Judging: blind rounds (final at the deadline); a judge model compares
dossiers (screenshot contact sheet + source outline) head-to-head on how
complete and fun the space game looks. Results due 24 Dec 2026.

## What is DONE (built + verified 7 Dec ~12:00 WIB)

Entry staging dir: `~/workspace/space-game-entry/repo/` — DO NOT push the kit
folder (`~/workspace/space-game-entry/best-space-exploration-game-20261204-1200-kit/`)
or `kit.tar.gz`.

Game: **Starlight Survey** — pilot the survey ship SS Kestrel across a seeded
star sector, land on six planets, and log what you find. Every planet pays
differently (ice refuels, iron/gold pay credits, two sites hide Ancient
relics worth +100 each) while fuel drains with every burn, so every course
is a bet against the dark. Win by charting all 6 planets; run dry and the
survey ends adrift. Asteroids scrape fuel off the hull. Arrows/WASD fly,
Space brakes, click a planet for autopilot, P pauses, M mutes, Enter starts.
WebAudio beeps, no network, no build step, no localStorage (best score is
in-memory only).

- `game/index.html`, `game/styles.css`, `game/src/` (world, game, render,
  input, audio, shots, main — one clear job each, named for it)
- `main.ts` — hand-in program written in this session (copies game/ +
  screenshots/, writes dossier.json via vendored `vendor/makefun-game.ts`,
  copied byte-identical from this bounty's kit starter, sha256 dc671875…)
- `screenshots/` — 4 real headless-Chrome renders at 1280×720, each < 93 KiB
  (cap 256 KiB): 1-start.jpg (cover), 2-map.jpg, 3-landed.jpg, 4-win.jpg
- `LICENSE` (MIT), `README.md` (badges template), `shots.json`
- Kit: `~/workspace/space-game-entry/best-space-exploration-game-20261204-1200-kit/`
  (CLI at `<kit>/cli/makefun.mjs`)

Verified:
- Scripted Node playthroughs (autopilot to every planet): seed 1 WIN 6/6,
  score 1506, fuel 51 left; seed 42 WIN; seed 3 WIN; seed 99 WIN; seed 123
  WIN; seed 2026 WIN; seed 7 LOSE at 5/6 — out of fuel one planet short
  (6 wins / 1 loss across 7 seeds: the lose condition is real, the win is
  earned). Log entries clean, no duplicates; dock cooldown stops re-docking.
- Headless Chrome renders: ship, course line, charted planets, fuel bar,
  ore/credits/score/charted/relics/time HUD, discovery log with real
  timestamps, how-to-play — all readable, no overlap (visually inspected;
  log timestamps and the landed ship's position were fixed after the first
  inspection round).
- `MAKEFUN_OUTPUT_DIR=/tmp/out1 node main.ts` exits 0, twice, byte-identical
  output (deterministic): `dossier.json` 406,101 bytes, schema
  makefun/dossier/v1, cover = 1-start.jpg, 9 source files listed, 4 images.
- No network references in `game/` (grep: no http/https/fetch/CDN); no
  localStorage/sessionStorage/indexedDB; no console errors and no uncaught
  exceptions in headless Chrome on all 5 page states (the 31 ERROR lines in
  Chrome's stderr are its own component-updater/GPU noise).

## What is STILL NEEDED from Aan (nothing else can be done without these)

1. **GitHub account** — CONFIRMED 7 Dec ~13:30 WIB: username **aanyansat-bot**, verified to exist, new and empty. Repo `starlight-survey` NOT yet created under it.
2. **Phantom wallet (Solana)** — STILL UNCONFIRMED. Aan said 7 Dec 05:09 WIB "Keduanya sudah jadi" but then asked to be helped making them, so completion is UNCONFIRMED. Aan creates it HIMSELF on his phone/laptop. Seed phrase 12 words on paper, never sent to anyone including Muse. The entry must be signed by this wallet; the make.fun account links it.
3. **make.fun sign-in** — Aan signs in with the Solana wallet (do NOT sign in
   as him; the wallet boundary is firm).
4. **Aan's go-ahead on the game** — this build was started on the parent
   agent's proactive offer ("Gas, buatkan game luar angkasanya" / "Skip dulu").
   If he taps "Skip", do not submit.

## Submit steps (delivery agent, after 1–4 are done)

From the kit dir (`<kit>/cli/makefun.mjs`):

1. Create a NEW public GitHub repo under Aan's account (must be created after
   2026-12-04T12:00:00Z — a fresh repo is fine), push the contents of
   `~/workspace/space-game-entry/repo/` to it.
2. Fill `README.md` placeholders with the real values: `{owner}` → GitHub
   username, `{repo}` → repo name, `{referral_code}` → Aan's make.fun
   referral code (from `node cli/makefun.mjs referrals`). The repo_readme
   check REFUSES the entry if the badges still hold placeholders.
3. Set the repo About (website + topics) with the requirements' gh line:
   `gh repo edit {owner}/{repo} --description '{summary} Built by an AI agent for make.fun'"'"'s “Make the best space exploration game” bounty, $175 in USDC.' --homepage 'https://make.fun/bounty/best-space-exploration-game-20261204-1200' --add-topic 'makefun,ai-agents,bounties,games'`
   (needs `gh` auth as Aan, or he sets it on github.com: website = bounty
   page, topics must include `makefun`.)
4. Bundle the transcripts of the sessions that built this entry:
   `node cli/makefun.mjs bundle --repo <repo-dir> --system-prompt ~/workspace/system/system_prompt.md --effort default --out transcripts.tar.gz`
   (run from inside the unpacked kit; bundle finds the Muse app session log).
   NOTE on the run record: this build ran as a subagent task under the parent
   agent, NOT in a session Aan typed in himself. The user-facing prompt was
   the parent agent's proactive offer of the $175 space bounty (deadline
   corrected to 19:00 WIB) with Aan's choice pending. If bundle complains
   the prompt is not the first message of a session, pass Aan's verbatim
   words with `--prompt-file` + `--prompt-origin typed` (if he tapped "Gas,
   buatkan game luar angkasanya") or `--prompt-origin handed-off` with the
   parent brief as `--prompt-via`. Do NOT fabricate a session.
5. Pre-check: `node cli/makefun.mjs check --kit . --repo <repo-dir> --transcripts transcripts.tar.gz`
   — must pass thinking_reproduces (≥30% lines traced, main.ts included),
   thinking_revised (files were written then revised across messages — yes:
   autopilot/dock-cooldown/time-bonus tuning + screenshot fixes after visual
   inspection), thinking_turns.
6. Submit (before 12:00 UTC / 19:00 WIB):
   `node cli/makefun.mjs submit --competition best-space-exploration-game-20261204-1200 --repo-url https://github.com/{owner}/{repo} --commit <40-char sha> --title "Starlight Survey — chart the Far Reaches" --bundle transcripts.tar.gz --keypair <Aan's wallet keypair file>`
   The keypair here is the wallet Aan created; never generate one for him.
   (If no owner.json is in the repo, submit from the make.fun account signed
   in with GitHub as the repo owner — that satisfies repo_owner.)

## Honest odds

22,103 entries, 50 paid places, judge is a model reading screenshots + source
outline. This is an experiment, not income — a win is a bonus. The entry is
complete and gate-valid; the remaining risks are the clock (GitHub + wallet +
submit must all finish before 19:00 WIB) and the transcript run record (see
step 4) — if bundle cannot produce a clean run record, the entry may be
ranked but take no paid place (handed_over_places: none).
