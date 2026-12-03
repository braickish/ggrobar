# GGROBAR: App Store listing (draft, 2026-12-02)

Everything App Store Connect asks for, with Apple's character limits. The images are in this folder;
`node tools/store/capture.mjs icons | icon [v] | shots | ipad` re-renders them (headless Chrome; it serves the repo
itself; run `cd app && node build-web.mjs` first, because the screenshots show the app's copy of the game).

In the app and on this page, nothing spells out the song title (the user's call, 2026-12-02, for Guideline 5.2):
GGROBAR stays as the name, and the website keeps its own wording.

## App information

| Field | Text | Limit |
|---|---|---|
| Name | GGROBAR: Save Grandma | 21 / 30 |
| Subtitle | A Christmas Eve Walk Home | 25 / 30 |
| Bundle ID | com.braickish.ggrobar | |
| SKU | ggrobar | |
| Primary category | Games, with subcategories Family and Casual (secondary category: Games > Arcade, optional) | |
| Age rating | Most likely 9+: see "Age rating" below | |
| Copyright | 2026 Braickish | |
| Price | Free (no ads, no in-app purchases) | |

## Promotional text (168 / 170, can be changed any time without a review)

Grandma's walking home on Christmas Eve, and the streets are busy! Dodge cars, sleds, moose and one fast sleigh, hop the ice floes, and get her home before she freezes.

## Keywords (96 / 100, comma separated, no spaces)

```
holiday,xmas,santa,sleigh,reindeer,snow,winter,crossing,road,hop,arcade,family,kids,granny,dodge
```

(Words already in the name and subtitle, like christmas, grandma, walk and home, are left out: Apple already
searches those. No other game's name: Apple rejects keywords that name other apps.)

## Description

It's Christmas Eve, the party's over, and Grandma has a long, snowy walk home. Only you can get her there safely!

Swipe or tap to move her one step at a time, past everything that's out on the busiest night of the year.

HOLLY LANE
Cars, vans and kids on e-bikes zoom down the streets. Carolers stop to sing, dogs stop to sniff, and if a trash can starts to rattle, a raccoon is about to burst out.

THE SLEDDING HILL
Everyone's racing down the hill. Weave between the sleds and the pine trees.

THE FROZEN POND
Ride the ice floes across the water, watch out for the cracked ones, and mind the skaters.

THE WOODS
Bunnies hop, deer freeze then dash, foxes trot, and the moose is slow but very, very wide.

LOOK OUT FOR THE SLEIGH
When you hear sleigh bells and see a red glow at the side of a row, Santa's sleigh is about to swoop right through it. Get Grandma out of the way!

KEEP HER WARM
The cold meter runs down as she walks, and only fills up again at the warming hut. Grab a glass of eggnog to warm her up and double your points (it makes her a little wobbly on her feet, too).

Pick up her reading glasses, a fruitcake and the presents falling from the sky for points. Get her home, then try the next Christmas Eve: faster, busier, and with even more sleigh.

MADE FOR FAMILIES
- A hand-drawn storybook look, with all the art and sound made just for this game
- Easy to pick up, hard to put down
- Getting hit is cartoonish: Grandma flattens like a pancake, freezes into an ice cube or turns into a snowman, then dusts herself off
- No ads, no in-app purchases, no accounts
- No data collected

## Screenshots (iPhone 6.3", 1206 x 2622, the required set)

`screenshots/iphone-6.3-1..6.png`. App Store Connect asked for this size as the required iPhone set for Comet's Cocoa
(2026-12-01), so upload these first.

| # | Caption | Subline | Scene |
|---|---|---|---|
| 1 | Get Grandma home | A long, snowy walk on Christmas Eve | Holly Lane: carolers, dogs, e-bikes |
| 2 | Look out for the sleigh! | A red glow means it's coming your way | The sleigh swooping through a street |
| 3 | Dodge the sleds | Sleds racing down the hill | The sledding hill |
| 4 | Hop across the pond | Ride the ice floes, mind the skaters | The frozen pond, the warming hut behind |
| 5 | Through the woods | Deer, foxes and one very big moose | The woods |
| 6 | Home for Christmas! | Then next year, a little faster | The last road, Grandma's house ahead |

## Screenshots (iPhone 6.9", 1320 x 2868, optional)

`screenshots/iphone-6.9-1..6.png`: the same six.

## Screenshots (iPad 13", 2064 x 2752, required because the app runs on iPad)

`screenshots/ipad-13-1..6.png`: the same six scenes and captions, in the iPad layout. Apple scales them down for
smaller iPads.

## Product page header (3840 x 1646, 21:9, optional)

`header-3840.png`: a snowy night: the GGROBAR title with "Save Grandma on Christmas Eve", the sleigh crossing the
moon, and below, Grandma walking past carolers to her house (lights on, smoke from the chimney). Drawn with the
game's own art (`tools/store/header.html`, `node tools/store/capture.mjs header`). The title, sleigh and Grandma
stay in the middle for the App Store's per-device crops; the edges are trees and snow.

## App icon

`icon-1024.png` (in the Xcode icon set too): the GGROBAR title in the game's font over the sleigh crossing the
moon, with Grandma walking home below (option 5, the user's pick, 2026-12-03: option 3 with the title added; the
others are in `icon-options/`). Re-render with `node tools/store/capture.mjs icon 5`.
1024 x 1024, square, no transparency (Apple rounds the corners).

## Age rating

Answer the questionnaire as the game really is:

- **Cartoon or Fantasy Violence: Infrequent/Mild.** Grandma gets flattened by cars and the sleigh, splooshes into the
  pond and freezes, always cartoonishly, with no blood or injury shown. Lane-crossing games like this are usually rated
  9+ for exactly this. Answering "None" risks a rejection or a forced re-rating.
- **Alcohol, Tobacco or Drug Use or References: None.** Eggnog is shown as a glass of milk (🥛), the game calls it
  only "eggnog", and nothing says it has alcohol in it. Her veering steps after a glass are the one hint. If you'd
  rather be extra careful, answer Infrequent/Mild here, which raises the rating, or rename it in the app (for example
  "hot cocoa", with a sugar-rush wobble) through `APP_WORDS` in `app/build-web.mjs`.
- Everything else: None. No web access, chat, user content, purchases, gambling, contests or ads.

## Privacy

- App Privacy ("nutrition label"): **Data Not Collected**. The best score and the sound setting are saved only on
  the device.
- Privacy policy URL: https://braickish.com/ggrobar/privacy.html. Support URL: https://braickish.com/ggrobar/support.html.

## Steps to launch (yours, in App Store Connect and Xcode)

It's a Christmas game and today is December 2: review usually takes a day or two, but a rejection and resubmission
can add several more. Submitting this week leaves room for that.

1. **Register the App ID** at developer.apple.com > Certificates, IDs & Profiles > Identifiers > +: App IDs, App,
   Explicit, `com.braickish.ggrobar`, description "GGROBAR". (Xcode can also do it on the first archive.)
2. **Create the app record** in App Store Connect > Apps > +: New App: iOS, name "GGROBAR: Save Grandma", English (U.S.),
   the bundle ID above, SKU `ggrobar`, Full Access.
3. **Archive and upload** (`app/README.md` has the commands): `cd app && npm run sync`, then in Xcode pick
   "Any iOS Device", Product > Archive, Distribute App > App Store Connect > Upload.
4. **TestFlight on a real iPhone** (and an iPad if you have one): check the list in `app/README.md`.
5. **Fill in the version page:** the texts above, the screenshots (6.3" and iPad 13"), the build, the age rating,
   App Privacy ("Data Not Collected"), the support and privacy URLs, and the review notes from `store/review-notes.md`
   (with a screen recording link: Apple asked Comet's Cocoa for one).
6. **Submit for review.** Choose "Automatically release this version" so it goes live the moment it's approved.
