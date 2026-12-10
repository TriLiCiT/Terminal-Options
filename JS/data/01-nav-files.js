/* 🧭 Navigation + 📁 Files & Folders */

TO.add({
  id: 'pwd', name: 'pwd', cat: 'nav', level: 'core',
  summary: 'Print the full path of the folder you are standing in.',
  syntax: 'pwd [-L | -P]',
  about: 'pwd stands for "print working directory". Every shell has a current directory, and every relative path you type (like docs/notes.txt) is resolved against it. When a prompt only shows the last folder name, or you have jumped around with cd -, pwd is the quickest way to get your bearings. The shell keeps the answer in the $PWD variable, so pwd is effectively echo "$PWD" with an option to resolve symlinks.',
  opts: [
    { f: '-L', l: '--logical', grp: 'mode', t: 'Show the path as you walked it (keep symlinks)', d: 'The default. If you cd\'d into a symbolic link called ~/proj that points at /mnt/c/Users/you/projects, pwd -L prints ~/proj-style path through the link (/home/you/proj). It reports the route you took, not where the bytes really live.', ex: 'pwd -L' },
    { f: '-P', l: '--physical', grp: 'mode', t: 'Resolve every symlink to the real location', d: 'Follows every symlink in the path and prints the true, physical directory. Use it in scripts when you need the real path, for example before computing relative paths, or in WSL when a link points into /mnt/c and you need to know that you are actually on the Windows drive (which is much slower for heavy file work).', ex: 'pwd -P' }
  ],
  examples: [
    { c: 'pwd', d: 'Where am I right now?' },
    { c: 'cd "$(pwd -P)"', d: 'Jump to the real folder behind any symlinks you followed.' }
  ],
  demo: { c: 'pwd', out: '/home/trillicit/projects/Terminal-Options' },
  tips: ['In scripts, prefer "$PWD" (no subprocess) or "$(pwd -P)" when you need the resolved path.', 'Your prompt can show the full path too: PS1=\'\\w \\$ \' in ~/.bashrc.'],
  related: ['cd', 'ls', 'ln'],
  quiz: [{ q: 'You followed a symlink and need the REAL folder path for a script.', a: 'pwd -P', wrong: ['pwd -L', 'ls -P', 'cd -P'] }]
});

TO.add({
  id: 'cd', name: 'cd', cat: 'nav', level: 'core',
  summary: 'Change the current directory.',
  syntax: 'cd [-L | -P] [DIRECTORY]',
  operand: { ph: 'DIRECTORY', v: '~/projects' },
  about: 'cd is a shell builtin, not a program. It has to be: a separate program could only change its own directory and then exit. cd moves the shell itself, so every command afterwards runs from the new place. With no argument it takes you home. It understands a handful of special targets that save a lot of typing once they are in your fingers.',
  opts: [
    { f: '~', sub: true, grp: 'target', t: 'Go home', d: 'The tilde expands to your home directory (/home/you). cd with no argument does the same thing. ~otheruser goes to another user\'s home.', ex: 'cd ~' },
    { f: '-', sub: true, grp: 'target', t: 'Go back to the previous directory', d: 'Swaps you with $OLDPWD, the folder you were in before the last cd, and prints where you landed. Run it twice to bounce back and forth between two folders: perfect for flipping between a project and its config.', ex: 'cd -' },
    { f: '..', sub: true, grp: 'target', t: 'Up one level', d: '.. is a real directory entry that every folder has, pointing at its parent. Chain them: cd ../.. goes up two levels, cd ../sibling goes up and over.', ex: 'cd ../..' },
    { f: '-P', grp: 'mode', t: 'Resolve symlinks while moving', d: 'Physical mode: cd follows symlinks to their real destination and $PWD shows the real path. Handy when a linked folder\'s .. would otherwise take you somewhere surprising.', ex: 'cd -P ~/proj' },
    { f: '-L', grp: 'mode', t: 'Keep symlinks in the path (default)', d: 'Logical mode: the path keeps the link name, and .. goes back up through the link the way you came in, not to the real parent.', ex: 'cd -L ~/proj' }
  ],
  examples: [
    { c: 'cd', d: 'Home, from anywhere.' },
    { c: 'cd -', d: 'Toggle between your last two folders.' },
    { c: 'cd /mnt/c/Users/Trili/OneDrive/Documents', d: 'WSL: hop onto the Windows C: drive.' },
    { c: 'mkdir -p new/app && cd $_', d: 'Make a folder and step into it ($_ = last argument of the previous command).' }
  ],
  demo: { c: 'cd ~/projects && cd - ', out: '/home/trillicit' },
  tips: ['Set CDPATH=".:~:~/projects" in ~/.bashrc and cd Terminal-Options works from anywhere.', 'shopt -s autocd lets you type a folder name alone to cd into it.', 'Paths with spaces need quotes: cd "My Folder".'],
  warn: 'cd into /mnt/c in WSL is fine for browsing, but run npm installs and builds inside your Linux home: it is many times faster.',
  related: ['pwd', 'ls', 'pushd'],
  quiz: [{ q: 'You keep switching between two folders. Fastest way back to the last one?', a: 'cd -', wrong: ['cd ..', 'cd ~', 'cd back'] }]
});

