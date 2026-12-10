/* 🔗 Shell Power Tools */

TO.add({
  id: 'operators', name: 'pipes & redirects', cat: 'shell', level: 'core',
  summary: 'Glue commands together: | > >> 2>&1 && || ; and friends.',
  syntax: 'cmd1 | cmd2    cmd > file    cmd1 && cmd2 ...',
  operand: { ph: '', v: '' },
  about: 'These are not commands but shell operators, and they are where the terminal gets its power. Every program has three streams: stdin (0, input), stdout (1, normal output) and stderr (2, errors). Pipes connect one program\'s stdout to the next one\'s stdin. Redirects send streams to files. Control operators decide whether the next command runs based on the previous one\'s exit code (0 = success). Click an operator below for a deep dive.',
  opts: [
    { f: '|', sub: true, t: 'Pipe: send output into the next command', d: 'cmd1 | cmd2 runs both at the same time, streaming cmd1\'s stdout into cmd2\'s stdin. Only stdout goes through; errors still print to the screen. Chain as many as you like: the Unix philosophy is small tools combined with pipes.', ex: 'cat access.log | grep 404 | wc -l' },
    { f: '>', sub: true, t: 'Redirect output to a file (overwrite)', d: 'Creates the file or EMPTIES it first, then writes. The emptying happens before the command runs, so sort f > f destroys f. set -o noclobber protects files; >| overrides it.', ex: 'ls -la > listing.txt' },
    { f: '>>', sub: true, t: 'Append output to a file', d: 'Adds to the end instead of replacing. The safe choice for logs.', ex: 'echo "$(date) deployed" >> deploy.log' },
    { f: '<', sub: true, t: 'Feed a file into stdin', d: 'Gives a file to a command that reads standard input: wc -l < file prints just the number, with no filename.', ex: 'mysql mydb < dump.sql' },
    { f: '2>', sub: true, t: 'Redirect errors (stderr)', d: 'Stream 2 is errors. 2>/dev/null throws them away, which is how you silence "Permission denied" spam from find.', ex: 'find / -name nginx.conf 2>/dev/null' },
    { f: '2>&1', sub: true, t: 'Send errors to wherever output goes', d: 'Order matters: cmd > log 2>&1 puts both in the log; cmd 2>&1 > log does not (stderr was pointed at the screen before stdout moved). Bash shortcut: &> log.', ex: 'npm run build > build.log 2>&1' },
    { f: '&>', sub: true, t: 'Bash: both stdout and stderr to a file', d: 'Short for > file 2>&1. &>> appends both.', ex: 'node bot.js &>> bot.log' },
    { f: '&&', sub: true, t: 'AND: run the next command only if this one succeeded', d: 'The safe way to chain steps: if a step fails, the chain stops. mkdir x && cd x will not cd if mkdir failed.', ex: 'npm ci && npm run build && npm start' },
    { f: '||', sub: true, t: 'OR: run the next command only if this one failed', d: 'Fallbacks and error messages: cd dir || exit 1. Combined: cmd && echo ok || echo failed.', ex: 'ping -c1 host >/dev/null || echo "host down"' },
    { f: ';', sub: true, t: 'Run the next command regardless', d: 'Sequential, no conditions. Fine when the second step does not depend on the first.', ex: 'cd ~; ls' },
    { f: '&', sub: true, t: 'Run in the background', d: 'The shell starts the command and immediately gives you the prompt back. See jobs / bg / fg.', ex: 'python3 -m http.server &' },
    { f: '$( )', sub: true, t: 'Command substitution: use output as text', d: 'Runs the inner command and pastes its output into the outer command. Quote it ("$(...)") to keep spaces intact.', ex: 'echo "Today is $(date +%A)"' },
    { f: '<( )', sub: true, t: 'Process substitution: output as a temporary file', d: 'For commands that need file names: diff <(ls a) <(ls b) compares two command outputs.', ex: 'diff <(sort a.txt) <(sort b.txt)' },
    { f: "<<'EOF'", sub: true, t: 'Heredoc: multi-line input inline', d: 'Everything up to the closing EOF line is fed as stdin. Quoting \'EOF\' stops $variables from being expanded inside.', ex: "cat <<'EOF' > config.yml\nport: 3000\nEOF" },
    { f: 'tee', sub: true, t: 'Split output: screen AND file', d: 'cmd | tee file shows output and saves it. tee -a appends. sudo tee writes to root-owned files.', ex: 'npm test | tee test-results.txt' },
    { f: '$?', sub: true, t: 'Exit code of the last command', d: '0 means success, anything else is an error code. echo $? right after a command to check it.', ex: 'grep -q x file; echo $?' }
  ],
  examples: [
    { c: 'cmd > out.log 2>&1', d: 'Capture everything a command prints.' },
    { c: "history | awk '{print $2}' | sort | uniq -c | sort -rn | head", d: 'Your 10 most-used commands.' }
  ],
  demo: { c: 'cat access.log | grep " 404 " | wc -l', out: '37' },
  related: ['xargs', 'tee', 'jobs'],
  quiz: [
    { q: 'Save both output and errors of a build to build.log.', a: 'npm run build > build.log 2>&1', wrong: ['npm run build 2>&1 > build.log', 'npm run build | build.log', 'npm run build >> 2 build.log'] },
    { q: 'Run npm start only if npm install succeeded.', a: 'npm install && npm start', wrong: ['npm install || npm start', 'npm install | npm start', 'npm install & npm start'] },
    { q: 'Hide "Permission denied" errors from find.', a: 'find / -name x 2>/dev/null', wrong: ['find / -name x >/dev/null', 'find / -name x | /dev/null', 'find / -name x 1>/dev/null'] }
  ]
});

