import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CUSTOM_DIR = path.resolve(__dirname, 'public', 'custom');
const FRAMES_DIR = path.resolve(CUSTOM_DIR, 'frames');
const FRAMES_WEB_DIR = path.resolve(CUSTOM_DIR, 'frames-web');
const STATE_PATH = path.resolve(CUSTOM_DIR, 'project-state.json');

function ensureCustomDirs() {
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  fs.mkdirSync(FRAMES_WEB_DIR, { recursive: true });
}

function readExistingState() {
  try {
    if (fs.existsSync(STATE_PATH)) {
      return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
    }
  } catch {
    // Ignore corrupt state
  }
  return { version: 1, updatedAt: 0, profile: null, memories: null, tvVideo: null };
}

function writeProjectState(nextState) {
  ensureCustomDirs();
  const tmpPath = STATE_PATH + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(nextState, null, 2), 'utf8');
  fs.renameSync(tmpPath, STATE_PATH);
}

function materializeDataUri(dataUri, filePrefix, ts) {
  if (typeof dataUri !== 'string' || !dataUri.startsWith('data:image/')) {
    return dataUri;
  }
  const match = dataUri.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return dataUri;

  let ext = match[1].toLowerCase().replace('jpeg', 'jpg').replace('svg+xml', 'svg');
  if (!/^(jpg|png|webp|gif|svg)$/.test(ext)) ext = 'jpg';

  const safePrefix = String(filePrefix || 'frame').replace(/[^a-zA-Z0-9_-]/g, '_');
  const buf = Buffer.from(match[2], 'base64');
  // Remove older files for the same prefix so disk stays clean
  for (const dir of [FRAMES_DIR, FRAMES_WEB_DIR]) {
    if (!fs.existsSync(dir)) continue;
    for (const existing of fs.readdirSync(dir)) {
      if (existing.startsWith(safePrefix + '.')) {
        try {
          fs.unlinkSync(path.join(dir, existing));
        } catch {
          // Ignore cleanup error
        }
      }
    }
  }
  const filename = `${safePrefix}.${ext}`;
  fs.writeFileSync(path.join(FRAMES_DIR, filename), buf);
  fs.writeFileSync(path.join(FRAMES_WEB_DIR, filename), buf);
  return `/custom/frames/${filename}?v=${ts}`;
}

function resolvePreloadFrameHref(imageUrl) {
  if (typeof imageUrl !== 'string' || !imageUrl || imageUrl.startsWith('data:')) {
    return null;
  }
  if (imageUrl.startsWith('/custom/frames/')) {
    const relAndQuery = imageUrl.slice('/custom/frames/'.length);
    const relPath = relAndQuery.split('?')[0];
    try {
      const candidate = path.resolve(FRAMES_WEB_DIR, relPath);
      if (candidate.startsWith(FRAMES_WEB_DIR + path.sep) && fs.existsSync(candidate)) {
        return `/custom/frames-web/${relAndQuery}`;
      }
    } catch {
      // Fall back to canonical path
    }
  }
  return imageUrl;
}

const MIME_BY_EXT = {
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.aac': 'audio/aac',
  '.wav': 'audio/wav',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.ogg': 'video/ogg',
  '.ogv': 'video/ogg'
};

