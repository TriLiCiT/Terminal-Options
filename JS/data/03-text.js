/* 🔍 Search & Text */

TO.add({
  id: 'grep', name: 'grep', cat: 'text', level: 'core',
  summary: 'Search for text (or patterns) inside files or command output.',
  syntax: 'grep [OPTION]... PATTERN [FILE]...',
  operand: { ph: "PATTERN [FILE]", v: "'TODO' ." },
  about: 'grep prints every line that matches a pattern. The name comes from the old ed command g/re/p: globally search a regular expression and print. It reads files or, in a pipeline, the output of the previous command. Patterns are basic regular expressions by default; -E unlocks extended regex (+ ? | ( ) without backslashes) and -F treats the pattern as plain text. Quote your patterns so the shell does not mangle them.',
  opts: [
    { f: '-r', l: '--recursive', t: 'Search every file in folders, recursively', d: 'grep -r TODO . searches the current folder and everything under it. -R also follows symlinks. Pair with --include / --exclude-dir to stay focused.', ex: "grep -r 'apiKey' ." },
    { f: '-n', l: '--line-number', t: 'Show line numbers', d: 'Prefixes each match with its line number, so you can jump straight there in your editor (many editors understand file:line).', ex: 'grep -n main app.js' },
    { f: '-i', l: '--ignore-case', t: 'Case-insensitive', d: 'Error, ERROR and error all match.', ex: 'grep -i error app.log' },
    { f: '-v', l: '--invert-match', t: 'Show lines that do NOT match', d: 'Filters lines out. Classic: grep -v \'^#\' config strips comment lines. Chain several to remove noise.', ex: "grep -v '^#' /etc/pacman.conf" },
    { f: '-w', l: '--word-regexp', t: 'Match whole words only', d: 'grep -w cat matches "cat" but not "concatenate" or "cats".', ex: 'grep -w id schema.sql' },
    { f: '-x', l: '--line-regexp', t: 'The whole line must match', d: 'Only lines that are exactly the pattern. Useful to check whether a list contains an exact entry.', ex: "grep -x 'node_modules' .gitignore" },
    { f: '-c', l: '--count', t: 'Count matching lines per file', d: 'Prints a number instead of the lines. With multiple files you get file:count for each.', ex: 'grep -c ERROR *.log' },
    { f: '-l', l: '--files-with-matches', grp: 'listfiles', t: 'Only list file names that contain a match', d: 'Stops at the first match in each file and prints the filename. Perfect for feeding into another command: grep -rl old . | xargs sed -i s/old/new/g.', ex: "grep -rl 'oldFunction' src/" },
    { f: '-L', l: '--files-without-match', grp: 'listfiles', t: 'List files that do NOT contain it', d: 'Which files are missing a license header, a semicolon, an import?', ex: "grep -L 'use strict' *.js" },
    { f: '-o', l: '--only-matching', t: 'Print only the matched part', d: 'Instead of the full line, outputs just the text that matched, one per line. Great for extracting emails, URLs or IDs.', ex: "grep -oE '[0-9]+\\.[0-9]+\\.[0-9]+' versions.txt" },
    { f: '-E', l: '--extended-regexp', grp: 'regex', t: 'Extended regular expressions', d: 'Lets you use +, ?, |, {n} and () without backslashes. grep -E \'error|warn\' finds either word. The old egrep command is the same thing.', ex: "grep -E 'error|warn' app.log" },
    { f: '-F', l: '--fixed-strings', grp: 'regex', t: 'Treat the pattern as plain text', d: 'No regex at all: dots, brackets and stars are literal. Faster, and avoids surprises when searching for things like "a.b[0]".', ex: "grep -F 'user.name[0]' *.js" },
    { f: '-P', l: '--perl-regexp', grp: 'regex', t: 'Perl-compatible regex (\\d, lookarounds)', d: 'Unlocks \\d, \\w, non-greedy *? and lookarounds like (?<=key=)\\w+. GNU grep only.', ex: "grep -oP '(?<=version: )\\S+' config.yml" },
    { f: '-A', l: '--after-context', arg: 'N', v: '3', t: 'Also show N lines after each match', d: 'Context helps you understand a match: the stack trace after an error line, for example.', ex: 'grep -A 5 Traceback app.log' },
    { f: '-B', l: '--before-context', arg: 'N', v: '3', t: 'Also show N lines before each match', d: 'What led up to the match.', ex: 'grep -B 2 FATAL app.log' },
    { f: '-C', l: '--context', arg: 'N', v: '2', t: 'N lines before AND after', d: 'Both directions at once. Groups are separated by -- lines.', ex: 'grep -C 3 "def main" *.py' },
    { f: '--include', arg: 'GLOB', v: "'*.js'", t: 'Only search files matching a glob', d: 'With -r, restricts the search to certain file types. Repeat for several types.', ex: "grep -rn 'fetch(' --include='*.js' ." },
    { f: '--exclude-dir', arg: 'DIR', v: 'node_modules', t: 'Skip folders by name', d: 'The flag that makes grep -r usable in JS projects. Use braces for several: --exclude-dir={node_modules,.git,dist}.', ex: 'grep -rn TODO --exclude-dir={node_modules,.git} .' },
    { f: '--color', arg: 'WHEN', v: 'auto', t: 'Highlight matches', d: 'Usually aliased on already. Use --color=always when piping into less -R.', ex: 'grep --color=always -n err log | less -R' },
    { f: '-q', l: '--quiet', t: 'No output; just set the exit code', d: 'Exit status 0 means found, 1 means not found. Made for if statements: if grep -q "^admin:" /etc/passwd; then ...', ex: "grep -q 'docker' /etc/group && echo yes" },
    { f: '-h', l: '--no-filename', t: 'Hide file names in results', d: 'When searching many files, drops the file: prefix so you get just the lines. -H forces the name even for a single file.', ex: 'grep -rh import src/ | sort | uniq -c' }
  ],
  examples: [
    { c: "grep -rn 'TODO' --exclude-dir={node_modules,.git} .", d: 'Every TODO in a project, with file and line.' },
    { c: 'ps aux | grep -i node', d: 'Find running Node processes.' },
    { c: "grep -c '' file", d: 'Count lines, including a last line with no trailing newline.' },
    { c: "grep -Ev '^\\s*(#|$)' config", d: 'Show a config without comments or blank lines.' }
  ],
  demo: { c: "grep -rn 'TODO' --include='*.js' .", out: './JS/app.js:42:  // TODO: debounce search input\n./JS/app.js:118:  // TODO: keyboard nav for quiz\n./server.js:7:// TODO: move port to .env' },
  tips: ['ripgrep (rg) is a faster grep that skips .gitignore\'d files automatically: sudo pacman -S ripgrep.', 'Use single quotes around patterns so $ and ! are not expanded by the shell.'],
  related: ['find', 'sed', 'awk', 'rg'],
  quiz: [
    { q: 'Find which files mention "apiKey" anywhere under this folder (names only).', a: "grep -rl 'apiKey' .", wrong: ["grep -c 'apiKey' .", "find . -name apiKey", "grep -v 'apiKey' ."] },
    { q: 'Show each error line plus the 5 lines after it.', a: 'grep -A 5 error log', wrong: ['grep -B 5 error log', 'grep -n 5 error log', 'tail -n 5 log'] },
    { q: 'Hide comment lines starting with #.', a: "grep -v '^#' file", wrong: ["grep '^#' file", "grep -i '#' file", "grep -x '#' file"] }
  ]
});

