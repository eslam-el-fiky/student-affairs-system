const { Sequelize } = require('sequelize');

const SUPPORTED = ['mysql', 'mariadb', 'mssql', 'postgres', 'sqlite'];
const dialect = process.env.DB_DIALECT || 'mysql';
if (!SUPPORTED.includes(dialect)) {
  throw new Error(`DB_DIALECT "${dialect}" is not supported. Use one of: ${SUPPORTED.join(', ')}.`);
}

const name = process.env.DB_NAME || 'student_affairs';
if (!/^[A-Za-z0-9_]+$/.test(name)) throw new Error('DB_NAME may only contain letters, numbers and underscores.');
const user = process.env.DB_USER || 'root';
const pass = process.env.DB_PASS || '';
const host = process.env.DB_HOST || '127.0.0.1';
const port = Number(process.env.DB_PORT) || { mysql: 3306, mariadb: 3306, postgres: 5432, mssql: 1433 }[dialect];

const options = { host, port, dialect, logging: false };
if (dialect === 'mysql' || dialect === 'mariadb') options.define = { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' };
if (dialect === 'mssql') options.dialectOptions = { options: { encrypt: process.env.DB_ENCRYPT === 'true', trustServerCertificate: true } };

const sequelize = dialect === 'sqlite'
  ? new Sequelize({
      dialect: 'sqlite',
      storage: process.env.DB_STORAGE || '/tmp/student-affairs.sqlite',
      logging: false
    })
  : process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect,
      logging: false,
      dialectOptions: dialect === 'postgres'
        ? { ssl: { require: true, rejectUnauthorized: false } }
        : undefined
    })
  : new Sequelize(name, user, pass, options);

// Creates the database if it does not exist yet (needs a user with CREATE DATABASE permission).
sequelize.ensureDatabase = async function ensureDatabase() {
  if (dialect === 'mysql' || dialect === 'mariadb') {
    const mysql = require('mysql2/promise');
    const conn = await mysql.createConnection({ host, port, user, password: pass });
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conn.end();
  } else if (dialect === 'mssql') {
    const admin = new Sequelize('master', user, pass, options);
    await admin.query(`IF DB_ID(N'${name}') IS NULL CREATE DATABASE [${name}]`);
    await admin.close();
  }
  // postgres: create the database manually first (see README).
};

module.exports = sequelize;
