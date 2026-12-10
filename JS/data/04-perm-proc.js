/* 🔐 Permissions & Users + ⚙️ Processes & Jobs */

TO.add({
  id: 'chmod', name: 'chmod', cat: 'perm', level: 'core',
  summary: 'Change who can read, write and run a file.',
  syntax: 'chmod [OPTION]... MODE FILE...',
  operand: { ph: 'FILE', v: 'deploy.sh' },
  about: 'Every file has three permission sets: user (owner), group and others. Each set has read (r=4), write (w=2) and execute (x=1). Add the numbers per set to get octal modes: 7 = rwx, 6 = rw-, 5 = r-x, 4 = r--. So 755 means owner rwx, everyone else r-x, and 644 means owner rw-, everyone else r--. Symbolic modes are often clearer: u+x adds execute for the owner, go-w removes write from group and others, a=r sets read-only for all. On folders, x means "may enter" and r means "may list".',
  opts: [
    { f: '+x', sub: true, grp: 'mode', t: 'Make executable', d: 'Adds execute for everyone (subject to your umask). This is what you need before ./script.sh will run. u+x gives it to the owner only.', ex: 'chmod +x deploy.sh' },
    { f: '755', sub: true, grp: 'mode', t: 'rwxr-xr-x: scripts and folders', d: 'Owner can do everything; others can read and run (or enter, for folders). The standard for directories and executables.', ex: 'chmod 755 bin/start' },
    { f: '644', sub: true, grp: 'mode', t: 'rw-r--r--: normal files', d: 'Owner reads and writes; everyone else reads. The default for web files and documents.', ex: 'chmod 644 index.html' },
    { f: '600', sub: true, grp: 'mode', t: 'rw-------: private files', d: 'Only the owner can read or write. SSH refuses to use a private key that is more open than this.', ex: 'chmod 600 ~/.ssh/id_ed25519' },
    { f: '700', sub: true, grp: 'mode', t: 'rwx------: private folders', d: 'Only the owner can enter, list or create. Required for ~/.ssh.', ex: 'chmod 700 ~/.ssh' },
    { f: 'go-rwx', sub: true, grp: 'mode', t: 'Symbolic: strip group and others', d: 'Removes all permissions from group (g) and others (o) while leaving the owner untouched. Symbolic modes change only what you mention.', ex: 'chmod go-rwx secrets.env' },
    { f: '-R', l: '--recursive', t: 'Apply to folders and everything inside', d: 'Careful: chmod -R 755 makes every file executable too. To treat files and folders differently, use find (see examples) or a capital X.', ex: 'chmod -R u+rwX,go+rX site/' },
    { f: 'X', sub: true, t: 'Capital X: execute only for folders (or already-executable files)', d: 'In a symbolic mode, X adds execute to directories but not to regular files. chmod -R a+rX is the clean way to make a tree readable.', ex: 'chmod -R a+rX public/' },
    { f: '-v', l: '--verbose', t: 'Report every file processed', d: 'Prints each change, including the old and new mode.', ex: 'chmod -v 644 *.html' },
    { f: '-c', l: '--changes', t: 'Report only files that actually changed', d: 'Quieter than -v on big trees.', ex: 'chmod -Rc go-w ~/projects' },
    { f: '--reference', arg: 'RFILE', v: 'good.sh', t: 'Copy permissions from another file', d: 'Make this file\'s mode match RFILE\'s.', ex: 'chmod --reference=old.sh new.sh' },
    { f: 'u+s', sub: true, t: 'setuid / setgid / sticky bits', d: 'Special bits: u+s runs a program as its owner (how passwd works), g+s on a folder makes new files inherit the group, +t (sticky) on a shared folder like /tmp means only owners can delete their files. Written as a leading digit: 4755, 2775, 1777.', ex: 'chmod g+s /srv/shared' }
  ],
  examples: [
    { c: 'chmod +x script.sh && ./script.sh', d: 'Make a script runnable and run it.' },
    { c: 'find site -type d -exec chmod 755 {} + && find site -type f -exec chmod 644 {} +', d: 'Correct web permissions: folders 755, files 644.' },
    { c: 'chmod 700 ~/.ssh && chmod 600 ~/.ssh/*', d: 'Fix "permissions are too open" SSH errors.' }
  ],
  demo: { c: 'chmod -v 755 deploy.sh', out: "mode of 'deploy.sh' changed from 0644 (rw-r--r--) to 0755 (rwxr-xr-x)" },
  warn: 'chmod -R 777 "fixes" permission errors by letting anyone change anything. It is almost never the right fix. Find out which user needs access and grant just that.',
  tips: ['Files in /mnt/c under WSL ignore chmod unless you enable metadata: add [automount] options = "metadata" to /etc/wsl.conf.', 'stat -c "%a %n" * shows octal modes for everything.'],
  related: ['chown', 'umask', 'ls', 'stat'],
  quiz: [
    { q: 'Your SSH key is rejected as "too open". Fix the key file.', a: 'chmod 600 ~/.ssh/id_ed25519', wrong: ['chmod 777 ~/.ssh/id_ed25519', 'chmod +x ~/.ssh/id_ed25519', 'chown 600 ~/.ssh/id_ed25519'] },
    { q: 'What does 755 mean?', a: 'rwxr-xr-x', wrong: ['rw-r--r--', 'rwxrwxrwx', 'rwx------'] }
  ]
});

