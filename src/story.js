// What the company wants, and what the author makes of it.
export const WANTS = { murderer: 'wilf', heir: 'len', lover: 'captain', beloved: 'crake', doomed: 'flo', last: 'tibbs' };
export const ORDER = Object.keys(WANTS);
/** who went home pleased. The Captain only counts if it was Mr. Crake he was saying it to. */
export const happy = (picks) => ORDER.filter((k, i) => picks[i] === WANTS[k] && (k !== 'lover' || picks[3] === 'crake')).map((k) => WANTS[k]);

const TITLE = { crake: 'The Cloak and the Soup', flo: 'Death in F Sharp', wilf: 'The Wicked Boy of Bellwether', captain: 'What Did I Come In For?', bernard: 'A Horse Walks Into a Dining Room', len: 'The Hind Legs of Vengeance', tibbs: 'The Quiet Woman', moon: 'It Came In at the Window', cat: 'Get Down', ghost: 'The Guest Who Left by the Floor', maestro: 'Do Not Clap Yet', nobody: 'Soup: A Tragedy' };
const SUB = { crake: 'The Earl in Black', flo: 'The Loudest Foundling', wilf: 'An Orphan’s Hair', captain: 'The Hamper', bernard: 'The Long-Faced Child', len: 'The Heir at the Rear', tibbs: 'Ink', moon: 'The Big Fellow', cat: 'The Cat Is Asleep on the Will', ghost: 'The Late Lady Bellwether', maestro: 'The House in Six-Eight', nobody: 'Luggage' };
const M = {
  crake: 'Mr. Crake arrives in a black cloak, laughs for four minutes and asks where the soup is kept.', flo: 'Dame Florence sings. Lord Bellwether coughs. Dame Florence asks the cook for five minutes alone.', wilf: 'Young Wilf, whom everybody trusts, is seen stirring. Nobody thinks anything of it.',
  captain: 'The Captain comes in with a bottle marked POISON, forgets why, and leaves it by the soup.', bernard: 'A horse is shown into the dining room. The front of it looks extremely pleased.', len: 'A horse backs slowly into the dining room and stays there longer than anyone would like.',
  tibbs: 'A quiet woman with a book tells Lord Bellwether his next line, which is “Argh.”', moon: 'The moon is seen at the window. Then at the other window. Then in the pantry.', cat: 'A cat sits beside the soup. A cat is told to get down. This happens nine times.',
  ghost: 'A guest walks in through the wall, compliments the soup, and leaves by the floor.', maestro: 'Lord Bellwether claps between movements. The orchestra stops. Somebody in the pit puts down his stick.', nobody: 'Lord Bellwether eats some soup, stands up, says “lovely”, and falls over. Nobody did it. This takes an hour.',
};
const H = {
  crake: 'A lawyer searches the village for a lost heir, and keeps crossing the road to avoid Mr. Crake.', flo: 'A baby is left on a doorstep, holding a top C for eleven minutes.', wilf: 'An orphan boy with beautiful hair wonders aloud, often, who his parents were.',
  captain: 'A baby is swept out to sea in a hamper and comes back with a beard.', bernard: 'An old nurse remembers that the missing child had a long face.', len: 'An old nurse remembers the missing child, and that he was always put at the back.',
  tibbs: 'An old nurse tries to say who the heir is, and has to be told her line by Miss Tibbs.', moon: 'The will is read. It leaves everything to “the big fellow who looks in at night”.', cat: 'The will is read. The cat is asleep on it. Nobody likes to move her.',
  ghost: 'The will turns out to be from 1790, and so does the heir.', maestro: 'The will is read. It’s in six-eight time, and it goes on for some while.', nobody: 'The family searches eleven countries for the heir. It’s a very long act, with a lot of luggage.',
};
const LV = {
  crake: 'Mr. Crake writes a love letter, twirls his mustache over it, and burns it.', flo: 'Dame Florence is in love, and tells the whole of the second act about it.', wilf: 'Wilf falls in love at first sight, for the forty-first time this season.',
  captain: 'The Captain starts to say something, and then asks if anyone would like tea. He does this in every scene.', bernard: 'The horse sighs at one end.', len: 'The horse sighs at the other end, which is taken the wrong way.',
  tibbs: 'Miss Tibbs buys one rose, presses it in the prompt book at page ninety-four, and says nothing.', moon: 'The moon hangs about outside one particular window.', cat: 'The cat brings somebody a mouse, then a better mouse.',
  ghost: 'There’s a cold spot on the stairs that moves over to let one person by.', maestro: 'The conductor keeps turning round during the quiet parts to look at somebody.', nobody: 'Nobody falls in love. There’s a dance about it.',
};
const BE = {
  crake: 'Every night, somebody leaves a lamp lit on the harbor wall so Mr. Crake won’t trip on his cloak.', flo: 'Nine men and a bishop serenade Dame Florence, who corrects their breathing.', wilf: 'Wilf receives so many valentines that the postman’s back goes.',
  captain: 'Somebody has been knitting the Captain a cushion.', bernard: 'Somebody brings the front of the horse an apple.', len: 'Somebody brings the back of the horse an apple, and has to think about it.',
  tibbs: 'Somebody keeps forgetting their words on purpose, so that Miss Tibbs will say them.', moon: 'A rowing boat is seen heading straight up.', cat: 'Somebody waits for the cat to come to them. That’s the whole of scene four.',
  ghost: 'Somebody starts setting two places for supper in Box Five.', maestro: 'A love letter is passed down through the violas, who read it.', nobody: 'Somebody carves a heart on a tree, with only one name in it.',
};
const D = {
  crake: 'A grand piano is winched over the harbor for no reason. Mr. Crake walks underneath it, laughing.', flo: 'Dame Florence asks for a grand piano to be hung over her mark, and rehearses looking up.', wilf: 'Wilf says he has his whole life ahead of him, and a man goes up a ladder with a piano.',
  captain: 'The Captain says he’d give anything for a lie-down. Two men are seen tying a knot.', bernard: 'The horse stops under a piano to read a sign. Only the front of it can read.', len: 'The horse is asked to back up a little. A little more. There.',
  tibbs: 'Miss Tibbs points out that page ninety-eight has a piano in it. Nobody listens.', moon: 'Two men try to get a piano past the moon.', cat: 'The cat uses up a life on a fishing boat, and is careful to count the rest.',
  ghost: 'A piano falls straight through a guest in the east wing. She apologizes to it.', maestro: 'The conductor asks the management for a piano. The management says to look up.', nobody: 'A piano is hung over the stage in the first scene. Everyone knows about it, and walks round.',
};
const N = {
  crake: 'At the harvest supper, Mr. Crake hums, and four miles away a cow sits down.', flo: 'Dame Florence doesn’t sing at all in Act Two. The village boards up its windows.', wilf: 'Wilf’s voice breaks in the second act. It’s mended in time.',
  captain: 'The Captain learns one note. He writes it on his cuff. He changes his shirt.', bernard: 'The horse is told that horses don’t sing. It doesn’t reply, meaningfully.', len: 'A beautiful voice is heard from somewhere. Everyone looks at the horse’s face, which is puzzled.',
  tibbs: 'All through both acts, if you listen, somebody in the dark is singing along. She doesn’t miss a word.', moon: 'It gets dark a little later every night, as though something were being practiced.', cat: 'There’s a noise on the roof at three in the morning. They ask it to stop. They’ll be sorry.',
  ghost: 'The east wing is silent on Thursdays. It’s saving itself.', maestro: 'The conductor mentions that he used to sing, as a boy. Nobody asks.', nobody: 'The sea is mentioned a good deal.',
};
const HORSE = ['bernard', 'len'];
function postscript([m, h, l, b, d, n]) {
  const all = [m, h, l, b, d, n];
  if (new Set(all).size === 1) return 'I notice it’s all one person. I’ve sent the others home.';
  if (all.every((x, i) => x === Object.values(WANTS)[i])) return 'I’ve read this through twice, and I can’t find anything wrong with it. I had to go and stand by the window.';
  if (l === 'captain' && b === 'crake') return 'I didn’t expect the harbor wall. I had to stop and blow my nose.';
  if (m === d) return 'The murderer is squashed by a piano, which saves a trial.';
  if (m === h) return 'The murderer inherits. I’ve been told this is how it usually works.';
  if (l === b && l !== 'nobody') return 'I’ve given them a mirror duet.';
  if (HORSE.includes(l) && HORSE.includes(b)) return 'The horse has fallen in love with itself, which I’m told is healthy.';
  if (d === n && d !== 'nobody') return 'The last note is sung by a dead person. Please see that they lie still.';
  if (all.filter((x) => x === 'cat').length > 2) return 'Is there a cat?';
  if (all.filter((x) => x === 'nobody').length > 2) return 'I’m having trouble with the crowd scenes. There isn’t one.';
  if (m === b) return 'The beloved did it. There goes the honeymoon.';
  if (h === d) return 'The heir lasts nine minutes, beating my uncle.';
  return ['I can’t think where I get my ideas.', 'I’ve put in a duck. You’ll see why.', 'It’s four hours, but it goes by like three and a half.', 'My wife says it isn’t for children. She hasn’t said who it is for.'][(m.length * 3 + h.length + d.length * 2) % 4];
}
export const write = (p) => ({ title: TITLE[p[0]], sub: SUB[p[1]], one: ['Lord Bellwether is found dead in his soup.', M[p[0]], H[p[1]]], two: [LV[p[2]], BE[p[3]], D[p[4]], N[p[5]]], ps: postscript(p) });

