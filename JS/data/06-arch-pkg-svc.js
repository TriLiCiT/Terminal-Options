/* 📦 Archives + 🧰 Packages + 🛠️ Services & Scheduling */

TO.add({
  id: 'tar', name: 'tar', cat: 'arch', level: 'core',
  summary: 'Bundle files into an archive (.tar, .tar.gz, .tar.xz) and unpack them.',
  syntax: 'tar MODE [OPTION]... ARCHIVE [FILE]...',
  operand: { ph: 'FILES', v: 'project/' },
  about: 'tar (tape archive) packs many files into one, keeping folders, permissions and timestamps. On its own it does not compress; add a compression flag (z gzip, j bzip2, J xz, --zstd) and you get .tar.gz / .tgz, .tar.bz2, .tar.xz or .tar.zst. Every command needs exactly one MODE: c create, x extract, t list. The f flag means "the next word is the archive file name", so f must come last in a group: tar -czvf NAME.tar.gz stuff/. Memory hook: Create Zipped Verbose File, eXtract Zipped Verbose File.',
  opts: [
    { f: '-c', l: '--create', grp: 'mode', t: 'MODE: create an archive', d: 'Bundles the files you list into the archive named by -f. Paths are stored as you type them, so tar -czf a.tgz project/ stores project/... and extracts into a project folder.', ex: 'tar -czvf site.tar.gz site/' },
    { f: '-x', l: '--extract', grp: 'mode', t: 'MODE: extract an archive', d: 'Unpacks into the current folder (or -C DIR). Modern GNU tar detects compression automatically when extracting, so tar -xf works on .gz, .xz, .bz2 and .zst alike.', ex: 'tar -xf node-v22.tar.xz' },
    { f: '-t', l: '--list', grp: 'mode', t: 'MODE: list contents without extracting', d: 'Always peek before extracting an archive from the internet: does it have a top-level folder, or will it spray files into your current directory?', ex: 'tar -tf archive.tar.gz | head' },
    { f: '-r', l: '--append', grp: 'mode', t: 'MODE: add files to an existing (uncompressed) archive', d: 'Appends to a plain .tar. Does not work on compressed archives.', ex: 'tar -rf bundle.tar extra.txt' },
    { f: '-f', l: '--file', arg: 'ARCHIVE', v: 'backup.tar.gz', t: 'The archive file name (required)', d: 'Without -f, tar uses a default device or stdin/stdout. Because it takes the next word as its value, keep f last when combining: -czvf name, not -cfzv.', ex: 'tar -cf files.tar *.txt' },
    { f: '-z', l: '--gzip', grp: 'comp', t: 'gzip compression (.tar.gz / .tgz)', d: 'Fast, universal, decent compression. The default choice for sharing.', ex: 'tar -czf out.tar.gz dir/' },
    { f: '-J', l: '--xz', grp: 'comp', t: 'xz compression (.tar.xz)', d: 'Much smaller than gzip but slower to create. Arch packages and Linux kernels use it.', ex: 'tar -cJf out.tar.xz dir/' },
    { f: '-j', l: '--bzip2', grp: 'comp', t: 'bzip2 compression (.tar.bz2)', d: 'Older middle ground between gzip and xz.', ex: 'tar -cjf out.tar.bz2 dir/' },
    { f: '--zstd', grp: 'comp', t: 'zstd compression (.tar.zst)', d: 'Modern: compresses about as well as xz at gzip-like speed. Arch uses it for packages now.', ex: 'tar --zstd -cf out.tar.zst dir/' },
    { f: '-v', l: '--verbose', t: 'List files as they are processed', d: 'Shows progress. With -t, -v shows permissions, sizes and dates like ls -l.', ex: 'tar -tvf archive.tar' },
    { f: '-C', l: '--directory', arg: 'DIR', v: '~/apps', t: 'Change to DIR first', d: 'Extract somewhere else without cd: tar -xf a.tgz -C /opt. When creating, it controls the stored paths: tar -czf b.tgz -C ~/projects site stores just site/.', ex: 'tar -xzf app.tar.gz -C ~/apps' },
    { f: '--exclude', arg: 'PATTERN', v: "'node_modules'", t: 'Skip matching files', d: 'Repeat for each pattern. Must come before the file list on some versions.', ex: "tar -czf proj.tgz --exclude=node_modules --exclude=.git proj/" },
    { f: '--strip-components', arg: 'N', v: '1', t: 'Drop leading folders when extracting', d: 'An archive containing app-1.2/bin/... extracts with --strip-components=1 straight into bin/... Handy for installing release tarballs.', ex: 'tar -xf node.tar.xz --strip-components=1 -C ~/.local' },
    { f: '-p', l: '--preserve-permissions', t: 'Keep exact permissions on extract', d: 'Default when running as root. Use it for backups you restore as a normal user.', ex: 'tar -xpf backup.tar' },
    { f: '-a', l: '--auto-compress', t: 'Pick compression from the file extension', d: 'tar -caf out.tar.zst dir/ uses zstd because of the .zst name. Saves remembering letters.', ex: 'tar -caf backup.tar.xz dir/' },
    { f: '-k', l: '--keep-old-files', t: 'Do not overwrite existing files on extract', d: 'Stops an archive from clobbering files you already have.', ex: 'tar -xkf archive.tar' }
  ],
  examples: [
    { c: 'tar -czvf backup-$(date +%F).tar.gz --exclude=node_modules project/', d: 'Dated, compressed backup without dependencies.' },
    { c: 'tar -tf download.tar.gz | head', d: 'Peek inside before extracting.' },
    { c: 'tar -xvf archive.tar.xz -C ~/apps', d: 'Extract into a chosen folder.' }
  ],
  demo: { c: 'tar -czvf site.tar.gz site/', out: 'site/\nsite/index.html\nsite/css/\nsite/css/style.css\nsite/js/\nsite/js/app.js' },
  tips: ['Forget the letters? Extracting is always just tar -xf FILE (auto-detects compression).', 'Create: c, Extract: x, List: t. Then z/J/j for compression, v to see, f FILE last.'],
  related: ['gzip', 'zip', 'unzip'],
  quiz: [
    { q: 'Create a gzip-compressed archive of site/ called site.tar.gz.', a: 'tar -czvf site.tar.gz site/', wrong: ['tar -xzvf site.tar.gz site/', 'tar -cfzv site.tar.gz site/', 'gzip site/ site.tar.gz'] },
    { q: 'List what is inside an archive without extracting it.', a: 'tar -tf file.tar.gz', wrong: ['tar -xf file.tar.gz', 'tar -cf file.tar.gz', 'cat file.tar.gz'] },
    { q: 'Extract into ~/apps instead of the current folder.', a: 'tar -xf a.tgz -C ~/apps', wrong: ['tar -xf a.tgz ~/apps', 'tar -xf a.tgz -d ~/apps', 'tar -C a.tgz ~/apps'] }
  ]
});