TO.add({
  id: 'ls', name: 'ls', cat: 'nav', level: 'core',
  summary: 'List what is inside a directory.',
  syntax: 'ls [OPTION]... [FILE]...',
  operand: { ph: 'FILE', v: '' },
  about: 'ls lists directory contents, and its options control three things: WHAT is shown (hidden files, folder itself vs contents), HOW MUCH detail (names only vs permissions, owner, size, date) and in WHICH ORDER (name, time, size, extension). Short flags combine freely, which is why you see ls -lah everywhere: long + all + human sizes. Reading the -l output is a core skill: the first column is the file type and permissions, then the link count, owner, group, size, modification time and name.',
  opts: [
    { f: '-l', t: 'Long format: one file per line with details', d: 'Shows permissions (-rwxr-xr-x), hard link count, owner, group, size in bytes, last modification time and name. The very first character is the type: - file, d directory, l symlink. This is the view you use to answer "who owns this?", "can I run it?" and "when did it change?".', ex: 'ls -l' },
    { f: '-a', l: '--all', grp: 'hidden', t: 'Show hidden files (names starting with .)', d: 'Unix hides any name starting with a dot: .bashrc, .git, .env. -a shows them all, including the special entries . (this folder) and .. (the parent).', ex: 'ls -a ~' },
    { f: '-A', l: '--almost-all', grp: 'hidden', t: 'Hidden files, minus . and ..', d: 'Same as -a but skips the two always-present entries, so the list contains only real items. Nicer in scripts and when counting files.', ex: 'ls -A' },
    { f: '-h', l: '--human-readable', t: 'Sizes like 4.0K, 12M, 1.3G', d: 'Only has an effect with -l or -s. Turns 13421772 into 13M. Uses powers of 1024; add --si for powers of 1000 (what disk vendors use).', ex: 'ls -lh' },
    { f: '-t', grp: 'sort', t: 'Sort by modification time, newest first', d: 'Puts the most recently changed files at the top. Combine with -r to put the newest at the bottom, right above your prompt, so you do not have to scroll: ls -ltr is a classic for log folders.', ex: 'ls -lt' },
    { f: '-S', grp: 'sort', t: 'Sort by size, largest first', d: 'Great for finding what is eating space in one folder. Add -r for smallest first, and -h so sizes are readable.', ex: 'ls -lhS' },
    { f: '-X', grp: 'sort', t: 'Sort alphabetically by extension', d: 'Groups .css with .css, .js with .js. GNU only (not on macOS).', ex: 'ls -lX' },
    { f: '-v', grp: 'sort', t: 'Natural sort of numbers (file2 before file10)', d: 'Normal sorting is character by character, so file10 comes before file2. -v treats number runs as numbers, which is what humans expect for episodes, versions and photos.', ex: 'ls -v' },
    { f: '-r', l: '--reverse', t: 'Reverse whatever sort order is active', d: 'Flips name, time or size sorting. On its own it gives Z to A.', ex: 'ls -ltr' },
    { f: '-R', l: '--recursive', t: 'List subfolders too, all the way down', d: 'Walks every subdirectory and prints a section for each. It gets huge fast: for a picture of structure use tree, and for searching use find.', ex: 'ls -R src' },
    { f: '-d', l: '--directory', t: 'Show the folder itself, not its contents', d: 'ls -l folder lists what is inside; ls -ld folder shows the folder\'s own permissions and owner. Also useful with globs: ls -d */ lists only directories.', ex: 'ls -ld /var/log' },
    { f: '-1', t: 'One name per line', d: 'Forces a single column. This is already what happens when output goes to a pipe, but -1 makes it explicit and readable on screen.', ex: 'ls -1' },
    { f: '-F', l: '--classify', t: 'Append a type marker: / * @ |', d: 'Adds / after folders, * after executables, @ after symlinks and | after pipes, so you can tell types apart without color.', ex: 'ls -F' },
    { f: '-i', l: '--inode', t: 'Show inode numbers', d: 'Every file is really an inode number; names just point at it. Two names with the same inode are hard links to the same data. Useful when debugging links or deleting a file with an unprintable name.', ex: 'ls -li' },
    { f: '--color', arg: 'WHEN', v: 'auto', t: 'Color by file type: always, auto, never', d: 'auto colors only when printing to a terminal. Use --color=always when piping into less -R so colors survive. Most distros alias ls to ls --color=auto already.', ex: 'ls --color=always | less -R' },
    { f: '--group-directories-first', t: 'Folders listed before files', d: 'Keeps the sort order you chose but puts all directories at the top, like a file manager. A favorite to bake into an alias.', ex: 'ls -lh --group-directories-first' },
    { f: '--time-style', arg: 'STYLE', v: 'long-iso', t: 'Date format: full-iso, long-iso, iso, +FORMAT', d: 'The default date switches between "Mar 4 14:02" and "Mar 4 2023" depending on age, which is awful for scripts and sorting. long-iso always prints 2026-03-04 14:02.', ex: 'ls -l --time-style=long-iso' }
  ],
  examples: [
    { c: 'ls -lah', d: 'Everything, with details and readable sizes. The everyday default.' },
    { c: 'ls -ltr /var/log', d: 'Newest logs at the bottom, right above your prompt.' },
    { c: 'ls -lhS | head', d: 'The 10 biggest files here.' },
    { c: 'ls -d */', d: 'Only the directories.' }
  ],
  demo: { c: 'ls -lah', out: 'total 28K\ndrwxr-xr-x 5 trillicit trillicit 4.0K Dec 10 03:20 .\ndrwxr-xr-x 9 trillicit trillicit 4.0K Dec  9 22:14 ..\ndrwxr-xr-x 8 trillicit trillicit 4.0K Dec 10 03:18 .git\n-rw-r--r-- 1 trillicit trillicit  132 Dec  9 22:15 .gitignore\ndrwxr-xr-x 2 trillicit trillicit 4.0K Dec 10 03:19 CSS\ndrwxr-xr-x 3 trillicit trillicit 4.0K Dec 10 03:19 JS\n-rw-r--r-- 1 trillicit trillicit 6.1K Dec 10 03:20 index.html' },
  tips: ['Add to ~/.bashrc: alias ll=\'ls -lah --group-directories-first\'', 'Never parse ls output in scripts (spaces and newlines in names break it). Use globs (for f in *) or find instead.', 'Fancy replacement: eza (sudo pacman -S eza) adds icons and git status.'],
  related: ['tree', 'find', 'stat', 'du'],
  quiz: [
    { q: 'Show every file including dotfiles, with sizes like 4.0K.', a: 'ls -lah', wrong: ['ls -R', 'ls -lS', 'ls -1'] },
    { q: 'A log folder: list newest last so it is just above your prompt.', a: 'ls -ltr', wrong: ['ls -lt', 'ls -lS', 'ls -lX'] },
    { q: 'See the permissions of the folder itself, not its contents.', a: 'ls -ld folder', wrong: ['ls -la folder', 'ls -R folder', 'stat -c folder'] }
  ]
});

