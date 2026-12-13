require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { sequelize } = require('./models');
const { seed, seedProduction, isEmpty } = require('./seeders/seed');
const flash = require('./middleware/flash');
const { attachUser } = require('./middleware/auth');
const errors = require('./middleware/errorHandler');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.money = (n) => Number(n).toLocaleString('en-US') + ' EGP';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      'font-src': ["'self'", 'https://fonts.gstatic.com'],
      'upgrade-insecure-requests': null
    }
  }
}));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));
app.use(cookieParser());
app.use(flash);
app.use(attachUser);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/', require('./routes/web'));
app.use('/student', require('./routes/student'));
app.use('/admin', require('./routes/admin'));

app.use(errors.notFound);
app.use(errors.handler);

const PORT = process.env.PORT || 3000;

async function initialize() {
  await sequelize.ensureDatabase();
  await sequelize.sync();
  if (await isEmpty()) {
    if (process.env.NODE_ENV === 'production') {
      await seedProduction();
      console.log('Production admin account and course catalog created.');
    } else {
      await seed();
      console.log('Demo data created (see README for local demo accounts).');
    }
  }
}

async function start() {
  await initialize();
  app.listen(PORT, () => console.log(`Student Affairs System running on http://localhost:${PORT}`));
}

if (require.main === module) {
  start().catch((e) => {
  // Connection failures often arrive as an AggregateError with an empty message, so print every detail.
  const parts = [e.message, e.code, e.original && e.original.code, ...((e.errors || []).map((x) => x.code || x.message))].filter(Boolean);
  console.error('Startup failed:', parts.length ? [...new Set(parts)].join(' | ') : e);
  if (/ECONNREFUSED|ACCESS_DENIED|ConnectionRefused|ConnectionError|ETIMEDOUT|Login failed|AggregateError/i.test(e.name + parts.join(' ')) || !e.message) {
    console.error('\nCannot connect to the SQL server. Check that MySQL is running and that DB_HOST, DB_PORT, DB_USER and DB_PASS in .env are correct.');
  }
  process.exit(1);
  });
}

module.exports = { app, initialize, start };
