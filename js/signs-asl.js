/* US signs (American Sign Language), shown for a right-handed signer. A core set of everyday words.
   Checked against the phonology coding in ASL-LEX 2.0 (CC BY-NC 4.0) where the word is in that database.
   conf: 5 = very sure … 1 = a guess. */
(function (G) {
  const { h, nh, k, mv, tap, alt, wig, circ, A, BASEPALM, BASEDOWN, BASESIDE, BASEFIST, BASEPOINTUP, Q, QY, HAPPY, SADF } = G.SIGNSRC;
  const SP = (o) => ({ o: o || [.1, 0, 0] });
  const sp = (x, y, z) => [x || 0, y || 0, z || 0];
  const F = (smile, brow, open) => ({ face: { smile, brow, open: open || 0 } });
  const one = (id, conf, desc, hs, at, palm, fing, o, x, note) => A(id, conf, desc, [k(h(hs, at, palm, fing, Object.assign({ o }, x || {})), null, { h: 700 })], note);

  /* family & people */
  A('fam-mummy', 5, 'Open hand (5), thumb taps the chin twice.', [tap(k(h('open', 'chin', 'in', 'up', { pt: 'thumb', o: sp(.01, 0, .02) })), 2, 'fwd', .04)]);
  A('fam-daddy', 5, 'Open hand (5), thumb taps the forehead twice.', [tap(k(h('open', 'forehead', 'in', 'up', { pt: 'thumb', o: sp(.01, 0, .02) })), 2, 'fwd', .04)]);
  A('fam-brother', 4, 'L hand starts at the forehead and moves down to land on the other L hand.', [k(h('L', 'forehead', 'in', 'fwd', { pt: 'thumb', o: sp(.04, 0, .04) }), h('L', 'space', 'in', 'fwd', SP(sp(.06, -.04, 0)))), k(nh('L', 'side', 'in', 'fwd', { pt: 'edge', o: sp(0, .02, 0) }), 'hold', { h: 300 })]);
  A('fam-sister', 4, 'L hand starts at the jaw and moves down to land on the other L hand.', [k(h('L', 'jaw', 'in', 'fwd', { pt: 'thumb', o: sp(.02, 0, .04) }), h('L', 'space', 'in', 'fwd', SP(sp(.06, -.04, 0)))), k(nh('L', 'side', 'in', 'fwd', { pt: 'edge', o: sp(0, .02, 0) }), 'hold', { h: 300 })]);
  A('fam-baby', 5, 'Arms cradled, one resting on the other, rock side to side.', [alt(k(h('flat', 'tummy', 'up', 'in', { o: sp(.02, .06, .14) }), h('flat', 'tummy', 'up', 'in', { o: sp(.08, .03, .12) }), { body: { turn: 6 } }), k(h('flat', 'tummy', 'up', 'in', { o: sp(.08, .03, .12) }), h('flat', 'tummy', 'up', 'in', { o: sp(.02, .06, .14) }), { body: { turn: -6 } }), 2, 350)]);
  A('fam-boy', 4, 'Flat O at the forehead opens and closes twice, like a cap brim.', [alt(k(h('flatT', 'forehead', 'down', 'fwd', { pt: 'heel', o: sp(.06, .02, .04) })), k(h('flatO', 'forehead', 'down', 'fwd', { pt: 'heel', o: sp(.06, .02, .04) })), 2, 180)]);
  A('fam-girl', 5, 'Thumb of an A hand strokes down along the jaw.', [k(h('fistT', 'jaw', 'in', 'up', { pt: 'thumb', o: sp(0, .03, .01) })), k(h('fistT', 'jaw', 'in', 'up', { pt: 'thumb', o: sp(-.06, -.05, .04) }), null, { h: 300 })]);
  A('fam-man', 4, 'Thumb of an open hand touches the forehead, then the chest.', [k(h('open', 'forehead', 'in', 'up', { pt: 'thumb', o: sp(.01, 0, .02) })), k(h('open', 'chest', 'in', 'up', { pt: 'thumb', o: sp(.01, 0, .02) }), null, { h: 300 })]);
  A('fam-lady', 4, 'Thumb of an open hand touches the chin, then the chest.', [k(h('open', 'chin', 'in', 'up', { pt: 'thumb', o: sp(.01, 0, .02) })), k(h('open', 'chest', 'in', 'up', { pt: 'thumb', o: sp(.01, 0, .02) }), null, { h: 300 })]);
  A('fam-friend', 5, 'Hooked first fingers link together, then swap over and link again.', [k(h('hook', 'space', 'down', 'in', SP(sp(.0, .03, 0))), h('hook', 'space', 'up', 'in', SP(sp(.0, -.01, 0)))), k(h('hook', 'space', 'up', 'in', SP(sp(.0, -.01, 0))), h('hook', 'space', 'down', 'in', SP(sp(.0, .03, 0))), { d: 400, h: 300 })]);
  A('fam-children', 4, 'Flat hands, palms down, pat at child height while moving apart.', [k(h('flat', 'spaceLow', 'down', 'fwd', SP(sp(.08, .04, 0))), 'sym'), k(h('flat', 'spaceLow', 'down', 'fwd', SP(sp(.16, -.02, 0))), 'sym', { d: 220 }), k(h('flat', 'spaceLow', 'down', 'fwd', SP(sp(.24, .04, 0))), 'sym', { d: 220 }), k(h('flat', 'spaceLow', 'down', 'fwd', SP(sp(.32, -.02, 0))), 'sym', { d: 220 })]);
  A('fam-teacher', 4, 'Flat O hands at the temples move forward twice, then flat hands move down the sides (person).', [tap(k(h('flatO', 'temple', 'in', 'fwd', { o: sp(.03, 0, .08) }), 'sym'), 2, 'fwd', .08), k(h('flat', 'chest', 'in', 'fwd', SP(sp(.2, 0, .05))), 'sym'), k(h('flat', 'tummy', 'in', 'fwd', SP(sp(.2, -.05, .05))), 'sym', { h: 300 })]);
  A('fam-name', 5, 'Two fingers (H) of one hand tap twice across the two fingers of the other.', [tap(k(nh('H', 'index', 'down', 'in', { pt: 'middle', o: sp(0, .02, -.01) }), h('H', 'space', 'in', 'fwd', SP(sp(.04, -.02, 0)))), 2, 'up', .05)]);
  A('fam-grandma', 4, 'Thumb of an open hand at the chin, then the hand arcs forward twice.', [k(h('open', 'chin', 'in', 'up', { pt: 'thumb', o: sp(.01, 0, .02) })), k(h('open', 'chin', 'in', 'up-fwd', { pt: 'thumb', o: sp(.03, -.03, .12) }), null, { d: 250 }), k(h('open', 'chin', 'in', 'up-fwd', { pt: 'thumb', o: sp(.05, -.04, .22) }), null, { d: 250, h: 300 })]);
  A('fam-grandad', 4, 'Thumb of an open hand at the forehead, then the hand arcs forward twice.', [k(h('open', 'forehead', 'in', 'up', { pt: 'thumb', o: sp(.01, 0, .02) })), k(h('open', 'forehead', 'in', 'up-fwd', { pt: 'thumb', o: sp(.03, -.03, .12) }), null, { d: 250 }), k(h('open', 'forehead', 'in', 'up-fwd', { pt: 'thumb', o: sp(.05, -.04, .22) }), null, { d: 250, h: 300 })]);
  A('fam-doctor', 4, 'Fingertips tap the inside of the other wrist, like taking a pulse.', [tap(k(nh('flatO', 'heel', 'down', 'in', { pt: 'tips', o: sp(0, .03, 0) }), h('flat', 'space', 'up', 'fwd-in', SP(sp(.02, -.04, 0)))), 2, 'up', .04)]);
  A('fam-nurse', 3, 'Two fingers (N) tap the inside of the other wrist twice.', [tap(k(nh('H', 'heel', 'down', 'in', { pt: 'tips', o: sp(0, .03, 0) }), h('flat', 'space', 'up', 'fwd-in', SP(sp(.02, -.04, 0)))), 2, 'up', .04)]);
  A('fam-police-officer', 4, 'C hand taps the left side of the chest, like a badge.', [tap(k(h('cS', 'heart', 'in', 'up', { pt: 'thumb', o: sp(0, .02, .01) })), 2, 'fwd', .04)]);

  /* hello & manners */
  A('talk-hello', 5, 'Flat hand at the forehead moves out and away, like a salute.', [k(h('flat', 'temple', 'fwd-down', 'up-in', { o: sp(.02, .02, .08), pt: 'side' }), null, HAPPY), k(h('flat', 'temple', 'fwd', 'up-in', { o: sp(.22, .02, .18), pt: 'side' }), null, { ...HAPPY, h: 400 })]);
  A('talk-goodbye', 5, 'Open hand, palm forward, waves (or fingers fold down and up).', [wig(k(h('flat', 'shoulder', 'fwd', 'up', { o: sp(.05, .22, .3) }), null, HAPPY), 'ws', 25, 2, 220)]);
  A('talk-please', 5, 'Flat hand rubs a circle on the chest.', [circ(k(h('flat', 'chest', 'back', 'in-up', { pt: 'palm', o: sp(.02, 0, .02) }), null, HAPPY), .04, 'front', 2)]);
  A('talk-thank-you', 5, 'Fingertips of a flat hand touch the chin and move forward and down.', [k(h('flat', 'chin', 'back', 'up', { pt: 'tips', o: sp(.01, 0, .02) }), null, HAPPY), k(h('flat', 'chin', 'up', 'fwd', { pt: 'tips', o: sp(.06, -.2, .3) }), null, { ...HAPPY, h: 350 })]);
  A('talk-yes', 5, 'Fist (S) nods up and down at the wrist.', [wig(k(h('fist', 'space', 'fwd', 'up', { o: sp(.12, .05, 0) }), null, { head: { nod: 8 }, ...HAPPY }), 'wb', 30, 2, 220)]);
  A('talk-no', 5, 'First and middle fingers snap down onto the thumb.', [alt(k(h('V', 'space', 'down', 'fwd', SP(sp(.12, .08, 0))), null, { ...F(-.2, -.3), head: { turn: -8 } }), k(h('pinch', 'space', 'down', 'fwd', SP(sp(.12, .08, 0))), null, { ...F(-.2, -.3), head: { turn: 8 } }), 2, 180)]);
  A('talk-ok', 3, 'Fingerspell O-K: O shape, then two fingers up with the thumb between.', [k(h('O', 'space', 'in', 'up', SP(sp(.12, .1, 0)))), k(h('V', 'space', 'fwd', 'up', SP(sp(.12, .1, 0))), null, { h: 400 })]);
  A('talk-sorry', 5, 'Fist (A) rubs a circle on the chest.', [circ(k(h('fistT', 'chest', 'back', 'up', { o: sp(0, 0, .04), pt: 'knuckles' }), null, SADF), .04, 'front', 2)]);
  A('talk-good', 5, 'Flat hand from the chin moves down to land on the other palm.', [k(h('flat', 'chin', 'back', 'up', { pt: 'tips', o: sp(0, 0, .02) }), BASEPALM, HAPPY), k(nh('flat', 'palm', 'up', 'fwd', { pt: 'back' }), BASEPALM, { ...HAPPY, h: 300 })]);
  A('talk-bad-naughty', 5, 'Flat hand from the chin flips over and down.', [k(h('flat', 'chin', 'back', 'up', { pt: 'tips', o: sp(0, 0, .02) }), null, F(-.5, -.5)), k(h('flat', 'space', 'down', 'fwd', { o: sp(.12, .02, .1) }), null, { ...F(-.5, -.5), d: 300, h: 300 })]);

  /* needs */
  A('need-more', 5, 'Fingertips of both flat O hands tap together twice.', [tap(k(h('flatO', 'space', 'in', 'in', SP(sp(.03, 0, 0)), { pt: 'tips' }), 'sym'), 2, 'out', .05, { both: true })]);
  A('need-toilet', 4, 'T hand (thumb between first two fingers) shakes side to side.', [wig(k(h('fist', 'space', 'fwd', 'up', SP(sp(.12, .1, 0)))), 'fore', 25, 2, 160)]);
  A('need-drink', 5, 'C hand tips up to the mouth, as if drinking from a cup.', [k(h('C', 'chin', 'in', 'fwd-up', { o: sp(.06, -.12, .2) })), k(h('C', 'mouth', 'in', 'up-fwd', { o: sp(.05, -.02, .09) }), null, { head: { nod: -8 }, h: 400 })]);
  A('need-eat', 5, 'Flat O fingertips tap the mouth twice.', [tap(k(h('flatO', 'mouth', 'back', 'in-up', { pt: 'tips', o: sp(.01, 0, .02) })), 2, 'fwd', .06)]);
  A('need-help', 5, 'Thumb-up fist rests on the other flat palm; both lift up.', [k(nh('thumb', 'palm', 'in', 'fwd', { pt: 'edge' }), BASEPALM), k(nh('thumb', 'palm', 'in', 'fwd', { pt: 'edge' }), mv(k(BASEPALM), 'up', .1).R, { h: 300 })]);
  A('need-stop', 5, 'Edge of a flat hand chops down onto the other palm.', [k(nh('flat', 'palm', 'in', 'fwd', { pt: 'edge', o: sp(0, .15, 0) }), BASEPALM), k(nh('flat', 'palm', 'in', 'fwd', { pt: 'edge' }), BASEPALM, { d: 220, h: 400, ...F(-.1, -.4) })]);
  A('need-want', 5, 'Clawed hands, palms up, pull towards the body.', [k(h('claw', 'space', 'up', 'fwd', SP(sp(.14, 0, .1))), 'sym'), k(h('claw', 'chest', 'up', 'fwd', SP(sp(.14, -.1, .1))), 'sym', { h: 300 })]);
  A('need-like', 4, 'Middle finger and thumb at the chest pull outward and close together.', [k(h('open8', 'chest', 'back', 'in', { pt: 'middle', o: sp(.02, 0, .03) })), k(h('eight', 'chest', 'back', 'in', { o: sp(.04, 0, .15) }), null, { h: 300 })]);
  A('need-finished', 5, 'Open hands, palms in, twist outward sharply.', [k(h('open', 'chest', 'back', 'up', SP(sp(.14, 0, .15))), 'sym'), k(h('open', 'chest', 'fwd-out', 'up', SP(sp(.2, 0, .18))), 'sym', { d: 220, h: 400 })]);
  A('need-again', 5, 'Bent hand arcs over and lands its fingertips in the other palm.', [k(h('bent', 'space', 'up', 'fwd', SP(sp(.1, .06, 0))), h('flat', 'space', 'in', 'fwd', SP(sp(.05, -.04, 0)))), k(nh('bent', 'palm', 'down', 'in', { pt: 'tips' }), 'hold', { d: 300, h: 300 })]);
  A('need-wait', 4, 'Both open hands, palms up, held to one side; fingers wiggle.', [wig(k(h('open', 'space', 'up', 'fwd', SP(sp(.18, 0, 0))), h('open', 'space', 'up', 'fwd', SP(sp(-.05, 0, -.05)))), 'wb', 10, 3, 130)]);
  A('need-tired', 5, 'Bent hands on the chest roll down.', [k(h('bent', 'chest', 'back', 'in', { pt: 'tips', o: sp(.12, .03, .02) }), 'sym', F(-.3, -.2)), k(h('bent', 'chest', 'back-down', 'in-down', { pt: 'tips', o: sp(.12, -.06, .03) }), 'sym', { ...F(-.4, -.2), head: { tilt: 8, nod: 6 }, h: 400 })]);
  A('need-pain-hurts', 5, 'First fingers point at each other and twist in opposite directions.', [wig(k(h('point', 'chest', 'down', 'in', SP(sp(.05, 0, .12))), 'sym', F(-.7, -.6)), 'fore', 25, 2, 180)]);
  A('need-ill', 4, 'Middle finger touches the forehead while the other middle finger touches the stomach.', [k(h('mid', 'forehead', 'back', 'in', { pt: 'middle', o: sp(.02, 0, .02) }), h('mid', 'tummy', 'back', 'in', { pt: 'middle', o: sp(.02, 0, .02) }), { ...F(-.5, -.3), h: 600 })]);
  A('need-medicine', 4, 'Middle finger rubs a small circle in the other palm.', [circ(k(nh('mid', 'palm', 'down', 'fwd-down', { pt: 'middle' }), BASEPALM), .02, 'flat', 2)]);
  A('need-hungry', 5, 'C hand moves down the chest once.', [k(h('C', 'chest', 'back', 'in', { o: sp(0, .05, .04) })), k(h('C', 'tummy', 'back', 'in', { o: sp(0, .1, .04) }), null, { h: 300 })]);
  A('need-thirsty', 5, 'First finger traces down the throat.', [k(h('point', 'neck', 'back', 'up', { pt: 'index', o: sp(0, .05, .03) })), k(h('point', 'neck', 'back', 'up', { pt: 'index', o: sp(0, -.06, .05) }), null, { h: 300 })]);
  A('need-hot', 5, 'Clawed hand at the mouth twists away quickly.', [k(h('claw', 'mouth', 'back', 'up', { o: sp(0, -.02, .06) }), null, F(-.3, .4, .4)), k(h('claw', 'space', 'down', 'fwd', { o: sp(.12, .2, .1) }), null, { d: 220, h: 300 })]);
  A('need-cold', 5, 'Both fists held close and shiver.', [wig(k(h('fist', 'chest', 'back', 'up', { o: sp(.1, 0, .08) }), 'sym', F(-.4, -.3)), 'ws', 14, 3, 120)]);
  A('need-bed', 5, 'Flat hand against the cheek, head tilted onto it.', [k(h('flat', 'cheek', 'in', 'up', { pt: 'palm', o: sp(.06, .02, -.04) }), null, { head: { tilt: 15 }, h: 700 })]);
  A('need-home', 5, 'Flat O fingertips touch near the mouth, then near the cheek.', [k(h('flatO', 'mouth', 'back', 'up', { pt: 'tips', o: sp(.04, 0, .01) })), k(h('flatO', 'cheek', 'back', 'up', { pt: 'tips', o: sp(.03, .02, .01) }), null, { h: 300 })]);

  /* feelings */
  A('feel-happy', 5, 'Flat hand brushes up the chest twice.', [tap(k(h('flat', 'chest', 'back', 'in', { pt: 'palm', o: sp(.02, -.08, .02) }), null, HAPPY), 2, 'up', .1)]);
  A('feel-sad', 5, 'Open hands in front of the face move slowly down.', [k(h('open', 'faceFront', 'back', 'up', { o: sp(.08, .05, -.18) }), 'sym', SADF), k(h('open', 'faceFront', 'back', 'up', { o: sp(.08, -.2, -.16) }), 'sym', { ...SADF, d: 700, h: 400 })]);
  A('feel-angry', 4, 'Clawed hand in front of the face pulls up and away; angry face.', [k(h('claw', 'faceFront', 'back', 'up', { o: sp(0, -.05, -.18) }), null, F(-.8, -1)), k(h('claw', 'faceFront', 'back', 'up', { o: sp(.06, .05, -.08) }), null, { ...F(-.8, -1), d: 250, h: 400 })]);
  A('feel-frightened', 5, 'Fists in front of the chest spring open towards the body.', [k(h('fist', 'chest', 'back', 'in', SP(sp(.18, 0, .15))), 'sym', F(-.2, .8)), k(h('open', 'chest', 'back', 'in', SP(sp(.1, 0, .1))), 'sym', { ...F(-.4, 1, .5), d: 150, h: 400 })]);
  A('feel-love', 5, 'Fists crossed over the chest.', [k(h('fist', 'chest', 'back', 'up-in', { o: sp(-.12, -.02, .03) }), 'sym', { ...HAPPY, h: 700 })]);
  A('feel-nice', 4, 'Flat hand slides across the other flat palm.', [k(nh('flat', 'palm', 'down', 'fwd', { pt: 'palm', o: sp(0, .01, -.04) }), BASEPALM), k(nh('flat', 'palm', 'down', 'fwd', { pt: 'palm', o: sp(0, .01, .08) }), BASEPALM, { d: 300, h: 300 })]);
  A('feel-clever', 4, 'Middle finger touches the forehead and flicks out (smart).', [k(h('mid', 'forehead', 'back', 'in', { pt: 'middle', o: sp(.03, 0, .02) })), k(h('mid', 'forehead', 'fwd', 'up', { o: sp(.12, .05, .15) }), null, { h: 300 })]);

  /* questions & little words */
  A('q-what', 4, 'Open hands, palms up, shake slightly side to side; questioning face.', [alt(k(h('open', 'space', 'up', 'fwd', SP(sp(.16, 0, 0))), 'sym', Q), k(h('open', 'space', 'up', 'fwd', SP(sp(.2, 0, 0))), 'sym', Q), 2, 160)]);
  A('q-where', 5, 'First finger up, shaken side to side; questioning face.', [wig(k(h('point', 'space', 'fwd', 'up', { o: sp(.12, .1, 0), pt: 'knuckles' }), null, Q), 'fore', 22, 2, 160)]);
  A('q-who', 4, 'First finger circles in front of the lips; questioning face.', [circ(k(h('hook', 'mouth', 'in', 'up', { pt: 'index', o: sp(.01, 0, .06) }), null, Q), .02, 'front', 2)]);
  A('q-why', 4, 'Fingertips touch the forehead, then move forward into a Y hand; questioning face.', [k(h('flat', 'forehead', 'back', 'in', { pt: 'tips', o: sp(.05, 0, .02) }), null, Q), k(h('Y', 'faceFront', 'back', 'up', { o: sp(.1, .05, 0) }), null, { ...Q, h: 300 })]);
  A('q-how', 4, 'Bent hands back to back roll forward and open, palms up; questioning face.', [k(h('bent', 'space', 'down', 'in', { o: sp(.03, 0, 0), pt: 'knuckles' }), 'sym', Q), k(h('bent', 'space', 'up', 'in', { o: sp(.12, 0, .06), pt: 'knuckles' }), 'sym', { ...Q, h: 300 })]);
  A('q-i', 5, 'Point to yourself.', [k(h('point', 'chest', 'in', 'back', { pt: 'index', o: sp(.02, 0, .04) }), null, { h: 500 })]);
  A('q-me', 5, 'Point to yourself.', [k(h('point', 'chest', 'in', 'back', { pt: 'index', o: sp(.02, 0, .04) }), null, { h: 500 })]);
  A('q-you', 5, 'Point to the person.', [k(h('point', 'space', 'in', 'fwd', { o: sp(.05, .06, .1), pt: 'knuckles' }), null, { h: 500 })]);
  A('q-my', 5, 'Flat palm placed on the chest.', [k(h('flat', 'chest', 'back', 'up-in', { pt: 'palm', o: sp(.02, 0, .03) }), null, { h: 500 })]);
  A('q-mine', 5, 'Flat palm placed on the chest.', [k(h('flat', 'chest', 'back', 'up-in', { pt: 'palm', o: sp(.02, 0, .03) }), null, { h: 500 })]);
  A('q-your', 5, 'Flat palm pushes towards the person.', [k(h('flat', 'space', 'fwd', 'up', { o: sp(.1, .06, 0) })), k(h('flat', 'space', 'fwd', 'up', { o: sp(.1, .06, .14) }), null, { h: 400 })]);
  A('q-we', 4, 'First finger touches one shoulder, then arcs across to the other.', [k(h('point', 'chestS', 'in', 'back', { pt: 'index', o: sp(0, .06, .04) })), k(h('point', 'heart', 'in', 'back', { pt: 'index', o: sp(-.02, .06, .04) }), null, { d: 400, h: 300 })]);
  A('q-here', 4, 'Both flat hands, palms up, circle in front of you.', [circ(k(h('flat', 'space', 'up', 'fwd', SP(sp(.14, -.04, 0))), 'sym'), .04, 'flat', 1, true)]);
  A('q-up', 5, 'First finger points up.', [k(h('point', 'chest', 'fwd', 'up', { o: sp(.12, 0, .2), pt: 'knuckles' })), k(h('point', 'spaceHigh', 'fwd', 'up', { o: sp(.12, .08, 0), pt: 'knuckles' }), null, { h: 300 })]);
  A('q-down', 5, 'First finger points down.', [k(h('point', 'space', 'back', 'down', { o: sp(.12, .05, 0), pt: 'knuckles' })), k(h('point', 'spaceLow', 'back', 'down', { o: sp(.12, -.05, 0), pt: 'knuckles' }), null, { h: 300 })]);
  A('q-now', 5, 'Bent hands (Y), palms up, drop down together.', [k(h('Y', 'space', 'up', 'fwd', SP(sp(.14, .06, 0))), 'sym'), k(h('Y', 'space', 'up', 'fwd', SP(sp(.14, -.04, 0))), 'sym', { d: 200, h: 400 })]);
  A('q-big', 5, 'L hands move apart.', [k(h('L', 'space', 'fwd', 'up', SP(sp(.08, 0, 0))), 'sym', F(.6, .8, .3)), k(h('L', 'space', 'fwd', 'up', SP(sp(.35, 0, 0))), 'sym', { ...F(.6, .8, .3), h: 400 })]);
  A('q-little', 4, 'Flat hands, palms facing, move a little closer together.', [k(h('flat', 'space', 'in', 'fwd', SP(sp(.1, 0, 0))), 'sym'), k(h('flat', 'space', 'in', 'fwd', SP(sp(.05, 0, 0))), 'sym', { h: 400 })]);

  /* doing things */
  A('act-come', 5, 'First fingers beckon towards you.', [wig(k(h('point', 'space', 'up', 'fwd', { o: sp(.1, .02, .1) }), null, HAPPY), 'wb', 35, 2, 220)]);
  A('act-go', 5, 'First fingers point and flick forward.', [k(h('point', 'chest', 'down', 'up', SP(sp(.14, 0, .12))), 'sym'), k(h('point', 'space', 'down', 'fwd', SP(sp(.14, 0, .2))), 'sym', { d: 250, h: 300 })]);
  A('act-look', 5, 'V from the eyes points forward.', [k(h('V', 'eyes', 'down', 'fwd', { pt: 'knuckles', o: sp(.06, -.06, .1) })), k(h('V', 'faceFront', 'down', 'fwd', { o: sp(.06, -.06, .15) }), null, { h: 300 })]);
  A('act-see', 5, 'V from the eyes moves forward.', [k(h('V', 'eyes', 'back', 'up', { pt: 'tips', o: sp(.06, -.04, .08) })), k(h('V', 'faceFront', 'back', 'up', { o: sp(.06, -.04, .12) }), null, { h: 300 })]);
  A('act-sit', 5, 'Two bent fingers sit on top of two straight fingers of the other hand.', [k(nh('Vb', 'index', 'down', 'fwd', { pt: 'tips', o: sp(0, .08, 0) }), h('H', 'space', 'down', 'fwd', SP(sp(.04, -.04, 0)))), k(nh('Vb', 'index', 'down', 'fwd', { pt: 'tips', o: sp(0, .01, 0) }), 'hold', { h: 400 })]);
  A('act-give', 5, 'Flat O hand moves forward from the body.', [k(h('flatO', 'chest', 'up', 'fwd', { o: sp(.1, -.05, .12) })), k(h('flatO', 'space', 'up', 'fwd', { o: sp(.12, 0, .2) }), null, { h: 300 })]);
  A('act-wash', 5, 'Rub the hands together.', [alt(k(h('flat', 'space', 'in', 'fwd', SP(sp(.01, .02, .02))), h('flat', 'space', 'in', 'fwd', SP(sp(.01, -.02, -.02)))), k(h('flat', 'space', 'in', 'fwd', SP(sp(.01, -.02, -.02))), h('flat', 'space', 'in', 'fwd', SP(sp(.01, .02, .02)))), 2, 220)]);
  A('act-bath', 5, 'Fists (A) rub up and down on the chest.', [alt(k(h('fistT', 'chest', 'back', 'in', { o: sp(.1, .04, .04) }), 'sym'), k(h('fistT', 'chest', 'back', 'in', { o: sp(.1, -.06, .04) }), 'sym'), 2, 240)]);
  A('act-play', 5, 'Y hands shake back and forth.', [wig(k(h('Y', 'space', 'back', 'up', SP(sp(.14, 0, 0))), 'sym', HAPPY), 'fore', 35, 2, 200)]);
  A('act-read', 5, 'V hand (eyes) moves down over the flat palm.', [k(nh('V', 'palm', 'down', 'fwd-down', { pt: 'tips', o: sp(0, .12, -.02) }), h('flat', 'space', 'back-up', 'up-in', SP(sp(.04, .02, 0)))), k(nh('V', 'palm', 'down', 'fwd-down', { pt: 'tips', o: sp(0, .04, -.06) }), 'hold', { d: 600, h: 200 })]);
  A('act-write', 5, 'Pinched fingers write across the palm.', [wig(k(nh('pinch', 'palm', 'down', 'fwd', { pt: 'thumb', o: sp(0, .02, 0) }), BASEPALM), 'ws', 15, 3, 140)]);
  A('act-jump', 5, 'Two fingers standing on the palm jump up and land.', [k(nh('V', 'palm', 'fwd', 'down', { pt: 'tips' }), BASEPALM), k(nh('V', 'palm', 'fwd', 'down', { pt: 'tips', o: sp(0, .16, 0) }), BASEPALM, { d: 250 }), k(nh('V', 'palm', 'fwd', 'down', { pt: 'tips' }), BASEPALM, { d: 250, h: 300 })]);
  A('act-swim', 5, 'Flat hands push forward and sweep apart, like breaststroke.', [k(h('flat', 'chest', 'down-out', 'fwd', { o: sp(.04, 0, .12) }), 'sym'), k(h('flat', 'space', 'down-out', 'fwd-out', { o: sp(.25, 0, .15) }), 'sym', { d: 400 }), k(h('flat', 'chest', 'down-out', 'fwd', { o: sp(.04, 0, .12) }), 'sym', { d: 400 }), k(h('flat', 'space', 'down-out', 'fwd-out', { o: sp(.25, 0, .15) }), 'sym', { d: 400 })]);
  A('act-run', 4, 'L hands, one behind the other, first fingers hooked, move forward wiggling.', [wig(k(h('L', 'space', 'in', 'fwd', SP(sp(.04, 0, .05))), h('L', 'space', 'in', 'fwd', SP(sp(.04, 0, -.05)))), 'wb', 15, 3, 120)]);
  A('act-walk', 5, 'Flat hands, palms down, step forward one after the other.', [alt(k(h('flat', 'spaceLow', 'down', 'fwd', SP(sp(.12, .02, .08))), h('flat', 'spaceLow', 'down', 'fwd', SP(sp(.12, .04, -.06)))), k(h('flat', 'spaceLow', 'down', 'fwd', SP(sp(.12, .04, -.06))), h('flat', 'spaceLow', 'down', 'fwd', SP(sp(.12, .02, .08)))), 2, 300)]);
  A('act-brush-teeth', 5, 'First finger brushes side to side in front of the teeth.', [alt(k(h('point', 'mouth', 'down', 'in', { pt: 'index', o: sp(.03, 0, .04) }), null, F(.9, 0, .2)), k(h('point', 'mouth', 'down', 'in', { pt: 'index', o: sp(-.03, 0, .04) }), null, F(.9, 0, .2)), 3, 150)]);

  /* food */
  A('food-biscuit', 5, 'Clawed hand twists on the other palm, like a cookie cutter.', [wig(k(nh('claw', 'palm', 'down', 'down', { pt: 'tips' }), BASEPALM), 'fore', 30, 2, 200)]);
  A('food-food', 5, 'Flat O fingertips tap the mouth twice.', [tap(k(h('flatO', 'mouth', 'back', 'in-up', { pt: 'tips', o: sp(.01, 0, .02) })), 2, 'fwd', .06)]);
  A('food-water', 5, 'W hand (three fingers) taps the chin twice.', [tap(k(h('W', 'chin', 'in', 'up', { pt: 'index', o: sp(.01, 0, .02) })), 2, 'fwd', .04)]);
  A('food-milk', 5, 'Fist squeezes open and closed, like milking.', [alt(k(h('C', 'space', 'in', 'fwd', SP(sp(.12, .04, 0)))), k(h('fist', 'space', 'in', 'fwd', SP(sp(.12, .04, 0)))), 2, 200)]);
  A('food-apple', 5, 'Knuckle of a bent finger twists against the cheek.', [wig(k(h('hook', 'cheek', 'back', 'up', { pt: 'knuckles', o: sp(0, -.03, .02) })), 'fore', 30, 2, 200)]);
  A('food-banana', 5, 'Peel an imaginary banana held up by the other first finger.', [k(nh('pinch', 'index', 'down', 'down', { pt: 'thumb', o: sp(0, .02, 0) }), BASEPOINTUP), k(nh('pinch', 'index', 'out', 'down', { pt: 'thumb', o: sp(.06, -.1, 0) }), 'hold', { d: 350 }), k(nh('pinch', 'index', 'down', 'down', { pt: 'thumb', o: sp(0, .02, .01) }), 'hold', { d: 300 }), k(nh('pinch', 'index', 'in', 'down', { pt: 'thumb', o: sp(-.02, -.1, .06) }), 'hold', { d: 350 })]);
  A('food-ice-cream', 5, 'Hold an imaginary cone and lick it.', [tap(k(h('fist', 'mouth', 'in', 'up', { pt: 'thumb', o: sp(.02, -.08, .08) }), null, F(.8, .3, .5)), 2, 'down', .04)]);
  A('food-sweets', 5, 'First finger twists into the cheek.', [wig(k(h('point', 'cheek', 'down', 'in', { pt: 'index', o: sp(0, 0, .03) }), null, F(.7, .3)), 'fore', 30, 2, 200)]);
  A('food-orange', 5, 'Fist at the mouth squeezes open and closed.', [alt(k(h('C', 'mouth', 'in', 'up', { o: sp(.02, -.03, .06) })), k(h('fist', 'mouth', 'in', 'up', { o: sp(.02, -.03, .06) })), 2, 200)]);
  A('food-cake', 3, 'Clawed hand moves across the other palm.', [k(nh('claw', 'palm', 'down', 'fwd', { pt: 'tips', o: sp(0, .02, .04) }), BASEPALM), k(nh('claw', 'palm', 'down', 'fwd', { pt: 'tips', o: sp(0, .02, -.06) }), BASEPALM, { d: 400 })]);
  A('food-egg', 4, 'Two H hands tap, then split apart and down, like cracking an egg.', [k(nh('H', 'index', 'down', 'in', { pt: 'middle', o: sp(0, .02, 0) }), h('H', 'space', 'in', 'fwd', SP(sp(.04, -.02, 0)))), k(h('H', 'space', 'down', 'fwd-down', SP(sp(.14, -.06, 0))), 'sym', { d: 300, h: 300 })]);
  A('food-cup', 5, 'C hand sits on the other flat palm.', [k(nh('C', 'palm', 'in', 'fwd', { pt: 'edge', o: sp(0, .08, 0) }), BASEPALM), k(nh('C', 'palm', 'in', 'fwd', { pt: 'edge' }), BASEPALM, { h: 400 })]);

  /* animals */
  A('ani-dog', 5, 'Pat the thigh, then snap the fingers.', [tap(k(h('flat', 'thigh', 'in', 'down', { pt: 'palm', o: sp(.06, .04, 0) }), null, HAPPY), 2, 'up', .06)]);
  A('ani-cat', 5, 'F hand (finger and thumb pinched) pulls out from the cheek like whiskers.', [k(h('F', 'cheek', 'back', 'up', { pt: 'thumb', o: sp(0, -.03, .03) })), k(h('F', 'cheek', 'back', 'up', { pt: 'thumb', o: sp(.14, -.03, .06) }), null, { h: 300 })]);
  A('ani-bird', 5, 'First finger and thumb open and close at the mouth, like a beak.', [alt(k(h('L', 'mouth', 'fwd', 'fwd', { pt: 'knuckles', o: sp(.02, 0, .04) })), k(h('pinch', 'mouth', 'fwd', 'fwd', { pt: 'knuckles', o: sp(.02, 0, .04) })), 2, 160)]);
  A('ani-fish', 5, 'Flat hand wiggles forward, the other hand touching its wrist.', [wig(k(h('flat', 'space', 'in', 'fwd', SP(sp(.06, 0, .05))), h('flat', 'space', 'in', 'fwd', SP(sp(-.06, 0, -.1)))), 'ws', 22, 2, 140)]);
  A('ani-horse', 5, 'H hand at the temple, fingers bend up and down like an ear.', [wig(k(h('H', 'temple', 'fwd', 'up', { pt: 'thumb', o: sp(.02, .02, 0) })), 'wb', 30, 2, 200)]);
  A('ani-cow', 5, 'Y hand, thumb at the temple, twists forward like a horn.', [wig(k(h('Y', 'temple', 'fwd', 'up', { pt: 'thumb', o: sp(0, .03, 0) })), 'fore', 25, 2, 220)]);
  A('ani-pig', 5, 'Flat hand under the chin, fingers flap down.', [wig(k(h('flat', 'chin', 'down', 'in', { pt: 'back', o: sp(.02, -.04, 0) })), 'wb', 30, 2, 200)]);
  A('ani-sheep', 4, 'V hand snips up the other arm, like shearing.', [alt(k(nh('V', 'back', 'in', 'up-in', { pt: 'tips', o: sp(0, .02, -.04) }), BASEDOWN), k(nh('H', 'back', 'in', 'up-in', { pt: 'tips', o: sp(0, .02, -.1) }), BASEDOWN), 2, 200)]);
  A('ani-rabbit', 5, 'H hands on the head bend back and forth like ears.', [wig(k(h('H', 'top', 'back', 'up', { pt: 'knuckles', o: sp(.08, .02, -.02) }), 'sym', HAPPY), 'wb', 30, 2, 200)]);
  A('ani-chicken', 4, 'Beak at the mouth, then peck the other palm.', [alt(k(h('L', 'mouth', 'fwd', 'fwd', { pt: 'knuckles', o: sp(.02, 0, .04) })), k(h('pinch', 'mouth', 'fwd', 'fwd', { pt: 'knuckles', o: sp(.02, 0, .04) })), 1, 160), tap(k(nh('pinch', 'palm', 'down', 'down', { pt: 'thumb' }), BASEPALM), 2, 'up', .05)]);
  A('ani-butterfly', 5, 'Thumbs hooked, hands flap like wings.', [alt(k(h('flatT', 'chest', 'back', 'up-out', { o: sp(-.02, 0, .15), pt: 'thumb' }), 'sym', HAPPY), k(h('flatT', 'chest', 'back', 'up-out', { o: sp(-.02, 0, .15), pt: 'thumb', dwb: 30 }), 'sym', HAPPY), 2, 200)]);
  A('ani-duck', 5, 'Two fingers and thumb snap together at the mouth, like a bill.', [alt(k(h('flatT', 'mouth', 'down', 'fwd', { pt: 'heel', o: sp(0, 0, .04) })), k(h('flat', 'mouth', 'down', 'fwd', { pt: 'heel', o: sp(0, 0, .04) })), 2, 160)]);
  A('ani-mouse', 5, 'First finger brushes across the tip of the nose twice.', [alt(k(h('point', 'nose', 'down', 'in', { pt: 'index', o: sp(.02, 0, .02) })), k(h('point', 'nose', 'down', 'in', { pt: 'index', o: sp(-.02, 0, .02) })), 2, 160)]);
  A('ani-frog', 5, 'Fist under the chin flicks two fingers out.', [tap(k(h('V', 'chin', 'fwd', 'fwd', { pt: 'knuckles', o: sp(0, -.06, .03) })), 2, 'fwd', .08)]);
  A('ani-owl', 5, 'O hands around the eyes twist.', [wig(k(h('O', 'eye', 'back', 'up', { pt: 'thumb', o: sp(0, -.03, .03) }), 'sym', F(.3, 1)), 'fore', 15, 2, 250)]);
  A('ani-bee', 4, 'First finger touches the cheek, then the flat hand brushes it away.', [k(h('point', 'cheek', 'down', 'in', { pt: 'index', o: sp(0, 0, .02) })), k(h('flat', 'cheek', 'back', 'up', { pt: 'palm', o: sp(.06, 0, .05) }), null, { d: 250, h: 300 })]);
  A('ani-spider', 5, 'Clawed hands crossed at the wrists crawl forward.', [wig(k(h('claw', 'space', 'down', 'fwd', SP(sp(-.03, 0, 0))), 'sym'), 'wb', 15, 3, 140)]);
  A('ani-snake', 4, 'Bent V moves forward from the mouth in a wiggly line.', [k(h('Vb', 'mouth', 'down', 'fwd', { o: sp(.02, -.05, .05) })), k(h('Vb', 'space', 'down', 'fwd', SP(sp(.12, .1, .05))), null, { d: 220 }), k(h('Vb', 'space', 'down', 'fwd', SP(sp(.02, .08, .15))), null, { d: 220 })]);
  A('ani-elephant', 5, 'Hand moves down and out from the nose like a trunk.', [k(h('bent', 'nose', 'down', 'fwd', { pt: 'heel', o: sp(0, 0, .02) })), k(h('bent', 'space', 'down', 'fwd-down', { o: sp(.04, .1, .15) }), null, { d: 400 }), k(h('bent', 'space', 'fwd', 'fwd-up', { o: sp(.06, .05, .25) }), null, { d: 300, h: 300 })]);
  A('ani-lion', 5, 'Clawed hand moves back over the head, like a mane.', [k(h('claw', 'forehead', 'down', 'up', { o: sp(.02, .05, .06) }), null, F(-.5, -.8, .8)), k(h('claw', 'top', 'down', 'back', { o: sp(.04, .06, -.08) }), null, { ...F(-.5, -.8, .8), h: 300 })]);
  A('ani-tiger', 5, 'Clawed hands draw stripes outwards across the face.', [k(h('claw', 'cheek', 'back', 'in', { pt: 'tips', o: sp(-.04, 0, .03) }), 'sym', F(-.4, -.8, .6)), k(h('claw', 'cheek', 'back', 'in', { pt: 'tips', o: sp(.1, 0, .03) }), 'sym', { ...F(-.4, -.8, .6), h: 300 })]);
  A('ani-monkey', 5, 'Both hands scratch the sides of the body.', [alt(k(h('claw', 'waist', 'in', 'up', { pt: 'tips', o: sp(0, .1, 0) }), 'sym', F(.8, .6, .4)), k(h('claw', 'waist', 'in', 'up', { pt: 'tips', o: sp(0, .02, 0) }), 'sym', F(.8, .6, .4)), 2, 200)]);
  A('ani-giraffe', 5, 'C hand moves up the neck and high.', [k(h('C', 'neck', 'back', 'in', { o: sp(0, -.04, .04) })), k(h('C', 'spaceHigh', 'back', 'in', { o: sp(.02, .25, -.1) }), null, { d: 600, h: 300 })]);
  A('ani-zebra', 4, 'Four fingers of both hands draw stripes across the chest.', [k(h('four', 'chest', 'back', 'in', { pt: 'tips', o: sp(.18, .05, .03) }), 'sym'), k(h('four', 'chest', 'back', 'in', { pt: 'tips', o: sp(.04, .05, .03) }), 'sym', { d: 300 })]);
  A('ani-bear', 5, 'Arms crossed, clawed hands scratch the chest.', [alt(k(h('claw', 'chest', 'back', 'up-in', { o: sp(-.12, .03, .03) }), 'sym', F(-.2, -.4)), k(h('claw', 'chest', 'back', 'up-in', { o: sp(-.12, -.04, .03) }), 'sym', F(-.2, -.4)), 2, 220)]);
  A('ani-penguin', 5, 'Flat hands held down at the sides, flapping; waddle.', [alt(k(h('flat', 'hip', 'down', 'out', { o: sp(.06, .1, 0) }), 'sym', { body: { turn: 6 } }), k(h('flat', 'hip', 'down', 'out', { o: sp(.06, .1, 0), dwb: 25 }), 'sym', { body: { turn: -6 } }), 2, 280)]);
  A('ani-crocodile', 5, 'Clawed hands open and snap shut like jaws.', [alt(k(h('claw', 'space', 'down', 'fwd', SP(sp(-.02, .14, .05))), h('claw', 'space', 'up', 'fwd', SP(sp(-.02, -.06, .05)))), k(h('claw', 'space', 'down', 'fwd', SP(sp(-.02, .03, .05))), h('claw', 'space', 'up', 'fwd', SP(sp(-.02, -.04, .05)))), 2, 220)]);

  /* home & out */
  A('home-house', 5, 'Flat hands make a roof, then move apart and down for the walls.', [k(h('flat', 'spaceHigh', 'down-in', 'up-in', { pt: 'tips', o: sp(.02, .02, -.04) }), 'sym'), k(h('flat', 'space', 'in', 'up', { o: sp(.2, .05, -.04) }), 'sym', { h: 300 })]);
  A('home-chair', 5, 'Two bent fingers tap twice on two straight fingers of the other hand.', [tap(k(nh('Vb', 'index', 'down', 'fwd', { pt: 'tips', o: sp(0, .01, 0) }), h('H', 'space', 'down', 'fwd', SP(sp(.04, -.04, 0)))), 2, 'up', .04)]);
  A('home-table', 4, 'Forearms stacked flat; the top one pats down twice.', [tap(k(h('flat', 'space', 'down', 'in', SP(sp(.05, .04, .02))), h('flat', 'space', 'down', 'in', SP(sp(.05, -.04, -.02)))), 2, 'up', .04)]);
  A('home-door', 5, 'Flat hands side by side, palms forward; one swings open like a door.', [k(h('flat', 'space', 'fwd', 'up', SP(sp(.03, .05, 0))), 'sym'), k(h('flat', 'space', 'in', 'up', SP(sp(.12, .05, -.1))), h('flat', 'space', 'fwd', 'up', SP(sp(.03, .05, 0))), { d: 300 }), k(h('flat', 'space', 'fwd', 'up', SP(sp(.03, .05, 0))), 'hold', { d: 300 })]);
  A('home-window', 5, 'Flat hands, palms in, one above the other; the top one lifts and closes twice.', [tap(k(nh('flat', 'side', 'back', 'in', { pt: 'edge', o: sp(0, .01, 0) }), h('flat', 'space', 'back', 'in', SP(sp(.06, -.04, 0)))), 2, 'up', .06)]);
  A('home-light', 4, 'Flat O near the head opens downward.', [k(h('flatO', 'headS', 'down', 'fwd', { o: sp(.05, .1, .1) })), k(h('open', 'headS', 'down', 'fwd', { o: sp(.05, .08, .1) }), null, { d: 220, h: 400 })]);
  A('home-telephone', 5, 'Y hand held to the ear and mouth.', [k(h('Y', 'ear', 'back', 'up-in', { o: sp(.05, -.02, .07), pt: 'knuckles' }), null, { h: 700 })]);
  A('home-book', 5, 'Palms together open like a book.', [k(h('flat', 'space', 'in', 'fwd', SP(sp(.02, 0, 0))), 'sym'), k(h('flat', 'space', 'up', 'fwd', SP(sp(.12, -.02, 0))), 'sym', { h: 400 })]);
  A('home-ball', 5, 'Curved hands tap fingertips together, showing a ball.', [tap(k(h('claw', 'space', 'in', 'fwd', SP(sp(.06, 0, 0))), 'sym'), 2, 'out', .04, { both: true })]);
  A('home-key', 5, 'Bent first finger twists in the other palm, like turning a key.', [wig(k(nh('hook', 'palm', 'in', 'fwd', { pt: 'knuckles' }), BASESIDE), 'fore', 45, 1, 300)]);
  A('home-scissors', 5, 'Two fingers open and close like scissors.', [alt(k(h('V', 'space', 'in', 'fwd', SP(sp(.1, .04, 0)))), k(h('H', 'space', 'in', 'fwd', SP(sp(.1, .04, .03)))), 3, 170)]);
  A('home-watch', 4, 'F hand placed on the back of the other wrist.', [k(nh('F', 'heel', 'down', 'down', { pt: 'thumb', o: sp(0, .05, 0) }), h('fist', 'space', 'down', 'fwd-in', SP(sp(.04, -.04, 0))), { h: 600 })]);
  A('home-glasses', 5, 'L-ish fingers frame the eyes.', [k(h('cS', 'eye', 'back', 'in', { pt: 'thumb', o: sp(.02, -.05, .04) }), null, { h: 700 })]);
  A('home-camera', 5, 'Hands hold a camera at the eyes and press the button.', [k(h('L', 'eye', 'in', 'up', { pt: 'thumb', o: sp(.03, -.04, .16) }), 'sym'), tap(k(h('L', 'eye', 'in', 'up', { pt: 'thumb', o: sp(.03, -.04, .16) }), 'hold'), 1, 'down', .02)]);
  A('out-car', 5, 'Hands hold a steering wheel and turn it.', [alt(k(h('fist', 'space', 'in', 'up', SP(sp(.14, .06, 0))), h('fist', 'space', 'in', 'up', SP(sp(.14, -.02, 0)))), k(h('fist', 'space', 'in', 'up', SP(sp(.14, -.02, 0))), h('fist', 'space', 'in', 'up', SP(sp(.14, .06, 0)))), 2, 300)]);
  A('out-aeroplane', 5, 'Hand with thumb, first and little fingers out flies forward and up.', [k(h('ILY', 'space', 'down', 'fwd', SP(sp(.12, 0, -.05)))), k(h('ILY', 'spaceHigh', 'down', 'fwd', SP(sp(.08, .1, .12))), null, { d: 600, h: 300 })]);
  A('out-boat', 5, 'Cupped hands together, bobbing forward.', [k(h('cup', 'space', 'up-in', 'fwd', SP(sp(.04, -.04, -.05))), 'sym'), k(h('cup', 'space', 'up-in', 'fwd', SP(sp(.04, 0, .05))), 'sym', { d: 300 }), k(h('cup', 'space', 'up-in', 'fwd', SP(sp(.04, -.04, .15))), 'sym', { d: 300 })]);
  A('out-bicycle', 5, 'Fists turn like pedals.', [circ(k(h('fist', 'space', 'down', 'fwd', SP(sp(.12, -.04, 0))), 'sym'), .06, 'side', 2)]);
  A('out-school', 5, 'Flat hand claps twice onto the other palm.', [tap(k(nh('flat', 'palm', 'down', 'fwd-in', { pt: 'palm' }), BASEPALM), 2, 'up', .07)]);
  A('out-tree', 5, 'Upright forearm, fingers spread, elbow on the other hand; twist.', [wig(k(h('open', 'spaceHigh', 'fwd', 'up', SP(sp(.02, -.02, 0))), h('flat', 'space', 'down', 'fwd-in', SP(sp(.04, -.12, 0)))), 'fore', 20, 2, 300)]);
  A('out-flower', 5, 'Flat O touches one side of the nose then the other.', [k(h('flatO', 'nose', 'up', 'up', { pt: 'tips', o: sp(.03, -.02, .03) }), null, HAPPY), k(h('flatO', 'nose', 'up', 'up', { pt: 'tips', o: sp(-.04, -.02, .03) }), null, { ...HAPPY, d: 300, h: 300 })]);

  /* weather & time */
  A('time-rain', 5, 'Clawed hands move down twice.', [tap(k(h('claw', 'spaceHigh', 'fwd', 'down', { o: sp(.16, .05, 0) }), 'sym'), 2, 'up', .08, { both: true })]);
  A('time-snow', 5, 'Open hands flutter down slowly.', [wig(k(h('open', 'spaceHigh', 'down', 'fwd', { o: sp(.16, .05, 0) }), 'sym'), 'ws', 12, 1, 250), wig(k(h('open', 'space', 'down', 'fwd', { o: sp(.18, 0, 0) }), 'sym'), 'ws', 12, 1, 300)]);
  A('time-sun', 4, 'First finger draws a circle up high, then a bunched hand opens towards you.', [circ(k(h('point', 'overhead', 'fwd', 'up', { o: sp(.05, -.05, .05) })), .04, 'front', 1), k(h('flatO', 'overhead', 'fwd-down', 'up-in', { o: sp(.05, 0, .05) })), k(h('open', 'overhead', 'fwd-down', 'up-in', { o: sp(.05, -.02, .08) }), null, { d: 250, h: 300 })]);
  A('time-moon', 4, 'C hand (finger and thumb) at the eye moves up.', [k(h('cS', 'eye', 'in', 'up', { pt: 'thumb', o: sp(.04, -.02, .05) })), k(h('cS', 'overhead', 'in', 'up', { o: sp(.06, -.05, .05) }), null, { h: 300 })]);
  A('time-time', 5, 'First finger taps the back of the other wrist.', [tap(k(nh('hook', 'heel', 'down', 'down', { pt: 'index', o: sp(0, .05, 0) }), h('fist', 'space', 'down', 'fwd-in', SP(sp(.04, -.04, 0)))), 2, 'up', .04)]);
  A('time-tomorrow', 5, 'Thumb at the side of the chin moves forward.', [k(h('thumb', 'cheek', 'in', 'fwd', { pt: 'thumb', o: sp(.02, -.03, .03) })), k(h('thumb', 'cheek', 'in', 'fwd', { pt: 'thumb', o: sp(.04, -.03, .15) }), null, { h: 300 })]);
  A('time-yesterday', 5, 'Thumb at the side of the chin moves back towards the ear.', [k(h('thumb', 'cheek', 'in', 'back', { pt: 'thumb', o: sp(.0, -.04, .04) })), k(h('thumb', 'ear', 'in', 'back', { pt: 'thumb', o: sp(.03, -.03, .03) }), null, { h: 300 })]);
  A('time-night', 5, 'Bent hand arcs down over the other forearm.', [k(nh('bent', 'back', 'down', 'fwd-in', { pt: 'heel', o: sp(.06, .06, -.05) }), BASEDOWN), k(nh('bent', 'back', 'down', 'down', { pt: 'heel', o: sp(.0, .03, .03) }), BASEDOWN, { d: 400, h: 300 })]);

  /* colours & describing */
  A('desc-red', 5, 'First finger brushes down the lips.', [k(h('point', 'mouth', 'back', 'up', { pt: 'index', o: sp(0, .03, .03) })), k(h('point', 'mouth', 'back', 'up', { pt: 'index', o: sp(0, -.05, .04) }), null, { h: 300 })]);
  A('desc-blue', 5, 'B hand (flat) twists back and forth.', [wig(k(h('flat', 'space', 'back', 'up', SP(sp(.12, .1, 0)))), 'fore', 30, 2, 200)]);
  A('desc-green', 5, 'G hand (finger and thumb) shakes.', [wig(k(h('cS', 'space', 'back', 'up', SP(sp(.12, .1, 0)))), 'fore', 30, 2, 160)]);
  A('desc-yellow', 5, 'Y hand shakes.', [wig(k(h('Y', 'space', 'back', 'up', SP(sp(.12, .1, 0)))), 'fore', 30, 2, 160)]);
  A('desc-black', 5, 'First finger draws across the forehead.', [k(h('point', 'forehead', 'down', 'in', { pt: 'side', o: sp(.06, 0, .02) })), k(h('point', 'forehead', 'down', 'in', { pt: 'side', o: sp(-.06, 0, .02) }), null, { d: 300, h: 300 })]);
  A('desc-white', 5, 'Open hand on the chest pulls away into a bunched hand.', [k(h('open', 'chest', 'back', 'in', { pt: 'palm', o: sp(0, 0, .02) })), k(h('flatO', 'chest', 'back', 'in', { o: sp(0, 0, .15) }), null, { h: 300 })]);
  A('desc-brown', 4, 'Flat hand slides down the cheek.', [k(h('flat', 'cheek', 'in', 'up', { pt: 'side', o: sp(.02, .03, .02) })), k(h('flat', 'cheek', 'in', 'up', { pt: 'side', o: sp(.02, -.07, .02) }), null, { h: 300 })]);
  A('desc-orange-colour', 5, 'Fist at the mouth squeezes open and closed.', [alt(k(h('C', 'mouth', 'in', 'up', { o: sp(.02, -.03, .06) })), k(h('fist', 'mouth', 'in', 'up', { o: sp(.02, -.03, .06) })), 2, 200)]);
  A('desc-clean', 5, 'Flat hand wipes across the other flat palm.', [k(nh('flat', 'palm', 'down', 'fwd', { pt: 'palm', o: sp(0, .01, -.05) }), BASEPALM), k(nh('flat', 'palm', 'down', 'fwd', { pt: 'palm', o: sp(0, .01, .08) }), BASEPALM, { d: 300, h: 300 })]);
  A('desc-dirty', 5, 'Fingers wiggle under the chin.', [wig(k(h('open', 'chin', 'down', 'in', { pt: 'tips', o: sp(.04, -.05, .02) }), null, F(-.7, -.6)), 'ws', 12, 3, 120)]);
  A('desc-strong', 4, 'Make a fist and show your muscle.', [k(h('fist', 'shoulder', 'back', 'up', { o: sp(.05, .1, .12) }), null, F(.8, .2)), k(h('fist', 'shoulder', 'back', 'up', { o: sp(.06, .14, .08) }), null, { ...F(.8, .2), h: 400 })]);
  A('desc-same', 4, 'Y hand moves side to side between you and the other person.', [alt(k(h('Y', 'space', 'down', 'fwd', SP(sp(.02, 0, 0)))), k(h('Y', 'space', 'down', 'fwd', SP(sp(.16, 0, 0)))), 2, 220)]);
  A('desc-different', 5, 'First fingers crossed, then pulled apart.', [k(h('point', 'space', 'fwd', 'up', SP(sp(-.02, 0, 0))), 'sym'), k(h('point', 'space', 'fwd', 'up', SP(sp(.2, 0, 0))), 'sym', { d: 300, h: 300 })]);
  A('desc-new', 4, 'Curved hand scoops across the other palm.', [k(nh('cup', 'palm', 'up', 'in', { pt: 'back', o: sp(.06, .02, 0) }), BASEPALM), k(nh('cup', 'palm', 'up', 'in', { pt: 'back', o: sp(-.06, .06, 0) }), BASEPALM, { d: 300, h: 300 })]);

  /* numbers */
  const NUM = (id, conf, desc, hs) => A(id, conf, desc, [k(h(hs, 'space', 'back', 'up', SP(sp(.12, .1, 0))), null, { h: 700 })]);
  NUM('num-one', 5, 'First finger up, palm facing you.', 'point'); NUM('num-two', 5, 'Two fingers (V), palm facing you.', 'V'); NUM('num-three', 5, 'Thumb, first and middle fingers up.', 'three'); NUM('num-four', 5, 'Four fingers up, thumb tucked.', 'four'); NUM('num-five', 5, 'All five fingers spread.', 'open');
  NUM('num-six', 5, 'Thumb touches the little finger; other three fingers up.', 'six'); NUM('num-seven', 5, 'Thumb touches the ring finger.', 'seven'); NUM('num-eight', 5, 'Thumb touches the middle finger.', 'eight'); NUM('num-nine', 5, 'Thumb touches the first finger.', 'nine');
  A('num-ten', 5, 'Thumb up, given a small shake.', [wig(k(h('thumb', 'space', 'in', 'up', SP(sp(.12, .1, 0)))), 'fore', 15, 2, 160)]);

  /* corrections after independent review */
  A('q-who', 4, '', [alt(k(h('L', 'chin', 'in', 'up', { pt: 'thumb', o: sp(.01, -.01, .03) }), null, Q), k(h('hook', 'chin', 'in', 'up', { pt: 'thumb', o: sp(.01, -.01, .03) }), null, Q), 2, 160)]);
  A('feel-angry', 4, '', [k(h('claw', 'tummy', 'back', 'up', { o: sp(.08, 0, .06) }), 'sym', F(-.8, -1)), k(h('claw', 'chest', 'back-up', 'up', { o: sp(.16, .12, .12) }), 'sym', { ...F(-.8, -1), d: 250, h: 400 })]);
  A('desc-strong', 4, '', [k(h('fist', 'shoulder', 'back', 'up', { o: sp(-.02, -.02, .1) }), 'sym', F(.6, -.2)), k(h('fist', 'shoulder', 'back', 'up-out', { o: sp(.1, -.1, .12) }), 'sym', { ...F(.6, -.2), d: 300, h: 400 })]);
  A('home-light', 4, '', [k(h('flatO', 'overhead', 'down', 'fwd-in', { o: sp(-.02, 0, 0) })), k(h('open', 'overhead', 'down', 'fwd-in', { o: sp(-.02, -.02, 0) }), null, { d: 220, h: 400 })]);
  A('act-run', 4, '', [wig(k(h('L', 'space', 'down', 'fwd', SP(sp(.02, 0, .06))), h('L', 'space', 'down', 'fwd', SP(sp(.02, -.02, -.02)))), 'wb', 15, 3, 120)]);
})(typeof window !== 'undefined' ? window : global);
