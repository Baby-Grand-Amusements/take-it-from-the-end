# Take It From the End

An author has sent Pier’s End Theatre the last ten minutes of a musical and nothing else. Every name is blank. You run the spotlight, and whoever is in it when the cymbals crash gets the part.

Then the author writes the beginning, to explain your ending.

- Six parts, twelve possible people for each (counting the moon, the cat, the conductor, the lady in Box Five and nobody at all). That’s 73 verses and 2,985,984 casts.
- The company would each like one particular part. They won’t say so, but they do leave notes under your door. Give everybody theirs in one performance and the show opens.
- The curtain call has somebody in it from every game made in Christmas week 2026.

Point with a mouse, a finger or the arrow keys. Escape stops the rehearsal.

## Running it

```bash
npm install
npm run build   # dist/index.html, one file, works offline
npm run dev     # http://localhost:5173
npm test
```

## How it works

| | |
|---|---|
| `src/libretto.js` | The words. All of it is anapestic tetrameter, and `npm run lint:verse` complains about lines that limp |
| `src/verse.json` | The words again as phonemes on a twelve-slot grid, made by `tools/verse.mjs` |
| `src/score.js` | The tunes, chords and orchestration. More of the band turns up as more of the cast is pleased |
| `src/voice.js` | The singers: a glottal wave through five formant filters, worked out as they go. The mouths on stage follow the same data |
| `src/band.js` | The pit: recorded orchestral notes, a generated room, applause |
| `src/paper.js`, `src/set.js`, `src/cameos.js` | Everything you can see, drawn in code |
| `src/stage.js` | The theatre in 3D, with a real spotlight and shadows |
| `src/show.js` | The performance: timing, choreography, who’s in the light |
| `src/story.js` | What everybody wants, what the author makes of it, and the notes |
| `src/finale.js` | The curtain call |

`tools/play.mjs` and `tools/bows.mjs` photograph a performance against a pretend clock. `tools/walk.mjs` walks through the built page in a browser. `tools/mix.mjs` renders the music to a WAV.

## Credits

Orchestra: [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios (CC0). Pronunciations: the CMU Pronouncing Dictionary. 3D: three.js (MIT). Letterforms: Gravitas One, Libre Caslon Text, Courier Prime, La Belle Aurore, Reenie Beanie and Cutive Mono (OFL); Satisfy, Homemade Apple and Rock Salt (Apache 2.0).