TO.add({
  id: 'gzip', name: 'gzip', cat: 'arch', level: 'handy',
  summary: 'Compress or decompress single files (.gz).',
  syntax: 'gzip [OPTION]... [FILE]...',
  operand: { ph: 'FILE', v: 'access.log' },
  about: 'gzip compresses ONE file at a time and replaces it with file.gz (for folders, use tar -z). gunzip or gzip -d reverses it. Rotated logs are usually gzipped, and zcat, zgrep and zless let you read them without decompressing first.',
  opts: [
    { f: '-d', l: '--decompress', t: 'Decompress (same as gunzip)', d: 'Turns file.gz back into file.', ex: 'gzip -d access.log.gz' },
    { f: '-k', l: '--keep', t: 'Keep the original file', d: 'By default the original is deleted after compressing. -k keeps both.', ex: 'gzip -k data.json' },
    { f: '-c', l: '--stdout', t: 'Write to standard output', d: 'Leaves files untouched and lets you redirect: gzip -c file > file.gz.', ex: 'mysqldump db | gzip -c > db.sql.gz' },
    { f: '-1', sub: true, grp: 'lvl', t: 'Fastest compression (-1) ... best (-9)', d: 'Levels trade speed for size. Default is 6. -9 squeezes a little more for a lot more time.', ex: 'gzip -9 big.csv' },
    { f: '-r', l: '--recursive', t: 'Compress every file in a folder, separately', d: 'Each file becomes its own .gz. Not an archive.', ex: 'gzip -r old-logs/' },
    { f: '-l', l: '--list', t: 'Show compression stats', d: 'Compressed size, original size and ratio.', ex: 'gzip -l file.gz' },
    { f: '-t', l: '--test', t: 'Test integrity', d: 'Checks the file decompresses correctly without writing anything.', ex: 'gzip -t backup.gz' }
  ],
  examples: [{ c: 'zgrep ERROR /var/log/app.log.*.gz', d: 'Search compressed logs directly.' }],
  demo: { c: 'gzip -kv access.log', out: 'access.log:	 91.2% -- created access.log.gz' },
  related: ['tar', 'zip', 'xz', 'zstd'],
  quiz: [{ q: 'Compress a file but keep the original too.', a: 'gzip -k file', wrong: ['gzip -c file', 'gzip -d file', 'gzip -r file'] }]
});

