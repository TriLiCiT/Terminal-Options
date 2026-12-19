# Command Galaxy

An interactive guide to Linux, Arch, WSL and Git commands. Every command line is split into colour-coded parts, and each part is explained. This version is a jungle at night where everything glows: commands hang as blooms on vines, spores drift up the screen, and every click strikes lightning.

The page scrolls from top to bottom: the decoder and its colour key, the jungle map, then the field guide.

- **Decoder:** type any command, or pick one from the Examples menu, and watch it split into colours. Hover a part (or tap it on a phone) and its explanation lights up in the same colour. Click a command, option or operator to open its page. The colour key is a seven-petal flower beside the decoder (on narrower screens it folds into a slim strip of seven glowing pills): point at a colour to light it up in the decoder, click it to keep it lit.
- **Jungle map:** two canopy vines, Terminal on top and Git below. Every family of commands hangs down as a vine (big families split into strands), and each command glows on it as a bloom: everyday commands near the canopy and brightest, deep ones down at the tips. Zoom in and tiny green buds appear: a command's options. Tap a bloom and its options sprout around it; tap one to read its full explanation right on the map.
- **Field guide:** big neon cards for every command, grouped by family, with a light trail that runs round a card when you point at it. Search, use the Show menu to filter by how often you'd use a command, jump straight to a family from the Families menu, and mark commands as learned to light up their blooms. Each command's page slides out from the side, with chips at the top to jump to its overview, real-life use, example, options and pro tip.
- **Search everything:** press `/` or `Ctrl K` (or the Search button) for a palette that finds commands and options together. Try `rebase`, `-r`, or a command with an option like `tar -x`. Arrow keys move, Enter opens.
- **Quick menu:** the glowing button in the corner blooms into Surprise me, Search, Play, jump to the Terminal or Git vine, and spores on or off.
- **Deep dives everywhere:** in every colour key, in the decoder and in the examples, parts that have a full explanation get a Deep dive button. Stacked letters like `-czvf` get one explanation per letter.
- **Play:** "Decode it" hides the colours, and you click the part a question asks for. In "Which command?" you read a real-life story with the command's name hidden, then pick the command.

Every click fires a pulsar, a lightning strike and a few leaves in the colour of what you clicked. With reduced motion turned on in your system settings, the effects calm down to one soft ring and the spores stand still.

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
├── fonts/              Fraunces, Figtree, JetBrains Mono (self-hosted, with licences)
└── js/
    ├── shell-data.js   68 terminal commands and their options
    ├── shell-about.js  an in-depth explanation for every terminal command
    ├── shell-options-deep.js  an in-depth explanation for every terminal option
    ├── git-data.js     186 Git commands
    ├── git-about.js    an in-depth explanation for every Git command
    ├── git-options.js  Git options, actions and argument hints
    ├── git-options-deep.js  an in-depth explanation for every Git option
    ├── anatomy.js      the colour-coding engine
    ├── fx.js           spores, fireflies, and the pulsar, lightning and leaves on every click
    ├── galaxy.js       the jungle map
    ├── app.js          decoder, map, field guide, command page, search, quick menu, games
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

trilicit.live shows this repo on its public Learn page. You don't copy anything into the site.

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

The map, the guide and the colour coding all pick up changes automatically.
