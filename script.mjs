import { EdgeTTS } from '@andresaya/edge-tts';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const INPUT = process.env.INPUT || 'narration.txt';
const VOICE = process.env.VOICE || 'bn-BD-PradeepNeural';
const OUT = 'out';

async function main() {
  const text = (await readFile(INPUT, 'utf8')).trim();
  if (!text) throw new Error(`${INPUT} ফাইলটি খালি`);
  await mkdir(OUT, { recursive: true });

  const tts = new EdgeTTS();
  await tts.synthesize(text, VOICE);
  const audio = await tts.toFile(`${OUT}/narration`);

  await writeFile(`${OUT}/narration.boundaries.json`, JSON.stringify({
    duration: tts.getDuration(),
    wordBoundaries: tts.getWordBoundaries(),
    sentenceBoundaries: tts.getSentenceBoundaries(),
  }, null, 2));

  await writeFile(`${OUT}/narration.srt`, tts.toSRT());
  console.log(`তৈরি হয়েছে: ${audio}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});