TO.add({
  id: 'tree', name: 'tree', cat: 'nav', level: 'handy',
  summary: 'Draw a folder and everything under it as a tree.',
  syntax: 'tree [OPTION]... [DIRECTORY]...',
  operand: { ph: 'DIRECTORY', v: '.' },
  about: 'tree recursively lists a directory using line-drawing characters, so you can see a project\'s shape at a glance. It is not installed by default on Arch (sudo pacman -S tree) or Ubuntu (sudo apt install tree). It shines in READMEs, bug reports and when you are getting to know an unfamiliar repo.',
  opts: [
    { f: '-L', arg: 'LEVEL', v: '2', t: 'Only go N levels deep', d: 'The most important tree flag. Without it, a project with node_modules prints for minutes. -L 2 shows top-level folders and one level inside them.', ex: 'tree -L 2' },
    { f: '-a', t: 'Include hidden files', d: 'Like ls -a: shows .git, .env, .github and friends. Combine with -I ".git" so the git internals do not flood the output.', ex: 'tree -a -I .git' },
    { f: '-d', t: 'Directories only', d: 'Hides files and draws just the folder skeleton: the clearest view of how a project is organized.', ex: 'tree -d -L 3' },
    { f: '-I', arg: 'PATTERN', v: "'node_modules|.git'", t: 'Ignore names matching a pattern', d: 'Skips anything matching the wildcard pattern. Separate several with |. Essential for JS projects.', ex: "tree -I 'node_modules|dist'" },
    { f: '-P', arg: 'PATTERN', v: "'*.js'", t: 'Only show files matching a pattern', d: 'The opposite of -I: list only matching files (folders still show so the tree makes sense). Add --prune to drop folders that end up empty.', ex: "tree -P '*.css' --prune" },
    { f: '-h', t: 'Human-readable sizes next to each file', d: 'Shows [4.0K] style sizes. Use --du to make folder sizes include everything inside them.', ex: 'tree -h --du -L 1' },
    { f: '-f', t: 'Print the full path of each item', d: 'Instead of just the name, each line shows the path from the starting folder. Handy for copy-pasting paths.', ex: 'tree -f -L 2' },
    { f: '--gitignore', t: 'Respect .gitignore files', d: 'Newer versions (2.0+) can skip everything your .gitignore already ignores: the cleanest view of what is actually in the repo.', ex: 'tree --gitignore' },
    { f: '-J', t: 'Output as JSON', d: 'Machine-readable output you can pipe into jq or a script. There is also -X for XML.', ex: 'tree -J -L 1 | jq' }
  ],
  examples: [
    { c: "tree -L 2 -I 'node_modules|.git'", d: 'The perfect project overview.' },
    { c: 'tree -d', d: 'Folder skeleton only.' }
  ],
  demo: { c: 'tree -L 2', out: '.\n├── CSS\n│   └── terminal.css\n├── JS\n│   ├── app.js\n│   └── data\n├── README.md\n└── index.html\n\n3 directories, 4 files' },
  related: ['ls', 'find', 'du'],
  quiz: [{ q: 'Show a project structure 2 levels deep, skipping node_modules.', a: "tree -L 2 -I 'node_modules'", wrong: ['ls -R', 'tree -a', 'find . -depth 2'] }]
});

