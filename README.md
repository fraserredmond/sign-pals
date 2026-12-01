# Sign Pals

A family app for learning and practising key signs. A 3D character (clay, robot, animal, wooden toy, knitted doll, monster, superhero, festive friend, dinosaur, fruit, bug, sea creature, fairy-tale and people-who-help-us…) shows each sign, there's a tracker for which signs are known and which ones the rest of us can read, and nineteen games (or a random one). Games played more than five times move to the front of the Games page.

Tap the character picture at the top to change character and background. The **Favourites** tab remembers the last 4 characters that were actually used (signed at least 2 different words), so ones you just clicked past while browsing don't fill it up. The three icons next to the filter on the Signs page switch the word list between cards, a compact list, or words only.

## Opening it

- **On the laptop:** double-click `index.html`. Everything runs in the browser, with no internet needed apart from the rounded fonts (they fall back to normal fonts offline).
- **On a phone or tablet (GitHub Pages):**
  1. Create a repository on GitHub and push this folder to it (`git init`, `git add .`, `git commit`, `git push`).
  2. In the repository on GitHub, go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
  3. After a minute the site is at `https://<your-username>.github.io/<repository-name>/`. Open it on the phone and use **Add to Home Screen**. It then works like an app, offline too.
  4. When you publish changes, bump `VERSION` in `sw.js` so phones pick up the new files.

**Privacy:** free GitHub Pages sites come from public repositories, so nothing personal is kept in the app's files. Which signs your family knows lives in each browser. To copy it to another device, unlock grown-up mode, go to **Settings → Back up and move → Copy our-words code**, and paste the code on the other device (**Add to this device** or **Replace this device's list**). Each device keeps its own copy, so copy again after changes. **Download backup** still saves everything, including settings and sign changes.

Data (ticks, notes, sign changes, stickers, settings) is saved in the browser on each device. Use **Settings → Download backup** now and then.

## Grown-up lock

The app always opens **locked**. Watching signs, choosing a character and playing games all work, but ticks, notes, sign edits and settings can't be changed. Tap the padlock at the top and answer the sum, or the PIN if you've set one in Settings. It locks again after 15 minutes without use.

## Name signs and the alphabet

The Alphabet topic has the BSL two-handed fingerspelling letters. A name you add as a word, such as `Isaac (I)` or just `I`, automatically uses that letter's sign.

## Other versions of a sign

Some words have a second version, for example Mummy and Daddy with the thumb on the chin or forehead. Unlock, open the word, and pick the version used at home. Games and the word list then use it.

## Review mode (this computer only)

`js/admin.js` turns on a **Review** tab. It's listed in `.gitignore`, so it never goes to GitHub. In grown-up mode, Review lets you:
- step through every sign (← and → keys, space to play)
- show each pose on its own
- turn on auto-advance
- open the online dictionaries for the current sign
- mark each sign right, wrong or not sure, with a note

**Copy my review notes** gives a list you can paste to Claude to fix the signs. Delete `js/admin.js` to hide the tab.

## Checking a sign elsewhere

In grown-up mode each sign links to SignBSL and BSL SignBank, plus a video search. For US signs the links are SignASL, Lifeprint and a video search.

## Other sign languages

UK and US signs are included. Auslan, NZSL, ISL, LSF and DGS appear in Settings, but choosing one shows a message asking people to email **sign-pals@f.redmond.email**.

## Personal sign sets

Choose **Personal** under Sign language in Settings to make your own version of the signs, for example to match the signing a child's school uses (such as Makaton).

1. **Download template**: every sign as plain JSON that explains its own format, so an AI assistant can work with it. Each sign has a `checked` flag.
2. Give it to an AI assistant with the source (for example sign drawings) and the instruction from step 5. The AI sets `checked` to true on each sign it compares, rewrites the ones that differ, and returns only the signs it compared.
3. **Upload** the reply. The app checks every value, lists anything it can't use (you can paste the problems back to the AI), and sorts the signs into **changed** (turned into animations on the device) and **checked, no change** (only marked as checked). Anything left out keeps the original sign.

