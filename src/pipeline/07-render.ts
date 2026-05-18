import path from 'node:path';
import fs from 'node:fs/promises';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import type { Storyboard, TTSResult, RenderInput, ResolvedSegment, CodeDemoContent, PipelineContext } from '../types.js';
import { tokenizeCode } from '../remotion/utils/shiki-tokens.js';
import { FPS, VIDEO_WIDTH, VIDEO_HEIGHT, VIDEO_CODEC } from '../config.js';
import { log } from '../utils/logger.js';

export async function renderVideos(
  ctx: PipelineContext,
  storyboards: Storyboard[],
  ttsResults: TTSResult[],
): Promise<string[]> {
  log('stage', 'Stage 7: 渲染视频');

  await fs.mkdir(ctx.videosDir, { recursive: true });

  // Build a lookup for TTS results
  const ttsMap = new Map(ttsResults.map((r) => [r.segmentId, r]));

  // Prepare render inputs
  const renderInputs: RenderInput[] = [];
  for (const sb of storyboards) {
    const segments: ResolvedSegment[] = [];

    for (const seg of sb.segments) {
      const tts = ttsMap.get(seg.id);
      if (!tts) {
        log('warn', `跳过无 TTS 的段落: ${seg.id}`);
        continue;
      }

      let shikiTokens = undefined;
      if (seg.renderType === 'code-demo') {
        const content = seg.renderContent as CodeDemoContent;
        log('info', `  Token化: ${seg.id} (${content.language})`);
        shikiTokens = await tokenizeCode(content.code, content.language);
      }

      segments.push({
        ...seg,
        durationSeconds: tts.durationSeconds,
        audioFilePath: tts.audioFilePath,
        shikiTokens,
      });
    }

    renderInputs.push({
      lectureIndex: sb.lectureIndex,
      lectureTitle: sb.lectureTitle,
      segments,
    });
  }

  // Bundle Remotion project once
  log('info', '构建 Remotion bundle...');
  const bundleLocation = await bundle({
    entryPoint: path.resolve(import.meta.dirname, '../remotion/index.ts'),
    webpackOverride: (config) => config,
  });
  log('success', 'Bundle 构建完成');

  // Render each lecture
  const outputPaths: string[] = [];
  for (const input of renderInputs) {
    const slug = input.lectureTitle
      .replace(/[^\w一-鿿]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 50);
    const filename = `${String(input.lectureIndex).padStart(2, '0')}-${slug}.mp4`;
    const outputPath = path.join(ctx.videosDir, filename);

    log('info', `渲染: ${filename}`);

    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: 'Lecture',
      inputProps: input as unknown as Record<string, unknown>,
    });

    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      codec: VIDEO_CODEC,
      outputLocation: outputPath,
      inputProps: input as unknown as Record<string, unknown>,
    });

    outputPaths.push(outputPath);
    log('success', `  完成: ${filename}`);
  }

  log('success', `全部视频渲染完成: ${outputPaths.length} 个文件`);
  return outputPaths;
}
