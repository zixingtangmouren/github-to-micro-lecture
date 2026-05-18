import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

export class StageCache {
  constructor(private cacheDir: string) {}

  private hashKey(input: string): string {
    return createHash('sha256').update(input).digest('hex').slice(0, 16);
  }

  private filePath(stageName: string, inputKey: string): string {
    return path.join(this.cacheDir, `${stageName}-${this.hashKey(inputKey)}.json`);
  }

  async get<T>(stageName: string, inputKey: string): Promise<T | null> {
    try {
      const data = await fs.readFile(this.filePath(stageName, inputKey), 'utf-8');
      return JSON.parse(data) as T;
    } catch {
      return null;
    }
  }

  async set<T>(stageName: string, inputKey: string, data: T): Promise<void> {
    await fs.mkdir(this.cacheDir, { recursive: true });
    await fs.writeFile(this.filePath(stageName, inputKey), JSON.stringify(data, null, 2));
  }
}
