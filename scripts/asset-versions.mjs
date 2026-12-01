import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const write = process.argv.includes('--write');
const revisions = new Map();
const changed = [];

// Match local stylesheet and module references in the static site's entry graph.
const references = {
  '.html': /(\b(?:href|src)=["'])([^"':?#]+\.(?:css|js))(?:\?v=[\da-f]+)?(?=["'])/g,
  '.css': /(@import\s+url\(["'])(\.\/[^"'?#]+\.css)(?:\?v=[\da-f]+)?(?=["'])/g,
  '.js': /(\bfrom\s+["'])(\.\/[^"'?#]+\.js)(?:\?v=[\da-f]+)?(?=["'])/g,
};

function revision(file) {
  if (revisions.has(file)) return revisions.get(file);
  const original = readFileSync(file, 'utf8');
  const updated = original.replace(references[extname(file)], (_, prefix, path) => {
    const hash = revision(resolve(dirname(file), path));
    return prefix + path + '?v=' + hash;
  });
  if (updated !== original) {
    changed.push(relative(root, file));
    if (write) writeFileSync(file, updated);
  }
  const hash = createHash('sha256').update(updated.replace(/\r\n/g, '\n')).digest('hex').slice(0, 12);
  revisions.set(file, hash);
  return hash;
}

revision(resolve(root, 'index.html'));
if (changed.length && !write) {
  console.error('Execute npm run assets:sync para atualizar as referências em ' + changed.join(', '));
  process.exitCode = 1;
} else {
  console.log(write ? 'Referências atualizadas: ' + changed.join(', ') : 'Versões do CSS e JavaScript verificadas.');
}
