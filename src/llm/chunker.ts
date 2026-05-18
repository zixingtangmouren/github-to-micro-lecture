import { MAX_FILE_SIZE_BYTES } from '../config.js';

export interface FileChunk {
  filePath: string;
  content: string;
  startLine: number;
  endLine: number;
}

const CHUNK_TARGET_TOKENS = 4000;
const AVG_CHARS_PER_TOKEN = 4;
const CHUNK_TARGET_CHARS = CHUNK_TARGET_TOKENS * AVG_CHARS_PER_TOKEN;

export function chunkFileContent(filePath: string, content: string): FileChunk[] {
  if (content.length <= CHUNK_TARGET_CHARS) {
    const lineCount = content.split('\n').length;
    return [{ filePath, content, startLine: 1, endLine: lineCount }];
  }

  const lines = content.split('\n');
  const chunks: FileChunk[] = [];
  let currentLines: string[] = [];
  let currentChars = 0;
  let startLine = 1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    currentLines.push(line);
    currentChars += line.length + 1;

    if (currentChars >= CHUNK_TARGET_CHARS) {
      chunks.push({
        filePath,
        content: currentLines.join('\n'),
        startLine,
        endLine: startLine + currentLines.length - 1,
      });
      startLine += currentLines.length;
      currentLines = [];
      currentChars = 0;
    }
  }

  if (currentLines.length > 0) {
    chunks.push({
      filePath,
      content: currentLines.join('\n'),
      startLine,
      endLine: startLine + currentLines.length - 1,
    });
  }

  return chunks;
}

export function shouldIncludeFile(filePath: string, size: number): boolean {
  if (size > MAX_FILE_SIZE_BYTES) return false;
  if (filePath.includes('node_modules/')) return false;
  if (filePath.includes('.min.')) return false;
  if (filePath.endsWith('.map')) return false;
  return true;
}
