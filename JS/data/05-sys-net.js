/* 💾 System & Disk + 🌐 Networking & SSH */

TO.add({
  id: 'df', name: 'df', cat: 'sys', level: 'core',
  summary: 'How much space is free on each drive.',
  syntax: 'df [OPTION]... [FILE]...',
  operand: { ph: 'FILE', v: '' },
  about: 'df (disk free) reports size, used, available space and use% for every mounted filesystem. Give it a path and it reports only the filesystem that path lives on, which answers "how much room is left where I am about to write?". In WSL you will see / (the Linux virtual disk) and /mnt/c (your Windows C: drive) as separate filesystems.',
  opts: [
    { f: '-h', l: '--human-readable', t: 'Sizes in K, M, G', d: 'The flag everybody uses. -H uses powers of 1000 instead of 1024.', ex: 'df -h' },
    { f: '-T', l: '--print-type', t: 'Show the filesystem type', d: 'Adds a column: ext4, btrfs, 9p / drvfs (WSL Windows drives), tmpfs (RAM).', ex: 'df -hT' },
    { f: '-i', l: '--inodes', t: 'Show inode usage instead of bytes', d: 'A disk can be "full" with space left if it runs out of inodes (too many tiny files, e.g. huge caches or mail queues). df -i reveals it.', ex: 'df -i' },
    { f: '-x', l: '--exclude-type', arg: 'TYPE', v: 'tmpfs', t: 'Hide a filesystem type', d: 'df -h -x tmpfs -x devtmpfs hides the RAM-backed noise and leaves real disks.', ex: 'df -h -x tmpfs -x devtmpfs' },
    { f: '-t', l: '--type', arg: 'TYPE', v: 'ext4', t: 'Only one filesystem type', d: 'Show only ext4 disks, for example.', ex: 'df -h -t ext4' },
    { f: '--total', t: 'Add a grand total line', d: 'Sums everything listed.', ex: 'df -h --total' },
    { f: '--output', arg: 'FIELDS', v: 'source,size,avail,pcent,target', t: 'Pick the columns', d: 'Fields: source, fstype, size, used, avail, pcent, target, itotal, iused, ipcent.', ex: 'df -h --output=target,avail,pcent' }
  ],
  examples: [{ c: 'df -h .', d: 'Space left on the drive you are in.' }],
  demo: { c: 'df -hT / /mnt/c', out: 'Filesystem     Type  Size  Used Avail Use% Mounted on\n/dev/sdc       ext4 1007G   38G  918G   4% /\nC:\\            9p    931G  612G  319G  66% /mnt/c' },
  related: ['du', 'lsblk', 'free'],
  quiz: [{ q: 'The disk says full but df -h shows space free. What do you check?', a: 'df -i', wrong: ['df -T', 'du -sh', 'free -h'] }]
});

TO.add({
  id: 'du', name: 'du', cat: 'sys', level: 'core',
  summary: 'How much space files and folders use.',
  syntax: 'du [OPTION]... [FILE]...',
  operand: { ph: 'FILE', v: '*' },
  about: 'du (disk usage) adds up the space used by folders, recursively. df tells you a drive is full; du tells you what filled it. By default it prints every subfolder, which floods the screen, so you almost always use -s (summary) or -d (depth). It measures actual disk blocks used, which can differ from file sizes for sparse or tiny files.',
  opts: [
    { f: '-h', l: '--human-readable', t: 'Readable sizes', d: 'K, M, G. Pair with sort -h to sort them correctly.', ex: 'du -h' },
    { f: '-s', l: '--summarize', t: 'One total per argument', d: 'du -sh * gives one line per item in this folder: the quickest "what is big here" view.', ex: 'du -sh *' },
    { f: '-d', l: '--max-depth', arg: 'N', v: '1', t: 'Only show folders N levels down', d: 'du -h -d 1 shows each top-level subfolder with its full total. Includes the folder itself as the last line.', ex: 'du -h -d 1 ~ | sort -h' },
    { f: '-a', l: '--all', t: 'Include files, not just folders', d: 'Lists every file too. Combine with sort and head to find the largest files in a tree.', ex: 'du -ah . | sort -rh | head' },
    { f: '-c', l: '--total', t: 'Add a grand total', d: 'du -ch *.mp4 sums all your videos.', ex: 'du -ch *.log | tail -1' },
    { f: '-x', l: '--one-file-system', t: 'Stay on one filesystem', d: 'Crucial in WSL: du -sh / would otherwise crawl the whole Windows drive under /mnt/c. -x keeps it on the Linux disk.', ex: 'sudo du -xh -d 1 / | sort -h' },
    { f: '--exclude', arg: 'PATTERN', v: "'node_modules'", t: 'Skip matching files and folders', d: 'See your real project size without dependencies.', ex: "du -sh --exclude=node_modules ." },
    { f: '--apparent-size', t: 'Show file sizes, not blocks used', d: 'Reports the byte size like ls does, instead of disk space consumed.', ex: 'du -sh --apparent-size file.img' }
  ],
  examples: [
    { c: 'du -sh * .[^.]* 2>/dev/null | sort -h', d: 'Everything here including hidden folders, smallest to biggest.' },
    { c: 'sudo du -xh -d 1 / | sort -rh | head', d: 'Which top-level folder is eating the Linux disk?' }
  ],
  demo: { c: 'du -sh * | sort -rh', out: '412M\tnode_modules\n3.1M\tpublic\n220K\tsrc\n4.0K\tREADME.md' },
  tips: ['ncdu is an interactive du you can browse and delete from: sudo pacman -S ncdu.'],
  related: ['df', 'ncdu', 'find', 'sort'],
  quiz: [{ q: 'One size per item in the current folder, readable.', a: 'du -sh *', wrong: ['du -a', 'df -h *', 'ls -s'] }]
});