TO.add({
  id: 'find', name: 'find', cat: 'text', level: 'core',
  summary: 'Find files and folders by name, type, size, age and more, then act on them.',
  syntax: 'find [PATH...] [TEST...] [ACTION]',
  operand: { ph: 'PATH', v: '.' },
  about: 'find walks a directory tree and evaluates an expression for every file it meets. The expression is built from tests (-name, -type, -size, -mtime...) and actions (-print, -delete, -exec). Tests are ANDed together by default; use -o for OR and \\( \\) for grouping. Unlike most commands, find\'s options are single-dash long words. Numbers use +N for "more than", -N for "less than" and N for "exactly".',
  opts: [
    { f: '-name', arg: 'PATTERN', v: "'*.js'", t: 'Match the file name (case-sensitive glob)', d: 'Uses shell wildcards (* ? [ ]) against the name only, not the path. ALWAYS quote the pattern, or the shell expands *.js in the current folder before find ever sees it.', ex: "find . -name '*.log'" },
    { f: '-iname', arg: 'PATTERN', v: "'readme*'", t: 'Match the name, ignoring case', d: 'Finds README.md, readme.txt and ReadMe all at once.', ex: "find ~ -iname '*.jpg'" },
    { f: '-path', arg: 'PATTERN', v: "'*/src/*'", t: 'Match against the whole path', d: 'Like -name but the glob is tested on the full path, so you can match folder names in the middle. Often used with -prune to skip folders.', ex: "find . -path '*/test/*' -name '*.js'" },
    { f: '-type', arg: 'TYPE', v: 'f', t: 'Filter by type: f file, d directory, l symlink', d: 'Restricts results to one kind of thing. -type d -name node_modules finds every node_modules folder.', ex: 'find . -type d -name node_modules' },
    { f: '-size', arg: '[+-]N[kMG]', v: '+100M', t: 'Filter by size', d: '+100M means bigger than 100 MiB, -1k smaller than 1 KiB. Units: c bytes, k, M, G. The classic way to find what is filling a disk.', ex: 'find / -type f -size +1G 2>/dev/null' },
    { f: '-mtime', arg: '[+-]DAYS', v: '-7', t: 'Modified N days ago', d: '-mtime -7 means changed within the last 7 days; +30 means more than 30 days ago. Counts whole 24-hour periods.', ex: 'find logs -mtime +30' },
    { f: '-mmin', arg: '[+-]MINUTES', v: '-60', t: 'Modified N minutes ago', d: 'Same idea in minutes: what changed in the last hour?', ex: 'find . -mmin -15' },
    { f: '-newer', arg: 'FILE', v: 'package.json', t: 'Modified more recently than FILE', d: 'Compare against a reference file\'s timestamp. touch a marker file, do something, then find -newer marker shows what changed.', ex: 'find src -newer dist/app.js' },
    { f: '-empty', t: 'Empty files or folders', d: 'Matches zero-byte files and directories with nothing in them.', ex: 'find . -type d -empty' },
    { f: '-user', arg: 'NAME', v: 'root', t: 'Owned by a user', d: 'Find files owned by root inside your home (a sign something was run with sudo by mistake).', ex: 'find ~ -user root' },
    { f: '-perm', arg: 'MODE', v: '-o+w', t: 'Match permissions', d: '-perm 644 is exact, -perm -o+w means "at least world-writable", /u+x means "any of these bits". Good for security audits.', ex: 'find . -type f -perm -o+w' },
    { f: '-maxdepth', arg: 'N', v: '2', t: 'Do not descend more than N levels', d: 'Must come before tests. -maxdepth 1 means just this folder, like ls but with find\'s filters.', ex: "find . -maxdepth 1 -type f -name '*.md'" },
    { f: '-mindepth', arg: 'N', v: '1', t: 'Ignore the first N levels', d: '-mindepth 1 skips the starting folder itself, which matters when deleting.', ex: 'find build -mindepth 1 -delete' },
    { f: '-not', t: 'Negate the next test (also written !)', d: 'find . -type f -not -name \'*.js\' lists everything that is not JavaScript.', ex: "find . -type f -not -name '*.md'" },
    { f: '-o', t: 'OR between tests', d: 'Tests are AND by default. Group ORs in escaped parentheses: \\( -name \'*.jpg\' -o -name \'*.png\' \\).', ex: "find . \\( -name '*.jpg' -o -name '*.png' \\)" },
    { f: '-prune', t: 'Do not descend into the matched folder', d: 'The fast way to skip a directory entirely: find . -path ./node_modules -prune -o -name \'*.js\' -print.', ex: "find . -name node_modules -prune -o -name '*.js' -print" },
    { f: '-exec', arg: 'CMD {} +', v: 'ls -lh {} +', t: 'Run a command on the results', d: '{} is replaced by the found path. End with \\; to run once per file, or + to pass many files at once (much faster). This is find\'s superpower.', ex: "find . -name '*.sh' -exec chmod +x {} +" },
    { f: '-ok', arg: 'CMD {} ;', v: 'rm {} \\;', t: 'Like -exec, but ask first', d: 'Prompts y/n before running the command on each file. Good training wheels for destructive actions.', ex: "find . -name '*.bak' -ok rm {} \\;" },
    { f: '-delete', t: 'Delete what matched', d: 'Built-in and safer than piping to rm, but put it LAST: find . -delete -name x deletes everything because -delete runs before -name filters. Test with -print first.', ex: "find /tmp -name '*.tmp' -mtime +7 -delete" },
    { f: '-print0', t: 'Separate results with NUL bytes', d: 'Filenames can contain spaces and even newlines. -print0 piped into xargs -0 handles every possible name safely.', ex: "find . -name '*.txt' -print0 | xargs -0 wc -l" },
    { f: '-printf', arg: 'FORMAT', v: "'%s %p\\n'", t: 'Custom output format', d: '%p path, %f name, %s size, %TY-%Tm-%Td date, %u owner. Lets find produce reports without extra commands.', ex: "find . -type f -printf '%s\\t%p\\n' | sort -n" },
    { f: '-L', t: 'Follow symbolic links', d: 'By default find does not descend into symlinked folders. -L (placed before the path) makes it follow them.', ex: 'find -L ~/links -name "*.md"' }
  ],
  examples: [
    { c: 'find . -type d -name node_modules -prune -exec rm -rf {} +', d: 'Nuke every node_modules under here to free space.' },
    { c: 'find ~ -type f -size +500M -exec ls -lh {} +', d: 'Big files in your home, with sizes.' },
    { c: "find . -name '*.js' -mmin -30", d: 'JS files you touched in the last half hour.' }
  ],
  demo: { c: "find . -maxdepth 2 -name '*.js'", out: './JS/app.js\n./JS/data/00-core.js\n./server.js' },
  warn: 'Always run your find with -print (or no action) before adding -delete or -exec rm, and keep -delete at the very end.',
  related: ['grep', 'xargs', 'locate', 'fd'],
  quiz: [
    { q: 'Find files over 1 GB anywhere on the system, hiding permission errors.', a: 'find / -type f -size +1G 2>/dev/null', wrong: ['find / -size 1G', 'ls -lS /', 'du -h / | grep G'] },
    { q: 'Make every .sh file executable in one efficient command.', a: "find . -name '*.sh' -exec chmod +x {} +", wrong: ['chmod -R +x *.sh', "find . -name *.sh | chmod +x", 'chmod +x **'] }
  ]
});

