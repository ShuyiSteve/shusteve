# shuSteve

The code behind [shusteve.uk](https://shusteve.uk), the personal site of Steven Wang (Shuyi Wang).

It has a resume, a blog, a photo page, and a small admin area for writing posts and uploading pictures
without touching the code. The front end is React and TypeScript, the API is Go (Gin and GORM), and
everything is stored in MySQL.

## How it fits together

```
frontend/src/
  config/        name, links and resume text
  pages/         what visitors see
  admin/         what only the owner sees
  api.ts         fetch helpers and types
  components.tsx layout, page titles, Markdown
  index.css      all the styles, colours first
backend/
  cmd/api/       starts the server
  config/        reads the environment variables
  database/      connects to MySQL, creates the tables and the first admin
  models/        User, Post, Photo
  routes/        which URL goes to which handler
  middleware/    the login check
  controllers/   the handlers
  storage/       uploaded images on disk
deploy/          Nginx config for the server
```

Saving a post is a good request to follow through the code. It arrives in `routes`, `middleware` checks
the session cookie, a handler in `controllers` validates it, and `models` describes the row that ends up
in MySQL. Images take the same path but finish in `storage`.

## Running it locally

You need Node 22.12 or newer, Go 1.26 or newer, and MySQL 8 or newer.

Create the database and its user:

```bash
mysql -uroot -p <<'SQL'
CREATE DATABASE shusteve CHARACTER SET utf8mb4;
CREATE USER 'shusteve'@'localhost' IDENTIFIED BY 'pick_a_password';
GRANT ALL ON shusteve.* TO 'shusteve'@'localhost';
SQL
```

Start the API:

```bash
cd backend
cp .env.example .env    # fill in the database password, JWT_SECRET and admin login
go run ./cmd/api
```

Then the site, in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The site is at http://localhost:5173 and the admin area at http://localhost:5173/admin. Tables are
created on the first start, along with one admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
Changing those two later does not change the account.

### With Docker instead

The Nginx container expects a certificate in `certs/`. A self-signed one is enough at home:

```bash
cp .env.example .env    # fill in the passwords and JWT_SECRET
mkdir -p certs
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=localhost" \
  -keyout certs/origin.key -out certs/origin.crt
docker compose up -d --build
```

The site is then at http://localhost:3000. `docker compose down` stops it and keeps the data.
Adding `-v` deletes the database and the uploaded images too.

## Settings

The API reads these from `backend/.env`, or from the root `.env` when it runs in Docker.

| Variable | What it does |
| --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | the MySQL connection |
| `JWT_SECRET` | signs the login sessions, at least 32 characters (`openssl rand -base64 48`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | the first admin account |
| `COOKIE_SECURE` | `true` when the site is on HTTPS |
| `UPLOAD_DIR` | where uploaded images go |
| `PORT`, `GIN_MODE` | `8080` and `debug` unless set |

The front end has two optional ones in `frontend/.env`: `VITE_GITHUB_URL` and `VITE_EMAIL`. They are
baked in at build time, so rebuild after changing them.

## Changing what's on the site

Posts are written in Markdown under **Posts**. An existing `.md` file can be opened there too, and the
editor points out any images that still need uploading. A post stays a draft until **Published** is
ticked.

**Photos** fills the photo page. **Images** lists every uploaded file and shows which ones are unused.
Uploads can be JPG, PNG, WebP or GIF, up to 10 MB. The GPS position and other camera data are removed
on the way in.

The resume is in `frontend/src/config/resume.ts`. The home page portrait is three images that move apart
with the pointer: `hero-sky.jpg`, `hero-bank.webp` and `hero-person.webp`, all in
`frontend/public/images/`. Replacements need the same framing.

## Checks

```bash
cd frontend && npm test && npm run build
```

```bash
cd backend && go vet ./... && go test ./...
```

## Going live

These steps are for an Ubuntu server with Docker, Node and Nginx installed, and a domain that already
points to it. `shusteve.uk` also appears in `deploy/nginx.conf` and `frontend/index.html`, so change it
there if you use another domain.

Clone the repository to `/opt/shusteve`, copy `.env.example` to `.env`, and give every password and
`JWT_SECRET` a new value. Then start MySQL and the API, which only listen on the server itself:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Build the site and put it where Nginx looks for it:

```bash
cd frontend
npm ci && npm run build
sudo mkdir -p /var/www/shusteve
sudo cp -r dist/* /var/www/shusteve/
cd ..
```

Get the certificate before enabling the config, because Nginx will not start without it:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot certonly --nginx -d shusteve.uk -d www.shusteve.uk
sudo cp deploy/nginx.conf /etc/nginx/sites-available/shusteve
sudo ln -s /etc/nginx/sites-available/shusteve /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### Backups

Two things need saving, the database and the uploaded images:

```bash
docker compose -f docker-compose.prod.yml exec -T mysql \
  sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > backup.sql
docker compose -f docker-compose.prod.yml cp backend:/app/uploads ./uploads-backup
```

## Security

- Every database query is parameterised, so input is never read as SQL.
- Passwords are hashed with bcrypt. The session is a signed cookie that scripts cannot read and other
  sites cannot use to post.
- Everything under `/api/admin` goes through the login check.
- Uploads are recognised by their contents, not their names, and saved under a new name, without the
  location a phone puts in its photos.
- Raw HTML in a post is shown as text.
- Nginx slows down repeated login attempts and sends a Content-Security-Policy.

Keep `.env` and `certs/` out of Git. Both are ignored already. If a key does get committed, replace it:
deleting the file leaves it in the history.

## When something breaks

- **`Access denied for user 'shusteve'`**: the password in `.env` is not the one MySQL has for that user.
- **`JWT_SECRET must be at least 32 characters`**: it is empty or too short.
- **Pages load but posts and photos don't**: the API is not running. Look at its terminal, or at
  `docker compose logs backend`.
- **Signing in works but doesn't stick**: `COOKIE_SECURE` is `true` on a plain HTTP address.