TO.add({
  id: 'free', name: 'free', cat: 'sys', level: 'core',
  summary: 'How much memory (RAM and swap) is used and available.',
  syntax: 'free [OPTION]...',
  operand: { ph: '', v: '' },
  about: 'free shows total, used and free RAM and swap. The column that matters is "available": Linux deliberately fills spare RAM with disk cache (buff/cache) to speed things up and gives it back instantly when programs need it, so a low "free" number is normal and healthy. In WSL, the VM\'s memory limit is set in %UserProfile%\\.wslconfig.',
  opts: [
    { f: '-h', l: '--human', t: 'Readable units', d: 'Picks Ki/Mi/Gi automatically.', ex: 'free -h' },
    { f: '-m', l: '--mebi', grp: 'u', t: 'Show in MiB', d: 'Whole numbers in mebibytes, easy for scripts.', ex: 'free -m' },
    { f: '-g', l: '--gibi', grp: 'u', t: 'Show in GiB', d: 'Coarse but quick.', ex: 'free -g' },
    { f: '-s', l: '--seconds', arg: 'N', v: '2', t: 'Repeat every N seconds', d: 'A simple live monitor. Stop with Ctrl+C, or add -c COUNT.', ex: 'free -h -s 2' },
    { f: '-t', l: '--total', t: 'Add a RAM + swap total row', d: 'Combined totals.', ex: 'free -ht' },
    { f: '-w', l: '--wide', t: 'Split buffers and cache into separate columns', d: 'More detail on what the kernel is caching.', ex: 'free -hw' }
  ],
  demo: { c: 'free -h', out: '               total        used        free      shared  buff/cache   available\nMem:            15Gi       2.3Gi        10Gi       4.0Mi       2.4Gi        12Gi\nSwap:          4.0Gi          0B       4.0Gi' },
  related: ['top', 'vmstat', 'df'],
  quiz: [{ q: 'In free -h, which column tells you how much memory programs can still get?', a: 'available', wrong: ['free', 'shared', 'buff/cache'] }]
});

TO.add({
  id: 'uname', name: 'uname', cat: 'sys', level: 'handy',
  summary: 'Print kernel and system information.',
  syntax: 'uname [OPTION]...',
  operand: { ph: '', v: '' },
  about: 'uname tells you which kernel you are running, its version and the CPU architecture. Inside WSL the kernel release contains "microsoft-standard-WSL2", which is how scripts detect WSL. For distro info (Arch vs Ubuntu), read /etc/os-release instead.',
  opts: [
    { f: '-a', l: '--all', t: 'Everything at once', d: 'Kernel name, hostname, release, version, machine and OS.', ex: 'uname -a' },
    { f: '-r', l: '--kernel-release', t: 'Kernel version', d: 'E.g. 6.6.87.2-microsoft-standard-WSL2. Needed when installing kernel modules or reporting bugs.', ex: 'uname -r' },
    { f: '-m', l: '--machine', t: 'CPU architecture', d: 'x86_64 or aarch64 (ARM). Tells you which binaries to download.', ex: 'uname -m' },
    { f: '-n', l: '--nodename', t: 'Hostname', d: 'The machine\'s network name.', ex: 'uname -n' },
    { f: '-s', l: '--kernel-name', t: 'Kernel name', d: 'Linux, Darwin (macOS), etc. Default when no options are given.', ex: 'uname -s' }
  ],
  examples: [{ c: 'cat /etc/os-release', d: 'Which distro and version.' }, { c: 'uname -r | grep -qi microsoft && echo "in WSL"', d: 'Detect WSL in a script.' }],
  demo: { c: 'uname -a', out: 'Linux archwsl 6.6.87.2-microsoft-standard-WSL2 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux' },
  related: ['hostnamectl', 'uptime', 'lscpu'],
  quiz: [{ q: 'Which CPU architecture is this machine?', a: 'uname -m', wrong: ['uname -r', 'uname -n', 'lsblk -m'] }]
});

TO.add({
  id: 'uptime', name: 'uptime', cat: 'sys', level: 'handy',
  summary: 'How long the system has been running, and how busy it is.',
  syntax: 'uptime [OPTION]',
  operand: { ph: '', v: '' },
  about: 'uptime prints the current time, how long since boot, logged-in users and the load average over the last 1, 5 and 15 minutes. Load average is roughly how many processes were running or waiting for CPU. Compare it to your core count (nproc): a load of 4 on an 8-core machine is half busy; a load of 16 means work is queuing.',
  opts: [
    { f: '-p', l: '--pretty', t: 'Friendly format', d: '"up 2 hours, 41 minutes".', ex: 'uptime -p' },
    { f: '-s', l: '--since', t: 'Boot date and time', d: 'When the system started.', ex: 'uptime -s' }
  ],
  demo: { c: 'uptime', out: ' 03:27:44 up  2:43,  1 user,  load average: 0.42, 0.38, 0.31' },
  related: ['top', 'nproc', 'w'],
  quiz: [{ q: 'When did the system boot?', a: 'uptime -s', wrong: ['uptime -p', 'date -s', 'uname -s'] }]
});

