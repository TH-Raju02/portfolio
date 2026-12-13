// Resolution hook so plain `node` (with native TypeScript type-stripping) can run the scripts in
// this folder against the app's own modules: maps the `@/` alias to ./src and resolves
// extension-less relative imports to .ts files. No third-party loader is needed.
import { existsSync, statSync } from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const src = path.resolve(fileURLToPath(new URL('../src', import.meta.url)));

function findFile(base) {
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts')]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    let file = null;
    if (specifier.startsWith('@/')) file = findFile(path.join(src, specifier.slice(2)));
    else if (/^\.\.?\//.test(specifier) && context.parentURL?.startsWith('file:') && !/\.(m?[jt]sx?|c[jt]s|json|node)$/.test(specifier)) {
      file = findFile(path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier));
    }
    return file ? { url: pathToFileURL(file).href, shortCircuit: true } : nextResolve(specifier, context);
  },
});