TO.add({
  id: 'sed', name: 'sed', cat: 'text', level: 'handy',
  summary: 'Stream editor: find-and-replace and edit text without opening it.',
  syntax: "sed [OPTION]... 'SCRIPT' [FILE]...",
  operand: { ph: "'SCRIPT' FILE", v: "'s/foo/bar/g' file.txt" },
  about: 'sed reads text line by line, applies a small script, and prints the result. 90% of real-world use is the substitute command: s/FIND/REPLACE/FLAGS, where g means every match on the line (not just the first) and I means case-insensitive. Other commands: d delete, p print, i\\ insert, a\\ append. Addresses limit where a command applies: 3d deletes line 3, /^#/d deletes comment lines, 10,20p prints lines 10 to 20.',
  opts: [
    { f: '-i', l: '--in-place', t: 'Edit the file itself', d: 'Writes the changes back into the file instead of printing them. Give a suffix to keep a backup: -i.bak saves file.bak first. Run once without -i to preview.', ex: "sed -i 's/http:/https:/g' index.html" },
    { f: '-n', l: '--quiet', t: 'Do not print lines automatically', d: 'sed normally prints every line. With -n, only lines you explicitly print with p appear, which turns sed into a precise extractor: sed -n \'5,10p\' file.', ex: "sed -n '/BEGIN/,/END/p' file" },
    { f: '-E', l: '--regexp-extended', t: 'Extended regex (no backslashes for + ? ( ) |)', d: 'Makes capture groups readable: sed -E \'s/(\\w+)@(\\w+)/\\2 at \\1/\'. Also -r on GNU sed.', ex: "sed -E 's/([0-9]+)px/\\1rem/g' style.css" },
    { f: '-e', arg: 'SCRIPT', v: "'s/a/b/'", t: 'Add another script (run several)', d: 'Each -e adds a command; they run in order on each line. You can also separate commands with ; inside one script.', ex: "sed -e 's/foo/bar/' -e '/^$/d' file" },
    { f: 's///g', sub: true, t: 'Substitute every match on each line', d: 'The core command. Without g only the first match per line changes. Any character can be the delimiter, which saves escaping slashes in paths: s|/usr/local|/opt|g.', ex: "sed 's|/home/old|/home/new|g' paths.txt" },
    { f: 'd', sub: true, t: 'Delete matching lines', d: 'Combine with an address: /^\\s*$/d removes blank lines, 1d removes the first line.', ex: "sed '/^#/d' config" },
    { f: 'p', sub: true, t: 'Print matching lines (use with -n)', d: 'sed -n \'/error/p\' works like grep.', ex: "sed -n '20,30p' bigfile.log" },
    { f: 'i\\', sub: true, t: 'Insert a line before', d: 'sed \'1i\\#!/bin/bash\' adds a shebang at the top of a file.', ex: "sed -i '1i #!/bin/bash' script.sh" },
    { f: 's/\\r$//', sub: true, t: 'Strip Windows CR line endings', d: 'Converts CRLF files to Unix LF in place: the fix for "bad interpreter ^M" errors.', ex: "sed -i 's/\\r$//' deploy.sh" }
  ],
  examples: [
    { c: "sed -i.bak 's/localhost/0.0.0.0/g' config.js", d: 'Replace everywhere, keeping config.js.bak.' },
    { c: "grep -rl oldName src | xargs sed -i 's/oldName/newName/g'", d: 'Rename a variable across a whole project.' },
    { c: "sed -n '$p' file", d: 'Print only the last line.' }
  ],
  demo: { c: "echo 'Hello World' | sed 's/World/WSL/'", out: 'Hello WSL' },
  warn: 'sed -i rewrites files with no undo. Preview without -i first, or use -i.bak.',
  related: ['awk', 'grep', 'tr'],
  quiz: [
    { q: 'Replace every "http:" with "https:" inside index.html, editing the file.', a: "sed -i 's/http:/https:/g' index.html", wrong: ["sed 's/http:/https:/' index.html", "grep -r https index.html", "tr http https < index.html"] },
    { q: 'Print only lines 10 to 20 of a file.', a: "sed -n '10,20p' file", wrong: ["sed '10,20d' file", 'head -n 20 file', "sed -i '10,20p' file"] }
  ]
});