TO.add({
  id: 'lsblk', name: 'lsblk', cat: 'sys', level: 'handy',
  summary: 'List disks and partitions as a tree.',
  syntax: 'lsblk [OPTION]... [DEVICE]...',
  operand: { ph: 'DEVICE', v: '' },
  about: 'lsblk shows block devices (disks, partitions, USB sticks, loop devices) and where they are mounted, drawn as a tree so you can see which partitions belong to which disk. It is the safe first step before formatting, mounting or writing an image with dd: always confirm the device name here first.',
  opts: [
    { f: '-f', l: '--fs', t: 'Show filesystems, labels and UUIDs', d: 'The columns you need for /etc/fstab: FSTYPE, LABEL, UUID, FSAVAIL, MOUNTPOINTS.', ex: 'lsblk -f' },
    { f: '-o', l: '--output', arg: 'COLUMNS', v: 'NAME,SIZE,TYPE,MOUNTPOINTS', t: 'Choose columns', d: 'See lsblk --help for the full list (MODEL, SERIAL, ROTA for spinning disks...).', ex: 'lsblk -o NAME,SIZE,MODEL,ROTA' },
    { f: '-d', l: '--nodeps', t: 'Whole disks only, no partitions', d: 'A clean list of physical drives.', ex: 'lsblk -d' },
    { f: '-p', l: '--paths', t: 'Full device paths', d: 'Prints /dev/sda1 instead of sda1, ready to copy into a command.', ex: 'lsblk -p' },
    { f: '-J', l: '--json', t: 'JSON output', d: 'For scripts.', ex: 'lsblk -J' }
  ],
  demo: { c: 'lsblk', out: 'NAME MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS\nsda    8:0    0 388.4M  1 disk \nsdb    8:16   0     4G  0 disk [SWAP]\nsdc    8:32   0     1T  0 disk /' },
  related: ['df', 'mount', 'blkid'],
  quiz: [{ q: 'See each partition\'s filesystem type and UUID.', a: 'lsblk -f', wrong: ['lsblk -d', 'df -h', 'du -f'] }]
});

TO.add({
  id: 'date', name: 'date', cat: 'sys', level: 'handy',
  summary: 'Show or format the date and time.',
  syntax: 'date [OPTION]... [+FORMAT]',
  operand: { ph: '+FORMAT', v: "'+%Y-%m-%d %H:%M'" },
  about: 'date prints the current date and time, but its real power is formatting: +FORMAT lets you build exactly the string you need for filenames, logs and scripts. Common codes: %Y year, %m month, %d day, %H hour, %M minute, %S second, %F = %Y-%m-%d, %T = %H:%M:%S, %s seconds since 1970 (Unix time), %A weekday name.',
  opts: [
    { f: '+%F', sub: true, t: 'ISO date: 2026-12-10', d: 'Sorts correctly as text, so it is ideal in filenames: backup-$(date +%F).tar.gz.', ex: 'date +%F' },
    { f: '+%s', sub: true, t: 'Unix timestamp', d: 'Seconds since 1970-01-01 UTC. Handy for measuring durations in scripts: end - start.', ex: 'date +%s' },
    { f: '-d', l: '--date', arg: 'STRING', v: "'next friday'", t: 'Describe another date', d: 'Understands plain English: "tomorrow", "3 days ago", "next friday", "2026-12-25 + 1 week", and @1700000000 to decode a timestamp.', ex: "date -d '@1765363200'" },
    { f: '-u', l: '--utc', t: 'Show UTC instead of local time', d: 'Servers and logs often use UTC.', ex: 'date -u' },
    { f: '-I', arg: 'PRECISION', v: 'seconds', t: 'ISO 8601 output', d: '-I gives the date; -Iseconds gives 2026-12-10T03:28:00-06:00.', ex: 'date -Iseconds' },
    { f: '-r', l: '--reference', arg: 'FILE', v: 'file.txt', t: 'A file\'s last-modified time', d: 'Print when a file last changed, in any format you like.', ex: 'date -r notes.txt +%F' }
  ],
  examples: [{ c: 'tar -czf backup-$(date +%F_%H%M).tar.gz project/', d: 'Timestamped backup file.' }],
  demo: { c: "date '+%A %F %T'", out: 'Thursday 2026-12-10 03:28:01' },
  related: ['timedatectl', 'cal', 'touch'],
  quiz: [{ q: 'Print today as YYYY-MM-DD for a filename.', a: 'date +%F', wrong: ['date -u', 'date +%s', 'date -I seconds'] }]
});

/* 🌐 Networking & SSH */

