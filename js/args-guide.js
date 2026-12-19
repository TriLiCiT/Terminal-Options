/*
 * Terminal / GIT Journey: the argument guide
 * ----------------------------------------------------------------------
 * Every kind of argument the colour engine can recognise (anatomy.js argKind), explained in
 * depth for the Options & arguments guide. Each kind:
 *   id, group, title, short (one line for the index), icon (an SVG path),
 *   what (what it is), rules (how to write it), examples ([command line, what it does]),
 *   watch (things that trip people up), related (other kinds' ids)
 */
window.ARG_GUIDE = [
   /* ---------- files and folders ---------- */
   {
      id: 'path', group: 'Files and folders', title: 'File or folder path', short: 'Where a file or folder lives',
      icon: 'M3 6.5h6l2 2h10V19H3Z',
      what: 'A path says where a file or folder lives: folder names separated by /, ending with the file or folder you mean. Absolute paths start at the very top of the system (/) and mean the same place wherever you are. Relative paths start from the folder you are in right now.',
      rules: [
         '/etc/pacman.conf is absolute: the same file no matter where you are.',
         'src/app.js is relative: the src folder inside the folder you are in now.',
         'Names are case-sensitive on Linux: Notes.txt and notes.txt are two different files.',
         'Put a path with spaces in quotes, like "Program Files/app", or the shell splits it into two arguments.',
         'Press Tab while typing a path and the shell finishes the name for you.',
      ],
      examples: [
         ['ls -l /etc/pacman.d', 'The pacman.d folder, found from the top of the system'],
         ['cp notes.txt backup/notes.txt', 'Two relative paths: both start in the current folder'],
         ['cd "/mnt/c/Program Files"', 'Quotes keep a path with a space together (this one reaches Windows from WSL)'],
      ],
      watch: [
         'In WSL your Windows drives live under /mnt: C:\\ is /mnt/c.',
         'A trailing slash can matter: rsync src/ copies what is inside src, rsync src copies the folder itself.',
      ],
      related: ['home', 'here', 'parent', 'glob'],
   },
   {
      id: 'home', group: 'Files and folders', title: 'Home path (~)', short: '~ means your home folder',
      icon: 'M3 11.5 12 4l9 7.5V20h-6v-6H9v6H3Z',
      what: '~ is shorthand for your home folder, /home/yourname on Linux. The shell swaps it in before the command runs, so ~/projects really means /home/yourname/projects.',
      rules: [
         '~ only works at the start of a word: ~/notes works, notes/~ does not.',
         '~root (or ~ and any user name) means that user\'s home folder.',
         'Inside quotes ~ stays a plain ~ character: write ~/"My Files" or "$HOME/My Files" instead.',
         'cd on its own, with nothing after it, also takes you home.',
      ],
      examples: [
         ['cd ~/projects', 'Your projects folder, from anywhere'],
         ['cp ~/.bashrc ~/.bashrc.bak', 'A backup of a settings file in your home folder'],
         ['ls ~/.ssh', 'Folders starting with a dot are hidden; this one holds your SSH keys'],
      ],
      watch: ['In WSL, ~ is your Linux home, not your Windows user folder (that one is /mnt/c/Users/<name>).'],
      related: ['path', 'variable'],
   },
   {
      id: 'here', group: 'Files and folders', title: 'This folder (.)', short: 'A single dot means "right here"',
      icon: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 11v2',
      what: 'A single dot is the folder you are in right now. Commands that take a folder read it as "here".',
      rules: [
         'git add . stages everything in this folder and every folder inside it.',
         './script.sh runs a file from this folder: the shell never looks here for programs unless you say ./ first.',
         'find . starts searching here and works its way down.',
      ],
      examples: [
         ['git add .', 'Stage every change in this folder and below'],
         ['find . -name "*.log"', 'Search from here down'],
         ['./build.sh', 'Run a script that lives in this folder'],
      ],
      watch: ['Files whose names start with a dot (.gitignore, .env) are hidden; ls -a shows them.'],
      related: ['parent', 'path'],
   },
   {
      id: 'parent', group: 'Files and folders', title: 'Parent folder (..)', short: 'Two dots mean one folder up',
      icon: 'M12 19V5M6 11l6-6 6 6',
      what: 'Two dots are the folder one level up: the one that holds the folder you are in.',
      rules: [
         'cd .. goes up one level; cd ../.. goes up two.',
         '../shared/logo.png means: up one, then into shared.',
         'At the very top (/) there is nothing higher, so .. just stays at /.',
      ],
      examples: [
         ['cd ..', 'Up one folder'],
         ['cp ../config.json .', 'Copy a file from the folder above into this one'],
         ['ls ../..', 'What is two levels up'],
      ],
      watch: ['cd - (a dash) jumps back to the folder you were in before, often handier than climbing back down.'],
      related: ['here', 'path'],
   },
   {
      id: 'glob', group: 'Files and folders', title: 'Wildcard pattern', short: '* ? [ ] { }: many names at once',
      icon: 'M12 4v16M5 8l14 8M19 8 5 16',
      what: 'A pattern with * ? [ ] or { } in it. Before the command even starts, the shell swaps the pattern for every file name that matches, so the command just receives a list of names.',
      rules: [
         '* matches anything, even nothing: *.log is every name ending in .log.',
         '? matches exactly one character: photo?.jpg matches photo1.jpg but not photo10.jpg.',
         '[abc] matches one of those characters; [0-9] matches one digit.',
         '{a,b} spells out both: file.{txt,bak} becomes file.txt file.bak.',
         'Quote the pattern to hand it to the command untouched, like find . -name "*.log", so find does the matching in every folder.',
      ],
      examples: [
         ['rm *.tmp', 'Every .tmp file in this folder'],
         ['ls -d */', 'Only the folders here'],
         ['find . -name "*.log" -mtime +7', 'Quoted, so find matches it in every subfolder instead of the shell matching it here'],
      ],
      watch: [
         'rm with a wildcard can delete more than you think: run ls with the same pattern first to see what it matches.',
         'Patterns skip hidden files (names starting with a dot) unless the pattern starts with a dot too: .*',
      ],
      related: ['quoted', 'path', 'pattern'],
   },
   {
      id: 'target', group: 'Files and folders', title: 'Redirect target file', short: 'The file after > >> or <',
      icon: 'M4 12h11M11 8l4 4-4 4M15 4h5v16h-5',
      what: 'The file named after a redirect. > writes the command\'s output into it, replacing what was there. >> adds to the end instead. < feeds the file into the command as its input.',
      rules: [
         'ls > list.txt replaces list.txt; ls >> list.txt adds to it.',
         '2> catches only the error messages: make 2> errors.txt.',
         '&> catches output and errors together.',
      ],
      examples: [
         ['du -sh * > sizes.txt', 'Save a listing to a file'],
         ['echo "done" >> log.txt', 'Add a line to the end of a log'],
         ['sort < names.txt', 'Feed a file in as the input'],
      ],
      watch: ['> empties the file before the command even starts: sort file > file leaves you with an empty file. Write to a new name, then rename it.'],
      related: ['devnull', 'path'],
   },
   {
      id: 'devnull', group: 'Files and folders', title: '/dev/null', short: 'A file that swallows everything',
      icon: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM6 18 18 6',
      what: 'A special file that throws away everything written to it. Sending output there silences it.',
      rules: [
         'command > /dev/null hides the normal output.',
         'command 2> /dev/null hides only the error messages.',
         'command &> /dev/null hides both.',
      ],
      examples: [
         ['find / -name "*.conf" 2> /dev/null', 'Search everywhere without the "permission denied" noise'],
         ['ping -c 1 archlinux.org > /dev/null && echo up', 'Only say whether it worked'],
      ],
      watch: ['Hidden errors are still errors: only throw away output you have seen and know you do not need.'],
      related: ['target'],
   },

   /* ---------- text and values ---------- */
   {
      id: 'quoted', group: 'Text and values', title: 'Quoted text', short: 'Quotes keep words together',
      icon: 'M7 7h4v4H8.5L7 15M14 7h4v4h-2.5L14 15',
      what: 'Text in quotes is a single argument, spaces and all. Without quotes the shell splits words at every space and treats characters like * $ and ! specially.',
      rules: [
         'Single quotes \'like this\' keep everything exactly as typed: no variables, no wildcards.',
         'Double quotes "like this" keep spaces together but still fill in $VARIABLES and $(commands).',
         'To put a quote inside quotes, use the other kind outside: "It\'s done" or \'Say "hi"\'.',
         'Commit messages, search phrases and names with spaces are the usual reasons to quote.',
      ],
      examples: [
         ['git commit -m "Fix the login redirect"', 'The whole message is one argument for -m'],
         ['grep -r \'$HOME\' .', 'Single quotes: searches for the literal text $HOME'],
         ['echo "Hello, $USER"', 'Double quotes: $USER is filled in with your user name'],
      ],
      watch: ['Curly “smart quotes” copied from a web page or a document do not work in the shell: use plain \' or ".'],
      related: ['variable', 'glob', 'subst'],
   },
   {
      id: 'variable', group: 'Text and values', title: 'Variable ($HOME)', short: '$NAME is swapped for its value',
      icon: 'M16 7.5c-1-2-7-2.2-7 1.2 0 3.6 7 2.2 7 6.4 0 3.4-6 3.4-7 1.4M12 4v16',
      what: 'A $ followed by a name is a variable. The shell replaces it with its value before the command runs, so the command never sees the $ at all.',
      rules: [
         '$HOME is your home folder, $USER your user name, $PATH the list of folders searched for programs.',
         '${NAME} with braces marks exactly where the name ends: ${USER}_backup.',
         'NAME=value sets a variable in this shell; export NAME=value also passes it to the programs you start.',
         'Wrap variables in double quotes ("$FILE") so a value with spaces stays one argument.',
      ],
      examples: [
         ['echo $PATH', 'The folders the shell searches for commands'],
         ['cd "$HOME/projects"', 'Your home folder, written as a variable'],
         ['export EDITOR=nano', 'Programs that open an editor (like git commit) now use nano'],
      ],
      watch: ['Single quotes switch variables off: echo \'$HOME\' prints the text $HOME.'],
      related: ['quoted', 'subst', 'home'],
   },
   {
      id: 'subst', group: 'Text and values', title: 'Command substitution $( )', short: 'A command\'s output, dropped into the line',
      icon: 'M8.5 4C5.5 6 5.5 18 8.5 20M15.5 4c3 2 3 14 0 16M10 12h4',
      what: '$(command) runs the command inside first, then drops its output into the line in its place, as if you had typed it.',
      rules: [
         'date +%F prints today\'s date, so backup-$(date +%F).tar.gz becomes something like backup-2026-01-31.tar.gz.',
         'Put it in double quotes when the output could contain spaces: "$(pwd)".',
         'Older scripts use backticks `command` for the same thing; $( ) is easier to read and can be nested.',
      ],
      examples: [
         ['tar -czf backup-$(date +%F).tar.gz ~/site', 'A backup named after today\'s date'],
         ['kill $(pgrep -f server.js)', 'Stop the process whose ID pgrep finds'],
         ['echo "You are in $(pwd)"', 'The current folder, dropped into a sentence'],
      ],
      watch: ['The inner command really runs, even if the outer one fails afterwards: try it on its own first.'],
      related: ['variable', 'quoted'],
   },
   {
      id: 'number', group: 'Text and values', title: 'Number', short: 'Lines, seconds, a port, a mode…',
      icon: 'M8 7.5 10.5 5v14M14 8a2.5 2.5 0 1 1 5 0c0 3.5-5 5-5 11h5',
      what: 'A plain number. What it counts depends on the option or command in front of it: lines, seconds, a process ID, a port, a permission mode or a number of commits.',
      rules: [
         'head -n 20 means 20 lines; sleep 5 means 5 seconds; kill 4821 means process 4821.',
         'Permission modes like 644 and 755 are three digits: owner, group, everyone else.',
         'Ports like 2222 or 8080 pick which door on a machine to knock on.',
      ],
      examples: [
         ['tail -n 50 error.log', 'The last 50 lines'],
         ['chmod 755 deploy.sh', 'Owner can do everything; others can read and run it'],
         ['ssh -p 2222 root@203.0.113.7', 'Connect on port 2222'],
      ],
      watch: ['Point at the option in front of a number: its tooltip says what the number means there.'],
      related: ['name', 'job'],
   },
   {
      id: 'name', group: 'Text and values', title: 'Name or value', short: 'A package, service, user, group…',
      icon: 'M4 7h16M4 12h10M4 17h7',
      what: 'A plain word the command works on: a package, a service, a user, a group, a container or a file. The command decides what the word means, and the "Here" line at the top says what it is in this command.',
      rules: [
         'Names are case-sensitive: Nginx and nginx are different.',
         'Several names in a row usually mean "all of these": pacman -S git base-devel installs both.',
         'If a name starts with a dash, put -- in front of it so it is not read as an option: rm -- -weird-file.',
      ],
      examples: [
         ['sudo pacman -S git base-devel', 'Two package names'],
         ['sudo systemctl restart nginx', 'A service name'],
         ['sudo usermod -aG docker deploy', 'A group name, then a user name'],
      ],
      watch: ['Not sure of a package\'s name? Search for it first: pacman -Ss <word>.'],
      related: ['quoted', 'placeholder'],
   },
   {
      id: 'pattern', group: 'Text and values', title: 'Search pattern', short: 'What grep looks for',
      icon: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21',
      what: 'The text grep searches for. It can be plain text or a regular expression: a small language for describing text, where some characters have special meanings.',
      rules: [
         'Quote the pattern so the shell leaves it alone: grep "TODO" src.',
         '. matches any one character, ^ the start of a line, $ the end, .* anything at all.',
         'grep -i ignores upper and lower case; grep -F treats the pattern as plain text; grep -E lets | mean "or".',
      ],
      examples: [
         ['grep -rn "TODO" src', 'Every TODO in the src folder, with line numbers'],
         ['grep -E "error|warning" app.log', 'Lines with either word'],
         ['grep "^#" config.ini', 'Lines that start with #'],
      ],
      watch: ['A dot means any character: grep "1.2" also matches 1x2. Use -F, or \\. for a real dot.'],
      related: ['quoted', 'glob'],
   },
   {
      id: 'placeholder', group: 'Text and values', title: 'Placeholder (<name>)', short: 'Swap in your own value',
      icon: 'M9 6 3 12l6 6M15 6l6 6-6 6',
      what: 'Words in angle brackets, like <branch> or <file>, are not typed as they are: put your own value there and leave the brackets out.',
      rules: [
         'git switch <branch> is typed as, for example, git switch main.',
         'In documentation, [square brackets] mean optional and ... means "one or more".',
      ],
      examples: [['git push origin <branch>', 'Typed as: git push origin feature/login']],
      watch: ['Typed literally, < and > are redirects: the shell would try to read from a file called branch.'],
      related: ['name', 'branch'],
   },

   /* ---------- Git ---------- */
   {
      id: 'branch', group: 'Git', title: 'Branch name', short: 'main, dev, feature/login…',
      icon: 'M6 3v18M6 15c0-4 12-2 12-8M18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
      what: 'The name of a line of work, like main, dev or feature/login. A branch is a label that points at its newest commit and moves forward every time you commit on it.',
      rules: [
         'Slashes are part of the name: feature/login is one branch, not a folder.',
         'No spaces: use - or / between words.',
         'main (master in older repos) is the usual default branch.',
      ],
      examples: [
         ['git switch -c feature/login', 'Make a new branch and switch to it'],
         ['git merge feature/login', 'Bring that branch\'s work into the one you are on'],
         ['git branch -d feature/login', 'Delete the branch once it is merged'],
      ],
      watch: ['origin/feature/login is your copy of the branch as it was on the remote; feature/login is your own. They differ until you push or pull.'],
      related: ['remote', 'revision', 'range'],
   },
   {
      id: 'remote', group: 'Git', title: 'Remote name (origin)', short: 'Another copy of the repo, usually on GitHub',
      icon: 'M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18Z',
      what: 'A short name for another copy of the repository, usually on GitHub. origin is the one you cloned from; upstream is the usual name for the original project when you work on a fork.',
      rules: [
         'git remote -v lists the remotes and their addresses.',
         'git push origin main sends your main branch to origin.',
         'origin/main, with a slash, is your snapshot of main on origin from the last time you fetched.',
      ],
      examples: [
         ['git push origin feature/login', 'Send a branch to origin'],
         ['git fetch upstream', 'Get the latest from the original project'],
         ['git remote add upstream https://github.com/owner/project.git', 'Add a second remote'],
      ],
      watch: ['origin is not special to Git: it is just the default name, and a repo can have any number of remotes.'],
      related: ['branch', 'url', 'ssh'],
   },
   {
      id: 'hash', group: 'Git', title: 'Commit hash', short: 'The unique ID of a commit',
      icon: 'M9.5 4 7.5 20M16.5 4l-2 16M4 9h16M3.5 15h16',
      what: 'The ID Git gives every commit: 40 characters of 0-9 and a-f. The first 7 or so are enough, as long as they are unique in your repo.',
      rules: [
         'git log --oneline shows a short hash next to each commit message.',
         'Use a hash to point at that exact commit: git show 3f2a9c1.',
         'Hashes never change, so they are the safest way to name a commit in notes or scripts.',
      ],
      examples: [
         ['git show 3f2a9c1', 'What changed in that commit'],
         ['git revert 3f2a9c1', 'Undo that commit with a new one'],
         ['git checkout 3f2a9c1 -- src/app.js', 'Get one file back as it was in that commit'],
      ],
      watch: ['Rebasing or amending makes new commits with new hashes; the old ones only live on in git reflog.'],
      related: ['revision', 'range', 'revpath'],
   },
   {
      id: 'revision', group: 'Git', title: 'Revision (HEAD~2)', short: 'Point at a commit without its hash',
      icon: 'M3.5 12a8.5 8.5 0 1 0 2.8-6.3M3.5 4v5h5M12 7.5V12l3 2',
      what: 'A way to name a commit by where it sits. HEAD is the commit you are on now; ~ and ^ step back from there.',
      rules: [
         'HEAD~1 is one commit back; HEAD~3 is three back.',
         'HEAD^ is the first parent (the same as HEAD~1); HEAD^2 is the second parent of a merge.',
         'Any branch name works the same way: main~2.',
         '@ is short for HEAD; @{u} is the branch\'s upstream; main@{yesterday} is main as it was yesterday.',
      ],
      examples: [
         ['git reset --soft HEAD~1', 'Undo the last commit but keep its changes staged'],
         ['git diff HEAD~3', 'Everything that changed in the last three commits'],
         ['git log @{u}..', 'Commits you have that the upstream does not'],
      ],
      watch: ['Some shells treat ^ specially (zsh, Windows cmd): quote it there, like "HEAD^".'],
      related: ['hash', 'range', 'branch'],
   },
   {
      id: 'range', group: 'Git', title: 'Commit range (a..b)', short: 'What one side has that the other doesn\'t',
      icon: 'M4 12h16M4 7.5v9M20 7.5v9',
      what: 'Two commits or branches with dots between them: the commits you can reach from the right side but not from the left.',
      rules: [
         'main..feature is what feature has that main does not.',
         'Leave a side empty to mean HEAD: origin/main.. is what you have not pushed yet.',
         'Three dots (a...b) is what either side has that the other does not; in git diff it means "changes since they split".',
      ],
      examples: [
         ['git log main..feature', 'Commits on feature that are not on main yet'],
         ['git log origin/main..', 'Your commits that are not pushed'],
         ['git diff main...feature', 'What feature changed since it branched off'],
      ],
      watch: ['git diff a..b compares the two ends; it does not list commits. Ranges read most naturally with git log.'],
      related: ['revision', 'branch', 'hash'],
   },
   {
      id: 'revpath', group: 'Git', title: 'rev:path', short: 'A file as it was in a commit',
      icon: 'M6 3h8l4 4v14H6ZM14 3v4h4',
      what: 'A commit, branch or tag, a colon, then a file path: that file exactly as it was in that version, without switching to it.',
      rules: [
         'git show main:README.md prints README.md as it is on main.',
         'HEAD~3:src/app.js is that file three commits ago.',
         'The path counts from the top of the repo, unless it starts with ./',
      ],
      examples: [
         ['git show main:package.json', 'Read a file from another branch'],
         ['git show HEAD~2:src/app.js > old-app.js', 'Save an older version of a file'],
      ],
      watch: ['To restore the old version into your working folder, git restore --source=HEAD~2 src/app.js does it in one step.'],
      related: ['revision', 'hash', 'path'],
   },
   {
      id: 'tag', group: 'Git', title: 'Version tag', short: 'A name pinned to a release',
      icon: 'M3 12V4h8l10 10-8 8ZM7.5 7.5h.01',
      what: 'A name pinned to one commit, usually a release like v1.4.0. Unlike a branch, a tag never moves when you commit.',
      rules: [
         'Version tags usually follow MAJOR.MINOR.PATCH, like v2.1.0.',
         'git tag -a v1.0.0 -m "First release" makes an annotated tag with a message.',
         'Tags are not pushed on their own: git push origin v1.0.0, or git push --tags for all of them.',
      ],
      examples: [
         ['git checkout v1.0.0', 'Look at the code as it was in that release'],
         ['git push origin v1.4.0', 'Share a tag'],
         ['git log v1.3.0..v1.4.0 --oneline', 'What went into a release'],
      ],
      watch: ['Checking out a tag leaves you on no branch (detached HEAD): make a branch before you commit there.'],
      related: ['revision', 'range'],
   },

   /* ---------- other machines ---------- */
   {
      id: 'url', group: 'Other machines', title: 'Web address (URL)', short: 'https://…',
      icon: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17',
      what: 'A full address on the web, starting with https:// or http://. Tools like curl, wget and git clone fetch from it.',
      rules: [
         'Put URLs with ? or & in quotes: the shell reads & as "run in the background" and ? as a wildcard.',
         'https://github.com/owner/repo.git and git@github.com:owner/repo.git are the same repo, over HTTPS and over SSH.',
         'curl -L follows redirects, which most download links need.',
      ],
      examples: [
         ['git clone https://github.com/TriLiCiT/Terminal-Options.git', 'Copy a repository from GitHub over HTTPS'],
         ['curl -LO https://example.com/tool.tar.gz', 'Download a file and keep its name'],
         ['curl "https://api.example.com/items?page=2&limit=10"', 'Quoted because of the ? and &'],
      ],
      watch: ['Piping a download straight into a shell (curl … | sh) runs whatever the site sends: read the script first when you can.'],
      related: ['ssh', 'remote'],
   },
   {
      id: 'ssh', group: 'Other machines', title: 'SSH address (user@host:path)', short: 'A place on another machine, over SSH',
      icon: 'M4 5h16v10H4ZM8 19h8M12 15v4M7.5 9.5l2 1.5-2 1.5',
      what: 'user@host:path names a file or folder on another computer, reached over SSH: which account, which machine and where on it.',
      rules: [
         'scp, rsync and git all read this form.',
         'Leave out the path (user@host:) and it means that user\'s home folder.',
         'git@github.com:owner/repo.git is GitHub\'s SSH address for a repo: it uses your SSH key instead of a password.',
      ],
      examples: [
         ['scp site.zip deploy@203.0.113.7:/var/www/', 'Copy a file to a folder on a server'],
         ['rsync -avz site/ deploy@trilicit.live:/var/www/site/', 'Mirror a folder to the server'],
         ['git clone git@github.com:TriLiCiT/Terminal-Options.git', 'Clone over SSH with your key'],
      ],
      watch: ['The colon matters: without it, scp treats user@host as a local file name and makes a copy right here.'],
      related: ['userhost', 'remotepath', 'url'],
   },
   {
      id: 'userhost', group: 'Other machines', title: 'user@host', short: 'Which account on which machine',
      icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c1-4 4-6 8-6s7 2 8 6',
      what: 'The account and the machine: a user name, an @, then the server\'s name or IP address. ssh logs you in as that user.',
      rules: [
         'Leave out user@ and ssh uses the same user name you have here.',
         '203.0.113.7 is an IP address; a name like trilicit.live works the same way.',
         'A Host entry in ~/.ssh/config lets you type ssh myserver instead of the whole thing.',
      ],
      examples: [
         ['ssh root@203.0.113.7', 'Log in to a server as root'],
         ['ssh -p 2222 deploy@trilicit.live', 'A server listening on a different port'],
         ['ssh-copy-id deploy@203.0.113.7', 'Put your SSH key on the server'],
      ],
      watch: ['Fresh servers often start with root; a normal user with sudo is safer for everyday work.'],
      related: ['ssh', 'remotepath'],
   },
   {
      id: 'remotepath', group: 'Other machines', title: 'Remote path (host:path)', short: 'host:path without a user',
      icon: 'M4 5h16v10H4ZM8 19h8M12 15v4',
      what: 'host:path with no user in front: a location on another machine, logging in as your own user name or the one set in ~/.ssh/config.',
      rules: [
         'rsync and scp read host:path as remote and plain paths as local.',
         'host:~/backups is the backups folder in your home on that machine.',
      ],
      examples: [
         ['scp server:/var/log/nginx/error.log .', 'Copy a server\'s log here'],
         ['rsync -av myserver:backups/ ./backups/', 'Pull a folder down from a server set up in ~/.ssh/config'],
      ],
      watch: ['C:/Users looks like host:path to these tools; in WSL write /mnt/c/Users instead.'],
      related: ['ssh', 'userhost'],
   },

   /* ---------- jobs and placeholders ---------- */
   {
      id: 'job', group: 'Jobs and placeholders', title: 'Job number (%1)', short: 'A job you started in this shell',
      icon: 'M12 3 3 8l9 5 9-5ZM3 13l9 5 9-5',
      what: '%1, %2 and so on name the jobs you started from this shell, with & or by pausing with Ctrl+Z. jobs lists them.',
      rules: [
         'fg %1 brings job 1 back to the front; bg %2 lets job 2 carry on in the background.',
         'kill %1 stops job 1 without looking up its process ID.',
         '%% (or %+) is the most recent job.',
      ],
      examples: [
         ['jobs', 'List this shell\'s jobs'],
         ['fg %1', 'Bring job 1 to the front'],
         ['kill %2', 'Stop job 2'],
      ],
      watch: ['Job numbers belong to one shell: another terminal cannot see them. Use process IDs (ps, pgrep) there.'],
      related: ['number'],
   },
   {
      id: 'findph', group: 'Jobs and placeholders', title: '{} placeholder', short: 'Each item find or xargs hands over',
      icon: 'M9 4C6 4 7 8 7 10s-2 2-2 2 2 0 2 2-1 6 2 6M15 4c3 0 2 4 2 6s2 2 2 2-2 0-2 2 1 6-2 6',
      what: 'Inside find -exec (and xargs -I {}), {} is replaced by each item, one at a time: each file find found, or each line xargs read.',
      rules: [
         'find . -name "*.tmp" -exec rm {} \\; runs rm once per file.',
         'End -exec with \\; for one file at a time, or with + to pass many files at once (faster).',
         'xargs -I {} lets you put the item anywhere in the command.',
      ],
      examples: [
         ['find . -name "*.log" -exec gzip {} +', 'Compress every log file'],
         ['ls *.png | xargs -I {} cp {} backup/', 'Copy each PNG into backup'],
      ],
      watch: ['Try -exec echo {} \\; first to see exactly what would run.'],
      related: ['glob', 'path'],
   },
];
