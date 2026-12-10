/* 👀 Viewing & Comparing */

TO.add({
  id: 'cat', name: 'cat', cat: 'view', level: 'core',
  summary: 'Print files to the screen, or join them together.',
  syntax: 'cat [OPTION]... [FILE]...',
  operand: { ph: 'FILE', v: 'notes.txt' },
  about: 'cat is short for concatenate: it reads each file in order and writes them all to standard output. With one file it just shows it; with several it glues them together, and with > you can save the result. With no file it reads the keyboard (end with Ctrl+D), which is why cat > file is a quick way to type a small file. For anything longer than a screen, use less.',
  opts: [
    { f: '-n', l: '--number', grp: 'num', t: 'Number every line', d: 'Prefixes each output line with its line number, blank lines included. Handy when someone says "the error is on line 42".', ex: 'cat -n script.sh' },
    { f: '-b', l: '--number-nonblank', grp: 'num', t: 'Number only non-blank lines', d: 'Like -n but skips empty lines, matching how many editors count code.', ex: 'cat -b README.md' },
    { f: '-s', l: '--squeeze-blank', t: 'Collapse runs of blank lines into one', d: 'Cleans up files with big gaps of empty lines for easier reading.', ex: 'cat -s messy.txt' },
    { f: '-A', l: '--show-all', t: 'Reveal invisible characters', d: 'Equals -vET: shows tabs as ^I, line ends as $, and control characters. This is how you spot Windows line endings (^M$), the cause of "bad interpreter: /bin/bash^M" errors on scripts edited in Windows.', ex: 'cat -A deploy.sh' },
    { f: '-E', l: '--show-ends', t: 'Show $ at the end of each line', d: 'Makes trailing spaces visible, since they show up right before the $.', ex: 'cat -E .env' },
    { f: '-T', l: '--show-tabs', t: 'Show tabs as ^I', d: 'Essential for Makefiles and YAML, where tabs vs spaces matters.', ex: 'cat -T Makefile' }
  ],
  examples: [
    { c: 'cat part1.txt part2.txt > whole.txt', d: 'Join files into one.' },
    { c: 'cat >> notes.txt', d: 'Type lines to append; finish with Ctrl+D.' },
    { c: "cat <<'EOF' > hello.sh\n#!/bin/bash\necho hi\nEOF", d: 'Heredoc: write a multi-line file from the terminal.' }
  ],
  demo: { c: 'cat -A win-script.sh', out: '#!/bin/bash^M$\necho "hello"^M$' },
  tips: ['Fix Windows line endings: sed -i \'s/\\r$//\' file  (or dos2unix file).', 'bat is a cat with syntax highlighting: sudo pacman -S bat.'],
  related: ['less', 'head', 'tail', 'tac'],
  quiz: [{ q: 'A script fails with "^M: bad interpreter". How do you SEE the hidden characters?', a: 'cat -A script.sh', wrong: ['cat -n script.sh', 'cat -s script.sh', 'less -N script.sh'] }]
});

