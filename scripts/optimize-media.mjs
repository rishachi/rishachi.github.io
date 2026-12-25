#!/usr/bin/env node
/**
 * Media optimization script for rishachi.github.io (GitHub Pages static portfolio).
 *
 * Modes:
 *   1. Batch compress images to WebP (full <= 1600px + thumb <= 800px):
 *        node scripts/optimize-media.mjs --images <inDir> <outDir>
 *
 *   2. Compress a single video to web-ready 24fps MP4 (H.264) + WebM (VP9) + poster WebP:
 *        node scripts/optimize-media.mjs --video <inFile> <outBasePath> [--max-height 720] [--crf 24] [--webm-crf 34] [--poster-sec 0.5]
 *
 *   3. Ingest and optimize curated personal art & cuts from D:\Creative_Work:
 *        node scripts/optimize-media.mjs --ingest-portfolio
 *
 * Requirements:
 *   - sharp (included in devDependencies)
 *   - ffmpeg on PATH or ffmpeg-static (included in devDependencies)
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CREATIVE_WORK = 'D:\\Creative_Work\\Drawing';

let cachedFfmpeg = null;

async function resolveFfmpeg() {
  if (cachedFfmpeg) return cachedFfmpeg;
  // Prefer system ffmpeg if available
  const probe = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore', shell: false });
  if (probe.status === 0) {
    cachedFfmpeg = 'ffmpeg';
    return cachedFfmpeg;
  }
  // Fallback to ffmpeg-static
  const mod = await import('ffmpeg-static');
  const bin = mod.default || mod;
  if (!bin || typeof bin !== 'string') {
    throw new Error('Could not find ffmpeg. Install ffmpeg on PATH or run `npm install -D ffmpeg-static`.');
  }
  cachedFfmpeg = bin;
  return cachedFfmpeg;
}

function getMediaInfo(ffmpegBin, inputPath) {
  // ffmpeg prints stream info to stderr and exits non-zero when no output file is given
  const res = spawnSync(ffmpegBin, ['-hide_banner', '-i', inputPath], {
    encoding: 'utf8',
    shell: false,
  });
  const text = `${res.stdout || ''}\n${res.stderr || ''}`;
  const hasAudio = /Audio:\s*/i.test(text);
  const durMatch = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(text);
  let duration = 0;
  if (durMatch) {
    duration = Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3]);
  }
  const dimMatch = /Video:.*?(\d{2,5})x(\d{2,5})/i.exec(text);
  const width = dimMatch ? Number(dimMatch[1]) : 0;
  const height = dimMatch ? Number(dimMatch[2]) : 0;
  return { hasAudio, duration, width, height };
}

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function fileExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function convertImageToWebp(inputPath, outPath, { maxWidth = 1600, quality = 82, makeThumb = true, keepAlpha = false } = {}) {
  await ensureDir(path.dirname(outPath));
  sharp.cache(false);
  const meta = await sharp(inputPath).metadata();
  const buildPipeline = (w) => {
    let pipe = sharp(inputPath).rotate();
    if (!keepAlpha && meta.hasAlpha) {
      pipe = pipe.flatten({ background: '#ffffff' });
    }
    return pipe.resize({ width: w, withoutEnlargement: true });
  };
  const fullBuf = await buildPipeline(maxWidth)
    .webp({ quality, effort: 5 })
    .toBuffer();
  const tmpFull = `${outPath}.tmp`;
  await fs.writeFile(tmpFull, fullBuf);
  await fs.rename(tmpFull, outPath);
  const outMeta = await sharp(fullBuf).metadata();

  let thumbInfo = null;
  if (makeThumb) {
    const ext = path.extname(outPath);
    const thumbPath = outPath.slice(0, -ext.length) + '-thumb.webp';
    const thumbBuf = await buildPipeline(800)
      .webp({ quality: 78, effort: 5 })
      .toBuffer();
    const tmpThumb = `${thumbPath}.tmp`;
    await fs.writeFile(tmpThumb, thumbBuf);
    await fs.rename(tmpThumb, thumbPath);
    thumbInfo = { path: thumbPath, bytes: thumbBuf.length };
  }

  console.log(
    `[IMG] ${path.relative(ROOT, outPath)} (${outMeta.width}x${outMeta.height}, ${formatKB(fullBuf.length)})` +
      (thumbInfo ? ` + thumb (${formatKB(thumbInfo.bytes)})` : '') +
      `  [src ${meta.width}x${meta.height}]`
  );
  return { width: outMeta.width, height: outMeta.height, bytes: fullBuf.length };
}