TO.add({
  id: 'awk', name: 'awk', cat: 'text', level: 'deep',
  summary: 'A tiny programming language for columns of text.',
  syntax: "awk [OPTION]... 'PATTERN { ACTION }' [FILE]...",
  operand: { ph: "'PROGRAM' FILE", v: "'{print $1}' file.txt" },
  about: 'awk splits each line into fields: $1 is the first column, $2 the second, $NF the last and $0 the whole line. A program is a list of PATTERN { ACTION } pairs: the action runs on lines where the pattern is true. BEGIN { } runs before any input and END { } after it, which is where totals get printed. Built-in variables: NR (line number), NF (number of fields), FS (field separator), OFS (output separator).',
  opts: [
    { f: '-F', arg: 'SEP', v: "','", t: 'Set the field separator', d: 'Default is any whitespace. -F, for CSV, -F: for /etc/passwd, -F\'\\t\' for tabs. Can be a regex: -F\'[,;]\'.', ex: "awk -F: '{print $1}' /etc/passwd" },
    { f: '-v', arg: 'VAR=VALUE', v: 'limit=100', t: 'Pass a shell value into awk', d: 'Safe way to use shell variables: awk -v max="$MAX" \'$3 > max\'. Avoid gluing variables into the quoted program.', ex: "awk -v t=500 '$2 > t' sizes.txt" },
    { f: '{print $1}', sub: true, t: 'Print a column', d: 'print with commas inserts OFS (a space) between fields: {print $1, $3}.', ex: "ls -l | awk '{print $9, $5}'" },
    { f: 'NR>1', sub: true, t: 'Skip the header line', d: 'A pattern with no action prints matching lines. NR>1 prints everything after line 1.', ex: "awk 'NR>1' data.csv" },
    { f: '{s+=$1} END{print s}', sub: true, t: 'Sum a column', d: 'Accumulate in a variable on each line, print once at the end. Variables start at 0 automatically.', ex: "du -k * | awk '{s+=$1} END {print s\" KB\"}'" },
    { f: '/regex/', sub: true, t: 'Only lines matching a regex', d: '/error/ {print $1} prints the first field of lines containing "error". $3 ~ /^5/ tests one field.', ex: "awk '$9 ~ /^5/' access.log" },
    { f: 'BEGIN{OFS=","}', sub: true, t: 'Change the output separator', d: 'Set before reading input. Then $1=$1 forces awk to rebuild the line with the new separator: a quick TSV to CSV converter.', ex: "awk 'BEGIN{FS=\"\\t\";OFS=\",\"}{$1=$1;print}' in.tsv" }
  ],
  examples: [
    { c: "awk '{print $1}' access.log | sort | uniq -c | sort -rn | head", d: 'Top 10 IP addresses hitting your web server.' },
    { c: "awk -F, 'NR>1 {sum+=$3} END {print sum/(NR-1)}' sales.csv", d: 'Average of column 3, skipping the header.' },
    { c: "ps aux | awk '$3 > 50 {print $2, $11}'", d: 'Processes using more than 50% CPU.' }
  ],
  demo: { c: "awk -F: '$3 >= 1000 {print $1}' /etc/passwd", out: 'trillicit\nnobody' },
  related: ['cut', 'sed', 'sort'],
  quiz: [{ q: 'Print the first column of a colon-separated file.', a: "awk -F: '{print $1}' file", wrong: ["cut -d, -f1 file", "awk '{print $0}' file", "sed 's/:.*//g' -n file"] }]
});

