# Terminal / GIT Journey (Command Galaxy)

An interactive guide to Linux, Arch, WSL and Git commands, built as a deck of spell cards forged in a volcano. Every command is a collectible holo card. Every command line can be split into colour-coded parts, and each part is explained. Embers rise off the lava, every click strikes sparks, and opening a card casts its spell.

The page scrolls from top to bottom: the forge (a featured card), the anvil (the decoder and its runes), then the collection.

- **Spell cards:** every command is a card.
  - Its **rarity** says how often you'd use it: common (copper) for everyday, rare (teal foil) for handy, legendary (gold holo) for the deep cuts.
  - Its family gives it an **element**: fire, lightning, frost, arcane, earth or wind. The card art is a sigil drawn from its name, with one rune tick round the ring per option.
  - The gem in the corner shows how many options it takes. Point at a card and it tilts toward you while the foil catches the light.
  - **Click a card to flip it:** the back lists its options (tap one to read it in full), with buttons to read the whole spell or to forge it (mark it as learned, which stamps the maker's mark on it).
- **The forge:** a card fresh off the anvil at the top. Press "Draw a card" for another.
- **The anvil:** type any command, or pick one from the Examples menu, and watch it split into colours. Press Enter to bring the hammer down.
  - Hover a part (or tap it on a phone) and its explanation lights up in the same colour. Click a command or operator to open its card's page, or an option, value or argument to open it in the guide.
  - The colour key is seven **runes**: point at one to light up every part with that job, click it to keep it lit.
- **The collection:** a binder with up to 12 cards a page.
  - Each family is a **pack**. Turn the pages with the arrows, or jump to a pack from the Packs menu.
  - Switch between the Terminal and Git decks. Filter by rarity (or hide the cards you've forged), or search. Search results get their own pages, best matches first.
- **A card's page:** "Read the full spell" (or clicking a command) opens its full page: what it does, a real-life use, a decoded example, every option with a deep dive, and a pro tip. Chips at the top jump to each part. "Find its card" takes you to the card in the binder.
  - On a desktop (1100 pixels wide and up) it opens as a big window over the page, with the story and example on the left and the options on the right, each scrolling on its own. Click outside it or press Escape to close it. The text grows on bigger screens.
  - On smaller screens it slides in from the side, and on phones it fills the screen.
- **The guide:** one big window with three tabs: Commands, Options and Arguments. Open it from "Commands" or "Options & args" in the top bar or the quick menu, or click any green option, teal value or violet argument in any command line (the anvil, a card's page, an example).
  - **Commands:** all 254, grouped by family, with a Terminal/Git switch and a search. Each page has what the command does, its own actions and arguments, a real-life use, a decoded example with its colour key, every option (each one opens on the Options tab), the pro tip, the rest of its family and the official docs. You can mark it as forged or open its card from there. Inside the guide, clicking a command in an example opens its page in the guide; everywhere else it opens the card.
  - **Options:** all 218 spellings, A to Z. Each page explains what the option does in the command you clicked it in (with its deep dive and a decoded example), then every other command that uses the same letters, and warns you when they mean different things (`-r` is "reverse" in `ls` but "recursive" in `cp`). Stacked letters like `-czvf` get a chip per letter; clicking a value opens the option it belongs to.
  - **Arguments:** 27 kinds, in five groups: files and folders, text and values, Git (branch, remote, hash, `HEAD~2`, `a..b`, tag), other machines (URL, `user@host`, `host:path`) and job placeholders. Each says what this one is here, what the kind is, how to write it, decoded examples, what to watch out for and related kinds.
  - Search it, switch tabs, go Back, or open the command's card from any page. Option and argument pages link back to "All about" each command. On a phone the list and the page take turns on the full screen.
- **Search everything:** press `/` or `Ctrl K` (or the Search button) for a palette that finds cards and options together. Try `rebase`, `-r`, or a command with an option like `tar -x`. Arrow keys move, Enter opens.
- **Quick menu:** the glowing hammer in the corner opens Random card, Play, the Terminal or Git deck, the Commands and Options & args guides, and embers on or off. (Search is the button in the top bar, or press `/`.)
- **Deep dives everywhere:** in the anvil and in every example, parts that have a full explanation get a Deep dive button. Stacked letters like `-czvf` get one explanation per letter.
- **Play:** "Decode it" hides the colours, and you click the part a question asks for. In "Which command?" you read a real-life story with the command's name hidden, then pick the command.

**Effects:**
- Every click is a hammer strike: pulsar rings, a crackle of lightning and sparks that arc and fall.
- Casting a card plays its element: flames, bolts, frost shards, a magic circle, flying rock or a whirlwind.
- With reduced motion turned on in your system settings, it all calms down to one soft ring and the embers stand still.

## The colour key

| Colour | Part | Example |
|---|---|---|
| Orange | Command | `ls`, `git`, `sudo` |
| Yellow | Subcommand or action | `commit`, `start` |
| Green | Option | `-l`, `--all` |
| Teal | Value an option needs | `644`, `"message"` |
| Violet | Argument | `file.txt`, `origin` |
| Pink | Operator | `|`, `>`, `&&` |
| Grey | Comment | `# note` |

## Files

```
Terminal-Options/
├── index.html          the page (no inline scripts)
├── css/app.css         all styles
├── fonts/              Grenze Gotisch, Alegreya Sans, JetBrains Mono (self-hosted, with licences)
└── js/
    ├── shell-data.js   68 terminal commands and their options
    ├── shell-about.js  an in-depth explanation for every terminal command
    ├── shell-options-deep.js  an in-depth explanation for every terminal option
    ├── git-data.js     186 Git commands
    ├── git-about.js    an in-depth explanation for every Git command
    ├── git-options.js  Git options, actions and argument hints
    ├── git-options-deep.js  an in-depth explanation for every Git option
    ├── anatomy.js      the colour-coding engine (also names the kind of every argument)
    ├── args-guide.js   the 27 kinds of argument: what each is, how to write it, examples, pitfalls
    ├── fx.js           embers, the hammer strike on every click, and each element's spell
    ├── cards.js        the spell cards: rarity, element, sigil art, front and back
    ├── codex.js        the big guide: Commands, Options and Arguments tabs
    ├── app.js          featured card, anvil and runes, collection binder, card pages, search, quick menu, games
    └── native.js       Android app only: the Back button (does nothing on the web)
```

The web page has no build step and no outside requests, so it runs under a strict Content-Security-Policy (`script-src 'self'`).

These files only build the Android app (see "Android app" below):

```
├── .github/workflows/android.yml  GitHub builds the APK on every push
├── android/                Android project (Capacitor)
├── assets/                 icon and splash pictures, drawn by scripts/make-icon-sources.mjs
├── scripts/build-www.mjs   copies the page into www/ for the app
├── capacitor.config.json   app id, name and colours
└── package.json            Capacitor and the build commands
```

## Try it on your computer

The fonts don't load when you open `index.html` straight from the file system, so serve the folder instead:

```bash
cd Terminal-Options
python -m http.server 8080
```

Then open http://localhost:8080.

If Python isn't installed, run `npx serve .` (this needs Node.js).

## On trilicit.live

trilicit.live shows this repo on its public Learn page. This version is the `spell-forge` branch: `https://trilicit.live/learn/terminal-options/spell-forge/`. You don't copy anything into the site.

- **Every branch is a version.** Push a branch and it appears at `https://trilicit.live/learn/` within about three minutes, or straight away if the GitHub webhook is set up. Delete a branch and its version disappears.
- **`main` is the main version,** at `https://trilicit.live/learn/terminal-options/`.
- **The Command Galaxy link** (`https://trilicit.live/learn/command-galaxy/`) opens the `command-galaxy` branch if there is one, and `main` otherwise.
- **Each branch has its own address:** `https://trilicit.live/learn/terminal-options/<branch>/`.

Keep these so a branch works on the site:

- `index.html` at the top of the repo. Without it, the site opens the first HTML page it finds.
- Folder and file names in the same case as the links in the page (`css/app.css`, not `CSS/app.css`). Windows ignores case, but the server doesn't, so a wrong capital means a missing file there.
- Relative links (`css/app.css`, not `/css/app.css`), so every branch finds its own files.

Pages on the site run in a sandbox, so they can't see members' sign-ins. Because of that, learned progress and game scores aren't saved between visits there. They are saved when you run the guide on your own computer.

The guide holds nothing private: no keys, passwords or addresses.

## Android app

Command Galaxy is also an Android app. It works offline, and unlike the trilicit.live version it keeps your learned commands and game scores.
GitHub builds it on every push and puts it on the repo's Releases page.

**Install it**

1. On your Android phone, open https://github.com/TriLiCiT/Terminal-Options/releases/download/app-main/Command-Galaxy.apk
2. Open the downloaded file. The first time, Android asks you to allow installs from your browser ("Install unknown apps"): allow it, go back and tap **Install**.
3. If Play Protect warns that it doesn't recognise the developer, tap **More details**, then **Install anyway**. It says this about every app that doesn't come from the Play Store.

**Every branch is its own app.** Push a branch and its build appears as the release `app-<branch>`, with the file `Command-Galaxy-<branch>.apk`. It installs beside the main app, named "CG <branch>". Delete the branch and its release is deleted too.

**Set up your signing key (once)**

Android only installs a new version over an old one when both are signed with the same key. Until you add a key, GitHub makes debug builds: they work, but you have to uninstall the old one before installing a new one (which also clears your progress).

In WSL (Arch), make the key. `keytool` comes with Java:

```bash
sudo pacman -S --needed jdk-openjdk
cd ~
keytool -genkeypair -v -keystore command-galaxy.keystore -storetype PKCS12 \
  -alias commandgalaxy -keyalg RSA -keysize 4096 -validity 10000 \
  -dname "CN=TriLiCiT, O=trilicit.live"
base64 -w0 command-galaxy.keystore > keystore-base64.txt
```

`keytool` asks for a password twice. Pick a long one and save it in your password manager.

Then add two secrets on GitHub: **Terminal-Options > Settings > Secrets and variables > Actions > New repository secret**.

- `ANDROID_KEYSTORE_BASE64`: everything in `keystore-base64.txt`
- `ANDROID_KEYSTORE_PASSWORD`: the password

Or, with the GitHub CLI:

```bash
gh secret set ANDROID_KEYSTORE_BASE64 -R TriLiCiT/Terminal-Options < keystore-base64.txt
gh secret set ANDROID_KEYSTORE_PASSWORD -R TriLiCiT/Terminal-Options
rm keystore-base64.txt
```

Back up `command-galaxy.keystore` somewhere safe, outside this repo (`.gitignore` keeps it out of Git anyway). Without it, later builds can't update the app on your phone.

Then open **Actions > Android app > Run workflow**, or push anything. Uninstall the debug build once before installing the first signed one. From then on, each new version installs over the last.

**If an update won't install** ("App not installed" or "conflicts with an existing package"), the new build was signed with a different key than the one on your phone. Uninstall the app and install the new APK.

**If the signing key won't open**, the build's "Check the signing key opens" step fails and says which part is wrong.

1. Check the key and password on your computer: `keytool -list -keystore ~/command-galaxy.keystore`, then type the password. If it lists `commandgalaxy, ..., PrivateKeyEntry`, both are fine.
2. Set both secrets again from that same file, straight from the terminal (nothing to copy and paste):

   ```bash
   base64 -w0 ~/command-galaxy.keystore | gh secret set ANDROID_KEYSTORE_BASE64 -R TriLiCiT/Terminal-Options
   gh secret set ANDROID_KEYSTORE_PASSWORD -R TriLiCiT/Terminal-Options
   gh workflow run android.yml -R TriLiCiT/Terminal-Options
   ```

3. If `keytool -list` rejects the password on your own computer too, the password is lost. Make a new key (the steps above), set both secrets, and uninstall the app once.

If the message says the key uses PBMAC1 (a format only newer Java can read), make the key again with `-J-Dkeystore.pkcs12.macAlgorithm=HmacPBESHA256` added to the `keytool -genkeypair` command.

**Build it on your own computer** (optional; needs Node.js 24, JDK 21 and the Android SDK, or Android Studio):

```bash
npm install
npm run android:sync          # copies the page into the Android project
cd android && ./gradlew assembleDebug
```

The APK lands in `android/app/build/outputs/apk/debug/`. To change the icon, edit `scripts/make-icon-sources.mjs`, then run `node scripts/make-icon-sources.mjs && npm run android:icons`.

## Adding or editing commands

- **Terminal:** add a stop to a constellation in `js/shell-data.js`. The comment at the top of that file explains every field.
  - Options are `[flag, short name, explanation, value it takes or null, example, real use]`.
  - The longer "What it does" text lives in `js/shell-about.js`, keyed by command name.
  - Each option's full explanation lives in `js/shell-options-deep.js`, under the command name and then the option exactly as written in `shell-data.js`. If one is missing, the guide falls back to the short explanation.
- **Git:** commands live in `js/git-data.js`, their "What it does" explanations in `js/git-about.js` and their options in `js/git-options.js` under `GIT_OPTIONS['name']`. Each option's full explanation lives in `js/git-options-deep.js`, under the subcommand and then the option, spelled exactly as in `git-options.js`.

The cards, the binder and the colour coding all pick up changes automatically. A new family gets its element from `FAMILY_ELEMENT` in `js/cards.js` (arcane if it isn't listed).