TO.add({
  id: 'zip', name: 'zip / unzip', cat: 'arch', level: 'core',
  summary: 'Create and extract .zip archives (the Windows-friendly format).',
  syntax: 'zip [OPTION]... ARCHIVE.zip FILE...   |   unzip [OPTION]... ARCHIVE.zip',
  operand: { ph: 'ARCHIVE FILES', v: 'site.zip site/' },
  about: '.zip compresses and archives in one format and opens natively on Windows and macOS, so it is the best choice when sharing with non-Linux people. Not installed by default on Arch: sudo pacman -S zip unzip. Remember -r for folders, or zip only stores the empty folder.',
  opts: [
    { f: '-r', t: 'zip: include folders recursively', d: 'Without -r, zip site.zip site/ stores just the folder entry, not its contents. The #1 zip mistake.', ex: 'zip -r site.zip site/' },
    { f: '-x', arg: 'PATTERN', v: "'*/node_modules/*'", t: 'zip: exclude matching files', d: 'Quote the patterns. Several allowed.', ex: "zip -r proj.zip proj -x '*/node_modules/*' '*/.git/*'" },
    { f: '-e', t: 'zip: encrypt with a password', d: 'Prompts for a password. Uses weak legacy ZipCrypto; use 7z for real secrecy.', ex: 'zip -er secret.zip docs/' },
    { f: '-9', t: 'zip: maximum compression', d: '-0 stores without compressing, -9 compresses most.', ex: 'zip -9r small.zip data/' },
    { f: '-u', t: 'zip: update changed files in an existing zip', d: 'Adds new files and replaces changed ones.', ex: 'zip -ru site.zip site/' },
    { f: '-d', arg: 'DIR', v: 'out/', t: 'unzip: extract into a folder', d: 'unzip file.zip -d dest/ keeps your current folder clean.', ex: 'unzip release.zip -d release/' },
    { f: '-l', t: 'unzip: list contents', d: 'See what is inside first.', ex: 'unzip -l archive.zip' },
    { f: '-o', t: 'unzip: overwrite without asking', d: 'Replace existing files silently. -n never overwrites.', ex: 'unzip -o update.zip' },
    { f: '-q', t: 'Quiet', d: 'No per-file output (works for both).', ex: 'unzip -q big.zip' }
  ],
  examples: [{ c: 'unzip -l download.zip && unzip download.zip -d download/', d: 'Look, then extract into its own folder.' }],
  demo: { c: 'zip -r site.zip site/', out: '  adding: site/ (stored 0%)\n  adding: site/index.html (deflated 64%)\n  adding: site/css/style.css (deflated 71%)' },
  related: ['tar', 'gzip', '7z'],
  quiz: [{ q: 'Zip a whole folder (with its contents).', a: 'zip -r out.zip folder/', wrong: ['zip out.zip folder/', 'zip -d out.zip folder/', 'unzip -r out.zip folder/'] }]
});

/* 🧰 Packages */

