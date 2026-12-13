# Student Affairs System (MVC)

University student management system built with **Node.js, Express, EJS and Sequelize** on a **SQL database**
(MySQL by default; MariaDB, SQL Server and PostgreSQL are supported by configuration).
Organised as Models / Views / Controllers / Routes / Middleware / Public.

## Quick start

1. Install and start MySQL (MySQL Installer, XAMPP or Docker) and note the root password.
2. In the project folder:

```bash
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env
```

3. Open `.env` and set `DB_PASS` (your MySQL password) and `JWT_SECRET`.
4. Start:

```bash
npm start                 # http://localhost:3000
```

On first local start the app creates the `student_affairs` database and its tables, then loads demo data.
Reset the data any time with `npm run seed` (this drops and recreates the tables).

Docker option for MySQL:

```bash
docker run -d --name sas-mysql -e MYSQL_ROOT_PASSWORD=secret -p 3306:3306 mysql:8
# then DB_PASS=secret in .env
```

## Other SQL databases

| Database | `.env` |
|---|---|
| MySQL (default) | `DB_DIALECT=mysql`, `DB_PORT=3306` |
| MariaDB | `DB_DIALECT=mariadb`, `DB_PORT=3306` |
| SQL Server | `DB_DIALECT=mssql`, `DB_PORT=1433`, user/password of a SQL login (enable SQL authentication and TCP/IP) |
| PostgreSQL | `DB_DIALECT=postgres`, `DB_PORT=5432`, create the database first: `CREATE DATABASE student_affairs;` |

## Demo accounts

| Role    | Username | Password   |
|---------|----------|------------|
| Student | 20230101 | student123 |
| Student | 20230102 | student456 |
| Student | 20230103 | student789 |
| Staff   | admin    | admin12345 |

These accounts are for local development only. Production startup does not create
these accounts; it requires `ADMIN_USERNAME` and a unique `ADMIN_PASSWORD` of at
least 12 characters, then creates only that admin account and the course catalog.

## Project structure

```
server.js                    App entry: Express setup, middleware order, startup
config/db.js                 Sequelize connection + automatic database creation

models/                      M: one file per table + index.js (relations)
  User.js Student.js Course.js Enrollment.js Payment.js Request.js index.js

views/                       V: EJS templates
  partials/header.ejs footer.ejs
  home.ejs requirements.ejs login.ejs error.ejs
  student/  dashboard grades schedule fees requests
  admin/    students grades requests

controllers/                 C: request handling and business logic
  pageController.js authController.js studentController.js adminController.js

routes/                      URL -> controller mapping
  web.js (public + login)  student.js  admin.js

middleware/                  auth.js (JWT, roles, loadStudent) flash.js errorHandler.js

public/                      Static files: css/style.css, js/main.js
utils/                       gpa.js, constants.js, asyncHandler.js
seeders/seed.js              Demo data
```

## Tables (Sequelize models)

`Users`, `Students` (belongs to a User), `Courses`, `Enrollments` (Student x Course + score),
`Payments` (per Student), `Requests` (per Student, status Pending/Approved).

## Each student sees only their own data

`routes/student.js` runs `requireLogin`, `requireRole('student')` and `loadStudent`.
`loadStudent` takes the student record from the signed-in user's token, and the controllers
filter every query by `req.student.id`. No student ID is ever read from the URL or a form.

## Before going to production

- Set a long random `JWT_SECRET` and `NODE_ENV=production`, and serve over HTTPS.
- Use a dedicated database user with limited permissions instead of `root`.
- Replace the demo payment with a real payment gateway.
- Use migrations (`sequelize-cli`) instead of `sync()` for schema changes.
- The session cookie is `SameSite=Strict`, which blocks cross-site form posts. Add CSRF tokens if you ever relax that.
- Planned: attendance, PDF transcripts, notifications, audit log, password reset.

## Free deployment

The application can run as a Render Free web service with a free Neon
PostgreSQL database. Set `DB_DIALECT=postgres`, provide the Neon connection
string as `DATABASE_URL`, set a unique `JWT_SECRET`, and configure
`ADMIN_USERNAME` and `ADMIN_PASSWORD` in Render. The app creates its tables,
the configured admin account, and the course catalog on first startup. Render
services can sleep when idle; its filesystem is not persistent.