TO.add({
  id: 'mkdir', name: 'mkdir', cat: 'files', level: 'core',
  summary: 'Make new directories.',
  syntax: 'mkdir [OPTION]... DIRECTORY...',
  operand: { ph: 'DIRECTORY', v: 'src/components/ui' },
  about: 'mkdir creates one or more directories. On its own it fails if the parent does not exist or the folder is already there. The -p flag fixes both, which is why you will almost always see mkdir -p in scripts and setup guides. Brace expansion (a shell feature, not mkdir) lets you build whole structures in one go.',
  opts: [
    { f: '-p', l: '--parents', t: 'Create parent folders as needed; no error if it exists', d: 'mkdir a/b/c fails unless a/b already exists. With -p, every missing piece of the path is created in order. It also stops mkdir from complaining when the folder already exists, which makes setup scripts safe to run twice (idempotent).', ex: 'mkdir -p ~/projects/site/{css,js,img}' },
    { f: '-v', l: '--verbose', t: 'Print each folder as it is created', d: 'Confirms exactly what was made. Especially useful with -p to see which parents were actually missing.', ex: 'mkdir -pv a/b/c' },
    { f: '-m', l: '--mode', arg: 'MODE', v: '700', t: 'Set permissions at creation time', d: 'Creates the folder with exact permissions instead of the default from your umask. mkdir -m 700 ~/.secrets makes a folder only you can enter, with no window where others could have read it. Note: with -p, -m applies only to the last folder.', ex: 'mkdir -m 700 ~/.private' }
  ],
  examples: [
    { c: 'mkdir -p project/{src,tests,docs}', d: 'Three folders in one command via brace expansion.' },
    { c: 'mkdir -p logs/$(date +%F)', d: 'A folder named after today, like logs/2026-12-10.' },
    { c: 'mkdir new && cd $_', d: 'Make it and step inside.' }
  ],
  demo: { c: 'mkdir -pv site/{css,js}', out: "mkdir: created directory 'site'\nmkdir: created directory 'site/css'\nmkdir: created directory 'site/js'" },
  tips: ['Brace expansion is a shell feature, so it works with any command: cp file{,.bak} makes a backup.'],
  related: ['rmdir', 'touch', 'install'],
  quiz: [{ q: 'Create a/b/c in one go, even though a does not exist yet.', a: 'mkdir -p a/b/c', wrong: ['mkdir -r a/b/c', 'mkdir a/b/c', 'touch -p a/b/c'] }]
});

TO.add({
  id: 'touch', name: 'touch', cat: 'files', level: 'core',
  summary: 'Create an empty file, or update a file\'s timestamps.',
  syntax: 'touch [OPTION]... FILE...',
  operand: { ph: 'FILE', v: 'index.html' },
  about: 'touch was built to update a file\'s access and modification times ("touch it so it looks fresh"). The side effect people use most: if the file does not exist, touch creates it empty. Build tools like make decide what to rebuild by comparing timestamps, so touching a source file forces a rebuild.',
  opts: [
    { f: '-c', l: '--no-create', t: 'Do not create missing files', d: 'Only update timestamps of files that already exist; silently skip the rest. Safe to use on a glob when you do not want stray empty files appearing.', ex: 'touch -c *.log' },
    { f: '-a', grp: 'which', t: 'Change only the access time', d: 'Files have atime (last read), mtime (last content change) and ctime (last metadata change). -a touches atime only.', ex: 'touch -a notes.txt' },
    { f: '-m', grp: 'which', t: 'Change only the modification time', d: 'Updates mtime, which is what ls -l shows and what build tools and rsync look at.', ex: 'touch -m app.js' },
    { f: '-d', l: '--date', arg: 'STRING', v: "'2 days ago'", t: 'Use a specific date instead of now', d: 'Accepts human strings like "yesterday", "2026-01-01 12:00" or "3 hours ago". Handy for testing cleanup scripts that delete old files.', ex: "touch -d '2025-12-25 08:00' gift.txt" },
    { f: '-r', l: '--reference', arg: 'FILE', v: 'original.txt', t: 'Copy timestamps from another file', d: 'Makes the target\'s times match a reference file. Useful after editing a copy when you want it to look untouched, or to sync times between files.', ex: 'touch -r original.jpg edited.jpg' },
    { f: '-t', arg: 'STAMP', v: '202612250800', t: 'Set time as [[CC]YY]MMDDhhmm[.ss]', d: 'The old POSIX format: 202612250800 means 2026-12-25 08:00. -d is friendlier, but -t is portable to every Unix.', ex: 'touch -t 202612250800 file' }
  ],
  examples: [
    { c: 'touch .env .gitignore README.md', d: 'Create several empty files at once.' },
    { c: 'touch src/{index,app}.js', d: 'Brace expansion again.' }
  ],
  demo: { c: 'touch notes.md && ls -l notes.md', out: '-rw-r--r-- 1 trillicit trillicit 0 Dec 10 03:25 notes.md' },
  related: ['mkdir', 'stat', 'ls'],
  quiz: [{ q: 'Update timestamps on existing .log files without creating new files.', a: 'touch -c *.log', wrong: ['touch -n *.log', 'touch -a *.log', 'touch -r *.log'] }]
});