function projectMediaSyncPlugin() {
  return {
    name: 'romantic-museum-project-sync',
    transformIndexHtml() {
      const state = readExistingState();
      const safeJson = JSON.stringify(state).replace(/</g, '\\u003c');
      const tags = [
        {
          tag: 'script',
          injectTo: 'head-prepend',
          children: `window.__INITIAL_PROJECT_STATE__ = ${safeJson};`
        }
      ];
      const priorityHrefs = new Map();
      const roomOrder = {
        'living-room': 0,
        bedroom: 1,
        celebration: 2,
        'future-dreams': 3,
        dreams: 3,
        gallery: 4
      };
      const addPreload = (rawHref, highPriority = false) => {
        const resolved = resolvePreloadFrameHref(rawHref);
        if (!resolved) return;
        const prev = priorityHrefs.get(resolved) || false;
        priorityHrefs.set(resolved, prev || highPriority);
      };
      addPreload(state?.profile?.uploadedPhotoUrl || '/couple_photo.jpg', true);
      if (Array.isArray(state?.memories)) {
        const sortedMemories = [...state.memories].sort(
          (a, b) => (roomOrder[a?.roomId] ?? 5) - (roomOrder[b?.roomId] ?? 5)
        );
        for (const m of sortedMemories) {
          const isImmediate =
            m?.roomId === 'living-room' ||
            m?.roomId === 'bedroom' ||
            m?.frameId === 'MG_FRAME_1';
          addPreload(m?.imageUrl, isImmediate);
        }
      }
      for (const [href, isHigh] of priorityHrefs.entries()) {
        tags.push({
          tag: 'link',
          attrs: isHigh
            ? { rel: 'preload', as: 'image', href, fetchpriority: 'high' }
            : { rel: 'preload', as: 'image', href },
          injectTo: 'head-prepend'
        });
      }
      return tags;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];

        // Serve public/custom/* directly with immediate visibility & HTTP byte-range support for video
        if ((req.method === 'GET' || req.method === 'HEAD') && urlPath.startsWith('/custom/')) {
          try {
            const rel = decodeURIComponent(urlPath.slice('/custom/'.length));
            const target = path.resolve(CUSTOM_DIR, rel);
            if (!target.startsWith(CUSTOM_DIR + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
              res.statusCode = 404;
              res.end('Not found');
              return;
            }
            const stat = fs.statSync(target);
            const ext = path.extname(target).toLowerCase();
            const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
            res.setHeader('Content-Type', mime);
            res.setHeader('Cache-Control', ext === '.json' ? 'no-store' : 'public, max-age=86400');
            res.setHeader('Accept-Ranges', 'bytes');

            const range = req.headers.range;
            if (range && stat.size > 0) {
              const m = String(range).match(/bytes=(\d*)-(\d*)/);
              if (m) {
                const start = m[1] ? parseInt(m[1], 10) : 0;
                const end = m[2] ? Math.min(stat.size - 1, parseInt(m[2], 10)) : stat.size - 1;
                if (start <= end && start < stat.size) {
                  res.statusCode = 206;
                  res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
                  res.setHeader('Content-Length', String(end - start + 1));
                  if (req.method === 'HEAD') return res.end();
                  fs.createReadStream(target, { start, end }).pipe(res);
                  return;
                }
              }
            }

            res.statusCode = 200;
            res.setHeader('Content-Length', String(stat.size));
            if (req.method === 'HEAD') return res.end();
            fs.createReadStream(target).pipe(res);
            return;
          } catch {
            res.statusCode = 404;
            res.end('Not found');
            return;
          }
        }

        if (!urlPath.startsWith('/__project_sync__/')) {
          return next();
        }

        const sendJson = (status, data) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
        };

        if (req.method === 'GET' && urlPath === '/__project_sync__/ping') {
          return sendJson(200, { ok: true, hasState: fs.existsSync(STATE_PATH) });
        }

        if (req.method === 'POST' && urlPath === '/__project_sync__/state') {
          const chunks = [];
          req.on('data', (c) => chunks.push(c));
          req.on('end', () => {
            try {
              ensureCustomDirs();
              const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
              const existing = readExistingState();
              const ts = Date.now();

              let nextProfile = body.profile !== undefined ? body.profile : existing.profile;
              if (nextProfile && typeof nextProfile.uploadedPhotoUrl === 'string' && nextProfile.uploadedPhotoUrl.startsWith('data:image/')) {
                nextProfile = {
                  ...nextProfile,
                  uploadedPhotoUrl: materializeDataUri(nextProfile.uploadedPhotoUrl, 'couple_profile', ts)
                };
              }

              let nextMemories = Array.isArray(body.memories) ? body.memories : existing.memories;
              if (Array.isArray(nextMemories)) {
                nextMemories = nextMemories.map((m) => {
                  if (m && typeof m.imageUrl === 'string' && m.imageUrl.startsWith('data:image/')) {
                    const key = m.frameId || m.id || 'mem';
                    return {
                      ...m,
                      imageUrl: materializeDataUri(m.imageUrl, key, ts)
                    };
                  }
                  return m;
                });
              }

              const nextTvVideo =
                body.tvVideo !== undefined ? body.tvVideo : existing.tvVideo;

              const nextState = {
                version: 1,
                updatedAt: ts,
                profile: nextProfile,
                memories: nextMemories,
                tvVideo: nextTvVideo
              };
              writeProjectState(nextState);
              sendJson(200, { ok: true, ...nextState });
            } catch (err) {
              sendJson(500, { ok: false, error: err?.message || 'State sync error' });
            }
          });
          return;
        }

        if (req.method === 'POST' && urlPath === '/__project_sync__/tv-video') {
          ensureCustomDirs();
          const ts = Date.now();
          const rawName = decodeURIComponent(String(req.headers['x-video-name'] || 'Custom-TV-Video.mp4'));
          let ext = String(req.headers['x-video-ext'] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          if (!ext) {
            const m = rawName.match(/\.([a-z0-9]{2,5})$/i);
            ext = m ? m[1].toLowerCase() : 'mp4';
          }
          if (!/^(mp4|webm|mov|m4v|ogg|ogv)$/.test(ext)) ext = 'mp4';

          const filename = `tv-video-${ts}.${ext}`;
          const finalPath = path.join(CUSTOM_DIR, filename);
          const tmpPath = finalPath + '.part';
          const ws = fs.createWriteStream(tmpPath);
          req.pipe(ws);
          ws.on('finish', () => {
            try {
              for (const existing of fs.readdirSync(CUSTOM_DIR)) {
                if (existing.startsWith('tv-video-') && !existing.endsWith('.part')) {
                  try {
                    fs.unlinkSync(path.join(CUSTOM_DIR, existing));
                  } catch {
                    // Ignore old video cleanup error
                  }
                }
              }
              fs.renameSync(tmpPath, finalPath);
              const existingState = readExistingState();
              const tvVideo = {
                url: `/custom/${filename}`,
                name: rawName,
                muted: false,
                updatedAt: ts
              };
              writeProjectState({
                ...existingState,
                version: 1,
                updatedAt: ts,
                tvVideo
              });
              sendJson(200, { ok: true, tvVideo });
            } catch (err) {
              sendJson(500, { ok: false, error: err?.message || 'TV write error' });
            }
          });
          ws.on('error', (err) => {
            try {
              if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
            } catch {
              // Ignore temp error
            }
            sendJson(500, { ok: false, error: err?.message || 'Stream error' });
          });
          return;
        }

        if (req.method === 'DELETE' && urlPath === '/__project_sync__/tv-video') {
          try {
            ensureCustomDirs();
            for (const existing of fs.readdirSync(CUSTOM_DIR)) {
              if (existing.startsWith('tv-video-')) {
                fs.unlinkSync(path.join(CUSTOM_DIR, existing));
              }
            }
            const existingState = readExistingState();
            const ts = Date.now();
            writeProjectState({
              ...existingState,
              version: 1,
              updatedAt: ts,
              tvVideo: null
            });
            sendJson(200, { ok: true });
          } catch (err) {
            sendJson(500, { ok: false, error: err?.message || 'Delete error' });
          }
          return;
        }

        return next();
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), projectMediaSyncPlugin()],
  server: {
    port: 3000,
    host: true,
    watch: {
      ignored: ['**/public/custom/**']
    }
  },
  build: {
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-three': ['three'],
          'vendor-r3f': ['@react-three/fiber', '@react-three/drei'],
          'vendor-icons': ['lucide-react']
        }
      }
    }
  }
});
