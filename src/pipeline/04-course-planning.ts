import type { MacroAnalysis, DetailedAnalysis, CoursePlan, PipelineContext } from '../types.js';
import { analyzeWithClaude, parseJsonResponse } from '../llm/client.js';
import { SYSTEM_COURSE_PLANNING, buildCoursePlanningPrompt } from '../llm/prompts.js';
import { StageCache } from '../utils/cache.js';
import { log } from '../utils/logger.js';

export async function coursePlanning(
  ctx: PipelineContext,
  macro: MacroAnalysis,
  detailed: DetailedAnalysis,
): Promise<CoursePlan> {
  log('stage', 'Stage 4: 课程规划');

  const cache = new StageCache(ctx.cacheDir);
  const cacheKey = `${macro.projectName}:${detailed.modules.length}`;
  const cached = await cache.get<CoursePlan>('course-plan', cacheKey);
  if (cached) {
    log('success', '使用缓存结果');
    return cached;
  }

  const macroStr = JSON.stringify(macro, null, 2);
  const detailedStr = JSON.stringify(detailed, null, 2);
  const userPrompt = buildCoursePlanningPrompt(macroStr, detailedStr);

  log('info', '调用 Claude 规划课程...');
  const response = await analyzeWithClaude({
    systemPrompt: SYSTEM_COURSE_PLANNING,
    userMessage: userPrompt,
    maxTokens: 4096,
  });

  const result = parseJsonResponse<CoursePlan>(response);
  await cache.set('course-plan', cacheKey, result);
  log('success', `课程规划完成: ${result.totalLectures} 节课`);

  for (const lecture of result.lectures) {
    log('info', `  ${lecture.index}. ${lecture.title} (${lecture.targetDurationMinutes}min)`);
  }

  return result;
}