TO.add({
  id: 'less', name: 'less', cat: 'view', level: 'core',
  summary: 'Scroll through files (or command output) one screen at a time.',
  syntax: 'less [OPTION]... [FILE]...',
  operand: { ph: 'FILE', v: '/var/log/pacman.log' },
  about: 'less is a pager: it shows text a screen at a time and lets you scroll, search and jump without loading the whole file into memory, so it opens multi-gigabyte logs instantly. It is also what man uses to show manuals. Inside less: Space/b page down/up, g/G top/bottom, /text search forward, ?text search back, n/N next/previous match, F follow like tail -f, q quit.',
  opts: [
    { f: '-N', l: '--LINE-NUMBERS', t: 'Show line numbers', d: 'Adds a line-number column. You can also toggle it live by typing -N inside less.', ex: 'less -N app.js' },
    { f: '-S', l: '--chop-long-lines', t: 'Do not wrap long lines; scroll sideways', d: 'Long lines are cut off and you use the arrow keys to scroll right. Makes CSV files and wide logs far more readable.', ex: 'less -S data.csv' },
    { f: '-R', l: '--RAW-CONTROL-CHARS', t: 'Show colors instead of escape codes', d: 'Without -R, colored output shows as ESC[31m garbage. Use it with --color=always on the command you pipe in.', ex: 'grep --color=always err log | less -R' },
    { f: '-i', l: '--ignore-case', t: 'Case-insensitive search (smart)', d: 'Searches ignore case unless your search contains a capital letter. -I ignores case always.', ex: 'less -i server.log' },
    { f: '+F', t: 'Start in follow mode (like tail -f)', d: 'Opens at the end and keeps showing new lines. Press Ctrl+C to stop following and scroll or search around, then F to resume. Better than tail -f because you can stop and look.', ex: 'less +F /var/log/app.log' },
    { f: '+G', t: 'Start at the end of the file', d: 'Jump straight to the bottom, where the newest log lines usually are.', ex: 'less +G build.log' },
    { f: '-X', l: '--no-init', t: 'Leave the text on screen after quitting', d: 'Normally less clears its view when you press q. -X keeps it visible in your terminal scrollback.', ex: 'less -X notes.txt' },
    { f: '-F', l: '--quit-if-one-screen', t: 'Exit immediately if it fits on one screen', d: 'Makes less act like cat for short output. git uses -FRX by default for this reason.', ex: 'less -FRX file' },
    { f: '-p', arg: 'PATTERN', v: 'ERROR', t: 'Open at the first match of a pattern', d: 'Starts with the search already done and highlighted.', ex: 'less -p ERROR app.log' }
  ],
  examples: [
    { c: 'journalctl -u nginx | less +G', d: 'Service logs, starting at the newest.' },
    { c: 'less +F /var/log/syslog', d: 'Follow a log, pause with Ctrl+C to search.' }
  ],
  demo: { c: 'less -N server.js', out: '      1 const express = require(\'express\');\n      2 const app = express();\n      3 \n      4 app.get(\'/\', (req, res) => res.send(\'hi\'));\n:' },
  tips: ['Set LESS="-R -i -S" in ~/.bashrc to make these the defaults.', 'Inside less, press v to open the file in your editor.', 'less file1 file2 then :n / :p to switch files.'],
  related: ['more', 'cat', 'tail', 'man'],
  quiz: [{ q: 'Watch a log live but be able to pause and search it.', a: 'less +F app.log', wrong: ['tail app.log', 'cat -f app.log', 'less -S app.log'] }]
});

TO.add({
  id: 'head', name: 'head', cat: 'view', level: 'core',
  summary: 'Show the first lines (or bytes) of a file.',
  syntax: 'head [OPTION]... [FILE]...',
  operand: { ph: 'FILE', v: 'data.csv' },
  about: 'head prints the first 10 lines by default. It is the quickest peek at a file\'s format (CSV headers, a script\'s shebang) and a staple at the end of pipelines: sort ... | head shows the top results.',
  opts: [
    { f: '-n', l: '--lines', arg: 'N', v: '20', t: 'Show the first N lines', d: 'head -n 5 shows 5 lines. A negative number means "all but the last N": head -n -3 drops the final 3 lines.', ex: 'head -n 5 data.csv' },
    { f: '-c', l: '--bytes', arg: 'N', v: '100', t: 'Show the first N bytes', d: 'Counts bytes instead of lines. Useful for binary files: head -c 4 file reveals a magic number. Accepts suffixes like 1K, 1M.', ex: 'head -c 16 image.png | xxd' },
    { f: '-q', l: '--quiet', t: 'No ==> filename <== headers', d: 'With multiple files, head prints a header before each. -q hides them.', ex: 'head -q -n 1 *.csv' },
    { f: '-v', l: '--verbose', t: 'Always print the filename header', d: 'Shows the header even for a single file.', ex: 'head -v config.yml' }
  ],
  examples: [
    { c: 'head -n 1 *.csv', d: 'The header row of every CSV here.' },
    { c: 'du -sh * | sort -rh | head -5', d: 'The 5 biggest items in this folder.' }
  ],
  demo: { c: 'head -n 3 users.csv', out: 'id,name,email\n1,Ada,ada@example.com\n2,Linus,linus@example.com' },
  related: ['tail', 'less', 'sed'],
  quiz: [{ q: 'Print everything EXCEPT the last 2 lines.', a: 'head -n -2 file', wrong: ['tail -n -2 file', 'head -c 2 file', 'tail -n +2 file'] }]
});