TO.add({
  id: 'ping', name: 'ping', cat: 'net', level: 'core',
  summary: 'Check whether a host is reachable and how fast it answers.',
  syntax: 'ping [OPTION]... HOST',
  operand: { ph: 'HOST', v: 'google.com' },
  about: 'ping sends small ICMP echo requests and times the replies. It answers three questions at once: does the name resolve (DNS), is the host reachable, and how much delay and packet loss is on the path. On Linux it runs forever until Ctrl+C; then it prints a summary with min/avg/max times. Some servers block ping, so silence does not always mean down.',
  opts: [
    { f: '-c', arg: 'COUNT', v: '4', t: 'Stop after N pings', d: 'ping -c 4 is the polite, script-friendly default (Windows does 4 automatically).', ex: 'ping -c 4 1.1.1.1' },
    { f: '-i', arg: 'SECONDS', v: '0.5', t: 'Wait between pings', d: 'Default is 1 second. Going below 0.2 requires root.', ex: 'ping -i 0.5 router.lan' },
    { f: '-W', arg: 'SECONDS', v: '2', t: 'How long to wait for each reply', d: 'Shorten it for fast up/down checks in scripts.', ex: 'ping -c1 -W1 host && echo up' },
    { f: '-w', arg: 'SECONDS', v: '10', t: 'Stop after N seconds total', d: 'A deadline for the whole run.', ex: 'ping -w 10 example.com' },
    { f: '-4', grp: 'ip', t: 'Force IPv4', d: 'Helps isolate IPv6-only problems.', ex: 'ping -4 google.com' },
    { f: '-6', grp: 'ip', t: 'Force IPv6', d: 'Test IPv6 connectivity specifically.', ex: 'ping -6 google.com' },
    { f: '-s', arg: 'BYTES', v: '1472', t: 'Packet payload size', d: 'Bigger packets test MTU problems (VPNs often have them).', ex: 'ping -s 1472 -M do 8.8.8.8' },
    { f: '-q', t: 'Quiet: only the summary', d: 'Skips per-packet lines.', ex: 'ping -qc 20 8.8.8.8' }
  ],
  examples: [{ c: 'ping -c 3 8.8.8.8 && ping -c 3 google.com', d: 'If the IP works but the name fails, it is a DNS problem.' }],
  demo: { c: 'ping -c 2 1.1.1.1', out: 'PING 1.1.1.1 (1.1.1.1) 56(84) bytes of data.\n64 bytes from 1.1.1.1: icmp_seq=1 ttl=57 time=11.8 ms\n64 bytes from 1.1.1.1: icmp_seq=2 ttl=57 time=12.1 ms\n\n--- 1.1.1.1 ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss, time 1001ms\nrtt min/avg/max/mdev = 11.8/11.9/12.1/0.15 ms' },
  related: ['curl', 'dig', 'traceroute', 'ss'],
  quiz: [{ q: 'Ping exactly 4 times and stop.', a: 'ping -c 4 host', wrong: ['ping -n 4 host', 'ping -w 4 host', 'ping -4 host'] }]
});