TO.add({
  id: 'sort', name: 'sort', cat: 'text', level: 'core',
  summary: 'Sort lines of text.',
  syntax: 'sort [OPTION]... [FILE]...',
  operand: { ph: 'FILE', v: 'names.txt' },
  about: 'sort orders lines alphabetically by default, using your locale\'s rules. For numbers you must ask for numeric sorting, or 10 sorts before 9. It can sort by a specific column, remove duplicates and handle human sizes like 2G and 500M. It is a key part of the famous counting pipeline: sort | uniq -c | sort -rn.',
  opts: [
    { f: '-n', l: '--numeric-sort', grp: 'kind', t: 'Sort as numbers', d: 'Compares the leading number on each line, so 2 < 10 < 100. Without it, text comparison gives 10 < 100 < 2.', ex: 'sort -n scores.txt' },
    { f: '-h', l: '--human-numeric-sort', grp: 'kind', t: 'Sort sizes like 4K, 2M, 1G', d: 'Understands the suffixes from du -h and ls -lh, so 900K < 2M < 1G. Made for du -sh * | sort -h.', ex: 'du -sh * | sort -h' },
    { f: '-V', l: '--version-sort', grp: 'kind', t: 'Sort version numbers naturally', d: '1.2.10 after 1.2.9, v2 before v10.', ex: 'sort -V versions.txt' },
    { f: '-M', l: '--month-sort', grp: 'kind', t: 'Sort by month name', d: 'JAN < FEB < ... < DEC.', ex: 'sort -M months.txt' },
    { f: '-r', l: '--reverse', t: 'Reverse the order', d: 'Biggest or Z first. Combine: sort -rn for largest number first.', ex: 'sort -rn counts.txt' },
    { f: '-k', l: '--key', arg: 'POS', v: '2', t: 'Sort by a specific column', d: '-k2 sorts by field 2 to the end of the line; -k2,2 by field 2 only. Add flags per key: -k3,3nr sorts column 3 numerically in reverse.', ex: 'sort -k2,2 -k1,1 people.txt' },
    { f: '-t', l: '--field-separator', arg: 'SEP', v: "','", t: 'Choose the column separator', d: 'Default is a run of whitespace. Use -t, for CSV or -t: for passwd-style files.', ex: "sort -t, -k3,3n data.csv" },
    { f: '-u', l: '--unique', t: 'Remove duplicate lines', d: 'Outputs each distinct line once. Equivalent to sort | uniq, in one step.', ex: 'sort -u emails.txt' },
    { f: '-f', l: '--ignore-case', t: 'Ignore case', d: 'apple and Apple sort together.', ex: 'sort -f words.txt' },
    { f: '-o', l: '--output', arg: 'FILE', v: 'sorted.txt', t: 'Write to a file (safely in place)', d: 'sort file > file empties the file before sort reads it. sort -o file file is the safe way to sort in place.', ex: 'sort -o list.txt list.txt' },
    { f: '-R', l: '--random-sort', t: 'Shuffle', d: 'Random order (identical lines stay together). shuf is the dedicated shuffler.', ex: 'sort -R playlist.txt' },
    { f: '-c', l: '--check', t: 'Check whether it is already sorted', d: 'Reports the first out-of-order line and exits with 1, otherwise silent.', ex: 'sort -c list.txt' }
  ],
  examples: [
    { c: 'sort file | uniq -c | sort -rn | head', d: 'The 10 most common lines and how often they appear.' },
    { c: 'du -sh * | sort -rh | head -5', d: 'Biggest five items here.' }
  ],
  demo: { c: 'printf "10\\n9\\n100\\n" | sort -n', out: '9\n10\n100' },
  related: ['uniq', 'cut', 'awk'],
  quiz: [{ q: 'Sort du -sh output from smallest to largest.', a: 'du -sh * | sort -h', wrong: ['du -sh * | sort -n', 'du -sh * | sort', 'du -sh * | sort -V'] }]
});