TO.add({
  id: 'chown', name: 'chown', cat: 'perm', level: 'core',
  summary: 'Change who owns a file (and its group).',
  syntax: 'chown [OPTION]... [OWNER][:[GROUP]] FILE...',
  operand: { ph: 'OWNER:GROUP FILE', v: '$USER: ~/projects' },
  about: 'chown sets a file\'s owner and/or group. Write user:group to change both, user alone for just the owner, :group for just the group, or user: (trailing colon) to set the group to that user\'s login group. Giving files away requires root, so this almost always runs with sudo. The most common real-world use is taking back files that were accidentally created with sudo.',
  opts: [
    { f: '-R', l: '--recursive', t: 'Change a folder and everything inside', d: 'sudo chown -R $USER: ~/projects reclaims a whole tree. Never run it on / or system folders.', ex: 'sudo chown -R $USER: ~/projects' },
    { f: '-v', l: '--verbose', t: 'Print every file processed', d: 'Confirms each change.', ex: 'sudo chown -v www-data:www-data index.php' },
    { f: '-c', l: '--changes', t: 'Print only what actually changed', d: 'Less noisy than -v.', ex: 'sudo chown -Rc $USER: .' },
    { f: '-h', l: '--no-dereference', t: 'Change the symlink itself, not its target', d: 'By default chown follows a symlink to its target. -h changes the owner of the link.', ex: 'sudo chown -h me: link' },
    { f: '--reference', arg: 'RFILE', v: 'other.txt', t: 'Copy owner and group from another file', d: 'Match a file\'s ownership to a known-good file.', ex: 'sudo chown --reference=index.html new.html' },
    { f: '--from', arg: 'OWNER:GROUP', v: 'root:root', t: 'Only change files currently owned by this', d: 'A safety filter: change only files that are currently root-owned, for example.', ex: 'sudo chown -R --from=root $USER ~/projects' }
  ],
  examples: [
    { c: 'sudo chown -R $USER:$USER ~/projects', d: 'Fix "permission denied" after running npm or git with sudo.' },
    { c: 'sudo chown -R http:http /srv/http', d: 'Arch: give the web server user its files.' }
  ],
  demo: { c: 'sudo chown -v trillicit: notes.txt', out: "changed ownership of 'notes.txt' from root:root to trillicit:trillicit" },
  related: ['chmod', 'chgrp', 'id', 'sudo'],
  quiz: [{ q: 'You ran npm with sudo and now files are root-owned. Take the whole folder back.', a: 'sudo chown -R $USER: .', wrong: ['chmod -R 777 .', 'chown $USER .', 'sudo chmod -R $USER .'] }]
});

