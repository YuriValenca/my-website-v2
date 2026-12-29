# Deskboss: design

Status: draft for review. Nothing here is built yet; every number is a starting point, tunable later.

## 1. What it is

Deskboss is a single-player basketball general manager game that runs in the browser. You run one team in an NBA-style league: draft rookies, sign free agents, make trades and manage the salary cap, season after season, trying to build a dynasty.

The feel is simple and fast. You make front office decisions and watch the results. There's no tactics board, no lineup editor and no minutes control: rotations are automatic.

## 2. Goals and non-goals

Goals:

- A complete management loop that is fun across many seasons.
- A clean, original interface with its own name, look and rules.
- An architecture where adding a backend (accounts, cloud saves) later is an addition, not a rewrite.

Non-goals:

- **Multiplayer, ever.** One human, one team.
- Micromanagement: tactics, lineups, minutes, training plans.
- Real teams or players. Everything is generated, so there are no image or trademark rights involved.
- Copying other GM games. When a feature is hard, we decide from this document, not from how another game does it.
- A backend in v1.

## 3. Versions

| Version | Scope | Lands on main as |
|---|---|---|
| **v1** | The off-court loop over several seasons: league generation, schedule, standings, playoffs, draft, free agency, trades, contracts, aging and retirement. Games are a **weighted random draw** (section 5.3), not a match engine. | WIP |
| **v2** | The match engine: possession-based simulation, box scores and player stats, replacing the weighted draw behind the same interface. Also the trade valuation engine (section 5.5). Player stats then show up in the roster, the dashboard's team leaders, the player page and two new screens (section 8). | Playable |
| **v3** | Generated player portraits, replacing the initials on the player page. | Its own PR |
| Later | Draft lottery, accounts and cloud saves (backend), stats dataviz, a football (soccer) mode as part of a suite. | Each as its own PR |

v1 saves are not guaranteed to load in v2. Saves carry a `schemaVersion`; v2 decides whether to migrate or ask for a new league.

## 4. Game loop

A season moves through fixed phases. The user advances with a single primary action: "Sim one week" in the regular season, "Sim to next phase" elsewhere. Batch actions sit next to it as secondary actions: "Sim to trade deadline" and "Sim to playoffs". A batch that jumps past a decision point asks for confirmation first and lists what it skips (for example: trade deadline skipped, trades closed until the draft, roster stays as it is).

1. **Preseason**: player progression and aging are applied; trades allowed.
2. **Regular season**: games played in days; trades and free agent signings allowed until the trade deadline (two thirds of the season).
3. **Playoffs**: top 8 teams, best-of-7 series. No transactions.
4. **Draft**: two rounds, order by reverse regular-season record. A draft lottery comes after v1. The user picks when on the clock; AI teams pick the best available prospect.
5. **Free agency**, in two steps shown as one phase on the timeline:
   1. **Re-signing**: players with expiring contracts can be re-signed before they hit the market. The step ends when the user sims past it, and there is no going back; the open market stays hidden until then, even when no contract expires.
   2. **Open market**: unsigned players ask for a salary and years; teams with cap space sign them.
6. **Season review**: the year closes on one screen (section 8). The user starts the next preseason from there.

Retirement happens between the playoffs and the draft.

## 5. League rules (v1)

### 5.1 Structure

- 16 teams in a single table, each team playing the others 4 times: 60 games per season.
- **League size is configuration, not code.** Team count, games per opponent and playoff teams live in one league config object. Everything derived from them (schedule, playoff bracket, draft class size, free agent pool, number of AI rosters) is computed from that config, never hardcoded. Growing to 32 teams later means changing the config.
- The engine is unit tested with both 16 and 32 teams, so a size change can only break layout, not logic.
- Conferences or divisions are a different structure, not a size: they would need new schedule and playoff rules. Out of scope; the table stays single at any size.
- Rosters: 13 players maximum, 10 minimum. The maximum lives in the league config and grows when the league goes to 32 teams. AI teams fill gaps with minimum-salary free agents.
- Fictional teams: generated city and nickname, with colors.

### 5.2 Money

- **Hard cap**: a team can't exceed it, with one exception: re-signing its own players.
- Contract: salary per season and years (1 to 5). Minimum and maximum salary are fixed constants.
- Draft picks get a rookie contract: salary set by pick number, 3 years for first round, 2 for second.

### 5.3 Game results (v1 placeholder)

