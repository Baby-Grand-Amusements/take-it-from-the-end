// The words. Everything is in strict anapestic tetrameter (da da DUM, four times), because the
// singers take their notes from the metre. `npm run lint:verse` complains about any line that limps.

export const TARGETS = ['crake', 'flo', 'wilf', 'captain', 'bernard', 'len', 'tibbs', 'moon', 'cat', 'ghost', 'maestro', 'nobody'];
export const NAMES = {
  crake: 'Mr. Crake', flo: 'Dame Florence', wilf: 'Wilf', captain: 'The Captain',
  bernard: 'Bernard (front)', len: 'Len (rear)', tibbs: 'Miss Tibbs', moon: 'The moon', cat: 'A cat',
  ghost: 'The lady in Box Five', maestro: 'The conductor', nobody: 'Nobody',
};
// who has a singing voice of their own. The company sings on behalf of the rest.
export const SOLO = { crake: 1, flo: 1, wilf: 1, captain: 1, bernard: 1, len: 1, tibbs: 1, ghost: 1, maestro: 1 };

export const INTRO = ['It’s the end! It’s the end! It’s the end of the play!', 'If you’ve missed the beginning, you’ll have it someday!'];
export const OUTRO = [
  'And that is how it ends! And it ends rather well!', 'As for how it began, well, we couldn’t quite tell.',
  'There’s a start, there’s a middle, we’ll send them along,', 'But the end is the end, and the end is a song!'];