TO.add({
  id: 'cp', name: 'cp', cat: 'files', level: 'core',
  summary: 'Copy files and directories.',
  syntax: 'cp [OPTION]... SOURCE... DEST',
  operand: { ph: 'SOURCE DEST', v: 'src/ backup/' },
  about: 'cp copies SOURCE to DEST. If DEST is an existing folder, the source goes inside it; otherwise it is created or overwritten with that name. Two things trip people up: cp skips directories unless you add -r, and by default it overwrites existing files without asking. A plain copy also resets owner and timestamps to "now"; -a keeps everything identical.',
  opts: [
    { f: '-r', l: '--recursive', t: 'Copy directories and everything in them', d: 'Without -r (or -R), cp refuses to copy a folder ("omitting directory"). With it, the whole tree is copied. Watch the trailing-slash rules: cp -r src dest copies the folder src into dest if dest exists.', ex: 'cp -r site/ site-backup/' },
    { f: '-a', l: '--archive', t: 'Exact copy: recursive + keep permissions, times, links', d: 'Equal to -dR --preserve=all. Keeps owner, permissions, timestamps and symlinks as symlinks instead of copying what they point to. This is what you want for backups and moving projects around. If you remember one cp flag, remember this one.', ex: 'cp -a ~/projects /mnt/backup/' },
    { f: '-i', l: '--interactive', grp: 'clobber', t: 'Ask before overwriting', d: 'Prompts "overwrite \'x\'?" for every collision. Many people alias cp=\'cp -i\' for safety.', ex: 'cp -i config.json ~/app/' },
    { f: '-n', l: '--no-clobber', grp: 'clobber', t: 'Never overwrite existing files', d: 'Silently skips anything already at the destination. Good for "fill in what is missing" copies.', ex: 'cp -rn photos/ backup/' },
    { f: '-u', l: '--update', t: 'Copy only when source is newer or dest is missing', d: 'A poor man\'s sync: skips files whose destination copy is the same age or newer. For real syncing, use rsync.', ex: 'cp -ru docs/ /mnt/usb/docs/' },
    { f: '-v', l: '--verbose', t: 'Print each file as it is copied', d: 'Shows \'a\' -> \'b\' lines, so you can see progress and confirm what happened.', ex: 'cp -av src/ dst/' },
    { f: '-p', t: 'Preserve mode, ownership and timestamps', d: 'The "keep metadata" part of -a without recursion. Useful when copying single files where dates matter, like photos.', ex: 'cp -p photo.jpg backup/' },
    { f: '-L', l: '--dereference', t: 'Copy the file a symlink points to', d: 'If the source is a symlink, copy the real file instead of creating another link. -P does the opposite (copy the link itself).', ex: 'cp -L current.conf saved.conf' },
    { f: '-s', l: '--symbolic-link', t: 'Make symlinks instead of copying', d: 'Creates links in the destination pointing at the sources. Equivalent to ln -s but with cp\'s recursion.', ex: 'cp -rs ~/dotfiles/ ~/' },
    { f: '-b', l: '--backup', t: 'Back up files before overwriting them', d: 'Existing destination files are renamed with a ~ suffix before being replaced. Use --suffix=.bak to choose your own.', ex: 'cp -b --suffix=.bak new.conf /etc/app.conf' },
    { f: '-t', l: '--target-directory', arg: 'DIR', v: 'dest/', t: 'Name the destination first', d: 'Puts the destination up front, so you can pipe a list of files in with xargs: find . -name "*.png" | xargs cp -t images/', ex: 'cp -t backup/ *.txt' },
    { f: '--parents', t: 'Recreate the source path under DEST', d: 'cp --parents src/a/b.js out/ creates out/src/a/b.js. Handy for copying a few chosen files while keeping their structure.', ex: 'cp --parents src/js/app.js dist/' }
  ],
  examples: [
    { c: 'cp file.txt file.txt.bak', d: 'Quick backup before editing.' },
    { c: 'cp -a ~/projects /mnt/d/backup/', d: 'Full, faithful backup to a Windows drive from WSL.' },
    { c: 'cp -iv *.jpg ~/Pictures/', d: 'Copy photos, ask before replacing, show each one.' }
  ],
  demo: { c: 'cp -av site/ site-bak/', out: "'site/' -> 'site-bak/'\n'site/index.html' -> 'site-bak/index.html'\n'site/css' -> 'site-bak/css'\n'site/css/style.css' -> 'site-bak/css/style.css'" },
  warn: 'cp overwrites existing files silently by default. Use -i or -n when the destination might already have something you care about.',
  related: ['mv', 'rsync', 'scp'],
  quiz: [
    { q: 'Back up a folder keeping permissions, timestamps and symlinks exactly.', a: 'cp -a src backup', wrong: ['cp -r src backup', 'cp -v src backup', 'mv -a src backup'] },
    { q: 'Copy, but never overwrite anything that is already there.', a: 'cp -n', wrong: ['cp -i', 'cp -f', 'cp -u'] }
  ]
});

