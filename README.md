# Tandem

A browser arcade for private parties of two to four. The server hosts 228 room games. Three additional 3D games run locally. All artwork is bundled locally. Worlds open in third-person WebGL. The card room uses a responsive tabletop. Classic mode keeps the Canvas, SVG and HTML controls available.

![Discover screen and local games](previews/discover.webp)

## Live 3D graphics

These captures show the WebGL game view in Ultra at 1070 × 676, including the controls. The browser draws each scene in real time.

| Harbour Run | Street Striker |
| --- | --- |
| ![Rider on the pier](previews/harbour-run.webp) | ![Street Striker with goalkeeper](previews/street-striker.webp) |
| **Beyond the Veil** | **Room 309** |
| ![Garden maze](previews/beyond-the-veil.webp) | ![Suite with investigators](previews/room-309.webp) |

The shared renderer uses depth-based contact shading, highlight compression and a small bloom filter. It uses a half-float colour target when supported. Animated waves, procedural clouds, instanced leaf clusters and mountain ridges add detail outdoors. Room 309 uses upholstered seating, fabric shading and warm practical lights.

Walking uses a two-link leg solve. Riders use a seated pose with separate handlebar and knee positions. The football player takes a short step into the shot and the keeper follows the same lateral position used for saves. The characters still use procedural animation.

## In motion

Choose a challenge on Discover or search by title. These three games use WebGL 2 and run on one device, with a solo score run or a two-player duel. Each player gets the same course before the difficulty increases. Three rounds decide the series. Scores and the first rider’s replay stay in memory for the match.

| Challenge | How to play |
| --- | --- |
| Harbour Run | Use W and S for throttle and reverse, A and D to steer, or push the stick forward and lean. Enter the gold gates in order. The white circle shows the following gate. In a duel the cyan marker follows the first rider’s recorded path. |
| Street Striker | Stand behind the ball. The dots show the direction of the shot. Press E or tap Kick to shoot past the moving keeper. Shots bounce off the walls. |
| Aftershock | Move with WASD or the stick. Use Space or Jump to clear expanding rings while collecting stars. Three hits end the turn. |

Select Pause or press Escape to stop the clock. Drag to look around, press V for a map and R for first person. Each objective earns 100 points. Completing a course adds the remaining seconds, rounded up. Aftershock awards five points per remaining heart.

![Room 309 with two investigators](previews/human2.webp)

## Finding a different game

Choose **By gameplay** to see one title from each of the 32 puzzle families alongside the five original games, 24 card tables and three story campaigns. **All games** includes every variant. Each setup screen shows the goal. During play, **? How to play** explains the current seat's next action. In 3D, use **Open board** or Q to interact directly. On supported boards, hover or focus to see the effect, or use **Preview only** on touchscreens and switch back to play to commit.

- The eight Switchcraft titles each have an optional pattern finish. Form the stated pattern and select Finish on your turn, or clear the lights as usual.
- In Piloting, Helm, Tether and Gravity, select **Rescue run** before moving when offered. Land on the gold beacons and dock within the fuel budget. Each command costs one unit. Stages without a reachable pickup on the generated route use standard docking.
- If the team runs out of moves, fuel or lives, the room host can retry the round. Brush Rush gives the team twelve guesses per drawing. A retry keeps the same drawing and artist.
- **Retry this round** repeats a failed rescue. **Restart stage** during play resets to standard rules and offers the challenge again.

## Start

Use Node.js 22.13 or newer. Node 24 is recommended. The server uses Node built-ins. Three.js r160 is bundled locally for the browser. See [the MIT license](THREE-LICENSE.txt).

```sh
git clone https://github.com/kevin17-kdb/gaming.git
cd gaming
npm test
npm start
```