TO.add({
  id: 'curl', name: 'curl', cat: 'net', level: 'core',
  summary: 'Talk to URLs: download, call APIs, debug web servers.',
  syntax: 'curl [OPTION]... URL...',
  operand: { ph: 'URL', v: 'https://api.github.com' },
  about: 'curl transfers data to or from a URL and prints the response to your terminal. It is the Swiss Army knife for web work: fetch a page, download a file, test an API with any method, headers and JSON body, check redirects and status codes, or time a request. By default it does NOT follow redirects and does NOT fail on HTTP errors; the options below fix both.',
  opts: [
    { f: '-o', l: '--output', arg: 'FILE', v: 'file.zip', grp: 'save', t: 'Save to a file you name', d: 'Writes the body to FILE instead of the screen.', ex: 'curl -o node.tar.xz https://nodejs.org/dist/...' },
    { f: '-O', l: '--remote-name', grp: 'save', t: 'Save using the URL\'s filename', d: 'curl -O https://x.com/a/file.zip saves file.zip here.', ex: 'curl -LO https://github.com/user/repo/archive/main.zip' },
    { f: '-L', l: '--location', t: 'Follow redirects', d: 'Many URLs (GitHub downloads, http to https) answer with a redirect. Without -L you get a tiny redirect page instead of the file.', ex: 'curl -L https://git.io/xyz' },
    { f: '-I', l: '--head', t: 'Fetch headers only', d: 'Is the site up? What status code? What content type, cache rules, server? Sends a HEAD request.', ex: 'curl -I https://trilicit.live' },
    { f: '-i', l: '--include', t: 'Show headers and body', d: 'Prints the response headers above the body.', ex: 'curl -i https://api.github.com' },
    { f: '-X', l: '--request', arg: 'METHOD', v: 'POST', t: 'HTTP method: GET, POST, PUT, PATCH, DELETE', d: 'Usually implied: -d makes it a POST automatically. Use -X for PUT, PATCH and DELETE.', ex: 'curl -X DELETE https://api.example.com/items/3' },
    { f: '-H', l: '--header', arg: 'HEADER', v: "'Content-Type: application/json'", t: 'Add a request header', d: 'Repeat for each header: auth tokens, content types, custom headers.', ex: "curl -H 'Authorization: Bearer $TOKEN' https://api.example.com/me" },
    { f: '-d', l: '--data', arg: 'DATA', v: "'{\"name\":\"tri\"}'", t: 'Send a request body (implies POST)', d: 'Sends form data or JSON. Use @file.json to send a file\'s contents. Pair with a Content-Type header for JSON.', ex: "curl -d '{\"a\":1}' -H 'Content-Type: application/json' https://httpbin.org/post" },
    { f: '--json', arg: 'DATA', v: "'{\"a\":1}'", t: 'Send JSON (sets the headers for you)', d: 'curl 7.82+: shorthand for -d with JSON Content-Type and Accept headers.', ex: "curl --json '{\"a\":1}' https://httpbin.org/post" },
    { f: '-s', l: '--silent', t: 'No progress meter or errors', d: 'Clean output for scripts and pipes. Add -S to still show errors: -sS.', ex: 'curl -s https://api.github.com/users/TriLiCiT | jq .name' },
    { f: '-f', l: '--fail', t: 'Fail (exit code 22) on HTTP errors', d: 'Without -f, a 404 page is "successful" and gets saved as your file. -fsSL is the classic safe combo for install scripts.', ex: 'curl -fsSL https://example.com/install.sh -o install.sh' },
    { f: '-v', l: '--verbose', t: 'Show everything: DNS, TLS, headers', d: 'The debugging flag. Lines with > are what you sent, < what you got.', ex: 'curl -v https://example.com' },
    { f: '-u', l: '--user', arg: 'USER:PASS', v: 'me', t: 'Basic authentication', d: 'Give just the user name and curl prompts for the password, so it is not saved in your shell history.', ex: 'curl -u admin https://router.lan/api' },
    { f: '-C -', t: 'Resume an interrupted download', d: 'Continues where a partial file left off.', ex: 'curl -C - -O https://example.com/big.iso' },
    { f: '-w', l: '--write-out', arg: 'FORMAT', v: "'%{http_code}\\n'", t: 'Print stats after the transfer', d: 'Variables like %{http_code}, %{time_total}, %{size_download}. Great for uptime checks.', ex: "curl -o /dev/null -s -w '%{http_code} %{time_total}s\\n' https://trilicit.live" },
    { f: '-k', l: '--insecure', t: 'Skip TLS certificate checks (local testing only)', d: 'Lets you hit a dev server with a self-signed certificate. Never use against real sites.', ex: 'curl -k https://localhost:8443' }
  ],
  examples: [
    { c: 'curl -I https://trilicit.live', d: 'Is my site up, and what status does it return?' },
    { c: "curl -s https://api.github.com/repos/TriLiCiT/Git-Commands | jq '.stargazers_count'", d: 'Query a JSON API.' },
    { c: 'curl ifconfig.me', d: 'Your public IP address.' }
  ],
  demo: { c: 'curl -I https://example.com', out: 'HTTP/2 200\ncontent-type: text/html; charset=UTF-8\ncache-control: max-age=3600\ncontent-length: 1256\nserver: ECAcceptor' },
  warn: 'curl URL | bash runs a stranger\'s code with your permissions. Download it, read it, then run it.',
  related: ['wget', 'ping', 'jq'],
  quiz: [
    { q: 'Download a GitHub release file that sits behind a redirect, keeping its name.', a: 'curl -LO URL', wrong: ['curl -I URL', 'curl -o URL', 'curl -X URL'] },
    { q: 'Only check the status code and headers of a site.', a: 'curl -I URL', wrong: ['curl -i URL', 'curl -v URL', 'curl -H URL'] }
  ]
});

TO.add({
  id: 'wget', name: 'wget', cat: 'net', level: 'handy',
  summary: 'Download files from the web, robustly and recursively.',
  syntax: 'wget [OPTION]... URL...',
  operand: { ph: 'URL', v: 'https://example.com/file.zip' },
  about: 'wget is a dedicated downloader. Compared to curl it saves to a file by default, follows redirects by default, retries on failure, resumes, and can mirror whole websites. curl is better for APIs; wget is better for "just get me this file (or this whole site)".',
  opts: [
    { f: '-O', arg: 'FILE', v: 'out.zip', t: 'Save under a different name', d: 'Capital O. -O - prints to standard output instead.', ex: 'wget -O node.tar.xz https://...' },
    { f: '-c', l: '--continue', t: 'Resume a partial download', d: 'Picks up where it stopped. Essential for big ISOs.', ex: 'wget -c https://example.com/arch.iso' },
    { f: '-P', arg: 'DIR', v: '~/Downloads', t: 'Save into a folder', d: 'Directory prefix for downloaded files.', ex: 'wget -P ~/Downloads URL' },
    { f: '-q', l: '--quiet', t: 'No output', d: 'Silent. Add --show-progress to keep just the progress bar.', ex: 'wget -q --show-progress URL' },
    { f: '-i', arg: 'FILE', v: 'urls.txt', t: 'Download every URL listed in a file', d: 'One URL per line.', ex: 'wget -i urls.txt' },
    { f: '-b', l: '--background', t: 'Go to the background immediately', d: 'Logs to wget-log. Check with tail -f wget-log.', ex: 'wget -b URL' },
    { f: '-r', l: '--recursive', t: 'Follow links and download recursively', d: 'Use with -l DEPTH and -np (no parent) to stay focused.', ex: 'wget -r -l 2 -np https://example.com/docs/' },
    { f: '--mirror', t: 'Mirror a site (recursive, timestamps, infinite depth)', d: 'Add -k (convert links for offline use) and -p (page requisites: css, images) for a browsable offline copy.', ex: 'wget --mirror -k -p -np https://example.com/' },
    { f: '--limit-rate', arg: 'RATE', v: '1m', t: 'Throttle the speed', d: 'Do not saturate your connection: --limit-rate=500k.', ex: 'wget --limit-rate=1m URL' },
    { f: '-t', l: '--tries', arg: 'N', v: '5', t: 'Number of retries', d: 'Default is 20. 0 means infinite.', ex: 'wget -t 5 URL' }
  ],
  demo: { c: 'wget -q --show-progress https://example.com/logo.png', out: 'logo.png            100%[===================>]  42.10K  --.-KB/s    in 0.03s' },
  related: ['curl', 'rsync'],
  quiz: [{ q: 'Resume a big download that got cut off.', a: 'wget -c URL', wrong: ['wget -r URL', 'wget -b URL', 'wget -O URL'] }]
});

