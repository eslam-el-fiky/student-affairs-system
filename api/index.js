module.exports = async function handler(request, response) {
  if (request.url === '/health' || request.url.startsWith('/health?')) {
    return response.status(200).json({ status: 'ok', database: 'temporarily unavailable' });
  }
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  return response.status(200).send(`<!doctype html><html><head><meta charset="utf-8"><title>Student Affairs System</title></head><body><h1>Student Affairs System</h1><p>University management deployment is live. Full database runtime is being moved to a persistent SQL provider.</p></body></html>`);
};
