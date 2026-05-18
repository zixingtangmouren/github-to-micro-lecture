import path from 'node:path';
import fs from 'node:fs/promises';
import type {
  CloneResult, MacroAnalysis, DetailedAnalysis, ModuleAnalysis, PipelineContext,
} from '../types.js';
import { analyzeWithClaude, parseJsonResponse } from '../llm/client.js';
import { SYSTEM_DETAILED_ANALYSIS, buildDetailedUserPrompt } from '../llm/prompts.js';
import { chunkFileContent, shouldIncludeFile } from '../llm/chunker.js';
import { StageCache } from '../utils/cache.js';
import { LLM_CONCURRENCY, MAX_FILE_SIZE_BYTES } from '../config.js';
import { log } from '../utils/logger.js';

export async function detailedAnalysis(
  ctx: PipelineContext,
  cloneResult: CloneResult,
  macro: MacroAnalysis,
): Promise<DetailedAnalysis> {
  log('stage', 'Stage 3: 细化分析');

  const cache = new StageCache(ctx.cacheDir);
  const projectContext = `项目: ${macro.projectName}\n架构: ${macro.architecture.pattern}\n数据流: ${macro.dataFlow}`;

  const modules: ModuleAnalysis[] = [];
  const queue = [...macro.coreModules];
  let active = 0;

  const results = await Promise.all(
    queue.map(async (mod, index) => {
      const cacheKey = `${mod.name}:${mod.path}`;
      const cached = await cache.get<ModuleAnalysis>('detailed-analysis', cacheKey);
      if (cached) {
        log('info', `[${index + 1}/${queue.length}] ${mod.name} (缓存)`);
        return cached;
      }

      log('info', `[${index + 1}/${queue.length}] 分析模块: ${mod.name}`);
      const fileContents = await readModuleFiles(cloneResult.repoPath, mod.path, mod.keyFiles);

      const response = await analyzeWithClaude({
        systemPrompt: SYSTEM_DETAILED_ANALYSIS,
        userMessage: buildDetailedUserPrompt(mod.name, mod.path, fileContents, projectContext),
      });

      const result = parseJsonResponse<ModuleAnalysis>(response);
      await cache.set('detailed-analysis', cacheKey, result);
      return result;
    }),
  );

  log('success', `分析完成: ${results.length} 个模块`);
  return { modules: results };
}

async function readModuleFiles(repoPath: string, modulePath: string, keyFiles: string[]): Promise<string> {
  const contents: string[] = [];

  for (const file of keyFiles) {
    const fullPath = path.join(repoPath, file);
    try {
      const stat = await fs.stat(fullPath);
      if (!shouldIncludeFile(file, stat.size)) continue;

      const content = await fs.readFile(fullPath, 'utf-8');
      const chunks = chunkFileContent(file, content);
      for (const chunk of chunks) {
        contents.push(`--- ${chunk.filePath} (L${chunk.startLine}-${chunk.endLine}) ---\n${chunk.content}`);
      }
    } catch {
      // file not accessible
    }
  }

  return contents.join('\n\n');
}