async function extractFrameWebp(inputVideo, outWebp, { timeSec = 0.2, maxWidth = 1280, quality = 84, makeThumb = false } = {}) {
  const ffmpegBin = await resolveFfmpeg();
  await ensureDir(path.dirname(outWebp));
  const tmpPng = outWebp.replace(/\.webp$/i, '.__tmp.png');
  const args = [
    '-y',
    '-ss', String(Math.max(0, timeSec)),
    '-i', inputVideo,
    '-frames:v', '1',
    '-q:v', '2',
    tmpPng,
  ];
  execFileSync(ffmpegBin, args, { stdio: 'ignore' });
  const info = await convertImageToWebp(tmpPng, outWebp, { maxWidth, quality, makeThumb });
  await fs.rm(tmpPng, { force: true });
  return info;
}

async function encodeVideo(inputVideo, outBasePath, {
  maxHeight = 720,
  crf = 24,
  webmCrf = 34,
  makeWebm = true,
  posterOut = null,
  posterSec = null,
  stripAudio = false,
  cropFilter = null,
} = {}) {
  const ffmpegBin = await resolveFfmpeg();
  await ensureDir(path.dirname(outBasePath));
  const info = getMediaInfo(ffmpegBin, inputVideo);
  const scaleFilter = cropFilter
    ? `${cropFilter},scale=-2:'min(${maxHeight},ih)'`
    : `scale=-2:'min(${maxHeight},ih)'`;
  const includeAudio = info.hasAudio && !stripAudio;

  // 1) MP4 (H.264, 24fps, faststart)
  const mp4Path = `${outBasePath}.mp4`;
  const mp4Args = [
    '-y',
    '-i', inputVideo,
    '-vf', scaleFilter,
    '-r', '24',
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', String(crf),
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
  ];
  if (includeAudio) {
    mp4Args.push('-c:a', 'aac', '-b:a', '128k');
  } else {
    mp4Args.push('-an');
  }
  mp4Args.push(mp4Path);
  execFileSync(ffmpegBin, mp4Args, { stdio: 'ignore' });
  const mp4Stat = await fs.stat(mp4Path);
  console.log(`[MP4] ${path.relative(ROOT, mp4Path)} (${formatMB(mp4Stat.size)}, dur=${info.duration.toFixed(2)}s, src=${info.width}x${info.height}, audio=${includeAudio})`);

  // 2) WebM (VP9, 24fps)
  let webmBytes = 0;
  if (makeWebm) {
    const webmPath = `${outBasePath}.webm`;
    const webmArgs = [
      '-y',
      '-i', inputVideo,
      '-vf', scaleFilter,
      '-r', '24',
      '-c:v', 'libvpx-vp9',
      '-crf', String(webmCrf),
      '-b:v', '0',
      '-deadline', 'good',
      '-cpu-used', '3',
      '-row-mt', '1',
    ];
    if (includeAudio) {
      webmArgs.push('-c:a', 'libopus', '-b:a', '96k');
    } else {
      webmArgs.push('-an');
    }
    webmArgs.push(webmPath);
    execFileSync(ffmpegBin, webmArgs, { stdio: 'ignore' });
    const webmStat = await fs.stat(webmPath);
    webmBytes = webmStat.size;
    console.log(`[WEBM] ${path.relative(ROOT, webmPath)} (${formatMB(webmBytes)})`);
  }

  // 3) Poster WebP
  if (posterOut) {
    const safeMax = Math.max(0.04, info.duration - 0.1);
    const chosenSec = posterSec !== null
      ? Math.min(posterSec, Math.max(0.04, info.duration * 0.45), safeMax)
      : Math.min(Math.max(0.04, info.duration * 0.4), safeMax);
    await extractFrameWebp(inputVideo, posterOut, { timeSec: chosenSec, maxWidth: 1280, quality: 84, makeThumb: false });
  }

  return { mp4Bytes: mp4Stat.size, webmBytes, duration: info.duration, width: info.width, height: info.height, hasAudio: includeAudio };
}

async function batchImages(inDir, outDir) {
  await ensureDir(outDir);
  const entries = await fs.readdir(inDir, { withFileTypes: true });
  let count = 0;
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) continue;
    const src = path.join(inDir, entry.name);
    const base = path.basename(entry.name, ext);
    const dst = path.join(outDir, `${base}.webp`);
    await convertImageToWebp(src, dst);
    count++;
  }
  console.log(`\nDone: converted ${count} image(s) -> ${outDir}`);
}

