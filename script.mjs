// ন্যারেশন টেক্সট থেকে ভয়েস (MP3), বাউন্ডারি ও সাবটাইটেল (SRT) তৈরি করে
import EdgeTTS from '@andresaya/edge-tts'; '@andresaya/edge-tts';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const INPUT = process.env.INPUT || 'narration.txt';
const VOICE = process.env.VOICE || 'en-US-AndrewNeural'; // বাংলার জন্য: bn-BD-PradeepNeural
const OUT = 'out';

async function main() {
  const text = (await readFile(INPUT, 'utf8')).trim();
  if (!text) throw new Error(`${INPUT} ফাইলটি খালি`);
  await mkdir(OUT, { recursive: true });

  const tts = new EdgeTTS();
  await tts.synthesize(text, VOICE);

  if (typeof tts.toSRT !== 'function' || typeof tts.getSentenceBoundaries !== 'function') {
    throw new Error('edge-tts-এর এই ভার্সনে SRT সাপোর্ট নেই, নতুন ভার্সন ইনস্টল করুন');
  }

  const audio = await tts.toFile(`${OUT}/narration`);
  const sentences = tts.getSentenceBoundaries();
  await writeFile(`${OUT}/narration.boundaries.json`, JSON.stringify({
    duration: tts.getDuration(),
    wordBoundaries: tts.getWordBoundaries(),
    sentenceBoundaries: sentences,
  }, null, 2));

  const srt = tts.toSRT();
  const cues = (srt.match(/-->/g) || []).length;
  if (!cues || cues !== sentences.length) {
    throw new Error(`SRT যাচাই ব্যর্থ: ${cues} cue, ${sentences.length} বাক্য`);
  }
  await writeFile(`${OUT}/narration.srt`, srt);

  console.log(`তৈরি হয়েছে: ${audio}, ${cues}টি সাবটাইটেল`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});