TO.add({
  id: 'mv', name: 'mv', cat: 'files', level: 'core',
  summary: 'Move or rename files and folders.',
  syntax: 'mv [OPTION]... SOURCE... DEST',
  operand: { ph: 'SOURCE DEST', v: 'old-name.txt new-name.txt' },
  about: 'There is no separate rename command for single files: renaming is moving a file to a new name in the same folder. Within one filesystem, mv is instant no matter the size, because only the directory entry changes. Across filesystems (say from WSL\'s Linux disk to /mnt/c), mv actually copies then deletes, which takes time. Like cp, it overwrites without asking by default.',
  opts: [
    { f: '-i', l: '--interactive', grp: 'clobber', t: 'Ask before overwriting', d: 'Prompts on every collision. A great default alias: alias mv=\'mv -i\'.', ex: 'mv -i draft.md final.md' },
    { f: '-n', l: '--no-clobber', grp: 'clobber', t: 'Never overwrite', d: 'If the destination exists, leave both alone and skip it.', ex: 'mv -n *.jpg sorted/' },
    { f: '-f', l: '--force', grp: 'clobber', t: 'Overwrite without asking (default, overrides -i)', d: 'Useful when an alias adds -i but in this one case you want no prompts.', ex: 'mv -f new.conf app.conf' },
    { f: '-u', l: '--update', t: 'Move only if source is newer', d: 'Skips files where the destination is the same age or newer.', ex: 'mv -u inbox/* archive/' },
    { f: '-v', l: '--verbose', t: 'Print what was moved', d: 'Shows renamed \'a\' -> \'b\' for each item.', ex: 'mv -v *.log old-logs/' },
    { f: '-b', l: '--backup', t: 'Keep a backup of anything overwritten', d: 'Renames the existing destination with a ~ suffix first, so nothing is lost.', ex: 'mv -b new.txt existing.txt' },
    { f: '-t', l: '--target-directory', arg: 'DIR', v: 'archive/', t: 'Destination first (for xargs)', d: 'Same idea as cp -t: lets you append a list of sources at the end.', ex: "find . -name '*.tmp' -exec mv -t trash/ {} +" },
    { f: '-T', l: '--no-target-directory', t: 'Treat DEST as a plain name, never "move inside"', d: 'Avoids the classic surprise where mv dir1 dir2 puts dir1 inside dir2 because dir2 already existed. With -T it is a rename or an error.', ex: 'mv -T build dist' }
  ],
  examples: [
    { c: 'mv report.txt report-final.txt', d: 'Rename.' },
    { c: 'mv *.png images/', d: 'Move all PNGs into a folder.' },
    { c: 'for f in *.jpeg; do mv -- "$f" "${f%.jpeg}.jpg"; done', d: 'Bulk-change extensions with a loop.' }
  ],
  demo: { c: 'mv -v draft.md README.md', out: "renamed 'draft.md' -> 'README.md'" },
  tips: ['For fancy bulk renames, install perl-rename (Arch) or rename (Ubuntu): rename \'s/ /_/g\' *', 'Use -- before filenames that might start with a dash.'],
  related: ['cp', 'rename', 'rm'],
  quiz: [{ q: 'How do you rename notes.txt to todo.txt?', a: 'mv notes.txt todo.txt', wrong: ['rename notes.txt todo.txt', 'cp -r notes.txt todo.txt', 'ren notes.txt todo.txt'] }]
});

TO.add({
  id: 'rm', name: 'rm', cat: 'files', level: 'core',
  summary: 'Delete files and folders. Permanently.',
  syntax: 'rm [OPTION]... FILE...',
  operand: { ph: 'FILE', v: 'old-build/' },
  about: 'rm removes directory entries. There is no recycle bin: once the last link to a file is gone, the space is free and the data is effectively unrecoverable. The dangerous combination is -rf: recursive (go into folders) plus force (never ask, ignore missing files). Most disasters come from a variable that turned out empty, so rm -rf "$DIR/" became rm -rf /. Read every rm -rf twice before pressing Enter.',
  opts: [
    { f: '-r', l: '--recursive', t: 'Delete folders and everything inside', d: 'Needed to remove a non-empty directory. -R is identical.', ex: 'rm -r old-project/' },
    { f: '-f', l: '--force', grp: 'ask', t: 'Never prompt; ignore files that do not exist', d: 'Suppresses "are you sure" prompts (even for write-protected files) and does not error on missing files. Great in scripts; dangerous by hand.', ex: 'rm -f *.tmp' },
    { f: '-i', grp: 'ask', t: 'Ask before every single removal', d: 'Prompts per file. Safe, but tedious for big deletions.', ex: 'rm -i *.txt' },
    { f: '-I', grp: 'ask', t: 'Ask once if deleting more than 3 files or recursing', d: 'A sensible middle ground: one prompt like "remove 120 arguments recursively?" protects against a slipped glob without nagging you for every file. Excellent alias: alias rm=\'rm -I\'.', ex: 'rm -rI node_modules/' },
    { f: '-d', l: '--dir', t: 'Remove empty directories', d: 'Like rmdir: deletes a folder only if it is empty.', ex: 'rm -d empty-folder' },
    { f: '-v', l: '--verbose', t: 'Print each item removed', d: 'Shows removed \'x\' for everything, so you can see exactly what went.', ex: 'rm -rv build/' },
    { f: '--preserve-root', t: 'Refuse to operate on / (default)', d: 'GNU rm refuses rm -rf / unless you add --no-preserve-root. It does NOT protect /home, /mnt/c or anything else, so do not rely on it.', ex: 'rm -rf --preserve-root "$DIR"' },
    { f: '--one-file-system', t: 'Do not cross into other mounted filesystems', d: 'When deleting recursively, skip anything on a different mount. In WSL this can stop a recursive delete from wandering into /mnt/c through a bind mount.', ex: 'rm -rf --one-file-system /tmp/build' }
  ],
  examples: [
    { c: 'rm -rf node_modules', d: 'The classic JS reset (then npm install).' },
    { c: 'rm -- -weird-name.txt', d: '-- means "options end here", for files starting with a dash.' },
    { c: "find . -name '*.log' -mtime +30 -delete", d: 'Delete logs older than 30 days (safer than rm with a glob).' }
  ],
  demo: { c: 'rm -rIv dist/', out: "rm: remove 1 argument recursively? y\nremoved 'dist/app.js'\nremoved 'dist/index.html'\nremoved directory 'dist/'" },
  warn: 'There is NO undo. Never run rm -rf with an unquoted or possibly-empty variable. Run ls with the same arguments first to see what would go. Want a trash can? sudo pacman -S trash-cli, then use trash-put.',
  related: ['rmdir', 'find', 'shred', 'trash-put'],
  quiz: [
    { q: 'Safest everyday alias: one confirmation for big or recursive deletes.', a: 'rm -I', wrong: ['rm -f', 'rm -i', 'rm -v'] },
    { q: 'Delete a file literally named -notes.txt', a: 'rm -- -notes.txt', wrong: ['rm -notes.txt', 'rm -f -notes.txt', 'rm "\\-notes.txt"'] }
  ]
});