TO.add({
  id: 'sudo', name: 'sudo', cat: 'perm', level: 'core',
  summary: 'Run a command as root (or another user).',
  syntax: 'sudo [OPTION]... COMMAND',
  operand: { ph: 'COMMAND', v: 'pacman -Syu' },
  about: 'sudo ("superuser do") runs one command with root privileges after checking that you are allowed to, which is configured in /etc/sudoers (on Arch: members of the wheel group, once that line is uncommented with visudo). It asks for YOUR password, not root\'s, and remembers it for about 5 minutes. Use it only for commands that need it; running everyday tools like npm or git with sudo creates root-owned files that cause permission headaches later.',
  opts: [
    { f: '-i', l: '--login', grp: 'shell', t: 'Open a root login shell', d: 'Like logging in as root: root\'s environment, root\'s home, a # prompt. Type exit when done. Prefer single commands where possible.', ex: 'sudo -i' },
    { f: '-s', l: '--shell', grp: 'shell', t: 'Open a root shell, keep your environment', d: 'Starts a shell as root but in your current folder with most of your environment.', ex: 'sudo -s' },
    { f: '-u', l: '--user', arg: 'USER', v: 'postgres', t: 'Run as a different user (not root)', d: 'sudo -u postgres psql runs psql as the postgres user.', ex: 'sudo -u http ls /srv/http' },
    { f: '-E', l: '--preserve-env', t: 'Keep your environment variables', d: 'sudo normally resets the environment for safety. -E keeps it, for example to pass a proxy setting through. Use sparingly.', ex: 'sudo -E ./install.sh' },
    { f: '-l', l: '--list', t: 'Show what you are allowed to run', d: 'Prints your sudo rights from sudoers.', ex: 'sudo -l' },
    { f: '-k', l: '--reset-timestamp', t: 'Forget the cached password now', d: 'The next sudo asks for a password again. Good habit before walking away from a terminal.', ex: 'sudo -k' },
    { f: '-v', l: '--validate', t: 'Refresh the timeout without running anything', d: 'Enter your password up front before a long script that will need sudo partway through.', ex: 'sudo -v && ./long-setup.sh' },
    { f: '!!', sub: true, t: 'sudo !! = re-run the last command as root', d: 'Bash history expansion: !! is your previous command. Forgot sudo? Type sudo !!.', ex: 'sudo !!' },
    { f: 'tee', sub: true, t: 'Write to a root-owned file', d: 'sudo echo x > /etc/file fails, because the redirect is done by YOUR shell before sudo runs. Pipe into sudo tee instead (tee -a to append).', ex: "echo 'nameserver 1.1.1.1' | sudo tee /etc/resolv.conf" }
  ],
  examples: [
    { c: 'sudo visudo', d: 'Safely edit sudoers (it checks syntax so you cannot lock yourself out).' },
    { c: 'sudo usermod -aG wheel trillicit', d: 'Arch: allow a user to use sudo (after enabling %wheel in visudo).' }
  ],
  demo: { c: 'sudo -l', out: 'User trillicit may run the following commands on archwsl:\n    (ALL) ALL' },
  warn: 'Never curl | sudo bash scripts you have not read. sudo gives a command total control of the system.',
  related: ['su', 'chown', 'visudo', 'id'],
  quiz: [
    { q: 'Append a line to /etc/hosts (root-owned) from your normal shell.', a: "echo '1.2.3.4 site' | sudo tee -a /etc/hosts", wrong: ["sudo echo '1.2.3.4 site' >> /etc/hosts", "echo '1.2.3.4 site' >> sudo /etc/hosts", "sudo cat >> /etc/hosts"] },
    { q: 'You forgot sudo on the last command. Quickest fix?', a: 'sudo !!', wrong: ['sudo -l', 'sudo -k', 'su !!'] }
  ]
});

TO.add({
  id: 'id', name: 'id', cat: 'perm', level: 'handy',
  summary: 'Show who you are: user ID, group ID and every group you belong to.',
  syntax: 'id [OPTION]... [USER]',
  operand: { ph: 'USER', v: '' },
  about: 'Permissions are decided by numbers: your UID and the GIDs of your groups. id shows them all. It answers "am I in the docker / wheel group yet?" (remember: group changes only apply after you log out and back in, or run newgrp). whoami prints just the user name.',
  opts: [
    { f: '-u', l: '--user', grp: 'w', t: 'Only the user ID', d: 'Prints the number, e.g. 1000. 0 means you are root.', ex: 'id -u' },
    { f: '-g', l: '--group', grp: 'w', t: 'Only the primary group ID', d: 'The group new files get by default.', ex: 'id -g' },
    { f: '-G', l: '--groups', grp: 'w', t: 'All group IDs', d: 'Every group, as numbers.', ex: 'id -G' },
    { f: '-n', l: '--name', t: 'Names instead of numbers (with -u, -g or -G)', d: 'id -nG lists your groups by name: the easy check for wheel or docker.', ex: 'id -nG' }
  ],
  examples: [{ c: 'id -nG | grep -w docker', d: 'Am I in the docker group?' }],
  demo: { c: 'id', out: 'uid=1000(trillicit) gid=1000(trillicit) groups=1000(trillicit),998(wheel),967(docker)' },
  related: ['whoami', 'groups', 'usermod', 'sudo'],
  quiz: [{ q: 'List your group memberships by name.', a: 'id -nG', wrong: ['id -u', 'whoami -g', 'id -g'] }]
});