- **Team strength** = weighted average of the overall ratings of the 10 best players (the best ones weigh more).
- **Win probability** = logistic function of the strength difference, plus a home-court bonus.
- The score is generated only for display (for example, between 90 and 125), consistent with the winner.
- No player stats in v1. Team points scored and allowed per game come from the display scores, so the dashboard can show them; rebounds, assists and every player stat wait for v2.

This keeps roster building meaningful before the real engine exists. v2 replaces only this function.

### 5.4 Players

- Fields: name, position (guard, forward, center), birth (year and day of the year, plus hometown), height, weight, college, draft (year, round, pick and team), ratings, potential, contract, team, history (team per season) and transactions (drafted, traded, signed, released, each with the season phase it happened in). Age is derived from the birth year, since the engine stores no `Date` objects.
- Ratings: a small fixed set that v2 will use (shooting, inside scoring, passing, rebounding, defense, athleticism). **Overall** is derived from them.
- **Progression**: each preseason, ratings change randomly, biased by age: young players tend to improve, players past their prime tend to decline. Potential guides how far young players grow.
- **Retirement**: chance grows with age and drops with overall.
- **Draft class**: generated each season, mostly 19 to 22 years old.
- **Starters**: the 5 players with the highest overall, since rotations are automatic. **Rookie**: a player in their first season.

### 5.5 AI decisions

- **Player value** = f(overall, age, potential, contract). One function used everywhere: trades, draft and free agency.
- **Trades** can include players and draft picks, in v1 already. Cap and roster rules are checked before an AI team answers.
- **Trade valuation (v2)**: an AI team accepts when the value it receives, draft picks included, is at least the value it gives, adjusted for its situation (rebuilding teams prefer youth). How AI teams answer in v1 is an open question (section 11).
- **Free agency**: offers are sealed and the user can send 5 offers per day; the count resets every day. AI teams follow the same limit if the implementation allows it. At the end of each day, each player signs with the best offer that meets their asking price, which is not always the user's. Asking price follows value.
- **Re-signing**: the player answers right away and accepts at or above their asking salary, for any length from 1 to 5 years. Every decision is final: a re-signed player stays re-signed, and a player let go is gone. AI teams decide their re-signings as soon as the phase opens, so the user already sees which of their players will hit free agency.

## 6. Architecture

```
UI (React + Emotion)  ──async messages──>  Worker  ──>  Engine (pure TS)
        ^                                    │
        └──────── results / state ───────────┘
                                             │
                                      LeagueRepository
                                             │
                                  IndexedDB adapter (v1)
                                  Remote adapter (later)
```

### 6.1 Engine

All game rules live here: generation, schedule, results, phases, progression, AI decisions.

- **Pure TypeScript.** No DOM, React, storage or network. It runs the same in a Web Worker today and in Node if a backend ever needs it.
- **Plain, serializable state.** The league is JSON-friendly data: no classes with methods, no `Date` objects (dates are season and day numbers).
- **Seeded random.** Every random draw goes through one seeded generator stored in the league state. Same seed and same actions give the same league, which makes bugs reproducible.
- **Sport-specific code is kept apart** from league-wide code (section 7), so a second sport can reuse the league parts later. No generic "sport plugin" until a second sport actually exists.

### 6.2 Worker

- The engine runs in a Web Worker from day 1, so simulating several seasons never freezes the UI.
- The UI talks to it only through a typed, async API: actions such as `createLeague`, `advance`, `proposeTrade`, `signFreeAgent`, `draftPlayer`, and queries such as `getRoster`, `getStandings`.
- Because the boundary is async from the start, nothing changes for the UI if the engine later runs elsewhere.

### 6.3 Persistence

- The worker keeps the current league in memory and saves at checkpoints: after every action and after every simulated batch of days.
- The engine never touches storage. It goes through a `LeagueRepository` interface: `list`, `load`, `save`, `delete`.
- **v1 adapter: IndexedDB.** A league after 10 seasons is a few MB, well within browser limits.
- **Later: remote adapter.** Cloud saves upload the same snapshot (compressed) to the backend. The browser stays the source of truth (local-first), so the game keeps working offline.

### 6.4 UI

- Next.js pages under `/projects/deskboss`, Emotion styled components, components reused from `src/shared/` where they fit.
- Worker queries go through TanStack Query, like the rest of the repo, so loading and caching work the same way.
- Its own visual identity, separate from PokeGrid and Screenlog: simple and information-dense, tables first, in the spirit of classic browser and desktop manager games, without copying any of their screens. Details in section 9.

