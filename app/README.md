# GGROBAR iOS app

A [Capacitor](https://capacitorjs.com) 8 shell: a native iPhone app whose whole screen is a web view showing the game,
which is bundled inside the app. The game itself stays in the folder above, unchanged; `build-web.mjs` copies it into
`www/` and swaps the Google Fonts links for the fonts in `fonts/` (Gaegu, SIL Open Font License; Mountains of Christmas, Apache
License 2.0; Latin subsets). So the app works offline and makes no network requests, which keeps the App Store privacy answer
"Data Not Collected" accurate.

## Settings

- Bundle ID `com.braickish.ggrobar`, version 1.0 (build 1). Change both in Xcode (target App > General).
- iPhone (portrait only) and iPad (any orientation, and split screen: the board follows the window). Status bar hidden.
  The header pads below the notch / Dynamic Island and the board above the home bar (`env(safe-area-inset-*)` in
  style.css). On an iPad the board uses the game's wide-screen layout.
- The app's wording differs from the website's in a few places (`APP_WORDS` in `build-web.mjs`; the user's call,
  2026-12-02, for App Store Guideline 5.2): the title card and the sleigh's hit words don't spell out the song title.
  The build stops if any of those texts can't be found, or if the song title is left anywhere in the copy.
- Icon: `store/icon-1024.png` (`ios/App/App/Assets.xcassets/AppIcon.appiconset`). Launch screen: plain night blue
  (#141b3f), the game's own background, so the title card fades in without a flash.
- `ITSAppUsesNonExemptEncryption` is false, so App Store Connect doesn't ask the export-compliance question each upload.
- The best score and the sound setting are saved in the web view's localStorage, which iOS keeps with the app (cleared only if it's deleted).

## Build and run (needs a Mac with Xcode)

1. Install Xcode from the Mac App Store and open it once to install the iOS simulator.
2. In this folder: `npm install`, then `npm run sync` (copies the game into the Xcode project), then `npm run open`.
3. In Xcode, pick an iPhone simulator and press Run. To run on a real iPhone, plug it in, choose it, and in
   target App > Signing & Capabilities pick your team (a free Apple ID works for your own phone).
4. Run `npm run sync` again after every change to the game.

## Upload to the App Store

1. Join the Apple Developer Program, then in Xcode > Signing & Capabilities choose that team.
2. In App Store Connect, create the app with the same bundle ID.
3. In Xcode choose "Any iOS Device (arm64)", then Product > Archive, then Distribute App > App Store Connect. The
   build appears in App Store Connect (and TestFlight) after processing.
4. Raise the build number (target App > General > Build) for each upload.

## Check on a phone before submitting

- Sound starts after the first tap, and the ring/silent switch mutes it (normal for games).
- Nothing is cut off by the notch, Dynamic Island or home bar.
- Swipes and taps move Grandma at once; holding a finger down doesn't pop up the iOS magnifier or a text menu.
- Quitting and reopening keeps the best score and the sound setting.
- On an iPad: turn it both ways, and try it in split screen.