Open http://localhost:3000 and choose a game. Choose **Share this screen** for immediate local play with 2–4 people. In games with simultaneous roles use the Pass button in the top bar. Turn-based games switch automatically. When a private turn opens, hand the device to the indicated player before revealing their view. Local seats share a trusted device and cannot join remotely. For separate screens, select **Online**, create a room and invite a second person before starting. For a local test, open the link in a different browser profile or private window. Tabs in one profile share a player identity. On a trusted LAN, open the host computer's LAN address on both devices instead of localhost. For internet access run one Node process behind HTTPS with a persistent writable disk. Static hosting alone cannot run the game server.

## Play with Nova

Select **Play with Nova** in a game’s setup menu or **Add Nova and start** while waiting alone in an online lobby. Nova fills the second seat in every title except Brush Rush, which requires another person to draw and interpret pictures. Bot matches are one human and one computer. They advance as the browser polls the server. Use **Party** to see Nova’s private clues.

Nova is a rules-based companion. Puzzle assistance uses stored solution paths and can need a stage restart when players depart from a solution. In the maze, collect your crystal and meet Nova on the free pressure plate before heading to the exit. In Room 309, review Nova’s findings in chat, then file your own evidence. In card games Nova uses a mixture of simple strategies and randomly selected legal actions.

## Two-player card room

Choose **Cards** to open the 24 tables. Every table supports private online rooms, pass-and-play handoffs and a computer opponent. Choose **Rules** at the table for its house rules. Play seven rounds for points only. The server shuffles each deal independently of the world number, checks choices and withholds other hands and stock order. The shared-screen option assumes both players trust the device.

| Family | Games |
| --- | --- |
| Draw and compare | Blackjack, Thirty One, War, Red Meridian, Five Card Draw, Hold’em Duel |
| Match and shed | Prism Relay, Crazy Eights, Sevens, Palace Duel, Old Maid |
| Sets and collection | Go Fish, Gin Sprint, Thirteen Rummy, Kempside, Six Card Golf |
| Tricks | German Whist, Hearts Duel, Spades Duel, Foxfire |
| Capture, memory and tactics | Scopa, Memory Match, Echo Vault, Orbit Thirteen |

Some are shorter two-player variants. Thirteen Rummy is single pack without jokers. Hold’em Duel uses checks, point challenges and a five-card showdown without betting. Prism Relay uses suit changes, extra turns and queen transfers. Echo Vault chooses the winning bid according to a relic’s suit and colour. Orbit Thirteen turns card values into clockwise or anticlockwise moves.

| Card room | Prism Relay |
| --- | --- |
| ![Tables](previews/gallery.webp) | ![Prism Relay](previews/relay2.webp) |

## Two-player campaigns

Each volume has 12 authored chapters with four playable missions per chapter. The lead alternates. The first player chooses the opening route and the second determines the final two missions. The chapter’s closing choice changes the next story passage. The balance of all 24 choices determines the ending. Progress resumes through My library while the room is retained.

- **The Last Broadcast** follows radio operators receiving flood warnings from a second city.
- **Borrowed Gravity** takes a rescue team into an orbital hotel trading time for shelter.
- **The Orchard of Echoes** follows siblings who inherit the seeds of a vanished village.

The stories combine branching text scenes with existing game systems. The 48 missions per volume reuse mechanics and scenery as difficulty changes. They have no fixed playtime or voice-acted cinematics.

| Chapter decision | Restore the relay |
| --- | --- |
| ![Choice](previews/story1.webp) | ![Mission](previews/story2.webp) |

## Camera and controls

Select **Auto**, **Ultra** or **Smooth** in the game toolbar to cycle graphics quality. Auto adjusts resolution in response to frame times and bypasses the film pass when its scale falls below 80%. Ultra enables the film pass, increases resolution and uses a 2048 × 2048 shadow map. Smooth caps the longer side at 1120 pixels and skips both the film pass and dynamic shadows. Camera drag and zoom use time-based smoothing.

Walk with WASD or arrows. Hold Shift to sprint or left Ctrl to crouch. Press Space to jump. Drag to orbit and scroll to zoom. Touch devices have a joystick and action buttons.

Walk to a marker and press E or tap its prompt. V toggles the overhead view where you can select puzzle tiles directly. Q opens rules, drawing tools or your detective notebook. Escape returns to the world. F mounts or dismounts the cyan bike in outdoor puzzle arenas. Steer with A and D, accelerate with W and reverse with S.

