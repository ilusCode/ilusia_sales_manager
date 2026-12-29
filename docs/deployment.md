# Running it on the server

Besides `npm start` on the store's computer, the app can run on the store's server, in a container,
and be opened from any device in the store's Tailscale network. Both use the same MongoDB
database, so they show the same data.

```mermaid
flowchart LR
  D(["Device in the<br/>Tailscale network"]) -- "HTTPS" --> T["tailscale serve<br/>(the server's name)"]
  T --> C["Container<br/>127.0.0.1:4300<br/>app + service"]
  C --> M[("MongoDB<br/>on the server")]
  C -- "on start" --> I["Infisical<br/>on the server"]
  C --> B["backups/<br/>folder"]
```

- **One container** holds the built app and the service (`server/serve.mjs`). It serves the app's
  screens and its `/api`, on port 4300 of the server itself.
- **It uses the server's network** (`network_mode: host`), so it reaches MongoDB and Infisical on
  `127.0.0.1`, and listens only on `127.0.0.1`. Nothing outside the server reaches it directly.
- **`tailscale serve`** publishes it with HTTPS, only inside the Tailscale network, under
  `/ilusia/`. Other tools of the server can take other paths of the same address, and `/` only
  sends to `/ilusia/`.
- **Under `/ilusia/`:** the image is built with `--base-href /ilusia/` (the `BASE_HREF` build
  argument of the `Dockerfile`), and the app asks for its service with relative paths
  (`api/...`), so they go to `/ilusia/api/...`. `tailscale serve` takes `/ilusia` away before the
  request reaches the container; the service takes it away too, if it is still there. `npm start`
  keeps the app at `/`.
- **Its settings** come from Infisical's API when it starts, with the server's own machine
  identity. Only that identity's keys are stored on the server.

> The app has no password. Anyone in the Tailscale network can see and change the data.

## Folders on the server

```text
~/ilusia/
├── app/            the repository (git clone), with Dockerfile and compose.yaml
├── files-api/      the files API (ilusia-files-api), which keeps the photos
├── backups-api/    the backups API (ilusia-backups-api), which makes the backups
├── infisical.env   the server's Infisical key, readable only by its owner
└── backups/        the automatic backups
```

## Setting it up

The commands use `kiri`, the server's container engine; `docker` works the same.

1. **A machine identity for the server.** In Infisical: _Organization → Access Control →
   Identities → Create identity_, with Universal Auth. Add it to the project with a role that can
   read the `dev` environment, and create a client secret.

2. **Its key, on the server,** without leaving it in the shell's history:

   ```bash
   cd ~/ilusia
   read -rp 'Client ID: ' id; read -rsp 'Client Secret: ' secret; echo
   umask 077
   printf 'INFISICAL_CLIENT_ID=%s\nINFISICAL_CLIENT_SECRET=%s\nINFISICAL_DOMAIN=%s\n' \
     "$id" "$secret" 'http://127.0.0.1:8080' > infisical.env
   unset id secret
   ```

   `INFISICAL_DOMAIN` is Infisical's address seen from the server itself.

3. **The app:**

   ```bash
   git clone --branch main https://github.com/ilusCode/ilusa_sales_manager.git ~/ilusia/app
   mkdir -p ~/ilusia/backups
   cd ~/ilusia/app
   kiri compose up -d --build
   kiri compose logs ilusia
   ```

   The log says `Configuración tomada de Infisical (dev, llave del servidor).` and
   `Conectado a MongoDB.`

4. **Publish it in the Tailscale network,** under `/ilusia`, and make `/` send there with a
   page of its own. Put this `index.html` in a folder of its own, readable by `tailscaled`:

   ```html
   <!doctype html>
   <meta charset="utf-8" />
   <title>Ilusia</title>
   <meta http-equiv="refresh" content="0; url=/ilusia/" />
   <script>
     location.replace('/ilusia/' + location.search + location.hash);
   </script>
   <a href="/ilusia/">Ilusia</a>
   ```

   ```bash
   sudo tailscale serve --bg --https=443 --set-path /ilusia http://127.0.0.1:4300
   sudo tailscale serve --bg --https=443 <folder with the redirect page>
   ```

   It opens at `https://<server name>.<tailnet>.ts.net/ilusia/`; the old address, `/`, sends there.
   To take a path away, `tailscale serve` may need it with its final slash, such as
   `--set-path /ilusia/ off`.

5. **The files API,** which keeps the photos. The app's `compose.yaml` sets
   `FILES_API_URL=http://127.0.0.1:4310`, so it must be running:

   ```bash
   git clone --branch main https://github.com/ilusCode/ilusia-files-api.git ~/ilusia/files-api
   cd ~/ilusia/files-api
   sed -n 's/^ *project-id: */INFISICAL_PROJECT_ID=/p' ../app/.infisical.yaml > .env
   echo INFISICAL_ENV=dev >> .env
   ./scripts/up-server.sh
   ```

   It uses the same `infisical.env` key and the server's network, and listens only on
   `127.0.0.1:4310`. It keeps the photos in the same MongoDB collection, so nothing moves. From
   version 1.1.0 it also deletes the photos no product uses, which the app no longer does when
   `FILES_API_URL` is set; version 1.7.0 of the app needs it. To update it:
   `cd ~/ilusia/files-api && git pull && ./scripts/up-server.sh`.