TO.add({
  id: 'ssh', name: 'ssh', cat: 'net', level: 'core',
  summary: 'Log in to another machine securely, or run commands on it.',
  syntax: 'ssh [OPTION]... [USER@]HOST [COMMAND]',
  operand: { ph: 'USER@HOST', v: 'root@203.0.113.10' },
  about: 'ssh opens an encrypted shell on a remote machine (like your Linode or Hostinger VPS). Use key-based login: create a key pair with ssh-keygen -t ed25519, copy the public half to the server with ssh-copy-id, and you will never type the server password again. Save hosts in ~/.ssh/config so ssh myserver replaces a long command. Add a command at the end to run it remotely and come straight back.',
  opts: [
    { f: '-p', arg: 'PORT', v: '2222', t: 'Connect to a non-default port', d: 'SSH uses port 22 unless told otherwise. Many servers move it to cut down on bot noise.', ex: 'ssh -p 2222 me@server' },
    { f: '-i', arg: 'KEYFILE', v: '~/.ssh/id_ed25519', t: 'Use a specific private key', d: 'Pick which identity to use when you have several. Better: set IdentityFile in ~/.ssh/config.', ex: 'ssh -i ~/.ssh/linode me@server' },
    { f: '-L', arg: 'LPORT:HOST:RPORT', v: '8080:localhost:80', t: 'Local port forward (tunnel)', d: 'Makes a remote service appear on your machine: -L 5432:localhost:5432 lets you open a server\'s database at localhost:5432, securely, without exposing it to the internet.', ex: 'ssh -L 8080:localhost:80 me@server' },
    { f: '-R', arg: 'RPORT:HOST:LPORT', v: '9000:localhost:3000', t: 'Remote port forward', d: 'The reverse: exposes a port on YOUR machine to the server. Show a local dev site to the outside world through your VPS.', ex: 'ssh -R 9000:localhost:3000 me@server' },
    { f: '-D', arg: 'PORT', v: '1080', t: 'SOCKS proxy through the server', d: 'Turns the connection into a proxy your browser can use: your traffic exits from the server.', ex: 'ssh -D 1080 me@server' },
    { f: '-N', t: 'Do not run a shell (tunnels only)', d: 'Pair with -L, -R or -D when you only want the tunnel. Add -f to send it to the background.', ex: 'ssh -fN -L 5432:localhost:5432 me@db' },
    { f: '-J', arg: 'JUMPHOST', v: 'me@bastion', t: 'Hop through another server', d: 'Connect to an internal machine via a bastion / jump host in one step.', ex: 'ssh -J me@bastion me@10.0.0.5' },
    { f: '-v', t: 'Verbose: debug connection problems', d: 'Shows which keys are tried, why auth fails. -vvv for maximum detail.', ex: 'ssh -v me@server' },
    { f: '-t', t: 'Force a terminal (for interactive remote commands)', d: 'Needed when the remote command is interactive: ssh -t server htop or ssh -t server sudo something.', ex: 'ssh -t me@server htop' },
    { f: '-A', t: 'Forward your SSH agent', d: 'Lets the server use your local keys (e.g. to git pull from GitHub) without copying keys onto it. Only to servers you trust.', ex: 'ssh -A me@server' },
    { f: '-C', t: 'Compress traffic', d: 'Helps on slow links.', ex: 'ssh -C me@server' },
    { f: '-o', arg: 'OPTION=VALUE', v: 'ServerAliveInterval=60', t: 'Any config option on the command line', d: 'ServerAliveInterval=60 keeps idle connections from dropping.', ex: 'ssh -o ServerAliveInterval=60 me@server' }
  ],
  examples: [
    { c: 'ssh-keygen -t ed25519 -C "trillicit"', d: 'Create a modern key pair.' },
    { c: 'ssh-copy-id -i ~/.ssh/id_ed25519.pub root@203.0.113.10', d: 'Install your public key on the server.' },
    { c: 'ssh myserver "df -h && uptime"', d: 'Run commands remotely without opening a shell.' }
  ],
  demo: { c: 'ssh linode', out: 'Welcome to Ubuntu 24.04 LTS (GNU/Linux 6.8.0-49-generic x86_64)\nLast login: Wed Dec  9 21:04:11 2026 from 198.51.100.7\nroot@linode:~# ' },
  tips: ['~/.ssh/config:\nHost linode\n  HostName 203.0.113.10\n  User root\n  IdentityFile ~/.ssh/id_ed25519\nThen just: ssh linode', 'Frozen session? Press Enter, then ~. to kill it.'],
  related: ['scp', 'rsync', 'ssh-keygen'],
  quiz: [
    { q: 'Reach a server\'s private database on port 5432 from your laptop, tunnel only.', a: 'ssh -N -L 5432:localhost:5432 me@server', wrong: ['ssh -R 5432 me@server', 'ssh -p 5432 me@server', 'ssh -D 5432 me@server'] },
    { q: 'SSH to a server listening on port 2222.', a: 'ssh -p 2222 me@server', wrong: ['ssh me@server:2222', 'ssh -P 2222 me@server', 'ssh -L 2222 me@server'] }
  ]
});