TO.add({
  id: 'rmdir', name: 'rmdir', cat: 'files', level: 'handy',
  summary: 'Remove directories, but only if they are empty.',
  syntax: 'rmdir [OPTION]... DIRECTORY...',
  operand: { ph: 'DIRECTORY', v: 'a/b/c' },
  about: 'rmdir is the safe sibling of rm -r: it refuses to delete a folder that still contains anything. That refusal is the feature. Use it when cleaning up empty scaffolding and you want an error if something unexpected is still inside.',
  opts: [
    { f: '-p', l: '--parents', t: 'Also remove empty parent folders', d: 'rmdir -p a/b/c removes c, then b, then a, stopping at the first one that is not empty.', ex: 'rmdir -p a/b/c' },
    { f: '-v', l: '--verbose', t: 'Print each folder removed', d: 'Confirms what was deleted.', ex: 'rmdir -v empty/' },
    { f: '--ignore-fail-on-non-empty', t: 'Quietly skip folders that are not empty', d: 'Lets you run rmdir on a batch (rmdir */) to clear all empty folders without errors for the rest.', ex: 'rmdir --ignore-fail-on-non-empty */' }
  ],
  examples: [{ c: 'find . -type d -empty -delete', d: 'Remove every empty folder in a tree (the find way).' }],
  related: ['rm', 'mkdir', 'find'],
  quiz: [{ q: 'Remove a folder ONLY if it is empty.', a: 'rmdir folder', wrong: ['rm -rf folder', 'rm folder', 'del folder'] }]
});

TO.add({
  id: 'ln', name: 'ln', cat: 'files', level: 'handy',
  summary: 'Create links: shortcuts (symbolic) or extra names (hard).',
  syntax: 'ln [OPTION]... TARGET LINK_NAME',
  operand: { ph: 'TARGET LINK_NAME', v: '/mnt/c/Users/Trili/projects ~/winproj' },
  about: 'A symbolic link (ln -s) is a small file containing a path, like a Windows shortcut: if the target moves, the link breaks. A hard link (plain ln) is a second name for the same data on disk; the data survives until every name is deleted, but hard links cannot point at folders or across drives. The order trips everyone up: it is ln -s WHERE-IT-POINTS NAME-OF-LINK, the same order as cp (source, then destination).',
  opts: [
    { f: '-s', l: '--symbolic', t: 'Make a symbolic (soft) link', d: 'The kind you want 95% of the time. Can point at folders, across filesystems, and even at things that do not exist yet. Relative targets are resolved from the link\'s location, not from where you are standing.', ex: 'ln -s ~/dotfiles/.bashrc ~/.bashrc' },
    { f: '-f', l: '--force', t: 'Replace an existing file at the link name', d: 'Removes whatever is at LINK_NAME first. Combine with -n to retarget an existing symlink to a folder.', ex: 'ln -sf v2.0 current' },
    { f: '-n', l: '--no-dereference', t: 'Treat an existing symlink-to-folder as a file', d: 'Without -n, ln -sf new current (where current is a link to a folder) creates a link INSIDE the old folder. -n makes it replace the link itself. Always use -sfn to switch "current" pointers.', ex: 'ln -sfn releases/v3 current' },
    { f: '-r', l: '--relative', t: 'Write a relative path into the link', d: 'Computes the path from the link to the target, so the pair keeps working if you move the whole folder or mount it elsewhere.', ex: 'ln -sr config/app.conf app.conf' },
    { f: '-v', l: '--verbose', t: 'Print each link made', d: 'Shows \'link\' -> \'target\'.', ex: 'ln -sv ~/a ~/b' },
    { f: '-i', l: '--interactive', t: 'Ask before replacing', d: 'Prompts if the link name already exists.', ex: 'ln -si target name' }
  ],
  examples: [
    { c: 'ln -s /mnt/c/Users/Trili/OneDrive/Documents/projects ~/winproj', d: 'WSL: a shortcut from your Linux home to your Windows projects.' },
    { c: 'ln -sfn ~/app/releases/42 ~/app/current', d: 'Atomically point "current" at a new release.' },
    { c: 'readlink -f ~/winproj', d: 'Where does this link really go?' }
  ],
  demo: { c: 'ln -sv ~/dotfiles/.vimrc ~/.vimrc', out: "'/home/trillicit/.vimrc' -> '/home/trillicit/dotfiles/.vimrc'" },
  related: ['readlink', 'ls', 'cp'],
  quiz: [{ q: 'Point an existing "current" symlink at a new folder, replacing the link itself.', a: 'ln -sfn new current', wrong: ['ln -s new current', 'ln -f new current', 'mv new current'] }]
});