6. **The backups API,** which makes the backups. The app's `compose.yaml` sets
   `BACKUPS_API_URL=http://127.0.0.1:4320`, so it must be running, and the app makes no backups
   of its own:

   ```bash
   git clone --branch main https://github.com/ilusCode/ilusia-backups-api.git ~/ilusia/backups-api
   cd ~/ilusia/backups-api
   sed -n 's/^ *project-id: */INFISICAL_PROJECT_ID=/p' ../app/.infisical.yaml > .env
   echo INFISICAL_ENV=dev >> .env
   ./scripts/up-server.sh
   ```

   It uses the same `infisical.env` key, the server's network and the same `backups` folder, and
   listens only on `127.0.0.1:4320`. It runs as user 1000, like the app's container, so the
   backups made before can still be listed and restored.

7. **The sign-in API,** which signs people in and keeps the users. The app's `compose.yaml` sets
   `AUTH_API_URL=http://127.0.0.1:4330`, so it must be running, or nobody can sign in:

   ```bash
   git clone --branch main https://github.com/ilusCode/ilusia-auth-api.git ~/ilusia/auth-api
   cd ~/ilusia/auth-api
   sed -n 's/^ *project-id: */INFISICAL_PROJECT_ID=/p' ../app/.infisical.yaml > .env
   echo INFISICAL_ENV=dev >> .env
   ./scripts/up-server.sh
   ```

   It uses the same `infisical.env` key and the server's network, and listens only on
   `127.0.0.1:4330`. It keeps the users and sessions in the same MongoDB collections, in the same
   format, so nobody has to sign in again. Version 1.6.0 of the app needs version 1.1.0 or later of
   it, which keeps what each employee may do; to update it:
   `cd ~/ilusia/auth-api && git pull && ./scripts/up-server.sh`.

8. **The data API,** which reads and saves the store data. The app's `compose.yaml` sets
   `DATA_API_URL=http://127.0.0.1:4340`, so it must be running, or the app cannot show any data:

   ```bash
   git clone --branch main https://github.com/ilusCode/ilusia-data-api.git ~/ilusia/data-api
   cd ~/ilusia/data-api
   sed -n 's/^ *project-id: */INFISICAL_PROJECT_ID=/p' ../app/.infisical.yaml > .env
   echo INFISICAL_ENV=dev >> .env
   ./scripts/up-server.sh
   ```

   It uses the same `infisical.env` key and the server's network, and listens only on
   `127.0.0.1:4340`. It writes the data in the same collections and format as the app, so nothing
   moves, and the backups API keeps working on it. Version 1.8.0 of the app, which sends each
   employee only the data of their sections, needs version 1.2.0 or later of it, which applies
   those rules; update them together: `cd ~/ilusia/data-api && git pull && ./scripts/up-server.sh`.

9. **The first administrator.** Nobody can sign in until it exists. It asks for the name, the user
   and the password twice, which is not shown:

   ```bash
   cd ~/ilusia/app
   kiri compose exec ilusia node server/users-cli.mjs add
   ```

   That person then adds everyone else from the «Usuarios» (users) screen. The same command with
   `password <user>` sets a new password for someone who forgot theirs, and `list` lists the users.

## Updating it

The server runs the published version: the `main` branch, where each release lands. Work in
progress stays on `develop` and does not reach the server until it is released.

```bash
cd ~/ilusia/app
git pull
kiri compose up -d --build
```

The first time it is updated to version 1.4.0, which adds users, create the first
administrator as step 9 explains. Version 1.5.0 signs people in through the sign-in API: install
it first (step 7). Version 1.6.0 saves the data through the data API: install it (step 8) and
update the sign-in API to 1.1.0 first. Version 1.7.0 leaves the cleanup of unused photos to the
files API: update it to 1.1.0 first (step 5). Version 1.8.0 sends each employee only the data of
their sections, and needs version 1.2.0 of the data API: update them together (step 8).
Version 1.9.0 sends the `INTERNAL_API_KEY` secret to the files and backups APIs: create it in
Infisical's `dev` first (`openssl rand -hex 32`), update the app, and only then the files API to
1.2.0 and the backups API to 1.1.0, which refuse any request without it.

## Common problems

| Message in the log                                     | What to do                                                                              |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `No se pudo leer Infisical con la llave del servidor…` | Check `infisical.env`, and that the identity can read the project's `dev`.              |
| `Falta MONGODB_URI…`                                   | The identity reads the project, but `dev` has no `MONGODB_URI`.                         |
| `Falta INTERNAL_API_KEY…`                              | Add `INTERNAL_API_KEY` to `dev`; the files and backups APIs refuse requests without it. |
| `No se pudo usar la API de fotos…`                     | Check the files API: `kiri ps`, or `./scripts/up-server.sh` in `files-api`.             |
| `No se pudo usar la API de respaldos…`                 | Check the backups API: `kiri ps`, or `./scripts/up-server.sh` in `backups-api`.         |
| `No se pudo usar la API de inicio de sesión…`          | Check the sign-in API: `kiri ps`, or `./scripts/up-server.sh` in `auth-api`.            |
| `No se pudo usar la API de datos…`                     | Check the data API: `kiri ps`, or `./scripts/up-server.sh` in `data-api`.               |
| `No se pudo conectar a MongoDB…`                       | Check that MongoDB is running on the server.                                            |
| «Aún no hay usuarios» on the sign-in screen            | Create the first administrator (step 9).                                                |
