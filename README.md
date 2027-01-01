<p align="center">
  <img src="docs/images/cover.jpg" alt="Take It From the End. A paper toy theatre with a red curtain. A villain in a top hat, a sea captain, a boy in a blue suit, a small woman with a script, a pantomime horse and a leading lady stand in a row, and the spotlight is on the boy" width="800">
</p>

<h1 align="center">Take It From the End</h1>

<p align="center">Somebody has sent the theatre the last ten minutes of a musical and nothing else.<br>You’re on the spotlight.</p>

<p align="center"><a href="https://baby-grand-amusements.github.io/take-it-from-the-end/"><b>Play it in your browser</b></a></p>

Every name in the script is blank. Whoever is in your light when the cymbals crash gets the part, and has to sing it. Then the author writes the beginning, to explain your ending.

The company would each like one particular part. They won’t say so, but they do leave notes under your door. Give everybody theirs in one performance and the show opens.

A rehearsal takes about two minutes. Turn the sound on if you can. There are captions if you can’t.

| | |
| --- | --- |
| ![The stage in near darkness, with the spotlight on a sea captain. The caption reads: And the murderer is the Captain](docs/images/choose.jpg) | ![A grand piano has landed on the front half of a pantomime horse, who has a halo and is still singing](docs/images/piano.jpg) |
| **Point the light at somebody.** The line fills up as you run out of drum roll. | **Six parts are going.** Not all of them are nice. |
| ![A programme for a musical called Get Down, or The Long-Faced Child, beside three handwritten notes from the cast](docs/images/programme.jpg) | ![The moon hangs over the town with a sign round its neck that says Guilty, while the company sings](docs/images/moon.jpg) |
| **Read what you’ve done.** Then read the notes. | **It doesn’t have to be a person.** |

There are 73 verses and 2,985,984 possible casts. The curtain call has somebody in it from 32 other games made in Christmas week 2026.

## Play

**[Play online](https://baby-grand-amusements.github.io/take-it-from-the-end/)**, nothing to install. It’s about a 6 MB download, and works on a computer or a phone. It remembers your notes between visits.

| | |
| --- | --- |
| Move the light | Mouse, finger or arrow keys |
| Stop the rehearsal | Esc, or **Stop** at the top right |

To run it yourself, you need [Node.js](https://nodejs.org) 20.11 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173. To get the whole game as one HTML file you can double-click, run `npm run build` and open `dist/index.html`. `npm run check` does what the deployment does: it checks that no line of verse limps, builds the game and runs the tests.

## How it is made

| | |
|---|---|
| `src/libretto.js` | The words. All of it is anapestic tetrameter, and `npm run lint:verse` complains about lines that limp |
| `src/verse.json` | The words again as phonemes on a twelve-slot grid, made by `tools/verse.mjs` |
| `src/score.js` | The tunes, chords and orchestration. More of the band turns up as more of the cast is pleased |
| `src/voice.js` | The singers: a glottal wave through five formant filters, worked out as they go. The mouths on stage follow the same data |
| `src/band.js` | The pit: recorded orchestral notes, a generated room, recorded applause |
| `src/paper.js`, `src/set.js`, `src/cameos.js` | Everything you can see, drawn in code |
| `src/stage.js` | The theatre in 3D, with a real spotlight and shadows |
| `src/layers.js` | Who stands in front of whom, so nobody’s paper cuts through anybody else’s |
| `src/show.js` | The performance: timing, choreography, who’s in the light |
| `src/story.js` | What everybody wants, what the author makes of it, and the notes |
| `src/finale.js` | The curtain call |

`tools/play.mjs` and `tools/bows.mjs` photograph a performance against a pretend clock. `tools/walk.mjs` walks through the built page in a browser. `tools/mix.mjs` renders the music to a WAV. `tools/flicker.mjs` runs a whole performance and counts any cards that cut through each other.

## Credits

- The orchestra is [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios, recorded by real players and given away (CC0).
- The applause is made from CC0 recordings on [Freesound](https://freesound.org) by issalcake, snakebarney, Clagnut, toiletrolltube, AlaskaRobotics and therabidfrog. `tools/applause.py` says which, and puts them together.
- [three.js](https://threejs.org) does the 3D ([MIT](licenses/three-mit.txt)).
- The singers learned their pronunciation from the [CMU Pronouncing Dictionary](http://www.speech.cs.cmu.edu/cgi-bin/cmudict), through [a package](https://github.com/words/cmu-pronouncing-dictionary) with [its own license](licenses/cmu-pronouncing-dictionary.txt).
- Gravitas One, Libre Caslon Text, Courier Prime, La Belle Aurore, Reenie Beanie and Cutive Mono are used under the SIL Open Font License. Satisfy, Homemade Apple and Rock Salt are used under Apache 2.0. The texts are in [`licenses/`](licenses).
- The tunes, pictures and voices are all made in code.
- From the same place: [Boxing Day Game Jam](https://github.com/dills122/boxing-day-game-jam), [Lunch Break Jam](https://github.com/dills122/lunch-break-jam), [May I Be Excused?](https://github.com/dills122/may-i-be-excused), [Sketchy](https://github.com/dills122/sketchy), [Emotional Baggage](https://github.com/dills122/emotional-baggage) and the rest of the curtain call.

## License

The code is [MIT](LICENSE). The art, the writing, the music and the characters are not: see the [art license](ART_LICENSE.md). The orchestra, the engine and the fonts keep their own licenses, listed above.