TO.add({
  id: 'rsync', name: 'rsync', cat: 'files', level: 'handy',
  summary: 'Smart copy and sync, locally or over SSH, sending only what changed.',
  syntax: 'rsync [OPTION]... SRC... [USER@HOST:]DEST',
  operand: { ph: 'SRC DEST', v: 'site/ user@server:/var/www/site/' },
  about: 'rsync compares source and destination and transfers only the differences, so the second sync of a 5 GB folder takes seconds. It works locally and over SSH, can resume, can mirror deletions, and shows progress. The one rule to memorize: a trailing slash on the SOURCE means "the contents of this folder"; no slash means "this folder itself". rsync src/ dst/ fills dst with src\'s files; rsync src dst/ creates dst/src.',
  opts: [
    { f: '-a', l: '--archive', t: 'Archive mode: recursive, keep everything', d: 'Shorthand for -rlptgoD: recursive, symlinks as links, permissions, times, group, owner, devices. Keeping times is what makes later syncs fast, because rsync uses size + time to spot unchanged files.', ex: 'rsync -a src/ dst/' },
    { f: '-v', l: '--verbose', t: 'List files as they transfer', d: 'Shows each file sent plus a summary. Add -v again (-vv) for more detail.', ex: 'rsync -av src/ dst/' },
    { f: '-z', l: '--compress', t: 'Compress data in transit', d: 'Speeds up slow network links for text-heavy data. Pointless locally, and for already-compressed files (jpg, mp4, zip).', ex: 'rsync -avz site/ me@host:site/' },
    { f: '-P', t: 'Progress bar + keep partial files', d: 'Equals --partial --progress: shows per-file progress and keeps half-transferred files so an interrupted copy resumes instead of restarting. Perfect for big files over flaky Wi-Fi.', ex: 'rsync -aP big.iso server:~/' },
    { f: '-n', l: '--dry-run', t: 'Show what WOULD happen, change nothing', d: 'Always do a dry run before anything with --delete. Pair with -v (or -i) to see the plan.', ex: 'rsync -avn --delete src/ dst/' },
    { f: '--delete', t: 'Delete files in DEST that are gone from SRC', d: 'Makes the destination an exact mirror. Powerful and dangerous: swap source and destination by mistake and it deletes your real files. Dry-run first.', ex: 'rsync -av --delete src/ mirror/' },
    { f: '--exclude', arg: 'PATTERN', v: "'node_modules'", t: 'Skip files matching a pattern', d: 'Repeat it as often as needed, or keep a list in a file and use --exclude-from=FILE. Patterns are matched against paths relative to the source.', ex: "rsync -av --exclude 'node_modules' --exclude '.git' ./ backup/" },
    { f: '-e', arg: 'COMMAND', v: "'ssh -p 2222'", t: 'Choose the remote shell (e.g. ssh on another port)', d: 'Over SSH rsync uses ssh by default; -e lets you add flags like a custom port or key.', ex: "rsync -av -e 'ssh -p 2222' src/ me@host:dst/" },
    { f: '-h', l: '--human-readable', t: 'Readable numbers', d: 'Sizes and speeds as K, M, G.', ex: 'rsync -avh src/ dst/' },
    { f: '-i', l: '--itemize-changes', t: 'Explain exactly what changed per file', d: 'Prints a code like >f.st...... meaning a file is being sent because its size and time differ. Great for understanding why rsync thinks something changed.', ex: 'rsync -ain src/ dst/' },
    { f: '-u', l: '--update', t: 'Skip files that are newer at the destination', d: 'Protects edits made on the destination side.', ex: 'rsync -au src/ dst/' },
    { f: '--info=progress2', t: 'One overall progress line for the whole job', d: 'Instead of a bar per file, shows total bytes, percent and ETA for everything. Much nicer for thousands of small files.', ex: 'rsync -a --info=progress2 src/ dst/' }
  ],
  examples: [
    { c: "rsync -avhP --exclude node_modules ~/projects/ /mnt/d/backup/projects/", d: 'Back up projects to a Windows drive, resumable, with progress.' },
    { c: 'rsync -avzn --delete dist/ me@server:/var/www/site/', d: 'Preview a deploy that mirrors dist to the server.' }
  ],
  demo: { c: 'rsync -avh site/ backup/site/', out: 'sending incremental file list\n./\nindex.html\ncss/\ncss/style.css\n\nsent 18.42K bytes  received 65 bytes  36.97K bytes/sec\ntotal size is 18.20K  speedup is 0.98' },
  warn: 'With --delete, the trailing slash and the source/destination order matter enormously. Always run once with -n first.',
  related: ['cp', 'scp', 'ssh'],
  quiz: [
    { q: 'Preview a mirror sync without changing anything.', a: 'rsync -avn --delete src/ dst/', wrong: ['rsync -av --delete src/ dst/', 'rsync -P src dst', 'cp -rn src dst'] },
    { q: 'Copy a huge file over SSH so it can resume if the connection drops.', a: 'rsync -aP big.iso host:~/', wrong: ['scp big.iso host:~/', 'rsync -az big.iso host:~/', 'cp -u big.iso host:~/'] }
  ]
});