TO.add({
  id: 'scp', name: 'scp', cat: 'net', level: 'handy',
  summary: 'Copy files to or from another machine over SSH.',
  syntax: 'scp [OPTION]... SOURCE... TARGET',
  operand: { ph: 'SOURCE TARGET', v: 'site.zip me@server:/var/www/' },
  about: 'scp works like cp, but either side can be remote, written as user@host:path. It reuses your SSH keys and ~/.ssh/config hosts. For big folders, repeated transfers or resuming, rsync is better; scp is perfect for quickly throwing a file at a server. Note: the port flag is capital -P here (lowercase -p means preserve).',
  opts: [
    { f: '-r', t: 'Copy folders recursively', d: 'Needed for directories.', ex: 'scp -r dist/ me@server:/var/www/site/' },
    { f: '-P', arg: 'PORT', v: '2222', t: 'Port (capital P!)', d: 'Unlike ssh\'s -p. A very common slip.', ex: 'scp -P 2222 file me@server:~' },
    { f: '-i', arg: 'KEYFILE', v: '~/.ssh/id_ed25519', t: 'Use a specific key', d: 'Same as ssh -i.', ex: 'scp -i ~/.ssh/linode backup.tar.gz root@server:~' },
    { f: '-p', t: 'Preserve times and modes', d: 'Keeps modification times and permissions.', ex: 'scp -p photo.jpg server:~' },
    { f: '-C', t: 'Compress during transfer', d: 'Helps for text over slow links.', ex: 'scp -C logs.txt server:~' },
    { f: '-l', arg: 'KBIT/S', v: '8000', t: 'Limit bandwidth', d: 'In kilobits per second.', ex: 'scp -l 8000 big.iso server:~' },
    { f: '-J', arg: 'JUMPHOST', v: 'me@bastion', t: 'Copy through a jump host', d: 'Same as ssh -J.', ex: 'scp -J me@bastion file me@10.0.0.5:~' }
  ],
  examples: [
    { c: 'scp me@server:/var/log/nginx/error.log .', d: 'Download a file from the server to here.' },
    { c: 'scp ./bot.env linode:~/kaleiabot/.env', d: 'Upload using a ~/.ssh/config alias.' }
  ],
  demo: { c: 'scp site.zip linode:~', out: 'site.zip                       100% 2048KB  10.2MB/s   00:00' },
  related: ['ssh', 'rsync', 'sftp'],
  quiz: [{ q: 'Copy a folder to a server on port 2222.', a: 'scp -r -P 2222 dir me@host:~', wrong: ['scp -p 2222 dir me@host:~', 'scp dir me@host:2222', 'cp -r dir me@host:~'] }]
});

TO.add({
  id: 'ss', name: 'ss', cat: 'net', level: 'handy',
  summary: 'Show network connections and which programs are listening on which ports.',
  syntax: 'ss [OPTION]... [FILTER]',
  operand: { ph: 'FILTER', v: '' },
  about: 'ss (socket statistics) is the modern replacement for netstat. Its most famous form, ss -tulpn, answers "what is listening on which port, and which program is it?": the first thing to check when you get "address already in use" or a site will not load. Add sudo to see process names for services owned by other users.',
  opts: [
    { f: '-t', l: '--tcp', t: 'TCP sockets', d: 'Web servers, SSH, databases.', ex: 'ss -t' },
    { f: '-u', l: '--udp', t: 'UDP sockets', d: 'DNS, game servers, WireGuard.', ex: 'ss -u' },
    { f: '-l', l: '--listening', t: 'Only listening sockets (servers)', d: 'Hides outgoing connections, leaving just what is waiting for connections.', ex: 'ss -lt' },
    { f: '-p', l: '--processes', t: 'Show the process using each socket', d: 'Program name and PID, e.g. users:(("node",pid=2241,fd=19)). Needs sudo for other users\' processes.', ex: 'sudo ss -ltp' },
    { f: '-n', l: '--numeric', t: 'Numbers, not names', d: 'Shows :443 instead of :https and skips DNS lookups, which is faster and clearer.', ex: 'ss -tn' },
    { f: '-a', l: '--all', t: 'All sockets, listening and connected', d: 'The full picture.', ex: 'ss -ta' },
    { f: '-s', l: '--summary', t: 'Summary counts', d: 'Totals per state and protocol.', ex: 'ss -s' },
    { f: 'sport = :3000', sub: true, t: 'Filter by port', d: 'ss filters: ss -ltnp \'sport = :3000\' finds who holds port 3000. state established shows active connections.', ex: "ss -ltnp 'sport = :3000'" }
  ],
  examples: [{ c: 'sudo ss -tulpn', d: 'Everything listening, with numeric ports and programs.' }],
  demo: { c: 'sudo ss -tulpn', out: 'Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process\ntcp   LISTEN 0      511          0.0.0.0:3000      0.0.0.0:*     users:(("node",pid=2241,fd=19))\ntcp   LISTEN 0      128          0.0.0.0:22        0.0.0.0:*     users:(("sshd",pid=411,fd=3))' },
  related: ['ip', 'lsof', 'curl'],
  quiz: [{ q: '"Address already in use" on port 3000. Who is listening?', a: 'sudo ss -tulpn', wrong: ['ping localhost', 'ip a', 'ps -p 3000'] }]
});

