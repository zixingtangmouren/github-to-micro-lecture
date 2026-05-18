import OpenAI from 'openai';
import fs from 'node:fs/promises';
import path from 'node:path';
import { parseBuffer } from 'music-metadata';

const openai = new OpenAI();

export async function generateSpeech(
  text: string,
  outputPath: string,
): Promise<number> {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  const response = await openai.audio.speech.create({
    model: 'tts-1',
    voice: 'nova',
    input: text,
    response_format: 'mp3',
  });

  const buffer = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(outputPath, buffer);

  try {
    const metadata = await parseBuffer(buffer, { mimeType: 'audio/mpeg' });
    if (metadata.format.duration) {
      return metadata.format.duration;
    }
  } catch {
    // fallback to estimation
  }

  return estimateDuration(text);
}

function estimateDuration(text: string): number {
  // Chinese: ~4 characters per second for TTS
  const chineseChars = text.replace(/[^一-鿿]/g, '').length;
  const otherWords = text.replace(/[一-鿿]/g, ' ').split(/\s+/).filter(Boolean).length;
  return (chineseChars / 4) + (otherWords / 2.5);
}