TO.add({
  id: 'uniq', name: 'uniq', cat: 'text', level: 'handy',
  summary: 'Collapse or count repeated lines (input must be sorted).',
  syntax: 'uniq [OPTION]... [INPUT [OUTPUT]]',
  operand: { ph: 'FILE', v: '' },
  about: 'uniq removes ADJACENT duplicate lines. That word is the gotcha: if duplicates are scattered, uniq misses them, so it is almost always used after sort. Its best trick is -c, which counts how many times each line appears: the basis of countless quick reports.',
  opts: [
    { f: '-c', l: '--count', t: 'Prefix each line with how many times it occurred', d: 'sort | uniq -c | sort -rn is the "top N" pipeline: what IP, error, or word shows up most.', ex: 'sort access.ips | uniq -c | sort -rn' },
    { f: '-d', l: '--repeated', grp: 'which', t: 'Only print lines that appear more than once', d: 'Find duplicates: duplicate emails, repeated IDs.', ex: 'sort emails.txt | uniq -d' },
    { f: '-u', l: '--unique', grp: 'which', t: 'Only print lines that appear exactly once', d: 'The lines with no twin.', ex: 'sort a b | uniq -u' },
    { f: '-i', l: '--ignore-case', t: 'Case-insensitive comparison', d: 'Treats Apple and apple as the same line.', ex: 'sort -f words | uniq -i' },
    { f: '-f', l: '--skip-fields', arg: 'N', v: '1', t: 'Ignore the first N fields when comparing', d: 'Compare lines while ignoring, say, a leading timestamp column.', ex: 'uniq -f 1 log.txt' }
  ],
  examples: [{ c: 'sort a.txt b.txt | uniq -d', d: 'Lines that exist in both files.' }],
  demo: { c: 'sort errors.txt | uniq -c | sort -rn', out: '     14 ECONNREFUSED\n      6 ETIMEDOUT\n      1 ENOTFOUND' },
  related: ['sort', 'wc', 'comm'],
  quiz: [{ q: 'Count how often each line appears, most common first.', a: 'sort f | uniq -c | sort -rn', wrong: ['uniq -c f', 'sort -u f', 'wc -l f'] }]
});