TO.add({
  id: 'echo', name: 'echo / printf', cat: 'shell', level: 'core',
  summary: 'Print text and variables.',
  syntax: 'echo [-neE] [STRING]...   |   printf FORMAT [ARG]...',
  operand: { ph: 'STRING', v: '"Hello $USER"' },
  about: 'echo prints its arguments followed by a newline. Double quotes expand variables ("$HOME"), single quotes print literally (\'$HOME\'). printf is the more precise tool: it uses a format string like C\'s printf, never adds a newline unless you include \\n, and behaves the same on every system, so scripts prefer it.',
  opts: [
    { f: '-n', t: 'No trailing newline', d: 'Leaves the cursor on the same line: useful for prompts or building output in pieces.', ex: 'echo -n "Continue? "' },
    { f: '-e', t: 'Interpret escapes like \\n \\t \\e', d: 'echo -e "a\\tb\\nc" prints a tab and a new line. Also enables color codes: echo -e "\\e[32mgreen\\e[0m".', ex: 'echo -e "\\e[33mWarning\\e[0m"' },
    { f: '-E', t: 'Do not interpret escapes (default in bash)', d: 'Explicitly prints backslashes as-is.', ex: 'echo -E "C:\\new"' },
    { f: 'printf', sub: true, t: 'printf FORMAT ARGS: precise formatting', d: '%s string, %d integer, %.2f decimal with 2 places, %-10s left-pad to 10. The format repeats for extra arguments, so printf "%s\\n" a b c prints three lines.', ex: 'printf "%-10s %5.1f%%\\n" CPU 12.345' }
  ],
  examples: [
    { c: 'echo $PATH', d: 'Where the shell looks for programs.' },
    { c: "echo 'export EDITOR=nvim' >> ~/.bashrc", d: 'Append a line to your shell config.' }
  ],
  demo: { c: 'printf "%-8s %s\\n" User "$USER" Shell "$SHELL"', out: 'User     trillicit\nShell    /bin/bash' },
  related: ['printf', 'cat', 'export'],
  quiz: [{ q: 'Print $HOME literally, without expanding it.', a: "echo '$HOME'", wrong: ['echo "$HOME"', 'echo $HOME', 'echo -e $HOME'] }]
});