TO.add({
  id: 'tail', name: 'tail', cat: 'view', level: 'core',
  summary: 'Show the last lines of a file, or follow it as it grows.',
  syntax: 'tail [OPTION]... [FILE]...',
  operand: { ph: 'FILE', v: '/var/log/app.log' },
  about: 'tail prints the end of a file: the last 10 lines by default. Its superpower is -f, which keeps the file open and prints new lines as they are written, making it the classic way to watch a server or build log in real time. Stop following with Ctrl+C.',
  opts: [
    { f: '-n', l: '--lines', arg: 'N', v: '50', t: 'Show the last N lines (or +N to start at line N)', d: 'tail -n 50 shows the final 50. The plus form is different and very handy: tail -n +2 prints from line 2 to the end, which strips a CSV header.', ex: 'tail -n +2 data.csv' },
    { f: '-f', l: '--follow', t: 'Keep printing new lines as they arrive', d: 'Follows the open file. If the log gets rotated (renamed and recreated), plain -f keeps watching the old renamed file.', ex: 'tail -f server.log' },
    { f: '-F', t: 'Follow by name and retry (survives log rotation)', d: 'Equals --follow=name --retry. If the file is replaced or does not exist yet, tail waits and reopens it. Use this for real system logs.', ex: 'tail -F /var/log/nginx/access.log' },
    { f: '-c', l: '--bytes', arg: 'N', v: '200', t: 'Show the last N bytes', d: 'Counts bytes instead of lines.', ex: 'tail -c 1K file' },
    { f: '-s', l: '--sleep-interval', arg: 'SECONDS', v: '2', t: 'How often to check for new data', d: 'With -f, how long to wait between checks (default 1 second; inotify makes it instant on Linux anyway).', ex: 'tail -f -s 5 slow.log' },
    { f: '--pid', arg: 'PID', v: '1234', t: 'Stop following when a process exits', d: 'Follow a build log and automatically stop once the build process finishes.', ex: 'tail -f build.log --pid=$(pgrep make)' },
    { f: '-q', l: '--quiet', t: 'No filename headers', d: 'When following several files at once, tail labels each chunk; -q removes labels.', ex: 'tail -qf a.log b.log' }
  ],
  examples: [
    { c: 'tail -f app.log | grep --line-buffered ERROR', d: 'Watch for errors only, live.' },
    { c: 'tail -n +2 data.csv | sort', d: 'Sort a CSV without its header line.' }
  ],
  demo: { c: 'tail -n 3 server.log', out: '[03:24:01] GET /api/health 200 2ms\n[03:24:05] GET /api/users 200 18ms\n[03:24:07] POST /api/login 401 9ms' },
  related: ['head', 'less', 'journalctl'],
  quiz: [
    { q: 'Follow a log that gets rotated nightly, without losing track of it.', a: 'tail -F app.log', wrong: ['tail -f app.log', 'tail -n app.log', 'less app.log'] },
    { q: 'Print a CSV starting at line 2 (skip the header).', a: 'tail -n +2 data.csv', wrong: ['tail -n 2 data.csv', 'head -n 2 data.csv', 'tail -c 2 data.csv'] }
  ]
});

TO.add({
  id: 'wc', name: 'wc', cat: 'view', level: 'core',
  summary: 'Count lines, words, characters and bytes.',
  syntax: 'wc [OPTION]... [FILE]...',
  operand: { ph: 'FILE', v: 'app.js' },
  about: 'wc (word count) prints line, word and byte counts, in that order. Its most common job is counting things in a pipeline: how many matches, how many files, how many processes. With no options it prints all three; pick one to get a clean number for scripts.',
  opts: [
    { f: '-l', l: '--lines', t: 'Count lines', d: 'Technically counts newline characters, so a last line without a trailing newline is not counted. The workhorse: grep ERROR log | wc -l.', ex: 'wc -l *.js' },
    { f: '-w', l: '--words', t: 'Count words', d: 'Words are runs of non-whitespace characters.', ex: 'wc -w essay.md' },
    { f: '-c', l: '--bytes', t: 'Count bytes', d: 'File size in bytes. Differs from -m when the text has multi-byte characters such as emoji.', ex: 'wc -c image.png' },
    { f: '-m', l: '--chars', t: 'Count characters', d: 'Counts characters according to your locale, so 🚀 counts as 1 character (but 4 bytes). Use it to check Discord\'s 2000-character limit.', ex: 'wc -m discord-post.md' },
    { f: '-L', l: '--max-line-length', t: 'Length of the longest line', d: 'Handy to enforce line-length rules in code or text.', ex: 'wc -L README.md' }
  ],
  examples: [
    { c: 'ls | wc -l', d: 'How many items in this folder.' },
    { c: "find src -name '*.js' | xargs wc -l | tail -1", d: 'Total lines of JavaScript in a project.' },
    { c: 'wc -l < file', d: 'Just the number, without the filename.' }
  ],
  demo: { c: 'wc README.md', out: '  48  312 2104 README.md' },
  related: ['grep', 'sort', 'uniq'],
  quiz: [{ q: 'Check a Discord post is under 2000 characters (emoji count as one).', a: 'wc -m post.md', wrong: ['wc -c post.md', 'wc -w post.md', 'wc -l post.md'] }]
});

