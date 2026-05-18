import path from 'node:path';
import fs from 'node:fs/promises';
import type { Storyboard, TTSResult, PipelineContext } from '../types.js';
import { generateSpeech } from '../tts/openai-tts.js';
import { TTS_CONCURRENCY } from '../config.js';
import { log } from '../utils/logger.js';

export async function generateAllTTS(
  ctx: PipelineContext,
  storyboards: Storyboard[],
): Promise<TTSResult[]> {
  log('stage', 'Stage 6: 生成语音');

  const results: TTSResult[] = [];
  const tasks: Array<{ segmentId: string; text: string; outputPath: string }> = [];

  for (const sb of storyboards) {
    for (const seg of sb.segments) {
      const outputPath = path.join(ctx.cacheDir, 'tts', `${seg.id}.mp3`);
      tasks.push({ segmentId: seg.id, text: seg.narrationText, outputPath });
    }
  }

  log('info', `共 ${tasks.length} 个语音段落，并发: ${TTS_CONCURRENCY}`);

  // Process with concurrency limit
  let completed = 0;
  const executing = new Set<Promise<void>>();

  for (const task of tasks) {
    // Check if already exists
    const exists = await fs.access(task.outputPath).then(() => true).catch(() => false);
    if (exists) {
      const { parseBuffer } = await import('music-metadata');
      const buffer = await fs.readFile(task.outputPath);
      let duration: number;
      try {
        const meta = await parseBuffer(buffer, { mimeType: 'audio/mpeg' });
        duration = meta.format.duration ?? 30;
      } catch {
        duration = 30;
      }
      results.push({ segmentId: task.segmentId, audioFilePath: task.outputPath, durationSeconds: duration });
      completed++;
      continue;
    }

    const p = (async () => {
      const duration = await generateSpeech(task.text, task.outputPath);
      results.push({
        segmentId: task.segmentId,
        audioFilePath: task.outputPath,
        durationSeconds: duration,
      });
      completed++;
      if (completed % 5 === 0) {
        log('info', `  进度: ${completed}/${tasks.length}`);
      }
    })();

    executing.add(p);
    p.finally(() => executing.delete(p));

    if (executing.size >= TTS_CONCURRENCY) {
      await Promise.race(executing);
    }
  }

  await Promise.all(executing);
  log('success', `语音生成完成: ${results.length} 段`);

  return results;
}