TO.add({
  id: 'export', name: 'export', cat: 'shell', level: 'core',
  summary: 'Set environment variables that programs you start can see.',
  syntax: 'export NAME=VALUE   |   export -p   |   export -n NAME',
  operand: { ph: 'NAME=VALUE', v: 'NODE_ENV=production' },
  about: 'A plain NAME=value creates a shell variable only the current shell sees. export marks it for the environment, so every program started from this shell inherits it (Node reads it as process.env.NAME). It lasts only for this session; to make it permanent add the export line to ~/.bashrc (or ~/.zshrc). No spaces around =. To set a variable for one command only: NAME=value command.',
  opts: [
    { f: 'NAME=VALUE', sub: true, t: 'Create and export in one step', d: 'Quote values with spaces: export GREETING="hi there".', ex: 'export NODE_ENV=production' },
    { f: 'PATH', sub: true, t: 'Add a folder to PATH', d: 'PATH is the list of folders searched for commands. Append, do not replace: export PATH="$HOME/.local/bin:$PATH".', ex: 'export PATH="$HOME/.local/bin:$PATH"' },
    { f: '-p', t: 'List all exported variables', d: 'Shows declare -x lines for everything in the environment. env and printenv show the same in a simpler form.', ex: 'export -p | grep NODE' },
    { f: '-n', t: 'Un-export (keep as a shell-only variable)', d: 'Stops passing it to child programs. unset NAME removes it completely.', ex: 'export -n DEBUG' },
    { f: 'set -a', sub: true, t: 'Load a whole .env file into the environment', d: 'set -a auto-exports every variable you assign; source .env; set +a turns it off. A quick way to use .env files in the shell.', ex: 'set -a; source .env; set +a' }
  ],
  examples: [
    { c: 'PORT=8080 node server.js', d: 'A variable for one command only.' },
    { c: "echo 'export PATH=\"$HOME/bin:$PATH\"' >> ~/.bashrc && source ~/.bashrc", d: 'Make a PATH change permanent.' }
  ],
  demo: { c: 'export DISCORD_TOKEN=xxxx; printenv DISCORD_TOKEN', out: 'xxxx' },
  warn: 'Exported secrets are visible to every program you start and end up in shell history if typed inline. For bots, keep them in a .env file that is in .gitignore.',
  related: ['env', 'source', 'echo', 'alias'],
  quiz: [{ q: 'Add ~/.local/bin to PATH without losing existing entries.', a: 'export PATH="$HOME/.local/bin:$PATH"', wrong: ['export PATH=~/.local/bin', 'PATH += ~/.local/bin', 'set PATH ~/.local/bin'] }]
});

TO.add({
  id: 'alias', name: 'alias', cat: 'shell', level: 'core',
  summary: 'Create your own shortcuts for long commands.',
  syntax: "alias NAME='COMMAND'   |   unalias NAME",
  operand: { ph: "NAME='COMMAND'", v: "ll='ls -lah'" },
  about: 'An alias replaces the first word of a command with something longer. They are perfect for commands you type every day. Defined at the prompt they vanish when you close the terminal; put them in ~/.bashrc (or a ~/.bash_aliases file sourced from it) to keep them. Aliases cannot take arguments in the middle; for that, write a shell function.',
  opts: [
    { f: "NAME='CMD'", sub: true, t: 'Define an alias', d: 'Use single quotes so variables expand when the alias is USED, not when it is defined. No spaces around =.', ex: "alias gs='git status -sb'" },
    { f: '-p', t: 'List all aliases', d: 'alias with no arguments does the same.', ex: 'alias -p' },
    { f: 'unalias', sub: true, t: 'Remove an alias', d: 'unalias -a removes all of them for this session.', ex: 'unalias ll' },
    { f: '\\cmd', sub: true, t: 'Bypass an alias once', d: 'Put a backslash before the name: \\rm runs the real rm even if rm is aliased to rm -i. command rm does the same.', ex: '\\ls' },
    { f: 'function', sub: true, t: 'When you need arguments: a function', d: 'mkcd() { mkdir -p "$1" && cd "$1"; } in ~/.bashrc creates a mkcd command that takes a folder name.', ex: 'mkcd() { mkdir -p "$1" && cd "$1"; }' }
  ],
  examples: [
    { c: "alias update='sudo pacman -Syu'", d: 'One word to update Arch.' },
    { c: "alias ports='sudo ss -tulpn'", d: 'What is listening?' },
    { c: "alias win='cd /mnt/c/Users/Trili'", d: 'Jump to your Windows home from WSL.' }
  ],
  demo: { c: "alias ll='ls -lah --group-directories-first'; type ll", out: "ll is aliased to `ls -lah --group-directories-first'" },
  related: ['type', 'source', 'export'],
  quiz: [{ q: 'rm is aliased to rm -i. Run the plain rm once.', a: '\\rm file', wrong: ['rm -f file', 'unalias rm file', 'alias rm file'] }]
});