TO.add({
  id: 'usermod', name: 'usermod', cat: 'perm', level: 'deep',
  summary: 'Change a user account: groups, shell, home, name.',
  syntax: 'usermod [OPTION]... LOGIN',
  operand: { ph: 'LOGIN', v: 'trillicit' },
  about: 'usermod edits an existing account (useradd creates one, userdel removes one). Its most common use by far is adding a user to a group, and there is a famous trap: -G alone REPLACES your supplementary groups, so forgetting -a can remove you from wheel and lock you out of sudo. Always -aG. Changes apply at the next login.',
  opts: [
    { f: '-aG', arg: 'GROUPS', v: 'docker', t: 'Append the user to extra groups (always use -a!)', d: '-a means append. sudo usermod -aG docker $USER adds you to docker and keeps every other group. Comma-separate several: -aG wheel,video.', ex: 'sudo usermod -aG docker $USER' },
    { f: '-s', l: '--shell', arg: 'SHELL', v: '/bin/zsh', t: 'Change the login shell', d: 'The shell started when the user logs in. The user can also do this with chsh -s.', ex: 'sudo usermod -s /bin/zsh trillicit' },
    { f: '-d', l: '--home', arg: 'DIR', v: '/home/newhome', t: 'Change the home directory', d: 'Add -m to also move the old home\'s contents to the new place.', ex: 'sudo usermod -m -d /home/tri tri' },
    { f: '-l', l: '--login', arg: 'NEWNAME', v: 'tri', t: 'Rename the account', d: 'Changes the login name only; the home folder name stays unless you also use -d -m.', ex: 'sudo usermod -l tri trillicit' },
    { f: '-L', l: '--lock', grp: 'lock', t: 'Lock the password', d: 'Disables password login (SSH keys may still work). -U unlocks.', ex: 'sudo usermod -L olduser' },
    { f: '-U', l: '--unlock', grp: 'lock', t: 'Unlock the password', d: 'Reverses -L.', ex: 'sudo usermod -U olduser' }
  ],
  examples: [{ c: 'sudo usermod -aG wheel trillicit && newgrp wheel', d: 'Grant sudo rights on Arch and apply the group now.' }],
  demo: { c: 'sudo usermod -aG docker trillicit && id -nG trillicit', out: 'trillicit wheel docker' },
  warn: 'usermod -G without -a removes the user from every group not listed, including wheel/sudo.',
  related: ['id', 'useradd', 'passwd', 'groups'],
  quiz: [{ q: 'Add yourself to the docker group without losing other groups.', a: 'sudo usermod -aG docker $USER', wrong: ['sudo usermod -G docker $USER', 'sudo groupadd docker $USER', 'chown docker $USER'] }]
});

TO.add({
  id: 'umask', name: 'umask', cat: 'perm', level: 'deep',
  summary: 'Set the default permissions for new files and folders.',
  syntax: 'umask [-S] [MODE]',
  operand: { ph: 'MODE', v: '' },
  about: 'New files start at 666 and folders at 777; the umask is the set of bits taken away. The common umask 022 gives files 644 and folders 755. 077 makes everything you create private (600/700). It is a shell builtin and applies to the current shell and its children; put it in ~/.bashrc to make it stick.',
  opts: [
    { f: '-S', t: 'Show it symbolically', d: 'Prints u=rwx,g=rx,o=rx instead of 0022, which is easier to read.', ex: 'umask -S' },
    { f: '022', sub: true, grp: 'm', t: 'Standard: files 644, folders 755', d: 'Others can read your files but not change them.', ex: 'umask 022' },
    { f: '077', sub: true, grp: 'm', t: 'Private: files 600, folders 700', d: 'Nobody but you can read anything you create.', ex: 'umask 077' },
    { f: '002', sub: true, grp: 'm', t: 'Team: group can write too (664/775)', d: 'Useful in shared project folders where your group edits files together.', ex: 'umask 002' }
  ],
  demo: { c: 'umask; umask -S', out: '0022\nu=rwx,g=rx,o=rx' },
  related: ['chmod', 'mkdir'],
  quiz: [{ q: 'With umask 022, what mode does a new file get?', a: '644', wrong: ['755', '600', '666'] }]
});