TO.add({
  id: 'diff', name: 'diff', cat: 'view', level: 'handy',
  summary: 'Show the differences between two files or folders.',
  syntax: 'diff [OPTION]... FILE1 FILE2',
  operand: { ph: 'FILE1 FILE2', v: 'old.conf new.conf' },
  about: 'diff compares files line by line and prints what you would have to change to turn the first into the second. Lines starting with < come from FILE1 and > from FILE2 in the default format; the unified format (-u) is the one git and patches use, with - for removed and + for added lines. Its exit code is 0 if the files are the same and 1 if they differ, which scripts use to test for changes.',
  opts: [
    { f: '-u', l: '--unified', t: 'Unified format (like git diff)', d: 'Shows changes with 3 lines of context, - and + markers and @@ line headers. The most readable format and the one patch files use. -U N changes the amount of context.', ex: 'diff -u old.js new.js' },
    { f: '-y', l: '--side-by-side', t: 'Two columns, side by side', d: 'Shows both files next to each other with markers in the middle: | changed, < only left, > only right. Use -W to set the width.', ex: 'diff -y -W 120 a.txt b.txt' },
    { f: '-r', l: '--recursive', t: 'Compare whole directories', d: 'Walks both folder trees and diffs matching files, reporting files that exist on only one side.', ex: 'diff -r site/ site-backup/' },
    { f: '-q', l: '--brief', t: 'Only say whether files differ', d: 'No details, just "Files a and b differ". Combined with -r, it is a quick "what changed between these folders" report.', ex: 'diff -rq dir1 dir2' },
    { f: '-i', l: '--ignore-case', t: 'Ignore upper/lower case differences', d: 'Treats A and a as equal.', ex: 'diff -i a b' },
    { f: '-w', l: '--ignore-all-space', t: 'Ignore all whitespace', d: 'Spaces and tabs anywhere are ignored, so re-indented code does not show up as changed.', ex: 'diff -w old.py new.py' },
    { f: '-B', l: '--ignore-blank-lines', t: 'Ignore added or removed blank lines', d: 'Stops empty-line changes from cluttering the result.', ex: 'diff -B a b' },
    { f: '--strip-trailing-cr', t: 'Ignore Windows \\r line endings', d: 'Makes a file saved in Windows compare equal to the same text saved in Linux.', ex: 'diff --strip-trailing-cr win.txt linux.txt' },
    { f: '--color', arg: 'WHEN', v: 'always', t: 'Colorize the output', d: 'Red for removed, green for added. Needs a fairly recent GNU diffutils.', ex: 'diff -u --color=always a b | less -R' }
  ],
  examples: [
    { c: 'diff -u config.old config.new > changes.patch', d: 'Save a patch file.' },
    { c: 'diff <(ls dir1) <(ls dir2)', d: 'Compare two command outputs with process substitution.' }
  ],
  demo: { c: 'diff -u a.txt b.txt', out: '--- a.txt\n+++ b.txt\n@@ -1,3 +1,3 @@\n apples\n-bananas\n+blueberries\n cherries' },
  related: ['cmp', 'patch', 'git'],
  quiz: [{ q: 'Which folders\' files differ, without the line-by-line detail?', a: 'diff -rq dir1 dir2', wrong: ['diff -u dir1 dir2', 'diff -y dir1 dir2', 'cmp dir1 dir2'] }]
});

TO.add({
  id: 'file', name: 'file', cat: 'view', level: 'handy',
  summary: 'Identify what kind of data a file really contains.',
  syntax: 'file [OPTION]... FILE...',
  operand: { ph: 'FILE', v: 'mystery.bin' },
  about: 'Linux does not care about file extensions. file looks at the actual bytes (magic numbers at the start, text encoding, line endings) and tells you what something really is: a PNG, an ELF executable, a script with CRLF line endings, a gzip archive with the wrong name.',
  opts: [
    { f: '-i', l: '--mime', t: 'Print the MIME type and charset', d: 'Outputs text/plain; charset=utf-8 style answers, useful for web servers and scripts.', ex: 'file -i index.html' },
    { f: '-b', l: '--brief', t: 'Do not print the filename', d: 'Just the description, for clean script output.', ex: 'file -b photo.jpg' },
    { f: '-L', l: '--dereference', t: 'Follow symlinks', d: 'Describe the target instead of saying "symbolic link to ...".', ex: 'file -L /usr/bin/python' },
    { f: '-z', l: '--uncompress', t: 'Look inside compressed files', d: 'Reports what is inside a .gz, for example "POSIX tar archive (gzip compressed data)".', ex: 'file -z backup.gz' }
  ],
  examples: [{ c: 'file *', d: 'Identify everything in this folder.' }],
  demo: { c: 'file deploy.sh logo.png', out: 'deploy.sh: Bourne-Again shell script, ASCII text executable, with CRLF line terminators\nlogo.png:  PNG image data, 512 x 512, 8-bit/color RGBA, non-interlaced' },
  related: ['cat', 'stat', 'xxd'],
  quiz: [{ q: 'A download has no extension. What is it really?', a: 'file download', wrong: ['cat download', 'stat download', 'type download'] }]
});
