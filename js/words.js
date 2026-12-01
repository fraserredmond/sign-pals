/* Sign Pals – the word list. Ids match the earlier tracker so ticks carry across.
   Format per word: "Label:level[*][|US label][|picture]". level 1–8, A = additional, X = extra. * = everyday need. */
(function (G) {
  'use strict';
  const CATS = [
    ['fam', 'Family & people', 'Mummy:1|Mommy|👩,Daddy:1||👨,Brother:1||👦,Sister:1||👧,Baby:2||👶,Boy:2||👦,Girl:2||👧,Man:2||👨,Lady:2|Woman|👩,Friend:4||🤝,Children:4||🧒,Teacher:4||🧑‍🏫,Name:4||🏷️,People:A||👥,Grandma:X||👵,Grandad:X|Grandpa|👴,Doctor:5||🩺,Nurse:5||🧑‍⚕️,Police officer:5||👮,Firefighter:5||🧑‍🚒'],
    ['talk', 'Hello & manners', 'Hello:1*||👋,Goodbye:1||👋,Good morning:1||🌅,Please:1*||🙏,Thank you:1||😊,Yes:1*||✅,No:1*||❌,OK:1||👌,Sorry:3||😔,Good:1||👍,Bad / naughty:1||👎'],
    ['need', 'Needs & wants', 'More:1*||➕,Toilet:1*|Toilet / bathroom|🚽,Drink:1*||🥤,Eat:1*||🍽️,Help:5*||🆘,Stop:5*||✋,Want:5*||🙋,Like:5*||💖,Finished:6*||🏁,Again:7*||🔁,Wait:X*||⏳,Tired:X*||😴,Pain / hurts:A*||🤕,Ill:A*|Sick|🤒,Sick:A*|Throw up|🤮,Medicine:A||💊,Hungry:8*||😋,Thirsty:8*||💧,Hot:2||🥵,Cold:2||🥶,Bed:1||🛏️,Home:1||🏠'],
    ['feel', 'Feelings', 'Happy:5*||😀,Sad:5*||😢,Angry:5*||😠,Frightened:5*|Scared|😨,Worried:8*||😟,Calm:5||😌,Love:5||❤️,Nice:6||🙂,Kind:6||🤗,Clever:5|Smart|🧠,Argue:5||🗯️'],
    ['q', 'Questions & little words', 'What:1||❓,Where:1*||🧭,Who:6||🙋,Which:6||👉,When:7||🕰️,How:7||🤔,Why:8||❔,I:1||👆,Me:1||👆,You:1||👉,My:3||🫵,Mine:3||🫵,Your:3||👉,We:4||👨‍👩‍👧,They:4||👥,And:2||➕,But:5||↔️,Here:1||⬇️,There:1||➡️,In:4||📥,On:4||🔝,Under:4||⬇️,Up:3||⬆️,Down:3||⬇️,Now:3||⏰,Big:3||🐘,Little:3||🐭,A lot:6||🔢,Some:7||🤏'],
    ['act', 'Doing things', 'Come:1||🫴,Go:1||🚶,Look:1||👀,See:1||👁️,Sit:1||🪑,Stand up:1||🧍,Get up:1||🌄,Give:1||🎁,Wash:1||🧼,Bath:1||🛁,Shower:1||🚿,Play:4*||🧸,Read:4||📖,Write:4||✍️,Draw:4||🖍️,Paint:4||🎨,Colour in:4|Color in|🖍️,Sing:4||🎤,Cook:4||🍳,Make:4||🛠️,Build:4||🧱,Cut:4||✂️,Think:4||💭,Know:4||💡,Work:4||💼,Run:3||🏃,Walk:3||🚶,Jump:3||🦘,Swim:3||🏊,Climb:3||🧗,Kick:3||⚽,Ride a bike:3||🚲,Fall over:3||🤸,Throw:5||🥏,Catch:5||🤲,Carry:5||📦,Listen:6||👂,Hear:6||👂,Talk:6||🗣️,Ask:6||🙋,Bring:6||🫴,Start:6||▶️,Forget:6||🤷,Buy:7||🛒,Save:7||🐷,Dance:8||💃,Find:8||🔍,Choose:8||☝️,Remember:8||🧠,Understand:8||💡,Win:8||🏆,Brush teeth:A||🪥,Brush hair:A||💇,Get dressed:A||👕,Get undressed:A||🩳,Open:A||📂,Close:A||📁'],
    ['food', 'Food & drink', 'Biscuit:1|Cookie|🍪,Dinner:1||🍽️,Food:1||🍲,Water:1||💧,Bread:2||🍞,Butter:2||🧈,Cake:2||🍰,Milk:2||🥛,Juice:2||🧃,Tea:2||🍵,Coffee:2||☕,Egg:2||🥚,Jam:2|Jelly|🍓,Ice cream:2||🍦,Yoghurt:2|Yogurt|🥣,Rice:2||🍚,Sugar:2||🍬,Cup:2||☕,Plate:2||🍽️,Spoon:2||🥄,Fork:2||🍴,Knife:2||🔪,Apple:3||🍎,Banana:3||🍌,Orange:3||🍊,Chocolate:3||🍫,Crisps:3|Chips|🥔,Sweets:3|Candy|🍬,Cheese:A||🧀,Chips:A|Fries|🍟,Pizza:A||🍕,Pasta:A||🍝,Sandwich:A||🥪,Sausages:A||🌭,Soup:A||🥣,Cereal:A||🥣,Fruit:A||🍇,Vegetables:A||🥕,Potato:A||🥔,Meat:A||🥩,Chicken (food):A||🍗,Fish (food):A||🐟,Burger:A||🍔,Salad:A||🥗'],
    ['ani', 'Animals', 'Dog:2||🐶,Cat:2||🐱,Bird:2||🐦,Fish:3||🐟,Horse:3||🐴,Cow:3||🐮,Pig:3||🐷,Sheep:3||🐑,Rabbit:3||🐰,Chicken:3||🐔,Butterfly:3||🦋,Duck:X||🦆,Mouse:X||🐭,Frog:X||🐸,Owl:X||🦉,Bee:X||🐝,Spider:X||🕷️,Snake:X||🐍,Hamster:X||🐹,Guinea pig:X||🐹,Goat:X||🐐,Donkey:X||🫏,Elephant:X||🐘,Lion:X||🦁,Tiger:X||🐯,Monkey:X||🐵,Giraffe:X||🦒,Zebra:X||🦓,Bear:X||🐻,Penguin:X||🐧,Crocodile:X||🐊,Dinosaur:X||🦕,Whale:X||🐳,Shark:X||🦈,Dolphin:X||🐬,Squirrel:X||🐿️,Fox:X||🦊,Hedgehog:X||🦔'],
    ['home', 'Home & things', 'House:1||🏠,Chair:1||🪑,Table:1||🪵,Door:2||🚪,Window:2||🪟,Light:2||💡,TV:2||📺,Telephone:2|Phone|📞,Book:2||📕,Ball:2||⚽,Doll:2||🪆,Teddy:2||🧸,Bricks:2|Blocks|🧱,Box:4||📦,Key:4||🔑,Cupboard:4||🗄️,Paper:4||📄,Pen:4||🖊️,Pencil:4||✏️,Picture:4||🖼️,Scissors:4||✂️,Bag:5||👜,Money:5||💷,Letter:5||✉️,Watch:5||⌚,Clothes:A||👕,Kitchen:A||🍳,Bedroom:A||🛏️,Bathroom:A||🛁,Sitting room:A|Living room|🛋️,Towel:A||🧺,Soap:A||🧼,Toothbrush:A||🪥,Hairbrush:A||🪮,Glasses:A||👓,Wheelchair:A||🦽,iPad / tablet:X||📱,Computer:8||💻,Music:8||🎵,Camera:8||📷,Photo:8||🖼️,Mirror:8||🪞,Balloon:8||🎈,Present:8||🎁'],
    ['out', 'Out & about', 'Car:1||🚗,Bus:1||🚌,Train:3||🚆,Aeroplane:3|Airplane|✈️,Boat:3||⛵,Bicycle:3||🚲,School:4||🏫,Outside:4||🌳,Sand:4||🏖️,Shop:5|Store|🏪,Supermarket:5||🛒,Garden:5|Yard|🌷,Road:5||🛣️,Town:6||🏘️,Cinema:6|Movies|🎬,Holiday:6|Vacation|🧳,Sea:6|Ocean|🌊,Countryside:6||🌄,Tree:2||🌳,Flower:2||🌸,Party:8||🎉,Birthday:8||🎂,Park:X||🏞️,Swimming pool:X||🏊,Playground:X||🛝,Beach:X||🏖️'],
    ['time', 'Weather & time', 'Sun:7||☀️,Rain:7||🌧️,Snow:7||❄️,Wind:7||🌬️,Moon:7||🌙,Stars:7||⭐,Sky:7||🌌,Day:7||🌞,Night:7||🌃,Today:7||📅,Tomorrow:7||➡️,Yesterday:7||⬅️,Time:5||⏰,Early:7||🐓,Late:7||⌛,Saturday:7||6️⃣,Sunday:7||7️⃣,Always:7||♾️,Before:7||⏪,After:7||⏩'],
    ['desc', 'Colours & describing', 'Red:6||🔴,Blue:6||🔵,Green:6||🟢,Yellow:6||🟡,Black:6||⚫,White:6||⚪,Brown:6||🟤,Orange (colour):6|Orange (color)|🟠,Clean:2||✨,Dirty:2||🟫,Fast:5||⚡,Slow:5||🐢,Heavy:5||🏋️,Soft:5||☁️,Easy:5||👌,Difficult:5|Hard|🧗,Strong:5||💪,New:6||🆕,Old:6||👴,Same:6||🟰,Different:6||🔀,Beautiful:6||🌺,Careful:7||⚠️'],
    ['num', 'Numbers', 'One:7||1️⃣,Two:7||2️⃣,Three:7||3️⃣,Four:7||4️⃣,Five:7||5️⃣,Six:7||6️⃣,Seven:7||7️⃣,Eight:7||8️⃣,Nine:7||9️⃣,Ten:7||🔟'],
    ['abc', 'Alphabet', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => l + ':X||🔤').join(',')]
  ];
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const WORDS = [], CAT = {};
  CATS.forEach(([id, name, list]) => {
    CAT[id] = name;
    list.split(',').forEach(t => {
      const [a, us, pic] = t.split('|'); const [gb, lv] = a.split(':');
      WORDS.push({ id: id + '-' + slug(gb), cat: id, gb, us: us || gb, pic: pic || '', lv: lv.replace('*', ''), need: lv.includes('*') });
    });
  });
  const api = { CATS: CATS.map(c => ({ id: c[0], name: c[1] })), CAT, WORDS, slug };
  G.WORDS = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : global);
