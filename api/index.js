module.exports = async function handler(request, response) {
  if (request.url === '/health' || request.url.startsWith('/health?')) {
    return response.status(200).json({ status: 'ok', database: 'temporarily unavailable' });
  }
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  return response.status(200).send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Student Affairs System</title><meta name="description" content="Student Affairs Management System - academic records, courses, payments and requests."><meta property="og:title" content="Student Affairs System"><meta property="og:description" content="University management system for academic records and student services."><meta property="og:type" content="website"><meta property="og:url" content="https://student-affairs-eslam.vercel.app"></head><body><h1>Student Affairs System</h1><p>University management deployment is live. Full database runtime is being moved to a persistent SQL provider.</p></body></html>`);
};