TO.add({
  id: 'ps', name: 'ps', cat: 'proc', level: 'core',
  summary: 'Take a snapshot of running processes.',
  syntax: 'ps [OPTIONS]',
  operand: { ph: '', v: '' },
  about: 'ps lists processes as they are at one instant (for a live view use top or htop). It has two option styles that people mix up: BSD style without a dash (ps aux) and Unix style with a dash (ps -ef). Both show every process. In ps aux, the columns are USER, PID, %CPU, %MEM, VSZ, RSS (real memory in KB), TTY, STAT (R running, S sleeping, Z zombie, T stopped), START, TIME and COMMAND.',
  opts: [
    { f: 'aux', sub: true, grp: 'style', t: 'BSD style: every process, user-oriented columns', d: 'a = all users, u = user-friendly columns with CPU and memory, x = include processes with no terminal (daemons). The most typed ps command in the world.', ex: 'ps aux' },
    { f: '-ef', sub: true, grp: 'style', t: 'Unix style: every process, full format', d: '-e everything, -f full format with PPID (the parent\'s PID). Better for seeing who started what.', ex: 'ps -ef' },
    { f: '--sort', arg: 'KEY', v: '-%mem', t: 'Sort the list', d: '-%cpu or -%mem (minus = descending) shows the hungriest processes first.', ex: 'ps aux --sort=-%mem | head' },
    { f: '-o', arg: 'FORMAT', v: 'pid,user,%cpu,%mem,cmd', t: 'Choose the columns', d: 'Build exactly the report you want: ps -eo pid,ppid,etime,cmd shows how long each process has been running.', ex: 'ps -eo pid,etime,cmd --sort=-etime' },
    { f: '-p', arg: 'PID', v: '1234', t: 'Only these PIDs', d: 'Inspect one process: ps -p 1234 -o pid,etime,cmd.', ex: 'ps -p 1 -o comm=' },
    { f: '-C', arg: 'NAME', v: 'node', t: 'Only processes with this command name', d: 'ps -C node shows Node processes without the grep-catches-itself problem.', ex: 'ps -C node -o pid,%cpu,cmd' },
    { f: '-u', arg: 'USER', v: '$USER', t: 'Only processes of a user', d: 'Everything running as you, or as www-data, etc.', ex: 'ps -u $USER' },
    { f: '--forest', t: 'Draw the parent/child tree', d: 'Indents child processes under their parents. pstree is a dedicated alternative.', ex: 'ps -ef --forest' }
  ],
  examples: [
    { c: 'ps aux --sort=-%mem | head -n 6', d: 'Top 5 memory hogs.' },
    { c: 'ps aux | grep [n]ode', d: 'The [n] trick stops grep from finding itself.' }
  ],
  demo: { c: 'ps aux --sort=-%mem | head -3', out: 'USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\ntrillicit   2241 12.4  8.1 1.2g  331m pts/1    Sl+  03:02   1:44 node server.js\ntrillicit    611  0.3  1.2  52m   49m pts/0    Ss   02:51   0:01 -bash' },
  related: ['top', 'htop', 'kill', 'pgrep'],
  quiz: [{ q: 'List every process with CPU and memory columns.', a: 'ps aux', wrong: ['ps', 'ps -p', 'ps -u'] }]
});

