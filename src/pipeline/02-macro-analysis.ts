import path from 'node:path';
import type { CloneResult, MacroAnalysis, PipelineContext } from '../types.js';
import { analyzeWithClaude, parseJsonResponse } from '../llm/client.js';
import { SYSTEM_MACRO_ANALYSIS, buildMacroUserPrompt } from '../llm/prompts.js';
import { findKeyFiles, readFileContent } from '../utils/file-tree.js';
import { MAX_FILE_SIZE_BYTES } from '../config.js';
import { StageCache } from '../utils/cache.js';
import { log } from '../utils/logger.js';

export async function macroAnalysis(
  ctx: PipelineContext,
  cloneResult: CloneResult,
): Promise<MacroAnalysis> {
  log('stage', 'Stage 2: 宏观分析');

  const cache = new StageCache(ctx.cacheDir);
  const cacheKey = `${ctx.repoUrl}:${cloneResult.fileCount}`;
  const cached = await cache.get<MacroAnalysis>('macro-analysis', cacheKey);
  if (cached) {
    log('success', '使用缓存结果');
    return cached;
  }

  const keyFiles = await findKeyFiles(cloneResult.repoPath);
  log('info', `关键文件: ${keyFiles.join(', ')}`);

  const fileContents: string[] = [];
  for (const file of keyFiles) {
    const content = await readFileContent(
      path.join(cloneResult.repoPath, file),
      MAX_FILE_SIZE_BYTES,
    );
    if (content) {
      fileContents.push(`--- ${file} ---\n${content}`);
    }
  }

  const userPrompt = buildMacroUserPrompt(cloneResult.fileTree, fileContents.join('\n\n'));

  log('info', '调用 Claude 分析项目结构...');
  const response = await analyzeWithClaude({
    systemPrompt: SYSTEM_MACRO_ANALYSIS,
    userMessage: userPrompt,
  });

  const result = parseJsonResponse<MacroAnalysis>(response);
  await cache.set('macro-analysis', cacheKey, result);
  log('success', `分析完成: ${result.coreModules.length} 个核心模块`);

  return result;
}