TO.add({
  id: 'history', name: 'history', cat: 'shell', level: 'handy',
  summary: 'See and reuse commands you ran before.',
  syntax: 'history [N]   |   !N   |   !!   |   Ctrl+R',
  operand: { ph: 'N', v: '' },
  about: 'Bash remembers your commands in ~/.bash_history. history lists them with numbers, and history expansion lets you rerun them: !! (last command), !42 (number 42), !git (last command starting with git), !$ (last argument of the previous command). The best trick is interactive search: press Ctrl+R and start typing any part of an old command; press Ctrl+R again to cycle through matches.',
  opts: [
    { f: 'N', sub: true, t: 'Show the last N entries', d: 'history 20 shows the recent 20.', ex: 'history 20' },
    { f: '-c', t: 'Clear this session\'s history', d: 'Wipes the in-memory list. Remove a single entry with history -d N.', ex: 'history -c' },
    { f: '-d', arg: 'N', v: '501', t: 'Delete one entry', d: 'Use it to remove a command where you accidentally typed a password.', ex: 'history -d 501' },
    { f: '-w', t: 'Write history to the file now', d: 'Normally written when the shell exits. -a appends this session\'s new lines.', ex: 'history -w' },
    { f: '!!', sub: true, t: 'Repeat the last command', d: 'sudo !! is the most famous use.', ex: 'sudo !!' },
    { f: '!$', sub: true, t: 'Last argument of the previous command', d: 'mkdir long/path/name then cd !$. Alt+. inserts it interactively and cycles further back.', ex: 'cd !$' },
    { f: 'Ctrl+R', sub: true, t: 'Reverse-search your history', d: 'Type a fragment, Enter to run, → to edit first, Ctrl+G to cancel. fzf makes this even better.', ex: 'Ctrl+R' }
  ],
  examples: [{ c: 'history | grep docker', d: 'Find that docker command you ran last week.' }],
  tips: ['In ~/.bashrc: HISTSIZE=100000, HISTCONTROL=ignoreboth:erasedups, shopt -s histappend for a long, deduplicated history.', 'Start a command with a space to keep it out of history (with ignorespace).'],
  demo: { c: 'history 3', out: ' 1021  git status\n 1022  npm run dev\n 1023  history 3' },
  related: ['alias', 'fc'],
  quiz: [{ q: 'Interactively search old commands while typing.', a: 'Ctrl+R', wrong: ['history -s', '!!', 'Ctrl+F'] }]
});

