import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PICTURE_STORIES } from '../src/stories.js';
import { HOTSPOT_AUDIO_KEYS } from '../src/hotspot-audio.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, '.tmp-audio');
fs.mkdirSync(outDir, { recursive: true });

const items = [];
for (const story of PICTURE_STORIES) {
  story.frames.forEach((frame, idx) => {
    items.push({
      key: `${story.id}-f${idx}`,
      text: frame.caption,
    });
  });
}
items.push({
  key: 'order-win',
  text: 'Hoan hô! Bé đã xếp đúng thứ tự cả bốn bức tranh rồi!',
});
for (const [text, key] of Object.entries(HOTSPOT_AUDIO_KEYS)) {
  items.push({ key, text });
}

const outPath = path.join(outDir, 'tts-texts.json');
fs.writeFileSync(outPath, JSON.stringify(items, null, 2), 'utf-8');
console.log(`Exported ${items.length} picture-story TTS texts -> ${outPath}`);