The personal set then appears next to UK and US. Words it doesn't cover use the UK (or US) sign. In grown-up mode a small green tick marks signs that have been checked for the personal set, and the sign's details say whether it was changed or matched; the tick never shows for the built-in UK and US signs. Sets are kept in the browser and included in backups. Signs adjusted with "Adjust sign" while it's chosen are kept separately on that device.

**Moving a set between devices:** use **Download backup** on one device and **Restore from file** on the other (Settings → Grown-ups). This copies everything, including the personal set and Our words. Sets are kept in the browser and in backups, never in the app's files.

**Makaton:** choose **Personal** under Sign language in Settings. The numbered steps there cover joining Makaton as a Premium member, downloading the sign drawings (150 files per calendar month, so it takes 3 months), and asking an AI to turn them into a personal set to upload.

**For the developer:** `private/` (git-ignored) can hold a set written in the same notation as `js/signs-uk.js`; `node tools/build-personal.js` turns `private/personal-src.js` (changed signs plus a `checked` list of signs that already match) into an importable `private/<name>.json` and a preview copy for `tools/preview-sheet.html?lang=personal`.

Some signing systems' pictures, videos and descriptions are copyright. Keep a set built from them for your own family's use.

## What's where

| Path | What it is |
|---|---|
| `index.html` | The app page |
| `css/app.css` | Styles (light and dark themes) |
| `js/app.js` | Storage, settings, sign browser, word tracker, sign editor, character picker |
| `js/personal.js` | Personal sign sets: download instructions, check and animate uploaded sets |
| `js/games.js` | The nineteen games, plus Random |
| `js/stage.js` | The 3D stage: lighting, backgrounds, camera views, playback |
| `js/characters.js` | The 15 character types × 5 variants, skin tones, outfit colours |
| `js/skeleton.js` | The shared skeleton, handshapes, body landmarks and pose maths |
| `js/words.js` | The word list (UK and US labels, pictures, levels) |
| `js/signs-src.js` | The little language signs are written in |
| `js/signs-uk.js` | UK sign descriptions (BSL-based) |
| `js/signs-uk-review.js` | The independent second check of every UK sign: confidence and notes |
| `js/signs-asl.js` | US (ASL) sign descriptions |
| `js/signs-asl-review.js` | The independent check of the US signs |
| `js/solver.js` | Turns a description (handshape, place, palm and finger direction) into arm angles |
| `js/signs-compiled.js` | Generated keyframes the app actually plays. Don't edit by hand |
| `js/admin.js` | Turns on the Review tab on this computer. **Not committed to git** |
| `manifest.webmanifest`, `sw.js`, `icons/` | Lets phones install the app and use it offline |
| `vendor/three.min.js` | three.js r128 (MIT licence) for the 3D drawing |
| `tools/compile-signs.js` | Rebuilds `signs-compiled.js` after editing sign files |
| `tools/preview-*.html` | Contact sheets for checking signs and characters by eye |
| `docs/` | Licences and sources, and the confidence list for every sign |

## Changing or adding signs

Small fixes are easiest in the app: pick a sign, tap **Adjust sign**, and move the hand or use the sliders. Those changes are saved on the device and in backups.

To change the built-in signs for everyone, edit `js/signs-uk.js` (or `signs-asl.js`) and rebuild:

```
npm install three@0.128.0
node tools/compile-signs.js            # everything (about a minute)
node tools/compile-signs.js --only fam-mummy,need-drink
```

Then open `tools/preview-sheet.html?ids=fam-mummy,need-drink` in a browser to check them.

A sign is a list of key poses. Each pose says, for each hand: the handshape, where it is (a body landmark such as `chin`, `chest` or `space`, or a point on the other hand), which way the palm faces, and which way the fingers point. See the comments at the top of `js/signs-src.js`.

## Accuracy

Every sign has a confidence rating (shown in the app) and many have notes. Anything below "fairly sure" should be checked against your child's school, their speech and language therapist, or BSL SignBank. If they sign it differently, use their version and adjust the sign in the app.