TO.add({
  id: 'top', name: 'top / htop', cat: 'proc', level: 'core',
  summary: 'Live, updating view of processes, CPU and memory.',
  syntax: 'top [OPTIONS]   |   htop [OPTIONS]',
  operand: { ph: '', v: '' },
  about: 'top is always installed and refreshes every few seconds. htop (sudo pacman -S htop) is the friendlier upgrade: colors, per-core CPU bars, mouse support, scrolling and a tree view. The header shows load average (how many processes want the CPU: compare it to your core count), memory and swap. Keys in top: P sort by CPU, M by memory, k kill, q quit. In htop: F3 search, F5 tree, F6 sort, F9 kill, F10 quit, / filter.',
  opts: [
    { f: '-d', arg: 'SECONDS', v: '1', t: 'Refresh delay', d: 'How often the screen updates. htop counts in tenths of a second (htop -d 10 = 1 second).', ex: 'top -d 1' },
    { f: '-p', arg: 'PID', v: '1234', t: 'Watch specific PIDs only', d: 'Focus on the processes you care about. htop uses -p as well.', ex: 'top -p $(pgrep -d, node)' },
    { f: '-u', arg: 'USER', v: '$USER', t: 'Only one user\'s processes', d: 'Hide system processes and see just yours.', ex: 'htop -u $USER' },
    { f: '-o', arg: 'FIELD', v: '%MEM', t: 'Sort by a field (top)', d: 'Start sorted by memory instead of CPU.', ex: 'top -o %MEM' },
    { f: '-b', t: 'Batch mode: plain text, for logs and scripts', d: 'top -b -n 1 prints one snapshot without the interactive screen, so you can redirect it to a file.', ex: 'top -b -n 1 | head -20' },
    { f: '-n', arg: 'COUNT', v: '1', t: 'Exit after N refreshes (top)', d: 'Used with -b to capture snapshots.', ex: 'top -b -n 3 > top.txt' },
    { f: '-t', l: '--tree', t: 'Tree view (htop)', d: 'Shows which processes spawned which. Press F5 to toggle inside htop.', ex: 'htop -t' }
  ],
  examples: [{ c: 'htop -u $USER', d: 'Your processes, live.' }],
  demo: { c: 'top -b -n 1 | head -5', out: 'top - 03:26:11 up  2:41,  1 user,  load average: 0.42, 0.38, 0.31\nTasks:  38 total,   1 running,  37 sleeping,   0 stopped,   0 zombie\n%Cpu(s):  3.1 us,  1.0 sy,  0.0 ni, 95.7 id,  0.0 wa\nMiB Mem :  15890.2 total,  11204.6 free,   2310.4 used,   2375.2 buff/cache\nMiB Swap:   4096.0 total,   4096.0 free,      0.0 used.  13254.1 avail Mem' },
  tips: ['btop is an even prettier monitor: sudo pacman -S btop.'],
  related: ['ps', 'kill', 'free', 'uptime'],
  quiz: [{ q: 'Save one snapshot of top to a text file.', a: 'top -b -n 1 > top.txt', wrong: ['top > top.txt', 'htop -t > top.txt', 'top -d 1 > top.txt'] }]
});

TO.add({
  id: 'kill', name: 'kill', cat: 'proc', level: 'core',
  summary: 'Send a signal to a process (usually: please stop).',
  syntax: 'kill [-SIGNAL] PID...',
  operand: { ph: 'PID', v: '2241' },
  about: 'Despite the name, kill sends signals, and stopping is just the most common message. SIGTERM (15, the default) politely asks a program to exit, letting it save and clean up. SIGKILL (9) makes the kernel end it instantly with no cleanup: use it only when TERM is ignored. SIGINT (2) is what Ctrl+C sends; SIGHUP (1) often means "reload your config". Find PIDs with ps, pgrep or htop.',
  opts: [
    { f: '-15', sub: true, grp: 'sig', t: 'SIGTERM: ask nicely (default)', d: 'Same as plain kill PID or kill -TERM. Programs can catch it, finish writing files, close connections and exit cleanly. Always try this first.', ex: 'kill 2241' },
    { f: '-9', sub: true, grp: 'sig', t: 'SIGKILL: force kill immediately', d: 'Cannot be caught or ignored. The process gets no chance to clean up, which can leave lock files, half-written data or orphaned child processes. The last resort.', ex: 'kill -9 2241' },
    { f: '-2', sub: true, grp: 'sig', t: 'SIGINT: like pressing Ctrl+C', d: 'Interrupt. Useful for stopping a foreground-style program that is running in the background.', ex: 'kill -INT 2241' },
    { f: '-1', sub: true, grp: 'sig', t: 'SIGHUP: hang up / reload config', d: 'Many daemons (nginx, sshd) re-read their configuration on HUP without restarting.', ex: 'sudo kill -HUP $(pgrep -o nginx)' },
    { f: '-STOP', sub: true, grp: 'sig', t: 'SIGSTOP: freeze a process', d: 'Pauses it completely (like Ctrl+Z, but uncatchable). Resume with -CONT.', ex: 'kill -STOP 2241' },
    { f: '-CONT', sub: true, grp: 'sig', t: 'SIGCONT: unfreeze', d: 'Resumes a stopped process.', ex: 'kill -CONT 2241' },
    { f: '-l', t: 'List all signal names and numbers', d: 'kill -l prints the full table. kill -l 9 translates a number to a name.', ex: 'kill -l' }
  ],
  examples: [
    { c: 'kill $(lsof -t -i :3000)', d: 'Kill whatever is holding port 3000.' },
    { c: 'kill %1', d: 'Kill background job 1 from this shell.' }
  ],
  demo: { c: 'kill -l | head -2', out: ' 1) SIGHUP	 2) SIGINT	 3) SIGQUIT	 4) SIGILL	 5) SIGTRAP\n 6) SIGABRT	 7) SIGBUS	 8) SIGFPE	 9) SIGKILL	10) SIGUSR1' },
  related: ['pkill', 'ps', 'jobs'],
  quiz: [
    { q: 'A process ignores a normal kill. What do you send?', a: 'kill -9 PID', wrong: ['kill -1 PID', 'kill -15 PID', 'kill -l PID'] },
    { q: 'Which signal does plain "kill PID" send?', a: 'SIGTERM (15)', wrong: ['SIGKILL (9)', 'SIGINT (2)', 'SIGHUP (1)'] }
  ]
});

