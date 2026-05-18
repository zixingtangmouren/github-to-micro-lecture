import path from 'node:path';
import type {
  CloneResult, CoursePlan, DetailedAnalysis, Storyboard, PipelineContext,
} from '../types.js';
import { analyzeWithClaude, parseJsonResponse } from '../llm/client.js';
import { SYSTEM_STORYBOARD, buildStoryboardPrompt } from '../llm/prompts.js';
import { StageCache } from '../utils/cache.js';
import { log } from '../utils/logger.js';

export async function generateStoryboards(
  ctx: PipelineContext,
  cloneResult: CloneResult,
  coursePlan: CoursePlan,
  detailed: DetailedAnalysis,
): Promise<Storyboard[]> {
  log('stage', 'Stage 5: 生成分镜脚本');

  const cache = new StageCache(ctx.cacheDir);
  const storyboards: Storyboard[] = [];

  for (const lecture of coursePlan.lectures) {
    const cacheKey = `storyboard:${lecture.index}:${lecture.title}`;
    const cached = await cache.get<Storyboard>('storyboard', cacheKey);
    if (cached) {
      log('info', `[${lecture.index}/${coursePlan.totalLectures}] ${lecture.title} (缓存)`);
      storyboards.push(cached);
      continue;
    }

    log('info', `[${lecture.index}/${coursePlan.totalLectures}] 生成分镜: ${lecture.title}`);

    const relatedModules = detailed.modules.filter(
      (m) => lecture.relatedModules.includes(m.moduleName),
    );
    const moduleAnalysisStr = JSON.stringify(relatedModules, null, 2);

    const codeSnippets = relatedModules
      .flatMap((m) => m.codeHighlights)
      .map((h) => `--- ${h.filePath} ---\n${h.code}`)
      .join('\n\n');

    const lectureStr = JSON.stringify(lecture, null, 2);

    const response = await analyzeWithClaude({
      systemPrompt: SYSTEM_STORYBOARD,
      userMessage: buildStoryboardPrompt(lectureStr, moduleAnalysisStr, codeSnippets),
      maxTokens: 8192,
    });

    const result = parseJsonResponse<Storyboard>(response);
    await cache.set('storyboard', cacheKey, result);
    storyboards.push(result);

    log('success', `  ${result.segments.length} 个分镜段落`);
  }

  const totalSegments = storyboards.reduce((s, sb) => s + sb.segments.length, 0);
  log('success', `分镜生成完成: ${storyboards.length} 节课, ${totalSegments} 个段落`);

  return storyboards;
}