TO.add({
  id: 'pacman', name: 'pacman', cat: 'pkg', level: 'core',
  summary: 'Arch Linux package manager: install, update, search, remove.',
  syntax: 'pacman OPERATION [OPTION]... [PACKAGE]...',
  operand: { ph: 'PACKAGE', v: 'htop' },
  about: 'pacman uses one capital-letter OPERATION plus lowercase modifiers. -S syncs (installs) from the repositories, -R removes, -Q queries what is installed, -F searches files. Modifiers stack: -Syu = sync, refresh the package lists (y), upgrade everything (u). Arch is a rolling release, so the golden rule is: never install with -Sy alone (partial upgrade); always -Syu, then install. AUR packages need a helper such as yay or paru.',
  opts: [
    { f: '-Syu', sub: true, grp: 'op', t: 'Full system upgrade', d: 'Refreshes the package databases and upgrades every package. Run it regularly, and read the output for warnings or .pacnew files.', ex: 'sudo pacman -Syu' },
    { f: '-S', sub: true, grp: 'op', t: 'Install packages', d: 'Installs (or reinstalls) one or more packages and their dependencies. Add --needed to skip packages already up to date.', ex: 'sudo pacman -S --needed git nodejs npm' },
    { f: '-Ss', sub: true, grp: 'op', t: 'Search the repositories', d: 'Searches names and descriptions (regex allowed). Installed packages are tagged [installed].', ex: 'pacman -Ss json' },
    { f: '-Si', sub: true, grp: 'op', t: 'Info about a repo package', d: 'Version, dependencies, size, description, before installing.', ex: 'pacman -Si neovim' },
    { f: '-R', sub: true, grp: 'op', t: 'Remove a package', d: 'Removes just the package. Usually you want -Rns.', ex: 'sudo pacman -R htop' },
    { f: '-Rns', sub: true, grp: 'op', t: 'Remove + unneeded deps + config files', d: 'n deletes config backups, s removes dependencies nothing else needs. The clean uninstall.', ex: 'sudo pacman -Rns htop' },
    { f: '-Q', sub: true, grp: 'op', t: 'List installed packages', d: 'Every installed package with version. Combine with grep.', ex: 'pacman -Q | grep node' },
    { f: '-Qe', sub: true, grp: 'op', t: 'Explicitly installed packages', d: 'Just what YOU installed, not dependencies. Add q for names only (great for a reinstall list): pacman -Qqe > pkglist.txt.', ex: 'pacman -Qqe > pkglist.txt' },
    { f: '-Qi', sub: true, grp: 'op', t: 'Info about an installed package', d: 'Includes "Required By", "Install Reason" and install date.', ex: 'pacman -Qi bash' },
    { f: '-Ql', sub: true, grp: 'op', t: 'List files a package installed', d: 'Where did the binary and config go?', ex: 'pacman -Ql nginx | grep bin' },
    { f: '-Qo', sub: true, grp: 'op', t: 'Which package owns this file?', d: 'pacman -Qo /usr/bin/ls -> coreutils.', ex: 'pacman -Qo $(which grep)' },
    { f: '-Qdtq', sub: true, grp: 'op', t: 'Orphans: deps nothing needs anymore', d: 'd = dependencies, t = not required by anything, q = names only. Clean up with: sudo pacman -Rns $(pacman -Qdtq).', ex: 'sudo pacman -Rns $(pacman -Qdtq)' },
    { f: '-F', sub: true, grp: 'op', t: 'Find which package provides a file', d: 'Even for packages you have not installed. Run sudo pacman -Fy once to download the file database. "command not found: dig" -> pacman -F dig.', ex: 'pacman -F dig' },
    { f: '-Sc', sub: true, grp: 'op', t: 'Clean the package cache', d: 'Removes cached downloads of packages no longer installed. -Scc removes all of them. Better: paccache -r (keeps the last 3 versions) from pacman-contrib.', ex: 'sudo pacman -Sc' },
    { f: '-U', sub: true, grp: 'op', t: 'Install a local package file', d: 'Installs a .pkg.tar.zst from disk, e.g. a downgrade from /var/cache/pacman/pkg.', ex: 'sudo pacman -U ./pkg.pkg.tar.zst' },
    { f: '--needed', t: 'Skip packages that are already current', d: 'Makes setup scripts fast and safe to rerun.', ex: 'sudo pacman -S --needed base-devel' },
    { f: '--noconfirm', t: 'Do not ask for confirmation', d: 'For scripts. Use by hand with care: you will not see what is about to change.', ex: 'sudo pacman -Syu --noconfirm' }
  ],
  examples: [
    { c: 'sudo pacman -Syu && sudo pacman -S --needed base-devel git', d: 'Update, then install the build toolchain (needed for the AUR).' },
    { c: 'pacman -Qqe > pkglist.txt  then  sudo pacman -S --needed - < pkglist.txt', d: 'Back up and restore your package list.' }
  ],
  demo: { c: 'pacman -Ss ^htop', out: 'extra/htop 3.3.0-3 [installed]\n    Interactive process viewer' },
  warn: 'Never run pacman -Sy <pkg> (sync without upgrade). It can install a package built for newer libraries than you have and break things. Use -Syu.',
  tips: ['Make it pretty and faster: in /etc/pacman.conf under [options], uncomment Color, add ILoveCandy (a Pac-Man progress bar) and set ParallelDownloads = 5.', 'AUR helper: git clone https://aur.archlinux.org/yay.git && cd yay && makepkg -si'],
  related: ['apt', 'yay', 'paccache'],
  quiz: [
    { q: 'Fully update an Arch system.', a: 'sudo pacman -Syu', wrong: ['sudo pacman -Sy', 'sudo pacman -U', 'sudo pacman -Su --needed'] },
    { q: 'Uninstall a package along with its unneeded dependencies and configs.', a: 'sudo pacman -Rns pkg', wrong: ['sudo pacman -R pkg', 'sudo pacman -Sc pkg', 'sudo pacman -Qd pkg'] },
    { q: '"command not found: dig". Which package provides it?', a: 'pacman -F dig', wrong: ['pacman -Ss dig', 'pacman -Qo dig', 'which dig'] }
  ]
});

