# Self-hosting

Callback Desk is a few static files. Any web server can host it: there is no backend, no database and nothing to configure. The leads stay in each caller's browser, so the server never sees them.

## What to copy

Copy the `app/` folder to the server, as it is:

```text
app/index.html             the app
app/sw.js                  the service worker: install and offline
app/manifest.webmanifest   the app's name and icons for the home screen
app/icons/                 the icons
```

It works at the root of a site (`https://desk.example.com/`) or in a folder (`https://example.com/callback-desk/`): every path in it is relative.

Installing it as an app on a phone needs HTTPS. Over plain HTTP it still works in the browser, without the offline part.

## nginx

An example site file, with HTTPS added afterwards by certbot. Replace the name and the path with yours.

```nginx
server {
    server_name desk.example.com;
    root /var/www/callback-desk;
    index index.html;

    gzip on;
    gzip_types text/javascript application/manifest+json;

    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer" always;

    # The page and the service worker are checked on every visit, so an update
    # reaches the phones the next time the app is opened.
    location = /index.html {
        add_header Cache-Control "no-cache" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header Referrer-Policy "no-referrer" always;
    }
    location = /sw.js {
        add_header Cache-Control "no-cache" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header Referrer-Policy "no-referrer" always;
    }
    location = /manifest.webmanifest {
        default_type application/manifest+json;
    }

    # dotfiles are never served
    location ~ /\. {
        return 404;
    }

    location / {
        try_files $uri $uri/ =404;
    }

    listen 80;
}
```

Then:

```bash
sudo mkdir -p /var/www/callback-desk
sudo cp -r app/. /var/www/callback-desk/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d desk.example.com
```

`nginx -t` checks the files before the reload; only reload when it passes. A reload keeps the other sites on the server running.

## Updating

Copy the new `app/` over the old one. The service worker fetches the page from the network first, so callers get the new version the next time they open the app; the copy on the phone is only used when the network is down or slow.

Keep the old `index.html` until the new one is checked, so you can put it back:

```bash
sudo cp /var/www/callback-desk/index.html /var/www/callback-desk/.index.html.prev
sudo cp -r app/. /var/www/callback-desk/
```

## Taking it down

Removing the files from the server stops new visits. Phones that installed the app keep opening the copy they have until the app is removed from the phone, and their data stays in that browser: ask the callers to back up first if the data is needed.

## Other hosts

GitHub Pages, Netlify, Cloudflare Pages, an S3 bucket or a shared host all work the same way: publish the contents of `app/`. The repository's own [demo](https://ahmedbebars.github.io/callback-desk/) is published this way by [`.github/workflows/pages.yml`](../.github/workflows/pages.yml); a fork can turn on Pages (Settings, Pages, Source: GitHub Actions) and run the same workflow.
