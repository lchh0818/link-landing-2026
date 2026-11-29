import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const cli = join(dirname(require.resolve('@remotion/cli/package.json')), 'remotion-cli.js');
const project = fileURLToPath(new URL('../', import.meta.url));
const output = join(project, 'public', 'videos');
const entry = 'remotion/index.ts';

function run(command, args, extra = {}) {
  const result = spawnSync(command, args, {cwd:project, stdio:'inherit', ...extra});
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Render command exited with status ' + result.status);
}

const windows = process.platform === 'win32';
const nativePlatform = windows ? 'win32-x64-msvc' : process.platform === 'darwin'
  ? 'darwin-' + process.arch : 'linux-' + process.arch + '-gnu';
const ffmpeg = join(dirname(require.resolve('@remotion/compositor-' + nativePlatform)), windows ? 'ffmpeg.exe' : 'ffmpeg');

const mobile = process.argv.includes('--mobile');
const composition = mobile ? 'LinkIntroMobile' : 'LinkIntro';
const mp4 = join(output, mobile ? 'link-intro-remotion-mobile.mp4' : 'link-intro-remotion.mp4');
run(process.execPath, [cli,'render',entry,composition,mp4,'--codec=h264','--muted','--gl=swangle',
  '--concurrency=3','--crf='+(mobile?22:19)]);

if (!mobile) {
  run(ffmpeg,['-y','-hide_banner','-loglevel','error','-i',mp4,'-an','-c:v','libvpx-vp9','-b:v','0','-crf','28','-row-mt','1','-cpu-used','4',
    join(output,'link-intro-remotion.webm')]);
  function frameAt(seconds) {
    const still = spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-ss',String(seconds),'-i',mp4,'-frames:v','1','-f','image2pipe','-vcodec','png','pipe:1'],
      {maxBuffer:16*1024*1024});
    if (still.status !== 0) throw new Error(still.stderr?.toString() || 'Frame extraction failed');
    return still.stdout;
  }
  await sharp(frameAt(.8)).webp({quality:86}).toFile(join(output,'link-intro-remotion-poster.webp'));
  const scenes = ['Digital Opening','Connection','Kinetic Typography','Innovation','Brand Identity','Brand Reveal'];
  const panels = [];
  for (const [i, scene] of scenes.entries()) {
    const time = [.8, 2.8, 4.8, 6.5, 8.8, 10.8][i];
    const left = i % 3 * 480;
    const top = Math.floor(i / 3) * 300;
    const image = await sharp(frameAt(time)).resize(480,270).png().toBuffer();
    const caption = Buffer.from(`<svg width="480" height="30"><text x="12" y="20" fill="white" font-family="Arial" font-size="14">${time.toFixed(1)}s  ·  ${scene}</text></svg>`);
    panels.push({input:image, left, top}, {input:caption, left, top:top+270});
  }
  await sharp({create:{width:1440,height:600,channels:3,background:'#181a1c'}}).composite(panels)
    .png().toFile(join(project,'remotion','link-intro-contact-sheet.png'));
}