// ---- notes under the door: [what they want, twice; then what they think of what they got] ----
const NOTE = {
  crake: { ask: ['Thirty-one years, forty-four murderers. I’m not complaining. I only mention it.', 'Do you know nobody has ever been glad to see me come on? I’d like to know what that’s like. Once would do.'], murderer: 'Murderer again. My mother has stopped coming.', heir: 'An earl! That was kind. But I’ve noticed nobody looked pleased for me.', lover: 'I can do yearning, as it happens. What I’ve never had is somebody do it back.', beloved: 'Somebody loved me, in front of people. I went home the long way so it would last.', doomed: 'Squashed. They cheered. They always cheer.', last: 'A very good note, and thank you. The front row moved back a row.', sign: 'A. Crake' },
  flo: { ask: ['They never let me die. They say it would take too long.', 'There’s a piano up there doing nothing, dear. I walk under it every night and look up.'], murderer: 'A poisoner? Me? Darling, everyone would know I’d do it in person.', heir: 'Nobility is nice, but one just stands there.', lover: 'I was in love by the second bar and bored by the fourth.', beloved: 'Adored. Yes. We knew that.', doomed: 'NOW that was a death. Eleven bars! I’ve not died since 1911. I was carried to my dressing room, and I could perfectly well have walked.', last: 'I’ve had every last note since the old Queen. It’s only a note, dear. Give it to somebody who’d keep it.', sign: 'Florence' },
  wilf: { ask: ['Do I look wicked to you? Be honest. What about from the side?', 'My mum’s coming up from Grimsby. She’s only ever seen me be nice.'], murderer: 'MUM CAME. She hissed me. She stood on her seat and HISSED me. Best night of my life.', heir: 'An orphan who turns out to be a lord. That’s nine of those since Easter.', lover: 'Loved again. I’ve got a rash from the roses.', beloved: 'Do you know what they call me at home? “The Drip.”', doomed: 'Dying was all right, but they only cried. I’d like them to gasp.', last: 'It cracked. You heard it crack. We needn’t talk about it.', sign: 'Wilf P.' },
  captain: { ask: ['I forget all my lines, as you know. There’s one I don’t forget, but nobody’s written it down.', 'There’s a thing I’ve been meaning to tell somebody in this company for twenty-two years. I could only manage it if it were in the script.'], murderer: 'Did I do a murder? I thought I’d left the gas on.', heir: 'All those stairs.', lover: 'I didn’t forget one word of it. You’ll have noticed.', wrong: 'I got it out at last. Every word. Only you’d the light on the wrong person, after. He was over there, in the cloak.', beloved: 'Very flattering. I’m afraid I’d my heart set on it being the other way about.', doomed: 'Nicest lie-down I’ve had in years, but I’d meant to say something first.', last: 'Which note was it, in the end?', sign: 'Bunting' },
  len: { ask: ['Dear lights, there are two of us in here. People forget.', 'Got a birthmark on my left hand shaped like a boot. Nobody’s ever seen it. Nobody ever would. If you’re looking for me, I’m the end with the tail.'], murderer: 'They booed me. Well, they booed near me.', heir: 'A LORD. Me. Bernard has to call me “my lord” now, and he has to say it facing away.', lover: 'I do love somebody. I’m married to her. She says she’s never sure which night I’m on.', beloved: 'Somebody loved me! I think. It was dark. It might have been Bernard.', doomed: 'Was that a piano?? Nobody tells me ANYTHING.', last: 'I sang! My wife says she heard a lovely noise and thought it was the pipes.', sign: 'Len (rear)' },
  bernard: { murderer: 'At last, a part with some teeth in it.', heir: 'My lord the horse. I’ve had cards printed.', lover: 'I gave them passion from the neck up.', beloved: 'I’m told my half was adored.', doomed: 'I died and HE WENT ON STANDING.', last: 'It was a neigh, but it was a trained neigh.', sign: 'B. Fitch (front)' },
  tibbs: { murderer: 'I think there’s been a mistake, but I did it as well as I could.', heir: 'I’ve put the house back.', lover: 'Please could you not do that again. It was very nice.', beloved: 'I looked behind me to see who you meant.', doomed: 'I wasn’t hurt. I’ve put the piano under “props, large”.', last: '(No note. The prompt book is on your stool, open at the last page. Somebody has underlined one word: “Sings.”)', sign: 'E. Tibbs (prompt)' },
};
const ODD = {
  ghost: ['It’s been forty years since anyone looked up here.', 'I passed away in the interval. Would you mind awfully finishing it?'], cat: ['(A paw print, and a shrimp.)', '(Another shrimp.)'], maestro: ['Kindly point that thing at someone with a line.', 'I turned round to see who was lit. It was me. We lost two bars.'], moon: ['The moon’s rope won’t take any more acting.', 'I’ve asked it to stop looking at people.'], nobody: ['Darling. There was NOBODY there. One does need somebody.', 'I’ve had a letter from the empty part of the stage. It’s blank.'],
};
const ODDSIGN = { ghost: 'Box Five', cat: '', maestro: 'The pit', moon: 'H. Stubbs, carpenter', nobody: 'V. Pargeter' }, HAND = { ghost: 'crake', cat: 'tibbs', maestro: 'captain', moon: 'wilf', nobody: 'boss' };
const HINT = [['Who is it that sings along from the prompt corner? She was in tune. I was not.', 'crake', 'A. Crake'], ['Somebody in this building has a voice, and it isn’t anybody I’m paying to sing. Try the dark.', 'boss', 'V. Pargeter']];