TO.add({
  id: 'apt', name: 'apt', cat: 'pkg', level: 'core',
  summary: 'Debian / Ubuntu package manager.',
  syntax: 'apt [OPTION]... COMMAND [PACKAGE]...',
  operand: { ph: 'PACKAGE', v: 'nginx' },
  about: 'apt manages packages on Ubuntu and Debian (like your Linode and many VPS images). Unlike pacman it uses words: update refreshes the package lists, upgrade installs newer versions, install adds packages. Always update before install so you get current versions. apt-get and apt-cache are the older script-friendly tools with the same abilities.',
  opts: [
    { f: 'update', sub: true, grp: 'op', t: 'Refresh package lists', d: 'Downloads the latest index of available versions. It does not upgrade anything by itself.', ex: 'sudo apt update' },
    { f: 'upgrade', sub: true, grp: 'op', t: 'Upgrade installed packages', d: 'Installs newer versions of what you have, never removing packages. Run after update.', ex: 'sudo apt update && sudo apt upgrade' },
    { f: 'full-upgrade', sub: true, grp: 'op', t: 'Upgrade, allowing removals', d: 'Also handles changed dependencies, which may mean removing packages. Used for bigger updates.', ex: 'sudo apt full-upgrade' },
    { f: 'install', sub: true, grp: 'op', t: 'Install packages', d: 'Accepts several names, and --no-install-recommends to skip suggested extras on servers.', ex: 'sudo apt install -y nginx certbot' },
    { f: 'remove', sub: true, grp: 'op', t: 'Remove a package (keep configs)', d: 'Uninstalls but leaves configuration files in /etc.', ex: 'sudo apt remove apache2' },
    { f: 'purge', sub: true, grp: 'op', t: 'Remove a package and its configs', d: 'A full uninstall.', ex: 'sudo apt purge apache2' },
    { f: 'autoremove', sub: true, grp: 'op', t: 'Remove unneeded dependencies', d: 'Cleans up packages that were installed as dependencies and are no longer needed.', ex: 'sudo apt autoremove' },
    { f: 'search', sub: true, grp: 'op', t: 'Search available packages', d: 'Matches names and descriptions.', ex: 'apt search ripgrep' },
    { f: 'show', sub: true, grp: 'op', t: 'Package details', d: 'Version, size, dependencies, description.', ex: 'apt show nodejs' },
    { f: 'list --installed', sub: true, grp: 'op', t: 'List installed packages', d: 'Add --upgradable instead to see what update found.', ex: 'apt list --upgradable' },
    { f: '-y', l: '--yes', t: 'Answer yes to prompts', d: 'For scripts and quick installs.', ex: 'sudo apt install -y git' },
    { f: '--no-install-recommends', t: 'Skip recommended extras', d: 'Keeps servers and containers lean.', ex: 'sudo apt install --no-install-recommends python3' }
  ],
  examples: [{ c: 'sudo apt update && sudo apt upgrade -y && sudo apt autoremove -y', d: 'The routine server tune-up.' }],
  demo: { c: 'sudo apt update', out: 'Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease\nGet:2 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]\nFetched 126 kB in 1s (148 kB/s)\n12 packages can be upgraded. Run \'apt list --upgradable\' to see them.' },
  related: ['pacman', 'dpkg', 'snap'],
  quiz: [{ q: 'On Ubuntu, refresh package lists and upgrade everything.', a: 'sudo apt update && sudo apt upgrade', wrong: ['sudo apt upgrade && sudo apt update', 'sudo apt refresh', 'sudo pacman -Syu'] }]
});

