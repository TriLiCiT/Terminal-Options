# Command Galaxy

An interactive guide to Linux, Arch, WSL and Git commands. Every command line is split into colour-coded parts, and each part is explained. There's also a zoomable star map and two games.

- **Decoder:** type any command and watch it split into colours. Hover a part (or tap it on a phone) and its explanation lights up in the same colour. Click a command, option or operator to open its page.
- **Star map:** the map has two galaxies, Terminal and Git. Each family of commands is a constellation, and the brighter the star, the more often you'll use that command. Zoom in and green moons appear: those are the command's options. Click a star and its options orbit it as planets you can click.
- **Guide:** every command has an in-depth explanation, a real-life use and a colour-decoded example. Option cards show a one-line summary, and you open one for its deep dive: the full explanation, a decoded example and a real use. Expand all opens every card at once, and the app remembers your choice. Search the guide, filter it by how often you'd use each command, and mark commands as learned to light up their stars on the map.
- **Deep dives everywhere:** in every colour key, in the decoder and in the examples, parts that have a full explanation get a Deep dive button. Stacked letters like `-czvf` get one explanation per letter.
- **Planet pop-outs:** on the star map, clicking a planet opens that option's full explanation right on the map. Step through the planets with the arrows, or open the option in the guide. On phones it slides up from the bottom.
- **Play:** "Decode it" hides the colours, and you click the part a question asks for. In "Which command?" you read a real-life story with the command's name hidden, then pick the command.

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
├── fonts/              Orbitron, Exo 2, JetBrains Mono (self-hosted, with licences)
└── js/
    ├── shell-data.js   68 terminal commands and their options
    ├── shell-about.js  an in-depth explanation for every terminal command
    ├── shell-options-deep.js  an in-depth explanation for every terminal option
    ├── git-data.js     186 Git commands
    ├── git-about.js    an in-depth explanation for every Git command
    ├── git-options.js  Git options, actions and argument hints
    ├── git-options-deep.js  an in-depth explanation for every Git option
    ├── anatomy.js      the colour-coding engine
    ├── fx.js           starfield, pulsars and lightning on every click
    ├── galaxy.js       the star map
    └── app.js          decoder, guide, drawer, games
```

The app has no build step and no outside requests, so it runs under a strict Content-Security-Policy (`script-src 'self'`).

## Try it on your computer

The fonts don't load when you open `index.html` straight from the file system, so serve the folder instead:

```bash
cd Terminal-Options
python -m http.server 8080
```

Then open http://localhost:8080.

If Python isn't installed, run `npx serve .` (this needs Node.js).

## Put it on trilicit.live

Everything under `public/` is served at `/static/` before the sign-in check, so the guide is public as soon as you copy it in.

**1. Copy the folder into the site's repo**

```bash
cp -r Terminal-Options ~/trilicit.live/public/
```

After the next deploy, it lives at `https://trilicit.live/static/Terminal-Options/`.

**2. Optional: give it a nicer address, `/learn`**

In `server.js`, add these lines right after the `/sitemap.xml` route. They must sit above the `// ---------- everything below needs a signed-in member ----------` block.

```js
// Command Galaxy: a public Terminal and Git guide at /learn
app.use('/learn', (req, res, next) => { publicHeaders(res); next(); },
  express.static(path.join(here, 'public', 'Terminal-Options'), { maxAge: '1h' }));
```

`publicHeaders` lets search engines and AI tools index the guide. The rest of the site stays `noindex`. Express automatically redirects `/learn` to `/learn/`, which keeps the relative links working.

**3. Ship it**

```bash
cd ~/trilicit.live
git add public/Terminal-Options server.js
git commit -m "Add Command Galaxy terminal and Git guide at /learn"
git push
```

Hostinger redeploys from GitHub. If auto-deploy is off, open the Node.js app in hPanel and click **Redeploy**.

**4. Check it**

Open `https://trilicit.live/learn/`, then press `Ctrl` + `Shift` + `R` to skip the cache.

**If something's off**

- **You see the login page:** the `/learn` lines sit below the sign-in block. Move them up.
- **The page is unstyled:** open `https://trilicit.live/learn/` with the trailing slash. If that works, link to it that way.
- **404:** check that the folder is at `public/Terminal-Options` and the name matches exactly, capitals included.

The guide holds nothing private: no keys, passwords or addresses. Learned progress and game scores live only in each visitor's own browser (localStorage).

## Adding or editing commands

- **Terminal:** add a stop to a constellation in `js/shell-data.js`. The comment at the top of that file explains every field.
  - Options are `[flag, short name, explanation, value it takes or null, example, real use]`.
  - The longer "What it does" text lives in `js/shell-about.js`, keyed by command name.
  - Each option's full explanation lives in `js/shell-options-deep.js`, under the command name and then the option exactly as written in `shell-data.js`. If one is missing, the guide falls back to the short explanation.
- **Git:** commands live in `js/git-data.js`, their "What it does" explanations in `js/git-about.js` and their options in `js/git-options.js` under `GIT_OPTIONS['name']`. Each option's full explanation lives in `js/git-options-deep.js`, under the subcommand and then the option, spelled exactly as in `git-options.js`.

The map, the guide and the colour coding all pick up changes automatically.
