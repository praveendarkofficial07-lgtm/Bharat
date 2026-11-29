const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { URL } = require('node:url');
const { loadDataset } = require('./lib/dataset');
const { projectPath } = require('./lib/paths');
const { buildSearchIndex, searchDataset } = require('./lib/search');
const { LANGUAGE_LOCALES, translateQueryToEnglish, translateRecords } = require('./lib/translator');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = projectPath('public');
const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8'
};

const dataset = loadDataset();
const searchIndex = buildSearchIndex(dataset);

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(JSON.stringify(data));
}

function createHandler(options = {}) {
  return async (request, response) => {
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      sendJson(response, 405, { error: 'Method not allowed' });
      return;
    }

    if (pathname === '/api/health') {
      sendJson(response, 200, { status: 'ok', records: dataset.length });
      return;
    }

    if (pathname === '/api/config') {
      sendJson(response, 200, {
        appName: 'Swara',
        records: dataset.length,
        externalServices: 'optional',
        externalKeys: {
          GEMINI_API_KEY: process.env.GEMINI_API_KEY ? 'configured' : 'key not set',
          OPENAI_API_KEY: process.env.OPENAI_API_KEY ? 'configured' : 'key not set',
          SARVAM_API_KEY: process.env.SARVAM_API_KEY ? 'configured' : 'key not set',
          BHASHINI_API_KEY: process.env.BHASHINI_API_KEY ? 'configured' : 'key not set'
        }
      });
      return;
    }

    if (pathname === '/api/search') {
      const query = (url.searchParams.get('q') || '').trim();
      if (!query) {
        sendJson(response, 400, { error: 'A non-empty q query parameter is required' });
        return;
      }
      if (query.length > 500) {
        sendJson(response, 413, { error: 'Query must be 500 characters or fewer' });
        return;
      }
      const limit = Number(url.searchParams.get('limit')) || 8;
      const languageCode = url.searchParams.get('lang') || 'en';
      if (!Object.hasOwn(LANGUAGE_LOCALES, languageCode)) {
        sendJson(response, 400, { error: 'Unsupported response language' });
        return;
      }
      let result = searchDataset(dataset, searchIndex, query, { limit });
      const translationOptions = options.translationOptions || {};
      if (result.lowConfidence && languageCode !== 'en' && (translationOptions.apiKey ?? process.env.SARVAM_API_KEY)) {
        try {
          const englishQuery = await translateQueryToEnglish(query, languageCode, translationOptions);
          if (englishQuery) {
            const translatedResult = searchDataset(dataset, searchIndex, `${query} ${englishQuery}`, { limit });
            if (translatedResult.results.length) result = { ...translatedResult, query };
          }
        } catch (error) {
          console.warn(`Unable to translate search query from ${languageCode} to English:`, error.message);
        }
      }
      if (languageCode === 'en' || !result.results.length) {
        sendJson(response, 200, result);
        return;
      }
      try {
        result.results = await translateRecords(result.results, languageCode, {
          logger: console,
          ...translationOptions
        });
        sendJson(response, 200, result);
      } catch (error) {
        console.error(`Unable to localize search results into ${languageCode}:`, error);
        sendJson(response, 500, { error: 'Unable to localize search results' });
      }
      return;
    }

    if (pathname.startsWith('/api/schemes/')) {
      let slug;
      try {
        slug = decodeURIComponent(pathname.slice('/api/schemes/'.length));
      } catch (error) {
        sendJson(response, 400, { error: 'Invalid scheme identifier' });
        return;
      }
      const record = dataset.find(item => item.slug === slug);
      if (!record) {
        sendJson(response, 404, { error: 'Scheme not found' });
        return;
      }
      const languageCode = url.searchParams.get('lang') || 'en';
      if (!Object.hasOwn(LANGUAGE_LOCALES, languageCode)) {
        sendJson(response, 400, { error: 'Unsupported response language' });
        return;
      }
      if (languageCode === 'en') {
        sendJson(response, 200, record);
        return;
      }
      try {
        const [localizedRecord] = await translateRecords([record], languageCode, {
          logger: console,
          ...(options.translationOptions || {})
        });
        sendJson(response, 200, localizedRecord);
      } catch (error) {
        console.error(`Unable to localize scheme ${slug} into ${languageCode}:`, error);
        sendJson(response, 500, { error: 'Unable to localize scheme details' });
      }
      return;
    }

    const requestedPath = pathname === '/' ? '/index.html' : pathname;
    const filePath = path.resolve(PUBLIC_DIR, `.${requestedPath}`);
    if (!filePath.startsWith(`${PUBLIC_DIR}${path.sep}`) && filePath !== path.join(PUBLIC_DIR, 'index.html')) {
      sendJson(response, 403, { error: 'Forbidden' });
      return;
    }

    try {
      const content = await fs.promises.readFile(filePath);
      const extension = path.extname(filePath);
      response.writeHead(200, {
        'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': ['.html', '.js', '.css'].includes(extension) ? 'no-cache' : 'public, max-age=3600'
      });
      response.end(content);
    } catch (error) {
      sendJson(response, error.code === 'ENOENT' ? 404 : 500, {
        error: error.code === 'ENOENT' ? 'Not found' : 'Unable to read requested file'
      });
    }
  };
}

function createServer(options = {}) {
  return http.createServer(createHandler(options));
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Swara listening on port ${PORT} (${dataset.length} records)`);
  });
}

const handler = createHandler();

module.exports = { createHandler, createServer, dataset, handler, searchIndex };
