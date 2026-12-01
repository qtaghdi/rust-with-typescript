import { execFileSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const docs = new URL('../src/content/docs/', import.meta.url);
const output = new URL('../public/runnable-results.generated.js', import.meta.url);

async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async entry => {
    const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    return entry.isDirectory() ? collect(url) : /\.mdx?$/.test(entry.name) ? [url] : [];
  }));
  return files.flat();
}

export function extractExamples(markdown) {
  const examples = [];
  let fence;
  for (const line of markdown.replace(/\r\n/g, '\n').split('\n')) {
    if (!fence) {
      const opening = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
      if (!opening) continue;
      const [language, ...meta] = opening[2].trim().split(/\s+/);
      fence = { marker: opening[1], runnable: language === 'rust' && meta.includes('runnable'), lines: [] };
    } else if (new RegExp('^ {0,3}' + fence.marker[0] + '{' + fence.marker.length + ',}\\s*$').test(line)) {
      if (fence.runnable) examples.push(fence.lines.join('\n').trimEnd());
      fence = undefined;
    } else if (fence.runnable) {
      fence.lines.push(line);
    }
  }
  return examples;
}

const directory = await mkdtemp(join(tmpdir(), 'rust-docs-'));
const results = new Map();
try {
  for (const file of await collect(docs)) {
    for (const code of extractExamples(await readFile(file, 'utf8'))) {
      if (results.has(code)) continue;
      const source = join(directory, 'example.rs');
      const binary = join(directory, process.platform === 'win32' ? 'example.exe' : 'example');
      await writeFile(source, code);
      const options = { cwd: directory, encoding: 'utf8', timeout: 10000, maxBuffer: 64 * 1024 };
      try {
        execFileSync('rustc', ['--edition=2021', source, '-o', binary], options);
        const stdout = execFileSync(binary, [], { ...options, stdio: ['ignore', 'pipe', 'inherit'] });
        results.set(code, stdout.trimEnd());
      } catch (error) {
        throw new Error('Example verification failed: ' + file.pathname, { cause: error });
      }
    }
  }
  if (!results.size) throw new Error('No runnable examples found');
  await writeFile(output, 'export default ' + JSON.stringify([...results]) + ';\n');
  console.log('Verified ' + results.size + ' unique Rust examples.');
} finally {
  await rm(directory, { recursive: true, force: true });
}