TO.add({
  id: 'pkill', name: 'pkill / pgrep', cat: 'proc', level: 'handy',
  summary: 'Find (pgrep) or signal (pkill) processes by name instead of PID.',
  syntax: 'pgrep [OPTIONS] PATTERN   |   pkill [OPTIONS] PATTERN',
  operand: { ph: 'PATTERN', v: 'node' },
  about: 'pgrep prints the PIDs of processes whose name matches a pattern; pkill sends them a signal (TERM by default). They share all their options, so you can always dry-run a pkill by running pgrep -a with the same arguments first. The pattern is a regex matched against the process name, which is at most 15 characters; use -f to match the whole command line.',
  opts: [
    { f: '-f', l: '--full', t: 'Match against the full command line', d: 'Process names are short (node, python3). -f matches arguments too: pkill -f "server.js" kills only that script, not every Node process.', ex: "pkill -f 'node server.js'" },
    { f: '-a', l: '--list-full', t: 'pgrep: show the full command line too', d: 'Lists PID plus the complete command, so you can see what you are about to kill.', ex: 'pgrep -af node' },
    { f: '-l', l: '--list-name', t: 'pgrep: show PID and name', d: 'A short PID + name listing.', ex: 'pgrep -l ssh' },
    { f: '-u', arg: 'USER', v: '$USER', t: 'Only processes of a user', d: 'Avoids touching other users\' processes.', ex: 'pkill -u $USER node' },
    { f: '-x', l: '--exact', t: 'Name must match exactly', d: 'pkill -x node will not touch nodemon.', ex: 'pkill -x node' },
    { f: '-n', grp: 'age', t: 'Only the newest matching process', d: 'Handy when you started several and want the latest.', ex: 'pkill -n python' },
    { f: '-o', grp: 'age', t: 'Only the oldest matching process', d: 'Often the parent / master process.', ex: 'pgrep -o nginx' },
    { f: '-9', t: 'pkill: send SIGKILL (or any -SIGNAL)', d: 'Same signal options as kill: -9, -HUP, -STOP...', ex: 'pkill -9 -f stuck-script' },
    { f: '-c', l: '--count', t: 'pgrep: just count matches', d: 'How many workers are running?', ex: 'pgrep -c php-fpm' }
  ],
  examples: [{ c: 'pgrep -af node && pkill -f node', d: 'See every Node process, then stop them.' }],
  demo: { c: 'pgrep -af node', out: '2241 node server.js\n2310 node /usr/bin/npm run dev' },
  related: ['kill', 'killall', 'ps'],
  quiz: [{ q: 'Kill only the process running "node server.js", not other Node apps.', a: "pkill -f 'node server.js'", wrong: ['pkill node', 'kill node', 'killall -9 node'] }]
});

