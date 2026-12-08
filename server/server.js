import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 5000;
const DATA_FILE = path.join(__dirname, 'db_store.json');
const DIST_PATH = path.resolve(__dirname, '../dist');
const MAX_BODY_BYTES = 1024 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function loadDatabase() {
  if (fs.existsSync(DATA_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    } catch (e) {
      console.error('Error reading db_store.json', e);
    }
  }
  return {
    users: [],
    watchHistory: [],
    customRatings: {}
  };
}

function saveDatabase(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving db_store.json', e);
  }
}

let db = loadDatabase();

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  fs.readFile(filePath, (err, content) => {
    if (err) {
      sendJson(res, 500, { error: 'Failed to read static asset' });
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = reqUrl.pathname;

  // Health Check
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, {
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      service: 'Cineverse Production Cinema API'
    });
  }

  // Record User Watch Actions
  if (req.method === 'POST' && pathname === '/api/watch') {
    try {
      const body = await readJsonBody(req);
      const { movieId, rating, isWatched } = body;

      if (typeof movieId !== 'string' || !movieId.trim()) {
        return sendJson(res, 400, { error: 'movieId must be a non-empty string' });
      }

      let validRating;
      if (rating !== undefined) {
        const numRating = Number(rating);
        if (!Number.isFinite(numRating) || numRating < 1 || numRating > 20) {
          return sendJson(res, 400, { error: 'rating must be a number between 1 and 20' });
        }
        validRating = Math.round(numRating);
      }

      db.watchHistory.unshift({
        movieId: movieId.trim(),
        rating: validRating ?? null,
        isWatched: Boolean(isWatched),
        timestamp: new Date().toISOString()
      });

      if (validRating !== undefined) {
        db.customRatings[movieId.trim()] = validRating;
      }

      saveDatabase(db);
      return sendJson(res, 200, { success: true, message: `Recorded watch action for ${movieId.trim()}` });
    } catch (err) {
      const status = err.message === 'Payload too large' ? 413 : 400;
      return sendJson(res, status, { error: err.message });
    }
  }

  // Fetch Server State
  if (req.method === 'GET' && pathname === '/api/state') {
    return sendJson(res, 200, {
      success: true,
      data: db
    });
  }

  // Serve Static Frontend Assets from /dist with path traversal protection
  if (req.method === 'GET' && fs.existsSync(DIST_PATH)) {
    const safeRelPath = decodeURIComponent(pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, ''));
    const resolvedPath = path.resolve(DIST_PATH, safeRelPath);

    if (!resolvedPath.startsWith(DIST_PATH)) {
      return sendJson(res, 403, { error: 'Forbidden' });
    }

    if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isFile()) {
      return serveStaticFile(res, resolvedPath);
    }

    const indexPath = path.join(DIST_PATH, 'index.html');
    if (fs.existsSync(indexPath)) {
      return serveStaticFile(res, indexPath);
    }
  }

  if (req.method === 'GET' && pathname === '/') {
    const html = '<h1>Cineverse API is Running</h1><p>Please run <code>npm run build</code> to compile the frontend assets.</p>';
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }

  return sendJson(res, 404, { error: 'Not Found' });
});

server.listen(PORT, () => {
  console.log(`🎬 Cineverse Production Server running on port ${PORT}`);
  console.log(`🌐 Local URL: http://localhost:${PORT}`);
});
