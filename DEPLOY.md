# Deploying ErqaBooks to an Ubuntu VPS

This guide puts the store online at `https://yourdomain.com` using Docker, Nginx and a free Let's Encrypt certificate.

## 1. What you need

- **A VPS** running Ubuntu 22.04 or 24.04 with at least 2 GB of RAM (Hetzner, DigitalOcean, Contabo, OVH…).
- **A domain**, for example `erqabooks.com`. In your domain registrar's DNS settings, create two **A records**, `@` and `www`, both pointing to the VPS IP address.

## 2. Prepare the server (once)

```bash
ssh root@YOUR_SERVER_IP

# Install Docker
curl -fsSL https://get.docker.com | sh

# Basic firewall
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable
```

## 3. Upload the code

You can clone the project from GitHub:

```bash
git clone https://github.com/YOUR_USER/erqabooks.git /opt/erqabooks
cd /opt/erqabooks
```

Or copy it from your computer with `scp -r` (skip `node_modules` and `.next`).

## 4. Configure

```bash
cp deploy/.env.production.example .env
nano .env            # set DOMAIN, POSTGRES_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD
```

## 5. Get the first SSL certificate

```bash
mkdir -p deploy/certbot/www deploy/certbot/conf
export $(grep -v '^#' .env | xargs)

# Start a temporary HTTP-only Nginx
docker run -d --name erqa-bootstrap -p 80:80 \
  -e DOMAIN=$DOMAIN \
  -v $PWD/deploy/nginx.bootstrap.conf.template:/etc/nginx/templates/default.conf.template:ro \
  -v $PWD/deploy/certbot/www:/var/www/certbot \
  nginx:1.27-alpine

# Request the certificate
docker run --rm \
  -v $PWD/deploy/certbot/www:/var/www/certbot \
  -v $PWD/deploy/certbot/conf:/etc/letsencrypt \
  certbot/certbot certonly --webroot -w /var/www/certbot \
  -d $DOMAIN -d www.$DOMAIN --email $ADMIN_EMAIL --agree-tos --no-eff-email

docker rm -f erqa-bootstrap
```

## 6. Start the store

```bash
docker compose up -d --build
```

The `migrate` service creates the database tables automatically. Then load the starting data: categories, delivery zones, the admin account, and the sample books (you can delete those later in the admin panel).

```bash
docker compose run --rm migrate npx prisma db seed
```

Open `https://yourdomain.com` to see the store, and `https://yourdomain.com/admin` for the admin panel. Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

## Updating the site later

```bash
cd /opt/erqabooks
git pull
docker compose up -d --build
```

Database migrations run automatically on every deploy.

## Backups

```bash
# Database
docker compose exec db pg_dump -U erqa erqabooks | gzip > backup-$(date +%F).sql.gz
# Uploaded images
docker run --rm -v erqabooks_uploads:/data -v $PWD:/backup alpine tar czf /backup/uploads-$(date +%F).tgz -C /data .
```

To run the backup automatically every night, add it to `crontab -e`.

## Useful commands

| Task | Command |
| --- | --- |
| See logs | `docker compose logs -f app` |
| Restart | `docker compose restart app` |
| Stop everything | `docker compose down` (data is kept in volumes) |
| Database shell | `docker compose exec db psql -U erqa erqabooks` |