TO.add({
  id: 'cut', name: 'cut', cat: 'text', level: 'handy',
  summary: 'Cut out columns or character ranges from each line.',
  syntax: 'cut OPTION... [FILE]...',
  operand: { ph: 'FILE', v: 'data.csv' },
  about: 'cut extracts parts of each line by delimiter-separated field (-f), by character position (-c) or by byte (-b). It is simpler and faster than awk but only understands a single-character delimiter and cannot handle runs of spaces, so for space-aligned output (like ps) reach for awk instead.',
  opts: [
    { f: '-d', l: '--delimiter', arg: 'CHAR', v: "','", t: 'Field delimiter (default: TAB)', d: 'Exactly one character. -d, for CSV, -d: for /etc/passwd, -d\' \' for single spaces.', ex: 'cut -d: -f1 /etc/passwd' },
    { f: '-f', l: '--fields', arg: 'LIST', v: '1,3', t: 'Which fields to keep', d: 'Lists and ranges: -f1,3 (fields 1 and 3), -f2-4, -f3- (3 to the end).', ex: 'cut -d, -f1,3 data.csv' },
    { f: '-c', l: '--characters', arg: 'LIST', v: '1-10', t: 'Keep character positions', d: 'cut -c1-8 keeps the first 8 characters of every line: short git hashes, fixed-width reports.', ex: 'cut -c1-7 commits.txt' },
    { f: '--complement', t: 'Keep everything EXCEPT the selection', d: 'cut -d, -f2 --complement drops column 2 and keeps the rest.', ex: 'cut -d, -f2 --complement data.csv' },
    { f: '-s', l: '--only-delimited', t: 'Skip lines without the delimiter', d: 'Normally lines with no delimiter are printed whole; -s drops them.', ex: 'cut -d= -f2 -s .env' },
    { f: '--output-delimiter', arg: 'STR', v: "' | '", t: 'Join output fields with a different string', d: 'Turn CSV into pipe-separated output on the fly.', ex: "cut -d, -f1,2 --output-delimiter=' | ' data.csv" }
  ],
  examples: [{ c: "cut -d= -f1 .env", d: 'List just the variable names in a .env file.' }],
  demo: { c: 'cut -d: -f1,7 /etc/passwd | head -3', out: 'root:/bin/bash\nbin:/usr/bin/nologin\ndaemon:/usr/bin/nologin' },
  related: ['awk', 'paste', 'tr'],
  quiz: [{ q: 'Keep only the 2nd column of a CSV file.', a: 'cut -d, -f2 file.csv', wrong: ['cut -c2 file.csv', 'cut -f2 file.csv', 'awk -F, f2 file.csv'] }]
});