export const CUES = [
  {
    id: 'murderer', blank: 'And the murderer is', role: 'The murderer',
    lead: ['Lord Bellwether’s dead! He was face down in soup!', 'And the killer is standing right here in the group!'],
    ask: 'It was…', tag: 'Well, I never! Well, never! Well, who would have guessed?',
    say: {
      crake: ['It was I! With a flourish, a cloak and a sneer!', 'I have done it at Christmas for thirty-one year.'],
      flo: ['It was I! For he coughed through my solo in May,', 'And I’ve carried this arsenic round since that day.'],
      wilf: ['It was me! It was me! I’m the wickedest boy!', 'And my mother is watching, and weeping with joy!'],
      captain: ['It was I! Or at least, I believe that it was.', 'I’d a line here. I’ve lost it. I did it because.'],
      bernard: ['It was I, the front end, and I acted alone!', 'For the end at the back has no mind of its own.'],
      len: ['It was me, at the back. And you’d do the same too', 'If you’d spent eighteen winters enjoying this view.'],
      tibbs: ['It was me? It was me. Oh, I’m sorry. How rude.', 'I had only come on to say, don’t touch the food.'],
      moon: ['It’s the moon! It’s the moon! He was out all night long!', 'And we can’t lock him up, for the rope isn’t strong.'],
      cat: ['It’s the cat! It’s the cat! There is soup on her paws!', 'She denies it, of course, as she’s licking her claws.'],
      ghost: ['It was I! Which is odd, as I’d died years before.', 'But the soup smelled so good that I came through the floor.'],
      maestro: ['It was I, with this stick! For he clapped, the old fool,', 'In between the two movements! I’ve only one rule.'],
      nobody: ['It was nobody! Look! There is nobody there!', 'We’ve been singing at length at a patch of thin air!'],
    },
  },
  {
    id: 'heir', blank: 'The true heir is', role: 'The long-lost heir',
    lead: ['But the house and the title, the silver, the land,', 'Must all go to the heir with the mark on one hand!'],
    ask: 'It is…', tag: 'To the heir! To the heir! To the heir! Three times three!',
    say: {
      crake: ['It is I! I’m an earl! What a turn for the books!', 'I’ve been judged all my life on my cloak and my looks.'],
      flo: ['It is I! Did you think that this bearing was bought?', 'I was born to be gawped at by people at court.'],
      wilf: ['It is me. I’m a lord. What a thrilling surprise.', 'It is always the boy with the big shiny eyes.'],
      captain: ['It is I! With a house! Has it got any chairs?', 'I accept, on condition there’s not many stairs.'],
      bernard: ['It is I! And I’m taking the front of the house!', 'He can have what’s behind it, the drains and a mouse.'],
      len: ['It is me? At the back? There’s a mark on my hand!', 'I’ve not seen it for years, it’s so dark. Ain’t it grand?'],
      tibbs: ['It is me? But that’s ink. I’ve had ink there for years.', 'I could manage the library. Nobody hears.'],
      moon: ['It’s the moon! It’s the moon! He inherits the lot!', 'He’s got craters to fill, and it’s all that he’s got.'],
      cat: ['It’s the cat! It’s the cat! She has taken the chair!', 'She was sitting there anyway. She doesn’t care.'],
      ghost: ['It is I! And I’ll have you all know, as a rule,', 'I’ve been haunting it free, like a perfect old fool.'],
      maestro: ['It is I! There’ll be cellos in every last room,', 'And a man on the landing who only goes boom.'],
      nobody: ['There’s no heir! There’s no heir! So it goes to the state!', 'They will turn it to offices, seven till eight.'],
    },
  },
  {
    id: 'lover', blank: 'The one who’s in love is', role: 'The secret lover',
    lead: ['Now a heart has been aching, in silence, for years.', 'Let it speak! Let it speak, while there’s someone who hears!'],
    ask: 'It is…', tag: 'But for whom? But for whom? But for whom? But for whom?',
    say: {
      crake: ['It is mine! I have loved, from beneath a dark hat,', 'And I only tied someone to rails over that.'],
      flo: ['It is mine! It’s been breaking in F since the spring!', 'And I’d tell you the rest, but I’d rather just sing!'],
      wilf: ['It is mine. It’s been mine every night of the run.', 'I have loved every girl, and a tree, and a nun.'],
      captain: ['It is mine. And I know it. I know every word.', 'I’ve been waiting for twenty-two years to be heard.'],
      bernard: ['It is mine! I’m in love! I could gallop! I’d dance!', 'But the legs at the back will not give me the chance.'],
      len: ['It is mine. I’m in love. But I’m not sure who with.', 'I’ve seen only the shoes. They were made by a Smith.'],
      tibbs: ['It is mine. And I’d never have said so out loud.', 'I just mouth it, and hide at the back of the crowd.'],
      moon: ['It’s the moon! He’s in love! It explains the long face!', 'And the sighing. And all of that hanging in space.'],
      cat: ['It’s the cat! She’s in love! You can tell by the purr!', 'It’s with someone, she says, who is very like her.'],
      ghost: ['It is mine. I’ve no pulse, but it flutters, I swear.', 'I have blushed, but it only shows up on the chair.'],
      maestro: ['It is mine! It goes tumtity tumtity tum!', 'And I signal, and signal, and all I get’s drum.'],
      nobody: ['There is nobody. Nobody loves in this play!', 'We can cut all the kissing and get home today.'],
    },
  },
  {
    id: 'beloved', blank: 'And the one they love is', role: 'The one they love',
    lead: ['And the one that I love, and have loved all along,', 'Is the reason I’m standing here, singing this song!'],
    ask: 'It is…', tag: 'Ring the bells! Ring the bells! Throw the rice! Throw the hats!',
    say: {
      crake: ['It is me? Do you mean it? You’re sure that it’s me?', 'I had only come on to be hanged, about three.'],
      flo: ['It is I! Well, of course it is! Who else but me?', 'Take a number, my darling. You’re seventy-three.'],
      wilf: ['It is me. Yes, I love you. I’ll love you till dawn.', 'I am sorry. I’m trying. I’ve started to yawn.'],
      captain: ['It is I? Well, I never. I’m flattered. I’m old.', 'Would you mind if we sat? I’ve a knee, and it’s cold.'],
      bernard: ['It is I! You’ve a heart that is true as it’s kind!', 'They mean me. Not you, Len. You stay quiet behind.'],
      len: ['It is me? Well, that’s nice. Could you come round the back?', 'There’s a button adrift. You can talk through the crack.'],
      tibbs: ['It is me? No, it isn’t. You’ve turned the wrong page.', 'It’s not in here. I’m not even meant for the stage.'],
      moon: ['It’s the moon! It’s the moon! It’s a long way to go', 'For a kiss, but he’s handsome. And round. And aglow.'],
      cat: ['It’s the cat! Oh, she’s heard you. She’s washing her knee.', 'She may come, and she may not. We’ll have to just see.'],
      ghost: ['It is I? Oh, my dear. But I died, don’t you see,', 'In the interval, eighteen and eighty and three.'],
      maestro: ['It is I? I can’t stop! There are bars still to count!', 'I do love you! Two, three! But I can’t quite dismount!'],
      nobody: ['It is nobody. Look at that. Nobody there.', 'Oh, the poor thing. Go on, someone bring them a chair.'],
    },
    self: ['It is me! It was me that I loved all along!', 'And I never once told me. And now there’s a song!'],
  },
  {
    id: 'doomed', blank: 'The piano lands on', role: 'Who the piano lands on',
    lead: ['But a rope’s coming loose! There’s a grand overhead!', 'And it’s going to fall! And then someone is dead!'],
    ask: 'It’s on…', tag: 'Oh, the loss! Oh, the grief! Oh, the cost of the thing!',
    say: {
      crake: ['It is I! I am squashed! So the villain must fall!', 'It is always the villain. No curtain. No call.'],
      flo: ['It is I! I am dying! Oh, give me some space!', 'There’ll be seven more verses! Light more of my face!'],
      wilf: ['It is me! And so young! Oh, the handkerchiefs out!', 'If I’m dead, do I still have to kiss her, or nowt?'],
      captain: ['It is I! I’m laid flat! And I’ll tell you, it’s bliss.', 'I’ve not had a lie down in a play before this.'],
      bernard: ['It is I! Carry on, faithful legs, without me!', 'He’s not moving. He’s eating a sandwich, I see.'],
      len: ['It is me! What was that? Did it come from above?', 'Was it good? I can’t see. Give my missus my love.'],
      tibbs: ['It is me? Then the book! Someone hold it! Take care!', 'You’re on page ninety-eight. It says, dies, in a chair.'],
      moon: ['It’s the moon! It’s the moon! And he’s out like a light!', 'Well, that’s that for the tides. And good luck with the night.'],
      cat: ['It’s the cat! Oh, the cat! Oh, she’s… no, she’s all right.', 'She has eight of them left, and she’s having a bite.'],
      ghost: ['It is I! But it’s gone through me, out through the floor.', 'I’m so sorry. You’ll find that I did this before.'],
      maestro: ['It is I! It’s the first time they’ve given me keys!', 'We had asked for a grand. We had asked. We said please.'],
      nobody: ['And it missed! Not a soul! Oh, how lucky we’ve been!', 'That’s the only piano we had for this scene.'],
    },
  },
  {
    id: 'last', blank: 'The last note belongs to', role: 'The last note',
    lead: ['Now the tale has been told, and the lamps flicker low,', 'And there’s one final note, and then home we all go.'],
    ask: null, tag: null,
    say: {
      crake: ['It is mine! It is low! It’s as low as the grave!', 'It goes on till the seats in the stalls misbehave!'],
      flo: ['It is mine! Stand well back! Put the glassware away!', 'I’ve been saving this breath since the middle of May!'],
      wilf: ['It is mine! It’s quite high! I’m not sure I can reach!', 'If it cracks, that’s the damp, and the salt, and the beach!'],
      captain: ['It is mine! It begins with a… wait. With a B?', 'With a G? Someone hum it! It’s gone. Dear, oh me!'],
      bernard: ['It is mine! It’s a neigh! And it’s done from the chest!', 'And the rear will supply any wind for the rest!'],
      len: ['It is mine! Can they hear me? I’m singing! Can they?', 'It’s the loveliest note. It just goes the wrong way.'],
      tibbs: ['I have whispered your words from the dark all these years,', 'And I know how they go. Let me show you, my dears.'],
      moon: ['It’s the moon! And he’s silent. He’s silent, and bright.', 'Well, that’s very effective. We’ll close on the light.'],
      cat: ['It’s the cat! And the note is a long, lonely mrow!', 'And it’s not what was written. It’s better, somehow.'],
      ghost: ['It is mine. It comes up through the boards, in the dark.', 'You will hear it at night, walking home through the park.'],
      maestro: ['It is mine! I just wave, as a rule. I’ve no sound.', 'But I’ve always supposed there was one to be found.'],
      nobody: ['There’s no note. There’s no note. There’s a breath, and a hush.', 'You can hear the sea coming. There’s no need to rush.'],
    },
  },
];

// every sung line, for the phoneme table
export function allLines() {
  const out = new Set([...INTRO, ...OUTRO]);
  for (const c of CUES) {
    [...c.lead, ...(c.self || [])].forEach((l) => out.add(l));
    if (c.tag) out.add(c.tag);
    Object.values(c.say).flat().forEach((l) => out.add(l));
  }
  return [...out];
}
