import fs from 'node:fs/promises';
import type { PipelineContext } from '../types.js';
import { getOutputPaths } from '../config.js';
import { log } from '../utils/logger.js';
import { cloneRepo } from './01-clone.js';
import { macroAnalysis } from './02-macro-analysis.js';
import { detailedAnalysis } from './03-detailed-analysis.js';
import { coursePlanning } from './04-course-planning.js';
import { generateStoryboards } from './05-storyboard.js';
import { generateAllTTS } from './06-tts.js';
import { renderVideos } from './07-render.js';

export interface PipelineOptions {
  repoUrl: string;
  outputDir: string;
  startFrom: number;
  dryRun: boolean;
}

export async function runPipeline(options: PipelineOptions): Promise<void> {
  const repoName = extractRepoName(options.repoUrl);
  const paths = getOutputPaths(options.outputDir, repoName);

  await fs.mkdir(paths.cache, { recursive: true });
  await fs.mkdir(paths.videos, { recursive: true });

  const ctx: PipelineContext = {
    repoUrl: options.repoUrl,
    outputDir: paths.root,
    cacheDir: paths.cache,
    repoDir: paths.repo,
    videosDir: paths.videos,
  };

  log('stage', `开始处理: ${options.repoUrl}`);
  log('info', `输出目录: ${paths.root}`);

  const startTime = Date.now();

  // Stage 1: Clone
  const cloneResult = await cloneRepo(ctx);

  if (options.startFrom <= 2) {
    // Stage 2: Macro Analysis
    var macro = await macroAnalysis(ctx, cloneResult);
  } else {
    // Load from cache - not implemented for resume, re-run from start
    throw new Error('从中间阶段恢复需要之前阶段的缓存数据');
  }

  // Stage 3: Detailed Analysis
  const detailed = await detailedAnalysis(ctx, cloneResult, macro);

  // Stage 4: Course Planning
  const coursePlan = await coursePlanning(ctx, macro, detailed);

  // Stage 5: Storyboards
  const storyboards = await generateStoryboards(ctx, cloneResult, coursePlan, detailed);

  if (options.dryRun) {
    log('success', 'Dry run 完成 — 跳过 TTS 和视频渲染');
    log('info', `中间结果已保存到: ${paths.cache}`);
    return;
  }

  // Stage 6: TTS
  const ttsResults = await generateAllTTS(ctx, storyboards);

  // Stage 7: Render Videos
  const videoPaths = await renderVideos(ctx, storyboards, ttsResults);

  const elapsed = ((Date.now() - startTime) / 1000 / 60).toFixed(1);
  log('stage', '全部完成！');
  log('success', `耗时: ${elapsed} 分钟`);
  log('info', `视频文件:`);
  for (const p of videoPaths) {
    log('info', `  ${p}`);
  }
}

function extractRepoName(url: string): string {
  const cleaned = url.replace(/\.git$/, '').replace(/\/$/, '');
  const parts = cleaned.split('/');
  return parts[parts.length - 1] || 'unknown';
}
