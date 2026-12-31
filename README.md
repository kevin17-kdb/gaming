# Tandem

A browser arcade for private parties of two to four. Five original games share one Node server. All artwork is bundled locally. Gameplay uses 2D Canvas, SVG and HTML.

![Beyond the Veil](public/0.webp)

## Start

Use Node.js 22.13 or newer. Node 24 is recommended. There are no third-party runtime dependencies.

```sh
git clone https://github.com/kevin17-kdb/gaming.git
cd gaming
npm test
npm start
```

Open http://localhost:3000 and choose a game. Set your name and create a room. Invite a second person before starting. For a local test, open the link in a different browser profile or private window. Tabs in one profile share a player identity. On a trusted LAN, open the host computer's LAN address on both devices instead of localhost. For internet access run one Node process behind HTTPS with a persistent writable disk. Static hosting alone cannot run the game server.

## Games

| Game | Campaign | How to play |
| --- | --- | --- |
| Beyond the Veil | 12 chapters, 96 maze crossings | Move with WASD, arrows or touch. Your hood has a white arrow. Collect your matching crystal, occupy both gold plates together when present, then gather at the portal. |
| Room 309 | 8 linked cases | Read the symbol key for the next player. Ask the previous player for your digits. Share evidence through chat and vote unanimously. |
| Brush Rush | 12 drawings | Draw the secret scene without writing. Release the stroke to share. Partners guess the key words in any order. Every three misses reveal more letters. |
| Orbital Drift | 40 grids | Each colour owns different circuits. Tap your tiles to rotate them until the top left powers the whole board. |
| Silent Pact | 32 heists | Combine private 3×3 alarm counts. Mark risks, then take turns advancing the shared piece. Three alarms reset the floor. |

Each game takes a world number from 1 to 256. This varies layouts, clues or prompt order within the same campaigns. The story beats are fixed. The games are prototypes with illustrated scenes and puzzle boards.

## Persistence and limitations

- The host starts the game and advances rounds. Joining closes when play starts. All original players should return using My library in their original browsers. There is no host migration or seat replacement.
- Keep room links private. The browser stores a player token locally. Clearing site data loses access. SQLite stores room state, tokens, chat and drawing strokes. Rooms expire after 30 days without a saved action.
- PORT defaults to 3000. DB defaults to rooms.sqlite. Use an absolute DB path on a persistent volume. Keep the database outside public/.
- The single-process server polls for revisions and saves on each action. This is intended for small trusted groups. Before a large public launch, add account recovery, moderation, per-client quotas and load testing.

## Verification

Run npm test for automated campaign playthroughs at each party size, reachability checks on maze and heist worlds, and HTTP room, privacy and restart checks. The tests exercise game rules and the API. They do not test browser rendering.