TO.add({
  id: 'jobs', name: 'jobs / bg / fg', cat: 'proc', level: 'handy',
  summary: 'Juggle commands in the background and foreground of your shell.',
  syntax: 'command &   |   jobs [-l]   |   bg [%N]   |   fg [%N]',
  operand: { ph: '%JOB', v: '%1' },
  about: 'Job control lets one terminal run several things. Put & after a command to start it in the background. Press Ctrl+Z to pause the foreground command, then bg to let it continue in the background or fg to bring it back. jobs lists what this shell is running; refer to them as %1, %2 (or %+ for the most recent). Background jobs still die when you close the terminal unless you use nohup, disown, tmux or a systemd service.',
  opts: [
    { f: '&', sub: true, t: 'Start a command in the background', d: 'npm run dev & gives you your prompt back immediately. Its output still prints to the terminal, so redirect it: cmd > out.log 2>&1 &.', ex: 'python3 -m http.server 8080 &' },
    { f: 'Ctrl+Z', sub: true, t: 'Pause (suspend) the foreground job', d: 'Sends SIGTSTP. The job is stopped, not killed: it shows as [1]+ Stopped.', ex: 'Ctrl+Z' },
    { f: 'jobs -l', sub: true, t: 'List jobs with PIDs', d: 'Shows each job number, PID, state (Running / Stopped) and command.', ex: 'jobs -l' },
    { f: 'bg', sub: true, t: 'Resume a stopped job in the background', d: 'bg %1 continues job 1 without taking over your terminal.', ex: 'bg %1' },
    { f: 'fg', sub: true, t: 'Bring a job to the foreground', d: 'fg %2 brings job 2 back so you can interact with it or stop it with Ctrl+C.', ex: 'fg %2' },
    { f: 'disown', sub: true, t: 'Detach a job from the shell', d: 'The job keeps running after you close the terminal. disown -h keeps it in the job list but protects it from hangup.', ex: 'disown %1' },
    { f: 'nohup', sub: true, t: 'Start immune to hangups', d: 'nohup cmd & ignores the hangup signal sent when the terminal closes; output goes to nohup.out unless redirected.', ex: 'nohup node bot.js > bot.log 2>&1 &' },
    { f: 'wait', sub: true, t: 'Wait for background jobs to finish', d: 'In scripts: start several jobs with &, then wait for all of them.', ex: 'build-a & build-b & wait' }
  ],
  examples: [{ c: 'nohup node index.js > bot.log 2>&1 &', d: 'Keep a Discord bot running after closing the terminal (tmux or a systemd service is better long-term).' }],
  demo: { c: 'sleep 300 &\njobs -l', out: '[1] 4410\n[1]+  4410 Running                 sleep 300 &' },
  related: ['kill', 'tmux', 'systemctl'],
  quiz: [{ q: 'You paused a job with Ctrl+Z. Let it keep running in the background.', a: 'bg', wrong: ['fg', 'jobs', 'disown'] }]
});

TO.add({
  id: 'watch', name: 'watch', cat: 'proc', level: 'handy',
  summary: 'Re-run a command every few seconds and show the output full screen.',
  syntax: 'watch [OPTION]... COMMAND',
  operand: { ph: 'COMMAND', v: "'df -h'" },
  about: 'watch runs a command repeatedly (every 2 seconds by default) and redraws the screen with the latest output, turning any one-shot command into a live dashboard: free space during a big copy, files appearing in a folder, a container\'s status. Quote the command if it has pipes. Exit with Ctrl+C.',
  opts: [
    { f: '-n', l: '--interval', arg: 'SECONDS', v: '1', t: 'How often to refresh', d: 'Decimals work: -n 0.5. Minimum is 0.1.', ex: 'watch -n 1 free -h' },
    { f: '-d', l: '--differences', t: 'Highlight what changed since last run', d: 'Changed characters are highlighted, so you can spot movement. -d=permanent keeps highlighting everything that has ever changed.', ex: 'watch -d ls -l' },
    { f: '-t', l: '--no-title', t: 'Hide the header line', d: 'Removes the "Every 2.0s: ..." header for a cleaner view.', ex: 'watch -t date' },
    { f: '-g', l: '--chgexit', t: 'Exit when the output changes', d: 'Wait for something to happen: watch -g ls finishes as soon as a new file appears. Great before a && notification.', ex: "watch -g 'ls dist' && echo built" },
    { f: '-c', l: '--color', t: 'Keep ANSI colors', d: 'Shows colored output instead of escape codes.', ex: "watch -c 'ls --color=always'" },
    { f: '-e', l: '--errexit', t: 'Stop if the command fails', d: 'Freeze on the first error so you can read it.', ex: 'watch -e ./check.sh' }
  ],
  examples: [{ c: "watch -n 2 'du -sh ~/Downloads'", d: 'Watch a download folder grow.' }],
  demo: { c: 'watch -n 1 free -h', out: 'Every 1.0s: free -h                     archwsl: Thu Dec 10 03:27:02 2026\n\n               total        used        free      shared  buff/cache   available\nMem:            15Gi       2.3Gi        10Gi       4.0Mi       2.4Gi        12Gi' },
  related: ['top', 'tail'],
  quiz: [{ q: 'Re-run df -h every second, highlighting changes.', a: 'watch -n 1 -d df -h', wrong: ['df -h -n 1', 'tail -f df -h', 'loop df -h'] }]
});
