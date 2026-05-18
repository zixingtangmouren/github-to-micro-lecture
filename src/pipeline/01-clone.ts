import simpleGit from 'simple-git';
import path from 'node:path';
import fs from 'node:fs/promises';
import type { CloneResult, PipelineContext } from '../types.js';
import { buildFileTree } from '../utils/file-tree.js';
import { log } from '../utils/logger.js';

export async function cloneRepo(ctx: PipelineContext): Promise<CloneResult> {
  log('stage', 'Stage 1: 克隆仓库');

  const repoName = extractRepoName(ctx.repoUrl);
  const repoPath = ctx.repoDir;

  const exists = await fs.access(repoPath).then(() => true).catch(() => false);
  if (exists) {
    log('info', `仓库已存在: ${repoPath}，跳过克隆`);
  } else {
    log('info', `克隆 ${ctx.repoUrl} → ${repoPath}`);
    const git = simpleGit();
    await git.clone(ctx.repoUrl, repoPath, ['--depth', '1']);
    log('success', '克隆完成');
  }

  const { tree, count } = await buildFileTree(repoPath);
  log('info', `文件树: ${count} 个文件`);

  const git = simpleGit(repoPath);
  const branch = (await git.branch()).current;

  return {
    repoPath,
    repoName,
    defaultBranch: branch,
    fileTree: tree,
    fileCount: count,
  };
}

function extractRepoName(url: string): string {
  const cleaned = url.replace(/\.git$/, '').replace(/\/$/, '');
  const parts = cleaned.split('/');
  return parts[parts.length - 1] || 'unknown';
}
