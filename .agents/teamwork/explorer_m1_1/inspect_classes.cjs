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
const classMap = new Map();

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = classRegex.exec(content)) !== null) {
    const tokens = match[1].split(/\s+/);
    for (const t of tokens) {
      if (!t || t.includes('${') || t.includes('{')) continue;
      const clean = t.trim();
      if (!classMap.has(clean)) classMap.set(clean, new Set());
      classMap.get(clean).add(path.relative(path.resolve(__dirname, '../../..'), file));
    }
  }
}

// Let's print interesting or non-standard tailwind classes
const standardTailwindPrefixes = [
  'flex', 'grid', 'hidden', 'block', 'inline', 'relative', 'absolute', 'fixed', 'sticky',
  'w-', 'h-', 'min-w-', 'min-h-', 'max-w-', 'max-h-', 'p-', 'px-', 'py-', 'pt-', 'pb-', 'pl-', 'pr-',
  'm-', 'mx-', 'my-', 'mt-', 'mb-', 'ml-', 'mr-', 'gap-', 'space-', 'items-', 'justify-', 'content-',
  'self-', 'order-', 'col-', 'row-', 'text-', 'bg-', 'border', 'rounded', 'shadow', 'opacity',
  'transition', 'duration', 'ease', 'delay', 'animate-', 'transform', 'scale', 'rotate', 'translate',
  'cursor-', 'select-', 'overflow', 'z-', 'top-', 'bottom-', 'left-', 'right-', 'inset-',
  'font-', 'leading-', 'tracking-', 'uppercase', 'lowercase', 'capitalize', 'normal-case',
  'truncate', 'break-', 'whitespace-', 'underline', 'line-through', 'no-underline', 'italic',
  'shrink', 'grow', 'aspect-', 'group', 'peer', 'hover:', 'focus:', 'active:', 'disabled:',
  'sm:', 'md:', 'lg:', 'xl:', '2xl:', 'dark:', 'stroke-', 'fill-', 'outline-', 'ring-',
  'blur', 'backdrop-', 'pointer-events-', 'origin-', 'divide-'
];

console.log('--- Custom / Domain / Unconventional Classes Found ---');
for (const [cls, fileSet] of Array.from(classMap.entries()).sort()) {
  const isStd = standardTailwindPrefixes.some(p => cls === p || cls.startsWith(p));
  if (!isStd || cls.includes('card') || cls.includes('btn') || cls.includes('pill') || cls.includes('forest') || cls.includes('mint') || cls.includes('ink') || cls.includes('gradient')) {
    console.log(`${cls} (${fileSet.size} files): ${Array.from(fileSet).slice(0, 5).join(', ')}`);
  }
}