/* 🛠️ Services & Scheduling */

TO.add({
  id: 'systemctl', name: 'systemctl', cat: 'svc', level: 'core',
  summary: 'Control systemd services: start, stop, enable at boot, check status.',
  syntax: 'systemctl [OPTION]... COMMAND [UNIT]...',
  operand: { ph: 'UNIT', v: 'nginx' },
  about: 'systemd starts and supervises background services (units). systemctl is its remote control. Two ideas to keep apart: start/stop change what is running NOW, while enable/disable change what starts at BOOT. enable --now does both. In WSL, systemd must be switched on: add [boot] systemd=true to /etc/wsl.conf and run wsl --shutdown from Windows. --user manages your own services, which is a great way to keep a Discord bot running.',
  opts: [
    { f: 'status', sub: true, grp: 'op', t: 'Is it running? Recent logs too', d: 'Shows active state, PID, memory, and the last few log lines. The first command to run when something is broken.', ex: 'systemctl status nginx' },
    { f: 'start', sub: true, grp: 'op', t: 'Start now', d: 'Runs the service immediately (does not affect boot).', ex: 'sudo systemctl start nginx' },
    { f: 'stop', sub: true, grp: 'op', t: 'Stop now', d: 'Stops it until the next start or reboot (if enabled).', ex: 'sudo systemctl stop nginx' },
    { f: 'restart', sub: true, grp: 'op', t: 'Stop then start', d: 'Use after changing config or code.', ex: 'sudo systemctl restart nginx' },
    { f: 'reload', sub: true, grp: 'op', t: 'Reload config without downtime', d: 'Only for services that support it (nginx, sshd). reload-or-restart falls back to a restart.', ex: 'sudo systemctl reload nginx' },
    { f: 'enable', sub: true, grp: 'op', t: 'Start automatically at boot', d: 'Add --now to also start it immediately.', ex: 'sudo systemctl enable --now sshd' },
    { f: 'disable', sub: true, grp: 'op', t: 'Do not start at boot', d: 'Add --now to also stop it now.', ex: 'sudo systemctl disable --now bluetooth' },
    { f: 'is-active', sub: true, grp: 'op', t: 'Script check: running?', d: 'Prints active/inactive and sets the exit code. is-enabled checks boot status.', ex: 'systemctl is-active --quiet nginx && echo up' },
    { f: 'list-units', sub: true, grp: 'op', t: 'List loaded units', d: '--type=service --state=running narrows it to running services. --failed shows what broke.', ex: 'systemctl list-units --type=service --state=running' },
    { f: '--failed', sub: true, grp: 'op', t: 'Show failed units', d: 'Quick health check after boot.', ex: 'systemctl --failed' },
    { f: 'daemon-reload', sub: true, grp: 'op', t: 'Re-read unit files after editing them', d: 'Required after creating or editing a .service file, before restart.', ex: 'sudo systemctl daemon-reload' },
    { f: 'edit', sub: true, grp: 'op', t: 'Safely override a unit', d: 'Opens an override file in your editor (drop-in in /etc/systemd/system/NAME.d/). --full edits the whole unit.', ex: 'sudo systemctl edit nginx' },
    { f: 'cat', sub: true, grp: 'op', t: 'Show a unit\'s file(s)', d: 'Shows the unit and any overrides, so you know what is really configured.', ex: 'systemctl cat sshd' },
    { f: '--user', t: 'Manage your own user services (no sudo)', d: 'Units in ~/.config/systemd/user/. Run loginctl enable-linger $USER so they keep running when you log out.', ex: 'systemctl --user enable --now kaleiabot' },
    { f: '--now', t: 'With enable/disable: also start/stop immediately', d: 'Saves a second command.', ex: 'sudo systemctl enable --now docker' }
  ],
  examples: [
    { c: 'sudo systemctl enable --now docker', d: 'Start Docker now and at every boot.' },
    { c: 'systemctl --user status kaleiabot', d: 'Check your bot service.' }
  ],
  demo: { c: 'systemctl status nginx', out: '● nginx.service - A high performance web server\n     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled)\n     Active: active (running) since Thu 2026-12-10 01:12:44 CST; 2h 15min ago\n   Main PID: 512 (nginx)\n     Memory: 6.1M\nDec 10 01:12:44 archwsl systemd[1]: Started A high performance web server.' },
  related: ['journalctl', 'crontab', 'service'],
  quiz: [
    { q: 'Start a service right now AND make it start at boot.', a: 'sudo systemctl enable --now svc', wrong: ['sudo systemctl start svc', 'sudo systemctl enable svc', 'sudo systemctl restart --boot svc'] },
    { q: 'You edited a .service file. What must run before restarting it?', a: 'sudo systemctl daemon-reload', wrong: ['sudo systemctl reload', 'sudo systemctl reset', 'sudo systemctl edit'] }
  ]
});