Press **R** or **POV** to switch between first-person and follow cameras. Press **P** or **Ping**, then select a point on the ground or overhead map. A temporary player-coloured marker points out the location to the party. The signal carries coordinates only.

In **Room 309**, approach a gold marker and use E to inspect it. Sweep the UV lamp with the mouse or a finger. Press and hold when the ridges light up. Find all three prints, then compare your private notes. In **Brush Rush**, approach the easel and use E as the artist. Draw directly on its surface, release to share a stroke and use Undo to remove it. The guessing player can submit through Studio.

| Orbital Drift | Carousel Curse |
| --- | --- |
| ![Station](previews/orbits.webp) | ![Fairground](previews/fair.webp) |
| **Beyond the Veil** | **Brush Rush** |
| ![Garden](previews/garden.webp) | ![Atelier](previews/art.webp) |
| **Deep Pressure** | **Timekeeper** |
| ![Sailing](previews/port.webp) | ![Clockwork](previews/chronos.webp) |

The original 201 entries share a stylized 3D prototype with 11 environment families. Themes determine the scenery, lighting, costume and moving landmarks. Beyond the Veil uses actual maze cells for movement, pickups and plates. Room 309 has three searchable locations in a shared suite. Brush Rush displays the shared drawing on a 3D easel. Other titles use board pieces and action pads with their original turn rules. Use the instrument panel for detailed clues, votes, drawing, hints and restarts. Classic mode is also available when WebGL cannot start.

Online players exchange short-lived avatar positions. The server validates puzzle actions separately. Only game progress is saved across restarts. Free movement and bike positions are cosmetic outside the maze, and bike ownership is local to each client.

## Original five games

| Game | Campaign | How to play |
| --- | --- | --- |
| Beyond the Veil | 12 chapters, 96 maze crossings | Tap a destination on the path, or move with WASD, arrows or touch. Follow your player colour on the minimap. Collect your matching crystal, occupy both gold plates together when present, then gather at the portal. |
| Room 309 | 32 linked cases | Inspect the three scene markers. Open your notebook and compare clues with the other detectives. Share evidence through chat and vote unanimously. |
| Brush Rush | 12 drawings | Draw the secret scene without writing. Release the stroke to share. Partners guess the key words in any order. Every three misses reveal more letters. |
| Orbital Drift | 40 grids | Each colour owns different circuits. Tap your tiles to rotate them until the top left powers the whole board. |
| Silent Pact | 32 heists | Combine private 3×3 alarm counts. Mark risks, then take turns advancing the shared piece. Three alarms reset the floor. |

The original games take a world number from 1 to 256. This varies layouts, clues or prompt order within the same campaigns. The story beats are fixed. The games share environments and puzzle systems.

## Persistence and limitations

- The host starts the game and advances rounds. Joining closes when play starts. All original players should return using My library in their original browsers. There is no host migration or seat replacement.
- Keep room links private. The browser stores a player token locally. Clearing site data loses access. SQLite stores room state, tokens, chat and drawing strokes. Rooms expire after 30 days without a saved action.
- PORT defaults to 3000. DB defaults to rooms.sqlite. Use an absolute DB path on a persistent volume. Keep the database outside public/.
- The single-process server polls for revisions and saves on each action. This is intended for small trusted groups. Before a large public launch, add account recovery, moderation, per-client quotas and load testing.

## Verification

Run npm test for automated campaign playthroughs at each party size, reachability checks on maze and heist worlds, and HTTP room, privacy and restart checks. The tests exercise game rules and the API. They do not test browser rendering.

## First expansion catalog

The first 96 additions use twelve related families of turn-based rules. Each has its own entry in public/catalog.js, with artwork in the six locally hosted sprite sheets. The eight titles per family share board controls. They are compact games, with 24 stages per cooperative title and 12 matches per competitive title. A stage is a new setup or round of the same game. The world number is a repeatable seed and does not guarantee a unique puzzle.