## 7. Folder structure

```
src/app/projects/deskboss/
  DESIGN.md
  layout.tsx, page.tsx, <routes>/
  (engine)/
    league/        league-wide rules: schedule, phases, standings, contracts, AI value
    basketball/    sport-specific: ratings, overall, team strength, game result
    random.ts      seeded generator
  (worker)/        worker entry and the typed message API
  (storage)/       LeagueRepository and the IndexedDB adapter
  (components)/  (hooks)/  (types)/  (helpers)/
```

## 8. Screens (v1)

- **New league**, the only screen without tabs. The league name field and three actions share one row: "Generate a new league" (a new seed: other teams, players and colors), "Reroll and hide ratings" (a new seed with players, strength, ratings and cap room hidden until the league starts, for a blind pick: only the team names show, in alphabetical order) and "Random team". Below, the generated teams ranked by strength, with their best player and cap room; clicking a row selects the team. A "Selected team" box sums it up with "Start league". The league starts in the preseason of the current calendar year, read once at creation and stored as a plain number. "Your leagues" lists the saved leagues (team, phase, last played) with "Continue" and "Delete", 3 per page with the shared `Pagination`.
- **Dashboard**: team name with record and league rank, then home, away and last-five splits; the season timeline; a "Next" box with the next game and the sim actions (section 4); short standings with team colors and the playoff line; team averages (points scored, allowed and differential, each with its league rank); last five results; the next five games; the latest transaction.
- **Roster**: cap sheet on top (hard cap, payroll, cap room, contracts expiring after the season, money committed for next season), then the player table: name, position, age, overall, potential, salary and years left. Starters sit above a heavy rule, rookies get an "R" tag and rows with a contract ending this season are highlighted. During re-signing, free agency and the preseason, the offseason's moves carry a stamp next to the name: "Signed", "Extended" (re-signed) and "Drafted"; the stamps go away when the regular season starts. Release a player.
- **Player page**, opened from any player name. It has no tabs; "Back to roster" always goes to the roster, not to the previous screen. Header: name with position and age, team and season count, a frame with the player's initials (portraits come in v3), overall and potential, and a bio (born, height and weight, drafted, college). A contract box on the right works as a sum: salary times seasons left equals the money still owed, plus the share of the cap, with "Trade away" (outline) and "Release" (solid audit red) on the user's own players; a player from another team gets only "Propose a trade". Below: season by season (team, age, overall, potential, salary), ratings with the change since last season and overall as the total,, stretched to the height of the column beside it, next to career moves (the player's transactions, scrolling vertically past 240px) and career highs (points, rebounds, assists and threes, each with its game and opponent), then career feats at full width, since that list grows the most.
- **Standings and schedule**: the full table (rank, team, W, L, Pct, GB, home, away, last five, streak, points scored, allowed and differential) with the playoff line; the user's played games, newest first, and a separate "Coming up" list with the opponent's record, each 10 per page with the shared `Pagination`; the latest results of the last game day; the playoff picture, a bracket seeded by the table.
- **Trade**: pick the partner team, then players and draft picks from both sides. A deal box sums salary out and in, payroll, roster size and cap room after the trade for both teams. The other team's answer updates as the selection changes, and "Make the trade" only works once it accepts.
- **Free agency**, open in its phase and during the regular season until the trade deadline. A cap sheet for next season (hard cap, payroll with the draft picks' rookie contracts included, offers out, cap room, with a stacked bar of the split, as on the roster) and next season's roster against the limit ("11 of 13"), laid out like the re-signing cap sheet, with a red warning below the minimum (sign N more before the preseason) or above the limit (offers locked until the user releases players). Next to it, during the Free agency phase only, a sim box like the Desk's: "Next: end of day N", "Sim to day N+1" as the main button and "Sim to season review", which skips the days left. During the regular season, sims stay on the Desk. The free agents table, filtered by position, shows overall, potential, the number of other offers, the strength of the user's offer and the asking terms ("3y × $27.5M"), plus the offers left today. Strength is a heatmap on the rating chip colors (last, weak, even, strong, best); other teams' terms stay hidden. Clicking a row selects it (band background and a 4px ink rule on its left edge) and fills the offer panel, which is empty until then and moves focus to its "Offer to {player}" title. On wide screens the panel is sticky beside the table, so it stays in view while the table scrolls; if sticky turns out not to work, the fallback is a smooth scroll to the panel (only when it is off screen, instant under reduced motion) with the same focus. From md down the panel is a bottom sheet with a Close button. The panel holds salary with −/+ steps of $0.5M (as in re-signing), years from 1 to 5, cap room left and the offer's strength. An offer past the cap room shows the room left in red and is locked until the salary comes down. Below, "Your offers" lists every offer of this free agency without pagination: offered and asked terms, day sent, strength while pending, and the status ("Deciding between you, Reno Miners, Provo Peaks and 2 others", "Signed with you for 2y × $4.0M", "Signed with Duluth Foundry for 3y × $8.5M").
- **Re-signing**, shown under the Free agency tab during its phase. A cap sheet for next season (hard cap, contracts already signed, draft picks included, money re-signed and cap room) and next season's roster count, next to a "Free agency opens next" box with "Sim to free agency"; a note warns that the sim lets go every player not re-signed, and when some still have no decision a dialog names them and asks to let them go. The season timeline counts the expiring contracts still without a decision. The "Expiring contracts" table lists only players still without a decision, with salary and asking terms ("Every expiring contract has a decision." once it empties). Every decision moves the player to "Decided" below it: an "Extended" or "Let go" stamp and the contract for next season (the terms, or "Free agent"), under the note "Every decision is final." Deciding moves the selection to the next player without a decision. Clicking a row fills the side panel: salary with −/+ steps of $0.5M, years from 1 to 5, the cap math (cap room − this contract = room left, in red past the hard cap, which re-signing may exceed), the player's answer, "Re-sign" (locked with the reason when the player refuses or the roster is full) and "Let go". A re-signed player's panel shows the terms, with no way back. Below the table, "Top free agents" lists the best players other teams did not re-sign, with their last team and asking terms.
- **Season review**, the last stop of the timeline, shown under the Desk tab. A closing statement for the year: the record in large type, the finish and how the playoffs ended, with a "Season closed" stamp pressed onto it (the screen's only animation); the champion with the final and its MVP. "The season" lists the record, home and away records (each with its win percentage, as "41–19 (.683)"), points scored, allowed and differential, all with league ranks, then the playoff series. "Around the league" lists the awards and the retirements (team, age and seasons in the league), 6 per page with the shared `Pagination`. "Roster moves" splits the offseason into "Joined" (traded for, drafted, extended or signed, each with a stamp and its details) and "Left" (let go, retired or traded away, and where they are now), one row per move in the order they happened, so a player traded for and then extended shows up twice. A trade row only names the other team ("From Duluth Foundry", "To Duluth Foundry"); the full trade can be linked later. Under each list, "Picks gained" and "Picks lost" list the draft picks that changed hands with the other team, without a move column since a pick only moves by trade, and with an empty state when none did, totalled by next season's roster, payroll and cap room. It ends with "Start 2028 preseason" (the next year); player progression runs then.
- **Draft**: the prospects board (15 per page, with the shared `Pagination`) and the draft order side by side. Clicking a prospect opens a dialog to draft them with the current pick: overall and potential, bio, and the six ratings with overall as the total. Sim actions sit under the draft order: "Sim my pick" and "Sim rest of draft" when on the clock, otherwise "Sim next pick", "Sim to my pick" and "Sim rest of draft"; the last one confirms in a dialog that lists the picks made for the user. Other teams' picks carry a "Trade for this pick" link.
- **League history**: champions by season, newest first, with the season in progress as "TBD", 10 per page with the shared `Pagination`. A team box with a Last 5 / Last 10 / All-time filter: wins, losses and win percentage, playoff trips, finals, titles with their years, best and worst season (finished seasons only). Then the team by season: record, finish, playoff result, best player and overall, also 10 per page.

The tabs run in this order: Desk, Roster, Standings, Trades, Free agency, Draft, History. Mobile works, but the layout is designed desktop-first.

Added in v2, once player stats exist:

- **Roster**: GP, MIN, PTS, REB, AST, FG% and 3P% columns between the ratings and the money.
- **Dashboard**: team rebounds and assists per game, and team leaders (top 3 in points, rebounds and assists).
- **All team stats**, linked from the dashboard's team averages: shots per game, shooting percentages and the rest.
- **League leaders**, linked from the dashboard's team leaders: points, rebounds, assists and other stats.
- **Player page**: GP, MIN, PTS, REB, AST, FG% and 3P% in the season-by-season table, with career totals, and a "Career feats" list, 10 per page with the shared `Pagination`. A game counts as a feat with a triple-, quadruple- or quintuple-double, 45+ points, 15+ rebounds, 15+ assists or 10+ threes.
- **League history**: the team's best player and its points, rebounds and assists leaders, with their averages, in the by-season table (first names abbreviated, as in "M. Okafor 28.6 pts"), and an "Awards" table by season (MVP, Finals MVP, Rookie of the year, and the points, rebounds and assists leaders with their averages), 5 seasons per page with the shared `Pagination`. Every table lists finished seasons only; the current one shows up once its review closes.
- **Season review**: the team's FG% and 3P%, with league ranks, in "The season".

## 9. Visual identity

Direction: **Ledger**. The front office is bookkeeping, so the interface looks like green columnar ledger paper and the salary cap is an account the user balances. Mockups of the dashboard and roster: [Deskboss visual directions](https://claude.ai/artifact/2Qcn955gqKUbsoDiHjbDTx) (private).

### 9.1 Color

| Name | Hex | Use |
|---|---|---|
| Paper | `#EDF2E4` | Page background |
| Band | `#E2EAD6` | Inactive tabs |
| Rule | `#9DBB97` | Table rules, column dividers |
| Heavy rule | `#5E8A5A` | Header rules, playoff line |
| Ink | `#1C2B4A` | Text, primary action, starter rule, totals |
| Pencil | `#56614F` | Secondary text |
| Audit red | `#A3241B` | Losses, money deficits, "Let go", "Released" and "Season closed" stamps, focus ring |
| Highlighter | `#F3EAB5` | Rows with a contract ending this season |

Transaction stamps each have their own ink, dark enough for at least 5:1 on Paper:

| Stamp | Ink |
|---|---|
| Signed | `#2F6B3A` |
| Extended | `#2A4D8F` |
| Drafted | `#6B3E8E` |
| Let go, Released | `#A3241B` |
| Retired | `#56614F` |
| Traded | `#1F6E6E` |

Ratings (overall and potential) sit on a tinted chip, always with ink text. The tiers follow the game's real range, not 0 to 100, and run red to blue rather than red to green so color-blind users can tell them apart.

| Tier | Range | Chip |
|---|---|---|
| Star | 80+ | `#8EC5EA`, bold |
| Starter | 70–79 | `#CFE3F2`, semibold |
| Rotation | 60–69 | `#F7F8F3` |
| Bench | 50–59 | `#F8D9C8` |
| Fringe | under 50 | `#F0B2A6` |

Generated team colors appear only as small dots next to team names (the user's team adds a ring in its second color). They never touch ratings.

Win and loss streaks in the standings reuse the rating chips: W3 or longer as star, W1 and W2 as starter, L1 and L2 as bench, L3 or longer as fringe. Every streak gets a color.

### 9.2 Type

One family: **Archivo** from Google Fonts, variable with a width axis (62 to 125%). All numbers use tabular figures.

| Role | Size | Weight | Width |
|---|---|---|---|
| Team name | 48px (34px on mobile) | 900 | 125% |
| Section heading | 24px | 800 | 110% |
| Record, box heading | 19px | 700–800 | 110% |
| Body and table cells | 15px | 400 | 100% |
| Column headers | 12px | 600 | 75% |
| Notes, timeline labels | 12px | 400 | 87.5% |

### 9.3 Principles

- **Ledger conventions are structure:** a single rule above a subtotal, a double rule under a total, deficits in red parentheses, vertical rules between column groups (ratings, stats, money).
- **Red means trouble:** losses, money deficits and low ratings. Nothing decorative is red.
- **One bold element:** transaction stamps ("Signed", "Extended", "Drafted", "Let go", "Retired", "Released", "Traded"), each in its own ink (section 9.1). Pressing one onto the row when the user confirms a move is the only animation; with reduced motion the stamp just appears.
- **Season timeline:** finished phases are filled, the current phase is a ring with its progress, and future phases are hollow on a dashed line. Segment widths roughly follow phase length. Free agency is one segment: re-signing fills its first 40% ("Re-signing, 3 expiring"), the open market the rest ("Day 2 of 10"). A short last segment, "Review", is the season review. The first dot opens the track on the left, the last one closes it on the right with nothing after it, and the middle phases centre their dot and label in their segment.
- **Actions:** solid ink for the one primary action, a 2px ink outline for secondary ones, solid audit red for destructive ones (release a player), 2px corners. A batch sim confirms in a dialog that opens with focus on the safe choice.
- **Page header:** every tabbed screen starts the same way, so the tabs sit at the same height everywhere: team name with record and rank, then one line in pencil. The season timeline sits on the right of that block on every tabbed screen, within the same height, so the user always sees the phase and what is left of it. Action boxes (the dashboard's "Next", the draft's "On the clock") go below the tabs, at the top of the right column.
- **Copy:** sentence case, no all-caps labels, no captions that explain the design. Notes only say what the player needs ("Top 8 make the playoffs.").
- **Accessibility:** visible focus ring (3px audit red), 44px touch targets, 4.5:1 text contrast.
- **Responsive:** desktop-first, with `max-width` media queries on `theme.breakpoints`. The canvas has 1024, 768 and 360 mockups for the roster, the desk, free agency, re-signing, trades (both teams side by side down to lg, stacked from md, with the include checkbox pinned next to the name), the draft (from md, prospects and the draft order become two views behind a Prospects / Draft order switch, opening on Prospects while the user is on the clock and on Draft order otherwise; the sim actions move above the switch so both views have them; rank and name stay pinned), standings (the full table fits at lg and scrolls from md with rank and team pinned; at sm the latest results show city names only and the bracket scrolls sideways), the player page (the season table fits at lg and scrolls from md with the season pinned; the contract drops under the bio from md; at sm the portrait shrinks beside the overall and potential chips, with the bio list under them, and career highs and feats show city names only), history (the totals box stays beside Champions at lg, drops under it from md with its three tables in a row and the range buttons beside its title, and stacks at sm; the season and awards tables fit at lg and scroll from md with the season pinned; from lg Champions shows city names only so it fits without scrolling down to md, and award winners get abbreviated first names instead of wrapping), the new league screen (the team list and the selected team stay side by side at lg; from md the saved leagues fill the width under the list and, once a team is picked, the selected team shows as a footer stuck to the bottom of the screen with Start league (at sm only the team and the button); at sm everything stacks, the controls fill the width, team lists show city names only and the list scrolls with rank and team pinned), the season review (at lg and sm the "Season closed" stamp sits under the result instead of beside the record; the champions box drops under the closing statement from md, which brings the stamp back beside the record at md; the two columns stack and the roster moves go to one column; at sm the record shrinks to 72px and the move tables scroll with the player pinned), the full schedule (played games and the games to come stay side by side at lg and stack from md; at sm opponents show city names only so the tables fit without scrolling) and roster moves (the table fits down to md with the details wrapping, and from md with city names only, a narrower player column and every row as tall as a two-line detail; at sm first names shrink to an initial, it scrolls with the player pinned and the season and move filters stack at full width), plus device-height boards with the side panel open as a sheet. Screens with a side panel (free agency's offer, re-signing's decision) keep it sticky beside the table on wide screens and turn it into a bottom sheet from md down, opened by clicking a row and closed with Close or the backdrop. While a sheet is open the page behind it doesn't scroll; only the sheet does.
  - **lg (1024):** page padding 32px; the season timeline drops under the team name at full width; the roster table shrinks to fit without scrolling.
  - **md (768):** page padding 24px; wide tables scroll inside their box with the name column pinned; transaction stamps and the free agents' "Offer sent" tag are hidden in pinned cells (the offer strength column already shows which players have an offer). Between sm and md the roster pins every column up to POT, so potential stays next to salary while scrolling.
  - **sm (480) and below:** page padding 16px; the tabs become one row that scrolls sideways; the timeline keeps only its track, with the current phase and its progress underneath; side-by-side blocks stack; the pinned name column narrows to about 116px and names wrap to two lines.

## 10. v1 milestones

One round each: implement, test, commit.

1. League generation + IndexedDB persistence + roster screen. Sets up Vitest for engine unit tests (the repo has no tests yet).
2. Schedule, weighted results, standings, playoffs, champion.
3. Season rollover: progression, aging, retirement, expiring contracts.
4. Draft.
5. Re-signing and free agency.
6. Trades.
7. Polish and WIP PR to main.

## 11. Open questions

- IndexedDB library: `idb` (small wrapper) or Dexie (more features). Decide in milestone 1.
- Ratings set: confirm the six ratings before v2 depends on them.
- Trades in v1: how AI teams answer before the v2 valuation engine exists, and how many future drafts can be traded (the mockup shows the next two).