TO.add({
  id: 'journalctl', name: 'journalctl', cat: 'svc', level: 'core',
  summary: 'Read logs collected by systemd.',
  syntax: 'journalctl [OPTION]... [MATCHES]',
  operand: { ph: '', v: '' },
  about: 'systemd stores logs from the kernel and every service in one journal. journalctl reads it with powerful filters: by service, by time, by priority, by boot. Output opens in less, so you can search with /. The pairing to memorize: systemctl status tells you something failed, journalctl -u tells you why.',
  opts: [
    { f: '-u', l: '--unit', arg: 'UNIT', v: 'nginx', t: 'Logs for one service', d: 'Repeat -u for several services interleaved by time.', ex: 'journalctl -u nginx' },
    { f: '-f', l: '--follow', t: 'Follow new entries live', d: 'Like tail -f for the journal.', ex: 'journalctl -u kaleiabot -f' },
    { f: '-e', l: '--pager-end', t: 'Jump to the end', d: 'Opens at the newest entries.', ex: 'journalctl -e' },
    { f: '-n', l: '--lines', arg: 'N', v: '50', t: 'Show the last N lines', d: 'journalctl -u app -n 100 without paging through everything.', ex: 'journalctl -u sshd -n 50' },
    { f: '-b', l: '--boot', arg: 'ID', v: '-1', t: 'Only this boot (or a previous one)', d: '-b is this boot, -b -1 the previous one: perfect for "what happened before it crashed?". --list-boots shows them.', ex: 'journalctl -b -1 -p err' },
    { f: '-p', l: '--priority', arg: 'LEVEL', v: 'err', t: 'Filter by severity', d: 'emerg, alert, crit, err, warning, notice, info, debug. -p err shows errors and worse.', ex: 'journalctl -p warning -b' },
    { f: '--since', arg: 'TIME', v: "'1 hour ago'", t: 'Entries after a time', d: 'Accepts "today", "yesterday", "10 min ago", "2026-12-10 01:00". --until sets an end.', ex: "journalctl -u nginx --since '30 min ago'" },
    { f: '-k', l: '--dmesg', t: 'Kernel messages only', d: 'Hardware, drivers, out-of-memory kills.', ex: 'journalctl -k -b' },
    { f: '-x', l: '--catalog', t: 'Add explanations to known messages', d: 'Adds help text for some entries. -xe is a popular combo after a failure.', ex: 'journalctl -xe' },
    { f: '-o', l: '--output', arg: 'FORMAT', v: 'short-iso', t: 'Output format', d: 'short-iso, cat (message only), json, json-pretty.', ex: 'journalctl -u app -o cat' },
    { f: '--user', t: 'Your user services\' logs', d: 'For services you run with systemctl --user.', ex: 'journalctl --user -u kaleiabot -f' },
    { f: '--disk-usage', t: 'How much space logs use', d: 'Pair with --vacuum-size=500M or --vacuum-time=2weeks to trim.', ex: 'sudo journalctl --vacuum-size=500M' }
  ],
  examples: [{ c: "journalctl -u nginx -p err --since today", d: 'Today\'s nginx errors only.' }],
  demo: { c: 'journalctl -u sshd -n 3', out: 'Dec 10 01:12:40 archwsl systemd[1]: Started OpenSSH Daemon.\nDec 10 02:31:07 archwsl sshd[1903]: Accepted publickey for trillicit from 172.24.112.1 port 50412\nDec 10 02:31:07 archwsl sshd[1903]: pam_unix(sshd:session): session opened for user trillicit' },
  related: ['systemctl', 'dmesg', 'tail'],
  quiz: [{ q: 'Follow a service\'s logs live.', a: 'journalctl -u svc -f', wrong: ['journalctl -f svc', 'systemctl logs svc', 'tail -f svc'] }]
});

