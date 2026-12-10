/* Terminal-Options — data registry
   Each command:  TO.add({ ...fields })
   id, name, cat, level ('core' | 'handy' | 'deep'), summary, syntax, about,
   operand: { ph, v }         -> placeholder + default value for the builder
   opts: [{ f, l, arg, v, t, d, ex, grp, sub }]
      f   short flag / token ("-l", "start", "-S")
      l   long form ("--long")
      arg placeholder for a value the option takes, v = builder default
      t   one-line title, d = in-depth explanation, ex = example
      grp options in the same group cancel each other in the builder
      sub true = a subcommand / operation (placed first)
   examples: [{ c, d }], demo: { c, out }, tips: [], warn, related: [], quiz: [{ q, a, wrong: [] }]
*/
window.TO = {
  cats: [
    { id: 'nav',   name: 'Navigation',            icon: '🧭', color: '#2de2c4', blurb: 'Know where you are and move around the filesystem.' },
    { id: 'files', name: 'Files & Folders',       icon: '📁', color: '#ff8a1f', blurb: 'Create, copy, move, link and delete things.' },
    { id: 'view',  name: 'Viewing & Comparing',   icon: '👀', color: '#ffd23f', blurb: 'Read files, follow logs, spot differences.' },
    { id: 'text',  name: 'Search & Text',         icon: '🔍', color: '#7cff4f', blurb: 'Find files, search inside them, slice and reshape text.' },
    { id: 'perm',  name: 'Permissions & Users',   icon: '🔐', color: '#ff5e5b', blurb: 'Who owns what, and who is allowed to do what.' },
    { id: 'proc',  name: 'Processes & Jobs',      icon: '⚙️', color: '#c6ff3d', blurb: 'See what is running, stop it, background it.' },
    { id: 'sys',   name: 'System & Disk',         icon: '💾', color: '#3ddcff', blurb: 'Disk space, memory, hardware and system facts.' },
    { id: 'net',   name: 'Networking & SSH',      icon: '🌐', color: '#4fb3ff', blurb: 'Talk to other machines, download, debug ports.' },
    { id: 'arch',  name: 'Archives',              icon: '📦', color: '#ffb000', blurb: 'Pack and unpack tar, gzip and zip files.' },
    { id: 'pkg',   name: 'Packages',              icon: '🧰', color: '#ff4fa3', blurb: 'Install and update software with pacman and apt.' },
    { id: 'svc',   name: 'Services & Scheduling', icon: '🛠️', color: '#b47cff', blurb: 'systemd services, logs and cron jobs.' },
    { id: 'shell', name: 'Shell Power Tools',     icon: '🔗', color: '#00e0a0', blurb: 'Pipes, redirects, variables, aliases and history.' }
  ],
  cmds: [],
  add(c) { this.cmds.push(c); }
};