/** up to three notes. `st` remembers what's been said already. */
export function notes(picks, st) {
  const out = [], glad = happy(picks), seen = (st.said ??= {}), add = (pri, who, text, hand = who, sign = NOTE[who]?.sign ?? '', good = false) => out.push({ pri: pri - 6 * (seen[text] ?? 0), who, text, hand, sign, good });
  ORDER.forEach((k, i) => {
    const w = picks[i]; if (ODD[w]) { const t = ODD[w][(seen[ODD[w][0]] ?? 0) % 2]; add(58, w, t, HAND[w], ODDSIGN[w]); return; }
    if (k === 'lover' && w === 'captain' && picks[3] !== 'crake') return add(96, w, NOTE.captain.wrong, w);
    if (k === 'beloved' && w === 'crake' && picks[2] === 'captain') return add(100, w, 'I have read the script four times to be sure. He means me.', w, 'Ambrose', true);
    const good = WANTS[k] === w; add(good ? 90 - (st.pleased?.[w] ?? 0) * 40 : w === 'bernard' ? 57 : 66, w, NOTE[w][k], w, w === 'tibbs' && good ? '' : NOTE[w].sign, good);
  });
  // the ones still waiting, whoever's been waiting longest first
  ['crake', 'len', 'wilf', 'flo', 'captain'].forEach((w, i) => { if (glad.includes(w)) return; const t = NOTE[w].ask, n = seen[t[0]] ?? 0; add(72 - i * .5 + (n ? 5 - (seen[t[1]] ?? 0) * 6 : 0), w, t[n ? 1 : 0]); });
  if (glad.length >= 4 && !glad.includes('tibbs')) { const [t, h, s] = HINT[Math.min(1, seen[HINT[0][0]] ?? 0)]; out.push({ pri: 99, who: 'hint', text: t, hand: h, sign: s }); }
  out.sort((a, b) => b.pri - a.pri); const got = [], by = new Set(); for (const n of out) { if (by.has(n.who)) continue; by.add(n.who); got.push(n); if (got.length === 3) break; }
  got.forEach((n) => { seen[n.text] = (seen[n.text] ?? 0) + 1; }); st.pleased ??= {}; glad.forEach((w) => { st.pleased[w] = (st.pleased[w] ?? 0) + 1; }); return got;
}
export const VERDICT = ['That was a play, I suppose. Nobody in it looked happy.', 'One smile. I counted.', 'Two of them are humming. It’s a start.', 'Half the company’s in a good mood. I don’t know where to look.', 'Four! Somebody’s bought biscuits.', 'Five. So near I could spit. Who’ve we forgotten?', 'That’s it. Don’t touch anything. We open tonight.'];
export const TELEGRAM = ['HAVE WRITTEN THE ENDING STOP', 'COULD NOT DECIDE WHO DID ANY OF IT STOP', 'NAMES LEFT BLANK STOP KINDLY FILL IN ON THE NIGHT STOP', 'WILL WRITE THE BEGINNING ONCE I KNOW HOW IT TURNS OUT STOP', 'THRIPP'];