TO.add({
  id: 'crontab', name: 'crontab', cat: 'svc', level: 'handy',
  summary: 'Schedule commands to run automatically at set times.',
  syntax: 'crontab [-u USER] -e | -l | -r',
  operand: { ph: '', v: '' },
  about: 'cron runs commands on a schedule. Each user has a crontab: one line per job, five time fields then the command. Fields: minute (0-59), hour (0-23), day of month (1-31), month (1-12), weekday (0-7, 0 and 7 = Sunday). * means every, */15 every 15, 1-5 a range, 1,15 a list. Shortcuts: @reboot, @daily, @hourly, @weekly. cron runs with a minimal environment, so use full paths and redirect output to a log. On Arch install and enable cronie (or use systemd timers).',
  opts: [
    { f: '-e', grp: 'op', t: 'Edit your crontab', d: 'Opens your crontab in $EDITOR and installs it on save, checking syntax.', ex: 'crontab -e' },
    { f: '-l', grp: 'op', t: 'List your crontab', d: 'Show current jobs. crontab -l > backup.cron saves them.', ex: 'crontab -l' },
    { f: '-r', grp: 'op', t: 'Remove your whole crontab', d: 'Deletes every job, with no confirmation (it sits right next to -e on the keyboard!). Use -i with it to be asked first.', ex: 'crontab -ri' },
    { f: '-u', arg: 'USER', v: 'root', t: 'Work on another user\'s crontab (root)', d: 'sudo crontab -u root -e edits root\'s jobs.', ex: 'sudo crontab -u root -l' },
    { f: '*/5 * * * *', sub: true, t: 'Every 5 minutes', d: 'Minute field */5. Good for health checks.', ex: '*/5 * * * * /home/me/check.sh >> /home/me/check.log 2>&1' },
    { f: '0 3 * * *', sub: true, t: 'Every day at 03:00', d: 'Nightly backups.', ex: '0 3 * * * tar -czf /backups/site-$(date +\\%F).tgz /var/www' },
    { f: '0 9 * * 1-5', sub: true, t: 'Weekdays at 09:00', d: 'Weekday field 1-5 = Monday to Friday.', ex: '0 9 * * 1-5 /home/me/standup-reminder.sh' },
    { f: '@reboot', sub: true, t: 'Once at startup', d: 'Run something every time the machine boots.', ex: '@reboot /usr/bin/node /home/me/bot/index.js' }
  ],
  examples: [{ c: 'crontab -l | grep -v backup | crontab -', d: 'Remove the backup job, keep the rest.' }],
  demo: { c: 'crontab -l', out: '# m h dom mon dow command\n*/5 * * * * /home/trillicit/bin/ping-site.sh >> /home/trillicit/ping.log 2>&1\n0 3 * * * /home/trillicit/bin/backup.sh' },
  warn: 'In crontab lines, % is special (it means newline) and must be escaped as \\%, e.g. date +\\%F.',
  tips: ['crontab.guru explains any schedule expression in plain English.'],
  related: ['systemctl', 'at'],
  quiz: [{ q: 'Cron schedule for every day at 3 AM.', a: '0 3 * * *', wrong: ['3 0 * * *', '* 3 * * *', '0 0 3 * *'] }]
});
