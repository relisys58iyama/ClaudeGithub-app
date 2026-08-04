// Scene Cast — auto mode runner.
// Same proven method as the approved clips: bytedance/seedance-2.0/reference-to-video,
// your REAL photo fed directly as @Image1 (image_urls positional) + STRICT IDENTITY LOCK,
// verbatim prompt, 1080p / 15s / 9:16 / audio. No face-swap, no LoRA. The real photo IS the anchor.
//
// Usage:
//   FAL_KEY=your_key node run-scene.mjs --photo "/path/to/face.png" --name my_scene --prompt-file ./prompt.txt
// or pass the prompt inline:
//   FAL_KEY=your_key node run-scene.mjs --photo "/path/to/face.png" --name my_scene --prompt "STRICT IDENTITY LOCK ... TIMELINE ..."
//
// This SPENDS your fal.ai credits. Do not run it until you've confirmed the photo and the prompt.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const FAL = process.env.FAL_KEY;
if (!FAL) { console.error('FAL_KEY not set. export FAL_KEY=... (get one at fal.ai).'); process.exit(1); }
const FALH = { Authorization: 'Key ' + FAL, 'Content-Type': 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function arg(flag) { const i = process.argv.indexOf(flag); return i > -1 ? process.argv[i + 1] : null; }
const PHOTO = arg('--photo');
const NAME = arg('--name') || 'scene';
const PROMPT_FILE = arg('--prompt-file');
const PROMPT_INLINE = arg('--prompt');
if (!PHOTO || !fs.existsSync(PHOTO)) { console.error('Pass --photo /path/to/your/face.png (must exist).'); process.exit(1); }
const PROMPT = PROMPT_INLINE || (PROMPT_FILE ? fs.readFileSync(PROMPT_FILE, 'utf8') : null);
if (!PROMPT) { console.error('Pass --prompt-file ./prompt.txt or --prompt "..."'); process.exit(1); }

const OUTDIR = path.join(os.homedir(), 'Desktop', 'scene-cast-out');
fs.mkdirSync(OUTDIR, { recursive: true });
const OUT = path.join(OUTDIR, NAME + '.mp4');
const MODEL = 'bytedance/seedance-2.0/reference-to-video';

async function falUpload(p) {
  const buf = fs.readFileSync(p);
  const ct = p.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
  const init = await fetch('https://rest.alpha.fal.ai/storage/upload/initiate', {
    method: 'POST', headers: { ...FALH }, body: JSON.stringify({ content_type: ct, file_name: path.basename(p) }),
  });
  if (!init.ok) throw new Error('fal init ' + init.status + ' ' + (await init.text()).slice(0, 160));
  const { upload_url, file_url } = await init.json();
  const put = await fetch(upload_url, { method: 'PUT', headers: { 'Content-Type': ct }, body: buf });
  if (!put.ok) throw new Error('fal put ' + put.status);
  return file_url;
}
async function safeJson(url, ms = 25000) {
  try { const r = await fetch(url, { headers: FALH, signal: AbortSignal.timeout(ms) }); if (!r.ok) return null; return await r.json(); }
  catch { return null; }
}
async function save(url, o) {
  for (let a = 0; a < 5; a++) { try { const r = await fetch(url, { signal: AbortSignal.timeout(120000) }); fs.writeFileSync(o, Buffer.from(await r.arrayBuffer())); return true; } catch { await sleep(3000); } }
  return false;
}

console.log('uploading your face (@Image1)...');
const imageUrl = await falUpload(PHOTO);
console.log('submitting on Seedance 2.0 reference-to-video (1080p/15s/9:16/audio)...');
const sub = await fetch('https://queue.fal.run/' + MODEL, {
  method: 'POST', headers: FALH,
  body: JSON.stringify({
    prompt: PROMPT, image_urls: [imageUrl],
    resolution: '1080p', duration: '15', aspect_ratio: '9:16',
    generate_audio: true, bitrate_mode: 'high',
  }),
});
if (!sub.ok) { console.error('submit ' + sub.status + ': ' + (await sub.text()).slice(0, 300)); process.exit(1); }
const { status_url, response_url } = await sub.json();
console.log(NAME + ' submitted, rendering...');
for (let i = 0; i < 360; i++) {
  await sleep(5000);
  const s = await safeJson(status_url);
  if (!s) { if (i % 6 === 0) console.log('  ...poll retry'); continue; }
  if (s.status === 'COMPLETED') {
    const res = await safeJson(response_url);
    if (res?.detail) { console.error('BLOCKED: ' + JSON.stringify(res.detail).slice(0, 300)); process.exit(1); }
    let v = res?.video?.url;
    if (!v && res) JSON.stringify(res, (k, x) => { if (!v && typeof x === 'string' && /\.mp4/.test(x)) v = x; return x; });
    if (!v) { console.error('completed but no mp4: ' + JSON.stringify(res).slice(0, 300)); process.exit(1); }
    console.log((await save(v, OUT)) ? 'DONE -> ' + OUT : 'download failed; url: ' + v);
    process.exit(0);
  }
  if (s.status === 'FAILED') { console.error('FAILED: ' + JSON.stringify(s).slice(0, 300)); process.exit(1); }
  if (i % 6 === 0) console.log('  ...' + (s.status || 'working') + ' (' + i * 5 + 's)');
}
console.error('timed out');
process.exit(1);