TO.add({
  id: 'man', name: 'man / --help / tldr', cat: 'shell', level: 'core',
  summary: 'Read the manual for any command.',
  syntax: 'man [SECTION] PAGE   |   CMD --help   |   tldr CMD',
  operand: { ph: 'PAGE', v: 'tar' },
  about: 'Every option on this site came from somewhere: the man pages. man tar opens the full manual in less (search with /, quit with q). Pages are in sections: 1 user commands, 5 file formats (man 5 crontab), 8 admin commands. Most programs also print a quick summary with --help. tldr (sudo pacman -S tldr) gives short, practical examples, a nice middle ground.',
  opts: [
    { f: '-k', arg: 'KEYWORD', v: 'compress', t: 'Search all manual descriptions', d: 'Same as apropos: "which command does X?". Run sudo mandb once if it finds nothing.', ex: 'man -k "disk usage"' },
    { f: '-f', arg: 'PAGE', v: 'ls', t: 'One-line description (whatis)', d: 'What is this command, in one line?', ex: 'man -f rsync' },
    { f: 'SECTION', sub: true, t: 'Open a specific section', d: 'man 5 crontab explains the crontab file format, while man crontab (section 1) explains the command.', ex: 'man 5 crontab' },
    { f: '--help', sub: true, t: 'Quick option summary', d: 'Faster than man for a reminder. Pipe it into less or grep: tar --help | grep -- --exclude.', ex: 'grep --help | grep -i context' },
    { f: 'tldr', sub: true, t: 'Community cheat sheets', d: 'The 5 or 6 most useful examples for a command.', ex: 'tldr tar' },
    { f: 'help', sub: true, t: 'Help for shell builtins', d: 'cd, export, alias and history are part of bash, so help cd works where man cd may not.', ex: 'help cd' },
    { f: 'type', sub: true, t: 'What IS this command?', d: 'type ll says alias, type cd says builtin, type grep shows the file. which only finds files.', ex: 'type -a ls' }
  ],
  examples: [{ c: 'man -k archive', d: 'Every command related to archives.' }],
  demo: { c: 'man -f tar', out: 'tar (1)              - an archiving utility' },
  related: ['less', 'type', 'which'],
  quiz: [{ q: 'Find commands related to a keyword when you do not know the name.', a: 'man -k keyword', wrong: ['man keyword', 'help keyword', 'which keyword'] }]
});

TO.add({
  id: 'source', name: 'source', cat: 'shell', level: 'handy',
  summary: 'Run a script inside the current shell (reload your config).',
  syntax: 'source FILE [ARGS]   |   . FILE',
  operand: { ph: 'FILE', v: '~/.bashrc' },
  about: 'Running ./script.sh starts a new child shell, so any variables, aliases or cd it does disappear when it ends. source (or its one-character synonym .) runs the file in YOUR current shell, so its changes stick. That is why you source ~/.bashrc after editing it, and why Python virtual environments are activated with source venv/bin/activate.',
  opts: [
    { f: '~/.bashrc', sub: true, t: 'Reload your shell config', d: 'Apply new aliases and exports without opening a new terminal. exec bash is the heavier alternative (starts a fresh shell).', ex: 'source ~/.bashrc' },
    { f: '.', sub: true, t: 'Dot: the POSIX spelling', d: '. file is identical, and works in sh and dash where source may not.', ex: '. ./env.sh' },
    { f: 'venv', sub: true, t: 'Activate a Python virtual environment', d: 'Changes PATH and the prompt in the current shell; deactivate undoes it.', ex: 'source .venv/bin/activate' }
  ],
  demo: { c: 'source ~/.bashrc && alias ll', out: "alias ll='ls -lah --group-directories-first'" },
  related: ['export', 'alias', 'bash'],
  quiz: [{ q: 'Apply edits to ~/.bashrc in the current terminal.', a: 'source ~/.bashrc', wrong: ['bash ~/.bashrc', './.bashrc', 'reload ~/.bashrc'] }]
});

TO.add({
  id: 'which', name: 'which / type', cat: 'shell', level: 'handy',
  summary: 'Find out where a command lives and what it really is.',
  syntax: 'which [-a] NAME   |   type [-a] NAME',
  operand: { ph: 'NAME', v: 'node' },
  about: 'When you type node, the shell searches the folders in $PATH in order and runs the first match. which shows that file. type goes further: it also reports aliases, functions and builtins, which which cannot see. Use them when the wrong version runs (e.g. Windows node.exe from /mnt/c winning over Linux node inside WSL).',
  opts: [
    { f: '-a', t: 'Show every match in PATH, not just the first', d: 'Reveals shadowed duplicates: which -a node may list both /usr/bin/node and a Windows path.', ex: 'which -a node' },
    { f: 'type', sub: true, t: 'type NAME: alias, builtin, function or file?', d: 'type -a ls shows the alias AND the real file.', ex: 'type -a ls' },
    { f: 'command -v', sub: true, t: 'Script-safe existence check', d: 'Prints the path and returns 0 if a command exists. The portable way to test in scripts: command -v git >/dev/null || echo "install git".', ex: 'command -v docker >/dev/null && echo yes' }
  ],
  examples: [{ c: 'which -a node npm', d: 'WSL: make sure Linux node, not Windows node, comes first.' }],
  tips: ['Stop Windows programs from leaking into WSL PATH: in /etc/wsl.conf add [interop] appendWindowsPath=false.'],
  demo: { c: 'type -a ls node', out: "ls is aliased to `ls --color=auto'\nls is /usr/bin/ls\nnode is /usr/bin/node" },
  related: ['man', 'export', 'alias'],
  quiz: [{ q: 'Show EVERY node in your PATH, in priority order.', a: 'which -a node', wrong: ['which node', 'find / -name node', 'type node -all'] }]
});

