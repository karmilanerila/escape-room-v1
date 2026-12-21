# The Tidekeeper's Lantern Room

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/karmilanerila/escape-room-v1/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/karmilanerila/escape-room-v1/reward.svg)

An escape room in a single frame: a tidekeeper's lantern room at night, locked
three ways, with the tide pressing on the porthole glass.

**The chain** — each lock answers the room before it:
1. **Drawer keypad** — the tide painting hides three numbers in its foam
   (7 · 2 · 9), and the stopped clock agrees: 7:29.
2. **Sea-chest letter dials** — the brass crank from the drawer winds the
   lantern winch; the flared flame reveals phosphor writing on the wall:
   *“Call her by name — M _ _ N.”*
3. **Iron door padlock** — the chest was keeping the iron key. Turn the
   wheel, and dawn pours in.

Plus: a six-slot inventory (tide coin, matches, crank, pearl, key), a hint
lamp that lights only once you have stalled, a portrait whose eyes follow
your cursor, a sleeping cat, synthesized WebAudio sound, and a score from
time, moves, hints, and whether you kept the tide pearl.

**Play:** serve `game/` with any static server (`node serve.ts`) and open it
in a desktop browser. Mouse to explore and use; keys 1–5 select items,
H hint, R restart, Esc steps back from a zoom.

**Structure:** `game/src/state.js` (the three-lock chain), `room-art.js`
(the one room, painted), `hud.js` (objective, inventory, lock zooms, ending),
`audio.js` (synthesized sound), `main.js` (input and the chain).
`main.ts` hands the game in with the kit's `vendor/makefun-game.ts`.

MIT licensed. Original idea, art, names and sounds.
