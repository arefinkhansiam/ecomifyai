const fs = require('fs');
const path = require('path');

function getFiles(dir, files = []) {
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) getFiles(full, files);
    else if (/\.(tsx|ts)$/.test(f)) files.push(full);
  }
  return files;
}

const files = getFiles(path.resolve(__dirname, '../../../src'));
const classRegex = /className\s*=\s*["'`]([^"'`]+)["'`]/g;
const classes = new Map();

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = classRegex.exec(content)) !== null) {
    const tokens = match[1].split(/\s+/);
    for (const t of tokens) {
      if (!t || t.includes('${') || t.includes('{')) continue;
      if (
        t.startsWith('card-') ||
        t.startsWith('btn-') ||
        t.startsWith('pill') ||
        t.startsWith('blob') ||
        t.startsWith('text-gradient') ||
        t.startsWith('mint-') ||
        t.startsWith('badge-') ||
        t.startsWith('mesh-') ||
        t.startsWith('glass-') ||
        t.startsWith('bg-grid') ||
        t.startsWith('glow') ||
        t.startsWith('shimmer') ||
        t.startsWith('gradient-') ||
        t.startsWith('hero-') ||
        t.startsWith('atelier-') ||
        t.startsWith('bento-') ||
        t.startsWith('border-forest') ||
        t.startsWith('bg-forest') ||
        t.startsWith('bg-mint') ||
        t.startsWith('text-forest') ||
        t.startsWith('text-mint')
      ) {
        if (!classes.has(t)) classes.set(t, new Set());
        classes.get(t).add(path.relative(path.resolve(__dirname, '../../..'), file));
      }
    }
  }
}

for (const [k, v] of Array.from(classes.entries()).sort()) {
  console.log(`${k} -> ${Array.from(v).join(', ')}`);
}
