<p align="center">
  <a href="https://shusteve.uk"><img src=".github/home.jpg" width="820" alt="The home page: Steven Wang's name set across a photo taken by the Thames"></a>
</p>

<h1 align="center">shuSteve</h1>

<p align="center">
  The personal site of Steven Wang (Shuyi Wang): a resume, a blog and some photos.<br>
  <a href="https://shusteve.uk">shusteve.uk</a>
</p>

---

Behind the public pages is a small admin area, so a post can be written or a photo added from any
browser without touching the code.

| | |
| --- | --- |
| **Front end** | React and TypeScript, built with Vite |
| **API** | Go, with Gin and GORM |
| **Data** | MySQL, with images on disk |
| **Hosting** | Docker Compose, with Nginx in front |

## Run it

You need Docker. Copy the settings file, then fill in the passwords and a `JWT_SECRET`
(`openssl rand -hex 32` makes a good one):

```bash
cp .env.example .env
```

Nginx expects a certificate. For your own machine a self-signed one will do:

```bash
mkdir -p certs
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=localhost" \
  -keyout certs/origin.key -out certs/origin.crt
```

Then start everything:

```bash
docker compose up -d --build
```

The site is at http://localhost:3000 and the admin area at http://localhost:3000/admin. The first start
creates the tables and one admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

<details>
<summary><b>Working on the code without Docker</b></summary>

<br>

This needs Node 22.12, Go 1.26 and MySQL 8, or newer. Create the database:

```bash
mysql -uroot -p <<'SQL'
CREATE DATABASE shusteve CHARACTER SET utf8mb4;
CREATE USER 'shusteve'@'localhost' IDENTIFIED BY 'pick_a_password';
GRANT ALL ON shusteve.* TO 'shusteve'@'localhost';
SQL
```

Start the API on port 8080:

```bash
cd backend
cp .env.example .env    # fill in the password, JWT_SECRET and admin login
go run ./cmd/api
```

Start the site in a second terminal. It opens on http://localhost:5173 and reloads as you edit:

```bash
cd frontend
npm install
npm run dev
```

Before committing:

```bash
(cd frontend && npm test && npm run build)
(cd backend && go vet ./... && go test ./...)
```

</details>

## Find your way around

```
frontend/src/
  config/        name, links and resume text
  pages/         what visitors see
  admin/         what only the owner sees
  index.css      all the styles, colours first

backend/
  routes/        which URL goes to which handler
  middleware/    the login check
  controllers/   the handlers
  models/        User, Post, Photo
  storage/       uploaded images
```

To see how the parts connect, follow what happens when a post is saved:

```
browser  →  Nginx  →  routes  →  middleware  →  controllers  →  models  →  MySQL
                                 signed in?     valid?
```

An uploaded image takes the same route and ends in `storage`, which checks that it really is an image
and removes the GPS position before saving it.

## Change what it says

**Posts** are Markdown, written in the admin area or opened from an `.md` file. They stay drafts until
**Published** is ticked.

**Photos** can be JPG, PNG, WebP or GIF, up to 10 MB. The **Images** page shows which files nothing uses.

**The resume** lives in `frontend/src/config/resume.ts`, and the PDF in `frontend/public/files/`.

**The home page picture** is three layers that drift apart as the pointer moves: `hero-sky.jpg`,
`hero-bank.webp` and `hero-person.webp` in `frontend/public/images/`.

## Put it online

The live site runs the same Compose file on one server, with Cloudflare in front. Four things differ
from running it at home:

1. In `.env`, set `COOKIE_SECURE=true` and `FRONTEND_PORT=80`, and use new passwords.
2. Put a Cloudflare origin certificate in `certs/origin.crt` and its key in `certs/origin.key`.
3. Set the SSL mode in Cloudflare to **Full (strict)**.
4. For another domain, change `shusteve.uk` in `frontend/index.html`.

To update it later:

```bash
git pull && docker compose up -d --build
```

To back up the database and the images:

```bash
docker compose exec -T mysql sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > backup.sql
docker compose cp backend:/app/uploads ./uploads-backup
```

`docker compose down` keeps the data. `docker compose down -v` deletes it.

## If something breaks

| What you see | Where to look |
| --- | --- |
| A 502, or pages without posts and photos | The API is down: `docker compose logs backend` |
| `Access denied for user 'shusteve'` | `DB_PASSWORD` in `.env` differs from the one in MySQL |
| `JWT_SECRET must be at least 32 characters` | It is missing or too short |
| Signing in works but doesn't last | `COOKIE_SECURE=true` needs HTTPS |
| Nginx cannot read the key | `certs/origin.key` is incomplete or has blank lines in it |

Passwords and keys belong in `.env` and `certs/`, which Git ignores. If one is ever committed, replace
it, because deleting the file leaves it in the history.
