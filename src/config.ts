import path from 'node:path';

export const FPS = 30;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const VIDEO_CODEC = 'h264' as const;

export const EXCLUDED_DIRS = new Set([
  'node_modules', '.git', 'vendor', 'dist', 'build',
  '.next', '.nuxt', '__pycache__', '.venv', 'venv',
  'target', 'bin', 'obj', '.idea', '.vscode',
]);

export const EXCLUDED_EXTENSIONS = new Set([
  '.lock', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico',
  '.woff', '.woff2', '.ttf', '.eot', '.mp3', '.mp4',
  '.zip', '.tar', '.gz', '.pdf', '.bin', '.exe',
]);

export const MAX_FILE_SIZE_BYTES = 100_000;
export const MAX_FILES_FOR_ANALYSIS = 200;
export const LLM_CONCURRENCY = 3;
export const TTS_CONCURRENCY = 5;

export function getOutputPaths(outputBase: string, repoName: string) {
  const root = path.join(outputBase, repoName);
  return {
    root,
    repo: path.join(root, 'repo'),
    cache: path.join(root, 'cache'),
    tts: path.join(root, 'cache', 'tts'),
    videos: path.join(root, 'videos'),
  };
}
