import fs from 'node:fs/promises';
import path from 'node:path';
import { EXCLUDED_DIRS, EXCLUDED_EXTENSIONS, MAX_FILES_FOR_ANALYSIS } from '../config.js';

export async function buildFileTree(rootDir: string): Promise<{ tree: string; count: number }> {
  const lines: string[] = [];
  let count = 0;

  async function walk(dir: string, prefix: string) {
    if (count >= MAX_FILES_FOR_ANALYSIS) return;

    const entries = await fs.readdir(dir, { withFileTypes: true });
    const sorted = entries.sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });

    for (let i = 0; i < sorted.length; i++) {
      if (count >= MAX_FILES_FOR_ANALYSIS) break;

      const entry = sorted[i];
      const isLast = i === sorted.length - 1;
      const connector = isLast ? '└── ' : '├── ';
      const childPrefix = isLast ? '    ' : '│   ';

      if (entry.isDirectory()) {
        if (EXCLUDED_DIRS.has(entry.name)) continue;
        lines.push(`${prefix}${connector}${entry.name}/`);
        await walk(path.join(dir, entry.name), prefix + childPrefix);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (EXCLUDED_EXTENSIONS.has(ext)) continue;
        lines.push(`${prefix}${connector}${entry.name}`);
        count++;
      }
    }
  }

  await walk(rootDir, '');
  return { tree: lines.join('\n'), count };
}

export async function readFileContent(filePath: string, maxBytes: number): Promise<string | null> {
  try {
    const stat = await fs.stat(filePath);
    if (stat.size > maxBytes) return null;
    return await fs.readFile(filePath, 'utf-8');
  } catch {
    return null;
  }
}

export async function findKeyFiles(rootDir: string): Promise<string[]> {
  const candidates = [
    'package.json', 'README.md', 'readme.md', 'README.rst',
    'Cargo.toml', 'go.mod', 'pyproject.toml', 'setup.py',
    'pom.xml', 'build.gradle', 'Makefile', 'Dockerfile',
    'docker-compose.yml', 'docker-compose.yaml',
    'tsconfig.json', '.env.example',
  ];

  const found: string[] = [];
  for (const name of candidates) {
    try {
      await fs.access(path.join(rootDir, name));
      found.push(name);
    } catch {
      // not present
    }
  }

  // Also look for common entry points
  const srcCandidates = [
    'src/index.ts', 'src/index.js', 'src/main.ts', 'src/main.js',
    'src/app.ts', 'src/app.js', 'index.ts', 'index.js',
    'main.ts', 'main.js', 'app.ts', 'app.js',
    'src/lib.rs', 'main.go', 'cmd/main.go',
  ];

  for (const name of srcCandidates) {
    try {
      await fs.access(path.join(rootDir, name));
      found.push(name);
    } catch {
      // not present
    }
  }

  return found;
}