TO.add({
  id: 'wsl', name: 'wsl (Windows side)', cat: 'shell', level: 'handy',
  summary: 'Manage WSL distros from PowerShell or CMD.',
  syntax: 'wsl.exe [OPTION]...',
  operand: { ph: '', v: '' },
  about: 'wsl.exe runs on the Windows side (PowerShell, CMD, Windows Terminal). It starts distros, lists them, shuts them down, backs them up and moves them. Many fixes ("my /etc/wsl.conf change did nothing", "WSL is using too much RAM") start with wsl --shutdown. From inside Linux you can still call it as wsl.exe.',
  opts: [
    { f: '-l -v', l: '--list --verbose', t: 'List distros with state and WSL version', d: 'Shows each distro, Running/Stopped, and whether it is WSL 1 or 2. The * marks the default.', ex: 'wsl -l -v' },
    { f: '--shutdown', t: 'Stop all distros and the WSL VM', d: 'Required after editing /etc/wsl.conf or .wslconfig. Also frees memory WSL is holding.', ex: 'wsl --shutdown' },
    { f: '-t', l: '--terminate', arg: 'DISTRO', v: 'archlinux', t: 'Stop one distro', d: 'Leaves others running.', ex: 'wsl -t archlinux' },
    { f: '-d', l: '--distribution', arg: 'DISTRO', v: 'archlinux', t: 'Open a specific distro', d: 'Start a shell in that distro (or run a command in it).', ex: 'wsl -d archlinux' },
    { f: '-u', l: '--user', arg: 'USER', v: 'root', t: 'Log in as a different user', d: 'wsl -u root is the rescue door when you broke sudo.', ex: 'wsl -d archlinux -u root' },
    { f: '-s', l: '--set-default', arg: 'DISTRO', v: 'archlinux', t: 'Set the default distro', d: 'Which distro plain wsl opens.', ex: 'wsl -s archlinux' },
    { f: '--export', arg: 'DISTRO FILE', v: 'archlinux D:\\arch.tar', t: 'Back up a distro to a tar file', d: 'A complete snapshot you can restore with --import (also a way to move a distro to another drive).', ex: 'wsl --export archlinux D:\\backup\\arch.tar' },
    { f: '--import', arg: 'NAME DIR FILE', v: 'arch2 D:\\WSL\\arch2 D:\\arch.tar', t: 'Restore / clone a distro', d: 'Creates a distro from an exported tar in the folder you choose.', ex: 'wsl --import arch2 D:\\WSL\\arch2 D:\\backup\\arch.tar' },
    { f: '--update', t: 'Update WSL itself', d: 'Gets the latest WSL and kernel from Microsoft.', ex: 'wsl --update' },
    { f: '--status', t: 'Default distro, version and kernel', d: 'Quick health check.', ex: 'wsl --status' }
  ],
  examples: [{ c: 'wsl -d archlinux -u root', d: 'Get into Arch as root to fix a broken sudoers.' }],
  demo: { c: 'wsl -l -v', out: '  NAME         STATE           VERSION\n* archlinux    Running         2\n  Ubuntu       Stopped         2' },
  tips: ['Open the current Linux folder in Windows Explorer: explorer.exe .', 'Cap WSL memory in C:\\Users\\Trili\\.wslconfig: [wsl2] memory=8GB'],
  related: ['uname', 'systemctl'],
  quiz: [{ q: 'You edited /etc/wsl.conf. What applies it?', a: 'wsl --shutdown (then reopen)', wrong: ['source /etc/wsl.conf', 'sudo systemctl restart wsl', 'wsl --update'] }]
});