| Family | What changes between titles |
| --- | --- |
| Switchcraft | The pattern of lights affected by one action |
| Mechanisms | Permutations such as sliding, cycling columns, prefix reversal or moving a wagon to the back |
| Expedition | Movement rules from alternating axes to sliding until blocked |
| Piloting | How the second craft responds to the helm |
| Detective | Paired evidence such as inconsistent records, alibis and compass readings |
| Memory | The transformation applied to privately split sequences |
| Alchemy | Available operations on a two-digit register |
| Trading | Scoring items by weight, range, product or order |
| Gardens | Legal placements and patterns to avoid |
| Networks | Area covered by each installation |
| Words | Letter extraction and reconstruction from private files |
| Arena | Competitive scoring by formations, territory or draft value |

Players alternate moves. For games with two private files, seats 1 and 3 get A, while 2 and 4 get B. Use chat to combine evidence. The current player can restart a cooperative stage. Where available, Show move follows a generated solution from the original position. It may ask you to restart if you used another route.

The automated suite includes all expansion stages at party sizes 2, 3 and 4, each with a sample seed. It uses internal solutions to test legal transitions and deterministic moves to complete Arena matches. API tests sample every family. A minimal document test checks HTML templates and controls without rendering a browser. These checks do not assess enjoyment, balance or visual layout.

## Second expansion · New filter

The New filter lists 100 additional cooperative titles in 20 families of five, each with 18 stages. See [the illustrated game directory](GAMES.md) for the rules. These are turn-based board games, puzzles and tactical challenges. All use the original private rooms and autosave system. Physical puzzles use reachable targets generated by simulating legal moves. In Last stand, the team plays against an automatic opponent. Duel uses a shared hand against a visible rival lineup.

The browser loads the catalog from public/worlds.js and renders controls through public/journeys.js. The server owns the state transitions in world-engine.js. Private files and concealed cards are filtered before delivery. The five atlas images contain game covers and case scenes.

## Room 309 · The ledger investigations

Select a starting investigation when creating a room. A host returning to an old completed eight-case room can choose Open case nine.

| Cases | Investigation |
| --- | --- |
| 01–08 | The missing violinist |
| 09–14 | The Salt Letter aboard a supposedly lost liner |
| 15–20 | Icebound at a polar research station |
| 21–26 | A Museum of Rain and the stolen originals |
| 27–32 | Platform Minus One and the ledger conspiracy |

For cases 9–32, search the scene, compare private records and combine the seal with the ink. Each investigator selects an exhibit, then everyone votes on the suspect. The two files identify one suspect and one exhibit for every numbered world. In a four-player room, seats 1 and 3 share one file and seats 2 and 4 share the other.

The server needs a persistent SQLite database to resume previous saves. Restart the Node process after updating files. The server preloads browser assets at startup.

## Classic mode screenshots

These captures show live play in a desktop WebKit window. The game scenes use illustrated backdrops, interactive sprites, Canvas and DOM controls. Related titles share environments and board mechanics.

| Search the suite | Identify the suspect |
| --- | --- |
| ![Room 309 search](previews/suite.webp) | ![Room 309 suspects](previews/lineup.webp) |
| **Beyond the Veil** | **Balloon Ballet** |
| ![Maze](previews/maze.webp) | ![Twin pilots](previews/balloons.webp) |
| **Loop City** | **Orbital Drift** |
| ![Clocks](previews/clock.webp) | ![Grid](previews/grid.webp) |

Open Party for chat, or press C. The screen-sharing mode is for trusted players. Private turns have a handoff screen, and the browser holds the room credential for the whole group. Separate devices should use Online mode for individual access.

## Character mesh credit

The head and neck geometry in public/portrait.js is an indexed, quantized extract of [MakeHuman HM08 base.obj](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj). Its source header identifies the asset as CC0 and is retained in the module. Clothing, hair and gait are generated in public/actor.js. These are stylized articulated characters with procedural movement. The scene renderer does not use motion capture or scanned environments.