async function ingestPortfolio() {
  console.log('=== INGESTING & OPTIMIZING PERSONAL ART FROM D:\\Creative_Work ===\n');
  const outImg = path.join(ROOT, 'assets', 'img');
  const outWorks = path.join(outImg, 'works');
  const outVid = path.join(ROOT, 'assets', 'video');
  await ensureDir(outWorks);
  await ensureDir(outVid);

  // 1) Hero Opening Showreel: GOLDEN_HOUR_CUT_1.mp4
  const goldenHourSrc = path.join(CREATIVE_WORK, 'GOLDEN_HOUR_CUT_1.mp4');
  if (await fileExists(goldenHourSrc)) {
    const r = await encodeVideo(goldenHourSrc, path.join(outVid, 'golden-hour-reel'), {
      maxHeight: 720,
      crf: 23,
      webmCrf: 33,
      makeWebm: true,
      posterOut: path.join(outImg, 'golden-hour-poster.webp'),
      posterSec: 1.5,
    });
    if (r.mp4Bytes > 5 * 1024 * 1024) {
      console.log('  -> Re-encoding golden-hour-reel.mp4 with crf=27 to hit <= 5 MB target...');
      await encodeVideo(goldenHourSrc, path.join(outVid, 'golden-hour-reel'), {
        maxHeight: 720,
        crf: 27,
        makeWebm: false,
      });
    }
  } else {
    console.warn(`[WARN] Missing ${goldenHourSrc}`);
  }

  // 2) Shinkai wind-turn cut: compact MP4 + WebM (cropped from 1920x1080 source to remove black bars)
  const shinkaiMaster = path.join(CREATIVE_WORK, 'SHINKAI_MAIN_CUT_1.mp4');
  const shinkaiSrc = (await fileExists(shinkaiMaster)) ? shinkaiMaster : path.join(outVid, 'shinkai-cut-1.mp4');
  if (await fileExists(shinkaiSrc)) {
    const tmpShinkai = path.join(outVid, 'shinkai-cut-1-opt');
    await encodeVideo(shinkaiSrc, tmpShinkai, {
      maxHeight: 720,
      crf: 24,
      webmCrf: 33,
      makeWebm: true,
      posterOut: path.join(outImg, 'works', 'shinkai-poster.webp'),
      posterSec: 1.2,
      cropFilter: shinkaiSrc === shinkaiMaster ? 'crop=1920:816:0:132' : null,
    });
    await fs.rename(`${tmpShinkai}.mp4`, path.join(outVid, 'shinkai-cut-1.mp4'));
    await fs.rename(`${tmpShinkai}.webm`, path.join(outVid, 'shinkai-cut-1.webm'));
  }

  // 3) Sino Linh Cut 135 (Pixel-aligned LO -> 2nd Key Genga breakdown pair)
  console.log('\n--- Cut 135 (LO + Genga breakdown pair) ---');
  const c135Lo = path.join(CREATIVE_WORK, 'sino linh', '135', 'C135_LO_Thuong_PHT0.mp4');
  const c135Ge = path.join(CREATIVE_WORK, 'sino linh', '135', '2GEN_CELS', 'A_cel_Shaded_GE_1080p', 'A1.png');
  if (await fileExists(c135Lo)) await extractFrameWebp(c135Lo, path.join(outWorks, 'c135-lo.webp'), { timeSec: 0.04, maxWidth: 1600, quality: 82 });
  if (await fileExists(c135Ge)) await convertImageToWebp(c135Ge, path.join(outWorks, 'c135-genga.webp'), { maxWidth: 1600, quality: 84, makeThumb: false });

  // 4) Curated TANPHAT-authored Sino Linh videos
  console.log('\n--- Sino Linh Curated Video Cuts ---');
  const videoJobs = [
    { src: path.join(CREATIVE_WORK, 'sino linh', '278', '278.mp4'), base: 'c278-genga', poster: 'c278-poster.webp', crf: 25, makeWebm: true, posterSec: 0.5 },
    { src: path.join(CREATIVE_WORK, 'sino linh', '185a', 'C185a_GE_TANPHAT_PHT0.mp4'), base: 'c185a-genga', poster: 'c185a-poster.webp', crf: 25, makeWebm: false, posterSec: 0.28 },
    { src: path.join(CREATIVE_WORK, 'sino linh', '288', '288.mp4'), base: 'c288-genga', poster: 'c288-poster.webp', crf: 25, makeWebm: false, posterSec: 0.4 },
    { src: path.join(CREATIVE_WORK, 'sino linh', '224', '224 lo.mp4'), base: 'c224-lo', poster: 'c224-poster.webp', crf: 25, makeWebm: false, posterSec: 0.6 },
    { src: path.join(CREATIVE_WORK, 'sino linh', '223', '223.mp4'), base: 'c223-lo', poster: 'c223-poster.webp', crf: 25, makeWebm: false, posterSec: 1.0 },
    { src: path.join(CREATIVE_WORK, 'sino linh', '289', 'C289_LO_TANPHAT_PHT0.gif'), base: 'c289-lo', poster: 'c289-poster.webp', crf: 20, makeWebm: false, posterSec: 0.04 },
    { src: path.join(CREATIVE_WORK, 'sino linh', '140', 'sh140.mp4'), base: 'c140-shiage', poster: 'c140-poster.webp', crf: 25, makeWebm: false, posterSec: 0.5 },
    { src: path.join(CREATIVE_WORK, 'sino linh', '@comp', '170', 'C170_COMP_FINAL.mp4'), base: 'c170-comp', poster: 'c170-poster.webp', crf: 26, makeWebm: false, posterSec: 0.5 },
    { src: path.join(CREATIVE_WORK, 'sino linh', '@comp', 'final 59.mp4'), base: 'c059-comp', poster: 'c059-poster.webp', crf: 25, makeWebm: false, posterSec: 1.0 },
    { src: path.join(CREATIVE_WORK, 'sino linh', '@comp', '230', 'Cut 230', 'Cut 230.mp4'), base: 'c230-comp', poster: 'c230-poster.webp', crf: 25, makeWebm: false, posterSec: 0.7 },
  ];
  for (const job of videoJobs) {
    if (await fileExists(job.src)) {
      await encodeVideo(job.src, path.join(outVid, job.base), {
        maxHeight: 720,
        crf: job.crf,
        makeWebm: job.makeWebm,
        posterOut: path.join(outWorks, job.poster),
        posterSec: job.posterSec,
        stripAudio: true,
      });
    } else {
      console.warn(`[WARN] Missing ${job.src}`);
    }
  }

  // 5) Curated Still Art, X-Sheets & Genga (WebP + thumbs)
  console.log('\n--- Curated Stills & X-Sheets ---');
  const imageJobs = [
    [path.join(CREATIVE_WORK, 'B&T_TS.png'), 'xsheet-blink-talk.webp'],
    [path.join(CREATIVE_WORK, '14e.jpg'), 'gsr-c14e-genga.webp'],
    [path.join(CREATIVE_WORK, 'Project251', 'douga tga', '14e', '14e_0000.png'), 'gsr-c14e-paint.webp'],
    [path.join(CREATIVE_WORK, 'OCOCOCOC.jpg'), 'oc-red-pencil.webp'],
  ];
  for (const [src, name] of imageJobs) {
    if (await fileExists(src)) {
      await convertImageToWebp(src, path.join(outWorks, name), { maxWidth: 1600, quality: 82, makeThumb: true });
    } else {
      console.warn(`[WARN] Missing ${src}`);
    }
  }

  console.log('\n=== PORTFOLIO MEDIA INGEST COMPLETE ===');
}