TO.add({
  id: 'tr', name: 'tr', cat: 'text', level: 'handy',
  summary: 'Translate, squeeze or delete characters.',
  syntax: 'tr [OPTION]... SET1 [SET2]',
  operand: { ph: 'SET1 SET2', v: "'a-z' 'A-Z'" },
  about: 'tr works character by character on standard input only (no filename argument; use < file or a pipe). Each character in SET1 is replaced by the matching one in SET2. Character classes like [:upper:], [:lower:], [:digit:] and [:space:] make it locale-aware.',
  opts: [
    { f: '-d', l: '--delete', t: 'Delete characters in SET1', d: 'tr -d \'\\r\' removes Windows carriage returns. tr -d \'[:digit:]\' removes all numbers.', ex: "tr -d '\\r' < win.txt > unix.txt" },
    { f: '-s', l: '--squeeze-repeats', t: 'Squeeze runs of a character into one', d: 'tr -s \' \' turns "a     b" into "a b", making space-aligned output cut-friendly.', ex: "ps aux | tr -s ' ' | cut -d' ' -f2,11" },
    { f: '-c', l: '--complement', t: 'Use every character NOT in SET1', d: 'tr -cd \'[:alnum:]\' keeps only letters and digits. Combined with /dev/urandom it makes random passwords.', ex: "tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 20" },
    { f: '[:lower:] [:upper:]', sub: true, t: 'Change case', d: 'tr \'[:lower:]\' \'[:upper:]\' uppercases everything, correctly for your locale.', ex: "echo hello | tr '[:lower:]' '[:upper:]'" }
  ],
  examples: [{ c: "echo $PATH | tr ':' '\\n'", d: 'Show each PATH entry on its own line.' }],
  demo: { c: "echo $PATH | tr ':' '\\n'", out: '/usr/local/bin\n/usr/bin\n/home/trillicit/.local/bin' },
  related: ['sed', 'cut'],
  quiz: [{ q: 'Print each folder in $PATH on its own line.', a: "echo $PATH | tr ':' '\\n'", wrong: ["echo $PATH | cut -d:", "tr $PATH", "echo $PATH | sort"] }]
});

TO.add({
  id: 'xargs', name: 'xargs', cat: 'text', level: 'deep',
  summary: 'Turn input lines into arguments for another command.',
  syntax: 'xargs [OPTION]... [COMMAND [INITIAL-ARGS]]',
  operand: { ph: 'COMMAND', v: 'rm' },
  about: 'Many commands (rm, chmod, wc) take file names as arguments and ignore standard input. xargs bridges the gap: it reads items from its input and appends them to a command line, running that command as few times as possible. It also lets you run jobs in parallel. Its default splitting on spaces breaks on file names with spaces, so pair it with find -print0 and xargs -0.',
  opts: [
    { f: '-0', l: '--null', t: 'Items are separated by NUL (use with find -print0)', d: 'The only fully safe way to pass arbitrary filenames, including ones with spaces, quotes or newlines.', ex: "find . -name '*.log' -print0 | xargs -0 rm" },
    { f: '-n', l: '--max-args', arg: 'N', v: '1', t: 'Use at most N items per command run', d: 'xargs -n 1 runs the command once per item. Useful when a tool only accepts one argument.', ex: 'cat urls.txt | xargs -n 1 curl -O' },
    { f: '-I', arg: 'STR', v: '{}', t: 'Replace STR with the item (anywhere in the command)', d: 'Lets you place the item in the middle: xargs -I{} mv {} {}.bak. Implies one item per run.', ex: "ls *.jpg | xargs -I{} cp {} backup/{}" },
    { f: '-P', l: '--max-procs', arg: 'N', v: '4', t: 'Run N commands in parallel', d: 'Speeds up slow jobs like downloads or image conversions. -P 0 means as many as possible.', ex: 'cat urls.txt | xargs -n1 -P4 curl -sO' },
    { f: '-p', l: '--interactive', t: 'Ask before each command', d: 'Shows the command and waits for y. Great for trying out a destructive pipeline.', ex: 'ls *.tmp | xargs -p rm' },
    { f: '-t', l: '--verbose', t: 'Print each command before running it', d: 'See exactly what xargs built.', ex: 'echo a b c | xargs -t -n1 echo' },
    { f: '-r', l: '--no-run-if-empty', t: 'Do nothing if there is no input', d: 'Without it, GNU xargs runs the command once with no arguments, which can surprise you (e.g. ls with no args lists the current folder).', ex: 'grep -l x * | xargs -r rm' },
    { f: '-d', l: '--delimiter', arg: 'CHAR', v: "'\\n'", t: 'Split input on a specific character', d: '-d \'\\n\' splits on newlines only, so spaces inside names are safe (newlines are still a problem).', ex: "cat list.txt | xargs -d '\\n' rm" }
  ],
  examples: [{ c: "grep -rl 'oldApi' src | xargs sed -i 's/oldApi/newApi/g'", d: 'Edit only the files that need it.' }],
  demo: { c: 'echo "a.txt b.txt" | xargs -t touch', out: 'touch a.txt b.txt' },
  related: ['find', 'parallel'],
  quiz: [{ q: 'Safely delete files found by find, even if names contain spaces.', a: 'find ... -print0 | xargs -0 rm', wrong: ['find ... | rm', 'find ... | xargs rm -r', 'rm $(find ...)'] }]
});