TO.add({
  id: 'ip', name: 'ip', cat: 'net', level: 'handy',
  summary: 'Show and configure IP addresses, interfaces and routes.',
  syntax: 'ip [OPTIONS] OBJECT COMMAND',
  operand: { ph: '', v: '' },
  about: 'ip replaced ifconfig and route. It is organized as ip OBJECT COMMAND: addr (addresses), link (interfaces), route (routing table), neigh (ARP / neighbors). Objects can be abbreviated: ip a, ip r. In WSL2, eth0 has a private address on a virtual network, and the default route points at your Windows host.',
  opts: [
    { f: 'a', sub: true, grp: 'obj', t: 'ip addr: interfaces and their IP addresses', d: 'Look for inet (IPv4) and inet6 lines under each interface. lo is loopback (127.0.0.1).', ex: 'ip a' },
    { f: 'r', sub: true, grp: 'obj', t: 'ip route: the routing table', d: 'The default via ... line is your gateway, the router your traffic leaves through.', ex: 'ip r' },
    { f: 'link', sub: true, grp: 'obj', t: 'ip link: interfaces, state, MAC', d: 'UP or DOWN, MTU and hardware address.', ex: 'ip link' },
    { f: 'neigh', sub: true, grp: 'obj', t: 'ip neigh: devices seen on the local network', d: 'The ARP table: IP to MAC mappings for neighbors.', ex: 'ip neigh' },
    { f: '-br', t: 'Brief, one line per interface', d: 'ip -br a gives a compact table: name, state, addresses.', ex: 'ip -br a' },
    { f: '-c', t: 'Colorize', d: 'Colors states and addresses for readability.', ex: 'ip -c a' },
    { f: '-4', t: 'IPv4 only', d: 'Hide IPv6 noise. -6 for the opposite.', ex: 'ip -4 a' }
  ],
  examples: [{ c: "ip -4 -br a show eth0", d: 'Just your WSL IPv4 address.' }],
  demo: { c: 'ip -br -c a', out: 'lo               UNKNOWN        127.0.0.1/8 ::1/128\neth0             UP             172.24.118.42/20 fe80::215:5dff:fe3a:1c2b/64' },
  related: ['ss', 'ping', 'dig'],
  quiz: [{ q: 'Compact one-line-per-interface list of IP addresses.', a: 'ip -br a', wrong: ['ip r', 'ifconfig -l', 'ip link'] }]
});

TO.add({
  id: 'dig', name: 'dig', cat: 'net', level: 'deep',
  summary: 'Ask DNS servers questions: where does this domain point?',
  syntax: 'dig [@SERVER] NAME [TYPE] [+OPTIONS]',
  operand: { ph: 'NAME', v: 'trilicit.live' },
  about: 'dig queries DNS directly and shows the raw answer, including TTL (how long it may be cached). It is how you confirm a domain change has propagated, see which IP a site resolves to, or check MX and TXT records for email and verification. Arch: sudo pacman -S bind; Ubuntu: sudo apt install dnsutils.',
  opts: [
    { f: '+short', sub: true, t: 'Just the answer', d: 'Prints only the resulting IPs or values, perfect for scripts.', ex: 'dig +short trilicit.live' },
    { f: 'MX', sub: true, grp: 'type', t: 'Record type: A, AAAA, MX, TXT, CNAME, NS', d: 'A = IPv4 address, AAAA = IPv6, MX = mail servers, TXT = verification and SPF, CNAME = alias, NS = name servers. Default is A.', ex: 'dig trilicit.live MX' },
    { f: '@1.1.1.1', sub: true, t: 'Ask a specific DNS server', d: 'Compare what Cloudflare (1.1.1.1), Google (8.8.8.8) and your provider\'s nameservers say, to diagnose propagation.', ex: 'dig @8.8.8.8 trilicit.live' },
    { f: '+trace', sub: true, t: 'Follow the lookup from the root servers', d: 'Shows each delegation step: root, .live, then your domain\'s nameservers.', ex: 'dig +trace trilicit.live' },
    { f: '-x', arg: 'IP', v: '1.1.1.1', t: 'Reverse lookup (IP to name)', d: 'Asks for the PTR record of an address.', ex: 'dig -x 1.1.1.1 +short' }
  ],
  demo: { c: 'dig +short trilicit.live', out: '185.224.138.53' },
  related: ['ping', 'nslookup', 'curl'],
  quiz: [{ q: 'Just print the IP a domain resolves to.', a: 'dig +short example.com', wrong: ['dig -x example.com', 'ping -c1 example.com', 'ip a example.com'] }]
});