function parseFlag(args, flag, fallback) {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) return fallback;
  return args[idx + 1];
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--ingest-portfolio')) {
    await ingestPortfolio();
    return;
  }
  if (args[0] === '--images' && args[1] && args[2]) {
    await batchImages(path.resolve(args[1]), path.resolve(args[2]));
    return;
  }
  if (args[0] === '--video' && args[1] && args[2]) {
    const maxHeight = Number(parseFlag(args, '--max-height', '720'));
    const crf = Number(parseFlag(args, '--crf', '24'));
    const webmCrf = Number(parseFlag(args, '--webm-crf', '34'));
    const posterSecRaw = parseFlag(args, '--poster-sec', null);
    const posterSec = posterSecRaw !== null ? Number(posterSecRaw) : null;
    await encodeVideo(path.resolve(args[1]), path.resolve(args[2]), {
      maxHeight,
      crf,
      webmCrf,
      makeWebm: !args.includes('--no-webm'),
      posterOut: `${path.resolve(args[2])}-poster.webp`,
      posterSec,
    });
    return;
  }

  console.log(`Usage:
  node scripts/optimize-media.mjs --ingest-portfolio
  node scripts/optimize-media.mjs --images <inDir> <outDir>
  node scripts/optimize-media.mjs --video <inFile> <outBasePath> [--max-height 720] [--crf 24] [--webm-crf 34] [--poster-sec 1.0] [--no-webm]`);
}

main().catch((err) => {
  console.error('[ERROR]', err.message || err);
  process.exit(1);
});
